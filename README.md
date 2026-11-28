# Engineering Lab — Shreyas P Wali

Interactive embedded systems, firmware, robotics, and edge AI portfolio and engineering laboratory built for **Shreyas P Wali** (B.E. Electronics & Communication Engineering undergraduate, KLE Technological University, Hubballi, Karnataka, India).

- **Production URL**: `https://shreyaswali123.github.io/MY-PORTFOLIO/`
- **Repository**: `https://github.com/Shreyaswali123/MY-PORTFOLIO`

---

## Core Capabilities

- **Interactive 3D Embedded Hardware Assembly (Three.js)**: Real-time PBR conceptual embedded PCB system featuring ESP32-S3 MCU, 2-layer substrate, power conditioning, QSPI flash, BME680/mmWave sensors, RF antenna, OLED HMI, Edge AI heatsink, and LiDAR/IMU header with orbit/zoom/reset controls, Assembled vs. Exploded view, subsystem isolation, animated copper trace signal pulses, and automatic 2D Blueprint Schematic fallback.
- **Scroll-Driven 5-Stage Hardware Bring-Up Story**: Non-hijacking vertical storytelling from 2-layer PCB foundation through component assembly, ESP-IDF firmware initialization, bus signals, and integrated robotics/edge AI.
- **Flagship MotoNav Interactive Showcase & Editorial Case Studies**: Live BLE-to-GNSS route handoff preview inside the flagship card, asymmetric bento project layout with directional spotlight cards, and static-hosting-compatible shareable routes (`#/projects/<id>` + `?project=<id>` compatibility).
- **16-Instrument Interactive Engineering Lab** (categorized, lazy-loaded per instrument, WAI-ARIA Arrow/Home/End tablist navigation):
  - **Signals & Protocols**: PWM Oscilloscope, **Hardware-Accurate SPI Modes 0–3 (CPOL/CPHA timing)**, UART Frame Analyzer, I2C (BME680) Bus Visualizer, BLE/GATT Application Layer.
  - **Firmware & Reliability**: **Signature Fault-Injection & Recovery Laboratory** (8 embedded faults: I2C NACK, SPI failure, BLE disconnect, CRC corruption, WDT deadlock, brownout, sensor OOR, actuator fault), **RTOS Task Scheduler** (Priority, Round-Robin, Priority Inversion vs. Priority Inheritance), **7-State Firmware FSM Simulator**, **Microcontroller Memory Map & Stack/Heap Explorer**, and **"Debug This System"** troubleshooting bench.
  - **Hardware & Control**: MotoNav 62B BLE/GNSS Simulator, **Closed-Loop PID Controller Simulator**, Illustrative 2-Layer PCB & 6-Step BLDC Motor Lab.
  - **Sensing & Intelligence**: Enhanced **3D LiDAR–IMU Point-Cloud Viewer** (point size, grid/axes/trajectory toggles, speed, offscreen pause), **16×16 Time-of-Flight (ToF) Depth Matrix Dashboard** (with ROI stats & JSON capture loader), and **Honest AgriVision Edge AI Bench** (verified metrics + ONNX Runtime Web drop-in architecture).
- **Dual Visual Themes & Viewing Modes**: Default **Dark Engineering Lab** + optional **Light Engineering Blueprint Theme** (`localStorage` persisted), alongside **Engineering Mode** vs. **Recruiter Mode**.
- **Instrument-Specific Command Palette (`Ctrl+K`) & Developer Terminal**: Jump directly to any instrument (`SPI`, `Fault Lab`, `RTOS`, `PID`, `ToF`, `Memory`, `FSM`, `Debug`, or `lab <instrument>` / `diag` in Terminal) — 100% client-side with zero backend secrets.
- **Optional Guided Lab Tour, Hardware Workbench Lightbox, Journal Note Reader & Client-Side Verified PDF Résumé**.

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Three.js (`three` + `@types/three`), Motion (`motion/react`), Lucide Icons
- **Package Manager / Lockfile**: Bun (`bun.lock`) + Node.js 24 compatible
- **Testing**: Built-in Node test runner (`node:test` via `tsx`) across `portfolioLogic.test.ts`, `engineeringSim.test.ts`, and `phase2Engines.test.ts`

---

## Local Development & Verification

```bash
# Install dependencies (frozen Bun lockfile)
bun install --frozen-lockfile

# Run development server (serves at http://localhost:3000/ with base "/")
bun run dev

# Run pure-logic unit tests
npx tsx --test src/utils/portfolioLogic.test.ts src/utils/engineeringSim.test.ts src/utils/phase2Engines.test.ts

# Type-check & lint
bun run lint

# Build for GitHub Pages production (uses base "/MY-PORTFOLIO/")
bun run build

# Preview production build locally
bun run preview
```

---

## GitHub Pages Deployment

This repository is pre-configured for automated static deployment to **GitHub Pages** at `https://shreyaswali123.github.io/MY-PORTFOLIO/`.

### 1. One-Time GitHub Repository Setup
1. Open **Settings → Pages** in `https://github.com/Shreyaswali123/MY-PORTFOLIO`.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Ensure your default branch is `main`.

### 2. Automated & Manual Deployment
- **Automatic**: Every push to `main` triggers `.github/workflows/deploy.yml`, which checks out the repository, sets up Node.js 24 and Bun, installs dependencies via `bun install --frozen-lockfile`, runs `bun run lint` and `bun run build` (with `VITE_BASE_PATH=/MY-PORTFOLIO/`), uploads `dist/` as a Pages artifact, and deploys via `actions/deploy-pages`.
- **Manual**: Trigger deployment anytime from **Actions → Deploy to GitHub Pages → Run workflow** (`workflow_dispatch`).

### 3. Static Hosting Architecture Notes
- **Base Path Handling**: `vite.config.ts` defaults to `base: '/MY-PORTFOLIO/'` for production builds (`command === 'build'`) and `base: '/'` for local / AI Studio development (`command === 'serve'`). All runtime asset paths resolve through `import.meta.env.BASE_URL`.
- **Deep-Link & Refresh Safety**: Project case study links use hash routing (`#/projects/<id>`) so browser refreshes and direct links work cleanly on static GitHub Pages. `public/404.html` also redirects legacy `/MY-PORTFOLIO/projects/<id>` URLs to `/MY-PORTFOLIO/#/projects/<id>`.
- **Zero Backend Secrets**: No API keys or server-side secrets are bundled. All Q&A search, interactive lab instruments, PDF résumé generation, and `mailto:` contact drafting operate entirely client-side.

---

## Known Limitations & Optional Drop-In Assets

All missing real artifacts are handled honestly with clearly labeled simulated/illustrative fallbacks:
1. **Official Signed Résumé PDF**: Compiled client-side strictly from verified portfolio data via `src/utils/resumePdf.ts`. Drop a signed `resume.pdf` into `public/resume.pdf` to have the download button serve it automatically from `/MY-PORTFOLIO/resume.pdf`.
2. **Real Hardware Bench Photos**: The Hardware Workbench clearly labels displayed artwork as conceptual system architecture until authentic bench photos are added to `public/assets/workbench/`.
3. **Real Altium Gerber / ODB++ Exports**: The 2-layer PCB viewer renders an illustrative Smart Fruit Bowl reference layout until real board exports are provided.
4. **Recorded LiDAR `.pcd` / ROS Bag & VL53L9 ToF Captures**: The LiDAR and ToF instruments run on clearly labeled synthetic datasets; the ToF dashboard supports loading real `{ width, height, depthsMm }` or `{ rows, cols, distancesMm }` JSON captures client-side.
5. **AgriVision `.onnx` Model Weights**: Browser weights are not bundled to keep initial load lightweight and avoid fake bounding boxes; drop `agrivision_yolov8s.onnx` into `public/models/` to enable live WebAssembly inference.
6. **Public Per-Project GitHub Repositories & ICACKE 2026 Paper Link / DOI**: Only the verified GitHub profile (`https://github.com/Shreyaswali123`) is linked; per-project links and DOI can be added to `src/data/portfolioData.ts` once published.
