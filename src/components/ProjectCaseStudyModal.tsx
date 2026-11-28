import { useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Link2, X } from 'lucide-react';
import { personalInfo, type ProjectItem } from '../data/portfolioData';
import { buildProjectHashPath, getBaseUrl } from '../utils/assetUrl';
import { ProjectIllustration } from './ProjectIllustrations';
import { AccessibleModal } from './motion/MotionPrimitives';

interface ProjectCaseStudyModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectCaseStudyModal({
  project,
  onClose,
}: ProjectCaseStudyModalProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const handleCopyShareUrl = async () => {
    if (!project) {
      return;
    }
    const shareUrl = `${window.location.origin}${getBaseUrl()}${buildProjectHashPath(project.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleCopySnippet = async () => {
    if (!project) {
      return;
    }
    try {
      await navigator.clipboard.writeText(project.caseStudy.illustrativeCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <AccessibleModal
      open={Boolean(project)}
      onClose={onClose}
      ariaLabelledBy="project-modal-title"
      initialFocusRef={closeBtnRef}
      overlayClassName="fixed inset-0 z-50 flex items-center justify-center bg-[#06090D]/88 p-3 backdrop-blur-sm sm:p-6"
      panelClassName="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#263544] bg-[#10161D]"
    >
      {project && (
        <div data-instrument-dark="true" className="flex max-h-[92vh] flex-col">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-[#263544] bg-[#151E28] px-6 py-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#94A3B8]">
                <span>Engineering Case Study</span>
                <span aria-hidden="true">·</span>
                <span>{project.categoryLabel}</span>
                {project.status && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-300">Status: {project.status}</span>
                  </>
                )}
              </div>
              <h2
                id="project-modal-title"
                className="mt-1.5 font-display text-lg font-semibold text-[#F1F5F9] sm:text-xl"
              >
                {project.title}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyShareUrl}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#263544] bg-[#10161D] px-3 font-mono text-xs text-[#F1F5F9] transition-colors hover:border-[#00D1FF]/50 hover:text-[#00D1FF] cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5 text-[#00D1FF]" aria-hidden="true" />
                    <span>Copy Route Link</span>
                  </>
                )}
              </button>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close project case study"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#263544] bg-[#10161D] text-[#F1F5F9] hover:border-[#00D1FF]/50 hover:text-[#00D1FF] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Scrollable Case Study Content */}
          <div className="overflow-y-auto px-6 py-6 space-y-6">
            <div className="overflow-hidden rounded-lg border border-[#263544] bg-[#0B0F14] p-3">
              <div className={project.featured ? 'aspect-[64/30]' : 'aspect-[23/11]'}>
                <ProjectIllustration variant={project.illustrationKey} />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <span className="text-[#00D1FF]">{project.technologies.join(' · ')}</span>
              <span className="text-[#94A3B8]">#/projects/{project.id}</span>
            </div>

            <div className="grid grid-cols-1 gap-5 border-t border-[#263544] pt-5 md:grid-cols-2">
              <div>
                <h3 className="font-mono text-xs text-[#00D1FF]">01. Engineering Problem</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                  {project.caseStudy.problemStatement}
                </p>
              </div>
              <div>
                <h3 className="font-mono text-xs text-[#00D1FF]">02. System Overview</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#F1F5F9]/90">
                  {project.overview}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                  {project.technicalSummary}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 border-t border-[#263544] pt-5 md:grid-cols-2">
              <div className="rounded-lg border border-[#263544] bg-[#151E28] p-4">
                <h3 className="font-mono text-xs text-[#00D1FF]">03. Hardware Architecture</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                  {project.caseStudy.hardwareArchitecture}
                </p>
              </div>
              <div className="rounded-lg border border-[#263544] bg-[#151E28] p-4">
                <h3 className="font-mono text-xs text-[#00D1FF]">04. Firmware / Software Architecture</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                  {project.caseStudy.firmwareSoftwareArchitecture}
                </p>
              </div>
            </div>

            {project.verifiedResults && (
              <div className="border-t border-[#263544] pt-5">
                <h3 className="font-mono text-xs text-[#34D399]">
                  05. Verified Specifications &amp; Results
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {project.verifiedResults.map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-lg border border-[#263544] bg-[#151E28] px-4 py-3"
                    >
                      <div className="font-display text-base font-semibold text-[#F1F5F9] tabular-nums">
                        {metric.value}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-[#94A3B8]">
                        {metric.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {project.targetCapabilities && (
              <div className="border-t border-[#263544] pt-5">
                <h3 className="font-mono text-xs text-amber-300">
                  05. Target Capabilities (In Development — Not Yet Validated)
                </h3>
                <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {project.targetCapabilities.map((cap) => (
                    <li
                      key={cap}
                      className="flex items-center gap-2.5 text-sm text-[#F1F5F9]/90"
                    >
                      <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 bg-amber-300" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 border-t border-[#263544] pt-5 md:grid-cols-2">
              <div>
                <h3 className="font-mono text-xs text-[#00D1FF]">
                  06. {project.contributionsTitle}
                </h3>
                <ul className="mt-3 space-y-2">
                  {project.contributions.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-[#F1F5F9]/90"
                    >
                      <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#00D1FF]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-mono text-xs text-[#00D1FF]">
                  07. Design Trade-Offs &amp; Testing
                </h3>
                <ul className="mt-3 space-y-2">
                  {project.caseStudy.designTradeoffs.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-[#94A3B8]"
                    >
                      <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#627BFF]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 rounded-lg border border-[#263544] bg-[#0B0F14] p-3 text-xs leading-relaxed text-[#94A3B8]">
                  <strong className="font-mono text-[#F1F5F9]">Testing: </strong>
                  {project.caseStudy.testingMethodology}
                </p>
              </div>
            </div>

            <div className="border-t border-[#263544] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-mono text-xs text-[#00D1FF]">
                    08. {project.caseStudy.illustrativeSnippetTitle}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                    {project.caseStudy.illustrativeSnippetNote}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopySnippet}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#263544] bg-[#151E28] px-2.5 font-mono text-[11px] text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
                >
                  {copiedCode ? (
                    <>
                      <Check className="h-3 w-3 text-[#34D399]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copy Snippet</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="mt-3 overflow-x-auto rounded-lg border border-[#263544] bg-[#0B0F14] p-4 font-mono text-xs leading-relaxed text-[#F1F5F9]">
                <code>{project.caseStudy.illustrativeCode}</code>
              </pre>
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#263544] bg-[#0B0F14] px-6 py-3.5">
            <a
              href={personalInfo.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#94A3B8] hover:text-[#00D1FF]"
            >
              <span>GitHub Profile (@Shreyaswali123)</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 items-center rounded-lg border border-[#263544] bg-[#151E28] px-4 text-xs font-medium text-[#F1F5F9] hover:border-[#00D1FF]/40 cursor-pointer"
            >
              Close Case Study
            </button>
          </div>
        </div>
      )}
    </AccessibleModal>
  );
}
