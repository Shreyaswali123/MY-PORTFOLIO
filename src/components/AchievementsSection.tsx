import { motion } from 'motion/react';
import { achievements } from '../data/portfolioData';

export function AchievementsSection() {
  return (
    <section
      id="achievements"
      className="border-b border-border-subtle bg-bg-secondary/50 py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs text-accent-primary">Recognition</p>
          <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
            Achievements &amp; Honors
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {achievements.map((item, index) => (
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
                <div className="flex items-center justify-between gap-4 font-mono text-xs">
                  <span className="text-accent-primary">{item.highlight}</span>
                  <span className="text-text-secondary tabular-nums">{item.year}</span>
                </div>

                <h3 className="mt-3 font-display text-lg font-semibold text-text-primary">
                  {item.title}
                </h3>

                <p className="mt-1 font-mono text-xs text-text-secondary">
                  {item.organization}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                  {item.description}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
