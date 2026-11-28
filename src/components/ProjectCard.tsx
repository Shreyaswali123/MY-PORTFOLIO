import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';
import { ProjectIllustration } from './ProjectIllustrations';

interface ProjectCardProps {
  project: ProjectItem;
  onSelect: (project: ProjectItem) => void;
  prominent?: boolean;
}

export function ProjectCard({ project, onSelect, prominent = false }: ProjectCardProps) {
  const isInDev = project.status === 'In Development';

  if (prominent) {
    return (
      <motion.article
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="col-span-full overflow-hidden rounded-xl border border-white/[0.1] bg-[#151E28] transition-colors duration-200 hover:border-[#00D1FF]/40"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Technical Visual Side */}
          <div className="flex flex-col justify-between border-b border-white/[0.08] bg-[#0D131B] lg:col-span-7 lg:border-r lg:border-b-0">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3">
              <span className="font-mono text-xs text-[#00D1FF]">Featured Architecture</span>
              <span className="font-mono text-xs text-[#9BA8B7]">{project.categoryLabel}</span>
            </div>
            <div className="flex flex-1 items-center justify-center p-4 sm:p-6">
              <ProjectIllustration variant={project.illustrationKey} />
            </div>
          </div>

          {/* Engineering Narrative Side */}
          <div className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-5">
            <div>
              <p className="font-mono text-xs text-[#9BA8B7]">
                {project.technologies.join(' · ')}
              </p>

              <h3 className="mt-3 font-display text-xl font-semibold leading-snug tracking-tight text-[#F3F6FA] sm:text-2xl">
                {project.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-[#9BA8B7]">
                {project.overview}
              </p>

              {/* Verified Protocol Results */}
              {project.verifiedResults && (
                <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-white/[0.08] py-4">
                  {project.verifiedResults.map((metric) => (
                    <div key={metric.label}>
                      <div className="font-display text-base font-semibold text-[#F3F6FA] tabular-nums">
                        {metric.value}
                      </div>
                      <div className="font-mono text-[11px] text-[#9BA8B7]">
                        {metric.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Highlighted Contributions */}
              <ul className="mt-5 space-y-2">
                {project.contributions.slice(0, 4).map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-[#F3F6FA]/85 sm:text-[13px]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#00D1FF]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4">
              <span className="font-mono text-xs text-[#9BA8B7]">
                {project.contributions.length} technical milestones
              </span>
              <button
                type="button"
                onClick={() => onSelect(project)}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#00D1FF]/40 bg-[#00D1FF]/10 px-4 text-xs font-semibold text-[#00D1FF] whitespace-nowrap transition-colors duration-150 hover:bg-[#00D1FF] hover:text-[#0B0F14] cursor-pointer"
              >
                <span>Inspect Architecture</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#151E28] transition-colors duration-200 hover:border-[#00D1FF]/35"
    >
      {/* Top Technical Schematic Container */}
      <div className="border-b border-white/[0.08] bg-[#0D131B]">
        <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] px-5 py-2.5">
          <span className="font-mono text-xs text-[#9BA8B7] truncate">
            {project.categoryLabel}
          </span>
          {isInDev && (
            <span className="font-mono text-xs font-medium text-amber-300 whitespace-nowrap shrink-0">
              Status: In Development
            </span>
          )}
        </div>
        <div className="aspect-[23/11] w-full p-3">
          <ProjectIllustration variant={project.illustrationKey} />
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <p className="font-mono text-xs leading-relaxed text-[#00D1FF]/90">
            {project.technologies.join(' · ')}
          </p>

          <h3 className="mt-2.5 font-display text-lg font-semibold leading-snug text-[#F3F6FA]">
            {project.title}
          </h3>

          <p className="mt-2.5 text-sm leading-relaxed text-[#9BA8B7]">
            {project.overview}
          </p>

          {/* Verified Results OR Clearly Separated Target Capabilities (In Development) */}
          {project.verifiedResults && (
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-y border-white/[0.08] py-3">
              {project.verifiedResults.map((metric) => (
                <div key={metric.label} className="min-w-[84px]">
                  <div className="font-display text-sm font-semibold text-[#F3F6FA] tabular-nums">
                    {metric.value}
                  </div>
                  <div className="font-mono text-[11px] text-[#9BA8B7]">
                    {metric.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          {project.targetCapabilities && (
            <div className="mt-4 border-y border-white/[0.08] py-3">
              <p className="font-mono text-[11px] text-amber-300">
                Target Capabilities (In Development — Not Yet Benchmarked)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#9BA8B7]">
                {project.targetCapabilities.join(' · ')}
              </p>
            </div>
          )}

          {/* Concise Contributions Preview */}
          <ul className="mt-4 space-y-1.5">
            {project.contributions.slice(0, 3).map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-xs leading-relaxed text-[#F3F6FA]/85"
              >
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1 w-1 shrink-0 bg-[#00D1FF]"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4">
          <span className="font-mono text-xs text-[#9BA8B7]">
            {isInDev ? 'Active DSP development' : `${project.contributions.length} contributions`}
          </span>
          <button
            type="button"
            onClick={() => onSelect(project)}
            aria-label={`View technical details for ${project.title}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#111820] px-3.5 text-xs font-medium text-[#F3F6FA] whitespace-nowrap transition-colors duration-150 hover:border-[#00D1FF]/50 hover:text-[#00D1FF] cursor-pointer"
          >
            <span>View Details</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
