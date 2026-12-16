import crypto from 'node:crypto';
import { neon } from '@neondatabase/serverless';

const DEFAULT_PROFILE = 'nhatluan-2027';

let _sql = null;
let _schemaReady = false;

function getSql() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) {
    throw new Error('DATABASE_URL is not configured');
  }
  if (!_sql) {
    _sql = neon(url);
  }
  return _sql;
}

async function ensureSchema(sql) {
  if (_schemaReady) return;
  await sql`
    CREATE TABLE IF NOT EXISTS vision2027_profiles (
      profile_id TEXT PRIMARY KEY,
      pin_hash TEXT,
      private_read BOOLEAN NOT NULL DEFAULT FALSE,
      state_json JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  _schemaReady = true;
}

function sanitizeProfileId(raw) {
  const clean = String(raw || DEFAULT_PROFILE)
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 48);
  return clean || DEFAULT_PROFILE;
}

function hashPin(pin, existingSalt = null) {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(pin), salt, 32).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPin(pin, storedHash) {
  if (!storedHash) return true;
  if (!pin) return false;
  const parts = String(storedHash).split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const candidateHex = crypto.scryptSync(String(pin), salt, 32).toString('hex');
  const a = Buffer.from(originalHex, 'hex');
  const b = Buffer.from(candidateHex, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function getRequestPin(request) {
  return String(request.headers.get('x-vision-pin') || '').trim();
}

export async function GET(request) {
  try {
    const sql = getSql();
    await ensureSchema(sql);

    const { searchParams } = new URL(request.url);
    const profileId = sanitizeProfileId(searchParams.get('profile'));
    const pin = getRequestPin(request);

    const rows = await sql`
      SELECT profile_id, pin_hash, private_read, state_json, updated_at
      FROM vision2027_profiles
      WHERE profile_id = ${profileId}
      LIMIT 1
    `;

    if (!rows.length) {
      return Response.json({
        connected: true,
        exists: false,
        hasPin: false,
        privateRead: false,
        locked: false,
        state: null,
        updatedAt: null,
      });
    }

    const row = rows[0];
    const hasPin = Boolean(row.pin_hash);
    const pinOk = verifyPin(pin, row.pin_hash);

    if (hasPin && row.private_read && !pinOk) {
      return Response.json({
        connected: true,
        exists: true,
        hasPin: true,
        privateRead: true,
        locked: true,
        state: null,
        updatedAt: row.updated_at,
      });
    }

    return Response.json({
      connected: true,
      exists: true,
      hasPin,
      privateRead: Boolean(row.private_read),
      canWrite: !hasPin || pinOk,
      locked: false,
      state: row.state_json,
      updatedAt: row.updated_at,
    });
  } catch (err) {
    console.error('[api/state GET] error:', err?.message || err);
    return Response.json(
      { connected: false, error: 'Database unavailable' },
      { status: 503 }
    );
  }
}

export async function PUT(request) {
  try {
    const sql = getSql();
    await ensureSchema(sql);

    const body = await request.json();
    const profileId = sanitizeProfileId(body?.profileId);
    const nextState = body?.state;

    if (!nextState || typeof nextState !== 'object') {
      return Response.json({ error: 'Invalid state payload' }, { status: 400 });
    }

    const serialized = JSON.stringify(nextState);
    if (serialized.length > 2_000_000) {
      return Response.json({ error: 'Payload too large' }, { status: 413 });
    }

    const pin = getRequestPin(request);
    const existing = await sql`
      SELECT pin_hash FROM vision2027_profiles WHERE profile_id = ${profileId} LIMIT 1
    `;

    if (existing.length && existing[0].pin_hash && !verifyPin(pin, existing[0].pin_hash)) {
      return Response.json(
        { error: 'PIN_REQUIRED', message: 'Cần nhập đúng mã PIN cá nhân để lưu thay đổi lên Database.' },
        { status: 401 }
      );
    }

    const result = await sql`
      INSERT INTO vision2027_profiles (profile_id, state_json, updated_at)
      VALUES (${profileId}, ${serialized}::jsonb, NOW())
      ON CONFLICT (profile_id)
      DO UPDATE SET
        state_json = EXCLUDED.state_json,
        updated_at = NOW()
      RETURNING updated_at
    `;

    return Response.json({
      ok: true,
      updatedAt: result[0]?.updated_at || new Date().toISOString(),
    });
  } catch (err) {
    console.error('[api/state PUT] error:', err?.message || err);
    return Response.json(
      { ok: false, error: 'Failed to save state' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const sql = getSql();
    await ensureSchema(sql);

    const body = await request.json();
    const profileId = sanitizeProfileId(body?.profileId);
    const action = String(body?.action || '');
    const currentPin = String(body?.currentPin || getRequestPin(request) || '').trim();
    const newPin = String(body?.newPin || '').trim();
    const privateRead = Boolean(body?.privateRead);

    const existing = await sql`
      SELECT pin_hash, state_json FROM vision2027_profiles WHERE profile_id = ${profileId} LIMIT 1
    `;

    if (action === 'verify_pin') {
      if (!existing.length || !existing[0].pin_hash) {
        return Response.json({ ok: true, valid: true });
      }
      const valid = verifyPin(currentPin, existing[0].pin_hash);
      return Response.json({ ok: true, valid }, { status: valid ? 200 : 401 });
    }

    if (action === 'set_pin') {
      if (newPin.length < 4 || newPin.length > 20) {
        return Response.json({ error: 'Mã PIN phải từ 4 đến 20 ký tự.' }, { status: 400 });
      }
      if (existing.length && existing[0].pin_hash && !verifyPin(currentPin, existing[0].pin_hash)) {
        return Response.json({ error: 'Mã PIN hiện tại không đúng.' }, { status: 401 });
      }

      const hashed = hashPin(newPin);
      const fallbackState = JSON.stringify(body?.state || {});
      await sql`
        INSERT INTO vision2027_profiles (profile_id, pin_hash, private_read, state_json, updated_at)
        VALUES (${profileId}, ${hashed}, ${privateRead}, ${fallbackState}::jsonb, NOW())
        ON CONFLICT (profile_id)
        DO UPDATE SET
          pin_hash = ${hashed},
          private_read = ${privateRead},
          updated_at = NOW()
      `;
      return Response.json({ ok: true, hasPin: true, privateRead });
    }

    if (action === 'clear_pin') {
      if (existing.length && existing[0].pin_hash && !verifyPin(currentPin, existing[0].pin_hash)) {
        return Response.json({ error: 'Mã PIN hiện tại không đúng.' }, { status: 401 });
      }
      await sql`
        UPDATE vision2027_profiles
        SET pin_hash = NULL, private_read = FALSE, updated_at = NOW()
        WHERE profile_id = ${profileId}
      `;
      return Response.json({ ok: true, hasPin: false, privateRead: false });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    console.error('[api/state POST] error:', err?.message || err);
    return Response.json({ ok: false, error: 'PIN operation failed' }, { status: 500 });
  }
}
