# Changelog — TinHocPortal (CSE122 BTL-20 · Nhóm `404_NOT_FOUND`)

Tất cả các thay đổi quan trọng của dự án đều được ghi nhận theo chuẩn Conventional Commits.

## [1.1.1] — 2026-12-30
### Fixed (Rà soát chuyên sâu Responsive, Bảo vệ dữ liệu & Nghiệp vụ toàn hệ thống)
- **Responsive Mobile/Tablet (`320px`, `390px`, `768px`, `1440px`):** khắc phục tràn ngang trên toàn bộ 31 trang (Topbar 2 hàng thống nhất ở `<= 640px`, chống tràn huy hiệu `index.html`, lưới thẻ chấm bài `teacher-grading.html`, bảng dữ liệu cuộn ngang độc lập không bóp dọc nút bấm, tôn trọng `[hidden]`), bổ sung `favicon.svg` cho cả 31 trang.
- **Khung dùng chung & Trang cá nhân (`js/ui.js`, `pages-common.js`):** đồng bộ chuông thông báo Topbar với trung tâm thông báo theo thời gian thực, kiểm tra hợp lệ Họ tên & trạng thái Khách trên `profile.html`, kiểm tra URL JSON Server cục bộ & xác nhận trước khi khôi phục `db.json` trên `settings.html`, đồng bộ tức thì nút chuyển Dark Mode.
- **Phân hệ Giảng viên & Quản trị viên (`pages-teacher.js`, `pages-admin.js`):** chuẩn hóa bước mô phỏng mặc định và kiểm tra mã `Tab|action` cho đủ 6 phần mềm, tự đồng bộ Chương ↔ Phần mềm, bổ sung nút *"Hủy sửa"* và chỉnh sửa câu hỏi trắc nghiệm (chặn trùng phương án), gắn thanh kiểm thử trạng thái UI và chốt chặn phân quyền Runtime trên toàn bộ 8 trang Giảng viên & 3 trang Quản trị viên; mở rộng `tests/check-links.js` quét trọn bộ 31 tệp HTML + 15 tệp JS.

## [1.1.0] — 2026-12-23
### Added
- **Đạt trọn 25/25 màn hình bắt buộc + 6 màn hình mở rộng (31 trang HTML5, 15 tệp JS):**
  - Gộp phân hệ **Quản trị viên (`TASK-09`)** của Đỗ Thị Ngọc Ánh: `admin-dashboard.html`, `admin-user-management.html`, `admin-curriculum-config.html`, `js/modules/pages-admin.js`.
  - Gộp 3 trang mở rộng **Giảng viên (`TASK-11`)** của Ngô Sỹ Quyết: `teacher-quiz-manage.html`, `teacher-class-management.html`, `teacher-announcements.html`.
  - Gộp & bổ sung JS controller cho 3 trang mở rộng **Khách / Sinh viên (`PR #11`)** của Phạm Hoàng Hải: `student-practice-list.html`, `visitor-shortcuts-guide.html`, `visitor-software-catalog.html`.
- **Mở rộng bộ mô phỏng tương tác lên đủ 6 phần mềm (`js/modules/simulator.js`):** hỗ trợ đầy đủ `Word`, `Excel`, `PowerPoint`, `File Explorer`, `Chrome`, `Scratch` kèm cảnh báo khi gặp phần mềm/bước chưa hỗ trợ.
- **Bộ kiểm thử tự động & CI (`tests/`):** bổ sung `tests/verify-project.js`, `tests/check-links.js`, `tests/dev-server.js`; **GitHub Actions CI** xanh 100% trên cả `dev` và `main` với `0` liên kết gãy.

### Fixed (11 hạng mục QA tích hợp)
- Đồng bộ bước thực hành `pr01`–`pr06` giữa `db.json`, `js/seed-data.js` và `js/modules/simulator.js` (hết kẹt ở bước 1).
- Thống nhất trường ghi chú & nhận xét bài nộp (`note`/`answer`, `teacherFeedback`/`feedback`) trên cả luồng Sinh viên và Giảng viên.
- Sửa trang Giảng viên: tra cứu tên sinh viên & tên bài qua khóa ngoại, xử lý thiếu số bước, không điền sẵn điểm `8.5`, chặn lưu điểm rỗng khi chọn `Đạt` nhưng vẫn cho phép điểm `0`.
- Sửa nút **Đăng xuất** gọi `THP.auth.logout(true)` để xóa phiên đăng nhập sạch hoàn toàn.
- Sửa Dashboard Sinh viên lọc theo đúng `studentId` hiện tại và gom nhóm `quizAttempts` theo `attemptId`.
- Sửa Phân tích năng lực lớp tính điểm thật theo từng phần mềm (`softwareTitles`), hiển thị `"Chưa có dữ liệu"` khi thiếu mẫu và sinh nhận định động.
- Sửa điều hướng Chương 2–6 truyền đúng `id`/`chapter`, bổ sung chọn chương `ch01`–`ch06` khi tạo/sửa bài giảng & bài thực hành, ẩn bài `pending`/`draft`/`archived` ở phía Sinh viên & Khách.
- Hoàn thiện dữ liệu mặc định cho Trung tâm thông báo (`notifications.html`) và thống kê trang chủ (`index.html`).

## [1.0.0] — 2026-12-07 → 2026-12-21
### Added
- Khởi tạo kiến trúc dự án, Design Tokens, Responsive & Dark Mode (`TASK-01`, `TASK-02`), Mock API `db.json` / `api.js` / `auth.js` (`TASK-03`).
- Xây dựng khung dùng chung (`TASK-04`), phân hệ Khách (`TASK-05`), Xác thực & Trắc nghiệm giải thích (`TASK-06`), Quản lý bài giảng & thực hành GV (`TASK-07`), 3 điểm nhấn trực quan SV (`TASK-08`), Chấm bài & Phân tích GV + Hồ sơ/Cài đặt/Thông báo (`TASK-10`).
- Hoàn thiện bộ thiết kế Figma (Design System, 24 Desktop 1440px, 9 Tablet 768px, 11 Mobile 390px) và bảng quản lý tiến độ Trello / VietCodeDi LMS.
