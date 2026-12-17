# TinHocPortal — Hệ thống hỗ trợ giảng dạy và học tập môn Tin học đại cương

> **Đề tài:** BTL-20 · Học phần **Phát triển ứng dụng Web cơ bản (CSE122)**  
> **Nhóm thực hiện:** `404_NOT_FOUND` (3 thành viên)  
> **Quy mô:** 50 trang HTML5 ngữ nghĩa · 4 vai trò (Khách, Sinh viên, Giảng viên, Quản trị viên) · 4 phương pháp truyền đạt kiến thức trực quan · Mock API (`db.json` + `LocalStorage`) · Responsive (Desktop / Tablet / Mobile) + Dark/Light Mode.

---

## 1. Thành viên nhóm `404_NOT_FOUND` & Phân công công việc

| STT | Họ và tên | Mã vai trò | Mã Task Trello | Phụ trách chính | Nhánh Git thực tế |
| :---: | --- | :---: | --- | --- | --- |
| 1 | **Ngô Sỹ Quyết** *(Nhóm trưởng)* | **SV3** | `TASK-01`, `TASK-04`, `TASK-07`, `TASK-10`, `TASK-11`, `TASK-12` | Khung điều hướng dùng chung (`index.html`, `js/ui.js`, `403.html`, `404.html`), phân hệ **Giảng viên** (`teacher-*`), Hồ sơ/Cài đặt/Thông báo (`profile.html`, `settings.html`, `notifications.html`, `chat.html`, `help.html`), kiểm thử tự động (`tests/`), tích hợp & quản lý Git/Trello/Figma | `docs/sv3-project-setup`, `feature/sv3-shared-shell`, `feature/sv3-teacher-manage`, `feature/sv3-teacher-grading-qa` |
| 2 | **Phạm Hoàng Hải** | **SV1** | `TASK-02`, `TASK-05`, `TASK-08`, `TASK-12` | Design System CSS (`css/tokens.css`, `css/responsive.css`, Dark/Light Mode), phân hệ **Khách** (`visitor-*`), phân hệ **Sinh viên — Học tập & Mô phỏng phần mềm** (`student-dashboard.html`, `student-lesson-view.html`, `student-practice-do.html`, `simulator.js`, `spotlight.js`, `mindmap.js`) | `feature/sv1-design-tokens`, `feature/sv1-visitor-pages`, `feature/sv1-student-pages` |
| 3 | **Đỗ Thị Ngọc Ánh** | **SV2** | `TASK-03`, `TASK-06`, `TASK-09`, `TASK-12` | Cơ sở dữ liệu & Mock API (`db.json`, `js/api.js`, `js/auth.js`, `js/seed-data.js`), luồng **Xác thực** (`login.html`, `register.html`, `forgot-password.html`...), **Trắc nghiệm & Kết quả nộp bài** (`student-quiz.html`, `student-submission-result.html`) và phân hệ **Quản trị viên** (`admin-*`) | `feature/sv2-mock-api-db`, `feature/sv2-auth-and-quiz`, `feature/sv2-admin-portal` |

---

## 2. Liên kết tài nguyên dự án

- **Trang Demo đã triển khai (GitHub Pages):** [https://quyetanthony.github.io/cse122-tinhocportal-404_NOT_FOUND/](https://quyetanthony.github.io/cse122-tinhocportal-404_NOT_FOUND/)
- **Mã nguồn (GitHub):** [quyetanthony/cse122-tinhocportal-404_NOT_FOUND](https://github.com/quyetanthony/cse122-tinhocportal-404_NOT_FOUND)
- **Quản lý công việc (Trello — `TASK-01` đến `TASK-12`):** [WEB-404_NOT_FOUND Board](https://trello.com/b/uMGLrElD/web-404-not-found)
- **Thiết kế giao diện (Figma — Design System, 24 Desktop 1440px, 9 Tablet 768px, 11 Mobile 390px):** [TinHocPortal — BTL-20 CSE122](https://www.figma.com/design/nRSg7v4UEAjIiiD2hm9WEZ)
- **Sơ đồ trang & Luồng người dùng (FigJam):** [Sitemap & User Flow — TinHocPortal](https://www.figma.com/board/CqgxcDlG32SUztbl09LshJ)

---

## 3. Giới thiệu sản phẩm
**TinHocPortal** giải quyết bài toán trình độ tin học không đồng đều của sinh viên đại học thông qua môi trường **mô phỏng thao tác phần mềm từng bước** (Microsoft Word, Excel, PowerPoint), hoạt ảnh hướng dẫn menu/phím tắt, trắc nghiệm nhanh kèm giải thích và sơ đồ tư duy chương trình học.

## 4. Bốn phương pháp truyền đạt kiến thức trực quan (Mục 11)
1. **Mô phỏng thao tác phần mềm từng bước** (`student-practice-do.html`, `visitor-practice-preview.html`): Mock-up thanh Ribbon Word/Excel/PowerPoint bằng HTML/CSS/JS, vòng sáng hướng dẫn nút bấm, tick hoàn thành từng bước và kiểm tra kết quả.
2. **Hoạt ảnh hướng dẫn menu & tổ hợp phím** (`student-lesson-view.html`): Trình phát Spotlight phóng to vùng menu kèm phím tắt động (`Ctrl+B`, `Ctrl+Alt+1`, `F4`, `Alt+=`, `Win+Shift+S`, `F5`).
3. **Trắc nghiệm nhanh kèm giải thích** (`student-quiz.html`): Chấm điểm tức thì, đếm giờ, hiện giải thích chi tiết lý do đúng/sai và lưu lịch sử vào `quizAttempts`.
4. **Sơ đồ tư duy chương trình học** (`student-dashboard.html`): Trực quan hóa 6 chương trọng tâm CSE122 (Windows, Word, Excel, PowerPoint, Mạng & An toàn thông tin, Tư duy thuật toán) theo nhánh tương tác.

## 5. Tính năng AI nâng cao tùy chọn (Mục 12)
- **AI-1 Software Step Advisor** (`student-practice-do.html`, `chat.html`): Gợi ý chuỗi thao tác menu theo câu hỏi tự nhiên, có độ tin cậy, chế độ Chấp nhận/Bỏ qua và mô phỏng lỗi + Thử lại.
- **AI-2 Practice Summarizer** (`student-practice-do.html`): Rút gọn bài thực hành thành checklist vi nhiệm vụ.
- **AI-3 Weakness Detector** (`student-dashboard.html`): Phân tích `quizAttempts` & `submissions` để đề xuất chủ đề ưu tiên ôn tập.

## 6. Hướng dẫn chạy dự án

### Cách 1: Mở trực tiếp (không cần cài đặt)
Mở trực tiếp file `index.html` bằng Google Chrome/Edge. Dữ liệu được nạp sẵn từ `js/seed-data.js` (đồng bộ từ `db.json`) và lưu bền vững qua `LocalStorage`.

### Cách 2: Chạy máy chủ phát triển cục bộ
```bash
npm start
# Mở trình duyệt tại http://localhost:4173
```

### Cách 3: Chạy kiểm thử tự động toàn bộ 50 trang & liên kết
```bash
npm test
```

### Cách 4: Chạy JSON Server (tùy chọn)
```bash
npm run api
# Sau đó vào settings.html chọn chế độ "LocalStorage + Đồng bộ JSON Server"
```

## 7. Tài khoản Demo nhanh (Mật khẩu: `Password123!`)

| Vai trò | Email | Trang đích |
| --- | --- | --- |
| Khách | *(Không cần đăng nhập)* | `visitor-course-overview.html` |
| Sinh viên | `sv1@tinhocportal.edu.vn` | `student-dashboard.html` |
| Giảng viên | `gv1@tinhocportal.edu.vn` | `teacher-dashboard.html` |
| Quản trị viên | `admin@tinhocportal.edu.vn` | `admin-dashboard.html` |

*(Bạn cũng có thể đổi vai trò tức thì bằng hộp chọn **Vai trò** ở góc trên bên phải mọi trang).*

## 8. Quy trình làm việc Git của nhóm
- Nhánh phát hành chính thức: `main`
- Nhánh tích hợp chung của cả nhóm: `dev`
- Nhánh phát triển riêng theo thành viên & tác vụ: `feature/sv1-*`, `feature/sv2-*`, `feature/sv3-*`
- Mọi thay đổi đều được đẩy lên nhánh `feature/...`, tạo **Pull Request** vào `dev` để thành viên khác kiểm tra (Review) trước khi hợp nhất (Merge).

## 9. Cấu trúc thư mục
- `*.html` (50 tệp): Toàn bộ 25 màn hình bắt buộc theo bảng kiểm kê BTL-20 và 25 màn hình nghiệp vụ/xác thực mở rộng.
- `css/`: Hệ thống token màu sắc Sáng/Tối, layout, component, simulator, responsive.
- `js/`: `api.js`, `auth.js`, `ui.js`, `ai-assistant.js`, `seed-data.js`, `main.js` và 9 module chức năng trong `js/modules/`.
- `db.json`: 8 thực thể chính (`users`, `chapters`, `lessons`, `practices`, `submissions`, `quizzes`, `softwareTitles`, `quizAttempts`) + thực thể mở rộng.
- `docs/`: `project-proposal.md`, `screen-list.md`, `team-assignment.md`, `ai-usage-report.md`, `obs-video-checklist.md`.
- `design/`: `figma-link.txt`, `design-system.md`, `mockups/`.
- `tests/`: `dev-server.js`, `verify-project.js`, `check-links.js`.
