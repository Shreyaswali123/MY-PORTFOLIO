import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  certificationFilters,
  certifications,
  type CertFilterCategory,
} from '../data/portfolioData';

export function CertificationsSection() {
  const [activeFilter, setActiveFilter] = useState<CertFilterCategory>('all');

  const visibleCerts = useMemo(() => {
    if (activeFilter === 'all') {
      return certifications;
    }
    return certifications.filter((cert) => cert.filterGroup === activeFilter);
  }, [activeFilter]);

  return (
    <section
      id="certifications"
      className="border-b border-border-subtle/80 bg-bg-primary py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-accent-primary">Continuous Learning</p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
              Verified Certifications
            </h2>
            <p className="mt-2 font-mono text-xs text-text-secondary tabular-nums">
              Showing {visibleCerts.length} of {certifications.length} completed programs
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter certifications by domain"
            className="flex flex-wrap items-center gap-1 self-start rounded-lg border border-border-subtle bg-bg-secondary p-1"
          >
            {certificationFilters.map((filter) => {
              const isSelected = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setActiveFilter(filter.id)}
                  aria-pressed={isSelected}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-surface-card text-accent-primary'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCerts.map((cert, index) => (
            <motion.article
              key={cert.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.3,
                delay: index * 0.03,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="flex flex-col justify-between rounded-xl border border-border-subtle bg-surface-card p-5 transition-colors duration-150 hover:border-accent-primary/40"
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-text-secondary">
                  <span>{cert.domain}</span>
                  <span className="tabular-nums">{String(index + 1).padStart(2, '0')}</span>
                </div>
                <h3 className="mt-2.5 font-display text-[15px] font-semibold leading-snug text-text-primary">
                  {cert.name}
                </h3>
              </div>

              <p className="mt-4 border-t border-border-subtle/70 pt-3 font-mono text-xs text-accent-primary/90">
                {cert.issuer}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
