import {
  certifications,
  personalInfo,
  projects,
  researchPaper,
  skillCategories,
} from '../data/portfolioData';
import type { LabInstrumentId } from './terminalEngine';

export type CommandKind =
  | 'navigation'
  | 'project'
  | 'lab'
  | 'action'
  | 'skill'
  | 'qa';

export interface PaletteCommand {
  id: string;
  title: string;
  subtitle: string;
  kind: CommandKind;
  keywords: string;
  target?: string;
  instrumentId?: LabInstrumentId;
}

export interface GroundedQaItem {
  id: string;
  question: string;
  answer: string;
  relatedProjectId?: string;
  relatedSectionId?: string;
}

export const groundedQaItems: GroundedQaItem[] = [
  {
    id: 'qa-projects',
    question: 'What embedded systems projects has Shreyas developed?',
    answer:
      'Shreyas has built MotoNav (standalone ESP32-S3 motorcycle navigation over BLE/GATT and GNSS), Smart Fruit Bowl (ESP32-S3 + BME680 register-level I2C + 2-layer Altium PCB), GPS-Free LiDAR–IMU Vehicle Localization (FAST-LIO2, Velodyne VLP-16, Xsens MTi, ROS 1/2, Docker), AgriVision (YOLOv8s + ONNX weed detection), and is currently developing a Radar-Based Smart Gym Station using IWR6843AOP mmWave radar.',
    relatedSectionId: 'projects',
  },
  {
    id: 'qa-mcu',
    question: 'Which microcontrollers and firmware frameworks has he worked with?',
    answer:
      'His verified embedded work centers on the ESP32-S3 with ESP-IDF in C, including NimBLE BLE/GATT stacks, register-level I2C peripheral drivers (BME680), SPI, UART, GNSS interfacing, power-aware Wi-Fi firmware, and Keil uVision toolchains.',
    relatedProjectId: 'motonav',
  },
  {
    id: 'qa-motonav',
    question: 'Explain the MotoNav project.',
    answer:
      'MotoNav is a low-power standalone ESP32-S3 motorcycle navigation display that receives routes from an Android smartphone over a custom segmented NimBLE BLE/GATT protocol with CRC validation and ACK handling. It was verified transferring a 62-byte route containing 4 GPS points and 3 maneuvers, continuing local GNSS navigation even after the smartphone disconnects.',
    relatedProjectId: 'motonav',
  },
  {
    id: 'qa-pcb',
    question: 'What is his experience with PCB design?',
    answer:
      'He designed a 2-layer PCB in Altium Designer for the Smart Fruit Bowl IoT system and completed PCB Design Rule Check (DRC) sign-off. He also holds the PCB Basic Design Course certificate from Altium Education and uses LTspice for circuit simulation.',
    relatedProjectId: 'smart-fruit-bowl',
  },
  {
    id: 'qa-research',
    question: 'What research has he conducted?',
    answer:
      'He developed a DenseNet121 multi-task CNN in PyTorch for OCT retinal disease classification, severity grading, and prognostic risk assessment on 83,484 OCT scans with patient-aware splitting (97.53% accuracy, 92.76% F1, 0.9911 AUC-ROC). The paper won the Best Paper Award at ICACKE 2026, GITAM University, Bengaluru.',
    relatedSectionId: 'research',
  },
  {
    id: 'qa-contact',
    question: 'How can I contact Shreyas?',
    answer: `You can reach Shreyas via email at ${personalInfo.email}, phone at ${personalInfo.phoneDisplay}, LinkedIn (${personalInfo.linkedin}), or GitHub (${personalInfo.github}). He is based in ${personalInfo.location}.`,
    relatedSectionId: 'contact',
  },
];

export function buildPaletteCommands(): PaletteCommand[] {
  const labInstrumentCommands: PaletteCommand[] = [
    { id: 'lab-pwm', title: 'Lab: PWM Signal Generator', subtitle: 'Frequency, duty cycle & DC average oscilloscope', kind: 'lab', keywords: 'pwm duty frequency oscilloscope signal generator', instrumentId: 'pwm', target: 'lab' },
    { id: 'lab-spi', title: 'Lab: SPI Timing Analyzer (Modes 0–3)', subtitle: 'Exact CPOL/CPHA sampling edges, MOSI & MISO waveforms', kind: 'lab', keywords: 'spi cpol cpha mode sclk mosi miso timing protocol', instrumentId: 'spi', target: 'lab' },
    { id: 'lab-uart', title: 'Lab: UART Serial Frame Analyzer', subtitle: 'Start, LSB data bits, parity & baud timing', kind: 'lab', keywords: 'uart serial baud parity 8n1 frame', instrumentId: 'uart', target: 'lab' },
    { id: 'lab-i2c', title: 'Lab: I2C BME680 Register Analyzer', subtitle: 'Open-drain SDA/SCL register 0xD0 read timing', kind: 'lab', keywords: 'i2c sda scl bme680 ack register', instrumentId: 'i2c', target: 'lab' },
    { id: 'lab-ble', title: 'Lab: BLE / GATT Protocol Stack', subtitle: 'MotoNav NimBLE service & characteristics', kind: 'lab', keywords: 'ble gatt nimble bluetooth wireless', instrumentId: 'ble', target: 'lab' },
    { id: 'lab-motonav', title: 'Lab: MotoNav BLE & GNSS Simulator', subtitle: '62-byte route transfer, disconnect & offline GNSS guidance', kind: 'lab', keywords: 'motonav gnss route crc ack simulator', instrumentId: 'motonav', target: 'lab' },
    { id: 'lab-fault', title: 'Lab: Fault-Injection Laboratory', subtitle: 'Inject I2C NACK, SPI, BLE drop, CRC, WDT deadlock & brownout', kind: 'lab', keywords: 'fault inject watchdog brownout nack crc recovery safe state', instrumentId: 'fault', target: 'lab' },
    { id: 'lab-rtos', title: 'Lab: RTOS Scheduling Visualizer', subtitle: 'Priority, Round-Robin, Priority Inversion & Inheritance Gantt chart', kind: 'lab', keywords: 'rtos scheduler mutex priority inversion inheritance gantt freertos', instrumentId: 'rtos', target: 'lab' },
    { id: 'lab-fsm', title: 'Lab: Embedded Finite State Machine', subtitle: '7-state controller with transition guards & emergency stop', kind: 'lab', keywords: 'fsm finite state machine fault recovery shutdown', instrumentId: 'fsm', target: 'lab' },
    { id: 'lab-pid', title: 'Lab: PID Control Loop Simulator', subtitle: 'Interactive Kp/Ki/Kd tuning, overshoot & disturbance rejection', kind: 'lab', keywords: 'pid control loop kp ki kd overshoot settling tuning', instrumentId: 'pid', target: 'lab' },
    { id: 'lab-memory', title: 'Lab: Microcontroller Memory Explorer', subtitle: 'Flash, SRAM, Heap, Stack & simulated stack overflow', kind: 'lab', keywords: 'memory map flash sram stack heap overflow mmio registers', instrumentId: 'memory', target: 'lab' },
    { id: 'lab-lidar', title: 'Lab: 3D LiDAR–IMU Point-Cloud Viewer', subtitle: 'Synthetic corridor point cloud, trajectory & orbit controls', kind: 'lab', keywords: 'lidar point cloud 3d fast-lio2 velodyne imu', instrumentId: 'lidar', target: 'lab' },
    { id: 'lab-tof', title: 'Lab: Time-of-Flight (ToF) Depth Dashboard', subtitle: '16×16 depth heatmap, ROI mean/min/max & JSON loader', kind: 'lab', keywords: 'tof depth heatmap vl53l9 roi sensor', instrumentId: 'tof', target: 'lab' },
    { id: 'lab-pcb', title: 'Lab: 2-Layer PCB & BLDC Commutation', subtitle: 'Interactive stackup inspector & 6-step motor commutation', kind: 'lab', keywords: 'pcb layer altium gerber bldc motor commutation', instrumentId: 'pcb-motor', target: 'lab' },
    { id: 'lab-edge', title: 'Lab: Edge AI Pipeline (AgriVision)', subtitle: 'Verified YOLOv8s / ONNX benchmark & deployment readiness', kind: 'lab', keywords: 'edge ai yolov8 onnx agrivision vision inference', instrumentId: 'edge-ai', target: 'lab' },
    { id: 'lab-debug', title: 'Lab: Debug This System', subtitle: 'Embedded hardware-firmware troubleshooting scenarios', kind: 'lab', keywords: 'debug troubleshoot spi i2c nack challenge', instrumentId: 'debug', target: 'lab' },
  ];

  const navCommands: PaletteCommand[] = [
    { id: 'nav-home', title: 'Go to Home', subtitle: 'Interactive 3D embedded hardware hero', kind: 'navigation', keywords: 'home hero start top 3d', target: 'home' },
    { id: 'nav-projects', title: 'Go to Projects', subtitle: 'Flagship engineering case studies', kind: 'navigation', keywords: 'projects case studies portfolio work', target: 'projects' },
    { id: 'nav-lab', title: 'Enter Engineering Lab', subtitle: 'Full suite of embedded instruments & fault injector', kind: 'lab', keywords: 'lab simulator oscilloscope workbench', target: 'lab' },
    { id: 'nav-about', title: 'Go to About & Expertise', subtitle: 'Hardware–software background & KLE Tech', kind: 'navigation', keywords: 'about bio education kle hubballi', target: 'about' },
    { id: 'nav-skills', title: 'Go to Interactive Knowledge Graph', subtitle: 'Embedded Systems Engineering domain map', kind: 'navigation', keywords: 'skills knowledge graph stack tools', target: 'skills' },
    { id: 'nav-research', title: 'Go to Research & Publications', subtitle: 'ICACKE 2026 Best Paper Award (OCT Multi-Task CNN)', kind: 'navigation', keywords: 'research paper publication oct cnn icacke densenet', target: 'research' },
    { id: 'nav-journal', title: 'Go to Workbench & Technical Notes', subtitle: 'Hardware gallery & engineering notes', kind: 'navigation', keywords: 'journal notes workbench blog', target: 'journal' },
    { id: 'nav-contact', title: 'Go to Contact', subtitle: 'Direct email, phone, LinkedIn & GitHub', kind: 'navigation', keywords: 'contact email phone hire recruit', target: 'contact' },
  ];

  const projectCommands: PaletteCommand[] = projects.map((project) => ({
    id: `proj-${project.id}`,
    title: project.title,
    subtitle: `${project.categoryLabel}${project.status ? ` · ${project.status}` : ''}`,
    kind: 'project',
    keywords: `${project.id} ${project.title} ${project.technologies.join(' ')} ${project.overview}`,
    target: project.id,
  }));

  const actionCommands: PaletteCommand[] = [
    { id: 'act-terminal', title: 'Open Developer Terminal', subtitle: 'Interactive visitor@engineering-lab shell', kind: 'action', keywords: 'terminal shell cli console commands', target: 'terminal' },
    { id: 'act-mode', title: 'Toggle Recruiter / Engineering Mode', subtitle: 'Switch between concise overview and deep technical view', kind: 'action', keywords: 'recruiter engineering mode toggle view', target: 'toggle-mode' },
    { id: 'act-theme', title: 'Toggle Dark Lab / Light Blueprint Theme', subtitle: 'Switch between dark silicon lab and technical drafting blueprint', kind: 'action', keywords: 'theme dark light blueprint mode appearance', target: 'toggle-theme' },
    { id: 'act-tour', title: 'Start Guided Engineering Lab Tour', subtitle: 'Optional 7-stop interactive walkthrough', kind: 'action', keywords: 'tour guide walkthrough onboarding', target: 'start-tour' },
    { id: 'act-resume-preview', title: 'Preview Verified Résumé', subtitle: 'Inspect ATS-friendly summary or download PDF', kind: 'action', keywords: 'resume cv preview view', target: 'resume-preview' },
    { id: 'act-resume-download', title: 'Download Résumé PDF', subtitle: 'Shreyas_P_Wali_Resume.pdf', kind: 'action', keywords: 'download resume pdf cv', target: 'resume-download' },
  ];

  const skillCommands: PaletteCommand[] = skillCategories.map((cat) => ({
    id: `skill-${cat.id}`,
    title: `Skills: ${cat.title}`,
    subtitle: cat.skills.join(' · '),
    kind: 'skill',
    keywords: `${cat.title} ${cat.skills.join(' ')} ${certifications.map((c) => c.name).join(' ')}`,
    target: 'skills',
  }));

  const qaCommands: PaletteCommand[] = groundedQaItems.map((qa) => ({
    id: qa.id,
    title: qa.question,
    subtitle: 'Verified Portfolio Q&A',
    kind: 'qa',
    keywords: `${qa.question} ${qa.answer} ${researchPaper.paperTitle}`,
    target: qa.id,
  }));

  return [
    ...labInstrumentCommands,
    ...projectCommands,
    ...navCommands,
    ...actionCommands,
    ...skillCommands,
    ...qaCommands,
  ];
}

/**
 * Lightweight deterministic fuzzy scoring for command palette queries.
 */
export function searchCommands(
  commands: PaletteCommand[],
  query: string
): PaletteCommand[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return commands.slice(0, 12);
  }

  const tokens = normalized.split(/\s+/).filter(Boolean);

  const scored = commands
    .map((command) => {
      const titleLower = command.title.toLowerCase();
      const haystack = `${titleLower} ${command.subtitle.toLowerCase()} ${command.keywords.toLowerCase()}`;
      let score = 0;

      for (const token of tokens) {
        const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const wordRe = new RegExp(`\\b${escaped}\\b`, 'i');
        if (titleLower.startsWith(token)) {
          score += 10;
        } else if (wordRe.test(titleLower)) {
          score += 8;
        } else if (titleLower.includes(token)) {
          score += 5;
        } else if (haystack.includes(token)) {
          score += 2;
        } else {
          let qi = 0;
          for (let i = 0; i < titleLower.length && qi < token.length; i++) {
            if (titleLower[i] === token[qi]) {
              qi++;
            }
          }
          if (qi === token.length && token.length >= 3) {
            score += 1;
          } else {
            return null;
          }
        }
      }

      return { command, score };
    })
    .filter((entry): entry is { command: PaletteCommand; score: number } => entry !== null)
    .sort((a, b) => b.score - a.score);

  return scored.map((entry) => entry.command);
}
