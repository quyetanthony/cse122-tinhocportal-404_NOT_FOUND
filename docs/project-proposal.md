# Đề xuất dự án — BTL-20: TinHocPortal (CSE122)

- **Nhóm thực hiện:** `404_NOT_FOUND`
  - **Ngô Sỹ Quyết** *(SV3 — Nhóm trưởng)*
  - **Phạm Hoàng Hải** *(SV1)*
  - **Đỗ Thị Ngọc Ánh** *(SV2)*
- **GitHub:** [quyetanthony/cse122-tinhocportal-404_NOT_FOUND](https://github.com/quyetanthony/cse122-tinhocportal-404_NOT_FOUND)
- **Trello:** [WEB-404_NOT_FOUND](https://trello.com/b/uMGLrElD/web-404-not-found)
- **Figma:** [TinHocPortal — BTL-20 CSE122](https://www.figma.com/design/nRSg7v4UEAjIiiD2hm9WEZ)
- **Trang Demo:** [https://quyetanthony.github.io/cse122-tinhocportal-404_NOT_FOUND/](https://quyetanthony.github.io/cse122-tinhocportal-404_NOT_FOUND/)

## 1. Bối cảnh & Bài toán
Môn **Tin học đại cương** là học phần bắt buộc cho hầu hết sinh viên đại học, bao gồm tin văn phòng (Word, Excel, PowerPoint), hệ điều hành Windows, mạng máy tính, an toàn thông tin và tư duy thuật toán. Sinh viên có đầu vào không đồng đều và rất khó nhớ thao tác phần mềm nếu chỉ đọc slide tĩnh.

## 2. Mục tiêu sản phẩm
- Xây dựng sản phẩm Frontend nhiều trang, 4 vai trò rõ ràng (`Khách`, `Sinh viên`, `Giảng viên`, `Quản trị viên`).
- Hiện thực CRUD đầy đủ trên 8 thực thể chính thông qua `db.json` & `LocalStorage`.
- Tích hợp 4 hình thức truyền đạt kiến thức trực quan (Mô phỏng thao tác từng bước, Hoạt ảnh menu/phím tắt, Trắc nghiệm giải thích, Sơ đồ tư duy).
- Bảo đảm Responsive đa thiết bị (Desktop 1440px, Tablet 768px, Mobile 390px), kiểm tra hợp lệ biểu mẫu và bao phủ đầy đủ các trạng thái UI (Đang tải, Rỗng, Thành công, Lỗi, Vô hiệu hóa, Đang chờ, Bị từ chối, Hoàn thành, Lưu trữ).
