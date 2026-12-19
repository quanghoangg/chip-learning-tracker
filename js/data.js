/* ==========================================================================
   SiliconTrack — Default Curriculum Dataset
   9 Core Domains & 52 Core Topics for Embedded / AI Camera Chip Engineers
   Includes verified high-view Vietnamese & international video/course links.
   ========================================================================== */

(function (global) {
  "use strict";

  const ST = (global.SiliconTrack = global.SiliconTrack || {});

  ST.LEVEL_META = {
    foundation: { label: "Cơ bản", order: 1 },
    core: { label: "Trung cấp", order: 2 },
    advanced: { label: "Chuyên sâu", order: 3 }
  };

  ST.STATUS_META = {
    todo: { label: "Chưa học", next: "in_progress" },
    in_progress: { label: "Đang học", next: "done" },
    done: { label: "Đã xong", next: "todo" }
  };

  ST.DEFAULT_DOMAINS = [
    {
      id: "cpu-arch",
      name: "Vi xử lý & Kiến trúc Máy tính",
      shortName: "Vi xử lý & CPU",
      icon: "cpu",
      color: "#22d3ee",
      description: "Kiến trúc lõi xử lý ARM/RISC-V, tập lệnh, ngắt, bộ nhớ ảo và giao tiếp ngoại vi nền tảng."
    },
    {
      id: "ic-hw",
      name: "Thiết kế Vi mạch, Điện tử & Phần cứng",
      shortName: "Chip, RTL, FPGA & PCB",
      icon: "chip",
      color: "#38bdf8",
      description: "Từ điện tử tương tự/số, Verilog RTL, FPGA đến ASIC Front-End, Physical Design và thiết kế PCB tốc độ cao."
    },
    {
      id: "soc-bus",
      name: "Kiến trúc SoC, Bus nội bộ & Bộ nhớ",
      shortName: "Kiến trúc SoC & Bus",
      icon: "layers",
      color: "#818cf8",
      description: "Kết nối các khối IP trong chip qua AMBA AXI/NoC, bộ nhớ DDR/LPDDR, CDC và tối ưu công suất Low-Power."
    },
    {
      id: "verif-bringup",
      name: "Kiểm thử Chip & Hardware Bring-up",
      shortName: "Verification & Bring-up",
      icon: "check-shield",
      color: "#a78bfa",
      description: "Mô phỏng RTL, Verification (SVA/UVM), DFT, đo kiểm phần cứng và quá trình bring-up chip trên board."
    },
    {
      id: "camera-isp",
      name: "Hệ thống Camera, ISP & MIPI CSI",
      shortName: "Camera, ISP & MIPI",
      icon: "camera",
      color: "#10b981",
      description: "Cảm biến ảnh CMOS, truyền dữ liệu MIPI CSI-2, chuỗi xử lý ảnh phần cứng ISP, thuật toán 3A và IQ Tuning."
    },
    {
      id: "video-codec",
      name: "Video Codec & Multimedia Pipeline",
      shortName: "Video Codec & VPU",
      icon: "film",
      color: "#34d399",
      description: "Hệ màu YUV/RGB, chuẩn nén H.264/H.265/AV1, khối VPU phần cứng, GStreamer và streaming độ trễ thấp."
    },
    {
      id: "edge-ai",
      name: "Trí tuệ nhân tạo & Edge AI cho Camera",
      shortName: "AI, CV & NPU",
      icon: "sparkles",
      color: "#f59e0b",
      description: "Nền tảng Deep Learning, Computer Vision, AI-ISP, lượng tử hóa mô hình (INT8/INT4) và kiến trúc phần cứng NPU."
    },
    {
      id: "linux-build",
      name: "Hệ điều hành nhúng (Buildroot, Yocto & FreeRTOS)",
      shortName: "Linux & FreeRTOS",
      icon: "terminal",
      color: "#fb7185",
      description: "Xây dựng hệ thống Linux nhúng tùy biến (Buildroot/Yocto) và lập trình thời gian thực đa nhiệm với FreeRTOS trên lõi ARM/RISC-V."
    },
    {
      id: "network-iot",
      name: "Mạng máy tính & Giao thức Camera IP/IoT",
      shortName: "Network & Giao thức",
      icon: "globe",
      color: "#60a5fa",
      description: "Nền tảng TCP/IP, Ethernet MAC/PHY nhúng, lập trình socket, giao thức IP Camera (ONVIF/RTSP/MQTT) và bảo mật mạng."
    }
  ];

  ST.DEFAULT_TOPICS = [
    // =========================================================================
    // 1. VI XỬ LÝ & KIẾN TRÚC MÁY TÍNH (6 môn)
    // =========================================================================
    {
      id: "cpu-computer-arch",
      domainId: "cpu-arch",
      title: "Kiến trúc máy tính (CPU, Pipeline, ALU, ISA)",
      level: "foundation",
      status: "todo",
      summary: "Nắm cách bộ xử lý thực thi lệnh, cơ chế pipeline, hazard, dự đoán rẽ nhánh và nguyên lý thiết kế tập lệnh (RISC vs CISC).",
      keywords: ["Fetch-Decode-Execute", "Pipeline Hazards", "Branch Prediction", "ALU & Register File", "RISC vs CISC"],
      recommendedVideos: [
        {
          title: "Ôn tập Kiến trúc máy tính: Lý thuyết CPU, thanh ghi, cache & bài tập",
          channel: "Vũ Anh Tuấn (PTIT)",
          url: "https://www.youtube.com/watch?v=d08KQuu3Tm4",
          lang: "VI",
          meta: "3:40:34 · 10K+ views"
        },
        {
          title: "Bài giảng Kiến trúc máy tính HUST (Đại học Bách Khoa Hà Nội)",
          channel: "University NB",
          url: "https://www.youtube.com/watch?v=GnyqMJsZCRU",
          lang: "VI",
          meta: "3:13:45"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "cpu-arm-cortex",
      domainId: "cpu-arch",
      title: "Vi điều khiển & Kiến trúc ARM Cortex-M / Cortex-A",
      level: "core",
      status: "todo",
      summary: "Hiểu kiến trúc lõi ARM phổ biến trong các SoC Camera AI: Cortex-A cho ứng dụng/Linux và Cortex-M cho điều khiển thời gian thực/low-power.",
      keywords: ["ARMv7/ARMv8-A", "Exception Levels (EL0-EL3)", "NVIC / GIC", "NEON SIMD", "TrustZone cơ bản"],
      recommendedVideos: [
        {
          title: "[Lập Trình STM32] Bài 1: Khóa Học Lập Trình STM32 Online",
          channel: "Lập Trình Nhúng A-Z",
          url: "https://www.youtube.com/watch?v=Vzb_FaOf6fs",
          lang: "VI",
          meta: "75K+ views"
        },
        {
          title: "[STM32] Bài 1: Giới thiệu kit lập trình STM32F103C8T6",
          channel: "Học cùng ET",
          url: "https://www.youtube.com/watch?v=VSA_9O7RwJo",
          lang: "VI",
          meta: "55K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "cpu-riscv",
      domainId: "cpu-arch",
      title: "Kiến trúc RISC-V (ISA, Privileged Mode, Extensions)",
      level: "core",
      status: "todo",
      summary: "Kiến trúc mở ngày càng phổ biến trong thiết kế SoC tùy biến và các lõi điều khiển phụ (co-processor) bên trong chip Camera AI.",
      keywords: ["RV32I / RV64GC", "Machine/Supervisor/User Mode", "CSR Registers", "PLIC / CLINT", "Custom ISA Extensions"],
      recommendedVideos: [
        {
          title: "B1: Giới thiệu RISC-V ISA & HDL Guidelines",
          channel: "HUY ATIEO",
          url: "https://www.youtube.com/watch?v=5vJoJrj5DQc",
          lang: "VI",
          meta: "39:17"
        },
        {
          title: "Part I: An Introduction to the RISC-V Architecture",
          channel: "SiFive",
          url: "https://www.youtube.com/watch?v=m8DqCTogb8w",
          lang: "EN",
          meta: "47:39 · 69K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "cpu-asm-irq-dma",
      domainId: "cpu-arch",
      title: "Assembly, Ngắt (Interrupt), Timer & DMA cơ bản",
      level: "foundation",
      status: "todo",
      summary: "Hiểu mã máy mức thấp, quá trình lưu ngữ cảnh khi xảy ra ngắt, đồng bộ thời gian bằng Timer và truyền dữ liệu không qua CPU bằng DMA.",
      keywords: ["Calling Convention (ABI)", "Vector Table & ISR", "Context Switching", "Watchdog & PWM Timer", "DMA Scatter-Gather"],
      recommendedVideos: [
        {
          title: "[STM32] Bài 8: Timer với STM32 P1 & Timer Interrupts",
          channel: "Học cùng ET",
          url: "https://www.youtube.com/watch?v=l-kNWOs0-98",
          lang: "VI",
          meta: "50:07 · 10K+ views"
        },
        {
          title: "[STM32 Nâng cao] Bài 2: DMA là gì? So sánh DMA vs Polling",
          channel: "Học cùng ET",
          url: "https://www.youtube.com/watch?v=Yy-MC2FphdY",
          lang: "VI",
          meta: "52:40"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "cpu-mmu-cache",
      domainId: "cpu-arch",
      title: "Bộ nhớ ảo, MMU & Hệ thống Cache (L1/L2)",
      level: "core",
      status: "todo",
      summary: "Cơ chế ánh xạ địa chỉ ảo sang vật lý, TLB, chiến lược Cache (Write-back/Write-through) và vấn đề đồng bộ Cache khi dùng DMA cho khung hình camera.",
      keywords: ["Page Table & TLB", "L1/L2 Cache Associativity", "Cache Flush & Invalidate", "Memory Barriers", "Memory Map"],
      recommendedVideos: [
        {
          title: "Kiến trúc máy tính: Cache - Pipeline - Logic cơ bản",
          channel: "Phạm Thanh Hằng",
          url: "https://www.youtube.com/watch?v=VNFDgQZGhJI",
          lang: "VI",
          meta: "2:02:25 · 30K+ views"
        },
        {
          title: "KTMT #2: Bộ nhớ và các bài toán về Cache",
          channel: "Nguyễn Đức Huy",
          url: "https://www.youtube.com/watch?v=ExesNSutE6Q",
          lang: "VI",
          meta: "56:34"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "cpu-peripherals",
      domainId: "cpu-arch",
      title: "Giao tiếp ngoại vi chuẩn (UART, SPI, I2C, PWM, GPIO, CAN)",
      level: "foundation",
      status: "todo",
      summary: "Thành thạo các bus tốc độ thấp dùng để cấu hình cảm biến camera (I2C/CCI), điều khiển ống kính/IR-cut (PWM/GPIO), nạp flash (QSPI) và debug log (UART).",
      keywords: ["UART Frame & Baudrate", "I2C Open-Drain & Pull-up", "SPI / QSPI Modes", "GPIO Muxing (Pinmux)", "PWM Motor/IR Control"],
      recommendedVideos: [
        {
          title: "[STM32] Bài 15: Giao tiếp UART với STM32",
          channel: "Học cùng ET",
          url: "https://www.youtube.com/watch?v=bGK-tU7XWFc",
          lang: "VI",
          meta: "35:49 · 7K+ views"
        },
        {
          title: "[STM32] Bài 17: Lý thuyết & Thực hành giao tiếp I2C",
          channel: "Học cùng ET",
          url: "https://www.youtube.com/watch?v=KUcw2TBnrT4",
          lang: "VI",
          meta: "23:42"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },

    // =========================================================================
    // 2. THIẾT KẾ VI MẠCH, ĐIỆN TỬ & PHẦN CỨNG (8 môn)
    // =========================================================================
    {
      id: "hw-analog",
      domainId: "ic-hw",
      title: "Điện tử Tương tự (Analog: Op-Amp, LDO, ADC/DAC, PLL)",
      level: "foundation",
      status: "todo",
      summary: "Nắm vững linh kiện bán dẫn (MOSFET, BJT), mạch khuếch đại, nguồn sạch LDO/Buck cho sensor camera, bộ chuyển đổi ADC/DAC và mạch tạo xung PLL.",
      keywords: ["MOSFET / CMOS Analog", "Op-Amp & Filters", "LDO / Buck Power Noise", "ADC / DAC Resolution", "PLL & Clock Generation"],
      recommendedVideos: [
        {
          title: "Khuếch đại thuật toán (Op-Amp) toàn tập: 12 mạch & giới hạn thực tế",
          channel: "Inside Embedded | Polezero",
          url: "https://www.youtube.com/watch?v=5u2ea1SAjzY",
          lang: "VI",
          meta: "43:30 · 45K+ views"
        },
        {
          title: "Ôn tập Transistor — Kỹ thuật điện tử HUST",
          channel: "Human of HUST",
          url: "https://www.youtube.com/watch?v=2Eh8Z1GPlaY",
          lang: "VI",
          meta: "1:58:43 · 16K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "hw-digital",
      domainId: "ic-hw",
      title: "Điện tử Số & Mạch logic tổ hợp/tuần tự (FSM, Timing)",
      level: "foundation",
      status: "todo",
      summary: "Nền tảng thiết kế mạch số: đại số Boolean, Flip-Flop, máy trạng thái hữu hạn (FSM), Setup/Hold time và phân tích đường găng (Critical Path).",
      keywords: ["Combinational & Sequential", "Moore / Mealy FSM", "Setup & Hold Time", "Metastability", "Propagation Delay"],
      recommendedVideos: [
        {
          title: "Flip Flop — Lý thuyết Kỹ thuật số cực dễ hiểu",
          channel: "PHAN TẤN LỢI",
          url: "https://www.youtube.com/watch?v=Jmb5kksePm4",
          lang: "VI",
          meta: "36:55 · 107K+ views"
        },
        {
          title: "Playlist Trọn bộ Điện tử Tương tự và Số",
          channel: "YouTube Playlist",
          url: "https://www.youtube.com/playlist?list=PLMxBWNFEl3lbm6_RqVRJ0Ea3TU7Z4mnsb",
          lang: "VI",
          meta: "Full Playlist"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "hw-verilog-sv",
      domainId: "ic-hw",
      title: "Ngôn ngữ Verilog / SystemVerilog cho phần cứng",
      level: "foundation",
      status: "todo",
      summary: "Làm chủ cú pháp mô tả phần cứng tổng hợp được (synthesizable), phân biệt blocking/non-blocking, cấu trúc module, interface và gói dữ liệu SystemVerilog.",
      keywords: ["Blocking (=) vs Non-blocking (<=)", "always_ff / always_comb", "Parameterized Modules", "Interfaces & Structs", "Synthesizable Subset"],
      recommendedVideos: [
        {
          title: "[Thiết kế vi mạch] Bài 9: Verilog là gì? 4 cách mô tả mạch & Testbench",
          channel: "Tớ Làm Chip",
          url: "https://www.youtube.com/watch?v=NVQtjrEP0w0",
          lang: "VI",
          meta: "26:34 · 5.5K+ views"
        },
        {
          title: "SystemVerilog Simplified: Master Core Concepts in 90 Minutes",
          channel: "Explore VLSI",
          url: "https://www.youtube.com/watch?v=FWtEZHJhdnM",
          lang: "EN",
          meta: "1:21:05 · 86K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "hw-rtl-design",
      domainId: "ic-hw",
      title: "Thiết kế RTL & Tư duy kiến trúc số (Synthesis)",
      level: "core",
      status: "todo",
      summary: "Thiết kế khối phần cứng thực tế (FIFO, Arbiter, Pipeline ISP/MAC), tối ưu PPA (Power-Performance-Area) và tránh lỗi latch, multi-driver.",
      keywords: ["Sync / Async FIFO", "Valid-Ready Handshake", "Pipelining & Retiming", "Resource Sharing", "PPA Trade-offs"],
      recommendedVideos: [
        {
          title: "[Verilog] Thiết kế FIFO đồng bộ — Synchronous FIFO Design",
          channel: "HUY ATIEO",
          url: "https://www.youtube.com/watch?v=iaAQzM3dw38",
          lang: "VI",
          meta: "35:12"
        },
        {
          title: "Verilog 101: Thiết kế FSM với bài tập ví dụ thực tế",
          channel: "HUY ATIEO",
          url: "https://www.youtube.com/watch?v=NudVZl2yKbQ",
          lang: "VI",
          meta: "28:18"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "hw-fpga",
      domainId: "ic-hw",
      title: "Thiết kế & Thực hành FPGA (Vivado/Quartus, Constraints)",
      level: "core",
      status: "todo",
      summary: "Đưa thiết kế RTL lên FPGA để prototyping chip/ISP/NPU: sử dụng LUT, BRAM, DSP slice, viết ràng buộc XDC/SDC và debug bằng ILA.",
      keywords: ["LUT / FF / BRAM / DSP", "XDC / SDC Timing Constraints", "Vivado / Quartus Flow", "ILA / SignalTap Debug", "FPGA Prototyping"],
      recommendedVideos: [
        {
          title: "Hướng dẫn thiết kế & mô phỏng FPGA trên Vivado",
          channel: "Hoàng Ak",
          url: "https://www.youtube.com/watch?v=oYGe1nnSEx8",
          lang: "VI",
          meta: "21:04 · 8.3K+ views"
        },
        {
          title: "Vivado là gì? FPGA Design Flow (Khóa học Kria KV260)",
          channel: "Vũ UIT",
          url: "https://www.youtube.com/watch?v=W7FVJDOKxZ8",
          lang: "VI",
          meta: "12:52"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "hw-asic-frontend",
      domainId: "ic-hw",
      title: "Luồng ASIC Front-End (Synthesis, STA, Lint, Power)",
      level: "advanced",
      status: "todo",
      summary: "Chuyển đổi RTL sang Gate-level Netlist, kiểm tra chất lượng mã RTL (Lint), phân tích thời gian tĩnh (STA) và ước lượng công suất.",
      keywords: ["Logic Synthesis (DC/Genus)", "Static Timing Analysis (STA)", "SDC Constraints", "RTL Lint & LEC", "Standard Cell Library"],
      recommendedVideos: [
        {
          title: "DVD Lecture 5: Static Timing Analysis (STA) Full Lecture",
          channel: "Prof. Adi Teman",
          url: "https://www.youtube.com/watch?v=CCMFCmN3Bvk",
          lang: "EN",
          meta: "2:01:33 · 109K+ views"
        },
        {
          title: "ASIC Design Flow | RTL to GDS Overview",
          channel: "Semiconductor Club",
          url: "https://www.youtube.com/watch?v=6ruLtdD5dUE",
          lang: "EN",
          meta: "5:42 · 55K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "hw-physical-design",
      domainId: "ic-hw",
      title: "ASIC Physical Design (Floorplan, Placement, CTS, Routing, DRC/LVS)",
      level: "advanced",
      status: "todo",
      summary: "Quy trình hiện thực vật lý từ netlist đến file GDSII đi sản xuất chip: quy hoạch sàn, đặt cell, tổng hợp cây xung nhịp, đi dây và kiểm tra vật lý.",
      keywords: ["Floorplanning & Power Grid", "Placement & Congestion", "Clock Tree Synthesis (CTS)", "Routing & Parasitic Extraction", "DRC / LVS / IR-Drop / GDSII"],
      recommendedVideos: [
        {
          title: "PD Lecture: Floorplanning in VLSI Physical Design",
          channel: "VLSI Academy",
          url: "https://www.youtube.com/watch?v=Z1Cxbn5LOYg",
          lang: "EN",
          meta: "56K+ views"
        },
        {
          title: "VLSI Physical Design: Floorplan & Backend Flow",
          channel: "Feroz Choudhary",
          url: "https://www.youtube.com/watch?v=VcxRj-Q_R9I",
          lang: "EN",
          meta: "10:49 · 26K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "hw-pcb-design",
      domainId: "ic-hw",
      title: "Thiết kế mạch PCB (Schematic, High-Speed Layout, SI/PI cho Camera/DDR)",
      level: "core",
      status: "todo",
      summary: "Thiết kế bo mạch thử nghiệm/sản phẩm Camera AI: vẽ sơ đồ nguyên lý, đi dây vi sai trở kháng chuẩn cho MIPI CSI-2 và DDR, kiểm soát nhiễu nguồn/tín hiệu.",
      keywords: ["KiCad / Altium Designer", "Differential Pairs (MIPI 100Ω)", "Length Matching (DDR)", "Stackup & Ground Plane", "Signal / Power Integrity (SI/PI)"],
      recommendedVideos: [
        {
          title: "Hướng dẫn cơ bản từ A-Z thiết kế mạch trên Altium Designer",
          channel: "Minh Luân",
          url: "https://www.youtube.com/watch?v=mcY154ZDO0Y",
          lang: "VI",
          meta: "25:59 · 74K+ views"
        },
        {
          title: "Differential Pairs — High-Speed PCB Design Basics (#83)",
          channel: "Phil's Lab",
          url: "https://www.youtube.com/watch?v=xwrdvhm4vgw",
          lang: "EN",
          meta: "21:52 · 116K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },

    // =========================================================================
    // 3. KIẾN TRÚC SoC, BUS NỘI BỘ & BỘ NHỚ (5 môn)
    // =========================================================================
    {
      id: "soc-amba-noc",
      domainId: "soc-bus",
      title: "Hệ thống Bus AMBA (AXI4, AXI-Lite, AHB, APB) & Interconnect/NoC",
      level: "core",
      status: "todo",
      summary: "Giao thức xương sống kết nối CPU, ISP, VPU, NPU và DDR trong SoC: hiểu 5 kênh AXI4, burst transfer, outstanding transactions và mạng NoC.",
      keywords: ["AXI4 5 Channels", "AXI-Lite & APB Control", "Burst & Out-of-Order", "QoS & Arbitration", "Network-on-Chip (NoC)"],
      recommendedVideos: [
        {
          title: "Introduction to AXI Protocol | AXI Channels & Out-of-Order Explained",
          channel: "ALL ABOUT VLSI",
          url: "https://www.youtube.com/watch?v=XNzC6FJvloI",
          lang: "EN",
          meta: "19:52 · 58K+ views"
        },
        {
          title: "Arm Training — Introduction to the AMBA AXI Protocol",
          channel: "Arm Official",
          url: "https://www.youtube.com/watch?v=fQc0YEAV6Dw",
          lang: "EN",
          meta: "17K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "soc-ddr-controller",
      domainId: "soc-bus",
      title: "Kiến trúc bộ nhớ DDR / LPDDR & Memory Controller",
      level: "advanced",
      status: "todo",
      summary: "Tối ưu băng thông DRAM — nút thắt cổ chai lớn nhất của Camera AI (ISP + VPU + NPU cùng truy xuất ảnh): Bank/Row/Column, Refresh và Scheduling.",
      keywords: ["LPDDR4X / LPDDR5", "Bank / Row Hit vs Miss", "DDR PHY & Calibration", "Bandwidth Allocation", "Memory Interleaving"],
      recommendedVideos: [
        {
          title: "Different Types of DRAM: SDRAM / DDR1–DDR4 / LPDDR / GDDR",
          channel: "ALL ABOUT ELECTRONICS",
          url: "https://www.youtube.com/watch?v=DLM20pWqMyU",
          lang: "EN",
          meta: "15:46 · 233K+ views"
        },
        {
          title: "How Double Data Rate (DDR) DRAM Works",
          channel: "Actually Hardcore Overclocking",
          url: "https://www.youtube.com/watch?v=OokKoNO75QE",
          lang: "EN",
          meta: "20:18 · 64K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "soc-cache-coherency",
      domainId: "soc-bus",
      title: "Cache Coherency (ACE/CHI) & Quản lý băng thông SoC",
      level: "advanced",
      status: "todo",
      summary: "Đảm bảo tính nhất quán dữ liệu giữa nhiều lõi CPU và các bộ tăng tốc phần cứng (ISP/NPU/DMA) bằng giao thức nhất quán cache.",
      keywords: ["MESI / MOESI Protocol", "AMBA ACE / CHI", "IO Coherency", "System Level Cache (SLC)", "Snoop Filter"],
      recommendedVideos: [
        {
          title: "Cache Coherence Problem & Cache Coherency Protocols",
          channel: "Neso Academy",
          url: "https://www.youtube.com/watch?v=r_ZE1XVT8Ao",
          lang: "EN",
          meta: "11:58 · 182K+ views"
        },
        {
          title: "MESI Cache Coherence Protocol (EPFL)",
          channel: "Wandida, EPFL",
          url: "https://www.youtube.com/watch?v=-p9tfMMu1PE",
          lang: "EN",
          meta: "9:34 · 79K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "soc-cdc-rdc",
      domainId: "soc-bus",
      title: "Thiết kế Clock, Reset & Clock Domain Crossing (CDC/RDC)",
      level: "core",
      status: "todo",
      summary: "Quản lý nhiều miền xung nhịp khác nhau trên chip (pixel clock của sensor, bus clock, DDR clock, NPU clock) an toàn không bị lỗi metastability.",
      keywords: ["2-FF Synchronizer", "Async FIFO & Gray Code", "Handshake Synchronizer", "Reset Synchronization (RDC)", "Clock Mux Glitch-Free"],
      recommendedVideos: [
        {
          title: "[Verilog] Các phương pháp CDC: Thiết kế FIFO bất đồng bộ",
          channel: "HUY ATIEO",
          url: "https://www.youtube.com/watch?v=N3JT08uS12I",
          lang: "VI",
          meta: "27:40"
        },
        {
          title: "Asynchronous FIFO Design (Clock Domain Crossing) Explained in Detail",
          channel: "Karthik Vippala",
          url: "https://www.youtube.com/watch?v=0LVHPRmi88c",
          lang: "EN",
          meta: "23:04 · 162K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "soc-low-power",
      domainId: "soc-bus",
      title: "Thiết kế Low-Power (Clock Gating, Power Domains, DVFS, UPF)",
      level: "advanced",
      status: "todo",
      summary: "Kỹ thuật giảm tiêu thụ điện và nhiệt lượng cho camera AI chạy 24/7 hoặc dùng pin (Always-On): ngắt clock, ngắt nguồn từng khối và điều chỉnh áp/tần.",
      keywords: ["Clock Gating (ICG)", "Power Gating & Isolation", "Retention Registers", "DVFS & Always-On Domain", "UPF (Unified Power Format)"],
      recommendedVideos: [
        {
          title: "Clock Gating & Integrated Clock Gating (ICG) Cell Explained",
          channel: "Jairam Gouda",
          url: "https://www.youtube.com/watch?v=X5arXnfDTEk",
          lang: "EN",
          meta: "12:20 · 48K+ views"
        },
        {
          title: "Low Power VLSI Design: Clock Gating, Power Gating & Multi-Voltage",
          channel: "VLSI Excellence",
          url: "https://www.youtube.com/watch?v=c-u3NInYQzg",
          lang: "EN",
          meta: "17:09 · 13K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },

    // =========================================================================
    // 4. KIỂM THỬ CHIP & HARDWARE BRING-UP (5 môn)
    // =========================================================================
    {
      id: "verif-sim-tb",
      domainId: "verif-bringup",
      title: "Mô phỏng & Testbench (Simulation, Waveform Debug, Coverage)",
      level: "foundation",
      status: "todo",
      summary: "Viết testbench kiểm tra tính đúng đắn của khối RTL trước khi tổng hợp, phân tích dạng sóng và đo độ phủ mã/chức năng.",
      keywords: ["Verilator / VCS / Questa", "GTKWave / Verdi Waveform", "Self-Checking Testbench", "Golden Reference Model", "Code & Functional Coverage"],
      recommendedVideos: [
        {
          title: "[Thiết kế vi mạch] Viết Testbench kiểm tra module & Monitor",
          channel: "Tớ Làm Chip",
          url: "https://www.youtube.com/watch?v=qG-cg2XOUl8",
          lang: "VI",
          meta: "24:50"
        },
        {
          title: "QuestaSim for Beginners — Verilog Schematic View & Testbench",
          channel: "Kaleidoscope",
          url: "https://www.youtube.com/watch?v=_ulYYGGKAm8",
          lang: "EN",
          meta: "10:32"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "verif-sva-uvm",
      domainId: "verif-bringup",
      title: "Hardware Verification (SystemVerilog Assertions, UVM cơ bản)",
      level: "advanced",
      status: "todo",
      summary: "Phương pháp kiểm thử chip quy mô công nghiệp: kiểm tra giao thức bằng SVA và xây dựng môi trường kiểm thử ngẫu nhiên có ràng buộc bằng UVM.",
      keywords: ["SystemVerilog Assertions (SVA)", "Constrained Random", "UVM Driver / Monitor / Scoreboard", "UVM Sequences", "Regression Testing"],
      recommendedVideos: [
        {
          title: "Cách thiết kế UVM cơ bản: Xây dựng UVM cho FIFO đồng bộ",
          channel: "HUY ATIEO",
          url: "https://www.youtube.com/watch?v=SGEKfO__DZs",
          lang: "VI",
          meta: "1:16:58"
        },
        {
          title: "SystemVerilog Assertions (SVA) & Property Tutorial",
          channel: "Open Logic",
          url: "https://www.youtube.com/watch?v=ysCU6wi_Uvc",
          lang: "EN",
          meta: "21K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "verif-formal-dft",
      domainId: "verif-bringup",
      title: "Formal Verification & DFT (Scan Chain, BIST, ATPG)",
      level: "advanced",
      status: "todo",
      summary: "Chứng minh toán học không có lỗi logic/deadlock (Formal) và chèn mạch tự kiểm tra lỗi sản xuất silicon sau khi đúc chip (DFT).",
      keywords: ["Formal Property Verification", "Equivalence Checking", "Scan Chain Insertion", "MBIST / LBIST", "ATPG Fault Coverage"],
      recommendedVideos: [
        {
          title: "What is Scan-Chain? Fault Detection & ATPG (DFT Explained)",
          channel: "Flop_n_Adder",
          url: "https://www.youtube.com/watch?v=b1Nk4rpMcJ4",
          lang: "EN",
          meta: "8:14 · 5K+ views"
        },
        {
          title: "Scan Chain Shift, Capture and Shift-Out Operations",
          channel: "VLSI_DFT",
          url: "https://www.youtube.com/watch?v=sa-AlzA81YU",
          lang: "EN",
          meta: "12:55"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "verif-hw-debug",
      domainId: "verif-bringup",
      title: "Đo kiểm & Debug phần cứng (Oscilloscope, Logic Analyzer, JTAG/SWD)",
      level: "foundation",
      status: "todo",
      summary: "Kỹ năng thực chiến tại phòng lab: bắt xung I2C/SPI/MIPI bằng máy hiện sóng và bộ phân tích logic, kết nối debugger JTAG/SWD vào lõi CPU.",
      keywords: ["Oscilloscope Trigger & Eye Diagram", "Logic Analyzer (Saleae)", "JTAG / SWD / OpenOCD", "Multimeter & Power Profiling", "Thermal Camera Debug"],
      recommendedVideos: [
        {
          title: "Hướng dẫn sử dụng máy hiện sóng (Oscilloscope) đo tín hiệu cơ bản",
          channel: "Bách Khoa Điện Tử",
          url: "https://www.youtube.com/watch?v=rxZAx8c1efk",
          lang: "VI",
          meta: "10:29 · 120K+ views"
        },
        {
          title: "Hướng dẫn sử dụng cơ bản máy đo sóng Oscilloscope (Phần 1)",
          channel: "Le Quang Phuc",
          url: "https://www.youtube.com/watch?v=n6-zWTjW9Qc",
          lang: "VI",
          meta: "26:17 · 6K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "verif-bringup",
      domainId: "verif-bringup",
      title: "Board Bring-up & Silicon Validation (Power-on, Boot, Tuning)",
      level: "core",
      status: "todo",
      summary: "Quy trình đưa con chip/board mới từ lúc cấp nguồn lần đầu đến khi chạy ổn định: kiểm tra rail nguồn, xung clock, nạp boot, test DDR/MIPI/NPU.",
      keywords: ["Power Sequence Check", "Clock & Reset Verification", "DDR Eye Training", "Peripheral Smoke Test", "PVT Corner Validation"],
      recommendedVideos: [
        {
          title: "FPGA / SoC Board Bring-Up Tutorial (Zynq Part 1) — Phil's Lab #96",
          channel: "Phil's Lab",
          url: "https://www.youtube.com/watch?v=B-CbDfrfJRk",
          lang: "EN",
          meta: "30:15 · 130K+ views"
        },
        {
          title: "How to Board Bring-up | Embedded System Project Series",
          channel: "Artful Bytes",
          url: "https://www.youtube.com/watch?v=Lqg3o8HR8uo",
          lang: "EN",
          meta: "33:09 · 12K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },

    // =========================================================================
    // 5. HỆ THỐNG CAMERA, ISP & MIPI CSI (6 môn)
    // =========================================================================
    {
      id: "cam-optics-cmos",
      domainId: "camera-isp",
      title: "Quang học cơ bản & Cảm biến ảnh CMOS (Bayer, Shutter, DR)",
      level: "foundation",
      status: "todo",
      summary: "Hiểu cách ánh sáng đi qua ống kính tạo thành dữ liệu ảnh RAW trên cảm biến CMOS: điểm ảnh, lưới lọc màu Bayer, độ nhạy sáng và dải tương phản động.",
      keywords: ["Focal Length / Aperture / FOV", "Bayer Pattern (RGGB)", "Rolling vs Global Shutter", "Dynamic Range & SNR", "Analog / Digital Gain"],
      recommendedVideos: [
        {
          title: "Capturing Digital Images (The Bayer Filter) — Computerphile",
          channel: "Computerphile",
          url: "https://www.youtube.com/watch?v=LWxu4rkZBLw",
          lang: "EN",
          meta: "6:06 · 224K+ views"
        },
        {
          title: "From Light to Sensor: Photosites & Bayer Patterns",
          channel: "The Cine Network",
          url: "https://www.youtube.com/watch?v=HTcnOkzdN2Q",
          lang: "EN",
          meta: "4:43 · 24K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "cam-mipi-csi",
      domainId: "camera-isp",
      title: "Giao tiếp MIPI CSI-2, D-PHY / C-PHY & I2C Sensor Control",
      level: "core",
      status: "todo",
      summary: "Chuẩn truyền tải dữ liệu ảnh tốc độ cao từ sensor vào SoC: cấu trúc gói Short/Long packet, chế độ HS/LP của D-PHY, Virtual Channel cho multi-camera.",
      keywords: ["MIPI CSI-2 Protocol", "D-PHY (HS/LP Mode) & C-PHY", "RAW10 / RAW12 Packing", "Virtual Channels & Data Types", "CCI / I2C Register Config"],
      recommendedVideos: [
        {
          title: "Tutorial: MIPI CSI-2 Interface & Architecture",
          channel: "AlliedVisionTV",
          url: "https://www.youtube.com/watch?v=8REu_h7bzHM",
          lang: "EN",
          meta: "5:27 · 65K+ views"
        },
        {
          title: "Getting Started Multiplexing MIPI CSI-2 & Understanding D-PHY",
          channel: "Texas Instruments",
          url: "https://www.youtube.com/watch?v=Yjl7pEsUxYQ",
          lang: "EN",
          meta: "7:33 · 22K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "cam-isp-preprocess",
      domainId: "camera-isp",
      title: "ISP Tiền xử lý (BLC, DPC, Lens Shading, Demosaic)",
      level: "core",
      status: "todo",
      summary: "Các khối đầu tiên trong đường ống ISP phần cứng để làm sạch dữ liệu RAW và tái tạo ảnh màu đầy đủ từ lưới Bayer.",
      keywords: ["Black Level Correction (BLC)", "Defective Pixel Correction (DPC)", "Lens Shading Correction (LSC)", "Demosaic / Debayer", "RAW Domain Pipeline"],
      recommendedVideos: [
        {
          title: "Image Signal Processor (ISP) Pipeline Demo & Explanation",
          channel: "Gowin Semiconductor",
          url: "https://www.youtube.com/watch?v=NlYCyaHWnqs",
          lang: "EN",
          meta: "20K+ views"
        },
        {
          title: "Bayer to RGB Demosaicing Explained",
          channel: "Udacity",
          url: "https://www.youtube.com/watch?v=ELIJHe9mZVo",
          lang: "EN",
          meta: "42K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "cam-isp-3a",
      domainId: "camera-isp",
      title: "Thuật toán 3A (Auto Exposure, Auto White Balance, Auto Focus)",
      level: "core",
      status: "todo",
      summary: "Bộ ba thuật toán điều khiển vòng kín giữa khối thống kê phần cứng ISP (3A Stats) và firmware điều chỉnh sensor/ống kính theo môi trường ánh sáng.",
      keywords: ["AE (Exposure / Gain / Flicker)", "AWB (Gray World / Color Temp)", "AF (Contrast / PDAF / VCM)", "ISP Statistics (Histogram/Grid)", "3A Convergence & Stability"],
      recommendedVideos: [
        {
          title: "Understanding White Balance & Color Temperature",
          channel: "Adorama",
          url: "https://www.youtube.com/watch?v=bjA0Zqs5KRY",
          lang: "EN",
          meta: "16:39 · 448K+ views"
        },
        {
          title: "Auto Focus Technology Deep Dive (Contrast & Phase Detection)",
          channel: "Behind The Shot",
          url: "https://www.youtube.com/watch?v=uFFKciYlxjQ",
          lang: "EN",
          meta: "1:44:12 · 491K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "cam-isp-advanced",
      domainId: "camera-isp",
      title: "ISP Nâng cao (2D/3D Denoise, HDR/WDR, Tone Mapping, CCM/Gamma)",
      level: "advanced",
      status: "todo",
      summary: "Các khối xử lý nâng cao quyết định đẳng cấp chất lượng hình ảnh ban đêm và ngược sáng trên chip Camera AI hiện đại.",
      keywords: ["2D Spatial & 3D Temporal Denoise", "DOL-HDR / Staggered HDR Fusion", "Local Tone Mapping (LTM)", "Color Correction Matrix (CCM)", "Gamma & Edge Sharpening"],
      recommendedVideos: [
        {
          title: "Camera Response and HDR Imaging | First Principles of Computer Vision",
          channel: "Columbia University (Nayar)",
          url: "https://www.youtube.com/watch?v=95DNdbxaIXE",
          lang: "EN",
          meta: "16:35 · 34K+ views"
        },
        {
          title: "HDR Imaging & Tone Mapping Explained",
          channel: "OpenCV University",
          url: "https://www.youtube.com/watch?v=8lCnY7Kj2Kw",
          lang: "EN",
          meta: "11:21 · 16K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "cam-iq-tuning",
      domainId: "camera-isp",
      title: "IQ Tuning & Đánh giá chất lượng ảnh (Color Checker, MTF, SNR)",
      level: "advanced",
      status: "todo",
      summary: "Phương pháp cân chỉnh bộ tham số ISP trong phòng lab và ngoài trời, đo lường khách quan chất lượng ảnh bằng các bảng chuẩn công nghiệp.",
      keywords: ["Macbeth ColorChecker (Delta-E)", "MTF50 Sharpness (SFR)", "Noise & SNR Measurement", "Imatest / Lightbox Lab", "Tuning Profile (Day/Night/IR)"],
      recommendedVideos: [
        {
          title: "Image Quality Factors Series: Sharpness (MTF / SFR)",
          channel: "Imatest LLC",
          url: "https://www.youtube.com/watch?v=8UBj6qTHS5M",
          lang: "EN",
          meta: "4:42 · 17K+ views"
        },
        {
          title: "Image Quality Factor Series: Exposure Accuracy & Lab Testing",
          channel: "Imatest LLC",
          url: "https://www.youtube.com/watch?v=l_maCUMEcEw",
          lang: "EN",
          meta: "3:29"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },

    // =========================================================================
    // 6. VIDEO CODEC & MULTIMEDIA PIPELINE (5 môn)
    // =========================================================================
    {
      id: "vid-color-format",
      domainId: "video-codec",
      title: "Hệ màu & Định dạng ảnh/video (RAW, RGB, YUV420/NV12)",
      level: "foundation",
      status: "todo",
      summary: "Hiểu cấu trúc bộ nhớ (stride, plane, alignment) của các định dạng ảnh đi từ ISP sang VPU và NPU để tránh sai màu hoặc giảm hiệu năng copy.",
      keywords: ["RGB vs YUV (BT.601/BT.709)", "Chroma Subsampling (4:4:4 / 4:2:2 / 4:2:0)", "NV12 / NV21 / I420", "Stride & Memory Alignment", "8-bit vs 10-bit"],
      recommendedVideos: [
        {
          title: "Chroma Subsampling Tutorial | 4:4:4 / 4:2:2 / 4:2:0 Explained",
          channel: "Rebel Arena",
          url: "https://www.youtube.com/watch?v=yinOtVTWJFY",
          lang: "EN",
          meta: "100K+ views"
        },
        {
          title: "Videos Are NOT Stored in RGB — YUV vs RGB Explained",
          channel: "TechnoTony",
          url: "https://www.youtube.com/watch?v=kOcmYxylP5g",
          lang: "EN",
          meta: "18:31 · 13K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "vid-h264-h265-av1",
      domainId: "video-codec",
      title: "Chuẩn nén H.264 (AVC), H.265 (HEVC) & AV1 (Intra/Inter, Rate Control)",
      level: "core",
      status: "todo",
      summary: "Nguyên lý nén video không gian và thời gian: I/P/B frame, GOP, ước lượng chuyển động, biến đổi DCT/Quantization và kiểm soát tốc độ bit (CBR/VBR).",
      keywords: ["I / P / B Frames & GOP", "Intra & Inter Prediction", "Motion Estimation", "CBR / VBR / Smart Codec", "NAL Unit / SPS / PPS"],
      recommendedVideos: [
        {
          title: "H.265 (HEVC) vs H.264 (AVC) Compression Explained",
          channel: "HandyAndy Tech Tips",
          url: "https://www.youtube.com/watch?v=Fawcboio6g4",
          lang: "EN",
          meta: "696K+ views"
        },
        {
          title: "How Video Compression Works (Intra/Inter & Motion Vectors)",
          channel: "Leo Isikdogan",
          url: "https://www.youtube.com/watch?v=QoZ8pccsYo4",
          lang: "EN",
          meta: "164K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "vid-vpu-dmabuf",
      domainId: "video-codec",
      title: "Kiến trúc VPU (Hardware Encoder/Decoder) & Zero-Copy DMA-BUF",
      level: "advanced",
      status: "todo",
      summary: "Hiểu cách khối mã hóa video phần cứng (VPU) làm việc song song với ISP và NPU, chia sẻ buffer trực tiếp không sao chép qua CPU (Zero-Copy).",
      keywords: ["Hardware VPU Pipeline", "Ring Buffer & Frame Buffer", "Zero-Copy (DMA-BUF)", "Multi-Stream Encoding", "OSD Overlay & ROI Coding"],
      recommendedVideos: [
        {
          title: "Stateless V4L2 Hardware Video Encoding (Collabora)",
          channel: "The Linux Foundation",
          url: "https://www.youtube.com/watch?v=lSg_bwD-Jhw",
          lang: "EN",
          meta: "33:16 · Conference Talk"
        },
        {
          title: "DMA-BUF Zero-Copy Camera Pipeline Architecture",
          channel: "NuttX Workshop",
          url: "https://www.youtube.com/watch?v=cn0LJmOUQmU",
          lang: "EN",
          meta: "17:53"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "vid-gstreamer-ffmpeg",
      domainId: "video-codec",
      title: "Multimedia Framework (GStreamer, FFmpeg, Pipeline độ trễ thấp)",
      level: "core",
      status: "todo",
      summary: "Xây dựng, kiểm thử và đo độ trễ đường ống multimedia hoàn chỉnh từ nguồn camera → ISP → AI Inference → Encoder → Xuất/Lưu video.",
      keywords: ["GStreamer Elements & Pads", "Hardware-Accelerated Plugins", "FFmpeg / Container (MP4, MKV)", "End-to-End Latency Profiling", "A/V Synchronization"],
      recommendedVideos: [
        {
          title: "5 Key Concepts to Understand How GStreamer Pipelines Work",
          channel: "Bros Who Know Stuff",
          url: "https://www.youtube.com/watch?v=bFS8SCZbX14",
          lang: "EN",
          meta: "7:32 · 10K+ views"
        },
        {
          title: "GStreamer 101: Introduction & Sample Pipelines for Beginners",
          channel: "PyramidTech",
          url: "https://www.youtube.com/watch?v=tv1Mm7q_GlE",
          lang: "EN",
          meta: "14:56 · 6K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "vid-streaming",
      domainId: "video-codec",
      title: "Streaming Video IP Camera (RTSP, RTP/RTCP, WebRTC, ONVIF)",
      level: "core",
      status: "todo",
      summary: "Các giao thức truyền hình ảnh trực tiếp từ Camera AI tới NVR, điện thoại và đám mây với độ trễ siêu thấp và khả năng tương thích chuẩn công nghiệp.",
      keywords: ["RTSP / SDP Handshake", "RTP Packetization (H.264/HEVC)", "WebRTC (ICE/STUN/TURN)", "ONVIF Profile S / T / M", "AI Metadata Streaming"],
      recommendedVideos: [
        {
          title: "Video Streaming Protocols Explained: RTSP, RTMP, HLS & DASH",
          channel: "CodeLucky",
          url: "https://www.youtube.com/watch?v=KX-_fvvmwlA",
          lang: "EN",
          meta: "9:40 · 18K+ views"
        },
        {
          title: "Reduce RTSP IP Camera Streaming Latency",
          channel: "Smart Home Australia",
          url: "https://www.youtube.com/watch?v=e13_9bggA3E",
          lang: "EN",
          meta: "41K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },

    // =========================================================================
    // 7. TRÍ TUỆ NHÂN TẠO & EDGE AI CHO CAMERA (7 môn)
    // =========================================================================
    {
      id: "ai-math-ml",
      domainId: "edge-ai",
      title: "Toán nền tảng & Machine Learning cơ bản (Linear Algebra, Optimization)",
      level: "foundation",
      status: "todo",
      summary: "Củng cố nền tảng toán học để hiểu bản chất phép tính tensor trong AI: nhân ma trận, tích chập, đạo hàm ngược, hàm mất mát và đánh giá mô hình.",
      keywords: ["Matrix Multiplication & Tensors", "Probability & Statistics", "Gradient Descent & Backprop", "Loss Functions", "Precision / Recall / mAP"],
      recommendedVideos: [
        {
          title: "Tất cả các thuật toán Machine Learning trong 23 phút",
          channel: "Việt Nguyễn AI",
          url: "https://www.youtube.com/watch?v=ULE78ME1ckQ",
          lang: "VI",
          meta: "25:59 · 211K+ views"
        },
        {
          title: "Tổng hợp tất cả các thuật toán Machine Learning (Bản mới)",
          channel: "Việt Nguyễn AI",
          url: "https://www.youtube.com/watch?v=59XV4o8hOBk",
          lang: "VI",
          meta: "51:07 · 74K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "ai-dl-cnn-vit",
      domainId: "edge-ai",
      title: "Deep Learning & Kiến trúc mạng thị giác (CNN, MobileNet, ViT)",
      level: "core",
      status: "todo",
      summary: "Hiểu các lớp tính toán cốt lõi (Conv2D, Depthwise Separable, BatchNorm, Attention) và các backbone gọn nhẹ tối ưu cho thiết bị biên.",
      keywords: ["PyTorch Cơ bản", "Conv2D & Depthwise Conv", "ResNet / MobileNet / EfficientNet", "Vision Transformer (ViT)", "FLOPs & Memory Footprint"],
      recommendedVideos: [
        {
          title: "Tất tần tật về Neural Network trong 12 phút",
          channel: "Việt Nguyễn AI",
          url: "https://www.youtube.com/watch?v=sWPNm_GhhCA",
          lang: "VI",
          meta: "14:34 · 96K+ views"
        },
        {
          title: "Tất cả các kiến trúc Deep Learning (CNN, ResNet, Transformer)",
          channel: "Việt Nguyễn AI",
          url: "https://www.youtube.com/watch?v=9SXPnnhvn5o",
          lang: "VI",
          meta: "24:36 · 42K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "ai-cv-camera",
      domainId: "edge-ai",
      title: "Computer Vision cho Camera AI (Detection YOLO, Tracking, Segmentation)",
      level: "core",
      status: "todo",
      summary: "Các bài toán thị giác máy tính phổ biến nhất chạy trực tiếp trên Camera AI: phát hiện người/xe, theo vết đa đối tượng, nhận diện khuôn mặt và biển số.",
      keywords: ["YOLO / Anchor-Free Detection", "NMS Post-Processing", "Multi-Object Tracking (ByteTrack)", "Semantic / Instance Segmentation", "Face Recognition & LPR/OCR"],
      recommendedVideos: [
        {
          title: "Xây dựng ứng dụng AI phát hiện & đếm vật thể với YOLO Ultralytics",
          channel: "Việt Nguyễn AI",
          url: "https://www.youtube.com/watch?v=plgWCxJ--tM",
          lang: "VI",
          meta: "19:17 · 32K+ views"
        },
        {
          title: "Hướng dẫn chi tiết tạo Dataset & Train YOLO từ A-Z",
          channel: "Factory Automation",
          url: "https://www.youtube.com/watch?v=vuyqHbXZ4Bg",
          lang: "VI",
          meta: "37:40 · 26K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "ai-isp",
      domainId: "edge-ai",
      title: "AI-ISP & Xử lý ảnh bằng AI (AI Denoise, Super-Resolution, Low-Light)",
      level: "advanced",
      status: "todo",
      summary: "Xu hướng mũi nhọn của chip Camera AI thế hệ mới: ứng dụng mạng nơ-ron trực tiếp trên miền RAW/YUV để khử nhiễu ban đêm và tăng độ sắc nét.",
      keywords: ["RAW-Domain AI Denoise", "Low-Light Enhancement", "Super-Resolution (SR)", "AI Auto-Exposure / AI-AWB", "Hybrid Traditional + AI ISP"],
      recommendedVideos: [
        {
          title: "Single Image Super-Resolution with Deep Learning (PyData)",
          channel: "PyData",
          url: "https://www.youtube.com/watch?v=lmUxbRY7H2I",
          lang: "EN",
          meta: "21:42 · 8K+ views"
        },
        {
          title: "Applied Deep Learning: Single Image Super-Resolution",
          channel: "Maziar Raissi",
          url: "https://www.youtube.com/watch?v=CCEDS5hRO-E",
          lang: "EN",
          meta: "11:23"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "ai-compression",
      domainId: "edge-ai",
      title: "Nén & Tối ưu mô hình (Quantization INT8/INT4, Pruning, Distillation)",
      level: "advanced",
      status: "todo",
      summary: "Kỹ năng sống còn để đưa mô hình nặng xuống chạy realtime trên chip nhúng mà ít giảm độ chính xác: lượng tử hóa số nguyên, tỉa nhánh và chưng cất tri thức.",
      keywords: ["PTQ (Post-Training Quantization)", "QAT (Quantization-Aware Training)", "INT8 / INT16 / INT4 Mixed-Precision", "Structured Pruning", "Knowledge Distillation"],
      recommendedVideos: [
        {
          title: "MIT 6.5940 EfficientML.ai — Lecture 5: Quantization (Part I)",
          channel: "MIT HAN Lab",
          url: "https://www.youtube.com/watch?v=TSc_BibWRhM",
          lang: "EN",
          meta: "1:15:24 · 20K+ views"
        },
        {
          title: "MIT 6.5940 EfficientML.ai — Lecture 3: Pruning & Sparsity",
          channel: "MIT HAN Lab",
          url: "https://www.youtube.com/watch?v=w5WiUcDJosM",
          lang: "EN",
          meta: "1:09:26 · 21K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "ai-edge-deploy",
      domainId: "edge-ai",
      title: "Triển khai Edge AI (ONNX, TensorRT, TFLite, TVM, NPU SDK)",
      level: "core",
      status: "todo",
      summary: "Luồng chuyển đổi và biên dịch mô hình từ PyTorch sang định dạng trung gian ONNX, tối ưu đồ thị (Graph Fusion) và chạy thực tế trên SDK của NPU.",
      keywords: ["ONNX Graph & Opset", "Operator Fusion & Layout (NHWC/NCHW)", "TensorRT / TFLite / TVM", "NPU Compiler & Calibration", "Inference Latency & FPS Profiling"],
      recommendedVideos: [
        {
          title: "ONNX Explained with Example | Quick ML Deployment Tutorial",
          channel: "Daniel Krei",
          url: "https://www.youtube.com/watch?v=cZtXdMao7Ic",
          lang: "EN",
          meta: "50K+ views"
        },
        {
          title: "Inference Optimization with NVIDIA TensorRT",
          channel: "NCSA at Illinois",
          url: "https://www.youtube.com/watch?v=UnIuMXGylfY",
          lang: "EN",
          meta: "36:28 · 22K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "ai-npu-arch",
      domainId: "edge-ai",
      title: "Kiến trúc phần cứng NPU / AI Accelerator (Systolic Array, SRAM, Dataflow)",
      level: "advanced",
      status: "todo",
      summary: "Cầu nối giữa Chip Design và AI: hiểu cách thiết kế bộ tăng tốc AI trong SoC, mảng nhân cộng MAC, bộ nhớ đệm on-chip SRAM và tối ưu băng thông dữ liệu.",
      keywords: ["MAC Array & Systolic Array", "Weight/Output Stationary Dataflow", "On-Chip SRAM & Tiling", "TOPS vs Actual Utilization", "Roofline Model"],
      recommendedVideos: [
        {
          title: "How AI Chips Work (Neural Engine / NPU) Explained",
          channel: "Bug Labs",
          url: "https://www.youtube.com/watch?v=CdR50jBG-Nw",
          lang: "EN",
          meta: "107K+ views"
        },
        {
          title: "Computer Architecture — Systolic Arrays (ETH Zürich)",
          channel: "Onur Mutlu Lectures",
          url: "https://www.youtube.com/watch?v=8zbh4gWGa7I",
          lang: "EN",
          meta: "1:04:51 · 30K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },

    // =========================================================================
    // 8. HỆ ĐIỀU HÀNH NHÚNG (BUILDROOT, YOCTO & FREERTOS) (4 môn)
    // =========================================================================
    {
      id: "linux-buildroot",
      domainId: "linux-build",
      title: "Buildroot cho hệ thống nhúng (Toolchain, Packages, Defconfig, External Tree)",
      level: "core",
      status: "todo",
      summary: "Xây dựng hệ thống Embedded Linux gọn nhẹ, tốc độ build nhanh cho board Camera AI: quản lý defconfig, viết package tùy biến và sinh firmware image.",
      keywords: ["menuconfig & defconfig", "Cross-Compilation Toolchain", "Custom Packages (.mk / Config.in)", "BR2_EXTERNAL Tree", "RootFS Overlay & Post-Build Script"],
      recommendedVideos: [
        {
          title: "Introduction to Embedded Linux Part 1 — Buildroot",
          channel: "DigiKey",
          url: "https://www.youtube.com/watch?v=9vsu67uMcko",
          lang: "EN",
          meta: "25:18 · 525K+ views"
        },
        {
          title: "Bootlin — Embedded Linux & Buildroot Free Slides & Labs",
          channel: "Bootlin Training",
          url: "https://bootlin.com/training/buildroot/",
          lang: "EN",
          meta: "Tài liệu chuẩn công nghiệp"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "linux-yocto",
      domainId: "linux-build",
      title: "Yocto Project & OpenEmbedded (BitBake, Layers, Recipes, Machine/Distro, SDK)",
      level: "advanced",
      status: "todo",
      summary: "Làm chủ hệ thống build cấp công nghiệp cho sản phẩm thương mại: tổ chức meta-layers, viết BitBake recipe/bbappend, tạo BSP cho SoC mới và xuất SDK.",
      keywords: ["BitBake & Poky", "Meta-Layers & BSP", "Recipes (.bb / .bbappend)", "Machine & Distro Config", "Shared State Cache (sstate) & eSDK"],
      recommendedVideos: [
        {
          title: "[Yocto Project] Bài 1: Build Linux Image sử dụng Yocto Project",
          channel: "Embedded Linux Blog",
          url: "https://www.youtube.com/watch?v=5hR5LsSi4-s",
          lang: "VI",
          meta: "24:00"
        },
        {
          title: "Getting Started with the Yocto Project — Official Screencast",
          channel: "Yocto Project",
          url: "https://www.youtube.com/watch?v=zNLYanJAQ3s",
          lang: "EN",
          meta: "32:23 · 250K+ views"
        },
        {
          title: "Introduction to Embedded Linux Part 2 — Yocto Project",
          channel: "DigiKey",
          url: "https://www.youtube.com/watch?v=2-PwskQrZac",
          lang: "EN",
          meta: "32:25 · 227K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "rtos-freertos-basics",
      domainId: "linux-build",
      title: "FreeRTOS Cơ bản (Task, Scheduler, Queue, Semaphore & Mutex)",
      level: "core",
      status: "todo",
      summary: "Nắm vững lập trình đa nhiệm thời gian thực với FreeRTOS trên ARM Cortex-M / STM32: tạo và lập lịch Task theo độ ưu tiên, trao đổi dữ liệu qua Queue và đồng bộ tài nguyên bằng Semaphore/Mutex tránh Race Condition & Priority Inversion.",
      keywords: ["Task States & Priority", "Preemptive Scheduler", "Message Queue & Stream Buffer", "Binary / Counting Semaphore", "Mutex & Priority Inheritance"],
      recommendedVideos: [
        {
          title: "[RTOS STM32] Bài 01: Giới thiệu khóa học RTOS STM32 & chuẩn bị",
          channel: "Học cùng ET",
          url: "https://www.youtube.com/watch?v=ZGyWzVkQBkI",
          lang: "VI",
          meta: "15:09 · 15K+ views"
        },
        {
          title: "[RTOS STM32] Bài 07: Message Queue trong FreeRTOS (STM32)",
          channel: "Học cùng ET",
          url: "https://www.youtube.com/watch?v=lKoXb-8GwLg",
          lang: "VI",
          meta: "34:16"
        },
        {
          title: "Introduction to RTOS Part 1 — What is a Real-Time Operating System?",
          channel: "DigiKey",
          url: "https://www.youtube.com/watch?v=F321087yYy4",
          lang: "EN",
          meta: "11:34 · 1.27M+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "rtos-freertos-advanced",
      domainId: "linux-build",
      title: "FreeRTOS Nâng cao (Heap/Memory, ISR, Context Switch, Tickless Low-Power & Porting ARM/RISC-V)",
      level: "advanced",
      status: "todo",
      summary: "Hiểu sâu bên trong nhân FreeRTOS để tối ưu & port lên lõi điều khiển ARM/RISC-V trong SoC Camera AI: cơ chế Context Switch (SysTick/PendSV), chiến lược cấp phát Heap (heap_1–heap_5), xử lý ngắt *FromISR, Software Timer và chế độ tiết kiệm điện Tickless Idle.",
      keywords: ["Context Switch (SysTick / PendSV)", "Heap Allocation (heap_1–heap_5) & Stack Overflow", "ISR-Safe APIs (*FromISR) & Deferred Interrupt", "Software Timers & Event Groups", "Tickless Idle Low-Power & ARM/RISC-V Porting"],
      recommendedVideos: [
        {
          title: "[RTOS STM32] Bài 05: Memory Management (Heap & Stack) trong FreeRTOS",
          channel: "Học cùng ET",
          url: "https://www.youtube.com/watch?v=haJbCHIyyzg",
          lang: "VI",
          meta: "21:19"
        },
        {
          title: "Đổi Task mà không mất dữ liệu? Context Switching trong FreeRTOS",
          channel: "Khoa Cortex",
          url: "https://www.youtube.com/watch?v=pA8g0aoWSg0",
          lang: "VI",
          meta: "7:15"
        },
        {
          title: "Introduction to RTOS Part 4 — Memory Management (Heap & Stack)",
          channel: "DigiKey",
          url: "https://www.youtube.com/watch?v=Qske3yZRW5I",
          lang: "EN",
          meta: "10:40 · 220K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },

    // =========================================================================
    // 9. MẠNG MÁY TÍNH & GIAO THỨC CAMERA IP/IoT (6 môn)
    // =========================================================================
    {
      id: "net-osi-tcpip",
      domainId: "network-iot",
      title: "Mô hình OSI, TCP/IP, Routing, Subnetting & Wireshark",
      level: "foundation",
      status: "todo",
      summary: "Nền tảng mạng máy tính thiết yếu: đóng gói dữ liệu qua các tầng, địa chỉ IP/CIDR, bắt tay TCP 3 bước, ARP/DNS/DHCP và bắt gói tin gỡ lỗi bằng Wireshark.",
      keywords: ["OSI 7 Layers & TCP/IP", "IPv4/IPv6 & Subnetting", "TCP 3-Way Handshake", "ARP / DHCP / DNS / NAT", "Wireshark Packet Analysis"],
      recommendedVideos: [
        {
          title: "Bài 2: Mô hình OSI và giao thức TCP/IP cực dễ hiểu",
          channel: "Quoc S Nguyen Huu",
          url: "https://www.youtube.com/watch?v=av_7wZCTZ_I",
          lang: "VI",
          meta: "29:25 · 78K+ views"
        },
        {
          title: "[Mạng máy tính] Sử dụng Wireshark bắt và phân tích gói tin",
          channel: "Thầy Bùi Trọng Tùng",
          url: "https://www.youtube.com/watch?v=IBX1SHl4p4Q",
          lang: "VI",
          meta: "1:09:08 · 27K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "net-embedded-phy",
      domainId: "network-iot",
      title: "Mạng tầng thấp nhúng (Ethernet MAC/PHY, RGMII/RMII, Wi-Fi/BLE)",
      level: "core",
      status: "todo",
      summary: "Hiểu giao tiếp phần cứng mạng ngay trên bo mạch/SoC camera: kết nối khối GMAC với chip PHY qua RGMII/MDIO, PoE cấp nguồn qua cáp mạng và module Wi-Fi/BLE.",
      keywords: ["Ethernet GMAC & PHY", "MII / RMII / RGMII / SGMII", "MDIO Management Bus", "PoE (Power over Ethernet)", "Wi-Fi (SDIO/PCIe) & BLE Provisioning"],
      recommendedVideos: [
        {
          title: "What is an Ethernet PHY?",
          channel: "Texas Instruments",
          url: "https://www.youtube.com/watch?v=JH3cMYErmKI",
          lang: "EN",
          meta: "11:40 · 122K+ views"
        },
        {
          title: "Embedded Ethernet Explained — MAC, PHY, RMII & Driver",
          channel: "Mongoose Networking",
          url: "https://www.youtube.com/watch?v=6kHYvFjeuaQ",
          lang: "EN",
          meta: "15:40 · 18K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "net-socket-lwip",
      domainId: "network-iot",
      title: "Lập trình mạng Linux & Nhúng (POSIX Sockets, epoll, lwIP)",
      level: "core",
      status: "todo",
      summary: "Viết dịch vụ mạng hiệu năng cao trên hệ thống nhúng bằng C/C++: xử lý nhiều kết nối đồng thời không nghẽn bằng epoll và sử dụng lwIP trên vi điều khiển.",
      keywords: ["TCP/UDP POSIX Sockets", "Non-Blocking I/O & epoll", "Multicast & Broadcast", "Zero-Copy sendfile", "lwIP Stack (MCU/RTOS)"],
      recommendedVideos: [
        {
          title: "Lập trình mạng — Giới thiệu & Nguyên lý Lập trình Socket",
          channel: "TITV",
          url: "https://www.youtube.com/watch?v=8YIPjYUtpLs",
          lang: "VI",
          meta: "19:06 · 19K+ views"
        },
        {
          title: "Kỹ thuật lập trình Socket với UDP (Client - Server)",
          channel: "Tuấn Võ Anh",
          url: "https://www.youtube.com/watch?v=VVXktNDbZr8",
          lang: "VI",
          meta: "23:26"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "net-iot-camera-proto",
      domainId: "network-iot",
      title: "Giao thức ứng dụng Camera & IoT (HTTP/REST, WebSocket, MQTT, ONVIF)",
      level: "core",
      status: "todo",
      summary: "Các giao thức giao tiếp điều khiển camera, đẩy cảnh báo AI lên cloud/app điện thoại và chuẩn tương thích hệ thống an ninh ONVIF.",
      keywords: ["HTTP/1.1 & RESTful API", "WebSocket Realtime Control", "MQTT Pub/Sub & QoS", "ONVIF WS-Discovery / SOAP", "JSON / Protobuf Payload"],
      recommendedVideos: [
        {
          title: "Giao thức MQTT cho IoT & Tạo MQTT Broker thực chiến",
          channel: "Điện thông minh E-smart",
          url: "https://www.youtube.com/watch?v=gYI7wGcXOTc",
          lang: "VI",
          meta: "11:13 · 28K+ views"
        },
        {
          title: "So sánh HTTP, Long Polling, WebSocket & MQTT",
          channel: "TechVN24",
          url: "https://www.youtube.com/watch?v=ilPYwCOzMow",
          lang: "VI",
          meta: "11:39"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "net-realtime-qos",
      domainId: "network-iot",
      title: "Truyền tải thời gian thực (UDP, RTP/RTCP, QoS, Kiểm soát tắc nghẽn)",
      level: "advanced",
      status: "todo",
      summary: "Kỹ thuật giữ hình ảnh mượt và độ trễ thấp khi mạng không ổn định: xử lý mất gói, jitter buffer, FEC/ARQ và thích nghi bitrate theo băng thông mạng.",
      keywords: ["UDP vs TCP cho Video", "Jitter Buffer & Packet Loss", "RTCP Feedback & Adaptive Bitrate", "FEC / NACK Retransmission", "Traffic Shaping & QoS (DSCP)"],
      recommendedVideos: [
        {
          title: "Real-Time Transport Protocol (RTP) Explained",
          channel: "StormWind Studios",
          url: "https://www.youtube.com/watch?v=9dRY2_NmAuc",
          lang: "EN",
          meta: "9:43 · 137K+ views"
        },
        {
          title: "Real-time Transport Protocol (RTP) & RTCP Deep Dive",
          channel: "Network Encyclopedia",
          url: "https://www.youtube.com/watch?v=xqL2mF-dBZs",
          lang: "EN",
          meta: "16:16 · 75K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    },
    {
      id: "net-security",
      domainId: "network-iot",
      title: "An toàn mạng nhúng (TLS/DTLS, mTLS, Certificate, Secure OTA)",
      level: "advanced",
      status: "todo",
      summary: "Bảo vệ Camera AI khỏi xâm nhập và nghe lén: mã hóa kênh truyền (HTTPS/MQTTS/SRTP), xác thực thiết bị 2 chiều và cơ chế cập nhật firmware an toàn.",
      keywords: ["TLS 1.3 / DTLS / SRTP", "mbedTLS / OpenSSL", "X.509 & Mutual TLS (mTLS)", "Signed Firmware & Secure OTA", "Basic Firewall / iptables"],
      recommendedVideos: [
        {
          title: "Giải thích HTTPS, SSL và TLS hoạt động như thế nào?",
          channel: "Tri Thức Nhân Loại",
          url: "https://www.youtube.com/watch?v=Eu5qtjxBNlE",
          lang: "VI",
          meta: "6:56 · 20K+ views"
        },
        {
          title: "HTTP, HTTPS, SSL và TLS — Sự khác biệt & Cơ chế bảo mật",
          channel: "TING 3S",
          url: "https://www.youtube.com/watch?v=ACuqrnZH8qc",
          lang: "VI",
          meta: "4:16 · 4.8K+ views"
        }
      ],
      notes: "",
      links: [],
      updatedAt: null,
      completedAt: null
    }
  ];
})(window);
