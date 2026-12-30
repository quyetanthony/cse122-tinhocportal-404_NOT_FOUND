# Phân công nhóm `404_NOT_FOUND` (3 sinh viên) & Quy trình Git / Trello (CSE122 · BTL-20)

- **GitHub Repo:** [quyetanthony/cse122-tinhocportal-404_NOT_FOUND](https://github.com/quyetanthony/cse122-tinhocportal-404_NOT_FOUND)
- **Trello Board:** [WEB-404_NOT_FOUND](https://trello.com/b/uMGLrElD/web-404-not-found)
- **Trang Demo:** [https://quyetanthony.github.io/cse122-tinhocportal-404_NOT_FOUND/](https://quyetanthony.github.io/cse122-tinhocportal-404_NOT_FOUND/)
- **Figma Design:** [TinHocPortal — BTL-20 CSE122](https://www.figma.com/design/nRSg7v4UEAjIiiD2hm9WEZ)

## 1. Phân công thành viên theo vai trò & trách nhiệm chéo

| Thành viên | Mã | Nhóm màn hình chính | Trách nhiệm chéo bắt buộc | Nhánh Git thực tế |
| --- | :---: | --- | --- | --- |
| **Phạm Hoàng Hải** | **SV1** | Khách (`visitor-*` gồm 5 trang) + Sinh viên Học tập & Mô phỏng (`student-dashboard`, `student-lesson-view`, `student-practice-list`, `student-practice-do`) | Design System (`css/tokens.css`, `css/responsive.css`, `css/simulator.css`), mô phỏng Ribbon 6 phần mềm, hoạt ảnh menu Spotlight, Mindmap 6 chương | `feature/sv1-design-tokens`, `feature/sv1-visitor-pages`, `feature/sv1-student-pages` |
| **Đỗ Thị Ngọc Ánh** | **SV2** | Xác thực (`login`, `register`, `forgot-password`) + Trắc nghiệm & Kết quả (`student-quiz`, `student-submission-result`) + Quản trị viên (`admin-*`) | Mock API (`db.json`, `js/api.js`, `js/auth.js`, `js/seed-data.js`), kiểm tra hợp lệ biểu mẫu, Review PR | `feature/sv2-mock-api-db`, `feature/sv2-auth-and-quiz`, `feature/sv2-admin-portal` |
| **Ngô Sỹ Quyết** *(Nhóm trưởng)* | **SV3** | Khung điều hướng chung (`index.html`, `403.html`, `404.html`, `js/ui.js`, `css/style.css`, `layout.css`, `components.css`) + Giảng viên (8 trang `teacher-*`) + Hồ sơ/Cài đặt/Thông báo (`profile`, `settings`, `notifications`) | Nhất quán toàn dự án, kiểm thử tự động (`tests/`), quản lý Git/Trello/Figma & phát hành GitHub Pages | `docs/sv3-project-setup`, `feature/sv3-shared-shell`, `feature/sv3-teacher-manage`, `feature/sv3-teacher-grading-qa`, `feature/sv3-teacher-extended` |

## 2. Danh mục 12 Task chuẩn trên Trello (`WEB-404_NOT_FOUND`)
Cột chuẩn: `TỒN ĐỌNG → CẦN LÀM → ĐANG LÀM → CHỜ DUYỆT → HOÀN THÀNH`.

| Mã Task | Tên đầu việc trên Trello | Người phụ trách | Nhánh Git tương ứng |
| :---: | --- | --- | --- |
| **`TASK-01`** | Khởi tạo dự án, GitHub Repo, Trello, Figma & Tài liệu hướng dẫn | **Ngô Sỹ Quyết (SV3)** & Cả nhóm | `docs/sv3-project-setup` |
| **`TASK-02`** | Hệ thống Design Tokens (Light/Dark Mode) & Responsive 3 mốc | **Phạm Hoàng Hải (SV1)** | `feature/sv1-design-tokens` |
| **`TASK-03`** | Dựng dữ liệu mẫu `db.json` (8 thực thể), Mock API `api.js` & `auth.js` | **Đỗ Thị Ngọc Ánh (SV2)** | `feature/sv2-mock-api-db` |
| **`TASK-04`** | Khung giao diện chung (`ui.js`, CSS Layout/Components), Trang chủ & 403/404 | **Ngô Sỹ Quyết (SV3)** | `feature/sv3-shared-shell` |
| **`TASK-05`** | 3 màn hình Khách (`visitor-course-overview`, `visitor-practice-preview`, `visitor-topic-feedback`) | **Phạm Hoàng Hải (SV1)** | `feature/sv1-visitor-pages` |
| **`TASK-06`** | Luồng Xác thực (`login`, `register`, `forgot-password`), Trắc nghiệm giải thích & Kết quả nộp bài | **Đỗ Thị Ngọc Ánh (SV2)** | `feature/sv2-auth-and-quiz` |
| **`TASK-07`** | Bảng điều khiển GV, Quản lý bài thực hành (CRUD) & Soạn bài giảng | **Ngô Sỹ Quyết (SV3)** | `feature/sv3-teacher-manage` |
| **`TASK-08`** | 3 màn hình Sinh viên cốt lõi & 3 điểm nhấn trực quan (Mô phỏng Ribbon, Spotlight, Mindmap) | **Phạm Hoàng Hải (SV1)** | `feature/sv1-student-pages` |
| **`TASK-09`** | 3 màn hình Quản trị viên (`admin-dashboard`, `admin-user-management`, `admin-curriculum-config`) | **Đỗ Thị Ngọc Ánh (SV2)** | `feature/sv2-admin-portal` |
| **`TASK-10`** | Chấm bài nộp GV, Phân tích năng lực lớp & Hồ sơ / Cài đặt / Thông báo | **Ngô Sỹ Quyết (SV3)** | `feature/sv3-teacher-grading-qa` |
| **`TASK-11`** | Tích hợp luồng End-to-End, kiểm thử tự động (`tests/`), hoàn thiện trang mở rộng & phát hành `main` | **Ngô Sỹ Quyết (SV3)** & Cả nhóm | `dev` → `main` |
| **`TASK-12`** | Quay Video OBS giảng giải từng màn hình, hoàn thiện `README.md` & chuẩn bị bảo vệ | **Cả 3 thành viên** (Hải, Ánh, Quyết) | Nộp kèm báo cáo & Trello |
