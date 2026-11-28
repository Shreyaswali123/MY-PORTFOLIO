import { useRef } from 'react';
import { Download, X } from 'lucide-react';
import {
  achievements,
  certifications,
  educationEntries,
  leadershipEntries,
  personalInfo,
  projects,
  researchPaper,
  skillCategories,
} from '../data/portfolioData';
import { AccessibleModal } from './motion/MotionPrimitives';

interface ResumePreviewModalProps {
  open: boolean;
  onClose: () => void;
  onDownloadPdf: () => void;
}

export function ResumePreviewModal({
  open,
  onClose,
  onDownloadPdf,
}: ResumePreviewModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  return (
    <AccessibleModal
      open={open}
      onClose={onClose}
      ariaLabelledBy="resume-preview-title"
      initialFocusRef={closeBtnRef}
      overlayClassName="fixed inset-0 z-50 flex items-center justify-center bg-[#06090D]/85 p-4 backdrop-blur-sm sm:p-6"
      panelClassName="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#263544] bg-[#10161D]"
    >
      <div data-instrument-dark="true" className="flex max-h-[90vh] flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-[#263544] px-6 py-4">
          <div>
            <h2
              id="resume-preview-title"
              className="font-display text-base font-semibold text-[#F1F5F9]"
            >
              Verified Résumé Preview — {personalInfo.name}
            </h2>
            <p className="font-mono text-[11px] text-[#94A3B8]">
              ATS-friendly layout compiled directly from verified portfolio records
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onDownloadPdf}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#00D1FF] px-3.5 text-xs font-semibold text-[#0B0F14] hover:bg-[#38DCFF] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download PDF</span>
            </button>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#263544] bg-[#151E28] text-[#F1F5F9] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-6 space-y-6 text-xs leading-relaxed text-[#94A3B8]">
          <div className="border-b border-[#263544] pb-4">
            <div className="font-display text-xl font-semibold text-[#F1F5F9]">
              {personalInfo.name}
            </div>
            <div className="mt-0.5 text-sm text-[#00D1FF]">
              {personalInfo.professionalTitle}
            </div>
            <div className="mt-2 font-mono text-[11px] text-[#94A3B8]">
              {personalInfo.location} · {personalInfo.email} · {personalInfo.phoneDisplay}
            </div>
          </div>

          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#00D1FF]">
              Education
            </h3>
            <ul className="mt-2 space-y-2">
              {educationEntries.map((edu) => (
                <li key={edu.id} className="flex flex-wrap justify-between gap-2">
                  <span>
                    <strong className="text-[#F1F5F9]">{edu.institution}</strong> — {edu.program}
                  </span>
                  <span className="font-mono text-[#F1F5F9] tabular-nums">
                    {edu.scoreLabel}: {edu.scoreValue} ({edu.period})
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#00D1FF]">
              Technical Stack
            </h3>
            <ul className="mt-2 space-y-1.5">
              {skillCategories.map((cat) => (
                <li key={cat.id}>
                  <strong className="text-[#F1F5F9]">{cat.title}:</strong>{' '}
                  {cat.skills.join(', ')}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#00D1FF]">
              Engineering Projects
            </h3>
            <ul className="mt-2 space-y-3">
              {projects.map((p) => (
                <li key={p.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <strong className="text-[#F1F5F9]">
                      {p.title}
                      {p.status ? ` [${p.status}]` : ''}
                    </strong>
                    <span className="font-mono text-[10px] text-[#00D1FF]">
                      {p.technologies.join(' · ')}
                    </span>
                  </div>
                  <p className="mt-0.5">{p.overview}</p>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#00D1FF]">
              Research, Honors &amp; Certifications
            </h3>
            <p className="mt-2 text-[#F1F5F9]">
              {researchPaper.awardLabel}: &ldquo;{researchPaper.paperTitle}&rdquo; ({researchPaper.venue}) — 83,484 OCT scans, 97.53% accuracy, 92.76% F1, 0.9911 AUC-ROC.
            </p>
            <p className="mt-2">
              <strong className="text-[#F1F5F9]">Honors &amp; Leadership:</strong>{' '}
              {achievements.map((a) => `${a.title} (${a.year})`).join('; ')} ·{' '}
              {leadershipEntries.map((l) => l.role).join(' · ')}
            </p>
            <p className="mt-1.5">
              <strong className="text-[#F1F5F9]">Certifications:</strong>{' '}
              {certifications.map((c) => `${c.name} (${c.issuer})`).join(' · ')}
            </p>
          </div>
        </div>
      </div>
    </AccessibleModal>
  );
}
