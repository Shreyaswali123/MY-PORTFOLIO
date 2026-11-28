import { motion } from 'motion/react';
import { educationEntries } from '../data/portfolioData';

export function EducationSection() {
  return (
    <section
      id="education"
      className="border-b border-border-subtle bg-bg-secondary/50 py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs text-accent-primary">Academic Background</p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
              Education
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              Formal engineering foundation in Electronics and Communication Engineering,
              mathematics, physics, and computer science in Hubballi, Karnataka.
            </p>
          </div>

          {/* Vertical Timeline */}
          <div className="lg:col-span-8">
            <ol className="relative space-y-6 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-px before:bg-white/[0.12]">
              {educationEntries.map((entry, index) => (
                <motion.li
                  key={entry.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.35,
                    delay: index * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="relative pl-8"
                >
                  {/* Timeline node */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-6 left-0 h-[15px] w-[15px] rounded-full border-2 ${
                      index === 0
                        ? 'border-accent-primary bg-bg-primary'
                        : 'border-white/30 bg-bg-primary'
                    }`}
                  />

                  <div className="rounded-xl border border-border-subtle bg-surface-card p-5 sm:p-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-display text-base font-semibold text-text-primary sm:text-lg">
                        {entry.institution}
                      </h3>
                      <span className="font-mono text-xs text-accent-primary tabular-nums">
                        {entry.period}
                      </span>
                    </div>

                    <p className="mt-1.5 text-sm text-text-primary/90">{entry.program}</p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-text-secondary">
                      <span className="text-text-primary tabular-nums">
                        {entry.scoreLabel}: {entry.scoreValue}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.location}</span>
                    </div>
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
