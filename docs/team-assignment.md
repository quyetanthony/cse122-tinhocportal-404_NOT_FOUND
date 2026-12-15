# Phân công nhóm 3 sinh viên & Quy trình Git / Trello (CSE122)

## 1. Phân công theo vai trò & trách nhiệm chéo
| Thành viên | Nhóm màn hình chính | Trách nhiệm chéo bắt buộc | Nhánh Git tiêu biểu |
| --- | --- | --- | --- |
| **SV1** | Khách (`visitor-*`) + Sinh viên (`student-dashboard`, `student-lesson-view`, `student-practice-do`, `student-courses`, `student-practice-list`) | Thiết kế UI/UX, mô phỏng Ribbon phần mềm, hoạt ảnh menu, Responsive | `feature/student-practice-do`, `feature/visitor-pages` |
| **SV2** | Quản trị viên (`admin-*`) + Sinh viên (`student-quiz`, `student-submission-result`, `student-quiz-history`, `student-bookmarks`, `student-certificates`) + Xác thực | Mock API (`db.json`, `api.js`), kiểm tra hợp lệ biểu mẫu, Review PR | `feature/admin-curriculum-config`, `feature/student-quiz` |
| **SV3** | Giảng viên (`teacher-*`) + Tích hợp điều hướng chung (`index.html`, `ui.js`, `chat.html`, `help.html`, `settings.html`) | Nhất quán toàn dự án, kiểm thử tự động (`tests/`), CI & phát hành | `feature/teacher-practice-manage`, `feature/teacher-grading` |

## 2. Quy trình Trello
Cột chuẩn: `TỒN ĐỌNG → CẦN LÀM → ĐANG LÀM → CHỜ DUYỆT → HOÀN THÀNH`.
- `TASK-01`: Wireframe & Mockup màn hình thực hành Word/Excel/PowerPoint (SV1)
- `TASK-02`: Thiết kế Design System CSS & Dark Mode (SV1/SV3)
- `TASK-03`: Dựng Mock API `db.json` & `js/api.js` (SV2)
- `TASK-04`: Lập trình trình mô phỏng thao tác phần mềm từng bước (SV1)
- `TASK-05`: Màn hình chấm bài, soạn bài giảng & phân tích năng lực (SV3)
- `TASK-06`: Quản lý người dùng, phân quyền & cấu hình khóa học (SV2)
- `TASK-07`: Kiểm thử liên kết, trạng thái UI & responsive (SV3)
- `TASK-08`: Quay video OBS từng màn hình & hoàn thiện README (Cả nhóm)
