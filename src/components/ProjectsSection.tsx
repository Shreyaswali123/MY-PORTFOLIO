import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bluetooth,
  BluetoothOff,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Navigation,
  Send,
} from 'lucide-react';
import {
  personalInfo,
  projectCategories,
  projects,
  type ProjectCategoryId,
  type ProjectItem,
} from '../data/portfolioData';
import { filterProjects } from '../utils/portfolioLogic';
import { MOTONAV_DEMO_MANEUVERS } from '../utils/engineeringSim';
import { ProjectIllustration } from './ProjectIllustrations';
import { SpotlightCard } from './motion/MotionPrimitives';

interface ProjectsSectionProps {
  onOpenProject: (projectId: string) => void;
  onEnterLab: () => void;
}

/**
 * Flagship MotoNav Interactive Product Showcase:
 * lets visitors test BLE connect -> 62B route transfer -> phone disconnect -> standalone GNSS
 * right inside the featured showcase while preserving every verified project detail.
 */
function FlagshipMotoNavShowcase({
  project,
  onOpenProject,
  onEnterLab,
}: {
  project: ProjectItem;
  onOpenProject: (projectId: string) => void;
  onEnterLab: () => void;
}) {
  const [phase, setPhase] = useState<'idle' | 'connected' | 'synced' | 'standalone'>('synced');
  const [stepIdx, setStepIdx] = useState(0);

  const currentManeuver = MOTONAV_DEMO_MANEUVERS[stepIdx] ?? MOTONAV_DEMO_MANEUVERS[0];

  const handleAdvanceRoute = () => {
    setStepIdx((prev) => (prev + 1) % MOTONAV_DEMO_MANEUVERS.length);
  };

  return (
    <SpotlightCard
      enableTilt={false}
      className="col-span-full rounded-xl border border-accent-primary/35 bg-surface-card"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Flagship Interactive Handlebar Display & Protocol Preview */}
        <div
          data-instrument-dark="true"
          className="flex flex-col justify-between border-b border-border-subtle bg-[#09111B] lg:col-span-7 lg:border-r lg:border-b-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263544] px-5 py-3">
            <span className="font-mono text-xs font-medium text-[#00D1FF]">
              Flagship System Showcase · Interactive Preview
            </span>
            <span className="font-mono text-xs text-[#94A3B8]">
              {project.categoryLabel}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-12 sm:items-center">
            {/* Compact Handlebar OLED Display Unit */}
            <div className="rounded-xl border-2 border-[#263544] bg-[#040911] p-4 sm:col-span-6">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-[#94A3B8]">ESP32-S3 OLED</span>
                <span
                  className={
                    phase === 'standalone'
                      ? 'text-[#34D399]'
                      : phase === 'synced'
                        ? 'text-[#00D1FF]'
                        : 'text-[#F59E0B]'
                  }
                >
                  {phase === 'standalone'
                    ? 'BLE OFF · GNSS ACTIVE'
                    : phase === 'synced'
                      ? '62B CRC OK · ACK'
                      : phase === 'connected'
                        ? 'BLE LINKED'
                        : 'STANDBY'}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-3 rounded-lg border border-[#1E2E40] bg-[#0A131E] p-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#00D1FF]/40 bg-[#00D1FF]/10 text-[#00D1FF]">
                  <Navigation className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] text-[#34D399]">
                    {phase === 'idle' || phase === 'connected'
                      ? 'Awaiting 62B Route Payload'
                      : currentManeuver.gpsLabel}
                  </p>
                  <p className="mt-0.5 truncate font-display text-xs font-semibold text-[#F1F5F9]">
                    {phase === 'idle' || phase === 'connected'
                      ? 'Pair Android App & Transfer Route'
                      : currentManeuver.instruction}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setPhase('connected')}
                  className={`inline-flex items-center gap-1 rounded border px-2 py-1 font-mono text-[10px] cursor-pointer ${
                    phase === 'connected'
                      ? 'border-[#00D1FF] bg-[#00D1FF]/15 text-[#00D1FF]'
                      : 'border-[#263544] bg-[#0E1621] text-[#94A3B8] hover:text-[#F1F5F9]'
                  }`}
                >
                  <Bluetooth className="h-3 w-3" aria-hidden="true" />
                  <span>1. Connect</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPhase('synced');
                    setStepIdx(0);
                  }}
                  className={`inline-flex items-center gap-1 rounded border px-2 py-1 font-mono text-[10px] cursor-pointer ${
                    phase === 'synced'
                      ? 'border-[#00D1FF] bg-[#00D1FF]/15 text-[#00D1FF]'
                      : 'border-[#263544] bg-[#0E1621] text-[#94A3B8] hover:text-[#F1F5F9]'
                  }`}
                >
                  <Send className="h-3 w-3" aria-hidden="true" />
                  <span>2. Sync 62B</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPhase('standalone')}
                  className={`inline-flex items-center gap-1 rounded border px-2 py-1 font-mono text-[10px] cursor-pointer ${
                    phase === 'standalone'
                      ? 'border-[#34D399] bg-[#34D399]/15 text-[#34D399]'
                      : 'border-[#263544] bg-[#0E1621] text-[#94A3B8] hover:text-[#F1F5F9]'
                  }`}
                >
                  <BluetoothOff className="h-3 w-3" aria-hidden="true" />
                  <span>3. Drop Phone</span>
                </button>
                {(phase === 'synced' || phase === 'standalone') && (
                  <button
                    type="button"
                    onClick={handleAdvanceRoute}
                    className="inline-flex items-center gap-1 rounded border border-[#263544] bg-[#151E28] px-2 py-1 font-mono text-[10px] text-[#E2E8F0] hover:border-[#00D1FF]/50 cursor-pointer"
                  >
                    <span>Next Turn</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* Architecture Diagram */}
            <div className="sm:col-span-6">
              <ProjectIllustration variant={project.illustrationKey} />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#263544] bg-[#0D1622] px-5 py-2.5 font-mono text-[11px] text-[#94A3B8]">
            <span>Verified transfer: 62 bytes · 4 GPS points · 3 maneuvers · CRC16 + ACK</span>
            <button
              type="button"
              onClick={onEnterLab}
              className="text-[#00D1FF] hover:underline cursor-pointer"
            >
              Open Full Simulator →
            </button>
          </div>
        </div>

        {/* Right: Engineering Narrative & Verified Metrics */}
        <div className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-5">
          <div>
            <p className="font-mono text-xs text-accent-primary">
              {project.technologies.join(' · ')}
            </p>

            <h3 className="mt-2.5 font-display text-xl font-semibold leading-snug tracking-tight text-text-primary sm:text-2xl">
              {project.title}
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              {project.overview}
            </p>

            {project.verifiedResults && (
              <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-border-subtle py-4">
                {project.verifiedResults.map((metric) => (
                  <div key={metric.label}>
                    <div className="font-display text-base font-semibold text-text-primary tabular-nums">
                      {metric.value}
                    </div>
                    <div className="font-mono text-[11px] text-text-secondary">
                      {metric.label}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <ul className="mt-5 space-y-2">
              {project.contributions.slice(0, 4).map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs leading-relaxed text-text-primary/85 sm:text-[13px]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-primary"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-border-subtle pt-4">
            <span className="font-mono text-xs text-text-secondary">
              #/projects/{project.id}
            </span>
            <button
              type="button"
              onClick={() => onOpenProject(project.id)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-accent-primary px-4 text-xs font-semibold text-[#061018] whitespace-nowrap transition-opacity hover:opacity-90 cursor-pointer"
            >
              <span>Inspect Case Study</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </SpotlightCard>
  );
}

function EditorialProjectCard({
  project,
  wide,
  onOpenProject,
}: {
  project: ProjectItem;
  wide: boolean;
  onOpenProject: (projectId: string) => void;
}) {
  const isInDev = project.status === 'In Development';

  return (
    <SpotlightCard
      className={`flex flex-col rounded-xl border border-border-subtle bg-surface-card transition-colors duration-200 hover:border-accent-primary/45 ${
        wide ? 'lg:col-span-7' : 'lg:col-span-5'
      }`}
    >
      {/* Technical Schematic Header */}
      <div data-instrument-dark="true" className="border-b border-border-subtle bg-[#0B121C]">
        <div className="flex items-center justify-between gap-2 border-b border-[#263544]/80 px-5 py-2.5">
          <span className="truncate font-mono text-xs text-[#94A3B8]">
            {project.categoryLabel}
          </span>
          {isInDev && (
            <span className="shrink-0 font-mono text-xs font-medium text-amber-300 whitespace-nowrap">
              Status: In Development
            </span>
          )}
        </div>
        <div className={`w-full p-3.5 ${wide ? 'aspect-[24/10]' : 'aspect-[20/11]'}`}>
          <ProjectIllustration variant={project.illustrationKey} />
        </div>
      </div>

      {/* Editorial Body */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <p className="font-mono text-xs leading-relaxed text-accent-primary">
            {project.technologies.join(' · ')}
          </p>

          <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-text-primary sm:text-xl">
            {project.title}
          </h3>

          <p className="mt-2.5 text-sm leading-relaxed text-text-secondary">
            {project.overview}
          </p>

          {project.verifiedResults && (
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-y border-border-subtle py-3">
              {project.verifiedResults.map((metric) => (
                <div key={metric.label} className="min-w-[82px]">
                  <div className="font-display text-sm font-semibold text-text-primary tabular-nums">
                    {metric.value}
                  </div>
                  <div className="font-mono text-[11px] text-text-secondary">
                    {metric.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          {project.targetCapabilities && (
            <div className="mt-4 border-y border-border-subtle py-3">
              <p className="font-mono text-[11px] text-status-dev">
                Target Capabilities (In Development — Not Yet Benchmarked)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                {project.targetCapabilities.join(' · ')}
              </p>
            </div>
          )}

          <ul className="mt-4 space-y-1.5">
            {project.contributions.slice(0, wide ? 4 : 3).map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-xs leading-relaxed text-text-primary/85"
              >
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-accent-primary"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-border-subtle pt-4">
          <span className="font-mono text-xs text-text-secondary">
            {isInDev ? 'Active DSP development' : `${project.contributions.length} milestones`}
          </span>
          <button
            type="button"
            onClick={() => onOpenProject(project.id)}
            aria-label={`View technical details for ${project.title}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-secondary px-3.5 text-xs font-medium text-text-primary whitespace-nowrap transition-colors duration-150 hover:border-accent-primary hover:text-accent-primary cursor-pointer"
          >
            <span>Open Case Study</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </SpotlightCard>
  );
}

export function ProjectsSection({
  onOpenProject,
  onEnterLab,
}: ProjectsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategoryId>('all');

  const visibleProjects = useMemo(
    () => filterProjects(projects, activeCategory),
    [activeCategory]
  );

  const flagshipProject = visibleProjects.find((p) => p.featured);
  const secondaryProjects = visibleProjects.filter((p) => !p.featured);

  return (
    <section
      id="projects"
      className="border-b border-border-subtle/80 bg-bg-secondary/60 py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
        {/* Section Header + Filter Controls */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-accent-primary">
              Featured Engineering Case Studies
            </p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
              Embedded Systems, Robotics &amp; Edge AI Projects
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
              Systems engineered across 2-layer PCB layout, register-level microcontroller firmware,
              BLE/GATT wireless protocols, LiDAR–IMU sensor fusion, mmWave radar DSP, and edge vision.
              Every project opens at a dedicated shareable route (<code className="font-mono text-xs text-accent-primary">#/projects/&lt;id&gt;</code>).
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
            <div
              role="group"
              aria-label="Filter projects by engineering domain"
              className="flex flex-wrap items-center gap-1 rounded-lg border border-border-subtle bg-bg-primary p-1"
            >
              {projectCategories.map((category) => {
                const isSelected = activeCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setActiveCategory(category.id)}
                    aria-pressed={isSelected}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? 'bg-surface-card text-accent-primary'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onEnterLab}
                className="inline-flex items-center gap-1.5 font-mono text-xs text-accent-primary transition-colors hover:underline cursor-pointer"
              >
                <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Launch Engineering Lab</span>
              </button>

              <a
                href={personalInfo.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-text-secondary transition-colors hover:text-accent-primary"
              >
                <span>GitHub Profile</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Project Count Context */}
        <p
          className="mt-6 font-mono text-xs text-text-secondary tabular-nums"
          data-testid="projects-count"
        >
          Showing {visibleProjects.length} of {projects.length} projects
        </p>

        {/* Varied Editorial Bento Grid */}
        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {flagshipProject && (
            <FlagshipMotoNavShowcase
              project={flagshipProject}
              onOpenProject={onOpenProject}
              onEnterLab={onEnterLab}
            />
          )}

          {secondaryProjects.map((project, idx) => {
            // Alternating asymmetric bento rhythm: Row 1 (7 / 5), Row 2 (5 / 7)
            const wide =
              secondaryProjects.length === 1
                ? true
                : idx % 4 === 0 || idx % 4 === 3;
            return (
              <EditorialProjectCard
                key={project.id}
                project={project}
                wide={wide}
                onOpenProject={onOpenProject}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
