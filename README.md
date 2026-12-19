# Lịch cá nhân

Lịch tiếng Việt, hiển thị trên điện thoại và máy tính. Mã nguồn ở GitHub; Cloudflare Workers phục vụ ứng dụng và xử lý API; Cloudflare D1 lưu dữ liệu. Không phụ thuộc ChatGPT khi triển khai trong tài khoản Cloudflare của bạn.

## Triển khai

Cần Node.js, npm, tài khoản Cloudflare và quyền tạo Workers/D1. Chọn gói Workers Free, xác nhận giới hạn trên trang Cloudflare trước khi dùng. Không đưa mã lịch hoặc bí mật vào repository.

1. `npm install`
2. `npx wrangler login` và đăng nhập trong trình duyệt.
3. `npx wrangler d1 create lich-ca-nhan` rồi thay `REPLACE_WITH_DATABASE_ID` trong `wrangler.jsonc` bằng database_id được trả về.
4. `npx wrangler d1 execute lich-ca-nhan --remote --file=./schema.sql`
5. `npm run deploy`. Dùng đường dẫn workers.dev do Wrangler trả về.

Để cập nhật, lấy mã mới và chạy `npm run deploy`; dữ liệu D1 vẫn được giữ nếu tiếp tục dùng cùng database_id. Sao lưu JSON trước khi thay đổi hoặc di chuyển dịch vụ. Xóa database hoặc tài khoản sẽ xóa dữ liệu. Theo dõi tình trạng và giới hạn trong Cloudflare.

## Kết nối và bảo vệ

Tạo lịch ở thiết bị đầu tiên, sao chép mã trong Cài đặt và cất ở nơi an toàn; mở cùng đường dẫn trên thiết bị thứ hai, chọn Kết nối lịch và nhập mã. Mã được giữ trong trình duyệt; xóa dữ liệu trình duyệt sẽ xóa mã trên thiết bị đó. Bất kỳ ai có mã đều có toàn quyền xem/sửa/xóa; không gửi mã qua nơi công khai, không lưu trong GitHub. Máy chủ lưu mã dưới dạng giá trị băm; nội dung sự kiện được lưu trong D1 và không được mã hóa đầu cuối, nhà cung cấp và người có quyền quản trị tài khoản có thể truy cập. Nếu nghi lộ mã, xuất bản sao, tạo lịch mới, nhập lại, ngừng dùng lịch cũ. Mất mã có thể mất quyền truy cập.

Trạng thái đồng bộ thể hiện lần đọc/lưu gần nhất. Khi mở lại trang hoặc quay lại tab, ứng dụng tải dữ liệu mới; trong khi mở, làm mới khoảng mỗi 30 giây. Khi lỗi lưu, dữ liệu chưa được xác nhận là đã lưu; thử lại sau khi kết nối phục hồi. Không sửa cùng một sự kiện đồng thời trên hai thiết bị: lần lưu cuối cùng sẽ ghi đè lần trước.

## Sao lưu và chuyển dữ liệu

Cài đặt → Xuất JSON để tải bản sao, cất riêng an toàn. Nhập JSON thêm sự kiện vào lịch đang mở, không thay thế dữ liệu cũ; nhập lại có thể gây trùng. Hỗ trợ mảng sự kiện hoặc đối tượng `{ "events": [...] }` với `title` (hoặc `name`), `date` dạng YYYY-MM-DD, `time` tùy chọn dạng HH:mm, `details` hoặc `description` tùy chọn. Các định dạng lịch cũ khác có thể cần chuyển đổi; hãy giữ bản gốc và kiểm tra số lượng sau khi nhập. Nếu lỗi giữa chừng, thông báo cho biết đã nhập bao nhiêu.

## Giới hạn bảo mật

Mã là khóa truy cập chung, không có tài khoản riêng, khôi phục mã hay mã hóa đầu cuối. Việc giới hạn số yêu cầu và bảo vệ chống lạm dụng tùy thuộc cấu hình Cloudflare; không dùng cho dữ liệu đặc biệt nhạy cảm. Truy cập qua HTTPS và giữ thiết bị an toàn. Không chia sẻ mã trong URL hoặc ảnh chụp màn hình.
