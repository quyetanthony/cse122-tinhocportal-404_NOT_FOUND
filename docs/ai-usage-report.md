# Khai báo sử dụng công cụ AI hỗ trợ (AI Usage Disclosure — Mục 21)

> **Nhóm thực hiện:** `404_NOT_FOUND` — **Ngô Sỹ Quyết (SV3 · Nhóm trưởng)** · **Phạm Hoàng Hải (SV1)** · **Đỗ Thị Ngọc Ánh (SV2)**  
> **Đề tài:** BTL-20 TinHocPortal — Học phần Phát triển ứng dụng Web cơ bản (`CSE122`)

## 1. Công cụ AI đã sử dụng
- **Gemini / Antigravity** (và công cụ hỗ trợ trong VS Code): tham khảo kiến trúc thư mục Frontend thuần HTML/CSS/JS, thiết kế Design System trên Figma, gợi ý cấu trúc bộ mô phỏng phần mềm từng bước, hỗ trợ viết script kiểm thử tự động (`tests/verify-project.js`, `tests/check-links.js`) và rà soát lỗi tích hợp giữa các nhánh của 3 thành viên.

## 2. Các nhóm tác vụ / prompt tiêu biểu đã dùng
- Chuẩn hóa cấu trúc dữ liệu `db.json` gồm 8 thực thể bắt buộc (`users`, `chapters`, `lessons`, `practices`, `submissions`, `quizzes`, `softwareTitles`, `quizAttempts`) và đồng bộ 1-1 với `js/seed-data.js`.
- Gợi ý giao diện và logic tương tác cho 4 phương pháp trực quan (Mục 11): mô phỏng thao tác phần mềm (`simulator.js`), hoạt ảnh phím tắt (`spotlight.js`), trắc nghiệm có giải thích (`quiz.js`) và sơ đồ tư duy (`mindmap.js`).
- Rà soát lỗi tích hợp toàn hệ thống (QA) ngày 23/12/2026 trên nhánh `dev`: đồng bộ 6 bài thực hành mẫu (`Word`, `Excel`, `PowerPoint`, `File Explorer`, `Chrome`, `Scratch`), thống nhất định dạng ghi chú & nhận xét bài nộp (`note`/`answer`, `teacherFeedback`/`feedback`), sửa lỗi đăng xuất giữ phiên, lọc thống kê đúng từng sinh viên và bổ sung bộ test CI.

## 3. Phần sinh viên tự kiểm chứng, chỉnh sửa & làm chủ
- **Phạm Hoàng Hải (SV1):** Tự xây dựng hệ thống Design Tokens (`css/tokens.css`, `css/responsive.css`, `css/simulator.css`), 5 trang phân hệ Khách (`visitor-*`) và 4 trang học tập/mô phỏng Sinh viên (`student-dashboard.html`, `student-lesson-view.html`, `student-practice-list.html`, `student-practice-do.html`), chỉnh bộ lọc phần mềm khớp `db.json`.
- **Đỗ Thị Ngọc Ánh (SV2):** Tự xây dựng lõi `db.json`, `js/seed-data.js`, `js/api.js`, `js/auth.js` (đối chiếu mật khẩu chính xác, chặn tự khóa tài khoản), cụm Xác thực (`login.html`, `register.html`, `forgot-password.html`), cụm Trắc nghiệm & Kết quả nộp bài (`student-quiz.html`, `student-submission-result.html`) và trọn bộ 3 trang Quản trị viên (`admin-dashboard.html`, `admin-user-management.html`, `admin-curriculum-config.html`, `js/modules/pages-admin.js`).
- **Ngô Sỹ Quyết (SV3):** Tự dựng khung giao diện dùng chung (`js/ui.js`, `index.html`, `403.html`, `404.html`), trọn bộ 8 trang Giảng viên (`teacher-*`, `pages-teacher.js`), Hồ sơ/Cài đặt/Thông báo (`profile.html`, `settings.html`, `notifications.html`), vận hành Git/PR/CI (`tests/verify-project.js`, `tests/check-links.js`), đồng bộ Figma, Trello, VietCodeDi LMS và sửa triệt để 11/11 lỗi QA tích hợp.
- Cả 3 thành viên xác nhận hiểu rõ mã nguồn phần mình phụ trách, tự chạy kiểm thử `node tests/verify-project.js`, `node tests/check-links.js` (0 lỗi liên kết trên toàn bộ 31 trang HTML & 15 tệp JS) và có thể thực hiện chỉnh sửa trực tiếp khi bảo vệ.

## 4. Phân biệt rõ tính năng Hoạt động thật vs Giả lập (Mock)
- **Hoạt động thật phía Frontend:** Điều hướng đủ **31 trang** (25/25 bắt buộc + 6 mở rộng), đăng nhập/đăng ký/đăng xuất, kiểm soát phân quyền `403.html` khi bật `strictRoleGuard`, CRUD bền vững qua `LocalStorage` trên 8 thực thể chuẩn, mô phỏng từng bước cả 6 phần mềm (`Word`, `Excel`, `PowerPoint`, `File Explorer`, `Chrome`, `Scratch`), hoạt ảnh phím tắt Spotlight, trắc nghiệm tính giờ + giải thích + lưu lịch sử theo `attemptId`, chấm bài & trả nhận xét 2 chiều GV ↔ SV, biểu đồ phân tích năng lực động, quản trị người dùng & đề cương, chế độ Sáng/Tối (`Light/Dark Mode`).
- **Giả lập (Mock):** Bước gửi email khôi phục mật khẩu (`forgot-password.html`), đồng bộ máy chủ backend (mặc định lưu `LocalStorage`, tùy chọn bật `npm run api` với `json-server`), và 3 trợ lý AI (`js/ai-assistant.js`) sử dụng bộ luật hướng dẫn thao tác & phân tích dữ liệu học tập cục bộ.
