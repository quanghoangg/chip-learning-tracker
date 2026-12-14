# SiliconTrack — Lộ trình Học tập Kỹ sư Chip Camera AI

Ứng dụng web tĩnh (thuần HTML5 / CSS3 / Vanilla JavaScript — không cần cài Node.js hay bước build) giúp theo dõi tiến độ học tập chuyên sâu cho **Kỹ sư lập trình nhúng & Thiết kế chip Camera AI (SoC)**.

## Tính năng chính

- **9 lĩnh vực cốt lõi & 50 môn học trọng tâm** được chọn lọc gọn nhẹ, bám sát thực tế làm Chip Camera AI:
  1. **Vi xử lý & Kiến trúc Máy tính** (6 môn)
  2. **Thiết kế Vi mạch, Điện tử & Phần cứng** — Analog, Digital, Verilog, RTL, FPGA, ASIC Front-End, Physical Design, PCB (8 môn)
  3. **Kiến trúc SoC, Bus nội bộ & Bộ nhớ** — AMBA AXI/NoC, DDR/LPDDR, Cache Coherency, CDC/RDC, Low-Power (5 môn)
  4. **Kiểm thử Chip & Hardware Bring-up** — Testbench, SVA/UVM, Formal/DFT, Oscilloscope/JTAG, Bring-up (5 môn)
  5. **Hệ thống Camera, ISP & MIPI CSI** — CMOS Sensor, MIPI CSI-2, ISP Pipeline, 3A, HDR/Denoise, IQ Tuning (6 môn)
  6. **Video Codec & Multimedia Pipeline** — YUV/RGB, H.264/H.265/AV1, VPU/DMA-BUF, GStreamer, RTSP/WebRTC (5 môn)
  7. **Trí tuệ nhân tạo & Edge AI cho Camera** — ML/DL, Computer Vision YOLO, AI-ISP, Quantization INT8/INT4, Edge Deploy, NPU Architecture (7 môn)
  8. **Embedded Linux (Buildroot & Yocto)** — Buildroot, Yocto Project & OpenEmbedded (2 môn)
  9. **Mạng máy tính & Giao thức Camera IP/IoT** — OSI/TCP-IP/Wireshark, Ethernet MAC/PHY, Socket/lwIP, MQTT/ONVIF, RTP/QoS, TLS/Secure OTA (6 môn)
- **Video & Khóa học đề xuất có sẵn trong từng môn**: Bấm vào bất kỳ môn học nào để mở ngăn chi tiết và xem danh sách video/khóa học được chọn lọc (ưu tiên Tiếng Việt tối đa + nguồn quốc tế từ MIT, ETH Zürich, DigiKey, Bootlin, Phil's Lab...).
- **Theo dõi 3 trạng thái**: `Chưa học` / `Đang học` / `Đã xong` (tick hoàn thành 1-click hoặc đổi trạng thái nhanh).
- **Dashboard & Nhật ký học tập dạng Heatmap** (26 tuần gần nhất kiểu GitHub) kèm thống kê chuỗi ngày học (**Streak**), kỷ lục và nút **Check-in**.
- **Ghi chú cá nhân & Link tài liệu riêng**: Tự động lưu khi gõ, hỗ trợ thêm/xóa link tài liệu tham khảo cho từng môn.
- **Tự do tùy biến**: Thêm/sửa/xóa môn học, tạo thêm lĩnh vực mới, tìm kiếm nhanh (`Ctrl + K` hoặc `/`), lọc theo trạng thái và cấp độ.
- **Lưu trữ & Sao lưu an toàn**: Lưu tự động trong `localStorage` của trình duyệt, kèm nút **Export JSON** / **Import JSON** để sao lưu hoặc chuyển sang máy khác.
- **Tech Dark Mode & Minimal Light Mode**: Chuyển đổi tức thì trên thanh công cụ.

## Cách sử dụng

### Cách 1: Mở trực tiếp trên máy tính (không cần cài gì)
Nhấp đúp vào file `index.html` để mở ngay trên Chrome / Edge / Firefox.

### Cách 2: Chạy bằng server cục bộ với Python
```bash
python -m http.server 8000
```
Sau đó truy cập `http://localhost:8000`.

### Cách 3: Đẩy lên GitHub & bật GitHub Pages (miễn phí)
```bash
git init
git add .
git commit -m "Initial commit: SiliconTrack AI Camera SoC Roadmap"
git branch -M main
git remote add origin https://github.com/quanghoangg/chip-learning-tracker.git
git push -u origin main
```
Trên GitHub: vào **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `/ (root)` → Save**. Sau khoảng 1 phút, ứng dụng sẽ hoạt động trực tuyến tại https://quanghoangg.github.io/chip-learning-tracker/.

## Cấu trúc thư mục

```text
├── index.html          # Giao diện chính, Sidebar, Dashboard, Detail Drawer & Modals
├── css/
│   └── styles.css      # Hệ thống giao diện Tech Dark / Light Mode & Responsive
├── js/
│   ├── data.js         # Bộ dữ liệu 9 lĩnh vực, 50 môn học & video đề xuất
│   ├── storage.js      # Lưu trữ localStorage, ghi nhật ký & Export/Import JSON
│   ├── heatmap.js      # Biểu đồ Heatmap 26 tuần & bộ tính Streak
│   └── app.js          # Controller chính, CRUD, lọc/tìm kiếm & phím tắt
├── .gitignore
└── README.md
```
