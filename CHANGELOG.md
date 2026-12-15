# Changelog — TinHocPortal (CSE122 BTL-20)

Tất cả các thay đổi quan trọng của dự án đều được ghi nhận theo chuẩn Conventional Commits.

## [1.0.0] — 2026-12-07
### Added
- **50 màn hình HTML5 ngữ nghĩa** bao phủ đầy đủ 4 vai trò (Khách, Sinh viên, Giảng viên, Quản trị viên) cùng hệ thống xác thực, hồ sơ, thông báo, hỏi đáp, cài đặt và trang lỗi (`403.html`, `404.html`).
- **4 phương pháp truyền đạt kiến thức trực quan (Mục 11)**:
  - Trình mô phỏng thanh Ribbon Word / Excel / PowerPoint từng bước (`js/modules/simulator.js`).
  - Hoạt ảnh phóng to vùng menu & tổ hợp phím động (`js/modules/spotlight.js`).
  - Hệ thống trắc nghiệm nhanh kèm giải thích chi tiết (`js/modules/quiz.js`).
  - Sơ đồ tư duy chương trình học 6 nhánh tương tác (`js/modules/mindmap.js`).
- **3 tính năng AI tùy chọn (Mục 12)** với đầy đủ trạng thái thành công/không chắc chắn/lỗi & thử lại (`js/ai-assistant.js`).
- **Mock API & Persistence**: `db.json` (8 thực thể bắt buộc + thực thể phụ trợ) tích hợp `LocalStorage` và tùy chọn đồng bộ `json-server`.
- **Trạng thái giao diện chuẩn**: Thanh kiểm thử nhanh `Đang tải`, `Rỗng`, `Lỗi API` và chế độ Sáng/Tối (`Light/Dark Mode`).
- **Bộ tài liệu & Kiểm thử**: `docs/`, `design/`, `.github/workflows/ci.yml`, `tests/verify-project.js`.
