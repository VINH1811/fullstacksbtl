# Báo cáo kiểm tra frontend

Ngày kiểm tra: 02/07/2026

## Kết quả

- `npx eslint src`: đạt, không còn lỗi lint.
- `npm run build`: đạt với Vite 8; tạo thư mục `dist` thành công.
- `npm run audit`: đạt 15/15 kiểm tra cấu trúc.
- Dev server: khởi động thành công tại `http://127.0.0.1:5173` và trả HTTP 200.

## Phạm vi đã kiểm tra

- Route landing, login và app có bảo vệ JWT.
- Menu thay đổi theo Admin, HR, Manager và Employee.
- Ba Axios client sử dụng đúng các cổng 5106, 5242 và 5069.
- Quy trình nhân sự, Face ID, nghỉ phép, tăng ca, cuộc họp và kỳ lương đã được kết nối trong mã nguồn.
- Model Face ID đã có trong `public/models`.
- Responsive CSS có breakpoint desktop, tablet và mobile.

## Ghi chú hiệu năng

Thư viện Face API và Ant Design Vue tạo bundle tương đối lớn. Các trang đã sử dụng lazy route để tránh tải toàn bộ màn hình ngay từ đầu. Đây là cảnh báo kích thước bundle, không phải lỗi build.

## Kiểm thử tích hợp cần thực hiện trên máy người dùng

Sau khi chạy đồng thời ba backend, đăng nhập lần lượt bằng bốn vai trò và xác nhận dữ liệu thực tế của database cục bộ. Camera cần được cấp quyền trực tiếp trên trình duyệt của máy chạy ứng dụng.
