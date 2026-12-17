# Bảng kiểm kê 50 màn hình — TinHocPortal (BTL-20 · Nhóm `404_NOT_FOUND`)

## A. 16 Màn hình vai trò bắt buộc theo BTL-20
| # | Vai trò | Tệp HTML | Tên giao diện | CRUD / Trạng thái | Mã Task | Phụ trách |
| :-: | --- | --- | --- | --- | :-: | --- |
| 1 | Khách | `visitor-course-overview.html` | Tổng quan khóa | R, Tải/Rỗng/Lỗi | `TASK-05` | **Phạm Hoàng Hải (SV1)** |
| 2 | Khách | `visitor-practice-preview.html` | Bài thực hành mẫu | R, Mô phỏng bước | `TASK-05` | **Phạm Hoàng Hải (SV1)** |
| 3 | Khách | `visitor-topic-feedback.html` | Góp ý chủ đề | C/R, Đang chờ/Đã duyệt | `TASK-05` | **Phạm Hoàng Hải (SV1)** |
| 4 | Sinh viên | `student-dashboard.html` | Bảng điều khiển & Sơ đồ tư duy | R, Mindmap + AI-3 | `TASK-08` | **Phạm Hoàng Hải (SV1)** |
| 5 | Sinh viên | `student-lesson-view.html` | Xem bài giảng | R, Đang tải/Rỗng + Hoạt ảnh | `TASK-08` | **Phạm Hoàng Hải (SV1)** |
| 6 | Sinh viên | `student-practice-do.html` | Thực hành phần mềm | C/R/U, Thành công/Lỗi + AI-1/2 | `TASK-08` | **Phạm Hoàng Hải (SV1)** |
| 7 | Sinh viên | `student-quiz.html` | Trắc nghiệm | C/R, Hoàn thành + Giải thích | `TASK-06` | **Đỗ Thị Ngọc Ánh (SV2)** |
| 8 | Sinh viên | `student-submission-result.html` | Kết quả nộp bài | R, Đang chờ/Đạt/Bị từ chối | `TASK-06` | **Đỗ Thị Ngọc Ánh (SV2)** |
| 9 | Giảng viên | `teacher-dashboard.html` | Bảng điều khiển GV | R | `TASK-07` | **Ngô Sỹ Quyết (SV3)** |
| 10 | Giảng viên | `teacher-practice-manage.html` | Quản lý thực hành | C/R/U/D(Lưu trữ) | `TASK-07` | **Ngô Sỹ Quyết (SV3)** |
| 11 | Giảng viên | `teacher-lesson-manage.html` | Soạn bài giảng | C/R/U, Đang chờ/Xuất bản | `TASK-07` | **Ngô Sỹ Quyết (SV3)** |
| 12 | Giảng viên | `teacher-grading.html` | Chấm bài | C/R/U, Đạt/Bị từ chối | `TASK-10` | **Ngô Sỹ Quyết (SV3)** |
| 13 | Giảng viên | `teacher-analysis.html` | Phân tích năng lực | R, Biểu đồ năng lực | `TASK-10` | **Ngô Sỹ Quyết (SV3)** |
| 14 | Quản trị viên | `admin-dashboard.html` | Bảng điều khiển Admin | R | `TASK-09` | **Đỗ Thị Ngọc Ánh (SV2)** |
| 15 | Quản trị viên | `admin-user-management.html` | Quản lý người dùng | C/R/U/D(Vô hiệu hóa) | `TASK-09` | **Đỗ Thị Ngọc Ánh (SV2)** |
| 16 | Quản trị viên | `admin-curriculum-config.html` | Cấu hình khóa học | C/R/U, Lưu trữ/Hủy | `TASK-09` | **Đỗ Thị Ngọc Ánh (SV2)** |

## B. 9 Màn hình dùng chung bắt buộc
| Tệp HTML | Tên giao diện | Mã Task | Phụ trách |
| --- | --- | :-: | --- |
| `index.html`, `403.html`, `404.html` | Trang chủ & Trang lỗi phân quyền / không tìm thấy | `TASK-04` | **Ngô Sỹ Quyết (SV3)** |
| `login.html`, `register.html`, `forgot-password.html` | Đăng nhập, Đăng ký, Quên mật khẩu | `TASK-06` | **Đỗ Thị Ngọc Ánh (SV2)** |
| `profile.html`, `settings.html`, `notifications.html` | Hồ sơ cá nhân, Cài đặt Dark Mode/API, Thông báo | `TASK-10` | **Ngô Sỹ Quyết (SV3)** |

## C. 25 Màn hình mở rộng hoàn thiện luồng nghiệp vụ End-to-End (`TASK-11`)
- **Xác thực & Tài khoản (9 — Đỗ Thị Ngọc Ánh & Ngô Sỹ Quyết):** `registration-success.html`, `verification-sent.html`, `verify-email.html`, `recovery-sent.html`, `verify-reset.html`, `reset-password.html`, `reset-success.html`, `profile-public.html`, `chat.html`.
- **Hỗ trợ & Pháp lý (3 — Ngô Sỹ Quyết):** `help.html`, `terms.html`, `privacy.html`.
- **Khách mở rộng (2 — Phạm Hoàng Hải):** `visitor-software-catalog.html`, `visitor-shortcuts-guide.html`.
- **Sinh viên mở rộng (5 — Phạm Hoàng Hải & Đỗ Thị Ngọc Ánh):** `student-courses.html`, `student-practice-list.html`, `student-quiz-history.html`, `student-bookmarks.html`, `student-certificates.html`.
- **Giảng viên mở rộng (3 — Ngô Sỹ Quyết):** `teacher-quiz-manage.html`, `teacher-class-management.html`, `teacher-announcements.html`.
- **Quản trị viên mở rộng (3 — Đỗ Thị Ngọc Ánh):** `admin-feedback-moderation.html`, `admin-system-reports.html`, `admin-audit-logs.html`.
