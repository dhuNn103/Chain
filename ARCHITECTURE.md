# Kiến trúc dự án — Full-stack tương thích

## Nguyên tắc refactor
- Giữ nguyên CSS gốc, class/id, nội dung giao diện, inline event handler và hành vi nghiệp vụ.
- Không đổi API, schema JSON, định dạng backup, POS/KDS/QR/đặt bàn/đặt cọc/SSE.
- Tách các template và hàm theo màn hình nhưng vẫn dùng classic scripts để tương thích các handler toàn cục hiện có.
- Duy trì bundle frontend nguyên bản trong `archive/legacy-app.original.js` để đối chiếu/rollback.

## Các tầng

### Frontend — `frontend/` và `public/`
- `public/index.html`: khung HTML và thứ tự nạp script.
- `public/assets/css/legacy.css`: CSS giao diện gốc, không chỉnh sửa trong đợt tách màn hình.
- `frontend/pages/`: template và hàm theo màn hình/feature: POS, KDS, phục vụ, thực đơn, bàn, QR order, QR quản trị, đặt bàn, nhân viên/chấm công, cài đặt, báo cáo, dashboard, homepage, auth.
- `frontend/runtime/legacy-runtime.js`: trạng thái dùng chung, cấu hình, helpers và phần tương thích còn lại.
- `frontend/registry.js`: khởi tạo registry `PAGES`.
- `frontend/entry.js`: xử lý hash route và gọi `boot()` sau khi tất cả màn hình đã nạp.
- `src/middleware/staticServer.js` phục vụ `/frontend/*` trực tiếp từ thư mục `frontend/`; không cần nhân đôi source trong `public/`.

### Backend — `src/`
- `src/routes/`: định tuyến API.
- `src/services/`: auth, order, reservation, SSE, state, email, homepage.
- `src/middleware/`: CORS, security, compression, static server.
- `src/db/`: JSON persistence và backup.
- `src/config.js`, `src/logger.js`, `src/metrics.js`: cấu hình/vận hành.
- `server.js`: composition root và graceful shutdown.

### Dữ liệu & hạ tầng
- `data.json`: dữ liệu runtime.
- `backups/`: bản sao lưu JSON.
- `.env.example`: cấu hình mẫu; không commit secret/session.

## Thứ tự nạp frontend
Xem `frontend/LOAD_ORDER.md`. Script được giữ ở chế độ classic (không dùng `type="module"`) vì các template hiện tại có inline handler gọi hàm toàn cục. Không tự ý đảo thứ tự nạp nếu chưa chuyển các handler và chạy lại kiểm thử.

## Kiểm thử
- `npm run test:backend`: 44 kiểm thử backend.
- `npm run test:frontend`: smoke test 14 màn hình + modal quản lý bàn + QR order khách.
- `npm test`: chạy cả hai nhóm.

Frontend smoke test xác nhận script tải được và template tạo HTML có nội dung mong đợi. Đây không phải kiểm thử pixel-diff trên trình duyệt; vẫn nên kiểm tra responsive trực quan trên trình duyệt mục tiêu trước khi triển khai production.
