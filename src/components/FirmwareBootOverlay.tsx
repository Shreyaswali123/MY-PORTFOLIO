import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

const BOOT_LINES = [
  '[BOOT] Initializing Engineering Lab — Shreyas P Wali...',
  '[ OK ] Embedded firmware & ESP-IDF module',
  '[ OK ] Hardware & 2-layer PCB architecture',
  '[ OK ] Robotics & FAST-LIO2 sensor fusion',
  '[ OK ] Edge AI & OCT research database',
  '[READY] System operational.',
];

const SESSION_KEY = 'shreyas_lab_boot_seen_v1';

export function FirmwareBootOverlay() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') {
      return false;
    }
    const params = new URLSearchParams(window.location.search);
    if (
      params.get('autostart') === '1' ||
      params.has('project') ||
      window.location.hash.startsWith('#/projects/') ||
      /(?:^|\/)projects\//i.test(window.location.pathname)
    ) {
      return false;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    try {
      return window.sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });

  const [shownCount, setShownCount] = useState(2);

  useEffect(() => {
    if (!visible) {
      return;
    }

    const stepTimer = window.setInterval(() => {
      setShownCount((prev) => Math.min(BOOT_LINES.length, prev + 1));
    }, 130);

    const dismissTimer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // Ignore storage restrictions
      }
      setVisible(false);
    }, 950);

    return () => {
      window.clearInterval(stepTimer);
      window.clearTimeout(dismissTimer);
    };
  }, [visible]);

  const handleSkip = () => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0F14]/96 p-5 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-xl border border-[#263544] bg-[#10161D] p-6">
            <div className="flex items-center justify-between border-b border-[#263544] pb-3">
              <span className="font-mono text-xs text-[#00D1FF]">
                ENGINEERING LAB · FIRMWARE INIT
              </span>
              <button
                type="button"
                onClick={handleSkip}
                className="rounded-md border border-[#263544] bg-[#151E28] px-2.5 py-1 font-mono text-[11px] text-[#94A3B8] hover:border-[#00D1FF]/50 hover:text-[#F1F5F9] cursor-pointer"
              >
                Skip
              </button>
            </div>

            <div className="mt-4 space-y-1.5 font-mono text-xs leading-relaxed">
              {BOOT_LINES.slice(0, shownCount).map((line) => (
                <div
                  key={line}
                  className={
                    line.startsWith('[READY]')
                      ? 'text-[#34D399]'
                      : line.startsWith('[BOOT]')
                      ? 'text-[#00D1FF]'
                      : 'text-[#F1F5F9]/90'
                  }
                >
                  {line}
                </div>
              ))}
            </div>

            <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-[#263544]">
              <motion.div
                initial={{ scaleX: 0.2 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.85, ease: 'easeOut' }}
                style={{ transformOrigin: 'left center' }}
                className="h-full w-full bg-[#00D1FF]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
