import {
  achievements,
  certifications,
  educationEntries,
  personalInfo,
  projects,
  researchPaper,
  skillCategories,
  type NavSectionId,
} from '../data/portfolioData';

export type LabInstrumentId =
  | 'pwm'
  | 'uart'
  | 'i2c'
  | 'spi'
  | 'ble'
  | 'motonav'
  | 'pcb-motor'
  | 'pid'
  | 'memory'
  | 'rtos'
  | 'fsm'
  | 'fault'
  | 'lidar'
  | 'tof'
  | 'edge-ai'
  | 'debug';

export interface TerminalAction {
  type:
    | 'none'
    | 'clear'
    | 'exit'
    | 'navigate'
    | 'open-project'
    | 'open-lab-instrument'
    | 'download-resume'
    | 'external-url';
  target?: string;
  sectionId?: NavSectionId;
  instrumentId?: LabInstrumentId;
}

export interface TerminalCommandResult {
  lines: string[];
  action: TerminalAction;
  isError?: boolean;
}

export const ALLOWLISTED_COMMANDS = [
  'help',
  'whoami',
  'about',
  'skills',
  'projects',
  'research',
  'experience',
  'education',
  'certificates',
  'lab',
  'contact',
  'resume',
  'github',
  'linkedin',
  'clear',
  'ls',
  'pwd',
  'open',
  'cat',
  'diag',
  'exit',
] as const;

const LAB_INSTRUMENT_ALIASES: Record<string, LabInstrumentId> = {
  pwm: 'pwm',
  uart: 'uart',
  i2c: 'i2c',
  spi: 'spi',
  ble: 'ble',
  motonav: 'motonav',
  pcb: 'pcb-motor',
  motor: 'pcb-motor',
  bldc: 'pcb-motor',
  pid: 'pid',
  memory: 'memory',
  mem: 'memory',
  rtos: 'rtos',
  fsm: 'fsm',
  fault: 'fault',
  lidar: 'lidar',
  tof: 'tof',
  edge: 'edge-ai',
  ai: 'edge-ai',
  debug: 'debug',
};

/**
 * Autocompletes command names, `open <project-id>`, or `lab <instrument>` safely from the allowlist.
 */
export function autocompleteTerminalInput(rawInput: string): string | null {
  const trimmed = rawInput.trimStart();
  if (!trimmed) {
    return null;
  }

  if (trimmed.toLowerCase().startsWith('open ')) {
    const partial = trimmed.slice(5).trim().toLowerCase();
    const match = projects.find(
      (p) =>
        p.id.toLowerCase().startsWith(partial) ||
        p.title.toLowerCase().startsWith(partial)
    );
    return match ? `open ${match.id}` : null;
  }

  if (trimmed.toLowerCase().startsWith('lab ')) {
    const partial = trimmed.slice(4).trim().toLowerCase();
    const aliasMatch = Object.keys(LAB_INSTRUMENT_ALIASES).find((k) =>
      k.startsWith(partial)
    );
    return aliasMatch ? `lab ${aliasMatch}` : null;
  }

  if (trimmed.toLowerCase().startsWith('cat ')) {
    const partial = trimmed.slice(4).trim().toLowerCase();
    if ('about.md'.startsWith(partial)) {
      return 'cat about.md';
    }
    return null;
  }

  const lower = trimmed.toLowerCase();
  const cmdMatch = ALLOWLISTED_COMMANDS.find((cmd) => cmd.startsWith(lower));
  return cmdMatch ?? null;
}

/**
 * Executes only allowlisted, read-only portfolio commands.
 * Never evaluates arbitrary JavaScript or shell expressions.
 */
export function executeTerminalCommand(rawInput: string): TerminalCommandResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { lines: [], action: { type: 'none' } };
  }

  const [rawCmd, ...args] = trimmed.split(/\s+/);
  const cmd = rawCmd.toLowerCase();
  const argJoined = args.join(' ').trim();

  switch (cmd) {
    case 'help':
      return {
        lines: [
          'Available engineering-lab commands:',
          '  whoami             Identity & specialization summary',
          '  projects           List all 5 verified engineering projects',
          '  open <slug>        Open project case study (e.g. open motonav)',
          '  lab [instrument]   Jump to Lab or specific instrument:',
          '                     pwm | uart | i2c | spi | ble | motonav | pid |',
          '                     memory | rtos | fsm | fault | lidar | tof | pcb',
          '  skills / research  Inspect stack & ICACKE 2026 Best Paper',
          '  education / certs  Academic timeline & 7 verified certifications',
          '  experience         Leadership & mentoring roles',
          '  contact / resume   Direct contact details or download PDF resume',
          '  github / linkedin  Open verified external profiles',
          '  diag               Illustrative firmware build & diagnostic dump',
          '  ls / pwd / cat     Inspect virtual lab files (cat about.md)',
          '  clear / exit       Clear output or close terminal',
        ],
        action: { type: 'none' },
      };

    case 'whoami':
      return {
        lines: [
          `${personalInfo.name}`,
          `${personalInfo.professionalTitle}`,
          `${personalInfo.status} — ${personalInfo.institution}`,
          `Location: ${personalInfo.location}`,
        ],
        action: { type: 'none' },
      };

    case 'about':
      return {
        lines: ['Navigating to #about...', personalInfo.introParagraphs[0]],
        action: { type: 'navigate', sectionId: 'about' },
      };

    case 'skills':
      return {
        lines: [
          'Verified Technical Stack:',
          ...skillCategories.map((c) => `  ${c.title}: ${c.skills.join(', ')}`),
        ],
        action: { type: 'navigate', sectionId: 'skills' },
      };

    case 'projects':
      return {
        lines: [
          'Verified Engineering Projects (run `open <slug>` to inspect):',
          ...projects.map(
            (p) =>
              `  ${p.id.padEnd(23)} ${p.title}${p.status ? ` [${p.status}]` : ''}`
          ),
        ],
        action: { type: 'navigate', sectionId: 'projects' },
      };

    case 'research':
      return {
        lines: [
          `Paper: "${researchPaper.paperTitle}"`,
          `Recognition: ${researchPaper.awardLabel} (${researchPaper.venue})`,
          `Dataset: ${researchPaper.datasetSize} | Accuracy: 97.53% | F1: 92.76% | AUC-ROC: 0.9911`,
          'Navigating to #research...',
        ],
        action: { type: 'navigate', sectionId: 'research' },
      };

    case 'experience':
      return {
        lines: [
          'Verified Leadership, Mentoring & Honors (no fabricated employment history):',
          '  - Arduino Instructor (Standards 8–10, Govt. School · IIC Council, MAKE in BVB, Atal Labs)',
          '  - MITRA Mentor (First-year Engineering Exploration project mentorship)',
          ...achievements.map((a) => `  - ${a.title} (${a.year}) — ${a.organization}`),
        ],
        action: { type: 'navigate', sectionId: 'achievements' },
      };

    case 'education':
      return {
        lines: [
          'Education Timeline:',
          ...educationEntries.map(
            (e) =>
              `  [${e.period}] ${e.institution} — ${e.program} (${e.scoreLabel}: ${e.scoreValue})`
          ),
        ],
        action: { type: 'navigate', sectionId: 'achievements' },
      };

    case 'certificates':
      return {
        lines: [
          `Verified Certifications (${certifications.length}):`,
          ...certifications.map((c, idx) => `  ${idx + 1}. ${c.name} — ${c.issuer}`),
        ],
        action: { type: 'navigate', sectionId: 'achievements' },
      };

    case 'lab': {
      if (argJoined) {
        const key = argJoined.toLowerCase();
        const instrumentId = LAB_INSTRUMENT_ALIASES[key];
        if (instrumentId) {
          return {
            lines: [`Launching Engineering Lab instrument: ${instrumentId.toUpperCase()}...`],
            action: { type: 'open-lab-instrument', instrumentId },
          };
        }
        return {
          lines: [
            `Unknown lab instrument: "${argJoined}".`,
            'Available: pwm, uart, i2c, spi, ble, motonav, pcb, pid, memory, rtos, fsm, fault, lidar, tof, edge',
          ],
          action: { type: 'none' },
          isError: true,
        };
      }
      return {
        lines: [
          'Opening Engineering Lab...',
          'Tip: run `lab spi`, `lab fault`, `lab rtos`, `lab pid`, or `lab tof` to jump straight to an instrument.',
        ],
        action: { type: 'navigate', sectionId: 'lab', target: 'lab' },
      };
    }

    case 'diag':
      return {
        lines: [
          '=== ENGINEERING LAB DIAGNOSTIC DUMP (Illustrative) ===',
          'Target Arch  : React 19 + TypeScript + Vite 8 + Three.js WebGL',
          'Lab Modules  : PWM · UART/I2C/SPI/BLE · MotoNav · PID · Memory · RTOS · FSM · Fault Injector · LiDAR · ToF',
          'Data Policy  : 100% verified portfolio facts; all lab simulations explicitly labeled',
          'Easter Egg   : Binary decode challenge -> 01000101 01000011 01000101 = "ECE"',
        ],
        action: { type: 'none' },
      };

    case 'contact':
      return {
        lines: [
          `Email:    ${personalInfo.email}`,
          `Phone:    ${personalInfo.phoneDisplay}`,
          `GitHub:   ${personalInfo.github}`,
          `LinkedIn: ${personalInfo.linkedin}`,
          'Navigating to #contact...',
        ],
        action: { type: 'navigate', sectionId: 'contact' },
      };

    case 'resume':
      return {
        lines: ['Triggering verified resume download (Shreyas_P_Wali_Resume.pdf)...'],
        action: { type: 'download-resume' },
      };

    case 'github':
      return {
        lines: [`GitHub profile: ${personalInfo.github}`],
        action: { type: 'external-url', target: personalInfo.github },
      };

    case 'linkedin':
      return {
        lines: [`LinkedIn profile: ${personalInfo.linkedin}`],
        action: { type: 'external-url', target: personalInfo.linkedin },
      };

    case 'ls':
      return {
        lines: [
          'about.md    projects/    engineering-lab/    research/    resume.pdf',
          'projects/: ' + projects.map((p) => p.id).join('  '),
        ],
        action: { type: 'none' },
      };

    case 'pwd':
      return {
        lines: ['/home/shreyas-p-wali/engineering-lab'],
        action: { type: 'none' },
      };

    case 'cat':
      if (argJoined.toLowerCase() === 'about.md') {
        return {
          lines: [
            '# Shreyas P Wali — Embedded Systems & Firmware Engineer',
            '',
            personalInfo.introParagraphs[0],
            '',
            personalInfo.introParagraphs[1],
          ],
          action: { type: 'none' },
        };
      }
      return {
        lines: [`cat: ${argJoined || '<missing file>'}: Only "about.md" is readable in this virtual lab.`],
        action: { type: 'none' },
        isError: true,
      };

    case 'open': {
      if (!argJoined) {
        return {
          lines: [
            'Usage: open <project-slug>',
            'Valid slugs: ' + projects.map((p) => p.id).join(', '),
          ],
          action: { type: 'none' },
          isError: true,
        };
      }
      const query = argJoined.toLowerCase();
      const matched = projects.find(
        (p) =>
          p.id.toLowerCase() === query ||
          p.id.toLowerCase().includes(query) ||
          p.title.toLowerCase().includes(query)
      );
      if (!matched) {
        return {
          lines: [
            `Project "${argJoined}" not found.`,
            'Try one of: ' + projects.map((p) => p.id).join(', '),
          ],
          action: { type: 'none' },
          isError: true,
        };
      }
      return {
        lines: [`Opening case study: ${matched.title}...`],
        action: { type: 'open-project', target: matched.id },
      };
    }

    case 'clear':
      return { lines: [], action: { type: 'clear' } };

    case 'exit':
      return { lines: ['Closing terminal session.'], action: { type: 'exit' } };

    default:
      return {
        lines: [
          `Command not recognized: "${rawCmd}".`,
          'Type "help" to see allowlisted engineering-lab commands.',
        ],
        action: { type: 'none' },
        isError: true,
      };
  }
}
