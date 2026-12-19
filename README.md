# SiliconTrack — App Desktop Theo dõi Lộ trình Kỹ sư Chip Camera AI

Ứng dụng Desktop chạy cục bộ trên Windows (**`SiliconTrack.exe`**) được xây dựng gọn nhẹ bằng Python chuẩn + HTML5/CSS3/Vanilla JS, tự động lưu tiến độ học tập vào `data/progress.json` để sao lưu trực tiếp qua Git.

## Tính năng chính

- **Chạy như phần mềm Windows độc lập (`SiliconTrack.exe`)**: Nhấp đúp mở cửa sổ App riêng không có thanh địa chỉ hay tab trình duyệt, có icon chip bán dẫn riêng (ghim được lên Taskbar / Desktop), tự động tắt sạch server cục bộ khi đóng cửa sổ app.
- **Lưu tiến độ ra ổ cứng & Tự động đồng bộ GitHub (`data/progress.json`)**:
  - **Tự động `git pull`** ngay khi bạn mở `SiliconTrack.exe` để luôn lấy tiến độ mới nhất từ GitHub.
  - **Tự động `git commit` & `git push` chỉ riêng `data/progress.json`** sau mỗi thay đổi (gom nhóm 5 giây để không spam commit, và tự động flush đẩy nốt trước khi đóng cửa sổ app).
  - **Smart JSON Merge**: Nếu học offline trên 2 máy tính khác nhau, app tự sao lưu và trộn tiến độ thông minh không mất dữ liệu hay hỏng JSON.
  - Có sẵn công tắc **Bật/Tắt Auto Git Sync** và nút **Sync ngay (↻)** ngay trên góc dưới Sidebar.
- **9 lĩnh vực cốt lõi & 52 môn học trọng tâm cho Kỹ sư Chip Camera AI**:
  1. **Vi xử lý & Kiến trúc Máy tính** (6 môn)
  2. **Thiết kế Vi mạch, Điện tử & Phần cứng** — Analog, Digital, Verilog/SV, RTL, FPGA, ASIC Front-End, Physical Design, PCB (8 môn)
  3. **Kiến trúc SoC, Bus nội bộ & Bộ nhớ** — AMBA AXI/NoC, DDR/LPDDR, Cache Coherency, CDC/RDC, Low-Power (5 môn)
  4. **Kiểm thử Chip & Hardware Bring-up** — Testbench, SVA/UVM, Formal/DFT, Oscilloscope/JTAG, Bring-up (5 môn)
  5. **Hệ thống Camera, ISP & MIPI CSI** — CMOS Sensor, MIPI CSI-2, ISP Tiền xử lý, 3A, HDR/Denoise, IQ Tuning (6 môn)
  6. **Video Codec & Multimedia Pipeline** — YUV/RGB, H.264/H.265/AV1, VPU/DMA-BUF, GStreamer/FFmpeg, RTSP/WebRTC (5 môn)
  7. **Trí tuệ nhân tạo & Edge AI cho Camera** — Toán/ML, Deep Learning CNN/ViT, CV/YOLO, AI-ISP, Quantization/Pruning, Edge Deploy, NPU Architecture (7 môn)
  8. **Hệ điều hành nhúng (Buildroot, Yocto & FreeRTOS)** — Buildroot, Yocto Project, FreeRTOS Cơ bản & FreeRTOS Nâng cao (4 môn)
  9. **Mạng máy tính & Giao thức Camera IP/IoT** — OSI/TCP-IP/Wireshark, Ethernet MAC/PHY, Socket/lwIP, HTTP/MQTT/ONVIF, RTP/QoS, TLS/Secure OTA (6 môn)
- **107 Video & Khóa học đề xuất đã kiểm chứng**: Mỗi môn học đều có sẵn mục *"Video & Khóa học đề xuất"* trong ngăn Chi tiết (ưu tiên nguồn Tiếng Việt `[VI]` + bài giảng chuẩn quốc tế `[EN]` từ MIT, ETH Zürich, DigiKey, Bootlin, Phil's Lab...).
- **3 trạng thái học tập (`Chưa học` / `Đang học` / `Đã xong`)**, Dashboard % tiến độ, **Heatmap 26 tuần kiểu GitHub** + thống kê Streak, Ghi chú cá nhân auto-save, Quản lý link tài liệu, Tìm kiếm (`Ctrl+K`), Dark/Light Mode và Export/Import JSON.

## Cách sử dụng trên Windows

### Cách 1: Mở trực tiếp bằng `SiliconTrack.exe` (khuyên dùng)
Nhấp đúp vào file `SiliconTrack.exe` (có thể tạo Shortcut ra Desktop hoặc chuột phải → **Pin to taskbar**).
- Dữ liệu tiến độ luôn được lưu tự động tại `d:\my_calender\data\progress.json` (tự động chuyển sang `<thư_mục_exe>\data\progress.json` nếu mang sang máy tính khác).
- Bấm nút **`Local: data/progress.json`** ở góc dưới Sidebar để mở nhanh thư mục dữ liệu trong Windows Explorer.

### Cách 2: Chạy trực tiếp từ mã nguồn Python (không cần build `.exe`)
Nhấp đúp `SiliconTrack.bat` hoặc chạy lệnh:
```bash
python app.py
```

### Đóng gói lại file `SiliconTrack.exe` sau khi chỉnh sửa code
Chạy `build_exe.bat` (script tự cài PyInstaller nếu chưa có và xuất ra file `SiliconTrack.exe` mới).

### Đồng bộ tiến độ học tập lên GitHub
Vì `data/progress.json` được theo dõi bởi Git, mỗi khi muốn sao lưu tiến độ lên repo [quanghoangg/chip-learning-tracker](https://github.com/quanghoangg/chip-learning-tracker), chỉ cần chạy:
```bash
git add data/progress.json
git commit -m "Update learning progress"
git push
```

## Cấu trúc thư mục

```text
├── app.py                  # Backend Python chuẩn + bộ khởi chạy cửa sổ App Windows
├── SiliconTrack.bat        # Khởi chạy nhanh từ Python không hiện cửa sổ console
├── build_exe.bat           # Script đóng gói ra 1 file SiliconTrack.exe duy nhất
├── assets/
│   └── silicontrack.ico    # Icon chip bán dẫn cho file .exe và cửa sổ app
├── data/
│   └── progress.json       # Dữ liệu tiến độ, ghi chú & Heatmap (tự tạo khi chạy)
├── index.html              # Giao diện chính (nhúng sẵn bên trong SiliconTrack.exe)
├── css/styles.css          # Giao diện Tech Dark / Minimal Light Mode
└── js/
    ├── data.js             # 9 lĩnh vực, 52 môn học & 107 link video đề xuất
    ├── storage.js          # Đồng bộ data/progress.json + fallback localStorage
    ├── heatmap.js          # Biểu đồ Heatmap 26 tuần & tính Streak
    └── app.js              # Logic tương tác, CRUD, Drawer & phím tắt
```
