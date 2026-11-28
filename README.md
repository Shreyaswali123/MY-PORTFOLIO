# Engineering Lab — Shreyas P Wali

Interactive embedded systems, firmware, robotics, and edge AI portfolio and engineering laboratory built for **Shreyas P Wali** (B.E. Electronics & Communication Engineering undergraduate, KLE Technological University, Hubballi, Karnataka, India).

---

## Core Capabilities (Phase 1 + Phase 2)

- **Interactive 3D Embedded Hardware Assembly (Three.js)**: Real-time PBR conceptual embedded PCB system featuring ESP32-S3 MCU, 2-layer substrate, power conditioning, QSPI flash, BME680/mmWave sensors, RF antenna, OLED HMI, Edge AI heatsink, and LiDAR/IMU header with orbit/zoom/reset controls, Assembled vs. Exploded view, subsystem isolation, animated copper trace signal pulses, and automatic 2D Blueprint Schematic fallback.
- **Scroll-Driven 5-Stage Hardware Bring-Up Story**: Non-hijacking vertical storytelling from 2-layer PCB foundation through component assembly, ESP-IDF firmware initialization, bus signals, and integrated robotics/edge AI.
- **Flagship MotoNav Interactive Showcase & Editorial Case Studies**: Live BLE-to-GNSS route handoff preview right inside the flagship card, asymmetric bento project layout with directional spotlight cards, and dedicated clean routes (`/projects/<id>` + `?project=<id>` compatibility).
- **16-Instrument Interactive Engineering Lab** (categorized, lazy-loaded per instrument, WAI-ARIA Arrow/Home/End tablist navigation):
  - **Signals & Protocols**: PWM Oscilloscope, **Hardware-Accurate SPI Modes 0–3 (CPOL/CPHA timing)**, UART Frame Analyzer, I2C (BME680) Bus Visualizer, BLE/GATT Application Layer.
  - **Firmware & Reliability**: **Signature Fault-Injection & Recovery Laboratory** (8 embedded faults: I2C NACK, SPI failure, BLE disconnect, CRC corruption, WDT deadlock, brownout, sensor OOR, actuator fault), **RTOS Task Scheduler** (Priority, Round-Robin, Priority Inversion vs. Priority Inheritance), **7-State Firmware FSM Simulator**, **Microcontroller Memory Map & Stack/Heap Explorer**, and **"Debug This System"** troubleshooting bench.
  - **Hardware & Control**: MotoNav 62B BLE/GNSS Simulator, **Closed-Loop PID Controller Simulator**, Illustrative 2-Layer PCB & 6-Step BLDC Motor Lab.
  - **Sensing & Intelligence**: Enhanced **3D LiDAR–IMU Point-Cloud Viewer** (point size, grid/axes/trajectory toggles, speed, offscreen pause), **16×16 Time-of-Flight (ToF) Depth Matrix Dashboard** (with ROI stats & JSON capture loader), and **Honest AgriVision Edge AI Bench** (verified metrics + ONNX Runtime Web drop-in architecture).
- **Dual Visual Themes & Viewing Modes**: Default **Dark Engineering Lab** + optional **Light Engineering Blueprint Theme** (`localStorage` persisted), alongside **Engineering Mode** vs. **Recruiter Mode**.
- **Instrument-Specific Command Palette (`Ctrl+K`) & Developer Terminal**: Jump directly to any instrument (`SPI`, `Fault Lab`, `RTOS`, `PID`, `ToF`, `Memory`, `FSM`, or `lab <instrument>` / `diag` in Terminal).
- **Optional Guided Lab Tour, Hardware Workbench Lightbox, Journal Note Reader & ATS PDF Résumé**.

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Three.js (`three` + `@types/three`), Motion (`motion/react`), Lucide Icons
- **Testing**: Built-in Node test runner (`node:test` via `tsx`) — 19 deterministic pure-logic unit tests across `portfolioLogic.test.ts`, `engineeringSim.test.ts`, and `phase2Engines.test.ts`

---

## Local Development

```bash
# Install dependencies
npm install

# Run development server (port 3000)
npm run dev

# Run all 19 pure-logic unit tests
npx tsx --test src/utils/portfolioLogic.test.ts src/utils/engineeringSim.test.ts src/utils/phase2Engines.test.ts

# Type-check & lint
npm run lint

# Production build
npm run build
```

---

## Known Limitations & Missing Real Assets (Ready for Drop-In Replacement)

All missing real artifacts are handled honestly with clearly labeled simulated/illustrative fallbacks:
1. **Official Signed Résumé PDF**: Compiled client-side strictly from verified portfolio data via `src/utils/resumePdf.ts`. Replace or link a hosted signed PDF when available.
2. **Real Hardware Bench Photos**: The Hardware Workbench clearly labels displayed artwork as conceptual system architecture until authentic bench photos are added to `public/assets/workbench/`.
3. **Real Altium Gerber / ODB++ Exports**: The 2-layer PCB viewer renders an illustrative Smart Fruit Bowl reference layout until real board exports are provided.
4. **Recorded LiDAR `.pcd` / ROS Bag & VL53L9 ToF Captures**: The LiDAR and ToF instruments run on clearly labeled synthetic datasets; the ToF dashboard already supports loading real `{ rows, cols, distancesMm }` JSON captures.
5. **AgriVision `.onnx` Model Weights**: Browser weights are not bundled to keep initial load lightweight and avoid fake bounding boxes; drop `agrivision_yolov8s.onnx` into `public/models/` to enable live WebAssembly inference.
6. **Public Per-Project GitHub Repositories & ICACKE 2026 Paper Link / DOI**: Only the verified GitHub profile (`https://github.com/Shreyaswali123`) is linked; per-project links and DOI can be added to `src/data/portfolioData.ts` once published.
