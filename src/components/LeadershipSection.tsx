import { motion } from 'motion/react';
import { leadershipEntries } from '../data/portfolioData';

export function LeadershipSection() {
  return (
    <section
      id="leadership"
      className="border-b border-border-subtle bg-bg-primary py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs text-accent-primary">Community &amp; Mentorship</p>
          <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
            Leadership &amp; Volunteering
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
            Teaching electronics fundamentals to school students and guiding incoming
            engineering undergraduates through project prototyping and debugging.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {leadershipEntries.map((item, index) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.35,
                delay: index * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="flex flex-col justify-between rounded-xl border border-border-subtle bg-surface-card p-6"
            >
              <div>
                <span className="font-mono text-xs text-accent-primary tabular-nums">
                  {String(index + 1).padStart(2, '0')}.
                </span>
                <h3 className="mt-2 font-display text-lg font-semibold text-text-primary">
                  {item.role}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                  {item.summary}
                </p>
              </div>

              {item.collaborations && item.collaborations.length > 0 && (
                <div className="mt-5 border-t border-border-subtle pt-4">
                  <span className="font-mono text-[11px] text-text-secondary">
                    In collaboration with:{' '}
                  </span>
                  <span className="font-mono text-xs text-text-primary">
                    {item.collaborations.join(' · ')}
                  </span>
                </div>
              )}
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
