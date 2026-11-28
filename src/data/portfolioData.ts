import { resolveAssetUrl } from '../utils/assetUrl';

export type NavSectionId =
  | 'home'
  | 'projects'
  | 'lab'
  | 'about'
  | 'skills'
  | 'research'
  | 'achievements'
  | 'journal'
  | 'contact';

export type ProjectCategoryId =
  | 'all'
  | 'embedded-iot'
  | 'robotics-radar'
  | 'edge-ai';

export type ViewingMode = 'engineering' | 'recruiter';

export interface NavItem {
  id: NavSectionId;
  label: string;
}

export interface HeroMetric {
  value: string;
  label: string;
  context: string;
}

export interface HeroSubsystemNode {
  id: string;
  label: string;
  domain: string;
  summary: string;
  protocols: string;
  associatedProjectId: string;
  associatedProjectName: string;
  xPercent: number;
  yPercent: number;
}

export interface SkillCategory {
  id: string;
  title: string;
  summary: string;
  skills: string[];
  relatedProjectIds: string[];
  relatedCertIds: string[];
}

export interface ProjectMetric {
  label: string;
  value: string;
}

export type ProjectIllustrationKey =
  | 'motonav'
  | 'smart-fruit-bowl'
  | 'lidar-imu'
  | 'radar-gym'
  | 'agrivision';

export interface ProjectCaseStudyDetails {
  problemStatement: string;
  hardwareArchitecture: string;
  firmwareSoftwareArchitecture: string;
  protocolsAndTools: string[];
  designTradeoffs: string[];
  testingMethodology: string;
  illustrativeSnippetTitle: string;
  illustrativeSnippetNote: string;
  illustrativeCode: string;
  futureImprovements: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  categoryGroup: Exclude<ProjectCategoryId, 'all'>;
  illustrationKey: ProjectIllustrationKey;
  featured?: boolean;
  status?: 'In Development';
  technologies: string[];
  overview: string;
  technicalSummary: string;
  contributionsTitle: string;
  contributions: string[];
  verifiedResults?: ProjectMetric[];
  targetCapabilities?: string[];
  caseStudy: ProjectCaseStudyDetails;
}

export interface ResearchItem {
  sectionTitle: string;
  paperTitle: string;
  projectTitle: string;
  awardLabel: string;
  venue: string;
  datasetSize: string;
  technologies: string[];
  overview: string;
  abstract: string;
  metrics: ProjectMetric[];
  contributions: string[];
}

export interface AchievementItem {
  id: string;
  year: string;
  title: string;
  organization: string;
  description: string;
  highlight: string;
}

export type CertFilterCategory = 'all' | 'embedded-hardware' | 'programming' | 'ai-edge';

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  domain: string;
  filterGroup: Exclude<CertFilterCategory, 'all'>;
}

export interface EducationItem {
  id: string;
  institution: string;
  program: string;
  period: string;
  scoreLabel: string;
  scoreValue: string;
  location: string;
}

export interface LeadershipItem {
  id: string;
  role: string;
  summary: string;
  collaborations?: string[];
}

export interface CurrentlyBuildingItem {
  id: string;
  title: string;
  category: string;
  status: 'In Development' | 'Ongoing Program';
  summary: string;
  technologies: string[];
  relatedProjectId?: string;
}

export interface EngineeringTimelineItem {
  id: string;
  date: string;
  category: 'Education' | 'Research' | 'Achievement';
  title: string;
  organization: string;
  detail: string;
}

export interface EngineeringNoteDraft {
  id: string;
  slug: string;
  title: string;
  category: string;
  statusLabel: 'Architecture Note (Draft)';
  readingTime: string;
  summary: string;
  relatedProjectId: string;
  keyPoints: string[];
}

export const personalInfo = {
  name: 'Shreyas P Wali',
  professionalTitle: 'Embedded Systems & Firmware Engineer | ECE Undergraduate',
  heroKicker: 'Engineering Lab · Shreyas P Wali',
  heroHeadline: 'Engineering Intelligence into Hardware.',
  heroSubheadline: 'Embedded Firmware. Robotics. Intelligent Edge Systems.',
  heroGreeting: "Hi, I'm Shreyas P Wali.",
  heroDescription:
    'An Electronics and Communication Engineering undergraduate at KLE Technological University specializing in embedded firmware, PCB hardware, robotics sensor fusion, wireless protocols, and edge AI.',
  introParagraphs: [
    'I am an Electronics and Communication Engineering undergraduate at KLE Technological University (2023–2027) focused on embedded software, firmware development, and hardware–software integration. I enjoy building systems that connect electronics, sensors, firmware, communication protocols, and intelligent processing.',
    'My work spans ESP32-S3 embedded firmware using ESP-IDF, wireless communication protocols including BLE/GATT, I2C, SPI, and UART, multi-sensor robotics with GNSS, LiDAR, IMU, and mmWave radar, Linux and ROS 1/2 containerized workflows, and efficient computer vision and TinyML deployment at the edge.',
  ],
  status: 'B.E. Electronics & Communication Engineering undergraduate, 2023–2027',
  institution: 'KLE Technological University',
  location: 'Hubballi, Karnataka, India',
  email: 'walishreyas55@gmail.com',
  phoneDisplay: '+91-8884881995',
  phoneHref: 'tel:+918884881995',
  linkedin: 'https://linkedin.com/in/shreyas-p-wali',
  github: 'https://github.com/Shreyaswali123',
  heroImageSrc: resolveAssetUrl('assets/aistudio/image_a9262892.png'),
  heroImageAlt:
    'Isometric embedded engineering architecture diagram connecting a central microcontroller PCB to a vision sensor, navigation display, wireless RF module, edge compute unit, and robotics actuator',
} as const;

export const navItems: NavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'lab', label: 'Engineering Lab' },
  { id: 'about', label: 'About' },
  { id: 'research', label: 'Research' },
  { id: 'journal', label: 'Journal' },
  { id: 'contact', label: 'Contact' },
];

export const heroMetrics: HeroMetric[] = [
  {
    value: '8.8/10',
    label: 'Engineering CGPA',
    context: 'B.E. ECE, KLE Technological University',
  },
  {
    value: '98.7%',
    label: 'AgriVision mAP@0.5',
    context: '25 weed species, 4,436 images',
  },
  {
    value: '97.53%',
    label: 'Retinal Classification Accuracy',
    context: '83,484 OCT scans, Multi-Task CNN',
  },
  {
    value: 'Best Paper',
    label: 'ICACKE 2026 Award',
    context: 'GITAM University, Bengaluru',
  },
];

export const heroSubsystemNodes: HeroSubsystemNode[] = [
  {
    id: 'mcu',
    label: 'Microcontroller & Firmware',
    domain: 'Firmware & PCB',
    summary:
      'ESP32-S3 firmware architecture in C using ESP-IDF with register-level peripheral drivers and 2-layer Altium PCB design.',
    protocols: 'C · ESP-IDF · Altium Designer',
    associatedProjectId: 'smart-fruit-bowl',
    associatedProjectName: 'Smart Fruit Bowl',
    xPercent: 51,
    yPercent: 51,
  },
  {
    id: 'vision',
    label: 'Sensors & Data Acquisition',
    domain: 'Sensing & DSP',
    summary:
      'Register-level BME680 environmental sensing over I2C, 60 GHz IWR6843AOP mmWave radar DSP, and optical capture pipelines.',
    protocols: 'I2C · BME680 · IWR6843AOP · mmWave',
    associatedProjectId: 'radar-smart-gym',
    associatedProjectName: 'Radar Smart Gym (In Dev)',
    xPercent: 16,
    yPercent: 52,
  },
  {
    id: 'display',
    label: 'Human-Machine Interface',
    domain: 'Standalone HMI',
    summary:
      'Low-power motorcycle handlebar navigation display continuing local GNSS turn-by-turn guidance after smartphone disconnect.',
    protocols: 'GNSS · Local Route Storage · ESP32-S3',
    associatedProjectId: 'motonav',
    associatedProjectName: 'MotoNav Display',
    xPercent: 26,
    yPercent: 76,
  },
  {
    id: 'wireless',
    label: 'Wireless & Wired Communication',
    domain: 'Protocols & RF',
    summary:
      'NimBLE BLE/GATT segmented route transfer with CRC validation and ACK flow control alongside I2C, SPI, UART, and Wi-Fi.',
    protocols: 'BLE/GATT · NimBLE · I2C · SPI · UART',
    associatedProjectId: 'motonav',
    associatedProjectName: 'MotoNav BLE Protocol',
    xPercent: 85,
    yPercent: 55,
  },
  {
    id: 'edge-compute',
    label: 'Edge AI & Intelligent Processing',
    domain: 'Vision & Edge AI',
    summary:
      'YOLOv8s exported to ONNX for CPU edge weed detection (98.7% mAP@0.5) and DenseNet121 multi-task OCT medical AI.',
    protocols: 'YOLOv8 · ONNX · DenseNet121 · TinyML',
    associatedProjectId: 'agrivision',
    associatedProjectName: 'AgriVision ONNX',
    xPercent: 77,
    yPercent: 25,
  },
  {
    id: 'robotics',
    label: 'Robotics & Sensor Fusion',
    domain: 'Robotics & ROS',
    summary:
      'GPS-denied localization using Velodyne VLP-16 LiDAR and Xsens MTi IMU tightly coupled via FAST-LIO2 in ROS 1/2 and Docker.',
    protocols: 'C++ · ROS 1/2 · Docker · FAST-LIO2',
    associatedProjectId: 'lidar-imu-localization',
    associatedProjectName: 'LiDAR–IMU Localization',
    xPercent: 75,
    yPercent: 75,
  },
];

export const aboutHighlights: string[] = [
  'Pursuing B.E. in Electronics and Communication Engineering at KLE Technological University (2023–2027).',
  'Hands-on firmware development on ESP32-S3 with ESP-IDF, register-level drivers, and 2-layer PCB design.',
  'Practical implementation of I2C, SPI, UART, and BLE/GATT communication protocols across hardware targets.',
  'Experience interfacing GNSS, LiDAR, IMU, mmWave radar, and environmental sensors in real-time pipelines.',
  'Linux-based systems engineering using ROS 1/2, Docker containers, C/C++, and Git workflows.',
  'Focused on TinyML, ONNX edge deployment, computer vision, and multi-task medical deep learning.',
];

export const enjoyBuildingItems = [
  {
    index: '01',
    title: 'Physical-World Embedded Systems',
    description:
      'Firmware and custom hardware that sense, condition, and act reliably across real electrical and environmental constraints.',
  },
  {
    index: '02',
    title: 'Sensor-Driven Real-Time Processing',
    description:
      'Low-latency acquisition, register-level interfacing, protocol validation, and signal-processing pipelines from raw data to insight.',
  },
  {
    index: '03',
    title: 'Robotics & Autonomous Systems',
    description:
      'Multi-sensor fusion, LiDAR–IMU calibration, and GPS-denied localization pipelines orchestrated through ROS 1/2 and Docker.',
  },
  {
    index: '04',
    title: 'Efficient Edge Intelligence',
    description:
      'Computer vision, TinyML, and ONNX models engineered to run accurately within practical edge compute budgets.',
  },
] as const;

export const skillCategories: SkillCategory[] = [
  {
    id: 'programming',
    title: 'Programming',
    summary: 'Systems languages for firmware, robotics pipelines, and model deployment.',
    skills: ['C', 'C++', 'Python', 'HTML/CSS'],
    relatedProjectIds: ['motonav', 'lidar-imu-localization', 'agrivision'],
    relatedCertIds: ['c-basics-unstop', 'python-essentials-cisco'],
  },
  {
    id: 'embedded',
    title: 'Embedded Systems',
    summary: 'Microcontroller firmware, sensor drivers, and board-level hardware.',
    skills: [
      'ESP32-S3',
      'ESP-IDF',
      'GNSS',
      'BME680',
      'Embedded Firmware',
      'Sensor Interfacing',
      'PCB Design',
    ],
    relatedProjectIds: ['motonav', 'smart-fruit-bowl', 'radar-smart-gym'],
    relatedCertIds: ['pcb-basic-altium', 'c-basics-unstop'],
  },
  {
    id: 'protocols',
    title: 'Communication Protocols & Interfaces',
    summary: 'Wired bus peripherals and low-power wireless packet transport.',
    skills: ['I2C', 'SPI', 'UART', 'BLE/GATT'],
    relatedProjectIds: ['motonav', 'smart-fruit-bowl'],
    relatedCertIds: ['c-basics-unstop'],
  },
  {
    id: 'robotics',
    title: 'Robotics & Systems Development',
    summary: 'Real-time robotics middleware, reproducible environments, and version control.',
    skills: ['ROS 1', 'ROS 2', 'Docker', 'Linux', 'Git'],
    relatedProjectIds: ['lidar-imu-localization', 'radar-smart-gym'],
    relatedCertIds: ['python-essentials-cisco'],
  },
  {
    id: 'tools',
    title: 'Engineering & Design Tools',
    summary: 'Circuit simulation, schematic/PCB layout, and microcontroller toolchains.',
    skills: ['MATLAB', 'Keil uVision', 'Altium Designer', 'LTspice'],
    relatedProjectIds: ['smart-fruit-bowl', 'radar-smart-gym'],
    relatedCertIds: ['pcb-basic-altium', 'ml-essentials-matlab'],
  },
  {
    id: 'ai-edge',
    title: 'AI & Edge Computing',
    summary: 'Model training, ONNX export, multi-task architectures, and edge inference.',
    skills: ['YOLOv8', 'ONNX', 'DenseNet121', 'TinyML', 'Multi-Task Learning'],
    relatedProjectIds: ['agrivision'],
    relatedCertIds: [
      'google-ai-essentials',
      'qualcomm-ai-upskilling',
      'edge-ai-edge-impulse',
      'ml-essentials-matlab',
    ],
  },
];

export const projectCategories: { id: ProjectCategoryId; label: string }[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'embedded-iot', label: 'Embedded & IoT' },
  { id: 'robotics-radar', label: 'Robotics & Radar' },
  { id: 'edge-ai', label: 'Edge AI' },
];

export const projects: ProjectItem[] = [
  {
    id: 'motonav',
    title: 'MotoNav – Standalone Motorcycle Navigation Display',
    subtitle: 'Offline-capable handlebar navigation over BLE/GATT and local GNSS',
    categoryLabel: 'Embedded Systems & Wireless Protocol',
    categoryGroup: 'embedded-iot',
    illustrationKey: 'motonav',
    featured: true,
    technologies: ['ESP32-S3', 'ESP-IDF', 'BLE', 'GNSS', 'C', 'NimBLE'],
    overview:
      'Designed a low-power embedded motorcycle navigation system that receives route information from a smartphone and continues local navigation even after the phone disconnects.',
    technicalSummary:
      'Built on ESP32-S3 with ESP-IDF and the NimBLE stack, MotoNav decouples route planning from active riding by transferring compact binary route payloads over a custom segmented BLE/GATT protocol with CRC validation and ACK flow control.',
    contributionsTitle: 'Key Technical Contributions',
    contributions: [
      'Implemented BLE/GATT communication using NimBLE on ESP32-S3.',
      'Developed device advertising and Android connection lifecycle handling.',
      'Implemented local route storage and structured binary route parsing.',
      'Developed ACK handling and CRC validation for reliable wireless transfer.',
      'Created a segmented route-transfer protocol to handle MTU constraints.',
      'Verified end-to-end transfer of a 62-byte route containing 4 GPS points and 3 navigation maneuvers.',
    ],
    verifiedResults: [
      { label: 'Verified Payload', value: '62 bytes' },
      { label: 'GPS Waypoints', value: '4 points' },
      { label: 'Maneuvers Parsed', value: '3 turns' },
      { label: 'Integrity Check', value: 'CRC + ACK' },
    ],
    caseStudy: {
      problemStatement:
        'Mounting smartphones directly on motorcycle handlebars exposes devices to vibration, weather, and rapid battery drain, while simple BLE mirror displays stop working whenever the phone connection drops.',
      hardwareArchitecture:
        'ESP32-S3 microcontroller interfacing with a local GNSS receiver and compact handlebar display for low-power standalone operation.',
      firmwareSoftwareArchitecture:
        'Modular ESP-IDF C firmware combining NimBLE GATT server services, connection lifecycle state handling, segmented packet reassembly, CRC verification, ACK replies, and local route storage for GNSS-guided progression.',
      protocolsAndTools: ['BLE/GATT (NimBLE)', 'GNSS Serial Interface', 'ESP-IDF', 'C', 'Android BLE Client'],
      designTradeoffs: [
        'Chose NimBLE over Bluedroid to minimize RAM footprint and power overhead for BLE-only route transfer.',
        'Designed segmented GATT framing with per-transfer CRC + ACK verification instead of relying on unverified single-MTU writes.',
        'Stored parsed binary waypoints locally so navigation persists seamlessly after intentional or accidental BLE disconnection.',
      ],
      testingMethodology:
        'Verified end-to-end Android-to-ESP32-S3 advertising, connection lifecycle transitions, segmented transfer, CRC/ACK validation, and route parsing of a 62-byte binary route with 4 GPS waypoints and 3 maneuvers.',
      illustrativeSnippetTitle: 'Segmented Route Frame Validation (Illustrative C Structure)',
      illustrativeSnippetNote:
        'Conceptual firmware interface reflecting the verified segmented BLE/GATT CRC + ACK design.',
      illustrativeCode: `typedef struct {
  uint8_t  seq_id;        // Segment sequence index
  uint8_t  total_segs;    // Total segments in route transfer
  uint16_t payload_len;   // Bytes in current segment
  uint8_t  data[20];      // Compact GPS & maneuver bytes
  uint16_t crc16;         // Integrity checksum validated before ACK
} motonav_segment_t;`,
      futureImprovements: [
        'Expand field testing across longer multi-kilometer routes and weatherproof handlebar enclosures.',
        'Add interactive route recalculation notifications when paired with a smartphone.',
      ],
    },
  },
  {
    id: 'smart-fruit-bowl',
    title: 'Smart Fruit Bowl – IoT Embedded System',
    subtitle: 'Register-level environmental sensing and custom 2-layer PCB',
    categoryLabel: 'IoT & Custom PCB Hardware',
    categoryGroup: 'embedded-iot',
    illustrationKey: 'smart-fruit-bowl',
    technologies: ['ESP32-S3', 'C', 'ESP-IDF', 'I2C', 'BME680', 'Altium Designer'],
    overview:
      'Developed an ESP32-S3-based embedded system for real-time fruit freshness monitoring using a BME680 environmental sensor.',
    technicalSummary:
      'Combines custom hardware board design in Altium Designer with low-level ESP-IDF firmware driving the BME680 directly at the I2C register level alongside Wi-Fi cloud reporting and power-aware scheduling.',
    contributionsTitle: 'Key Technical Contributions',
    contributions: [
      'Implemented register-level BME680 sensor interfacing over I2C.',
      'Developed embedded firmware using ESP-IDF and C.',
      'Designed a 2-layer PCB in Altium Designer.',
      'Completed PCB Design Rule Check (DRC) sign-off.',
      'Architected Wi-Fi cloud connectivity and power-aware firmware.',
    ],
    verifiedResults: [
      { label: 'Board Stackup', value: '2-Layer PCB' },
      { label: 'Verification', value: 'DRC Sign-Off' },
      { label: 'Sensor Bus', value: 'I2C Register-Level' },
    ],
    caseStudy: {
      problemStatement:
        'Monitoring perishable produce freshness requires tracking subtle gas/VOC, temperature, and humidity changes continuously without excessive power draw or fragile breadboard wiring.',
      hardwareArchitecture:
        'Custom 2-layer PCB laid out in Altium Designer integrating the ESP32-S3, BME680 environmental sensor on the I2C bus, decoupling, and power conditioning, verified through PCB DRC sign-off.',
      firmwareSoftwareArchitecture:
        'ESP-IDF C firmware implementing direct I2C register configuration and burst reads for BME680 sensing paired with power-aware Wi-Fi telemetry architecture.',
      protocolsAndTools: ['I2C (SDA/SCL)', 'Wi-Fi Telemetry', 'ESP-IDF', 'C', 'Altium Designer'],
      designTradeoffs: [
        'Implemented register-level I2C driver calls rather than opaque wrappers for deterministic timing and clean debugging.',
        'Selected a 2-layer PCB stackup balancing clean ground return paths, manufacturability, and compact enclosure fit.',
      ],
      testingMethodology:
        'Completed Altium Designer Design Rule Check (DRC) sign-off for electrical/clearance constraints and verified register-level BME680 I2C communication on ESP32-S3.',
      illustrativeSnippetTitle: 'BME680 Register-Level I2C Read Pattern (Illustrative ESP-IDF C)',
      illustrativeSnippetNote:
        'Illustrative ESP-IDF register read pattern matching the I2C interfacing approach.',
      illustrativeCode: `esp_err_t bme680_read_reg(i2c_port_t port, uint8_t reg, uint8_t *buf, size_t len) {
  return i2c_master_write_read_device(
      port, 0x76, &reg, 1, buf, len, pdMS_TO_TICKS(100));
}`,
      futureImprovements: [
        'Document long-duration VOC baseline drift curves across multiple fruit varieties.',
        'Publish hardware photographs once final assembled enclosure photography is available.',
      ],
    },
  },
  {
    id: 'lidar-imu-localization',
    title: 'GPS-Free LiDAR–IMU Vehicle Localization',
    subtitle: 'Tightly-coupled FAST-LIO2 sensor fusion across ROS 1 and ROS 2',
    categoryLabel: 'Robotics & Autonomous Localization',
    categoryGroup: 'robotics-radar',
    illustrationKey: 'lidar-imu',
    technologies: [
      'C++',
      'ROS',
      'Docker',
      'LiDAR',
      'IMU',
      'FAST-LIO2',
      'Velodyne VLP-16',
      'Xsens MTi',
    ],
    overview:
      'Worked on a GPS-denied vehicle localization system using LiDAR and IMU sensor fusion.',
    technicalSummary:
      'Integrates Velodyne VLP-16 3D point clouds with Xsens MTi inertial measurements via FAST-LIO2 inside containerized Docker workflows spanning ROS 1 and ROS 2 components.',
    contributionsTitle: 'Key Technical Contributions',
    contributions: [
      'Implemented GPS-denied localization using FAST-LIO2.',
      'Worked on LiDAR–IMU extrinsic and temporal calibration.',
      'Worked with tightly-coupled sensor fusion and trajectory evaluation.',
      'Integrated ROS 1 and ROS 2 software components.',
      'Used Docker-based reproducible development workflows.',
      'Integrated sensor-processing components into a real-time robotics software pipeline.',
    ],
    verifiedResults: [
      { label: 'LiDAR Sensor', value: 'Velodyne VLP-16' },
      { label: 'IMU Sensor', value: 'Xsens MTi' },
      { label: 'Fusion Engine', value: 'FAST-LIO2' },
    ],
    caseStudy: {
      problemStatement:
        'Autonomous and mobile vehicles operating indoors, in tunnels, or under urban canyons cannot rely on GNSS and require low-drift state estimation from onboard perception and inertial sensors.',
      hardwareArchitecture:
        'Multi-sensor perception rig pairing a 16-channel Velodyne VLP-16 3D LiDAR with an Xsens MTi inertial measurement unit mounted in a calibrated rigid frame.',
      firmwareSoftwareArchitecture:
        'C++ real-time robotics pipeline running FAST-LIO2 tightly-coupled iterated Kalman filtering across bridged ROS 1 and ROS 2 components packaged in Docker containers.',
      protocolsAndTools: ['C++', 'ROS 1', 'ROS 2', 'Docker', 'FAST-LIO2', 'Linux'],
      designTradeoffs: [
        'Adopted Docker containerization to keep ROS 1/2 dependencies reproducible across host machines.',
        'Prioritized careful LiDAR–IMU extrinsic and time-offset calibration to minimize motion distortion during aggressive turns.',
      ],
      testingMethodology:
        'Evaluated sensor calibration consistency, real-time point-cloud registration throughput, and fused odometry trajectories across GPS-denied robotics runs.',
      illustrativeSnippetTitle: 'ROS Sensor-Fusion Pipeline Topology (Illustrative)',
      illustrativeSnippetNote:
        'Conceptual node graph summarizing the verified VLP-16 + Xsens MTi + FAST-LIO2 workflow.',
      illustrativeCode: `/velodyne_points (Velodyne VLP-16) ──┐
                                     ├──▶ [FAST-LIO2 C++ Node] ──▶ /Odometry & /cloud_registered
/imu/data        (Xsens MTi IMU)   ──┘      (Docker · ROS 1/2)`,
      futureImprovements: [
        'Add loop-closure backend integration for extended multi-kilometer trajectory drift bounding.',
      ],
    },
  },
  {
    id: 'radar-smart-gym',
    title: 'Radar-Based Smart Gym Station',
    subtitle: 'Contactless exercise monitoring with 60 GHz mmWave radar DSP',
    categoryLabel: 'mmWave Radar & Signal Processing',
    categoryGroup: 'robotics-radar',
    illustrationKey: 'radar-gym',
    status: 'In Development',
    technologies: ['IWR6843AOP', 'mmWave Radar', 'Radar DSP', 'Embedded Systems'],
    overview:
      'Developing a contactless exercise-monitoring system using an IWR6843AOP mmWave radar and passive dumbbell reflectors.',
    technicalSummary:
      'Active development of an end-to-end mmWave radar signal-processing chain from raw ADC frames through Range/Doppler FFT, angle estimation, CFAR detection, point-cloud generation, and micro-Doppler tracking.',
    contributionsTitle: 'Technical Development Scope',
    contributions: [
      'Designed an end-to-end radar signal-processing pipeline for IWR6843AOP.',
      'Range FFT and Doppler FFT spectral processing.',
      'Angle-of-arrival estimation and CFAR-based target detection.',
      '3D point-cloud generation and micro-Doppler signature analysis.',
      'Human body and passive dumbbell reflector tracking.',
    ],
    targetCapabilities: [
      'Exercise classification',
      'Repetition counting',
      'Hold-duration estimation',
      'Static-pose detection',
    ],
    caseStudy: {
      problemStatement:
        'Camera-based gym trackers raise privacy concerns and struggle with lighting or occlusion, while wearable IMU bands require charging and attachment to every user or piece of equipment.',
      hardwareArchitecture:
        'Texas Instruments IWR6843AOP 60 GHz antenna-on-package mmWave radar module paired with passive radar reflectors mounted on dumbbells.',
      firmwareSoftwareArchitecture:
        'Signal-processing chain implementing Range FFT, Doppler FFT, angle estimation, CFAR thresholding, point-cloud clustering, and micro-Doppler feature extraction (currently in active development).',
      protocolsAndTools: ['IWR6843AOP', 'mmWave Radar DSP', 'Range/Doppler FFT', 'CFAR', 'Micro-Doppler'],
      designTradeoffs: [
        'Used passive dumbbell reflectors to boost RCS contrast against background gym clutter without requiring battery-powered tags on weights.',
        'Explicitly separating DSP validation milestones from downstream classification benchmarks while active development continues.',
      ],
      testingMethodology:
        'In Development — signal-processing stages (Range/Doppler FFT, CFAR, AoA, point-cloud tracking) are actively being refined prior to publishing formal benchmark metrics.',
      illustrativeSnippetTitle: 'mmWave Radar DSP Chain (Illustrative Pipeline)',
      illustrativeSnippetNote:
        'High-level signal-processing architecture currently under development.',
      illustrativeCode: `ADC Chirp Cube ──▶ Range FFT ──▶ Doppler FFT ──▶ CFAR Detection
       ──▶ Angle Estimation (AoA) ──▶ 3D Point Cloud & Micro-Doppler Tracking`,
      futureImprovements: [
        'Complete quantitative validation of exercise classification, rep counting, hold-duration estimation, and static-pose detection.',
      ],
    },
  },
  {
    id: 'agrivision',
    title: 'AgriVision – Real-Time Weed Detection',
    subtitle: '25-species agricultural weed detection deployed via ONNX on CPU',
    categoryLabel: 'Computer Vision & Edge AI',
    categoryGroup: 'edge-ai',
    illustrationKey: 'agrivision',
    technologies: ['C', 'Python', 'YOLOv8', 'ONNX', 'Edge Deployment'],
    overview:
      'Developed a real-time weed-detection system using YOLOv8s to identify 25 weed species.',
    technicalSummary:
      'Trained and evaluated YOLOv8s across 4,436 agricultural field images, then exported the model to ONNX for portable CPU-based edge inference without discrete GPU dependency.',
    contributionsTitle: 'Key Technical Contributions',
    contributions: [
      'Trained and evaluated YOLOv8s across 25 distinct weed species on 4,436 images.',
      'Exported the trained detection model to ONNX format for portable runtime execution.',
      'Implemented and benchmarked a CPU-based inference deployment pipeline.',
    ],
    verifiedResults: [
      { label: 'mAP@0.5', value: '98.7%' },
      { label: 'Precision', value: '97.2%' },
      { label: 'Dataset', value: '4,436 imgs' },
      { label: 'Weed Species', value: '25 classes' },
      { label: 'CPU Inference', value: '~450 ms' },
    ],
    caseStudy: {
      problemStatement:
        'Precision agriculture requires identifying diverse weed species rapidly on low-cost edge hardware without relying on cloud round-trips or discrete datacenter GPUs.',
      hardwareArchitecture:
        'Portable CPU-based edge inference deployment eliminating discrete GPU prerequisites.',
      firmwareSoftwareArchitecture:
        'YOLOv8s object detector trained on 4,436 labeled agricultural images across 25 weed species, exported to ONNX and integrated into a standalone CPU inference pipeline.',
      protocolsAndTools: ['YOLOv8s', 'ONNX', 'Python', 'C', 'Edge CPU Inference'],
      designTradeoffs: [
        'Selected YOLOv8s for strong detection accuracy (98.7% mAP@0.5) while keeping model export compatible with standard ONNX CPU execution.',
        'Accepted ~450 ms CPU latency as a verified baseline before quantization or NPU acceleration.',
      ],
      testingMethodology:
        'Evaluated detection metrics across 25 weed species on the 4,436-image dataset (98.7% mAP@0.5, 97.2% precision) and profiled end-to-end ONNX CPU runtime (~450 ms).',
      illustrativeSnippetTitle: 'ONNX Edge Inference Flow (Illustrative Python/ONNX)',
      illustrativeSnippetNote:
        'Conceptual inference pipeline summarizing the verified ONNX CPU deployment.',
      illustrativeCode: `session = ort.InferenceSession("agrivision_yolov8s.onnx", providers=["CPUExecutionProvider"])
outputs = session.run(None, {"images": preprocessed_frame})
detections = non_max_suppression(outputs, num_classes=25)`,
      futureImprovements: [
        'Explore INT8 quantization and embedded NPU delegates to further reduce inference latency below 450 ms.',
      ],
    },
  },
];

export const researchPaper: ResearchItem = {
  sectionTitle: 'Research & Technical Publications',
  projectTitle: 'Retinal Disease Classification – Multi-Task CNN',
  paperTitle:
    'CNN-Based Retinal Disease Classification with Severity Grading and Prognostic Assessment from OCT Images',
  awardLabel: 'Best Paper Award – ICACKE 2026',
  venue: 'ICACKE 2026, GITAM University, Bengaluru',
  datasetSize: '83,484 OCT scans',
  technologies: ['DenseNet121', 'PyTorch', 'CNN', 'Medical AI'],
  overview:
    'Developed a multi-task convolutional neural network built on DenseNet121 for optical coherence tomography (OCT) retinal disease classification, severity grading, and prognostic risk assessment.',
  abstract:
    'A unified multi-task deep learning architecture trained and evaluated on 83,484 retinal OCT scans with strict patient-aware data splitting to prevent leakage across clinical subjects. The shared DenseNet121 representation branches into dedicated task heads that simultaneously classify retinal pathology, grade disease severity, and estimate prognostic risk.',
  metrics: [
    { label: 'Classification Accuracy', value: '97.53%' },
    { label: 'F1 Score', value: '92.76%' },
    { label: 'AUC-ROC', value: '0.9911' },
    { label: 'Dataset Scale', value: '83,484 OCT scans' },
  ],
  contributions: [
    'Multi-task CNN architecture design using a DenseNet121 backbone in PyTorch.',
    'Joint retinal disease classification, severity grading, and prognostic risk assessment.',
    'Patient-aware data splitting protocol to maintain clinical evaluation rigor.',
    'Comprehensive model training, validation, and quantitative performance evaluation.',
  ],
};

export const achievements: AchievementItem[] = [
  {
    id: 'icacke-2026',
    year: '2026',
    title: 'Best Paper Award – ICACKE 2026',
    organization: 'GITAM University, Bengaluru',
    description:
      'Presented the research paper on CNN-based retinal disease classification with severity grading and prognostic assessment from OCT images.',
    highlight: 'Research Recognition',
  },
  {
    id: 'sih-2025',
    year: '2025',
    title: 'Smart India Hackathon 2025',
    organization: 'Internal Qualification Round',
    description:
      'Qualified for the internal round by developing and presenting an engineering solution under national hackathon criteria.',
    highlight: 'National Hackathon',
  },
];

export const certificationFilters: { id: CertFilterCategory; label: string }[] = [
  { id: 'all', label: 'All (7)' },
  { id: 'embedded-hardware', label: 'Hardware & Edge' },
  { id: 'programming', label: 'Programming' },
  { id: 'ai-edge', label: 'AI & ML' },
];

export const certifications: CertificationItem[] = [
  {
    id: 'google-ai-essentials',
    name: 'Google AI Essentials',
    issuer: 'Google & Coursera',
    domain: 'Artificial Intelligence',
    filterGroup: 'ai-edge',
  },
  {
    id: 'c-basics-unstop',
    name: 'C Basics',
    issuer: 'Unstop',
    domain: 'Systems Programming',
    filterGroup: 'programming',
  },
  {
    id: 'pcb-basic-altium',
    name: 'PCB Basic Design Course',
    issuer: 'Altium Education',
    domain: 'Hardware & PCB Layout',
    filterGroup: 'embedded-hardware',
  },
  {
    id: 'python-essentials-cisco',
    name: 'Python Essentials 1 & 2',
    issuer: 'Cisco Networking Academy',
    domain: 'Programming',
    filterGroup: 'programming',
  },
  {
    id: 'ml-essentials-matlab',
    name: 'Machine Learning Essentials',
    issuer: 'MATLAB',
    domain: 'Machine Learning',
    filterGroup: 'ai-edge',
  },
  {
    id: 'qualcomm-ai-upskilling',
    name: 'AI Upskilling Certificate: Hands-on Development from Model to App',
    issuer: 'Qualcomm Academy',
    domain: 'Edge AI Development',
    filterGroup: 'ai-edge',
  },
  {
    id: 'edge-ai-edge-impulse',
    name: 'Edge AI Course',
    issuer: 'Edge Impulse',
    domain: 'TinyML & Edge Deployment',
    filterGroup: 'embedded-hardware',
  },
];

export const educationEntries: EducationItem[] = [
  {
    id: 'kle-tech',
    institution: 'KLE Technological University',
    program: 'B.E. Electronics & Communication Engineering',
    period: '2023–2027',
    scoreLabel: 'CGPA',
    scoreValue: '8.8/10',
    location: 'Hubballi, Karnataka',
  },
  {
    id: 'pc-jabin',
    institution: 'PC Jabin Science College',
    program: '12th – PCMCS',
    period: '2023',
    scoreLabel: 'Percentage',
    scoreValue: '92%',
    location: 'Hubballi, Karnataka',
  },
  {
    id: 'st-anthonys',
    institution: "St. Anthony's Public School",
    program: '10th Standard',
    period: '2021',
    scoreLabel: 'Percentage',
    scoreValue: '91.2%',
    location: 'Hubballi, Karnataka',
  },
];

export const leadershipEntries: LeadershipItem[] = [
  {
    id: 'arduino-instructor',
    role: 'Arduino Instructor',
    summary:
      'Taught Arduino fundamentals to students in Standards 8–10 at a government school, introducing microcontroller basics, electronics circuits, and hands-on prototyping.',
    collaborations: ['IIC Council', 'MAKE in BVB', 'Atal Labs'],
  },
  {
    id: 'mitra-mentor',
    role: 'MITRA Mentor',
    summary:
      'Mentored first-year Engineering Exploration students in building, integrating, and debugging their course projects.',
  },
];

export const currentlyBuildingItems: CurrentlyBuildingItem[] = [
  {
    id: 'cb-radar-gym',
    title: 'Radar-Based Smart Gym Station',
    category: 'mmWave Radar DSP & Embedded Systems',
    status: 'In Development',
    summary:
      'Refining the IWR6843AOP signal-processing pipeline (Range/Doppler FFT, AoA, CFAR, point-cloud generation, and micro-Doppler tracking) using passive dumbbell reflectors toward contactless exercise monitoring.',
    technologies: ['IWR6843AOP', 'mmWave Radar', 'Radar DSP', 'Embedded Systems'],
    relatedProjectId: 'radar-smart-gym',
  },
  {
    id: 'cb-ece-degree',
    title: 'B.E. Electronics & Communication Engineering',
    category: 'Academic & Laboratory Engineering',
    status: 'Ongoing Program',
    summary:
      'Pursuing undergraduate studies at KLE Technological University (2023–2027, CGPA 8.8/10) with focus on embedded firmware, hardware-software integration, robotics, and edge AI.',
    technologies: ['ESP32-S3', 'ESP-IDF', 'ROS 1/2', 'Altium Designer', 'TinyML'],
  },
];

export const engineeringTimelineItems: EngineeringTimelineItem[] = [
  {
    id: 'tl-2026',
    date: '2026',
    category: 'Research',
    title: 'Best Paper Award – ICACKE 2026',
    organization: 'GITAM University, Bengaluru',
    detail:
      'Presented "CNN-Based Retinal Disease Classification with Severity Grading and Prognostic Assessment from OCT Images" (83,484 scans, 97.53% accuracy, 0.9911 AUC-ROC).',
  },
  {
    id: 'tl-2025',
    date: '2025',
    category: 'Achievement',
    title: 'Smart India Hackathon 2025 – Internal Qualifier',
    organization: 'KLE Technological University',
    detail:
      'Qualified for the internal hackathon round by designing and presenting an engineering solution.',
  },
  {
    id: 'tl-2023-2027',
    date: '2023–2027',
    category: 'Education',
    title: 'B.E. Electronics & Communication Engineering',
    organization: 'KLE Technological University · Hubballi, Karnataka',
    detail:
      'CGPA: 8.8/10. Embedded firmware (ESP32-S3/ESP-IDF), PCB design, robotics localization, mmWave radar, and edge AI research.',
  },
  {
    id: 'tl-2023',
    date: '2023',
    category: 'Education',
    title: '12th Standard – PCMCS (92%)',
    organization: 'PC Jabin Science College · Hubballi, Karnataka',
    detail: 'Completed Pre-University studies in Physics, Chemistry, Mathematics, and Computer Science.',
  },
  {
    id: 'tl-2021',
    date: '2021',
    category: 'Education',
    title: '10th Standard (91.2%)',
    organization: "St. Anthony's Public School · Hubballi, Karnataka",
    detail: 'Completed secondary education in Hubballi, Karnataka.',
  },
];

export const engineeringJournalNotes: EngineeringNoteDraft[] = [
  {
    id: 'note-motonav-ble',
    slug: 'segmented-ble-gatt-route-transfer',
    title: 'Segmented BLE/GATT Route Transfer with CRC & ACK on ESP32-S3',
    category: 'Communication Protocols',
    statusLabel: 'Architecture Note (Draft)',
    readingTime: 'Summary Note',
    summary:
      'Architecture outline documenting how MotoNav transfers a 62-byte route (4 GPS waypoints, 3 maneuvers) over NimBLE GATT with CRC validation and standalone GNSS handoff.',
    relatedProjectId: 'motonav',
    keyPoints: [
      'NimBLE GATT service setup and Android connection lifecycle management',
      'Segmented binary payload framing with CRC16 and ACK handshakes',
      'Seamless continuation of local GNSS maneuver tracking after phone disconnect',
    ],
  },
  {
    id: 'note-bme680-i2c',
    slug: 'register-level-bme680-i2c-esp-idf',
    title: 'Register-Level BME680 Interfacing & 2-Layer PCB Sign-Off',
    category: 'Embedded Firmware & PCB',
    statusLabel: 'Architecture Note (Draft)',
    readingTime: 'Summary Note',
    summary:
      'Engineering summary of direct I2C register access for BME680 environmental sensing on ESP32-S3 paired with 2-layer Altium Designer DRC sign-off.',
    relatedProjectId: 'smart-fruit-bowl',
    keyPoints: [
      'Direct I2C register configuration and multi-byte sensor reads in ESP-IDF C',
      '2-layer Altium Designer layout and Design Rule Check verification',
      'Power-aware Wi-Fi reporting architecture for continuous freshness monitoring',
    ],
  },
  {
    id: 'note-fast-lio2',
    slug: 'gps-free-lidar-imu-fast-lio2',
    title: 'GPS-Denied LiDAR–IMU Sensor Fusion Pipeline in ROS 1/2 & Docker',
    category: 'Robotics & Sensor Fusion',
    statusLabel: 'Architecture Note (Draft)',
    readingTime: 'Summary Note',
    summary:
      'System notes covering Velodyne VLP-16 and Xsens MTi calibration, FAST-LIO2 localization, and Dockerized ROS 1/2 deployment.',
    relatedProjectId: 'lidar-imu-localization',
    keyPoints: [
      'Velodyne VLP-16 and Xsens MTi extrinsic/temporal calibration considerations',
      'Containerizing ROS 1 and ROS 2 components with Docker for reproducibility',
      'Real-time trajectory evaluation under GPS-denied operating conditions',
    ],
  },
];
