# Ca Trực Quang Trung

Game mô phỏng 3D góc nhìn thứ nhất/thứ ba tại khuôn viên Đại học Duy Tân, cơ sở Quang Trung, Đà Nẵng. Tòa nhà sáu tầng hình chữ U dùng model GLB do người dùng cung cấp; tỉ lệ được tự căn theo khuôn viên và các chi tiết lặp được tối ưu bằng instancing. Cổng hai làn, nhà xe, xe máy và đạo cụ được dựng trong Three.js. Nhân vật bảo vệ dùng model GLB có animation, với model low-poly tự dựng làm phương án dự phòng; sinh viên dùng model GLB nam và nữ riêng có animation.

## Chạy game

Mở terminal tại thư mục project và chạy (cần Python):

```powershell
python -m http.server 8080
```

Sau đó mở `http://localhost:8080`. Project dùng Three.js từ jsDelivr và font Be Vietnam Pro từ Google Fonts, vì vậy trình duyệt cần kết nối Internet. Có thể mở cấu hình **Duy Tan Campus Guard** trong `.vscode/launch.json` khi server đang chạy.

## Điều khiển

- `W A S D`: di chuyển; giữ `Shift` để chạy.
- Chuột: quan sát; bấm vào cảnh để khóa chuột, `Esc` để mở khóa.
- `E`: kiểm tra thẻ, căn xe vào ô, xác nhận thẻ ra cổng, ngồi ở ghế hoặc ngủ tại giường phòng trực.
- `V`: chuyển góc nhìn thứ nhất/thứ ba.
- Góc nhìn thứ ba lùi xa hơn để quan sát khu vực; sơ đồ góc phải hiển thị toàn khuôn viên.
- `J`, `B`, `I`: mở nhiệm vụ, cửa hàng và tủ đồ.
- Nút **Bắt đầu tan học** trong bảng nhiệm vụ gọi sinh viên đã gửi xe ra lấy xe.

Một ngày trong game kéo dài 12 phút thời gian thực. Đồng hồ, trời sáng/tối, mặt trời, mặt trăng và đèn khuôn viên thay đổi theo thời gian. Từ 18:30 đến trước 06:00, có thể đến giường trong phòng trực để ngủ và chuyển thẳng sang 06:00 ngày hôm sau.

Tiến trình, ngày giờ, tiền và vật phẩm được lưu cục bộ trong trình duyệt.

## Tài nguyên

Nguồn và giấy phép nhân vật 3D được ghi trong [`assets/ATTRIBUTION.md`](assets/ATTRIBUTION.md).
Model trường học do người dùng cung cấp nằm tại `assets/models/Truong_Hoc_Chu_U_Bo_Tron_6_Tang.glb`.
