/* ==========================================================================
   VISION 2027 & PERSONAL ASSISTANT ENGINE
   Pure Vanilla JS · Hourly Timeline · Weekly Hours Table · 365-Day Matrix
   31-Day Habit Matrix · Web Audio Chime · RFC-5545 .ics Export
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'vision2027_planner_v3';
  const START_HOUR = 6;   // 06:00
  const END_HOUR = 24;    // 24:00 (covers 23:30 sleep block cleanly)
  const PX_PER_HOUR_DAY = 54;
  const PX_PER_HOUR_WEEK = 44;

  const CATEGORIES = {
    exam:     { label: 'Lịch thi kết thúc môn (HK1)', short: 'Thi chính thức', tier: 1, color: '#2D2856' },
    data:     { label: 'Marketing Data Analytics', short: 'Data Analytics', tier: 1, color: '#558EE3' },
    academic: { label: 'Học trên trường / Ôn thi Học bổng', short: 'Ôn thi / Học bổng', tier: 1, color: '#5E55A6' },
    english:  { label: 'Tiếng Anh thực chiến', short: 'Tiếng Anh', tier: 1, color: '#4E96DE' },
    finance:  { label: 'Tài chính / Demo Trading', short: 'Tài chính Demo', tier: 2, color: '#E28866' },
    chinese:  { label: 'Tiếng Trung (HSK 1–2)', short: 'Tiếng Trung', tier: 2, color: '#F5B69E' },
    life:     { label: 'Sinh hoạt / Nghỉ hồi pin', short: 'Sinh hoạt & Ngủ', tier: 0, color: '#A9AED4' },
  };

  const HARD_DEADLINES = {
    '2026-12-15': 'Thi Tiếng Anh Course 2 (13:00 · 2A23)',
    '2026-12-18': 'Thi Kinh tế chính trị (14:45 · 2A2425)',
    '2026-12-22': 'Thi Kinh tế lượng (13:00 · 2B32)',
    '2026-12-24': 'Thi Kế toán cho KD (09:30 · 2A16)',
    '2026-12-25': 'Thi Quản trị Marketing (07:30 · 2B34)',
    '2026-12-29': 'Thi KN tạo lập Văn bản (14:45 · 2A33)',
    '2027-01-07': 'Thi Quản trị học + KNLVN → XONG HK1!',
    '2027-01-08': 'Khởi động Full Sprint Data Analytics',
    '2027-02-06': 'Tết Nguyên Đán 2027',
    '2027-03-31': 'Ship Portfolio #1 (GA4 + Looker)',
    '2027-06-15': 'Ship Portfolio #2 & #3 + Chốt GPA',
    '2027-07-01': 'HARD DEADLINE: Gửi 10 CV đầu tiên!',
    '2027-09-01': 'NORTH STAR: Thực tập Kỳ 1 Năm 3!',
    '2027-12-31': 'Tổng kết Vision 2027',
  };

  const MONTH_PLANS = {
    '2026-12': {
      phase: 'Mùa Thi HK1 (PTIT HCM) · Chinh phục GPA Học Bổng',
      t1: ['Vượt qua 5 ca thi tháng 12: Kinh tế chính trị (18/12), Kinh tế lượng (22/12), Kế toán KD (24/12), Quản trị MKT (25/12), KN tạo lập VB (29/12)', 'Ôn gối đầu Quản trị Marketing từ 20–23/12 để không bị sốc sáng 25/12 thi 07:30!', 'Tận dụng môn Kinh tế lượng (hồi quy, thống kê) làm nền tảng tư duy Data Analytics'],
      t2: ['Tạm ưu tiên 90% sức cho mùa thi — chỉ giữ sàn nhẹ Tiếng Trung/Tài chính những ngày rảnh', 'Không thức khuya quá 23:00 trước ngày thi (đặc biệt tối 24/12 ngủ trước 22:30!)'],
    },
    '2027-01': {
      phase: 'Thi Xong HK1 (07/01) → Bung Toàn Lực Excel & Data (08/01)',
      t1: ['01–07/01: Chốt điểm A 2 môn cuối HK1 (Quản trị học 09:30 + KNLVN 13:00 ngày 07/01)', '08–31/01: Khởi động Full Sprint Excel nâng cao (Pivot, XLOOKUP, Power Query) & Marketing Metrics', 'Vào nhịp Kỳ 2 Năm 2 & duy trì 30p Tiếng Anh chuyên ngành/ngày'],
      t2: ['Học nền tảng tài chính cá nhân & quản trị rủi ro 1–2%/lệnh (kế thừa môn Kế toán vừa thi!)', 'Bắt đầu học chuẩn 100% Pinyin + 4 thanh điệu Tiếng Trung (25p/ngày từ 08/01)'],
    },
    '2027-02': {
      phase: 'Q1 · Mini-Project Excel & Giữ Nhịp Qua Tết',
      t1: ['Xuất bản Mini-Project Excel Campaign ROI (Power Query + 3 đề xuất tối ưu ngân sách)', 'Giữ sàn tối thiểu 15p/ngày xuyên Tết theo luật Never Miss Twice', 'Nhận phần xử lý số liệu trong bài tập nhóm trên lớp'],
      t2: ['Ghi 10–15 lệnh Paper Trade/Demo đầu tiên vào Trading Journal', 'Học 50 bộ thủ cơ bản + 80 từ vựng HSK 1 đầu tiên'],
    },
    '2027-03': {
      phase: 'Q1 · GA4, UTM Tracking & Ship Portfolio #1',
      t1: ['Thực hành Google Analytics 4 trên tài khoản Demo Google Merchandise Store', 'Xây & Public Portfolio Project #1 trên Looker Studio (Traffic & Funnel Drop-off)', 'Ôn thi giữa kỳ Kỳ 2 Năm 2 cuốn chiếu giữ phong độ Học bổng'],
      t2: ['Chạm mốc 25 lệnh Demo & tổng kết Winrate quý 1', 'Hoàn thành 50% giáo trình HSK 1'],
    },
    '2027-04': {
      phase: 'Q2 · Bứt Tốc SQL Thực Chiến Cho Marketing',
      t1: ['Học SQL nền tảng & nâng cao (SELECT, JOIN, GROUP BY, CTE, Window Functions)', 'Giải 20+ bài SQL thực tế trên DataLemur / StrataScratch', 'Luyện đọc & tóm tắt bài viết Marketing Analytics bằng Tiếng Anh'],
      t2: ['Luyện kỷ luật cắt lỗ trên Demo (chạm mốc 40 lệnh Journal)', 'Học trọn bộ ngữ pháp + hội thoại ngắn HSK 1'],
    },
    '2027-05': {
      phase: 'Q2 · Ship Portfolio #2 (SQL) & Bắt Đầu Power BI',
      t1: ['Hoàn thành & Public Portfolio Project #2: E-commerce RFM & Cohort Retention bằng SQL', 'Học Power BI (Star Schema, DAX lõi, Executive Dashboard)', 'Tối ưu LinkedIn & đăng bài phân tích từ Project #1 và #2'],
      t2: ['Đạt 55 lệnh Demo + dùng chính Power BI phân tích lỗi tâm lý Trading của bản thân', 'Ôn tổng hợp hoàn tất 100% HSK 1'],
    },
    '2027-06': {
      phase: 'Q2 · Ship Portfolio #3, Thi Học Bổng & Chốt CV',
      t1: ['Ship Portfolio Project #3 (Power BI + 7 Slide Storytelling bằng Tiếng Anh)', 'Bật Focus Mode 2 tuần cuối kỳ → Chốt GPA Kỳ 2 vùng Học bổng (≥ 3.6)', 'Đăng ký tín chỉ Kỳ 1 Năm 3 trống ≥ 3 buổi/tuần & chốt CV 1 trang xin ≥ 3 mentor góp ý'],
      t2: ['Tạm hạ Tier 2 về sàn tối thiểu trong 2 tuần thi cuối kỳ', 'Giữ flashcard Tiếng Trung 10–15p/ngày không quên mặt chữ'],
    },
    '2027-07': {
      phase: 'Q3 · CHIẾN DỊCH RẢI CV & PHỎNG VẤN THỰC TẬP',
      t1: ['HARD DEADLINE 01/07: Gửi ngay 10 CV đầu tiên không trì hoãn!', 'Nộp 25–35 đơn có chọn lọc (Agency, E-commerce, Brand-side)', 'Luyện 20 câu hỏi phỏng vấn SQL/Excel/Marketing Case & STAR Tiếng Anh'],
      t2: ['Chạm mốc 80 lệnh Demo Trading (tiếp tục khóa vốn thật đến khi có Offer)', 'Bắt đầu học nửa đầu giáo trình HSK 2 (15–20p/ngày)'],
    },
    '2027-08': {
      phase: 'Q3 · CHỐT OFFER & CHUẨN BỊ ONBOARDING',
      t1: ['Tham gia 5–10 buổi phỏng vấn & làm bài test thực tế', 'CHỐT 1–2 OFFER THỰC TẬP Marketing Data Analytics đúng hạn Kỳ 1 Năm 3!', 'Ôn nhanh bộ công cụ đúng với môi trường công ty đã nhận Offer'],
      t2: ['Chạm mốc 100 lệnh Demo & đánh giá lại kỷ luật quản trị vốn', 'Hoàn thành 50% từ vựng & câu giao tiếp HSK 2'],
    },
    '2027-09': {
      phase: 'Q3 → Q4 · ONBOARDING THỰC TẬP KỲ 1 NĂM 3',
      t1: ['Bắt đầu đi thực tập Marketing Data Analytics đúng mục tiêu 2027!', 'Sắp xếp ổn định lịch song song Thực tập + Lịch học Kỳ 1 Năm 3 trong 3 tuần đầu', 'Làm quen hệ thống dữ liệu thật & ghi chép quy trình làm việc'],
      t2: ['Giữ nhịp Tiếng Trung 20p/ngày đều đặn', 'Lập kế hoạch trích tiền thực tập/học bổng cho quỹ dự phòng & tích sản'],
    },
    '2027-10': {
      phase: 'Q4 · Thực Chiến Dữ Liệu Thật & Tạo Impact',
      t1: ['Trực tiếp xây hoặc tối ưu ít nhất 1 Dashboard / Report tự động tại nơi thực tập', 'Giữ đều nhịp học trên trường Kỳ 1 Năm 3 không tụt GPA Học bổng', 'Tăng tốc luyện đề nếu chốt lịch thi IELTS 6.5+ / TOEIC 750+'],
      t2: ['Mở khóa giai đoạn tích sản Chứng khoán/ETF hoặc vốn nhỏ chấp nhận mất được (kèm Journal)', 'Đẩy mạnh nghe nói & đọc hiểu HSK 2'],
    },
    '2027-11': {
      phase: 'Q4 · Khẳng Định Giá Trị & Ôn Thi Cuối Kỳ Năm 3',
      t1: ['Chủ động xin feedback từ Manager/Mentor để tối ưu hiệu suất thực tập', 'Cập nhật kinh nghiệm thực tập thật vào CV & LinkedIn', 'Ôn cuốn chiếu các môn Kỳ 1 Năm 3 để giữ mạch Học bổng'],
      t2: ['Review hiệu quả danh mục/Trading Journal hàng tháng bằng số liệu thật', 'Ôn tập tổng thể 300–500 từ HSK 2'],
    },
    '2027-12': {
      phase: 'Q4 · Tổng Kết Kỳ Thực Tập & Về Đích Vision 2027',
      t1: ['Hoàn thành xuất sắc kỳ thực tập Kỳ 1 Năm 3 (hướng tới gia hạn part-time / thư giới thiệu)', 'Chốt GPA Kỳ 1 Năm 3 vùng Học bổng & tổng kết Tiếng Anh', 'Viết báo cáo nhìn lại 2027 và phác thảo lộ trình Junior/MT 2028'],
      t2: ['Tổng kết năm đầu tiên xây nền Tài chính cá nhân & Trading kỷ luật', 'Chốt vững trình độ HSK 2, tạo đà lên HSK 3 năm 2028'],
    },
  };

  // =========================================================================
  // DATE HELPERS
  // =========================================================================

  function toISODate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function parseISODate(str) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function addDays(dateStr, delta) {
    const d = parseISODate(dateStr);
    d.setDate(d.getDate() + delta);
    return toISODate(d);
  }

  function getMondayOf(dateStr) {
    const d = parseISODate(dateStr);
    const dow = d.getDay(); // 0=Sun, 1=Mon..6=Sat
    const diff = dow === 0 ? -6 : 1 - dow;
    d.setDate(d.getDate() + diff);
    return toISODate(d);
  }

  function formatVNDate(dateStr) {
    const d = parseISODate(dateStr);
    const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const todayStr = toISODate(new Date());
    const suffix = dateStr === todayStr ? ' (Hôm nay)' : '';
    return `${days[d.getDay()]}, ${dd}/${mm}/${d.getFullYear()}${suffix}`;
  }

  function timeToMinutes(hhmm) {
    const [h, m] = String(hhmm).split(':').map(Number);
    return (h || 0) * 60 + (m || 0);
  }

  function daysBetween(fromStr, toStr) {
    const a = parseISODate(fromStr);
    const b = parseISODate(toStr);
    return Math.ceil((b - a) / (1000 * 60 * 60 * 24));
  }

  function escapeHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeUrl(url) {
    const t = String(url || '').trim();
    if (!t) return '';
    return /^https?:\/\//i.test(t) ? t : 'https://' + t;
  }

  // =========================================================================
  // PHASE-AWARE DEFAULT HOURLY SCHEDULE GENERATOR (06:30 -> 23:30)
  // =========================================================================

  function getPhaseInfo(dateStr) {
    const ym = dateStr.slice(0, 7);
    if (MONTH_PLANS[ym]) return MONTH_PLANS[ym];
    if (dateStr < '2027-01-01') return MONTH_PLANS['2026-12'];
    if (dateStr <= '2027-03-31') return MONTH_PLANS['2027-01'];
    if (dateStr <= '2027-06-30') return MONTH_PLANS['2027-04'];
    if (dateStr <= '2027-09-30') return MONTH_PLANS['2027-07'];
    return MONTH_PLANS['2027-10'];
  }

  function getDataTopicForDate(dateStr) {
    if (dateStr <= '2027-01-07') return 'Ưu tiên Mùa Thi HK1 (PTIT HCM) · Giữ GPA Săn Học Bổng';
    if (dateStr < '2027-03-01') return 'Excel nâng cao (Power Query / Pivot) & Marketing Metrics';
    if (dateStr < '2027-04-01') return 'GA4 Demo + Looker Studio (Build Portfolio #1)';
    if (dateStr < '2027-05-16') return 'SQL thực chiến (JOIN / CTE / RFM & Cohort · Portfolio #2)';
    if (dateStr < '2027-06-25') return 'Power BI (Star Schema / DAX / Storytelling · Portfolio #3)';
    if (dateStr < '2027-09-01') return 'Rải CV, luyện Test SQL/Excel & Phỏng vấn Thực tập';
    return 'Thực chiến Data công ty (Dashboard / Report) & Review kiến thức';
  }

  function buildExamPeriodBlocks(dateStr) {
    // Specific day-by-day schedule for PTIT HCM HK1 2026-2027 exams (15/12/2026 -> 07/01/2027)
    const map = {
      '2026-12-15': [
        { id: 'e1', start: '08:00', end: '10:30', cat: 'academic', title: 'Ôn tổng hợp Tiếng Anh (Course 2) trước giờ thi' },
        { id: 'e2', start: '13:00', end: '14:40', cat: 'exam', title: '🎓 THI: BAS1158 Tiếng Anh (Course 2) · Phòng 2A23 (100p · MN)' },
        { id: 'e3', start: '19:00', end: '21:00', cat: 'academic', title: 'Nghỉ nhẹ & lọc đề cương Kinh tế chính trị Mác - Lênin' },
      ],
      '2026-12-16': [
        { id: 'e1', start: '06:45', end: '07:30', cat: 'life', title: 'Dậy uống nước, ăn sáng (KHÔNG lướt TikTok trước khi ôn)' },
        { id: 'e2', start: '07:30', end: '10:30', cat: 'academic', title: 'Ôn chính #1: Kinh tế chính trị Mác - Lênin (chương 1–3 + sơ đồ ý)' },
        { id: 'e3', start: '10:45', end: '11:45', cat: 'academic', title: 'Ôn gối #2: Kinh tế lượng (xem lại mô hình hồi quy & OLS)' },
        { id: 'e4', start: '11:45', end: '13:30', cat: 'life', title: 'Ăn trưa & ngủ trưa 30–40p hồi phục trí nhớ' },
        { id: 'e5', start: '13:30', end: '16:30', cat: 'academic', title: 'Ôn chính #1: Kinh tế chính trị Mác - Lênin (chương 4–6 + câu liên hệ)' },
        { id: 'e6', start: '16:45', end: '18:30', cat: 'life', title: 'Vận động nhẹ / Đi bộ, tắm rửa & ăn tối xả stress' },
        { id: 'e7', start: '19:00', end: '21:00', cat: 'academic', title: 'Giải đề thi cũ Kinh tế chính trị + tập gạch dàn ý nhanh' },
        { id: 'e8', start: '21:15', end: '22:00', cat: 'english', title: 'Thư giãn nhẹ: Nghe 20p Tiếng Anh / Tổng hợp kinh nghiệm CLB Marketing' },
        { id: 'e9', start: '22:30', end: '23:30', cat: 'life', title: '22:30 đóng sách · 23:00 cất ĐT xa giường · 23:30 ngủ đủ 7h' },
      ],
      '2026-12-17': [
        { id: 'e1', start: '06:45', end: '07:30', cat: 'life', title: 'Dậy sớm, ăn sáng, không mở video ngắn' },
        { id: 'e2', start: '07:30', end: '11:00', cat: 'academic', title: 'Tổng ôn & giải 2 đề thử Kinh tế chính trị (MAI THI 14:45!)' },
        { id: 'e3', start: '11:15', end: '13:30', cat: 'life', title: 'Ăn trưa & ngủ trưa phục hồi tập trung' },
        { id: 'e4', start: '13:30', end: '15:30', cat: 'academic', title: 'Ôn gối Kinh tế lượng: Bài tập kiểm định t, F, R² & đọc bảng output' },
        { id: 'e5', start: '15:45', end: '17:30', cat: 'academic', title: 'Rà lại toàn bộ câu trọng tâm Kinh tế chính trị + mẹo trình bày ăn điểm' },
        { id: 'e6', start: '17:30', end: '19:30', cat: 'life', title: 'Thể dục nhẹ, tắm rửa & ăn tối thoải mái' },
        { id: 'e7', start: '19:30', end: '21:30', cat: 'academic', title: 'Đọc nhẩm dàn ý Kinh tế chính trị 1 lượt cuối + kiểm tra thẻ SV/bút' },
        { id: 'e8', start: '22:30', end: '23:30', cat: 'life', title: 'Ngủ sớm trước 23:00 để chiều mai thi 14:45 cực tỉnh táo!' },
      ],
      '2026-12-18': [
        { id: 'e1', start: '07:00', end: '08:00', cat: 'life', title: 'Dậy thoải mái, ăn sáng đầy đủ dinh dưỡng' },
        { id: 'e2', start: '08:30', end: '11:00', cat: 'academic', title: 'Ôn nhẹ dàn ý Kinh tế chính trị (không nhồi kiến thức mới sát giờ!)' },
        { id: 'e3', start: '11:15', end: '13:30', cat: 'life', title: 'Ăn trưa sớm, chợp mắt 25p & chuẩn bị di chuyển tới cơ sở MN' },
        { id: 'e4', start: '14:15', end: '14:45', cat: 'life', title: 'Có mặt sớm trước phòng 2A2425 · Thở sâu bình tĩnh' },
        { id: 'e5', start: '14:45', end: '16:25', cat: 'exam', title: '🎓 THI: BAS1151 Kinh tế chính trị Mác - Lênin · Phòng 2A2425 (100p · MN)' },
        { id: 'e6', start: '16:45', end: '19:30', cat: 'life', title: 'Xả hơi sau môn #2 · Tắm rửa & ăn tối ngon' },
        { id: 'e7', start: '20:00', end: '21:30', cat: 'academic', title: 'Khởi động nhẹ Kinh tế lượng (sắp tài liệu & công thức cho cuối tuần)' },
        { id: 'e8', start: '22:30', end: '23:30', cat: 'life', title: 'Ngủ đúng giờ 23:30 giữ sức cho tuần sát thủ 22–25/12!' },
      ],
      '2026-12-19': [
        { id: 'e1', start: '06:45', end: '07:30', cat: 'life', title: 'Dậy đúng giờ, ăn sáng (NO TikTok)' },
        { id: 'e2', start: '07:30', end: '11:00', cat: 'academic', title: 'DỒN LỰC KINH TẾ LƯỢNG: Hồi quy đơn/bội, OLS, khoảng tin cậy & p-value' },
        { id: 'e3', start: '11:15', end: '13:30', cat: 'life', title: 'Ăn trưa & ngủ trưa 35p' },
        { id: 'e4', start: '13:30', end: '16:00', cat: 'academic', title: 'Kinh tế lượng: Đa cộng tuyến, phương sai sai số thay đổi, tự tương quan' },
        { id: 'e5', start: '16:15', end: '17:45', cat: 'academic', title: 'Ôn gối Kế toán cho kinh doanh (Nguyên lý & định khoản tài khoản cơ bản)' },
        { id: 'e6', start: '18:00', end: '19:45', cat: 'life', title: 'Thể dục, tắm rửa, ăn tối' },
        { id: 'e7', start: '20:00', end: '21:45', cat: 'academic', title: 'Ôn gối Quản trị Marketing (khung STP & 4P — tránh bị dồn tối 24/12!)' },
        { id: 'e8', start: '22:30', end: '23:30', cat: 'life', title: '22:30 nghỉ · 23:30 tắt đèn ngủ' },
      ],
      '2026-12-20': [
        { id: 'e1', start: '07:00', end: '07:45', cat: 'life', title: 'Dậy uống nước, ăn sáng' },
        { id: 'e2', start: '08:00', end: '11:00', cat: 'academic', title: 'KINH TẾ LƯỢNG: Giải full 2 đề mẫu & luyện đọc bảng output cực nhanh' },
        { id: 'e3', start: '11:15', end: '13:45', cat: 'life', title: 'Ăn trưa & nghỉ trưa nạp năng lượng Chủ Nhật' },
        { id: 'e4', start: '14:00', end: '16:00', cat: 'academic', title: 'Ôn gối Kế toán cho KD: Bài tập lập Bảng cân đối KT & Báo cáo KQKD' },
        { id: 'e5', start: '16:15', end: '17:45', cat: 'academic', title: 'Ôn gối Quản trị Marketing: Hành vi khách hàng, định vị & chiến lược giá' },
        { id: 'e6', start: '18:00', end: '20:00', cat: 'life', title: 'Nghỉ ngơi, ăn tối cùng gia đình/bạn bè' },
        { id: 'e7', start: '20:00', end: '21:30', cat: 'academic', title: 'Soát lỗi sai bài tập Kinh tế lượng + Review Chủ Nhật 15p' },
        { id: 'e8', start: '22:30', end: '23:30', cat: 'life', title: 'Ngủ sớm 23:00 bước vào tuần 3 môn thi nặng!' },
      ],
      '2026-12-21': [
        { id: 'e1', start: '06:45', end: '07:30', cat: 'life', title: 'Dậy sớm, ăn sáng, giữ đầu óc sắc bén' },
        { id: 'e2', start: '07:30', end: '11:00', cat: 'academic', title: 'TỔNG DUYỆT KINH TẾ LƯỢNG (MAI THI 13:00!): Bấm máy & giải đề bấm giờ' },
        { id: 'e3', start: '11:15', end: '13:30', cat: 'life', title: 'Ăn trưa & ngủ trưa 30p' },
        { id: 'e4', start: '13:30', end: '15:30', cat: 'academic', title: 'Ôn gối Kế toán cho kinh doanh (bài tập tính giá vốn, khấu hao, doanh thu)' },
        { id: 'e5', start: '15:45', end: '17:30', cat: 'academic', title: 'Chốt tờ công thức Kinh tế lượng + kiểm tra máy tính bỏ túi & pin' },
        { id: 'e6', start: '17:30', end: '19:30', cat: 'life', title: 'Vận động nhẹ, tắm rửa & ăn tối' },
        { id: 'e7', start: '19:30', end: '21:30', cat: 'academic', title: 'Ôn lại toàn bộ lỗi bẫy hay mất điểm ở Kinh tế lượng' },
        { id: 'e8', start: '22:30', end: '23:30', cat: 'life', title: 'Ngủ trước 23:00 — chuẩn bị ăn điểm A Kinh tế lượng!' },
      ],
      '2026-12-22': [
        { id: 'e1', start: '07:00', end: '08:00', cat: 'life', title: 'Dậy khỏe, ăn sáng đầy đủ' },
        { id: 'e2', start: '08:15', end: '10:30', cat: 'academic', title: 'Đọc nhẹ bảng công thức & giả thiết OLS Kinh tế lượng (giữ sự bình tĩnh)' },
        { id: 'e3', start: '10:45', end: '12:20', cat: 'life', title: 'Ăn trưa sớm & di chuyển tới phòng 2B32 (cơ sở MN)' },
        { id: 'e4', start: '13:00', end: '14:40', cat: 'exam', title: '🎓 THI: BSA1309 Kinh tế lượng · Phòng 2B32 (100p · MN)' },
        { id: 'e5', start: '15:00', end: '18:30', cat: 'life', title: 'Nghỉ hồi não sau môn nặng · Ăn tối sớm' },
        { id: 'e6', start: '19:00', end: '21:45', cat: 'academic', title: 'CHUYỂN TỐC KẾ TOÁN CHO KINH DOANH: Tổng hợp định khoản & báo cáo TC' },
        { id: 'e7', start: '22:30', end: '23:30', cat: 'life', title: '22:30 nghỉ · 23:30 ngủ giữ sức!' },
      ],
      '2026-12-23': [
        { id: 'e1', start: '06:45', end: '07:30', cat: 'life', title: 'Dậy sớm, ăn sáng, NO TikTok' },
        { id: 'e2', start: '07:30', end: '11:30', cat: 'academic', title: 'TỔNG ÔN KẾ TOÁN CHO KINH DOANH (MAI THI 09:30!): Giải 2 đề hoàn chỉnh' },
        { id: 'e3', start: '11:30', end: '13:30', cat: 'life', title: 'Ăn trưa & ngủ trưa 30p' },
        { id: 'e4', start: '13:30', end: '16:00', cat: 'academic', title: 'Kế toán: Rà lại lỗi cân bảng, tài khoản chữ T & lý thuyết trắc nghiệm' },
        { id: 'e5', start: '16:15', end: '18:00', cat: 'academic', title: 'Ôn gối Quản trị Marketing (tổng hợp 4P + case để mai đỡ vắt chân lên cổ!)' },
        { id: 'e6', start: '18:00', end: '19:30', cat: 'life', title: 'Tắm rửa, ăn tối' },
        { id: 'e7', start: '19:30', end: '21:30', cat: 'academic', title: 'Rà soát cuối cùng Kế toán cho kinh doanh + chuẩn bị máy tính & thẻ SV' },
        { id: 'e8', start: '22:15', end: '23:30', cat: 'life', title: '22:30 ĐI NGỦ SỚM vì sáng mai thi 09:30!' },
      ],
      '2026-12-24': [
        { id: 'e1', start: '06:45', end: '08:00', cat: 'life', title: 'Dậy sớm, ăn sáng chắc bụng, soát lại công thức Kế toán 20p' },
        { id: 'e2', start: '08:45', end: '09:30', cat: 'life', title: 'Di chuyển & có mặt sớm trước phòng 2A16 (cơ sở MN)' },
        { id: 'e3', start: '09:30', end: '11:10', cat: 'exam', title: '🎓 THI: FIA1389 Kế toán cho kinh doanh · Phòng 2A16 (100p · MN)' },
        { id: 'e4', start: '11:30', end: '13:45', cat: 'life', title: 'Ăn trưa & ngủ trưa hồi sức 45p (rất quan trọng!)' },
        { id: 'e5', start: '14:00', end: '17:30', cat: 'academic', title: 'NƯỚC RÚT QUẢN TRỊ MARKETING (MAI THI 07:30 SÁNG!): STP, 4P, Case Study' },
        { id: 'e6', start: '17:30', end: '19:00', cat: 'life', title: 'Tắm rửa, ăn tối Noel ấm áp & nhẹ nhàng' },
        { id: 'e7', start: '19:00', end: '21:30', cat: 'academic', title: 'Giải nhanh đề cũ Quản trị Marketing + gạch khung trả lời case ăn điểm' },
        { id: 'e8', start: '22:00', end: '23:30', cat: 'life', title: '⚠️ BẮT BUỘC NGỦ SỚM 22:15 — SÁNG MAI 25/12 THI 07:30 SÁNG!' },
      ],
      '2026-12-25': [
        { id: 'e1', start: '06:00', end: '07:00', cat: 'life', title: 'Dậy 06:00, ăn sáng gọn & di chuyển sớm tới phòng 2B34!' },
        { id: 'e2', start: '07:30', end: '09:10', cat: 'exam', title: '🎓 THI: MAR1424 Quản trị Marketing · Phòng 2B34 (100p · MN)' },
        { id: 'e3', start: '09:30', end: '17:00', cat: 'life', title: '🎉 NGHỈ XẢ HƠI XỨNG ĐÁNG sau tuần sát thủ 3 môn nặng! Ngủ bù & ăn ngon' },
        { id: 'e4', start: '19:30', end: '21:00', cat: 'data', title: 'Nhẹ nhàng: Ghi lại kinh nghiệm CLB/cuộc thi Marketing & cài sẵn tài khoản GA4 Demo' },
        { id: 'e5', start: '22:30', end: '23:30', cat: 'life', title: 'Ngủ ngon hồi sức hoàn toàn' },
      ],
      '2026-12-26': [
        { id: 'e1', start: '07:30', end: '09:00', cat: 'life', title: 'Dậy thoải mái, ăn sáng, hồi phục năng lượng' },
        { id: 'e2', start: '09:30', end: '11:30', cat: 'academic', title: 'Ôn Kỹ năng tạo lập Văn bản (thể thức văn bản hành chính & bố cục)' },
        { id: 'e3', start: '11:30', end: '14:00', cat: 'life', title: 'Ăn trưa & nghỉ trưa' },
        { id: 'e4', start: '14:00', end: '16:00', cat: 'academic', title: 'Đọc trước đề cương Quản trị học (4 chức năng: Hoạch định–Tổ chức–Lãnh đạo–Kiểm soát)' },
        { id: 'e5', start: '16:15', end: '17:30', cat: 'data', title: 'Làm nóng nhẹ Excel (Pivot Table & XLOOKUP) chuẩn bị bung sức tháng 1' },
        { id: 'e6', start: '20:00', end: '21:00', cat: 'finance', title: 'Lập khung file Excel Trading Journal Demo (chỉ chuẩn bị template)' },
        { id: 'e7', start: '22:30', end: '23:30', cat: 'life', title: '23:00 tắt máy · 23:30 ngủ đúng giờ' },
      ],
      '2026-12-27': [
        { id: 'e1', start: '07:00', end: '08:00', cat: 'life', title: 'Dậy uống nước, ăn sáng' },
        { id: 'e2', start: '08:30', end: '11:00', cat: 'academic', title: 'Kỹ năng tạo lập Văn bản: Thực hành soạn tờ trình, biên bản, công văn chuẩn' },
        { id: 'e3', start: '11:30', end: '14:00', cat: 'life', title: 'Ăn trưa & nghỉ ngơi Chủ Nhật' },
        { id: 'e4', start: '14:30', end: '16:30', cat: 'academic', title: 'Ôn gối Quản trị học (phần 1/3)' },
        { id: 'e5', start: '20:00', end: '21:00', cat: 'data', title: 'Review Chủ Nhật 15p + Chuẩn bị cho môn thi #6 (29/12)' },
        { id: 'e6', start: '22:30', end: '23:30', cat: 'life', title: '23:00 tắt máy · 23:30 ngủ' },
      ],
      '2026-12-28': [
        { id: 'e1', start: '06:45', end: '07:30', cat: 'life', title: 'Dậy đúng giờ, ăn sáng' },
        { id: 'e2', start: '07:30', end: '11:00', cat: 'academic', title: 'TỔNG ÔN KỸ NĂNG TẠO LẬP VĂN BẢN (MAI THI 14:45!): Viết thử 2 bài chuẩn form' },
        { id: 'e3', start: '11:30', end: '13:30', cat: 'life', title: 'Ăn trưa & nghỉ trưa 30p' },
        { id: 'e4', start: '13:30', end: '16:00', cat: 'academic', title: 'Ôn gối Quản trị học (phần 2/3) + xem qua đề cương Kỹ năng làm việc nhóm' },
        { id: 'e5', start: '19:30', end: '21:00', cat: 'academic', title: 'Soát lại quy tắc trình bày văn bản hành chính để tránh mất điểm lỗi vụn' },
        { id: 'e6', start: '22:30', end: '23:30', cat: 'life', title: 'Ngủ trước 23:30!' },
      ],
      '2026-12-29': [
        { id: 'e1', start: '07:30', end: '08:30', cat: 'life', title: 'Dậy thoải mái, ăn sáng' },
        { id: 'e2', start: '09:00', end: '11:00', cat: 'academic', title: 'Đọc lại 1 lượt mẫu văn bản & lỗi chính tả hay gặp' },
        { id: 'e3', start: '11:30', end: '13:45', cat: 'life', title: 'Ăn trưa sớm, nghỉ 20p & di chuyển tới phòng 2A33 (cơ sở MN)' },
        { id: 'e4', start: '14:45', end: '16:25', cat: 'exam', title: '🎓 THI: SKD1103 Kỹ năng tạo lập Văn bản · Phòng 2A33 (100p · MN)' },
        { id: 'e5', start: '17:00', end: '21:00', cat: 'life', title: 'Xả hơi sau 6/8 môn! Chỉ còn 2 môn cuối ngày 07/01/2027!' },
      ],
      '2027-01-06': [
        { id: 'e1', start: '06:45', end: '07:30', cat: 'life', title: 'Dậy đúng giờ, ăn sáng' },
        { id: 'e2', start: '07:30', end: '11:30', cat: 'academic', title: 'TỔNG DUYỆT QUẢN TRỊ HỌC (MAI THI 09:30 · P.2A16!)' },
        { id: 'e3', start: '11:30', end: '13:30', cat: 'life', title: 'Ăn trưa & ngủ trưa 30p' },
        { id: 'e4', start: '13:30', end: '17:00', cat: 'academic', title: 'TỔNG DUYỆT KỸ NĂNG LÀM VIỆC NHÓM (MAI THI 13:00 · P.2B03!)' },
        { id: 'e5', start: '19:30', end: '21:00', cat: 'academic', title: 'Rà sơ đồ ý cả 2 môn + chuẩn bị thẻ SV, bút & nước uống' },
        { id: 'e6', start: '22:15', end: '23:30', cat: 'life', title: '⚠️ NGỦ SỚM 22:30 để mai đánh trọn 2 ca thi sáng & chiều!' },
      ],
      '2027-01-07': [
        { id: 'e1', start: '07:00', end: '08:15', cat: 'life', title: 'Dậy sớm ăn sáng chắc bụng, di chuyển tới cơ sở MN trước 09:00' },
        { id: 'e2', start: '09:30', end: '11:10', cat: 'exam', title: '🎓 THI CA SÁNG: BSA1328 Quản trị học · Phòng 2A16 (100p · MN)' },
        { id: 'e3', start: '11:15', end: '12:35', cat: 'life', title: 'Ăn trưa nhẹ gần trường + nghỉ 20p nạp pin cho ca chiều' },
        { id: 'e4', start: '13:00', end: '14:40', cat: 'exam', title: '🎓 THI CA CHIỀU: SKD1102 Kỹ năng làm việc nhóm · Phòng 2B03 (100p · MN)' },
        { id: 'e5', start: '15:00', end: '22:00', cat: 'life', title: '🎉 XONG 100% KỲ THI HK1 2026–2027!! Tự thưởng tối nay — 08/01 bung lực Data!' },
      ],
    };

    if (map[dateStr]) return map[dateStr];

    // Bridge dates 30/12/2026 -> 05/01/2027 (between SKD1103 and the 07/01 Double Header)
    if (dateStr >= '2026-12-30' && dateStr <= '2027-01-05') {
      return [
        { id: 'e1', start: '07:00', end: '07:45', cat: 'life', title: 'Dậy đúng giờ, uống nước, ăn sáng (KHÔNG lướt video ngắn)' },
        { id: 'e2', start: '07:45', end: '08:15', cat: 'chinese', title: 'Khởi động Tiếng Trung: 25p Pinyin & 4 thanh điệu' },
        { id: 'e3', start: '08:30', end: '11:00', cat: 'academic', title: 'Ôn thi cuối HK1: Quản trị học (lý thuyết + tình huống quản trị)' },
        { id: 'e4', start: '11:30', end: '13:30', cat: 'life', title: 'Ăn trưa & ngủ trưa 30p' },
        { id: 'e5', start: '13:30', end: '15:30', cat: 'academic', title: 'Ôn thi cuối HK1: Kỹ năng làm việc nhóm (mô hình Tuckman, xử lý xung đột)' },
        { id: 'e6', start: '15:45', end: '17:00', cat: 'data', title: 'Lấy đà 2027: 75p thực hành Excel nâng cao (Pivot, XLOOKUP, Power Query)' },
        { id: 'e7', start: '17:15', end: '19:00', cat: 'life', title: 'Vận động, tắm rửa & ăn tối' },
        { id: 'e8', start: '19:30', end: '20:15', cat: 'english', title: 'Tiếng Anh 45p: Đọc bài Marketing Analytics + từ vựng chuyên ngành' },
        { id: 'e9', start: '20:30', end: '21:15', cat: 'finance', title: 'Tài chính cá nhân & Quản trị rủi ro (đọc kiến thức + chuẩn bị Demo)' },
        { id: 'e10', start: '22:30', end: '23:30', cat: 'life', title: '22:30 đóng máy · 23:00 sạc ĐT xa giường · 23:30 ngủ đủ 7h' },
      ];
    }
    return null;
  }

  function buildDefaultDayBlocks(dateStr) {
    const examBlocks = buildExamPeriodBlocks(dateStr);
    if (examBlocks) return examBlocks;

    const d = parseISODate(dateStr);
    const dow = d.getDay(); // 0=Sun, 1=Mon..6=Sat
    const dataTopic = getDataTopicForDate(dateStr);
    const isExamDec = false;
    const isInternQ4 = dateStr >= '2027-09-01';

    // Sunday: Weekly Review + Lighter Deep Work + Recharge
    if (dow === 0) {
      return [
        { id: 'd1', start: '07:00', end: '07:45', cat: 'life', title: 'Dậy uống nước, vệ sinh, ăn sáng (KHÔNG lướt TikTok)' },
        { id: 'd2', start: '07:45', end: '08:15', cat: 'chinese', title: 'Tiếng Trung: Ôn lại từ vựng & nghe hội thoại tuần (30p)' },
        { id: 'd3', start: '08:30', end: '10:30', cat: 'data', title: `Deep Work Chủ Nhật: ${dataTopic}` },
        { id: 'd4', start: '10:30', end: '11:30', cat: 'english', title: 'Tiếng Anh: Đọc 1 bài blog Marketing Data & luyện nói STAR' },
        { id: 'd5', start: '11:30', end: '14:00', cat: 'life', title: 'Ăn trưa, ngủ trưa & nghỉ ngơi nạp pin cùng gia đình/bạn bè' },
        { id: 'd6', start: '14:30', end: '16:00', cat: 'finance', title: 'Tài chính & Trading: Review Trading Journal tuần + backtest Demo' },
        { id: 'd7', start: '16:30', end: '19:30', cat: 'life', title: 'Vận động thể thao, thư giãn, ăn tối (hồi năng lượng tuần mới)' },
        { id: 'd8', start: '20:00', end: '21:00', cat: 'academic', title: 'Chuẩn bị tài liệu & lịch học tuần tới (giữ GPA Học bổng)' },
        { id: 'd9', start: '21:00', end: '21:30', cat: 'data', title: 'Nghi thức Review Chủ Nhật 15p + Chốt 1 việc sống còn tuần sau' },
        { id: 'd10', start: '22:30', end: '23:30', cat: 'life', title: '22:30 đóng máy · 23:00 sạc ĐT xa giường · 23:30 tắt đèn ngủ' },
      ];
    }

    // Saturday: Project Sprint Day
    if (dow === 6) {
      return [
        { id: 'd1', start: '06:30', end: '07:15', cat: 'life', title: 'Dậy đúng giờ, uống nước, ăn sáng (điện thoại xa bàn)' },
        { id: 'd2', start: '07:15', end: '07:45', cat: 'chinese', title: 'Tiếng Trung Micro-Habit: Học từ mới HSK + tập viết (30p)' },
        { id: 'd3', start: '08:00', end: '10:30', cat: 'data', title: `Portfolio Sprint (150p Output-First): ${dataTopic}` },
        { id: 'd4', start: '10:45', end: '11:45', cat: 'academic', title: 'Ôn cuốn chiếu bài giảng trên trường / làm bài nhóm mảng số liệu' },
        { id: 'd5', start: '11:45', end: '14:00', cat: 'life', title: 'Ăn trưa & ngủ trưa sâu 30–45p' },
        { id: 'd6', start: '14:00', end: '15:30', cat: 'data', title: 'Thực hành bài tập SQL / chỉnh Dashboard & ghi chú LinkedIn' },
        { id: 'd7', start: '15:45', end: '16:45', cat: 'english', title: 'Tiếng Anh: Luyện nghe / viết mô tả Portfolio & CV bằng Tiếng Anh' },
        { id: 'd8', start: '17:00', end: '19:30', cat: 'life', title: 'Tập thể dục, tắm rửa, ăn tối & thư giãn cuối tuần' },
        { id: 'd9', start: '20:00', end: '21:00', cat: 'finance', title: 'Tài chính: Đọc phân tích thị trường & log lệnh Demo (0đ tiền thật)' },
        { id: 'd10', start: '22:30', end: '23:30', cat: 'life', title: '22:30 đóng chart & laptop · 23:00 cất ĐT · 23:30 ngủ đủ 7h' },
      ];
    }

    // Q4 Internship Weekdays (Mon/Wed/Fri Internship, Tue/Thu Uni classes)
    if (isInternQ4 && (dow === 1 || dow === 3 || dow === 5)) {
      return [
        { id: 'd1', start: '06:30', end: '07:00', cat: 'life', title: 'Dậy sớm, ăn sáng, chuẩn bị đi thực tập (NO TikTok)' },
        { id: 'd2', start: '07:00', end: '07:25', cat: 'chinese', title: 'Tiếng Trung Micro-Habit (25p nghe/flashcard HSK 2)' },
        { id: 'd3', start: '08:30', end: '12:00', cat: 'data', title: 'THỰC TẬP MARKETING DATA (Ca sáng): Xử lý dữ liệu & báo cáo thật' },
        { id: 'd4', start: '12:00', end: '13:30', cat: 'life', title: 'Ăn trưa & chợp mắt hồi sức tại văn phòng' },
        { id: 'd5', start: '13:30', end: '17:30', cat: 'data', title: 'THỰC TẬP MARKETING DATA (Ca chiều): Build Dashboard & học hỏi Mentor' },
        { id: 'd6', start: '17:30', end: '19:00', cat: 'life', title: 'Về nhà, vận động nhẹ, tắm rửa & ăn tối' },
        { id: 'd7', start: '19:30', end: '20:45', cat: 'academic', title: 'Ôn bài môn học Kỳ 1 Năm 3 (giữ vững GPA Học bổng)' },
        { id: 'd8', start: '21:00', end: '21:30', cat: 'english', title: 'Tiếng Anh 30p: Từ vựng báo cáo & luyện nghe/đọc IELTS-TOEIC' },
        { id: 'd9', start: '21:30', end: '22:15', cat: 'finance', title: 'Tài chính: Theo dõi danh mục tích sản CK / ghi Trading Journal' },
        { id: 'd10', start: '22:30', end: '23:30', cat: 'life', title: '22:30 đóng máy · 23:00 sạc ĐT xa giường · 23:30 tắt đèn ngủ' },
      ];
    }

    // Standard University Weekdays (Mon–Fri)
    const hasFinanceTonight = dow === 2 || dow === 4; // Tue & Thu evenings
    return [
      { id: 'd1', start: '06:30', end: '07:00', cat: 'life', title: 'Dậy, uống nước, vệ sinh (KHÔNG mở TikTok / Reels / Shorts)' },
      { id: 'd2', start: '07:00', end: '07:25', cat: 'chinese', title: 'Tiếng Trung Micro-Habit (25p): Pinyin / Thanh điệu / Anki HSK' },
      { id: 'd3', start: '07:30', end: '09:00', cat: isExamDec ? 'academic' : 'data', title: `Deep Work #1 (90p Vàng): ${dataTopic}` },
      { id: 'd4', start: '09:15', end: '11:45', cat: 'academic', title: isExamDec ? 'Ôn thi & Thi cuối Kỳ 1 Năm 2 (Mục tiêu điểm A Học bổng)' : 'Học trên trường Kỳ 2 Năm 2 · Tập trung cao độ ngay tại lớp' },
      { id: 'd5', start: '11:45', end: '13:30', cat: 'life', title: 'Ăn trưa & ngủ trưa 30p hồi phục tập trung' },
      { id: 'd6', start: '13:30', end: '16:00', cat: 'academic', title: isExamDec ? 'Giải đề cũ & hệ thống kiến thức thi cuối kỳ' : 'Lịch học chiều / Bài tập nhóm (nhận mảng số liệu & khảo sát)' },
      { id: 'd7', start: '16:15', end: '17:15', cat: 'data', title: isExamDec ? 'Liệt kê kinh nghiệm CLB/dự án & làm quen nhẹ Excel' : 'Thực hành 70% Output-First: Gõ lại bài / build Portfolio thật' },
      { id: 'd8', start: '17:15', end: '19:00', cat: 'life', title: 'Vận động / Gym / Đi bộ, tắm rửa & ăn tối thư giãn' },
      { id: 'd9', start: '19:00', end: '19:45', cat: 'english', title: 'Tiếng Anh thực chiến (45p): Đọc docs Data / Nghe / Shadowing' },
      { id: 'd10', start: '20:00', end: '21:00', cat: 'academic', title: 'Ôn bài môn học trong ngày (cuốn chiếu 60p để giữ GPA ≥ 3.6)' },
      hasFinanceTonight
        ? { id: 'd11', start: '21:15', end: '22:00', cat: 'finance', title: 'Tài chính & Demo Trading (45p): Học kiến thức + Log Trading Journal' }
        : { id: 'd11', start: '21:15', end: '22:00', cat: 'data', title: 'Ôn lỗi sai Data / Giải 2 câu SQL hoặc chuẩn bị to-do ngày mai' },
      { id: 'd12', start: '22:30', end: '23:30', cat: 'life', title: '22:30 đóng laptop & chart · 23:00 sạc ĐT xa giường · 23:30 ngủ' },
    ];
  }

  // =========================================================================
  // DEFAULT PERSISTENT STATE
  // =========================================================================

  function createDefaultState() {
    const todayStr = toISODate(new Date());
    const now = new Date();
    return {
      version: 2,
      theme: 'light', // Default matches the dreamy #8DB9F0 / #E9E8F8 / #F5B69E Lunar Oasis aesthetic!
      focusMode: false,
      activeTab: 'today',
      selectedDate: todayStr,
      selectedWeekStart: getMondayOf(todayStr),
      selectedMonthYear: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`,
      habitMonthYear: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`,
      roadmapFilterTier: 'all',

      profile: {
        title: 'Vision 2027 & Trợ lý nhắc việc · Nguyễn Nhật Luân',
        subtitle:
          'N25DCMR101 (PTIT HCM) · Hoàn tất 7 ca thi HK1 đến 07/01/2027 → Bung toàn lực Marketing Data Analytics, Chốt Thực tập Kỳ 1 Năm 3, Săn Học bổng + Tiếng Anh, và xây nền Tài chính Demo & Tiếng Trung theo mô hình 80/20.',
        applyDeadline: '2027-07-01',
        internDeadline: '2027-09-01',
      },

      examsHK1: [
        { id: 'ex1', code: 'BAS1158', name: 'Tiếng Anh (Course 2)', date: '2026-12-15', start: '13:00', end: '14:40', mins: 100, room: '2A23', campus: 'MN', done: true, target: 'Đã thi' },
        { id: 'ex2', code: 'BAS1151', name: 'Kinh tế chính trị Mác - Lênin', date: '2026-12-18', start: '14:45', end: '16:25', mins: 100, room: '2A2425', campus: 'MN', done: false, target: 'A (8.5+)' },
        { id: 'ex3', code: 'BSA1309', name: 'Kinh tế lượng', date: '2026-12-22', start: '13:00', end: '14:40', mins: 100, room: '2B32', campus: 'MN', done: false, target: 'A (Nền Data!)' },
        { id: 'ex4', code: 'FIA1389', name: 'Kế toán cho kinh doanh', date: '2026-12-24', start: '09:30', end: '11:10', mins: 100, room: '2A16', campus: 'MN', done: false, target: 'A (Nền TC!)' },
        { id: 'ex5', code: 'MAR1424', name: 'Quản trị Marketing', date: '2026-12-25', start: '07:30', end: '09:10', mins: 100, room: '2B34', campus: 'MN', done: false, target: 'A+ (Chuyên ngành)' },
        { id: 'ex6', code: 'SKD1103', name: 'Kỹ năng tạo lập Văn bản', date: '2026-12-29', start: '14:45', end: '16:25', mins: 100, room: '2A33', campus: 'MN', done: false, target: 'A (8.5+)' },
        { id: 'ex7', code: 'BSA1328', name: 'Quản trị học', date: '2027-01-07', start: '09:30', end: '11:10', mins: 100, room: '2A16', campus: 'MN', done: false, target: 'A (8.5+)' },
        { id: 'ex8', code: 'SKD1102', name: 'Kỹ năng làm việc nhóm', date: '2027-01-07', start: '13:00', end: '14:40', mins: 100, room: '2B03', campus: 'MN', done: false, target: 'A (8.5+)' },
      ],

      assistant: {
        enabled: true,
        sound: true,
        leadMinutes: 5,
      },

      // Per-date overrides & completion states: { '2026-12-16': { customBlocks: null|[...], doneIds: [...], note: '' } }
      daysData: {},

      // Apply Funnel
      applyFunnel: { shortlist: 0, cvSent: 0, interviews: 0, offers: 0 },

      // 3 Portfolio Case Studies
      portfolios: [
        {
          id: 'pf1',
          code: 'CASE STUDY #01 · Q1',
          title: 'Campaign & Funnel Performance Dashboard',
          stack: ['GA4 Demo', 'UTM', 'Looker Studio'],
          desc: 'Phân tích nguồn traffic & phễu chuyển đổi từ Google Merchandise Store: tìm kênh ROAS/CVR tốt nhất và điểm rớt khách nặng nhất.',
          status: 'todo',
          url: '',
        },
        {
          id: 'pf2',
          code: 'CASE STUDY #02 · Q2',
          title: 'E-commerce Customer RFM & Cohort Retention',
          stack: ['SQL BigQuery', 'RFM', 'Cohort Analysis'],
          desc: 'Truy vấn tập dữ liệu TMĐT (Olist/Kaggle) để tính tỷ lệ giữ chân theo tháng, phân khúc khách Champions / At-Risk và đề xuất chiến dịch CRM.',
          status: 'todo',
          url: '',
        },
        {
          id: 'pf3',
          code: 'CASE STUDY #03 · Q2',
          title: 'Marketing ROI & Promotion Impact Storytelling',
          stack: ['Excel Power Query', 'Power BI', 'DAX', 'Slide'],
          desc: 'Đánh giá hiệu quả khuyến mãi & phân bổ ngân sách đa kênh — trả lời câu hỏi sếp Marketing: cắt kênh nào, đẩy tiền vào đâu?',
          status: 'todo',
          url: '',
        },
      ],

      // 5-Stage Core Stack Skill Tree (28 items)
      skillStages: [
        {
          id: 'st-excel',
          stage: 'STAGE 01 · T1–T2/2027',
          title: 'Excel Nâng Cao & Marketing Metrics',
          output: 'Output bắt buộc: 1 file báo cáo Campaign ROI đa kênh (Power Query + Pivot + 3 đề xuất ngân sách).',
          items: [
            { id: 'sk1', text: 'Thành thạo Pivot Table, XLOOKUP / INDEX-MATCH, SUMIFS, COUNTIFS', done: false },
            { id: 'sk2', text: 'Làm sạch & ghép dữ liệu tự động bằng Power Query', done: false },
            { id: 'sk3', text: 'Hiểu bản chất Funnel Metrics: CTR, CPC, CPM, CVR, CPA, CPL', done: false },
            { id: 'sk4', text: 'Tính & diễn giải Business Metrics: ROAS, ROI, CAC, AOV, LTV, Churn', done: false },
            { id: 'sk5', text: 'Trình bày bảng & biểu đồ sạch, đọc 5 giây thấy ngay insight', done: false },
            { id: 'sk6', text: 'Hoàn thiện Mini-Project Campaign Analysis trên Excel', done: false },
          ],
        },
        {
          id: 'st-ga4',
          stage: 'STAGE 02 · T3/2027',
          title: 'GA4, UTM Tracking & Looker Studio',
          output: 'Output bắt buộc: Portfolio Project #1 trên Looker Studio + bài phân tích drop-off.',
          items: [
            { id: 'sk7', text: 'Thực hành trên Google Merchandise Store (tài khoản Demo GA4)', done: false },
            { id: 'sk8', text: 'Nắm quy chuẩn gắn UTM parameters (Source, Medium, Campaign, Content)', done: false },
            { id: 'sk9', text: 'Đọc hiểu Events, Conversions, Acquisition & Funnel Exploration', done: false },
            { id: 'sk10', text: 'Kết nối GA4 / Google Sheets vào Looker Studio', done: false },
            { id: 'sk11', text: 'Xuất bản Dashboard Marketing tự động trên Looker Studio', done: false },
          ],
        },
        {
          id: 'st-sql',
          stage: 'STAGE 03 · T4–T5/2027',
          title: 'SQL Thực Chiến Cho Marketing',
          output: 'Output bắt buộc: Portfolio Project #2 (SQL tính RFM Segmentation & Cohort Retention).',
          items: [
            { id: 'sk12', text: 'Truy vấn cốt lõi: SELECT, WHERE, GROUP BY, HAVING, ORDER BY', done: false },
            { id: 'sk13', text: 'Xử lý logic & ghép bảng: CASE WHEN, INNER / LEFT / FULL JOIN', done: false },
            { id: 'sk14', text: 'Viết truy vấn sạch với CTE (WITH) và Subquery trên BigQuery / Postgres', done: false },
            { id: 'sk15', text: 'Window Functions: ROW_NUMBER, RANK, LAG/LEAD, Running Total', done: false },
            { id: 'sk16', text: 'Viết query thực tế tính Cohort Retention theo tháng & phân khúc RFM', done: false },
            { id: 'sk17', text: 'Giải tối thiểu 30 bài SQL thực tế (DataLemur / StrataScratch)', done: false },
          ],
        },
        {
          id: 'st-bi',
          stage: 'STAGE 04 · T5–T6/2027',
          title: 'Power BI, DAX, Storytelling & AI Workflow',
          output: 'Output bắt buộc: Portfolio Project #3 (Executive Dashboard Power BI + 7 slide Tiếng Anh).',
          items: [
            { id: 'sk18', text: 'Data Modeling chuẩn Star Schema (Fact & Dimension tables)', done: false },
            { id: 'sk19', text: 'Các hàm DAX lõi: CALCULATE, SUMX, DIVIDE, FILTER, Time Intelligence', done: false },
            { id: 'sk20', text: 'Thiết kế Executive Dashboard có slicer, drill-down & bố cục gọn', done: false },
            { id: 'sk21', text: 'Data Storytelling: Biến biểu đồ thành "So What? → Hành động gì?"', done: false },
            { id: 'sk22', text: 'AI Workflow: Dùng AI debug SQL/DAX & tự kiểm chứng lại số liệu', done: false },
            { id: 'sk23', text: 'Xuất bản Dashboard Power BI kèm slide đề xuất bằng Tiếng Anh', done: false },
          ],
        },
        {
          id: 'st-apply',
          stage: 'STAGE 05 · T6–T8/2027',
          title: 'Apply Kit, LinkedIn & Phỏng Vấn Thực Tập',
          output: 'Output bắt buộc: CV 1 trang Tiếng Anh + LinkedIn đủ 3 bài Case Study + ≥ 35 đơn apply.',
          items: [
            { id: 'sk24', text: 'Hoàn thiện CV 1 trang Tiếng Anh nổi bật Marketing thực tế + Core Data + 3 Link Portfolio', done: false },
            { id: 'sk25', text: 'Tối ưu LinkedIn & đăng đủ 3 bài Case Study ngắn súc tích', done: false },
            { id: 'sk26', text: 'Nhờ ít nhất 3–5 anh/chị đang làm Data/Marketing Analyst góp ý CV', done: false },
            { id: 'sk27', text: 'Luyện 20 câu phỏng vấn (SQL test, Excel case, Marketing metrics, STAR)', done: false },
            { id: 'sk28', text: 'Đạt Hard Deadline 01/07/2027: Nộp ít nhất 10 CV đầu tiên không chờ hoàn hảo', done: false },
          ],
        },
      ],

      // Q1-Q4 Roadmap
      quarters: [
        {
          id: 'q1',
          code: 'Q1 · THÁNG 1 – 3/2027',
          title: 'Xây Móng & Tạo Đà (Tết & Đầu Kỳ 2 Năm 2)',
          milestones: [
            { id: 'm1', tier: 1, cat: 'Data', text: 'Làm chủ Excel nâng cao (Pivot, XLOOKUP, Power Query) & Marketing Metrics', done: false },
            { id: 'm2', tier: 1, cat: 'Data', text: 'Học GA4 + Looker Studio → Hoàn thành & publish Portfolio Project #1', done: false },
            { id: 'm3', tier: 1, cat: 'Học bổng/TA', text: 'Vào guồng Kỳ 2 Năm 2, nhận mảng số liệu bài nhóm & duy trì 30p Tiếng Anh/ngày', done: false },
            { id: 'm4', tier: 2, cat: 'Tài chính', text: 'Học nền tảng tài chính & quản trị vốn; lập Trading Journal và ghi 25 lệnh Demo', done: false },
            { id: 'm5', tier: 2, cat: 'Tiếng Trung', text: 'Nắm chắc 100% Pinyin, 4 thanh điệu, 50 bộ thủ & nửa đầu HSK 1', done: false },
          ],
        },
        {
          id: 'q2',
          code: 'Q2 · THÁNG 4 – 6/2027',
          title: 'Bứt Tốc Core Stack & Chốt Học Bổng (Cuối Kỳ 2)',
          milestones: [
            { id: 'm6', tier: 1, cat: 'Data', text: 'Học SQL thực chiến → Ship Portfolio Project #2 (RFM & Cohort E-commerce)', done: false },
            { id: 'm7', tier: 1, cat: 'Data', text: 'Học Power BI (DAX & Storytelling) → Ship Portfolio Project #3', done: false },
            { id: 'm8', tier: 1, cat: 'Apply', text: 'Chốt CV 1 trang Tiếng Anh, làm mới LinkedIn & xin review CV từ ≥ 3 mentor', done: false },
            { id: 'm9', tier: 1, cat: 'Học bổng/TA', text: 'Bật Focus Mode mùa thi → Chốt GPA Kỳ 2 vùng Học bổng (≥ 3.6) & xếp lịch Năm 3 trống ≥ 3 buổi/tuần', done: false },
            { id: 'm10', tier: 2, cat: 'Tài chính', text: 'Đạt 55–60 lệnh Demo trong Trading Journal + tổng kết Winrate & lỗi tâm lý', done: false },
            { id: 'm11', tier: 2, cat: 'Tiếng Trung', text: 'Hoàn thành trọn vẹn HSK 1 (đọc hiểu & giao tiếp cơ bản)', done: false },
          ],
        },
        {
          id: 'q3',
          code: 'Q3 · THÁNG 7 – 9/2027',
          title: 'Chiến Dịch Apply & Chốt Thực Tập (Hè → Kỳ 1 Năm 3)',
          milestones: [
            { id: 'm12', tier: 1, cat: 'Apply', text: 'HARD DEADLINE 01/07/2027: Gửi ngay 10 CV đầu tiên không trì hoãn', done: false },
            { id: 'm13', tier: 1, cat: 'Apply', text: 'Chạy phễu Apply: Nộp 35+ đơn (Agency, E-commerce, Brand) & luyện 20 câu phỏng vấn', done: false },
            { id: 'm14', tier: 1, cat: 'NORTH STAR', text: 'Phỏng vấn ≥ 6–8 vòng → CHỐT OFFER & ONBOARDING THỰC TẬP đúng Kỳ 1 Năm 3', done: false },
            { id: 'm15', tier: 1, cat: 'Học bổng/TA', text: 'Ổn định lịch song song Thực tập + Học Kỳ 1 Năm 3 trong 3 tuần đầu', done: false },
            { id: 'm16', tier: 2, cat: 'Tài chính', text: 'Hoàn thành mốc 100 lệnh Demo & kiểm tra kỷ luật trước khi mở vốn nhỏ', done: false },
            { id: 'm17', tier: 2, cat: 'Tiếng Trung', text: 'Giữ sàn 15p/ngày mùa Apply và hoàn thành nửa đầu HSK 2', done: false },
          ],
        },
        {
          id: 'q4',
          code: 'Q4 · THÁNG 10 – 12/2027',
          title: 'Thực Chiến Tạo Impact & Mở Khóa Tier 2 (Kỳ 1 Năm 3)',
          milestones: [
            { id: 'm18', tier: 1, cat: 'Thực tập', text: 'Trực tiếp xây dựng hoặc cải tiến ≥ 1 Dashboard / Report tự động tại nơi thực tập', done: false },
            { id: 'm19', tier: 1, cat: 'Thực tập', text: 'Lấy đánh giá xuất sắc từ Manager/Mentor (hướng tới gia hạn part-time / thư giới thiệu)', done: false },
            { id: 'm20', tier: 1, cat: 'Học bổng/TA', text: 'Giữ vững GPA Kỳ 1 Năm 3 vùng Học bổng & hoàn thành mục tiêu IELTS 6.5+ / TOEIC 750+', done: false },
            { id: 'm21', tier: 2, cat: 'Tài chính', text: 'Trích tiền thực tập/học bổng tích sản Chứng khoán/ETF hoặc thử vốn nhỏ có Journal', done: false },
            { id: 'm22', tier: 2, cat: 'Tiếng Trung', text: 'Chốt vững HSK 2 (~300–500 từ), sẵn sàng lên HSK 3 trong năm 2028', done: false },
          ],
        },
      ],

      // Academic Semesters & English Checklist
      semesters: [
        { id: 'sem1', name: 'Kỳ 1 Năm 2 (Đang thi · 12/2026)', gpa: '≥ 3.60', drl: '≥ 90', note: 'Khóa chặt nền điểm cuối kỳ làm bàn đạp Học bổng.' },
        { id: 'sem2', name: 'Kỳ 2 Năm 2 (T1 – T6/2027)', gpa: '≥ 3.60', drl: '≥ 90', note: 'Nhận phần xử lý số liệu trong bài nhóm Marketing.' },
        { id: 'sem3', name: 'Kỳ 1 Năm 3 (T9 – T12/2027 · Đi Thực tập)', gpa: '≥ 3.60', drl: '≥ 88', note: 'Gom lịch tín chỉ trống ≥ 3 buổi hành chính/tuần!' },
      ],
      englishItems: [
        { id: 'en1', text: 'Chuyển toàn bộ tài liệu học Excel, GA4, SQL, Power BI sang tiếng Anh', done: false },
        { id: 'en2', text: 'Nắm vững bộ 100 thuật ngữ Marketing & Data Analytics tiếng Anh', done: false },
        { id: 'en3', text: 'Viết 100% CV, LinkedIn & mô tả 3 Case Study Portfolio bằng Tiếng Anh', done: false },
        { id: 'en4', text: 'Soạn và tập nói trôi chảy 15 câu phỏng vấn hành vi theo mô hình STAR', done: false },
        { id: 'en5', text: 'Làm bài test đánh giá trình độ đầu năm (xác định mốc IELTS/TOEIC hiện tại)', done: false },
        { id: 'en6', text: 'Sẵn sàng / Thi đậu mục tiêu IELTS ≥ 6.5 hoặc TOEIC ≥ 750 trong 2027', done: false },
      ],

      // Tier 2: Demo Trading Journal & Chinese HSK
      trades: [],
      chineseVocab: 0,
      chineseItems: [
        { id: 'cn1', text: 'Làm chủ 100% bảng Pinyin & phát âm chuẩn 4 thanh điệu (Q1)', done: false },
        { id: 'cn2', text: 'Thuộc 50 bộ thủ phổ biến để nhìn chữ Hán hiểu logic (Q1)', done: false },
        { id: 'cn3', text: 'Hoàn thành trọn vẹn 150 từ & ngữ pháp HSK 1 (Q2)', done: false },
        { id: 'cn4', text: 'Giữ chuỗi sàn tối thiểu 15p/ngày không đứt mạch suốt mùa Apply (Q3)', done: false },
        { id: 'cn5', text: 'Hoàn thành vững HSK 2 (~300–500 từ, giới thiệu bản thân & giao tiếp cơ bản · Q4)', done: false },
      ],

      // Monthly 31-Day Habits Matrix
      habits: [
        { id: 'hb1', tier: 1, name: 'Deep Work Marketing Data (60–90p)', floor: 'Sàn tối thiểu: 15p gõ bài thật' },
        { id: 'hb2', tier: 1, name: '90p đầu ngày KHÔNG TikTok / Reels', floor: 'Để điện thoại xa bàn học' },
        { id: 'hb3', tier: 1, name: 'Tắt máy 23:00 · Ngủ trước 23:30', floor: 'Đủ 7 tiếng hồi pin học SQL & GPA' },
        { id: 'hb4', tier: 1, name: 'Ôn cuốn chiếu bài trường (Học bổng)', floor: 'Không dồn bài sát ngày thi' },
        { id: 'hb5', tier: 1, name: 'Tiếng Anh thực chiến (30p)', floor: 'Sàn tối thiểu: 10p đọc docs Data' },
        { id: 'hb6', tier: 2, name: 'Tiếng Trung Micro-Habit (25p)', floor: 'Sàn tối thiểu: 15p flashcard HSK' },
        { id: 'hb7', tier: 2, name: 'Tài chính / Demo Trade + Journal', floor: '3–4 buổi/tuần · Tắt trước 22:30' },
      ],
      // { 'hb1': { '2026-12-16': true } }
      habitLogs: {},

      // 5 Anti-Goals Shields
      antiGoals: [
        { id: 'ag1', code: 'BẪY #01', trap: 'Trì hoãn & Video ngắn (TikTok / Reels / Shorts)', rule: 'Không mở MXH trước khi xong phiên Deep Work đầu tiên trong ngày.', protocol: 'NẾU tay với lấy ĐT → Bật chế độ Máy bay, để ĐT sang bàn khác & bấm 25p học ngay.', wins: 0 },
        { id: 'ag2', code: 'BẪY #02', trap: 'Tutorial Hell (Học nhiều khóa không ra sản phẩm)', rule: 'Luật 30/70 Output-First: Xem hướng dẫn tối đa 30%, tự gõ & build dự án 70%.', protocol: 'NẾU xem clip > 30p chưa gõ dòng nào → Pause ngay, tự làm lại từ file trống.', wins: 0 },
        { id: 'ag3', code: 'BẪY #03', trap: 'Thức khuya & Tụt năng lượng ban ngày', rule: '23:00 tắt màn hình, 23:30 ngủ. Cấm thức đêm lướt điện thoại hay soi nến Crypto/Forex.', protocol: 'NẾU chạm 23:00 → Đóng máy lập tức & cắm sạc ĐT ngoài tầm với giường ngủ.', wins: 0 },
        { id: 'ag4', code: 'BẪY #04', trap: 'Cả thèm chóng chán / Dễ nản khi gặp phần khó', rule: 'Never Miss Twice + Sàn tối thiểu: Không bỏ ngang 2 ngày liên tiếp khi gặp SQL/chữ Hán khó.', protocol: 'NẾU bí lỗi > 20p → Hỏi AI giải thích từng bước ngay hoặc làm bản 15p giữ chuỗi.', wins: 0 },
        { id: 'ag5', code: 'BẪY #05', trap: 'Cầu toàn / Ngại Apply sớm & Public bản thân', rule: 'Ship at 70%: Project đạt 70–80% là đăng LinkedIn. Đúng 01/07/2027 nộp 10 CV đầu tiên!', protocol: 'NẾU nghĩ "đợi giỏi thêm đã" → Gửi ngay 2 CV trong tối đó coi như bài test miễn phí.', wins: 0 },
      ],

      reviews: [],
    };
  }

  let state = loadState();
  const firedReminders = new Set();

  // =========================================================================
  // CLOUD POSTGRES SYNC & PIN PROTECTION ENGINE (/api/state)
  // =========================================================================

  const PROFILE_ID = (new URLSearchParams(window.location.search).get('profile') || 'nhatluan-2027')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '') || 'nhatluan-2027';
  const PIN_STORAGE_KEY = `vision2027_pin_${PROFILE_ID}`;

  const cloud = {
    connected: false,
    saving: false,
    hasPin: false,
    privateRead: false,
    canWrite: true,
    locked: false,
    lastSync: null,
    debounceTimer: null,
  };

  function getSavedPin() {
    try {
      return sessionStorage.getItem(PIN_STORAGE_KEY) || localStorage.getItem(PIN_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  }

  function storePin(pin, remember) {
    try {
      sessionStorage.setItem(PIN_STORAGE_KEY, pin);
      if (remember) localStorage.setItem(PIN_STORAGE_KEY, pin);
      else localStorage.removeItem(PIN_STORAGE_KEY);
    } catch {}
  }

  function clearStoredPin() {
    try {
      sessionStorage.removeItem(PIN_STORAGE_KEY);
      localStorage.removeItem(PIN_STORAGE_KEY);
    } catch {}
  }

  function mergeWithDefaults(parsed) {
    const def = createDefaultState();
    return {
      ...def,
      ...parsed,
      profile: { ...def.profile, ...(parsed.profile || {}) },
      assistant: { ...def.assistant, ...(parsed.assistant || {}) },
      applyFunnel: { ...def.applyFunnel, ...(parsed.applyFunnel || {}) },
    };
  }

  function updateCloudUI() {
    const pillBtn = document.getElementById('btn-cloud-status');
    const pillTxt = document.getElementById('cloud-status-text');
    const detailBadge = document.getElementById('db-detail-badge');
    const lastSyncEl = document.getElementById('db-last-sync');
    const pinStatusEl = document.getElementById('pin-status-text');
    const privChk = document.getElementById('chk-pin-private');

    if (pillBtn && pillTxt) {
      pillBtn.classList.remove('synced', 'locked');
      if (!cloud.connected) {
        pillTxt.textContent = '💾 Lưu cục bộ (Local)';
      } else if (cloud.locked || (cloud.hasPin && !cloud.canWrite)) {
        pillBtn.classList.add('locked');
        pillTxt.textContent = '🔐 Khóa PIN (Bấm mở khóa)';
      } else if (cloud.saving) {
        pillBtn.classList.add('synced');
        pillTxt.textContent = '↻ Đang lưu Database...';
      } else {
        pillBtn.classList.add('synced');
        pillTxt.textContent = cloud.hasPin ? '☁️ Đã lưu DB · 🔐 PIN' : '☁️ Đã lưu Database';
      }
    }

    if (detailBadge) {
      detailBadge.textContent = cloud.connected
        ? (cloud.saving ? '↻ Đang đồng bộ Postgres...' : '✓ Đã kết nối Postgres Cloud')
        : 'Chế độ Offline / LocalStorage';
    }
    if (lastSyncEl) {
      lastSyncEl.textContent = cloud.lastSync
        ? `Lần đồng bộ gần nhất: ${new Date(cloud.lastSync).toLocaleString('vi-VN')} · Profile: ${PROFILE_ID}`
        : `Trạng thái: Đang dùng lưu trữ cục bộ · Profile: ${PROFILE_ID}`;
    }
    if (pinStatusEl) {
      pinStatusEl.textContent = cloud.hasPin
        ? (cloud.privateRead
            ? '🔐 Đã bật mã PIN + Chế độ Riêng tư (người lạ phải nhập PIN mới xem & sửa được).'
            : '🔐 Đã bật mã PIN bảo vệ ghi (người lạ chỉ xem, phải nhập PIN mới lưu thay đổi được).')
        : 'Chưa đặt mã PIN — khuyến nghị đặt mã PIN cá nhân 4–6 số khi dùng link public.';
    }
    if (privChk && document.activeElement !== privChk) {
      privChk.checked = cloud.privateRead;
    }
  }

  function showPinModal(requireReadUnlock = false) {
    const modal = document.getElementById('pin-modal');
    const desc = document.getElementById('pin-modal-desc');
    const cancelBtn = document.getElementById('btn-pin-cancel');
    if (!modal) return;
    desc.textContent = requireReadUnlock
      ? 'Trang Vision 2027 đang bật Chế độ Riêng tư. Nhập mã PIN của bạn để tải dữ liệu từ Database.'
      : 'Dữ liệu đang được bảo vệ bằng mã PIN. Nhập PIN để mở khóa quyền lưu lên Database.';
    cancelBtn.hidden = requireReadUnlock;
    modal.hidden = false;
    setTimeout(() => {
      const inp = document.getElementById('input-pin-unlock');
      if (inp) inp.focus();
    }, 50);
  }

  async function pullCloudState(initialBoot = false) {
    if (window.location.protocol === 'file:') {
      cloud.connected = false;
      updateCloudUI();
      return;
    }
    try {
      const pin = getSavedPin();
      const headers = pin ? { 'x-vision-pin': pin } : {};
      const res = await fetch(`/api/state?profile=${encodeURIComponent(PROFILE_ID)}`, {
        method: 'GET',
        headers,
        cache: 'no-store',
      });
      if (!res.ok) {
        cloud.connected = false;
        updateCloudUI();
        return;
      }
      const data = await res.json();
      cloud.connected = Boolean(data.connected);
      cloud.hasPin = Boolean(data.hasPin);
      cloud.privateRead = Boolean(data.privateRead);
      cloud.canWrite = data.canWrite !== false;
      cloud.locked = Boolean(data.locked);
      cloud.lastSync = data.updatedAt || null;

      if (cloud.locked) {
        updateCloudUI();
        showPinModal(true);
        return;
      }

      if (data.exists && data.state && typeof data.state === 'object') {
        state = mergeWithDefaults(data.state);
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
        renderAll();
        if (!initialBoot) showToast('☁️ Đã tải dữ liệu mới nhất từ Database!');
      } else if (cloud.connected && !data.exists) {
        // First time ever on this Postgres DB -> seed initial Vision 2027 state automatically
        await pushCloudState(true);
      }
      updateCloudUI();
    } catch {
      cloud.connected = false;
      updateCloudUI();
    }
  }

  async function pushCloudState(silent = false) {
    if (!cloud.connected) return;
    cloud.saving = true;
    updateCloudUI();
    try {
      const pin = getSavedPin();
      const headers = { 'Content-Type': 'application/json' };
      if (pin) headers['x-vision-pin'] = pin;

      const res = await fetch('/api/state', {
        method: 'PUT',
        headers,
        body: JSON.stringify({ profileId: PROFILE_ID, state }),
      });

      if (res.status === 401) {
        cloud.saving = false;
        cloud.hasPin = true;
        cloud.canWrite = false;
        updateCloudUI();
        showPinModal(false);
        return;
      }
      const data = await res.json();
      cloud.saving = false;
      if (res.ok && data.ok) {
        cloud.lastSync = data.updatedAt || new Date().toISOString();
        cloud.canWrite = true;
        if (!silent) showToast('☁️ Đã lưu toàn bộ dữ liệu lên Postgres Database!');
      } else if (!silent) {
        showToast('Chưa lưu được lên Cloud — dữ liệu vẫn an toàn trong trình duyệt.');
      }
    } catch {
      cloud.saving = false;
      if (!silent) showToast('Mất kết nối mạng — đã lưu tạm vào trình duyệt.');
    }
    updateCloudUI();
  }

  function scheduleCloudPush() {
    if (!cloud.connected) return;
    if (cloud.hasPin && !cloud.canWrite) return;
    cloud.saving = true;
    updateCloudUI();
    clearTimeout(cloud.debounceTimer);
    cloud.debounceTimer = setTimeout(() => {
      pushCloudState(true);
    }, 750);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      return mergeWithDefaults(JSON.parse(raw));
    } catch (e) {
      return createDefaultState();
    }
  }

  function saveState(skipCloud = false) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Save error:', e);
    }
    if (!skipCloud) scheduleCloudPush();
  }

  function showToast(msg) {
    const box = document.getElementById('toast-container');
    if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.22s ease';
      setTimeout(() => el.remove(), 240);
    }, 2600);
  }

  // =========================================================================
  // DAY BLOCKS ACCESSORS
  // =========================================================================

  function getDayRecord(dateStr) {
    if (!state.daysData[dateStr]) {
      state.daysData[dateStr] = { customBlocks: null, doneIds: [], note: '' };
    }
    return state.daysData[dateStr];
  }

  function getDayBlocks(dateStr, includeHiddenTier2 = false) {
    const rec = state.daysData[dateStr];
    const base = rec && Array.isArray(rec.customBlocks) ? rec.customBlocks : buildDefaultDayBlocks(dateStr);
    const doneSet = new Set((rec && rec.doneIds) || []);
    return base
      .filter((b) => includeHiddenTier2 || !state.focusMode || (CATEGORIES[b.cat] && CATEGORIES[b.cat].tier !== 2))
      .map((b) => ({ ...b, done: doneSet.has(b.id) }))
      .sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));
  }

  function ensureCustomBlocks(dateStr) {
    const rec = getDayRecord(dateStr);
    if (!Array.isArray(rec.customBlocks)) {
      rec.customBlocks = buildDefaultDayBlocks(dateStr);
    }
    return rec;
  }

  function toggleBlockDone(dateStr, blockId) {
    const rec = getDayRecord(dateStr);
    const idx = rec.doneIds.indexOf(blockId);
    if (idx >= 0) rec.doneIds.splice(idx, 1);
    else rec.doneIds.push(blockId);
    saveState();
  }

  function getDayCompletionRatio(dateStr) {
    const rec = state.daysData[dateStr];
    if (!rec || !rec.doneIds || !rec.doneIds.length) return 0;
    const blocks = getDayBlocks(dateStr);
    if (!blocks.length) return 0;
    const done = blocks.filter((b) => b.done).length;
    return done / blocks.length;
  }

  // =========================================================================
  // WEB AUDIO CHIME + REMINDER TICKER + .ICS EXPORT
  // =========================================================================

  function playGentleChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5 soft pleasant chord
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = ctx.currentTime + i * 0.14;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.14, start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.6);
      });
    } catch (e) {
      // AudioContext might be locked before user interaction
    }
  }

  function fireReminderAlert(block, leadMin) {
    if (state.assistant.sound) playGentleChime();
    const label = leadMin > 0 ? `Sau ${leadMin} phút (${block.start})` : `Đến giờ (${block.start})`;
    showToast(`🔔 ${label}: ${block.title}`);
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(`Vision 2027 · ${label}`, { body: block.title });
    }
  }

  function updateFloatingAssistantAndReminders() {
    const todayStr = toISODate(new Date());
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const blocks = getDayBlocks(todayStr);

    const faTop = document.getElementById('fa-countdown');
    const faTask = document.getElementById('fa-next-task');

    // Find current active block or next upcoming block
    const active = blocks.find((b) => nowMin >= timeToMinutes(b.start) && nowMin < timeToMinutes(b.end));
    const next = blocks.find((b) => timeToMinutes(b.start) > nowMin);

    if (next) {
      const diff = timeToMinutes(next.start) - nowMin;
      if (state.assistant.enabled && diff <= state.assistant.leadMinutes && diff >= 0) {
        const key = `${todayStr}_${next.id}_${next.start}`;
        if (!firedReminders.has(key)) {
          firedReminders.add(key);
          fireReminderAlert(next, diff);
        }
      }
      if (active) {
        faTop.textContent = `Đang chạy (${active.start}–${active.end}) · Tiếp theo sau ${diff}p`;
        faTask.textContent = `Tiếp: ${next.start} · ${next.title}`;
      } else {
        faTop.textContent = `Sau ${diff} phút · ${next.start}`;
        faTask.textContent = next.title;
      }
    } else if (active) {
      faTop.textContent = `Đang diễn ra (${active.start}–${active.end})`;
      faTask.textContent = active.title;
    } else {
      faTop.textContent = 'Hết khung giờ hôm nay · Nghỉ ngơi hồi pin!';
      faTask.textContent = '23:30 ngủ sớm để sáng mai 06:30 dậy khỏe nhé';
    }
  }

  function formatICSDateTime(dateStr, hhmm) {
    const cleanDate = dateStr.replace(/-/g, '');
    const [h, m] = hhmm.split(':');
    return `${cleanDate}T${h.padStart(2, '0')}${m.padStart(2, '0')}00`;
  }

  function escapeICSText(txt) {
    return String(txt || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportWeekICS(weekStartStr) {
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Vision 2027 Planner//Marketing Data Analytics//VI',
      'CALSCALE:GREGORIAN',
      'X-WR-CALNAME:Vision 2027 - Lich Tuan',
    ];
    const lead = state.assistant.leadMinutes || 5;
    for (let i = 0; i < 7; i++) {
      const dateStr = addDays(weekStartStr, i);
      const blocks = getDayBlocks(dateStr);
      blocks.forEach((b) => {
        lines.push('BEGIN:VEVENT');
        lines.push(`UID:v2027-${dateStr}-${b.id}@vision2027.local`);
        lines.push(`DTSTART:${formatICSDateTime(dateStr, b.start)}`);
        lines.push(`DTEND:${formatICSDateTime(dateStr, b.end)}`);
        lines.push(`SUMMARY:${escapeICSText(`[${(CATEGORIES[b.cat] || CATEGORIES.data).short}] ${b.title}`)}`);
        lines.push(`DESCRIPTION:${escapeICSText('Vision 2027 Command Center · Marketing Data Analytics')}`);
        lines.push('BEGIN:VALARM');
        lines.push(`TRIGGER:-PT${lead}M`);
        lines.push('ACTION:DISPLAY');
        lines.push(`DESCRIPTION:${escapeICSText(b.title)}`);
        lines.push('END:VALARM');
        lines.push('END:VEVENT');
      });
    }
    lines.push('END:VCALENDAR');
    downloadFile(`vision-2027-tuan-${weekStartStr}.ics`, lines.join('\r\n'), 'text/calendar;charset=utf-8');
    showToast('Đã tải file lịch tuần (.ics) — mở trên điện thoại để nhập thẳng vào Lịch!');
  }

  function exportDeadlinesICS() {
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Vision 2027 Deadlines//VI',
      'CALSCALE:GREGORIAN',
      'X-WR-CALNAME:Vision 2027 - Hard Deadlines',
    ];
    Object.entries(HARD_DEADLINES).forEach(([dateStr, title]) => {
      const dClean = dateStr.replace(/-/g, '');
      lines.push('BEGIN:VEVENT');
      lines.push(`UID:v2027-dl-${dClean}@vision2027.local`);
      lines.push(`DTSTART;VALUE=DATE:${dClean}`);
      lines.push(`SUMMARY:${escapeICSText(`🎯 ${title}`)}`);
      lines.push('BEGIN:VALARM');
      lines.push('TRIGGER:-P1D');
      lines.push('ACTION:DISPLAY');
      lines.push(`DESCRIPTION:${escapeICSText(title)}`);
      lines.push('END:VALARM');
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    downloadFile('vision-2027-hard-deadlines.ics', lines.join('\r\n'), 'text/calendar;charset=utf-8');
    showToast('Đã tải file các mốc Hard Deadlines 2027 (.ics)!');
  }

  function exportExamsICS() {
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Vision 2027 PTIT HCM Exams//VI',
      'CALSCALE:GREGORIAN',
      'X-WR-CALNAME:Lich Thi HK1 PTIT HCM (N25DCMR101)',
    ];
    state.examsHK1.forEach((ex) => {
      lines.push('BEGIN:VEVENT');
      lines.push(`UID:ptit-exam-${ex.code}-${ex.date}@vision2027.local`);
      lines.push(`DTSTART:${formatICSDateTime(ex.date, ex.start)}`);
      lines.push(`DTEND:${formatICSDateTime(ex.date, ex.end)}`);
      lines.push(`SUMMARY:${escapeICSText(`🎓 THI ${ex.name} (${ex.code}) · P.${ex.room}`)}`);
      lines.push(`LOCATION:${escapeICSText(`Phòng ${ex.room} - Cơ sở ${ex.campus} (PTIT HCM)`)}`);
      lines.push(`DESCRIPTION:${escapeICSText(`Mã môn: ${ex.code} | Thời lượng: ${ex.mins} phút | Có mặt trước 30 phút!`)}`);
      lines.push('BEGIN:VALARM');
      lines.push('TRIGGER:-PT60M');
      lines.push('ACTION:DISPLAY');
      lines.push(`DESCRIPTION:${escapeICSText(`Còn 60p đến giờ thi ${ex.name} tại phòng ${ex.room}!`)}`);
      lines.push('END:VALARM');
      lines.push('BEGIN:VALARM');
      lines.push('TRIGGER:-P1D');
      lines.push('ACTION:DISPLAY');
      lines.push(`DESCRIPTION:${escapeICSText(`Ngày mai thi ${ex.name} lúc ${ex.start} · Phòng ${ex.room}`)}`);
      lines.push('END:VALARM');
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    downloadFile('lich-thi-hk1-ptithcm-N25DCMR101.ics', lines.join('\r\n'), 'text/calendar;charset=utf-8');
    showToast('Đã tải file Lịch Thi HK1 PTIT HCM (.ics) kèm phòng thi & chuông nhắc trước 60p!');
  }

  // =========================================================================
  // METRICS CALCULATIONS
  // =========================================================================

  function computeCareerMetrics() {
    let skillsTotal = 0;
    let skillsDone = 0;
    state.skillStages.forEach((st) => {
      st.items.forEach((i) => {
        skillsTotal++;
        if (i.done) skillsDone++;
      });
    });

    const portShipped = state.portfolios.filter((p) => p.status === 'shipped').length;
    const portWeighted = state.portfolios.reduce((acc, p) => acc + (p.status === 'shipped' ? 1 : p.status === 'doing' ? 0.4 : 0), 0);
    const f = state.applyFunnel;
    const funnelScore = Math.min(1, f.cvSent / 30) * 0.5 + Math.min(1, f.interviews / 5) * 0.3 + Math.min(1, f.offers / 1) * 0.2;
    const readiness = Math.round(((skillsTotal ? skillsDone / skillsTotal : 0) * 0.45 + (portWeighted / 3) * 0.35 + funnelScore * 0.2) * 100);

    let msTotal = 0;
    let msDone = 0;
    state.quarters.forEach((q) => {
      q.milestones.forEach((m) => {
        if (state.focusMode && m.tier === 2) return;
        msTotal++;
        if (m.done) msDone++;
      });
    });
    const yearPct = msTotal + skillsTotal ? Math.round(((msDone + skillsDone) / (msTotal + skillsTotal)) * 100) : 0;

    return { skillsTotal, skillsDone, portShipped, readiness, yearPct };
  }

  // =========================================================================
  // RENDERERS
  // =========================================================================

  function applyGlobalUI() {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.getElementById('theme-icon').textContent = state.theme === 'light' ? '🌙' : '☀️';
    document.getElementById('theme-label').textContent = state.theme === 'light' ? 'Dark' : 'Light';

    document.body.classList.toggle('focus-mode', state.focusMode);
    document.getElementById('btn-focus-mode').classList.toggle('active', state.focusMode);
    document.getElementById('focus-label').textContent = state.focusMode ? 'Focus Mode: BẬT' : 'Focus Mode: Tắt';
    document.getElementById('focus-ribbon').hidden = !state.focusMode;

    document.getElementById('alarm-label').textContent = state.assistant.enabled ? 'Nhắc việc: Bật' : 'Nhắc việc: Tắt';
    document.getElementById('hero-mode-pill').textContent = state.focusMode
      ? '⚡ Focus Mode · 100% Tier 1'
      : 'Mô hình 80/20 · Tier 1 & Tier 2';

    const todayStr = toISODate(new Date());
    const daysLeftIntern = daysBetween(todayStr, state.profile.internDeadline);
    const nextExam = state.examsHK1.find((ex) => !ex.done && ex.date >= todayStr);
    const examText = nextExam
      ? `🎓 Thi gần nhất: ${nextExam.name} (${nextExam.date.slice(8)}/${nextExam.date.slice(5, 7)} · ${nextExam.start} · P.${nextExam.room})`
      : `🎯 Còn ${Math.max(0, daysBetween(todayStr, state.profile.applyDeadline))} ngày đến hạn rải 10 CV đầu tiên`;
    document.getElementById('hero-countdown-pill').textContent =
      `● ${examText} · Còn ${Math.max(0, daysLeftIntern)} ngày đến Thực tập Kỳ 1 Năm 3`;

    const titleEl = document.getElementById('editable-title');
    if (document.activeElement !== titleEl) titleEl.textContent = state.profile.title;
    const subEl = document.getElementById('editable-subtitle');
    if (document.activeElement !== subEl) subEl.textContent = state.profile.subtitle;

    if (state.focusMode && state.activeTab === 'tier2') {
      state.activeTab = 'today';
    }
    syncTabs();
  }

  function syncTabs() {
    document.querySelectorAll('.tab-pill').forEach((btn) => {
      const active = btn.dataset.tab === state.activeTab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.tab-view').forEach((sec) => {
      const match = sec.id === `tab-${state.activeTab}`;
      sec.classList.toggle('active', match);
      sec.hidden = !match;
    });
  }

  // ---- TAB 1: HÔM NAY ----
  function renderTodayTab() {
    const dateStr = state.selectedDate;
    document.getElementById('input-today-date').value = dateStr;
    document.getElementById('today-human-label').textContent = formatVNDate(dateStr);
    document.getElementById('today-phase-chip').textContent = getPhaseInfo(dateStr).phase;

    // Legend
    document.getElementById('today-legend').innerHTML = Object.entries(CATEGORIES)
      .filter(([, meta]) => !state.focusMode || meta.tier !== 2)
      .map(
        ([, meta]) =>
          `<span class="leg-chip"><i class="leg-dot" style="background:${meta.color}"></i>${escapeHtml(meta.short)}</span>`
      )
      .join('');

    const blocks = getDayBlocks(dateStr);
    const canvas = document.getElementById('today-timeline-canvas');
    const totalHours = END_HOUR - START_HOUR;
    let html = '';
    for (let h = START_HOUR; h < END_HOUR; h++) {
      html += `<div class="hour-slot"><span class="hour-label">${String(h).padStart(2, '0')}:00</span></div>`;
    }

    // Current time line if viewing today
    const now = new Date();
    const todayStr = toISODate(now);
    if (dateStr === todayStr) {
      const nowMin = now.getHours() * 60 + now.getMinutes();
      const startMin = START_HOUR * 60;
      const endMin = END_HOUR * 60;
      if (nowMin >= startMin && nowMin <= endMin) {
        const topPx = ((nowMin - startMin) / 60) * PX_PER_HOUR_DAY;
        const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        html += `<div class="now-indicator-line" style="top:${topPx}px" data-time="${hhmm}"></div>`;
      }
    }

    // Time blocks
    blocks.forEach((b) => {
      const sMin = Math.max(START_HOUR * 60, timeToMinutes(b.start));
      const eMin = Math.min(END_HOUR * 60, Math.max(sMin + 20, timeToMinutes(b.end)));
      const topPx = ((sMin - START_HOUR * 60) / 60) * PX_PER_HOUR_DAY + 2;
      const heightPx = Math.max(24, ((eMin - sMin) / 60) * PX_PER_HOUR_DAY - 4);
      html += `
        <div class="time-block cat-${escapeHtml(b.cat)} ${b.done ? 'done' : ''}" style="top:${topPx}px;height:${heightPx}px" data-tb-toggle="${escapeHtml(b.id)}">
          <div class="tb-main">
            <span class="tb-time">${escapeHtml(b.start)} – ${escapeHtml(b.end)}</span>
            <span class="tb-title">${escapeHtml(b.title)}</span>
          </div>
          <div class="tb-actions">
            <span class="tb-check">${b.done ? '✓' : ''}</span>
            <button class="tb-del" type="button" data-tb-del="${escapeHtml(b.id)}" title="Xóa khung giờ">🗑</button>
          </div>
        </div>
      `;
    });

    canvas.style.height = `${totalHours * PX_PER_HOUR_DAY}px`;
    canvas.innerHTML = html;

    // Sidebar: Progress
    const doneCount = blocks.filter((b) => b.done).length;
    const pct = blocks.length ? Math.round((doneCount / blocks.length) * 100) : 0;
    document.getElementById('today-progress-pct').textContent = `${pct}%`;
    document.getElementById('today-progress-count').textContent = `${doneCount} / ${blocks.length} khung giờ đã xong`;
    document.getElementById('today-progress-bar').style.width = `${pct}%`;

    // Sidebar: Hours Breakdown
    const hoursMap = {};
    Object.keys(CATEGORIES).forEach((k) => (hoursMap[k] = 0));
    blocks.forEach((b) => {
      const hrs = Math.max(0, (timeToMinutes(b.end) - timeToMinutes(b.start)) / 60);
      hoursMap[b.cat] = (hoursMap[b.cat] || 0) + hrs;
    });
    const focusHrs = Object.entries(hoursMap)
      .filter(([k]) => k !== 'life')
      .reduce((s, [, v]) => s + v, 0);
    document.getElementById('today-total-focus').textContent = `${focusHrs.toFixed(1)}h tập trung`;

    document.getElementById('today-hours-breakdown').innerHTML = Object.entries(CATEGORIES)
      .filter(([k, meta]) => (!state.focusMode || meta.tier !== 2) && (hoursMap[k] > 0 || meta.tier > 0))
      .map(
        ([k, meta]) => `
        <div class="hb-row">
          <span class="hb-left"><i class="leg-dot" style="background:${meta.color}"></i>${escapeHtml(meta.short)}</span>
          <span class="hb-val">${hoursMap[k].toFixed(2).replace(/\.00$/, '')}h</span>
        </div>
      `
      )
      .join('');

    // Sidebar: Upcoming Reminders
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const isViewingToday = dateStr === todayStr;
    let markedNext = false;
    document.getElementById('today-reminder-list').innerHTML = blocks
      .filter((b) => b.cat !== 'life' || b.start >= '22:00')
      .map((b) => {
        const sMin = timeToMinutes(b.start);
        const isPast = isViewingToday && sMin < nowMin;
        let isNext = false;
        if (isViewingToday && !isPast && !markedNext) {
          isNext = true;
          markedNext = true;
        }
        return `
          <div class="rem-item ${isNext ? 'is-next' : ''} ${isPast ? 'is-past' : ''}">
            <span class="rem-time">${escapeHtml(b.start)}</span>
            <span>${escapeHtml(b.title)}</span>
          </div>
        `;
      })
      .join('');

    // Sidebar: Daily Note
    const noteEl = document.getElementById('today-daily-note');
    const savedNote = (state.daysData[dateStr] && state.daysData[dateStr].note) || '';
    if (document.activeElement !== noteEl) noteEl.value = savedNote;
  }

  // ---- TAB 2: TUẦN (HOURS TABLE + 7-DAY CALENDAR GRID) ----
  function renderWeekTab() {
    const startStr = state.selectedWeekStart;
    const endStr = addDays(startStr, 6);
    const fmtShort = (s) => {
      const [, m, d] = s.split('-');
      return `${d}/${m}`;
    };
    document.getElementById('week-range-label').textContent = `Tuần ${fmtShort(startStr)} đến ${fmtShort(endStr)}/${endStr.slice(0, 4)}`;

    const dayDates = [];
    const dayNames = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    for (let i = 0; i < 7; i++) dayDates.push(addDays(startStr, i));

    // Compute hours matrix
    const activeCats = Object.entries(CATEGORIES).filter(([, m]) => !state.focusMode || m.tier !== 2);
    const matrix = {};
    activeCats.forEach(([k]) => (matrix[k] = Array(7).fill(0)));

    dayDates.forEach((dStr, idx) => {
      const blocks = getDayBlocks(dStr);
      blocks.forEach((b) => {
        if (matrix[b.cat]) {
          matrix[b.cat][idx] += Math.max(0, (timeToMinutes(b.end) - timeToMinutes(b.start)) / 60);
        }
      });
    });

    const dailyFocusTotals = Array(7).fill(0);
    let t1WeekHrs = 0;
    let t2WeekHrs = 0;
    activeCats.forEach(([k, meta]) => {
      if (k === 'life') return;
      matrix[k].forEach((val, idx) => {
        dailyFocusTotals[idx] += val;
        if (meta.tier === 1) t1WeekHrs += val;
        if (meta.tier === 2) t2WeekHrs += val;
      });
    });

    const grandFocus = t1WeekHrs + t2WeekHrs;
    const t1Share = grandFocus ? Math.round((t1WeekHrs / grandFocus) * 100) : 100;
    const t2Share = grandFocus ? 100 - t1Share : 0;
    document.getElementById('week-ratio-badge').textContent = state.focusMode
      ? `Focus Mode: 100% Tier 1 (${t1WeekHrs.toFixed(1)}h)`
      : `Tier 1: ${t1Share}% (${t1WeekHrs.toFixed(1)}h) · Tier 2: ${t2Share}% (${t2WeekHrs.toFixed(1)}h)`;
    document.getElementById('week-total-hours-badge').textContent = `Tổng giờ tập trung: ${grandFocus.toFixed(1)}h`;

    // Render Hours Table
    const headRow = `
      <thead><tr>
        <th>Loại việc (giờ)</th>
        ${dayDates.map((d, i) => `<th>${dayNames[i]} ${fmtShort(d)}</th>`).join('')}
        <th>Tổng tuần</th>
      </tr></thead>
    `;
    const bodyRows = activeCats
      .map(([k, meta]) => {
        const sum = matrix[k].reduce((a, b) => a + b, 0);
        return `
          <tr>
            <td><i class="leg-dot" style="background:${meta.color};margin-right:7px"></i>${escapeHtml(meta.label)}</td>
            ${matrix[k].map((v) => `<td>${v > 0 ? v.toFixed(1).replace(/\.0$/, '') : '–'}</td>`).join('')}
            <td><strong>${sum.toFixed(1).replace(/\.0$/, '')}h</strong></td>
          </tr>
        `;
      })
      .join('');
    const totalRow = `
      <tr class="total-row">
        <td>Tổng giờ học &amp; làm tập trung (không tính nghỉ)</td>
        ${dailyFocusTotals.map((v) => `<td>${v.toFixed(1).replace(/\.0$/, '')}h</td>`).join('')}
        <td>${grandFocus.toFixed(1).replace(/\.0$/, '')}h</td>
      </tr>
    `;
    document.getElementById('week-hours-table').innerHTML = `${headRow}<tbody>${bodyRows}${totalRow}</tbody>`;

    // Render 7-Day Hourly Calendar Grid
    const todayStr = toISODate(new Date());
    const grid = document.getElementById('week-calendar-grid');
    let gHtml = `<div class="wg-head">Giờ</div>`;
    dayDates.forEach((dStr, i) => {
      gHtml += `<div class="wg-head ${dStr === todayStr ? 'is-today' : ''}" data-jump-date="${dStr}" title="Bấm để mở chi tiết ngày này">${dayNames[i]}<br>${fmtShort(dStr)}</div>`;
    });

    // Time column
    gHtml += '<div class="wg-time-col">';
    for (let h = START_HOUR; h < END_HOUR; h++) {
      gHtml += `<div class="wg-hour-cell">${String(h).padStart(2, '0')}:00</div>`;
    }
    gHtml += '</div>';

    // 7 Day Columns
    dayDates.forEach((dStr) => {
      const blocks = getDayBlocks(dStr);
      gHtml += '<div class="wg-day-col">';
      for (let h = START_HOUR; h < END_HOUR; h++) {
        gHtml += '<div class="wg-hour-cell"></div>';
      }
      blocks.forEach((b) => {
        const sMin = Math.max(START_HOUR * 60, timeToMinutes(b.start));
        const eMin = Math.min(END_HOUR * 60, Math.max(sMin + 25, timeToMinutes(b.end)));
        const topPx = ((sMin - START_HOUR * 60) / 60) * PX_PER_HOUR_WEEK + 1;
        const heightPx = Math.max(22, ((eMin - sMin) / 60) * PX_PER_HOUR_WEEK - 2);
        gHtml += `
          <div class="wg-block cat-${escapeHtml(b.cat)} ${b.done ? 'done' : ''}" style="top:${topPx}px;height:${heightPx}px" data-wg-date="${dStr}" data-wg-id="${escapeHtml(b.id)}" title="${escapeHtml(b.start)}–${escapeHtml(b.end)}: ${escapeHtml(b.title)}">
            <div class="wg-b-time">${escapeHtml(b.start)}</div>
            <div class="wg-b-title">${escapeHtml(b.title)}</div>
          </div>
        `;
      });
      gHtml += '</div>';
    });

    grid.innerHTML = gHtml;
  }

  // ---- TAB 3: THÁNG ----
  function renderMonthTab() {
    const [yr, mo] = state.selectedMonthYear.split('-').map(Number);
    document.getElementById('month-title-label').textContent = `Tháng ${mo} / ${yr}`;
    const plan = MONTH_PLANS[state.selectedMonthYear] || getPhaseInfo(`${state.selectedMonthYear}-01`);
    document.getElementById('month-focus-chip').textContent = plan.phase;

    const firstDay = new Date(yr, mo - 1, 1);
    const daysInMonth = new Date(yr, mo, 0).getDate();
    const startOffset = (firstDay.getDay() + 6) % 7; // Mon=0..Sun=6
    const todayStr = toISODate(new Date());

    let html = '';
    for (let i = 0; i < startOffset; i++) html += '<div class="m-cell empty"></div>';

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${yr}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const deadline = HARD_DEADLINES[dateStr];
      const ratio = getDayCompletionRatio(dateStr);
      const isToday = dateStr === todayStr;

      html += `
        <div class="m-cell ${isToday ? 'is-today' : ''} ${deadline ? 'is-deadline' : ''}" data-jump-date="${dateStr}">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span class="m-day-num">${d}</span>
            ${ratio > 0 ? `<span class="mono-sub">${Math.round(ratio * 100)}%</span>` : ''}
          </div>
          ${deadline ? `<span class="m-tag">${escapeHtml(deadline)}</span>` : ''}
          <div class="m-dots">
            <i class="m-dot" style="background:#558EE3" title="Data Analytics"></i>
            <i class="m-dot" style="background:#5E55A6" title="Học bổng & Tiếng Anh"></i>
            ${!state.focusMode ? '<i class="m-dot" style="background:#F5B69E" title="Tier 2"></i>' : ''}
          </div>
        </div>
      `;
    }
    document.getElementById('month-calendar-grid').innerHTML = html;

    // Month Goals Sidebar
    const t1Html = (plan.t1 || []).map((x) => `<div class="mg-pill"><strong>[Tier 1]</strong> ${escapeHtml(x)}</div>`).join('');
    const t2Html = state.focusMode
      ? ''
      : (plan.t2 || []).map((x) => `<div class="mg-pill t2 tier-2-item"><strong>[Tier 2]</strong> ${escapeHtml(x)}</div>`).join('');
    document.getElementById('month-goals-detail').innerHTML = t1Html + t2Html;
  }

  // ---- TAB 4: NĂM (12x31 YEAR ON ONE LINE + Q1-Q4 ROADMAP) ----
  function renderYearTab() {
    const metrics = computeCareerMetrics();
    document.getElementById('year-overall-badge').textContent = `Tiến độ 2027: ${metrics.yearPct}%`;

    // 12 x 31 matrix for 2027
    const matrixEl = document.getElementById('year-matrix-grid');
    let mHtml = '';
    for (let mo = 1; mo <= 12; mo++) {
      const daysInMo = new Date(2027, mo, 0).getDate();
      const qClass = mo <= 3 ? 'q1' : mo <= 6 ? 'q2' : mo <= 9 ? 'q3' : 'q4';
      mHtml += `<div class="ym-row"><span class="ym-month-lbl">T${mo}</span>`;
      for (let d = 1; d <= 31; d++) {
        if (d > daysInMo) {
          mHtml += '<span class="ym-day-cell invalid"></span>';
          continue;
        }
        const dateStr = `2027-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const dl = HARD_DEADLINES[dateStr];
        const ratio = getDayCompletionRatio(dateStr);
        const cls = dl ? 'milestone-day' : ratio >= 0.7 ? 'done-day' : qClass;
        const tip = dl ? `${d}/${mo}/2027 · 🎯 ${dl}` : `${d}/${mo}/2027 · ${Math.round(ratio * 100)}% hoàn thành`;
        mHtml += `<button class="ym-day-cell ${cls}" type="button" data-jump-date="${dateStr}" title="${escapeHtml(tip)}">${d}</button>`;
      }
      mHtml += '</div>';
    }
    matrixEl.innerHTML = mHtml;

    // Filter chips
    document.querySelectorAll('#roadmap-tier-filters .filter-chip').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tier === state.roadmapFilterTier);
    });

    // Q1-Q4 Roadmap Cards
    document.getElementById('year-quarters-grid').innerHTML = state.quarters
      .map((q) => {
        const list = q.milestones.filter((m) => {
          if (state.focusMode && m.tier === 2) return false;
          if (state.roadmapFilterTier === '1') return m.tier === 1;
          if (state.roadmapFilterTier === '2') return m.tier === 2;
          return true;
        });
        const done = list.filter((x) => x.done).length;
        const pct = list.length ? Math.round((done / list.length) * 100) : 0;

        return `
          <article class="card q-card">
            <div class="q-head">
              <div>
                <span class="phase-chip">${escapeHtml(q.code)}</span>
                <h3 class="q-title">${escapeHtml(q.title)}</h3>
              </div>
              <span class="mono-badge">${done}/${list.length} (${pct}%)</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
            <div class="milestone-stack">
              ${list
                .map(
                  (m) => `
                  <div class="ms-row ${m.done ? 'done' : ''}">
                    <input type="checkbox" data-rm-q="${q.id}" data-rm-id="${m.id}" ${m.done ? 'checked' : ''} />
                    <div class="ms-body">
                      <div class="ms-meta">
                        <span class="ms-tier ms-tier-${m.tier}">TIER ${m.tier}</span>
                        <span class="ms-cat">${escapeHtml(m.cat)}</span>
                      </div>
                      <div class="ms-text" contenteditable="true" spellcheck="false" data-rm-edit-q="${q.id}" data-rm-edit-id="${m.id}">${escapeHtml(m.text)}</div>
                    </div>
                    <button class="del-x" type="button" data-rm-del-q="${q.id}" data-rm-del-id="${m.id}" title="Xóa">×</button>
                  </div>
                `
                )
                .join('')}
            </div>
            <form class="inline-form-row" data-rm-add="${q.id}">
              <select name="tier"><option value="1">Tier 1</option><option value="2">Tier 2</option></select>
              <select name="cat"><option value="Data">Data</option><option value="Học bổng/TA">Học bổng/TA</option><option value="Apply">Apply</option><option value="Thực tập">Thực tập</option><option value="Tài chính">Tài chính</option><option value="Tiếng Trung">Tiếng Trung</option></select>
              <input type="text" name="text" placeholder="Thêm cột mốc mới..." required />
              <button type="submit" class="action-btn">+ Thêm</button>
            </form>
          </article>
        `;
      })
      .join('');
  }

  // ---- TAB 5: SỰ NGHIỆP & DATA ----
  function renderCareerTab() {
    const m = computeCareerMetrics();
    document.getElementById('career-readiness-val').textContent = `${m.readiness}%`;
    document.getElementById('career-readiness-bar').style.width = `${m.readiness}%`;
    document.getElementById('career-skills-val').textContent = `${m.skillsDone} / ${m.skillsTotal}`;
    document.getElementById('career-portfolio-val').textContent = `${m.portShipped} / 3`;
    document.getElementById('career-funnel-val').textContent = `${state.applyFunnel.cvSent} CV / ${state.applyFunnel.offers} Offer`;

    const f = state.applyFunnel;
    const cvrInt = f.cvSent ? Math.round((f.interviews / f.cvSent) * 100) : 0;
    const cvrOff = f.interviews ? Math.round((f.offers / f.interviews) * 100) : 0;
    const steps = [
      { key: 'shortlist', title: '01 · Job Shortlist', rate: 'Đích: 50' },
      { key: 'cvSent', title: '02 · CV Đã Nộp', rate: 'Đích: 35+' },
      { key: 'interviews', title: '03 · Phỏng Vấn / Test', rate: `CVR: ${cvrInt}%` },
      { key: 'offers', title: '04 · Offer Thực Tập', rate: `Close: ${cvrOff}%` },
    ];
    document.getElementById('career-funnel-grid').innerHTML = steps
      .map(
        (s) => `
        <div class="funnel-tile">
          <div class="ft-top"><span>${s.title}</span><span class="ft-rate">${s.rate}</span></div>
          <div class="ft-bot">
            <span class="ft-num">${f[s.key]}</span>
            <div class="step-btns">
              <button class="step-btn" type="button" data-funnel-key="${s.key}" data-funnel-d="-1">−</button>
              <button class="step-btn" type="button" data-funnel-key="${s.key}" data-funnel-d="1">+</button>
            </div>
          </div>
        </div>
      `
      )
      .join('');

    const statusLabel = { todo: 'Chưa làm', doing: 'Đang làm', shipped: '✓ Đã Public' };
    document.getElementById('career-portfolio-grid').innerHTML = state.portfolios
      .map((pf) => {
        const href = sanitizeUrl(pf.url);
        return `
          <article class="port-card ${pf.status}">
            <div class="port-top">
              <span class="mono-sub">${escapeHtml(pf.code)}</span>
              <button class="port-status-btn ps-${pf.status}" type="button" data-pf-cycle="${pf.id}">${statusLabel[pf.status]}</button>
            </div>
            <h3 style="margin:0;font-size:0.98rem">${escapeHtml(pf.title)}</h3>
            <div class="port-stack">${pf.stack.map((t) => `<span class="stack-tag">${escapeHtml(t)}</span>`).join('')}</div>
            <p class="card-sub">${escapeHtml(pf.desc)}</p>
            <div class="port-link-row">
              <input type="url" data-pf-url="${pf.id}" value="${escapeHtml(pf.url)}" placeholder="Dán link GitHub / Notion / Looker..." />
              ${href ? `<a class="mini-btn" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;display:inline-flex;align-items:center">Mở ↗</a>` : ''}
            </div>
          </article>
        `;
      })
      .join('');

    document.getElementById('career-skills-grid').innerHTML = state.skillStages
      .map((st, idx) => {
        const done = st.items.filter((i) => i.done).length;
        const pct = Math.round((done / st.items.length) * 100);
        const span = idx === state.skillStages.length - 1 && state.skillStages.length % 2 === 1 ? 'span-full' : '';
        return `
          <article class="card skill-card ${span}">
            <div class="q-head">
              <div>
                <span class="phase-chip">${escapeHtml(st.stage)}</span>
                <h3 class="q-title">${escapeHtml(st.title)}</h3>
              </div>
              <span class="mono-badge">${done}/${st.items.length} (${pct}%)</span>
            </div>
            <div class="skill-out">${escapeHtml(st.output)}</div>
            <div class="checklist-stack">
              ${st.items
                .map(
                  (i) => `
                  <label class="chk-item ${i.done ? 'done' : ''}">
                    <input type="checkbox" data-sk-st="${st.id}" data-sk-id="${i.id}" ${i.done ? 'checked' : ''} />
                    <span>${escapeHtml(i.text)}</span>
                  </label>
                `
                )
                .join('')}
            </div>
          </article>
        `;
      })
      .join('');
  }

  // ---- TAB 6: HỌC BỔNG & TIẾNG ANH ----
  function renderAcademicTab() {
    const todayStr = toISODate(new Date());
    document.getElementById('academic-exam-table').innerHTML = `
      <thead><tr>
        <th>Xong</th>
        <th>Mã MH</th>
        <th style="text-align:left">Tên môn học</th>
        <th>Ngày thi</th>
        <th>Giờ thi</th>
        <th>Phòng</th>
        <th>Còn</th>
        <th>Lịch ôn</th>
      </tr></thead>
      <tbody>
        ${state.examsHK1
          .map((ex) => {
            const diff = daysBetween(todayStr, ex.date);
            const countdown = ex.done ? '✓ Xong' : diff === 0 ? 'HÔM NAY!' : diff > 0 ? `Còn ${diff} ngày` : 'Đã qua';
            const cls = ex.done ? 'exam-status-done' : 'exam-status-up';
            const [y, m, d] = ex.date.split('-');
            return `
              <tr style="${ex.done ? 'opacity:0.6' : ''}">
                <td><input type="checkbox" data-exam-done="${ex.id}" ${ex.done ? 'checked' : ''} /></td>
                <td>${escapeHtml(ex.code)}</td>
                <td style="text-align:left;font-family:var(--font-sans);font-weight:700">${escapeHtml(ex.name)}</td>
                <td>${d}/${m}/${y}</td>
                <td>${escapeHtml(ex.start)}–${escapeHtml(ex.end)}</td>
                <td><span class="exam-room-pill">${escapeHtml(ex.room)} · ${escapeHtml(ex.campus)}</span></td>
                <td class="${cls}">${countdown}</td>
                <td><button class="mini-btn" type="button" data-jump-date="${ex.date}">Xem ngày</button></td>
              </tr>
            `;
          })
          .join('')}
      </tbody>
    `;

    document.getElementById('academic-semesters-grid').innerHTML = state.semesters
      .map(
        (s) => `
        <div class="sem-card">
          <div class="sem-head">
            <strong>${escapeHtml(s.name)}</strong>
            <span class="mono-sub">Nhấp để tự cập nhật điểm</span>
          </div>
          <div class="sem-metrics">
            <label>GPA mục tiêu / thực tế
              <input type="text" data-sem-id="${s.id}" data-sem-field="gpa" value="${escapeHtml(s.gpa)}" />
            </label>
            <label>Điểm Rèn Luyện
              <input type="text" data-sem-id="${s.id}" data-sem-field="drl" value="${escapeHtml(s.drl)}" />
            </label>
          </div>
          <p class="card-sub" style="margin-top:8px">${escapeHtml(s.note)}</p>
        </div>
      `
      )
      .join('');

    const done = state.englishItems.filter((x) => x.done).length;
    document.getElementById('english-progress-badge').textContent = `${Math.round((done / state.englishItems.length) * 100)}%`;
    document.getElementById('english-checklist').innerHTML = state.englishItems
      .map(
        (i) => `
        <label class="chk-item ${i.done ? 'done' : ''}">
          <input type="checkbox" data-en-id="${i.id}" ${i.done ? 'checked' : ''} />
          <span>${escapeHtml(i.text)}</span>
        </label>
      `
      )
      .join('');
  }

  // ---- TAB 7: TÀI CHÍNH & TIẾNG TRUNG (TIER 2) ----
  function renderTier2Tab() {
    const total = state.trades.length;
    const wins = state.trades.filter((t) => t.result === 'WIN').length;
    const wr = total ? Math.round((wins / total) * 100) : 0;
    document.getElementById('trade-stats-badge').textContent = `${total}/100 lệnh Demo · Winrate ${wr}%`;

    const tList = document.getElementById('trade-log-list');
    if (!total) {
      tList.innerHTML = '<p class="card-sub">Chưa có lệnh Demo nào. Ghi lại mỗi lệnh Paper Trade để phân tích xác suất & lỗi tâm lý như một Data Analyst thực thụ!</p>';
    } else {
      tList.innerHTML = state.trades
        .map(
          (t) => `
          <div class="trade-row">
            <div>
              <strong>[${escapeHtml(t.market)}] ${escapeHtml(t.symbol)}</strong>
              <span class="mono-sub"> · R:R ${escapeHtml(t.rr)} · ${escapeHtml(t.date)}</span>
              <div class="card-sub">${escapeHtml(t.note)}</div>
            </div>
            <div style="display:flex;align-items:center;gap:6px">
              <span class="tr-res tr-${escapeHtml(t.result)}">${escapeHtml(t.result)}</span>
              <button class="del-x" type="button" data-del-trade="${t.id}">×</button>
            </div>
          </div>
        `
        )
        .join('');
    }

    document.getElementById('chinese-vocab-count').textContent = String(state.chineseVocab);
    const cnDone = state.chineseItems.filter((x) => x.done).length;
    document.getElementById('chinese-progress-badge').textContent = `${Math.round((cnDone / state.chineseItems.length) * 100)}%`;
    document.getElementById('chinese-checklist').innerHTML = state.chineseItems
      .map(
        (i) => `
        <label class="chk-item ${i.done ? 'done' : ''}">
          <input type="checkbox" data-cn-id="${i.id}" ${i.done ? 'checked' : ''} />
          <span>${escapeHtml(i.text)}</span>
        </label>
      `
      )
      .join('');
  }

  // ---- TAB 8: THÓI QUEN (31-DAY MATRIX + 5 ANTI-GOALS + REVIEW) ----
  function renderHabitsTab() {
    const [yr, mo] = state.habitMonthYear.split('-').map(Number);
    const daysInMo = new Date(yr, mo, 0).getDate();
    document.getElementById('habit-month-label').textContent = `Tháng ${mo} / ${yr}`;

    const todayStr = toISODate(new Date());
    const visibleHabits = state.habits.filter((h) => !state.focusMode || h.tier !== 2);

    // Top 3 KPI summary cards
    const todayDone = visibleHabits.filter((h) => state.habitLogs[h.id] && state.habitLogs[h.id][todayStr]).length;
    document.getElementById('habit-today-stat').textContent = `${todayDone} / ${visibleHabits.length}`;
    document.getElementById('habit-today-sub').textContent =
      todayDone === visibleHabits.length && visibleHabits.length > 0
        ? 'Xuất sắc! Hoàn thành 100% thói quen hôm nay!'
        : 'Đánh dấu từng ô mỗi ngày để không đứt chuỗi.';

    let bestHabit = null;
    let bestCount = 0;
    visibleHabits.forEach((h) => {
      const log = state.habitLogs[h.id] || {};
      let c = 0;
      for (let d = 1; d <= daysInMo; d++) {
        const key = `${yr}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        if (log[key]) c++;
      }
      if (c > bestCount) {
        bestCount = c;
        bestHabit = h;
      }
    });
    document.getElementById('habit-best-stat').textContent = bestHabit ? bestHabit.name.slice(0, 26) : 'Chưa có dữ liệu';
    document.getElementById('habit-best-sub').textContent = bestHabit ? `Đạt ${bestCount}/${daysInMo} ngày trong tháng ${mo}` : 'Bấm ô ngày bên dưới để bắt đầu';

    // 31-Day Habit Matrix Table
    let head = '<thead><tr><th>Thói quen &amp; Sàn tối thiểu</th>';
    for (let d = 1; d <= daysInMo; d++) {
      const dateStr = `${yr}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      head += `<th class="${dateStr === todayStr ? 'is-today-col' : ''}">${d}</th>`;
    }
    head += '<th>Tổng</th></tr></thead>';

    const body = visibleHabits
      .map((h) => {
        const log = state.habitLogs[h.id] || {};
        let count = 0;
        let cells = '';
        for (let d = 1; d <= daysInMo; d++) {
          const dateStr = `${yr}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          const checked = Boolean(log[dateStr]);
          if (checked) count++;
          const cls = [
            dateStr === todayStr ? 'today-col' : '',
            checked ? (h.tier === 1 ? 'checked-t1' : 'checked-t2') : '',
          ].join(' ');
          cells += `<td><button class="hm-cell-btn ${cls}" type="button" data-hm-id="${h.id}" data-hm-date="${dateStr}">${checked ? '✓' : ''}</button></td>`;
        }
        return `
          <tr>
            <td>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                <div>
                  <span class="ms-tier ms-tier-${h.tier}">T${h.tier}</span>
                  <strong style="font-size:0.8rem">${escapeHtml(h.name)}</strong>
                  <div class="card-sub" style="font-size:0.71rem">${escapeHtml(h.floor)}</div>
                </div>
                <button class="del-x" type="button" data-del-hb="${h.id}" title="Xóa">×</button>
              </div>
            </td>
            ${cells}
            <td><span class="mono-sub"><strong>${count}</strong>/${daysInMo}</span></td>
          </tr>
        `;
      })
      .join('');

    document.getElementById('habit-matrix-table').innerHTML = `${head}<tbody>${body}</tbody>`;

    // 5 Anti-Goals Shields
    document.getElementById('habits-antigoals-grid').innerHTML = state.antiGoals
      .map(
        (ag) => `
        <article class="card ag-card">
          <div class="ag-head">
            <span class="phase-chip">${escapeHtml(ag.code)}</span>
            <button class="ag-win-btn" type="button" data-ag-win="${ag.id}">🛡 +1 Thắng bẫy (${ag.wins})</button>
          </div>
          <h3 style="margin:0;font-size:0.96rem">${escapeHtml(ag.trap)}</h3>
          <p class="card-sub">${escapeHtml(ag.rule)}</p>
          <div class="ag-protocol"><strong>If–Then:</strong> ${escapeHtml(ag.protocol)}</div>
        </article>
      `
      )
      .join('');

    // Sunday Reviews
    const rList = document.getElementById('review-history-list');
    rList.innerHTML = state.reviews.length
      ? state.reviews
          .map(
            (r) => `
            <div class="rev-card">
              <div class="rev-head"><span>Chủ Nhật · ${escapeHtml(r.date)}</span><button class="del-x" type="button" data-del-rev="${r.id}">×</button></div>
              <div><strong>Ship thật:</strong> ${escapeHtml(r.shipped)}</div>
              <div><strong>Cạm bẫy gặp phải:</strong> ${escapeHtml(r.trap)}</div>
              <div><strong>1 việc sống còn tuần tới:</strong> ${escapeHtml(r.next)}</div>
            </div>
          `
          )
          .join('')
      : '<p class="card-sub">Chưa có bản Review Chủ Nhật nào. Hãy viết bản đầu tiên vào cuối tuần này!</p>';
  }

  // ---- TAB 9: LỊCH IN ----
  function renderPrintTab() {
    const startStr = state.selectedWeekStart;
    const dayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ Nhật'];
    const sampleMon = getDayBlocks(startStr);
    const sampleSat = getDayBlocks(addDays(startStr, 5));
    const sampleSun = getDayBlocks(addDays(startStr, 6));

    document.getElementById('print-sheet-preview').innerHTML = `
      <div style="border-bottom:2px solid #2D2856;padding-bottom:12px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:10px">
        <div>
          <h2 style="margin:0;font-size:1.35rem">${escapeHtml(state.profile.title)}</h2>
          <p class="card-sub" style="margin-top:4px">NORTH STAR: Thực tập Marketing Data Analytics Kỳ 1 Năm 3 (${state.profile.internDeadline}) · Hard Deadline 10 CV đầu tiên (${state.profile.applyDeadline}) · GPA Săn Học Bổng ≥ 3.60</p>
        </div>
        <span class="mono-badge">Mô hình 80/20 · Tuần ${startStr}</span>
      </div>

      <div style="display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:14px;margin-bottom:18px">
        <div>
          <h3 style="margin:0 0 8px">Khung giờ chuẩn Thứ 2 – Thứ 6</h3>
          ${sampleMon.map((b) => `<div style="font-size:0.78rem;padding:4px 0;border-bottom:1px dashed var(--border-soft)"><strong>${b.start}–${b.end}</strong> · ${escapeHtml(b.title)}</div>`).join('')}
        </div>
        <div>
          <h3 style="margin:0 0 8px">Thứ 7 (Portfolio Sprint)</h3>
          ${sampleSat.map((b) => `<div style="font-size:0.78rem;padding:4px 0;border-bottom:1px dashed var(--border-soft)"><strong>${b.start}–${b.end}</strong> · ${escapeHtml(b.title)}</div>`).join('')}
        </div>
        <div>
          <h3 style="margin:0 0 8px">Chủ Nhật (Review &amp; Hồi pin)</h3>
          ${sampleSun.map((b) => `<div style="font-size:0.78rem;padding:4px 0;border-bottom:1px dashed var(--border-soft)"><strong>${b.start}–${b.end}</strong> · ${escapeHtml(b.title)}</div>`).join('')}
        </div>
      </div>

      <div style="padding:12px 14px;border-radius:12px;background:var(--bg-inset);font-size:0.8rem">
        <strong>5 Rào chắn thép dán trước bàn học:</strong>
        (1) 90p đầu ngày KHÔNG TikTok/Reels · (2) Luật 30/70 Output-First chống Tutorial Hell · (3) 23:00 tắt máy, 23:30 ngủ đủ 7h · (4) Never Miss Twice — giữ sàn tối thiểu 15p · (5) Ship at 70% &amp; 01/07/2027 gửi ngay 10 CV đầu tiên!
      </div>
    `;
  }

  // ---- TAB 10: TRỢ LÝ NHẮC VIỆC ----
  function renderAssistantTab() {
    document.getElementById('chk-sound-enabled').checked = state.assistant.sound;
    document.getElementById('select-lead-minutes').value = String(state.assistant.leadMinutes);
    document.getElementById('input-setting-apply-date').value = state.profile.applyDeadline;
    document.getElementById('input-setting-intern-date').value = state.profile.internDeadline;

    const statusEl = document.getElementById('notif-permission-status');
    if (!('Notification' in window)) {
      statusEl.textContent = 'Trình duyệt hiện tại không hỗ trợ Notification API (vẫn dùng được chuông âm thanh + xuất .ics điện thoại).';
    } else if (Notification.permission === 'granted') {
      statusEl.textContent = 'Trạng thái quyền thông báo: ✓ Đã bật — trợ lý sẽ báo pop-up + chuông đúng giờ.';
    } else if (Notification.permission === 'denied') {
      statusEl.textContent = 'Trạng thái quyền thông báo: Đã bị chặn trong cài đặt trình duyệt (chuông âm thanh vẫn hoạt động).';
    } else {
      statusEl.textContent = 'Trạng thái quyền thông báo: Chưa cấp quyền — bấm nút "Cấp quyền thông báo trình duyệt" ở trên.';
    }
  }

  function renderAll() {
    applyGlobalUI();
    renderTodayTab();
    renderWeekTab();
    renderMonthTab();
    renderYearTab();
    renderCareerTab();
    renderAcademicTab();
    renderTier2Tab();
    renderHabitsTab();
    renderPrintTab();
    renderAssistantTab();
    updateFloatingAssistantAndReminders();
  }

  // =========================================================================
  // EVENT BINDINGS
  // =========================================================================

  function jumpToDate(dateStr) {
    state.selectedDate = dateStr;
    state.selectedWeekStart = getMondayOf(dateStr);
    state.selectedMonthYear = dateStr.slice(0, 7);
    state.activeTab = 'today';
    saveState();
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function bindEvents() {
    // Top controls
    const toggleFocus = () => {
      state.focusMode = !state.focusMode;
      saveState();
      renderAll();
      showToast(state.focusMode ? '⚡ Focus Mode BẬT — Đã ẩn Tier 2 để dồn 100% lực cho Tier 1!' : 'Đã tắt Focus Mode — Quay lại chế độ 80/20.');
    };
    document.getElementById('btn-focus-mode').addEventListener('click', toggleFocus);
    document.getElementById('btn-focus-off').addEventListener('click', toggleFocus);

    document.getElementById('btn-alarm-toggle').addEventListener('click', () => {
      state.assistant.enabled = !state.assistant.enabled;
      saveState();
      applyGlobalUI();
      showToast(state.assistant.enabled ? '🔔 Đã bật trợ lý nhắc việc theo giờ.' : 'Đã tạm tắt nhắc việc tự động.');
    });

    document.getElementById('btn-theme-toggle').addEventListener('click', () => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      saveState();
      applyGlobalUI();
    });

    document.getElementById('btn-export-ics-top').addEventListener('click', () => exportWeekICS(state.selectedWeekStart));
    document.getElementById('btn-export-ics-week').addEventListener('click', () => exportWeekICS(state.selectedWeekStart));
    document.getElementById('btn-export-ics-main').addEventListener('click', () => exportWeekICS(state.selectedWeekStart));
    document.getElementById('btn-export-ics-deadlines').addEventListener('click', exportDeadlinesICS);
    document.getElementById('btn-export-ics-exams').addEventListener('click', exportExamsICS);
    document.getElementById('btn-export-ics-exams-2').addEventListener('click', exportExamsICS);

    // Editable Title / Subtitle
    const titleEl = document.getElementById('editable-title');
    titleEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); titleEl.blur(); } });
    titleEl.addEventListener('blur', () => {
      state.profile.title = titleEl.textContent.trim() || state.profile.title;
      saveState();
    });
    const subEl = document.getElementById('editable-subtitle');
    subEl.addEventListener('blur', () => {
      state.profile.subtitle = subEl.textContent.trim() || state.profile.subtitle;
      saveState();
    });

    // Main 10 Tabs
    document.querySelector('.main-tabs').addEventListener('click', (e) => {
      const btn = e.target.closest('.tab-pill');
      if (!btn) return;
      state.activeTab = btn.dataset.tab;
      saveState();
      syncTabs();
    });

    // Floating assistant Jump button
    document.getElementById('fa-jump-btn').addEventListener('click', () => jumpToDate(toISODate(new Date())));

    // ---- TAB 1 EVENTS (HÔM NAY) ----
    document.getElementById('btn-today-now').addEventListener('click', () => jumpToDate(toISODate(new Date())));
    document.getElementById('btn-today-prev').addEventListener('click', () => {
      state.selectedDate = addDays(state.selectedDate, -1);
      saveState();
      renderTodayTab();
    });
    document.getElementById('btn-today-next').addEventListener('click', () => {
      state.selectedDate = addDays(state.selectedDate, 1);
      saveState();
      renderTodayTab();
    });
    document.getElementById('input-today-date').addEventListener('change', (e) => {
      if (e.target.value) {
        state.selectedDate = e.target.value;
        saveState();
        renderTodayTab();
      }
    });

    const addForm = document.getElementById('form-add-block');
    document.getElementById('btn-add-block-open').addEventListener('click', () => { addForm.hidden = !addForm.hidden; });
    document.getElementById('btn-add-block-cancel').addEventListener('click', () => { addForm.hidden = true; });
    addForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const start = addForm.elements.start.value;
      const end = addForm.elements.end.value;
      const cat = addForm.elements.cat.value;
      const title = addForm.elements.title.value.trim();
      if (!title || timeToMinutes(end) <= timeToMinutes(start)) {
        showToast('Giờ kết thúc phải sau giờ bắt đầu nhé!');
        return;
      }
      const rec = ensureCustomBlocks(state.selectedDate);
      rec.customBlocks.push({ id: 'c_' + Date.now(), start, end, cat, title });
      addForm.elements.title.value = '';
      addForm.hidden = true;
      saveState();
      renderTodayTab();
      renderWeekTab();
      updateFloatingAssistantAndReminders();
      showToast('Đã thêm khung giờ mới vào lịch!');
    });

    document.getElementById('today-timeline-canvas').addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-tb-del]');
      if (delBtn) {
        e.stopPropagation();
        const rec = ensureCustomBlocks(state.selectedDate);
        rec.customBlocks = rec.customBlocks.filter((b) => b.id !== delBtn.dataset.tbDel);
        saveState();
        renderTodayTab();
        renderWeekTab();
        return;
      }
      const block = e.target.closest('[data-tb-toggle]');
      if (block) {
        toggleBlockDone(state.selectedDate, block.dataset.tbToggle);
        renderTodayTab();
        renderWeekTab();
        renderMonthTab();
        renderYearTab();
      }
    });

    document.getElementById('today-daily-note').addEventListener('input', (e) => {
      const rec = getDayRecord(state.selectedDate);
      rec.note = e.target.value;
      saveState();
    });

    document.getElementById('btn-test-chime-side').addEventListener('click', () => {
      playGentleChime();
      showToast('🔔 Chuông nhắc việc hoạt động tốt!');
    });

    // ---- TAB 2 EVENTS (TUẦN) ----
    document.getElementById('btn-week-now').addEventListener('click', () => {
      state.selectedWeekStart = getMondayOf(toISODate(new Date()));
      saveState();
      renderWeekTab();
      renderPrintTab();
    });
    document.getElementById('btn-week-prev').addEventListener('click', () => {
      state.selectedWeekStart = addDays(state.selectedWeekStart, -7);
      saveState();
      renderWeekTab();
      renderPrintTab();
    });
    document.getElementById('btn-week-next').addEventListener('click', () => {
      state.selectedWeekStart = addDays(state.selectedWeekStart, 7);
      saveState();
      renderWeekTab();
      renderPrintTab();
    });

    document.getElementById('week-calendar-grid').addEventListener('click', (e) => {
      const jump = e.target.closest('[data-jump-date]');
      if (jump) { jumpToDate(jump.dataset.jumpDate); return; }
      const blk = e.target.closest('[data-wg-id]');
      if (blk) {
        toggleBlockDone(blk.dataset.wgDate, blk.dataset.wgId);
        renderWeekTab();
        renderTodayTab();
      }
    });

    // ---- TAB 3 EVENTS (THÁNG) ----
    const shiftMonth = (ym, delta) => {
      const [y, m] = ym.split('-').map(Number);
      const d = new Date(y, m - 1 + delta, 1);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    };
    document.getElementById('btn-month-now').addEventListener('click', () => {
      const n = new Date();
      state.selectedMonthYear = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}`;
      saveState();
      renderMonthTab();
    });
    document.getElementById('btn-month-prev').addEventListener('click', () => {
      state.selectedMonthYear = shiftMonth(state.selectedMonthYear, -1);
      saveState();
      renderMonthTab();
    });
    document.getElementById('btn-month-next').addEventListener('click', () => {
      state.selectedMonthYear = shiftMonth(state.selectedMonthYear, 1);
      saveState();
      renderMonthTab();
    });
    document.getElementById('month-calendar-grid').addEventListener('click', (e) => {
      const cell = e.target.closest('[data-jump-date]');
      if (cell) jumpToDate(cell.dataset.jumpDate);
    });

    // ---- TAB 4 EVENTS (NĂM) ----
    document.getElementById('year-matrix-grid').addEventListener('click', (e) => {
      const cell = e.target.closest('[data-jump-date]');
      if (cell) jumpToDate(cell.dataset.jumpDate);
    });
    document.getElementById('roadmap-tier-filters').addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-chip');
      if (!btn) return;
      state.roadmapFilterTier = btn.dataset.tier;
      saveState();
      renderYearTab();
    });

    const yearQGrid = document.getElementById('year-quarters-grid');
    yearQGrid.addEventListener('change', (e) => {
      const qid = e.target.dataset.rmQ;
      const mid = e.target.dataset.rmId;
      if (!qid || !mid) return;
      const q = state.quarters.find((x) => x.id === qid);
      const m = q && q.milestones.find((x) => x.id === mid);
      if (m) { m.done = e.target.checked; saveState(); renderYearTab(); }
    });
    yearQGrid.addEventListener('click', (e) => {
      const del = e.target.closest('[data-rm-del-q]');
      if (del) {
        const q = state.quarters.find((x) => x.id === del.dataset.rmDelQ);
        if (q) { q.milestones = q.milestones.filter((m) => m.id !== del.dataset.rmDelId); saveState(); renderYearTab(); }
      }
    });
    yearQGrid.addEventListener('blur', (e) => {
      const qid = e.target.dataset.rmEditQ;
      const mid = e.target.dataset.rmEditId;
      if (!qid || !mid) return;
      const q = state.quarters.find((x) => x.id === qid);
      const m = q && q.milestones.find((x) => x.id === mid);
      if (m && e.target.textContent.trim()) { m.text = e.target.textContent.trim(); saveState(); }
    }, true);
    yearQGrid.addEventListener('submit', (e) => {
      const form = e.target.closest('[data-rm-add]');
      if (!form) return;
      e.preventDefault();
      const q = state.quarters.find((x) => x.id === form.dataset.rmAdd);
      const txt = form.elements.text.value.trim();
      if (!q || !txt) return;
      q.milestones.push({ id: 'm_' + Date.now(), tier: Number(form.elements.tier.value), cat: form.elements.cat.value, text: txt, done: false });
      form.elements.text.value = '';
      saveState();
      renderYearTab();
    });

    // ---- TAB 5 EVENTS (SỰ NGHIỆP & DATA) ----
    const careerTab = document.getElementById('tab-career');
    careerTab.addEventListener('click', (e) => {
      const fBtn = e.target.closest('[data-funnel-key]');
      if (fBtn) {
        const k = fBtn.dataset.funnelKey;
        state.applyFunnel[k] = Math.max(0, (state.applyFunnel[k] || 0) + Number(fBtn.dataset.funnelD));
        saveState();
        renderCareerTab();
        return;
      }
      const pBtn = e.target.closest('[data-pf-cycle]');
      if (pBtn) {
        const pf = state.portfolios.find((p) => p.id === pBtn.dataset.pfCycle);
        if (pf) {
          const order = ['todo', 'doing', 'shipped'];
          pf.status = order[(order.indexOf(pf.status) + 1) % order.length];
          saveState();
          renderCareerTab();
        }
      }
    });
    careerTab.addEventListener('change', (e) => {
      if (e.target.dataset.skSt) {
        const st = state.skillStages.find((s) => s.id === e.target.dataset.skSt);
        const it = st && st.items.find((i) => i.id === e.target.dataset.skId);
        if (it) { it.done = e.target.checked; saveState(); renderCareerTab(); renderYearTab(); }
        return;
      }
      if (e.target.dataset.pfUrl) {
        const pf = state.portfolios.find((p) => p.id === e.target.dataset.pfUrl);
        if (pf) { pf.url = e.target.value.trim(); saveState(); renderCareerTab(); }
      }
    });

    // ---- TAB 6 EVENTS (HỌC BỔNG & TIẾNG ANH) ----
    const acadTab = document.getElementById('tab-academic');
    acadTab.addEventListener('click', (e) => {
      const jump = e.target.closest('[data-jump-date]');
      if (jump) jumpToDate(jump.dataset.jumpDate);
    });
    acadTab.addEventListener('input', (e) => {
      if (e.target.dataset.semId) {
        const sem = state.semesters.find((s) => s.id === e.target.dataset.semId);
        if (sem) { sem[e.target.dataset.semField] = e.target.value; saveState(); }
      }
    });
    acadTab.addEventListener('change', (e) => {
      if (e.target.dataset.examDone) {
        const ex = state.examsHK1.find((x) => x.id === e.target.dataset.examDone);
        if (ex) { ex.done = e.target.checked; saveState(); applyGlobalUI(); renderAcademicTab(); }
        return;
      }
      if (e.target.dataset.enId) {
        const it = state.englishItems.find((x) => x.id === e.target.dataset.enId);
        if (it) { it.done = e.target.checked; saveState(); renderAcademicTab(); }
      }
    });

    // ---- TAB 7 EVENTS (TÀI CHÍNH & TIẾNG TRUNG) ----
    document.getElementById('form-add-trade').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      state.trades.unshift({
        id: 'tr_' + Date.now(),
        date: toISODate(new Date()),
        market: f.elements.market.value,
        symbol: f.elements.symbol.value.trim().toUpperCase(),
        rr: f.elements.rr.value.trim() || '1:2',
        result: f.elements.result.value,
        note: f.elements.note.value.trim(),
      });
      f.elements.symbol.value = '';
      f.elements.note.value = '';
      saveState();
      renderTier2Tab();
      showToast('Đã ghi lệnh vào Demo Trading Journal!');
    });
    const tier2Tab = document.getElementById('tab-tier2');
    tier2Tab.addEventListener('click', (e) => {
      const del = e.target.closest('[data-del-trade]');
      if (del) { state.trades = state.trades.filter((t) => t.id !== del.dataset.delTrade); saveState(); renderTier2Tab(); return; }
      const vb = e.target.closest('[data-vocab-delta]');
      if (vb) { state.chineseVocab = Math.max(0, state.chineseVocab + Number(vb.dataset.vocabDelta)); saveState(); renderTier2Tab(); }
    });
    tier2Tab.addEventListener('change', (e) => {
      if (e.target.dataset.cnId) {
        const it = state.chineseItems.find((x) => x.id === e.target.dataset.cnId);
        if (it) { it.done = e.target.checked; saveState(); renderTier2Tab(); }
      }
    });

    // ---- TAB 8 EVENTS (THÓI QUEN 31 NGÀY + ANTI-GOALS + REVIEW) ----
    document.getElementById('btn-habit-month-prev').addEventListener('click', () => {
      state.habitMonthYear = shiftMonth(state.habitMonthYear, -1);
      saveState();
      renderHabitsTab();
    });
    document.getElementById('btn-habit-month-next').addEventListener('click', () => {
      state.habitMonthYear = shiftMonth(state.habitMonthYear, 1);
      saveState();
      renderHabitsTab();
    });
    document.getElementById('tab-habits').addEventListener('click', (e) => {
      const cell = e.target.closest('[data-hm-id]');
      if (cell) {
        const hid = cell.dataset.hmId;
        const dStr = cell.dataset.hmDate;
        if (!state.habitLogs[hid]) state.habitLogs[hid] = {};
        state.habitLogs[hid][dStr] = !state.habitLogs[hid][dStr];
        saveState();
        renderHabitsTab();
        return;
      }
      const delHb = e.target.closest('[data-del-hb]');
      if (delHb) { state.habits = state.habits.filter((h) => h.id !== delHb.dataset.delHb); saveState(); renderHabitsTab(); return; }
      const agBtn = e.target.closest('[data-ag-win]');
      if (agBtn) {
        const ag = state.antiGoals.find((a) => a.id === agBtn.dataset.agWin);
        if (ag) { ag.wins++; saveState(); renderHabitsTab(); showToast(`🛡 +1 Ngày thắng ${ag.code}!`); }
        return;
      }
      const delRev = e.target.closest('[data-del-rev]');
      if (delRev) { state.reviews = state.reviews.filter((r) => r.id !== delRev.dataset.delRev); saveState(); renderHabitsTab(); }
    });
    document.getElementById('form-add-habit').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      const name = f.elements.name.value.trim();
      if (!name) return;
      state.habits.push({ id: 'hb_' + Date.now(), tier: Number(f.elements.tier.value), name, floor: f.elements.floor.value.trim() || 'Sàn tối thiểu: 15 phút' });
      f.elements.name.value = '';
      f.elements.floor.value = '';
      saveState();
      renderHabitsTab();
    });
    document.getElementById('form-sunday-review').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      const shipped = f.elements.shipped.value.trim();
      const trap = f.elements.trap.value.trim();
      const next = f.elements.next.value.trim();
      if (!shipped && !trap && !next) return;
      state.reviews.unshift({ id: 'rv_' + Date.now(), date: toISODate(new Date()), shipped: shipped || '–', trap: trap || '–', next: next || '–' });
      f.reset();
      saveState();
      renderHabitsTab();
      showToast('Đã lưu Nhật ký Review Chủ Nhật!');
    });

    // ---- TAB 9 EVENTS (LỊCH IN) ----
    document.getElementById('btn-print-now').addEventListener('click', () => window.print());

    // ---- TAB 10 EVENTS (TRỢ LÝ NHẮC VIỆC) ----
    document.getElementById('chk-sound-enabled').addEventListener('change', (e) => {
      state.assistant.sound = e.target.checked;
      saveState();
    });
    document.getElementById('select-lead-minutes').addEventListener('change', (e) => {
      state.assistant.leadMinutes = Number(e.target.value);
      saveState();
    });
    document.getElementById('btn-request-notif').addEventListener('click', () => {
      if (!('Notification' in window)) {
        showToast('Trình duyệt không hỗ trợ Notification API.');
        return;
      }
      Notification.requestPermission().then(() => {
        renderAssistantTab();
        showToast('Đã cập nhật quyền thông báo trình duyệt.');
      });
    });
    document.getElementById('btn-test-alarm').addEventListener('click', () => {
      fireReminderAlert({ start: 'NGAY BÂY GIỜ', title: 'Deep Work Marketing Data Analytics (Thử chuông)' }, 0);
    });
    document.getElementById('input-setting-apply-date').addEventListener('change', (e) => {
      if (e.target.value) { state.profile.applyDeadline = e.target.value; saveState(); applyGlobalUI(); renderPrintTab(); }
    });
    document.getElementById('input-setting-intern-date').addEventListener('change', (e) => {
      if (e.target.value) { state.profile.internDeadline = e.target.value; saveState(); applyGlobalUI(); renderPrintTab(); }
    });

    document.getElementById('btn-backup-json').addEventListener('click', () => {
      downloadFile(`vision-2027-backup-${toISODate(new Date())}.json`, JSON.stringify(state, null, 2), 'application/json');
      showToast('Đã tải file Backup JSON!');
    });
    document.getElementById('input-restore-json').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed || !parsed.quarters || !parsed.skillStages) throw new Error('Invalid');
          state = { ...createDefaultState(), ...parsed };
          saveState();
          renderAll();
          showToast('Khôi phục dữ liệu từ file Backup thành công!');
        } catch {
          showToast('File JSON không đúng định dạng Vision 2027!');
        }
        e.target.value = '';
      };
      reader.readAsText(file);
    });
    document.getElementById('btn-reset-all').addEventListener('click', () => {
      if (confirm('Đặt lại toàn bộ dữ liệu Vision 2027 về mặc định?')) {
        state = createDefaultState();
        saveState();
        renderAll();
        showToast('Đã đặt lại dữ liệu mặc định!');
      }
    });

    // ---- CLOUD SYNC & PIN PROTECTION EVENTS ----
    document.getElementById('btn-cloud-status').addEventListener('click', () => {
      if (cloud.connected && (cloud.locked || (cloud.hasPin && !cloud.canWrite))) {
        showPinModal(cloud.locked);
      } else {
        state.activeTab = 'assistant';
        saveState(true);
        syncTabs();
      }
    });
    document.getElementById('btn-cloud-push').addEventListener('click', () => {
      if (!cloud.connected) {
        showToast('Bạn đang mở bản Local — hãy mở link Vercel public để đồng bộ Postgres Database.');
        return;
      }
      pushCloudState(false);
    });
    document.getElementById('btn-cloud-pull').addEventListener('click', () => pullCloudState(false));

    document.getElementById('form-pin-settings').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!cloud.connected) {
        showToast('Tính năng mã PIN hoạt động trên bản web có nối Database (Vercel).');
        return;
      }
      const f = e.target;
      const currentPin = f.elements.currentPin.value.trim() || getSavedPin();
      const newPin = f.elements.newPin.value.trim();
      const privateRead = f.elements.privateRead.checked;
      if (newPin.length < 4) {
        showToast('Mã PIN mới phải có ít nhất 4 ký tự!');
        return;
      }
      try {
        const res = await fetch('/api/state', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profileId: PROFILE_ID, action: 'set_pin', currentPin, newPin, privateRead, state }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'Không đặt được mã PIN.');
          return;
        }
        storePin(newPin, true);
        cloud.hasPin = true;
        cloud.privateRead = privateRead;
        cloud.canWrite = true;
        f.elements.currentPin.value = '';
        f.elements.newPin.value = '';
        updateCloudUI();
        showToast('🔐 Đã lưu mã PIN bảo vệ Database thành công!');
      } catch {
        showToast('Lỗi kết nối khi lưu mã PIN.');
      }
    });

    document.getElementById('btn-clear-pin').addEventListener('click', async () => {
      if (!cloud.connected || !cloud.hasPin) {
        showToast('Hiện chưa đặt mã PIN.');
        return;
      }
      const currentPin = document.querySelector('#form-pin-settings [name="currentPin"]').value.trim() || getSavedPin();
      try {
        const res = await fetch('/api/state', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profileId: PROFILE_ID, action: 'clear_pin', currentPin }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'Mã PIN hiện tại không đúng.');
          return;
        }
        clearStoredPin();
        cloud.hasPin = false;
        cloud.privateRead = false;
        cloud.canWrite = true;
        updateCloudUI();
        showToast('Đã gỡ mã PIN bảo vệ.');
      } catch {
        showToast('Lỗi kết nối khi gỡ mã PIN.');
      }
    });

    document.getElementById('btn-pin-cancel').addEventListener('click', () => {
      document.getElementById('pin-modal').hidden = true;
    });

    document.getElementById('form-pin-unlock').addEventListener('submit', async (e) => {
      e.preventDefault();
      const pinInput = document.getElementById('input-pin-unlock');
      const remember = document.getElementById('chk-remember-pin').checked;
      const pin = pinInput.value.trim();
      if (!pin) return;
      try {
        const res = await fetch('/api/state', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profileId: PROFILE_ID, action: 'verify_pin', currentPin: pin }),
        });
        const data = await res.json();
        if (!res.ok || !data.valid) {
          showToast('Mã PIN không đúng — thử lại nhé!');
          return;
        }
        storePin(pin, remember);
        pinInput.value = '';
        document.getElementById('pin-modal').hidden = true;
        cloud.locked = false;
        cloud.canWrite = true;
        await pullCloudState(true);
        showToast('🔓 Đã mở khóa quyền đồng bộ Database!');
      } catch {
        showToast('Lỗi kết nối khi kiểm tra mã PIN.');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderAll();
    bindEvents();
    updateCloudUI();
    pullCloudState(true);
    // Tick every 30s to keep live time line & reminder widget updated
    setInterval(() => {
      updateFloatingAssistantAndReminders();
      if (state.activeTab === 'today' && state.selectedDate === toISODate(new Date())) {
        renderTodayTab();
      }
    }, 30000);
  });
})();
