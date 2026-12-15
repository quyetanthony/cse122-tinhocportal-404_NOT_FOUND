# Khai báo sử dụng công cụ AI hỗ trợ (AI Usage Disclosure — Mục 21)

## 1. Công cụ đã sử dụng
- Gemini / Antigravity hỗ trợ lên khung cấu trúc thư mục, tạo dữ liệu mẫu `db.json` và gợi ý cấu trúc CSS/JS mô phỏng.

## 2. Prompt tiêu biểu đã dùng
- Thiết kế schema `db.json` gồm 8 thực thể chuẩn CSE122 (`users`, `chapters`, `lessons`, `practices`, `submissions`, `quizzes`, `softwareTitles`, `quizAttempts`).
- Gợi ý logic JS cho thanh Ribbon mô phỏng Microsoft Word / Excel / PowerPoint và kiểm tra đúng thứ tự bước thao tác.

## 3. Phần sinh viên tự kiểm chứng, chỉnh sửa & làm chủ
- Kiểm tra toàn bộ 50 màn hình bằng script `npm test` (`tests/verify-project.js`) và chạy thử trực tiếp trên trình duyệt Chrome.
- Tinh chỉnh nội dung tiếng Việt sát đề cương Tin học đại cương (Style Heading, hàm VLOOKUP khóa `$`, Slide Master, Phishing 2FA, Lưu đồ khối).
- Xác nhận hiểu rõ từng file để tự sửa trực tiếp trong buổi bảo vệ (thêm bộ lọc phần mềm, chuyển đổi Card/Table, thêm bước thực hành mới).

## 4. Phân biệt tính năng Mock vs Thật
- **Hoạt động thật phía Frontend:** Điều hướng 50 trang, chuyển vai trò, CRUD lưu bền vững qua `LocalStorage`, kiểm tra hợp lệ biểu mẫu, mô phỏng Ribbon Word/Excel/PowerPoint, hoạt ảnh phím tắt, chấm trắc nghiệm tức thì, sơ đồ tư duy, đổi Sáng/Tối, xuất `db.json`.
- **Giả lập (Mock):** Gửi email OTP, kết nối máy chủ backend (tùy chọn nối `json-server`), phản hồi của 3 tính năng AI (dùng bộ luật tri thức & phân tích điểm thực tế từ `LocalStorage`).
