import type { ProjectIllustrationKey } from '../data/portfolioData';

interface ProjectIllustrationProps {
  variant: ProjectIllustrationKey;
  className?: string;
}

export function ProjectIllustration({ variant, className = '' }: ProjectIllustrationProps) {
  switch (variant) {
    case 'motonav':
      return <MotoNavIllustration className={className} />;
    case 'smart-fruit-bowl':
      return <SmartFruitBowlIllustration className={className} />;
    case 'lidar-imu':
      return <LidarImuIllustration className={className} />;
    case 'radar-gym':
      return <RadarGymIllustration className={className} />;
    case 'agrivision':
      return <AgriVisionIllustration className={className} />;
  }
}

function MotoNavIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 300"
      className={`w-full h-full ${className}`}
      role="img"
      aria-label="MotoNav architecture diagram illustrating smartphone BLE GATT segmented route transfer to ESP32-S3 and standalone GNSS handlebar navigation display"
    >
      <defs>
        <pattern id="motonav-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
        </pattern>
        <linearGradient id="motonav-glow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#00D1FF" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#627BFF" stopOpacity="0.06" />
        </linearGradient>
      </defs>

      <rect width="640" height="300" fill="#0D131B" />
      <rect width="640" height="300" fill="url(#motonav-grid)" />

      {/* Left: Smartphone BLE Route Source */}
      <g transform="translate(28, 56)">
        <rect x="0" y="0" width="112" height="184" rx="14" fill="#131B25" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
        <rect x="9" y="18" width="94" height="146" rx="6" fill="#0B1017" stroke="rgba(255,255,255,0.07)" />
        <rect x="42" y="8" width="28" height="3" rx="1.5" fill="rgba(255,255,255,0.18)" />

        <text x="18" y="38" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="8.5">ANDROID APP</text>
        <text x="18" y="53" fill="#F3F6FA" fontFamily="Sora, sans-serif" fontSize="10" fontWeight="600">Route Sync</text>

        {/* Mini route preview inside phone */}
        <path d="M 24 128 L 24 94 L 58 94 L 58 72 L 88 72" fill="none" stroke="#00D1FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="24" cy="128" r="3" fill="#627BFF" />
        <circle cx="58" cy="94" r="2.5" fill="#00D1FF" />
        <circle cx="58" cy="72" r="2.5" fill="#00D1FF" />
        <circle cx="88" cy="72" r="3.5" fill="#00D1FF" />

        <rect x="18" y="140" width="76" height="16" rx="3" fill="rgba(0,209,255,0.12)" stroke="rgba(0,209,255,0.35)" strokeWidth="0.8" />
        <text x="56" y="151" textAnchor="middle" fill="#00D1FF" fontFamily="JetBrains Mono, monospace" fontSize="8">62B BLE TX</text>
      </g>

      {/* BLE/GATT Segmented Transfer Bus */}
      <g>
        <path d="M 140 124 H 236" stroke="rgba(0,209,255,0.28)" strokeWidth="1.5" />
        <path d="M 140 124 H 236" stroke="#00D1FF" strokeWidth="1.8" className="animate-signal-flow" />
        <path d="M 236 168 H 140" stroke="rgba(98,123,255,0.3)" strokeWidth="1.4" strokeDasharray="4 5" />

        {/* Packet frame callout */}
        <rect x="150" y="96" width="76" height="20" rx="3" fill="#151E28" stroke="rgba(0,209,255,0.35)" strokeWidth="0.9" />
        <text x="188" y="109" textAnchor="middle" fill="#F3F6FA" fontFamily="JetBrains Mono, monospace" fontSize="8">NimBLE GATT</text>

        <rect x="154" y="176" width="68" height="18" rx="3" fill="#151E28" stroke="rgba(98,123,255,0.4)" strokeWidth="0.9" />
        <text x="188" y="188" textAnchor="middle" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="7.8">CRC + ACK</text>
      </g>

      {/* Center: ESP32-S3 Embedded Controller + GNSS Receiver */}
      <g transform="translate(236, 48)">
        <rect x="0" y="0" width="154" height="204" rx="10" fill="#151E28" stroke="rgba(0,209,255,0.32)" strokeWidth="1.2" />
        <text x="14" y="22" fill="#00D1FF" fontFamily="JetBrains Mono, monospace" fontSize="8.5">ESP32-S3 / ESP-IDF</text>
        <line x1="14" y1="30" x2="140" y2="30" stroke="rgba(255,255,255,0.08)" />

        {/* MCU Die */}
        <rect x="22" y="42" width="110" height="58" rx="5" fill="#0D131B" stroke="rgba(255,255,255,0.14)" />
        <text x="77" y="64" textAnchor="middle" fill="#F3F6FA" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="600">ESP32-S3</text>
        <text x="77" y="80" textAnchor="middle" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="7.8">Route Parser + Store</text>

        {/* Segmented Payload Visualizer */}
        <text x="14" y="118" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="7.8">VERIFIED PACKET (62 BYTES)</text>
        <g transform="translate(14, 125)">
          <rect x="0" y="0" width="28" height="18" rx="2" fill="rgba(0,209,255,0.16)" stroke="rgba(0,209,255,0.45)" strokeWidth="0.8" />
          <text x="14" y="12" textAnchor="middle" fill="#00D1FF" fontFamily="JetBrains Mono, monospace" fontSize="7.2">HDR</text>

          <rect x="32" y="0" width="42" height="18" rx="2" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.16)" strokeWidth="0.8" />
          <text x="53" y="12" textAnchor="middle" fill="#F3F6FA" fontFamily="JetBrains Mono, monospace" fontSize="7.2">4 GPS</text>

          <rect x="78" y="0" width="48" height="18" rx="2" fill="rgba(98,123,255,0.16)" stroke="rgba(98,123,255,0.45)" strokeWidth="0.8" />
          <text x="102" y="12" textAnchor="middle" fill="#F3F6FA" fontFamily="JetBrains Mono, monospace" fontSize="7.2">3 TURNS</text>
        </g>

        {/* GNSS Module */}
        <rect x="14" y="156" width="126" height="34" rx="5" fill="#0D131B" stroke="rgba(255,255,255,0.1)" />
        <text x="24" y="171" fill="#F3F6FA" fontFamily="JetBrains Mono, monospace" fontSize="8.5">GNSS RECEIVER</text>
        <text x="24" y="183" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="7.5">Local Nav After BLE Drop</text>
      </g>

      {/* Satellite Arc into GNSS */}
      <g transform="translate(312, 16)">
        <path d="M -26 20 A 30 30 0 0 1 26 20" fill="none" stroke="rgba(0,209,255,0.35)" strokeWidth="1" strokeDasharray="3 3" />
        <path d="M -16 26 A 18 18 0 0 1 16 26" fill="none" stroke="rgba(0,209,255,0.55)" strokeWidth="1" />
        <rect x="-5" y="0" width="10" height="6" rx="1" fill="#00D1FF" />
        <line x1="-13" y1="3" x2="-6" y2="3" stroke="#9BA8B7" strokeWidth="1.5" />
        <line x1="6" y1="3" x2="13" y2="3" stroke="#9BA8B7" strokeWidth="1.5" />
      </g>

      {/* SPI Display Bus */}
      <path d="M 390 148 H 442" stroke="rgba(0,209,255,0.28)" strokeWidth="1.5" />
      <path d="M 390 148 H 442" stroke="#00D1FF" strokeWidth="1.8" className="animate-signal-flow" />

      {/* Right: Motorcycle Handlebar Navigation Display */}
      <g transform="translate(442, 62)">
        <rect x="0" y="0" width="170" height="172" rx="14" fill="#131B25" stroke="rgba(255,255,255,0.18)" strokeWidth="1.4" />
        <rect x="12" y="12" width="146" height="148" rx="8" fill="url(#motonav-glow)" stroke="rgba(0,209,255,0.35)" strokeWidth="1" />

        {/* Display Top Bar */}
        <text x="22" y="30" fill="#00D1FF" fontFamily="JetBrains Mono, monospace" fontSize="8">GNSS LOCK</text>
        <text x="148" y="30" textAnchor="end" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="8">STANDALONE</text>
        <line x1="22" y1="38" x2="148" y2="38" stroke="rgba(255,255,255,0.1)" />

        {/* Turn Maneuver Icon */}
        <path
          d="M 54 114 V 74 Q 54 60 68 60 H 104"
          fill="none"
          stroke="#F3F6FA"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 94 49 L 108 60 L 94 71"
          fill="none"
          stroke="#00D1FF"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Maneuver Readout */}
        <text x="22" y="136" fill="#F3F6FA" fontFamily="Sora, sans-serif" fontSize="12" fontWeight="600">Turn Right</text>
        <text x="22" y="150" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="8">Maneuver 2 of 3 · Local Mode</text>
      </g>
    </svg>
  );
}

function SmartFruitBowlIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 460 220"
      className={`w-full h-full ${className}`}
      role="img"
      aria-label="Smart Fruit Bowl 2-layer PCB schematic connecting BME680 environmental sensor over I2C to ESP32-S3 and Wi-Fi cloud telemetry"
    >
      <defs>
        <pattern id="pcb-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="460" height="220" fill="#0D131B" />
      <rect width="460" height="220" fill="url(#pcb-grid)" />

      {/* 2-Layer PCB Frame */}
      <rect x="20" y="22" width="420" height="176" rx="8" fill="#121A24" stroke="rgba(0,209,255,0.28)" strokeWidth="1.2" />
      {/* Corner Mounting Holes */}
      <circle cx="32" cy="34" r="4" fill="#0B0F14" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2" />
      <circle cx="428" cy="34" r="4" fill="#0B0F14" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2" />
      <circle cx="32" cy="186" r="4" fill="#0B0F14" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2" />
      <circle cx="428" cy="186" r="4" fill="#0B0F14" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2" />

      <text x="46" y="40" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="8">2-LAYER PCB · ALTIUM DESIGNER · DRC PASSED</text>

      {/* BME680 Environmental Sensor */}
      <g transform="translate(42, 72)">
        <rect x="0" y="0" width="102" height="82" rx="6" fill="#0D131B" stroke="rgba(0,209,255,0.45)" strokeWidth="1" />
        <rect x="34" y="14" width="34" height="24" rx="2" fill="#1C2836" stroke="#00D1FF" strokeWidth="1" />
        <circle cx="51" cy="26" r="3" fill="#00D1FF" />
        <text x="51" y="54" textAnchor="middle" fill="#F3F6FA" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="600">BME680</text>
        <text x="51" y="69" textAnchor="middle" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="7.4">TEMP · RH · VOC</text>
      </g>

      {/* I2C Traces (SDA / SCL) */}
      <path d="M 144 98 H 188" stroke="rgba(0,209,255,0.35)" strokeWidth="1.4" />
      <path d="M 144 98 H 188" stroke="#00D1FF" strokeWidth="1.6" className="animate-signal-flow" />
      <path d="M 144 126 H 188" stroke="rgba(98,123,255,0.45)" strokeWidth="1.4" />
      <text x="166" y="92" textAnchor="middle" fill="#00D1FF" fontFamily="JetBrains Mono, monospace" fontSize="7.5">SDA</text>
      <text x="166" y="140" textAnchor="middle" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="7.5">SCL</text>

      {/* ESP32-S3 Core */}
      <g transform="translate(188, 64)">
        <rect x="0" y="0" width="114" height="98" rx="6" fill="#151E28" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
        <rect x="28" y="18" width="58" height="44" rx="3" fill="#0B0F14" stroke="#00D1FF" strokeWidth="1.1" />
        <text x="57" y="43" textAnchor="middle" fill="#F3F6FA" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="600">ESP32-S3</text>
        <text x="57" y="77" textAnchor="middle" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="7.3">Register-Level I2C</text>
        <text x="57" y="89" textAnchor="middle" fill="#00D1FF" fontFamily="JetBrains Mono, monospace" fontSize="7.3">Power-Aware C</text>
      </g>

      {/* Wi-Fi Telemetry Trace */}
      <path d="M 302 113 H 340" stroke="rgba(0,209,255,0.35)" strokeWidth="1.4" />
      <path d="M 302 113 H 340" stroke="#00D1FF" strokeWidth="1.6" className="animate-signal-flow" />

      {/* Wi-Fi Cloud Node */}
      <g transform="translate(340, 74)">
        <rect x="0" y="0" width="80" height="78" rx="6" fill="#0D131B" stroke="rgba(98,123,255,0.45)" strokeWidth="1" />
        <path d="M 24 30 A 20 20 0 0 1 56 30" fill="none" stroke="#00D1FF" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M 30 37 A 12 12 0 0 1 50 37" fill="none" stroke="#627BFF" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="40" cy="44" r="2.5" fill="#F3F6FA" />
        <text x="40" y="61" textAnchor="middle" fill="#F3F6FA" fontFamily="JetBrains Mono, monospace" fontSize="8">WI-FI</text>
        <text x="40" y="71" textAnchor="middle" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="7">Telemetry</text>
      </g>
    </svg>
  );
}

function LidarImuIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 460 220"
      className={`w-full h-full ${className}`}
      role="img"
      aria-label="GPS-free LiDAR and IMU vehicle localization diagram showing Velodyne VLP-16 point cloud, Xsens MTi IMU fusion, and FAST-LIO2 trajectory"
    >
      <rect width="460" height="220" fill="#0D131B" />

      {/* Radial LiDAR Range Rings */}
      <g transform="translate(150, 126)" opacity="0.45">
        <circle cx="0" cy="0" r="32" fill="none" stroke="rgba(0,209,255,0.28)" strokeWidth="0.8" />
        <circle cx="0" cy="0" r="64" fill="none" stroke="rgba(0,209,255,0.2)" strokeWidth="0.8" strokeDasharray="4 4" />
        <circle cx="0" cy="0" r="96" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="0.8" />
        <line x1="-100" y1="0" x2="100" y2="0" stroke="rgba(255,255,255,0.08)" strokeWidth="0.8" />
        <line x1="0" y1="-100" x2="0" y2="85" stroke="rgba(255,255,255,0.08)" strokeWidth="0.8" />
      </g>

      {/* Estimated Trajectory Path */}
      <path
        d="M 42 178 C 84 162, 114 148, 150 126 C 186 104, 218 88, 274 74"
        fill="none"
        stroke="rgba(0,209,255,0.35)"
        strokeWidth="3"
      />
      <path
        d="M 42 178 C 84 162, 114 148, 150 126 C 186 104, 218 88, 274 74"
        fill="none"
        stroke="#00D1FF"
        strokeWidth="2"
        className="animate-signal-flow"
      />

      {/* LiDAR Point Cloud Boundary Scatter */}
      <g fill="#00D1FF" opacity="0.85">
        <circle cx="72" cy="78" r="1.8" />
        <circle cx="84" cy="72" r="2" />
        <circle cx="96" cy="68" r="1.6" />
        <circle cx="110" cy="64" r="2" />
        <circle cx="126" cy="60" r="1.8" />
        <circle cx="144" cy="56" r="1.6" />
        <circle cx="164" cy="50" r="2" />
        <circle cx="182" cy="46" r="1.8" />
        <circle cx="204" cy="42" r="1.6" />
        <circle cx="222" cy="40" r="2" />
      </g>
      <g fill="#627BFF" opacity="0.8">
        <circle cx="104" cy="186" r="1.8" />
        <circle cx="122" cy="180" r="2" />
        <circle cx="142" cy="174" r="1.6" />
        <circle cx="166" cy="166" r="2" />
        <circle cx="190" cy="154" r="1.8" />
        <circle cx="212" cy="144" r="1.8" />
        <circle cx="236" cy="134" r="2" />
        <circle cx="256" cy="126" r="1.6" />
      </g>

      {/* Vehicle Chassis with IMU axes */}
      <g transform="translate(150, 126) rotate(-28)">
        <rect x="-18" y="-10" width="36" height="20" rx="4" fill="#151E28" stroke="#F3F6FA" strokeWidth="1.4" />
        <circle cx="0" cy="0" r="4" fill="#00D1FF" />
        <line x1="0" y1="0" x2="26" y2="0" stroke="#00D1FF" strokeWidth="1.4" />
        <line x1="0" y1="0" x2="0" y2="-20" stroke="#627BFF" strokeWidth="1.4" />
      </g>

      {/* Right Pipeline Stack */}
      <g transform="translate(292, 24)">
        <rect x="0" y="0" width="146" height="44" rx="6" fill="#151E28" stroke="rgba(255,255,255,0.12)" />
        <text x="12" y="19" fill="#00D1FF" fontFamily="JetBrains Mono, monospace" fontSize="8">SENSORS</text>
        <text x="12" y="34" fill="#F3F6FA" fontFamily="JetBrains Mono, monospace" fontSize="8.2">VLP-16 + Xsens MTi</text>

        <line x1="73" y1="44" x2="73" y2="62" stroke="rgba(0,209,255,0.45)" strokeWidth="1.2" />

        <rect x="0" y="62" width="146" height="48" rx="6" fill="#151E28" stroke="rgba(0,209,255,0.35)" />
        <text x="12" y="81" fill="#00D1FF" fontFamily="JetBrains Mono, monospace" fontSize="8">FUSION ENGINE</text>
        <text x="12" y="97" fill="#F3F6FA" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="600">FAST-LIO2</text>

        <line x1="73" y1="110" x2="73" y2="128" stroke="rgba(98,123,255,0.5)" strokeWidth="1.2" />

        <rect x="0" y="128" width="146" height="44" rx="6" fill="#151E28" stroke="rgba(255,255,255,0.12)" />
        <text x="12" y="147" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="8">MIDDLEWARE</text>
        <text x="12" y="162" fill="#F3F6FA" fontFamily="JetBrains Mono, monospace" fontSize="8.2">ROS 1 · ROS 2 · Docker</text>
      </g>

      <text x="20" y="204" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="8">GPS-DENIED TRAJECTORY ESTIMATION</text>
    </svg>
  );
}

function RadarGymIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 460 220"
      className={`w-full h-full ${className}`}
      role="img"
      aria-label="Radar-Based Smart Gym Station mmWave IWR6843AOP sensing cone, human silhouette with passive dumbbell reflectors, and Range-Doppler DSP pipeline"
    >
      <defs>
        <linearGradient id="radar-cone" x1="0" y1="0.5" x2="1" y2="0.5">
          <stop offset="0%" stopColor="#00D1FF" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#00D1FF" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      <rect width="460" height="220" fill="#0D131B" />

      {/* Radar Module */}
      <g transform="translate(22, 84)">
        <rect x="0" y="0" width="28" height="52" rx="4" fill="#151E28" stroke="#00D1FF" strokeWidth="1.2" />
        <rect x="6" y="10" width="16" height="12" rx="1.5" fill="rgba(0,209,255,0.22)" />
        <rect x="6" y="28" width="16" height="14" rx="1.5" fill="rgba(98,123,255,0.22)" />
      </g>
      <text x="20" y="154" fill="#00D1FF" fontFamily="JetBrains Mono, monospace" fontSize="7.6">IWR6843AOP</text>

      {/* Sensing Zone Cones */}
      <path d="M 50 110 L 236 32 A 196 196 0 0 1 236 188 Z" fill="url(#radar-cone)" />
      <path d="M 105 84 A 62 62 0 0 1 105 136" fill="none" stroke="rgba(0,209,255,0.35)" strokeWidth="1" />
      <path d="M 152 62 A 112 112 0 0 1 152 158" fill="none" stroke="rgba(0,209,255,0.25)" strokeWidth="1" strokeDasharray="4 4" />
      <path d="M 200 42 A 162 162 0 0 1 200 178" fill="none" stroke="rgba(0,209,255,0.2)" strokeWidth="1" />

      {/* Animated Radar Sweep Line */}
      <line x1="48" y1="110" x2="226" y2="110" stroke="#00D1FF" strokeWidth="1.4" className="animate-radar-sweep" />

      {/* Stylized Human Silhouette + Passive Dumbbell Reflectors */}
      <g transform="translate(182, 66)">
        <circle cx="24" cy="12" r="9" fill="none" stroke="#F3F6FA" strokeWidth="1.6" />
        <path d="M 24 22 V 64 M 24 64 L 12 104 M 24 64 L 36 104" stroke="#F3F6FA" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M 24 30 L 6 48 L 12 34 M 24 30 L 42 48 L 36 34" fill="none" stroke="#F3F6FA" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

        {/* Passive Reflector Nodes */}
        <circle cx="12" cy="34" r="5" fill="rgba(0,209,255,0.25)" stroke="#00D1FF" strokeWidth="1.4" />
        <circle cx="36" cy="34" r="5" fill="rgba(0,209,255,0.25)" stroke="#00D1FF" strokeWidth="1.4" />
      </g>

      {/* Right DSP Pipeline & Micro-Doppler Panel */}
      <g transform="translate(264, 24)">
        <rect x="0" y="0" width="174" height="172" rx="8" fill="#151E28" stroke="rgba(255,255,255,0.1)" />
        <text x="14" y="22" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="8">RADAR DSP PIPELINE</text>

        {/* Micro-Doppler Waveform */}
        <rect x="14" y="32" width="146" height="54" rx="4" fill="#0B0F14" stroke="rgba(255,255,255,0.08)" />
        <path
          d="M 20 62 Q 36 40 52 60 T 84 60 T 116 58 T 152 60"
          fill="none"
          stroke="#00D1FF"
          strokeWidth="1.8"
        />
        <path
          d="M 20 68 Q 40 76 62 56 T 106 66 T 152 64"
          fill="none"
          stroke="#627BFF"
          strokeWidth="1.2"
          opacity="0.75"
        />

        {/* Processing Stages */}
        <g fontFamily="JetBrains Mono, monospace" fontSize="7.8">
          <rect x="14" y="96" width="68" height="24" rx="3" fill="#0D131B" stroke="rgba(0,209,255,0.3)" />
          <text x="48" y="111" textAnchor="middle" fill="#F3F6FA">Range FFT</text>

          <rect x="92" y="96" width="68" height="24" rx="3" fill="#0D131B" stroke="rgba(0,209,255,0.3)" />
          <text x="126" y="111" textAnchor="middle" fill="#F3F6FA">Doppler FFT</text>

          <rect x="14" y="130" width="68" height="24" rx="3" fill="#0D131B" stroke="rgba(98,123,255,0.35)" />
          <text x="48" y="145" textAnchor="middle" fill="#F3F6FA">CFAR + AoA</text>

          <rect x="92" y="130" width="68" height="24" rx="3" fill="#0D131B" stroke="rgba(98,123,255,0.35)" />
          <text x="126" y="145" textAnchor="middle" fill="#F3F6FA">Point Cloud</text>
        </g>
      </g>
    </svg>
  );
}

function AgriVisionIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 460 220"
      className={`w-full h-full ${className}`}
      role="img"
      aria-label="AgriVision YOLOv8s and ONNX weed detection visual with bounding boxes and verified model metrics"
    >
      <rect width="460" height="220" fill="#0D131B" />

      {/* Field Vision Frame */}
      <g transform="translate(20, 20)">
        <rect x="0" y="0" width="268" height="180" rx="8" fill="#10191C" stroke="rgba(255,255,255,0.12)" />

        {/* Crop Row Furrows */}
        <path d="M 18 170 L 66 20 M 84 170 L 122 20 M 154 170 L 182 20 M 220 170 L 242 20" stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" />

        {/* Stylized Leaf Clusters */}
        <g fill="rgba(98,123,255,0.22)" stroke="rgba(155,168,183,0.35)" strokeWidth="1">
          <ellipse cx="64" cy="112" rx="18" ry="11" transform="rotate(-18 64 112)" />
          <ellipse cx="144" cy="64" rx="20" ry="12" transform="rotate(14 144 64)" />
          <ellipse cx="206" cy="126" rx="22" ry="13" transform="rotate(-12 206 126)" />
        </g>

        {/* Detection Bounding Box 1 */}
        <g>
          <rect x="36" y="88" width="58" height="48" fill="rgba(0,209,255,0.08)" stroke="#00D1FF" strokeWidth="1.4" />
          <rect x="36" y="74" width="66" height="14" fill="#00D1FF" />
          <text x="40" y="84" fill="#0B0F14" fontFamily="JetBrains Mono, monospace" fontSize="7.5" fontWeight="700">WEED #04 0.96</text>
        </g>

        {/* Detection Bounding Box 2 */}
        <g>
          <rect x="116" y="42" width="56" height="44" fill="rgba(0,209,255,0.08)" stroke="#00D1FF" strokeWidth="1.4" />
          <rect x="116" y="28" width="66" height="14" fill="#00D1FF" />
          <text x="120" y="38" fill="#0B0F14" fontFamily="JetBrains Mono, monospace" fontSize="7.5" fontWeight="700">WEED #17 0.94</text>
        </g>

        {/* Detection Bounding Box 3 */}
        <g>
          <rect x="176" y="104" width="62" height="44" fill="rgba(98,123,255,0.1)" stroke="#627BFF" strokeWidth="1.3" strokeDasharray="3 2" />
          <rect x="176" y="90" width="68" height="14" fill="#151E28" stroke="#627BFF" strokeWidth="0.8" />
          <text x="180" y="100" fill="#F3F6FA" fontFamily="JetBrains Mono, monospace" fontSize="7.2">WEED #22 0.91</text>
        </g>

        <text x="12" y="168" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="7.6">YOLOv8s · 25 SPECIES</text>
      </g>

      {/* Right Verified Inference Panel */}
      <g transform="translate(302, 20)">
        <rect x="0" y="0" width="138" height="180" rx="8" fill="#151E28" stroke="rgba(255,255,255,0.1)" />
        <text x="12" y="22" fill="#00D1FF" fontFamily="JetBrains Mono, monospace" fontSize="8">ONNX CPU PIPE</text>
        <line x1="12" y1="30" x2="126" y2="30" stroke="rgba(255,255,255,0.08)" />

        <text x="12" y="50" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="7.5">mAP@0.5</text>
        <text x="12" y="67" fill="#F3F6FA" fontFamily="Sora, sans-serif" fontSize="16" fontWeight="600">98.7%</text>

        <text x="12" y="92" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="7.5">Precision</text>
        <text x="12" y="109" fill="#F3F6FA" fontFamily="Sora, sans-serif" fontSize="14" fontWeight="600">97.2%</text>

        <line x1="12" y1="122" x2="126" y2="122" stroke="rgba(255,255,255,0.08)" />

        <text x="12" y="140" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="7.4">Dataset: 4,436</text>
        <text x="12" y="156" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="7.4">CPU: ~450 ms</text>
        <text x="12" y="170" fill="#00D1FF" fontFamily="JetBrains Mono, monospace" fontSize="7.4">ONNX Exported</text>
      </g>
    </svg>
  );
}

export function OctResearchIllustration({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 280"
      className={`w-full h-full ${className}`}
      role="img"
      aria-label="OCT retinal scan cross-section paired with DenseNet121 multi-task CNN branching into disease classification, severity grading, and prognostic risk assessment"
    >
      <defs>
        <linearGradient id="oct-band" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#00D1FF" stopOpacity="0.3" />
          <stop offset="50%" stopColor="#F3F6FA" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#627BFF" stopOpacity="0.06" />
        </linearGradient>
      </defs>

      <rect width="640" height="280" fill="#0D131B" />

      {/* Left: OCT Retinal Scan Representation */}
      <g transform="translate(24, 28)">
        <rect x="0" y="0" width="216" height="224" rx="8" fill="#090D12" stroke="rgba(255,255,255,0.12)" />
        <text x="14" y="22" fill="#00D1FF" fontFamily="JetBrains Mono, monospace" fontSize="8.5">OCT RETINAL SCAN</text>
        <text x="14" y="35" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="7.5">83,484 SCANS · PATIENT-AWARE</text>

        {/* Retinal Tissue Cross-Section Layers */}
        <path
          d="M 12 108 C 56 106, 84 94, 108 118 C 132 94, 160 106, 204 108 L 204 176 L 12 176 Z"
          fill="url(#oct-band)"
        />
        <path
          d="M 12 108 C 56 106, 84 94, 108 118 C 132 94, 160 106, 204 108"
          fill="none"
          stroke="#F3F6FA"
          strokeWidth="1.6"
        />
        <path
          d="M 12 126 C 58 124, 86 118, 108 134 C 130 118, 158 124, 204 126"
          fill="none"
          stroke="#00D1FF"
          strokeWidth="1.4"
          opacity="0.8"
        />
        <path
          d="M 12 146 C 54 148, 86 138, 108 148 C 130 138, 164 148, 204 146"
          fill="none"
          stroke="#627BFF"
          strokeWidth="1.5"
        />
        <path
          d="M 12 164 H 204"
          fill="none"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />

        {/* Subtle ROI focus reticle */}
        <rect x="78" y="88" width="60" height="68" rx="3" fill="none" stroke="rgba(0,209,255,0.55)" strokeWidth="1" strokeDasharray="4 3" />
        <text x="14" y="206" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="7.5">FOVEAL LAYER FEATURE EXTRACTION</text>
      </g>

      {/* Connector from OCT to DenseNet121 */}
      <path d="M 240 140 H 274" stroke="rgba(0,209,255,0.35)" strokeWidth="1.5" />
      <path d="M 240 140 H 274" stroke="#00D1FF" strokeWidth="1.8" className="animate-signal-flow" />

      {/* Center: DenseNet121 Shared Backbone */}
      <g transform="translate(274, 48)">
        <rect x="0" y="0" width="132" height="184" rx="8" fill="#151E28" stroke="rgba(0,209,255,0.35)" strokeWidth="1.2" />
        <text x="66" y="24" textAnchor="middle" fill="#F3F6FA" fontFamily="Sora, sans-serif" fontSize="11" fontWeight="600">DenseNet121</text>
        <text x="66" y="38" textAnchor="middle" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="7.5">SHARED BACKBONE</text>

        {/* Dense blocks */}
        <rect x="18" y="52" width="96" height="22" rx="3" fill="#0D131B" stroke="rgba(0,209,255,0.35)" />
        <text x="66" y="66" textAnchor="middle" fill="#00D1FF" fontFamily="JetBrains Mono, monospace" fontSize="7.8">Dense Block 1–2</text>

        <rect x="18" y="84" width="96" height="22" rx="3" fill="#0D131B" stroke="rgba(0,209,255,0.45)" />
        <text x="66" y="98" textAnchor="middle" fill="#00D1FF" fontFamily="JetBrains Mono, monospace" fontSize="7.8">Dense Block 3–4</text>

        <rect x="18" y="116" width="96" height="22" rx="3" fill="#0D131B" stroke="rgba(98,123,255,0.45)" />
        <text x="66" y="130" textAnchor="middle" fill="#F3F6FA" fontFamily="JetBrains Mono, monospace" fontSize="7.8">Global Avg Pool</text>

        <text x="66" y="166" textAnchor="middle" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="7.5">PyTorch Multi-Task</text>
      </g>

      {/* Branching Multi-Task Connections */}
      <path d="M 406 140 C 426 140, 426 66, 452 66" fill="none" stroke="#00D1FF" strokeWidth="1.5" />
      <path d="M 406 140 H 452" fill="none" stroke="#00D1FF" strokeWidth="1.5" />
      <path d="M 406 140 C 426 140, 426 214, 452 214" fill="none" stroke="#627BFF" strokeWidth="1.5" />

      {/* Right: Three Multi-Task Output Heads */}
      <g transform="translate(452, 36)">
        <rect x="0" y="0" width="164" height="58" rx="6" fill="#151E28" stroke="rgba(0,209,255,0.4)" />
        <text x="12" y="21" fill="#00D1FF" fontFamily="JetBrains Mono, monospace" fontSize="7.8">HEAD 01 · CLASSIFICATION</text>
        <text x="12" y="38" fill="#F3F6FA" fontFamily="Sora, sans-serif" fontSize="10.5" fontWeight="600">Retinal Disease</text>
        <text x="12" y="51" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="7.5">97.53% Acc · 0.9911 AUC</text>

        <rect x="0" y="75" width="164" height="58" rx="6" fill="#151E28" stroke="rgba(255,255,255,0.14)" />
        <text x="12" y="96" fill="#00D1FF" fontFamily="JetBrains Mono, monospace" fontSize="7.8">HEAD 02 · GRADING</text>
        <text x="12" y="113" fill="#F3F6FA" fontFamily="Sora, sans-serif" fontSize="10.5" fontWeight="600">Severity Grading</text>
        <text x="12" y="126" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="7.5">Multi-level clinical staging</text>

        <rect x="0" y="150" width="164" height="58" rx="6" fill="#151E28" stroke="rgba(98,123,255,0.4)" />
        <text x="12" y="171" fill="#627BFF" fontFamily="JetBrains Mono, monospace" fontSize="7.8">HEAD 03 · PROGNOSIS</text>
        <text x="12" y="188" fill="#F3F6FA" fontFamily="Sora, sans-serif" fontSize="10.5" fontWeight="600">Prognostic Risk</text>
        <text x="12" y="201" fill="#9BA8B7" fontFamily="JetBrains Mono, monospace" fontSize="7.5">Risk progression assessment</text>
      </g>
    </svg>
  );
}
