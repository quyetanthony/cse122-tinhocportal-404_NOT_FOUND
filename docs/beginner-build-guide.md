# Cẩm nang Build Web TinHocPortal (BTL-20 · CSE122) — Dành cho người chưa biết gì

Xem bản đầy đủ có sơ đồ trực quan trong tài liệu hướng dẫn đã tạo, hoặc làm lần lượt 8 phần dưới đây:

1. **Cài đặt 4 công cụ:** VS Code, Node.js (LTS), Git, OBS Studio + tạo tài khoản GitHub, Trello, Figma.
2. **Chạy web cục bộ:** Mở Terminal (`cmd`) trong thư mục dự án và chạy `node tests/dev-server.js`, truy cập `http://127.0.0.1:4173/index.html`.
3. **Kiểm thử tự động:** Chạy `node tests/verify-project.js` và `node tests/check-links.js`.
4. **Đồng bộ `db.json` sau khi sửa dữ liệu mẫu:**
   ```bat
   node -e "const fs=require('fs');const d=fs.readFileSync('db.json','utf8');fs.writeFileSync('js/seed-data.js','window.THP = window.THP || {};\nwindow.THP.SEED_DATA = ' + d.trim() + ';\n','utf8');console.log('Da dong bo!');"
   ```
   Sau đó mở `settings.html` bấm **Khôi phục dữ liệu gốc db.json**.
5. **Trello 5 cột:** `TỒN ĐỌNG → CẦN LÀM → ĐANG LÀM → CHỜ DUYỆT → HOÀN THÀNH`.
6. **Git 3 người:** Tạo nhánh từ `dev` (`feature/sv1-...`, `feature/sv2-...`, `feature/sv3-...`), commit chuẩn `feat:`, `fix:`, `style:`, `docs:`, mở PR vào `dev`, cuối cùng gộp `dev` vào `main`.
7. **Figma & FigJam:** Xem đường dẫn trong `design/figma-link.txt`.
8. **Quay Video OBS:** Bật webcam + mic, mở Figma → mở VS Code giải thích HTML/CSS/JS → demo Chrome + F12 Responsive → sửa nóng 1 chi tiết → commit & push GitHub.
