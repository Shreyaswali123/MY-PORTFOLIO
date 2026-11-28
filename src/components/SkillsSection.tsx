import { motion } from 'motion/react';
import { skillCategories } from '../data/portfolioData';

export function SkillsSection() {
  return (
    <section id="skills" className="border-b border-border-subtle bg-bg-primary py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs text-accent-primary">Technical Capabilities</p>
          <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
            Hardware, Firmware &amp; Edge AI Stack
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
            Core languages, embedded platforms, wired and wireless buses, robotics middleware,
            CAD tools, and edge deployment frameworks applied across projects and research.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {skillCategories.map((category, index) => (
            <motion.article
              key={category.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.35,
                delay: index * 0.04,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="flex flex-col justify-between rounded-xl border border-border-subtle bg-surface-card p-6"
            >
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-base font-semibold text-text-primary">
                    {category.title}
                  </h3>
                  <span className="font-mono text-xs text-text-secondary tabular-nums">
                    {String(category.skills.length).padStart(2, '0')}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                  {category.summary}
                </p>
              </div>

              {/* Clean unboxed technical skill index separated by subtle hairlines/typographic rhythm */}
              <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-border-subtle pt-4">
                {category.skills.map((skill) => (
                  <li
                    key={skill}
                    className="flex items-center gap-2 font-mono text-xs text-text-primary/90"
                  >
                    <span
                      aria-hidden="true"
                      className="h-1 w-1 shrink-0 bg-accent-primary/80"
                    />
                    <span className="truncate">{skill}</span>
                  </li>
                ))}
              </ul>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
