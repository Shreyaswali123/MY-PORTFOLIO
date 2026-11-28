import { motion } from 'motion/react';
import {
  aboutHighlights,
  enjoyBuildingItems,
  personalInfo,
} from '../data/portfolioData';

export function AboutSection() {
  return (
    <section id="about" className="border-b border-border-subtle bg-bg-secondary/60 py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Narrative Column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <p className="font-mono text-xs text-accent-primary">About</p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
              Beyond the Code. Into the Hardware.
            </h2>

            <div className="mt-6 space-y-4 text-[15px] leading-[1.75] text-text-secondary">
              {personalInfo.introParagraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>

            {/* Structured Engineering Focus Points */}
            <ul className="mt-8 space-y-3 border-t border-border-subtle pt-6">
              {aboutHighlights.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-sm leading-relaxed text-text-primary/90"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 bg-accent-primary"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Right Column: What I Enjoy Building */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-6"
          >
            <div>
              <h3 className="font-display text-lg font-semibold text-text-primary">
                What I Enjoy Building
              </h3>
              <p className="mt-1.5 text-sm text-text-secondary">
                Systems spanning circuit boards, firmware buses, sensor fusion, and edge inference.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {enjoyBuildingItems.map((item) => (
                  <article
                    key={item.index}
                    className="flex flex-col justify-between rounded-xl border border-border-subtle bg-surface-card p-5 transition-colors duration-150 hover:border-accent-primary/35"
                  >
                    <div>
                      <span className="font-mono text-xs text-accent-primary tabular-nums">
                        {item.index}.
                      </span>
                      <h4 className="mt-2 font-display text-[15px] font-semibold leading-snug text-text-primary">
                        {item.title}
                      </h4>
                      <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                        {item.description}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* Grounded Academic Profile Strip */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-5 text-xs text-text-secondary">
              <div>
                <span className="font-mono text-text-primary">Current Program</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>{personalInfo.status}</span>
              </div>
              <span className="font-mono text-accent-primary">{personalInfo.location}</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
