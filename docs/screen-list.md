# Bảng kiểm kê 31 màn hình đã triển khai — TinHocPortal (BTL-20 · Nhóm `404_NOT_FOUND`)

> **Trạng thái hoàn thành:** **31/31 trang hoạt động thật** trên `main` và GitHub Pages, gồm trọn vẹn **25/25 màn hình bắt buộc** theo đặc tả BTL-20 và **6 màn hình mở rộng** (lịch sử trắc nghiệm được tích hợp trực tiếp tại `student-quiz.html#quiz-history`).

## A. 16 Màn hình vai trò bắt buộc theo BTL-20 (16/16 ✅)
| # | Vai trò | Tệp HTML | Tên giao diện | CRUD / Trạng thái | Mã Task | Phụ trách |
| :-: | --- | --- | --- | --- | :-: | --- |
| 1 | Khách | `visitor-course-overview.html` | Tổng quan khóa học | R, Tìm kiếm/Lọc, Tải/Rỗng/Lỗi | `TASK-05` | **Phạm Hoàng Hải (SV1)** |
| 2 | Khách | `visitor-practice-preview.html` | Bài thực hành mẫu | R, Mô phỏng 6 phần mềm từng bước | `TASK-05` | **Phạm Hoàng Hải (SV1)** |
| 3 | Khách | `visitor-topic-feedback.html` | Góp ý chủ đề | C/R, Bình chọn, Đang chờ/Đã duyệt | `TASK-05` | **Phạm Hoàng Hải (SV1)** |
| 4 | Sinh viên | `student-dashboard.html` | Bảng điều khiển & Sơ đồ tư duy | R theo `studentId`, Mindmap + AI-3 | `TASK-08` | **Phạm Hoàng Hải (SV1)** |
| 5 | Sinh viên | `student-lesson-view.html` | Xem bài giảng | R, Lọc đã xuất bản + Hoạt ảnh Spotlight | `TASK-08` | **Phạm Hoàng Hải (SV1)** |
| 6 | Sinh viên | `student-practice-do.html` | Thực hành phần mềm | C/R, Mô phỏng 6 phần mềm + AI-1/AI-2 | `TASK-08` | **Phạm Hoàng Hải (SV1)** |
| 7 | Sinh viên | `student-quiz.html` | Trắc nghiệm & Lịch sử làm bài | C/R, Đếm giờ, Giải thích + `#quiz-history` | `TASK-06` | **Đỗ Thị Ngọc Ánh (SV2)** |
| 8 | Sinh viên | `student-submission-result.html` | Kết quả nộp bài | R theo SV, Điểm/Ghi chú/Nhận xét GV | `TASK-06` | **Đỗ Thị Ngọc Ánh (SV2)** |
| 9 | Giảng viên | `teacher-dashboard.html` | Bảng điều khiển GV | R, KPI thật & bài nộp chờ chấm | `TASK-07` | **Ngô Sỹ Quyết (SV3)** |
| 10 | Giảng viên | `teacher-practice-manage.html` | Quản lý thực hành | C/R/U/Lưu trữ, gắn đúng `ch01`–`ch06` | `TASK-07` | **Ngô Sỹ Quyết (SV3)** |
| 11 | Giảng viên | `teacher-lesson-manage.html` | Soạn bài giảng | C/R/U, Xuất bản/Chờ duyệt/Bản nháp | `TASK-07` | **Ngô Sỹ Quyết (SV3)** |
| 12 | Giảng viên | `teacher-grading.html` | Chấm bài nộp | R/U, Chấm 0–10, Đạt/Từ chối + Nhận xét | `TASK-10` | **Ngô Sỹ Quyết (SV3)** |
| 13 | Giảng viên | `teacher-analysis.html` | Phân tích năng lực lớp | R, Biểu đồ 6 phần mềm & nhận định động | `TASK-10` | **Ngô Sỹ Quyết (SV3)** |
| 14 | Quản trị viên | `admin-dashboard.html` | Bảng điều khiển Admin | R, 4 KPI tổng quan & Nhật ký hệ thống | `TASK-09` | **Đỗ Thị Ngọc Ánh (SV2)** |
| 15 | Quản trị viên | `admin-user-management.html` | Quản lý người dùng | C/R/U/Vô hiệu hóa (chặn tự khóa) | `TASK-09` | **Đỗ Thị Ngọc Ánh (SV2)** |
| 16 | Quản trị viên | `admin-curriculum-config.html` | Cấu hình khóa học | C/R/U/Lưu trữ chương & phần mềm | `TASK-09` | **Đỗ Thị Ngọc Ánh (SV2)** |

## B. 9 Màn hình dùng chung bắt buộc (9/9 ✅)
| # | Tệp HTML | Tên giao diện | Mã Task | Phụ trách |
| :-: | --- | --- | :-: | --- |
| 17–19 | `index.html`, `403.html`, `404.html` | Trang chủ & Trang lỗi phân quyền / không tìm thấy | `TASK-04` | **Ngô Sỹ Quyết (SV3)** |
| 20–22 | `login.html`, `register.html`, `forgot-password.html` | Đăng nhập, Đăng ký tài khoản SV, Quên mật khẩu | `TASK-06` | **Đỗ Thị Ngọc Ánh (SV2)** |
| 23–25 | `profile.html`, `settings.html`, `notifications.html` | Hồ sơ cá nhân, Cài đặt Dark Mode/API/Role Guard, Thông báo | `TASK-10` | **Ngô Sỹ Quyết (SV3)** |

## C. 6 Màn hình mở rộng đã tích hợp & kiểm thử (`PR #11` & `TASK-11` ✅)
| # | Vai trò | Tệp HTML | Tên giao diện | Mã Task / PR | Phụ trách |
| :-: | --- | --- | --- | :-: | --- |
| 26 | Khách | `visitor-software-catalog.html` | Danh mục phần mềm học tập | `PR #11` | **Phạm Hoàng Hải (SV1)** & tích hợp SV3 |
| 27 | Khách | `visitor-shortcuts-guide.html` | Cẩm nang tra cứu 23 phím tắt | `PR #11` | **Phạm Hoàng Hải (SV1)** & tích hợp SV3 |
| 28 | Sinh viên | `student-practice-list.html` | Kho bài thực hành (Thẻ / Bảng) | `PR #11` | **Phạm Hoàng Hải (SV1)** & tích hợp SV3 |
| 29 | Giảng viên | `teacher-quiz-manage.html` | Ngân hàng câu hỏi trắc nghiệm | `TASK-11` | **Ngô Sỹ Quyết (SV3)** |
| 30 | Giảng viên | `teacher-class-management.html` | Quản lý lớp học phần & Sĩ số SV | `TASK-11` | **Ngô Sỹ Quyết (SV3)** |
| 31 | Giảng viên | `teacher-announcements.html` | Thông báo lớp học & Ghim tin | `TASK-11` | **Ngô Sỹ Quyết (SV3)** |
