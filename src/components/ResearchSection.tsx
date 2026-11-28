import { motion } from 'motion/react';
import { Award } from 'lucide-react';
import { researchPaper } from '../data/portfolioData';
import { OctResearchIllustration } from './ProjectIllustrations';

export function ResearchSection() {
  return (
    <section
      id="research"
      className="border-b border-border-subtle bg-bg-primary py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-accent-primary">Academic Research</p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
              {researchPaper.sectionTitle}
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 font-mono text-xs text-accent-primary">
            <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{researchPaper.awardLabel}</span>
          </div>
        </div>

        {/* Distinct Research Paper Showcase Card */}
        <motion.article
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 overflow-hidden rounded-xl border border-border-subtle bg-bg-secondary"
        >
          {/* Paper Metadata Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-surface-card px-6 py-3.5 text-xs">
            <div className="flex flex-wrap items-center gap-2 font-mono text-text-primary">
              <span className="text-accent-primary">{researchPaper.awardLabel}</span>
              <span aria-hidden="true" className="text-text-secondary">·</span>
              <span className="text-text-secondary">{researchPaper.venue}</span>
            </div>
            <span className="font-mono text-text-secondary">
              {researchPaper.technologies.join(' · ')}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Paper Details */}
            <div className="p-6 sm:p-8 lg:col-span-6 lg:border-r lg:border-border-subtle">
              <p className="font-mono text-xs text-text-secondary">
                {researchPaper.projectTitle}
              </p>

              <h3 className="mt-2.5 font-display text-xl font-semibold leading-snug tracking-tight text-text-primary sm:text-2xl">
                “{researchPaper.paperTitle}”
              </h3>

              <p className="mt-4 text-sm leading-[1.75] text-text-secondary">
                {researchPaper.abstract}
              </p>

              {/* Verified Clinical Performance Metrics */}
              <div className="mt-6 grid grid-cols-2 gap-4 border-y border-border-subtle py-5">
                {researchPaper.metrics.map((metric) => (
                  <div key={metric.label}>
                    <div className="font-display text-xl font-semibold text-text-primary tabular-nums">
                      {metric.value}
                    </div>
                    <div className="mt-0.5 font-mono text-xs text-text-secondary">
                      {metric.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Technical Contributions */}
              <div className="mt-6">
                <h4 className="font-mono text-xs text-accent-primary">
                  Research &amp; Engineering Contributions
                </h4>
                <ul className="mt-3 space-y-2">
                  {researchPaper.contributions.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-text-primary/90"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#627BFF]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right OCT + Multi-Task CNN Visual */}
            <div className="flex flex-col justify-between bg-[#0D131B] p-6 sm:p-8 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-text-secondary">
                  <span>Medical Imaging &amp; Architecture</span>
                  <span>Patient-Aware Split</span>
                </div>

                <div className="mt-4 overflow-hidden rounded-lg border border-border-subtle bg-[#090D12]">
                  <OctResearchIllustration />
                </div>
              </div>

              <div className="mt-6 border-t border-border-subtle pt-4 text-xs leading-relaxed text-text-secondary">
                <p>
                  <strong className="font-medium text-text-primary">Recognition:</strong> Awarded
                  Best Paper at ICACKE 2026 hosted by GITAM University, Bengaluru.
                </p>
                <p className="mt-1.5">
                  <strong className="font-medium text-text-primary">Evaluation Rigor:</strong>{' '}
                  Evaluated on {researchPaper.datasetSize} using patient-aware splits to prevent
                  cross-patient scan leakage between training and validation folds.
                </p>
              </div>
            </div>
          </div>
        </motion.article>
      </div>
    </section>
  );
}
