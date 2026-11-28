import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  certifications,
  projects,
  skillCategories,
} from '../data/portfolioData';

interface KnowledgeGraphSectionProps {
  onOpenProject: (projectId: string) => void;
}

const NODE_POSITIONS: Record<string, { x: number; y: number }> = {
  programming: { x: 112, y: 74 },
  embedded: { x: 468, y: 74 },
  protocols: { x: 516, y: 175 },
  robotics: { x: 468, y: 276 },
  tools: { x: 112, y: 276 },
  'ai-edge': { x: 64, y: 175 },
};

export function KnowledgeGraphSection({ onOpenProject }: KnowledgeGraphSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(skillCategories[1].id);
  const [viewMode, setViewMode] = useState<'graph' | 'list'>('graph');

  const selectedCategory =
    skillCategories.find((c) => c.id === selectedId) ?? skillCategories[0];

  const relatedProjects = projects.filter((p) =>
    selectedCategory.relatedProjectIds.includes(p.id)
  );
  const relatedCerts = certifications.filter((c) =>
    selectedCategory.relatedCertIds.includes(c.id)
  );

  return (
    <section
      id="skills"
      className="border-b border-border-subtle/80 bg-bg-primary py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-accent-primary">Interactive Technical Knowledge Graph</p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
              Embedded Systems Engineering Stack
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
              Select any domain node to inspect verified skills, connected engineering projects, and matching credentials — with zero arbitrary skill percentages.
            </p>
          </div>

          <div
            role="group"
            aria-label="Toggle skills view mode"
            className="flex items-center gap-1 self-start rounded-lg border border-border-subtle bg-bg-secondary p-1"
          >
            <button
              type="button"
              onClick={() => setViewMode('graph')}
              aria-pressed={viewMode === 'graph'}
              className={`rounded-md px-3 py-1.5 font-mono text-xs whitespace-nowrap cursor-pointer ${
                viewMode === 'graph'
                  ? 'bg-surface-card text-accent-primary'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Knowledge Graph
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              className={`rounded-md px-3 py-1.5 font-mono text-xs whitespace-nowrap cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-surface-card text-accent-primary'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Accessible Grid
            </button>
          </div>
        </div>

        {viewMode === 'graph' ? (
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Interactive Radial SVG Knowledge Graph */}
            <div className="rounded-xl border border-border-subtle bg-bg-secondary p-5 lg:col-span-7">
              <svg
                viewBox="0 0 580 350"
                className="w-full h-auto"
                role="img"
                aria-label="Interactive Embedded Systems Engineering knowledge graph connecting 6 technical domains"
              >
                {/* Connections from Center Hub to 6 Domain Nodes */}
                {skillCategories.map((cat) => {
                  const pos = NODE_POSITIONS[cat.id];
                  const isSelected = cat.id === selectedCategory.id;
                  return (
                    <line
                      key={`edge-${cat.id}`}
                      x1="290"
                      y1="175"
                      x2={pos.x}
                      y2={pos.y}
                      stroke={isSelected ? '#00D1FF' : '#263544'}
                      strokeWidth={isSelected ? 2.2 : 1.2}
                    />
                  );
                })}

                {/* Central Hub */}
                <g>
                  <circle cx="290" cy="175" r="64" fill="#151E28" stroke="#00D1FF" strokeWidth="1.6" />
                  <circle cx="290" cy="175" r="56" fill="none" stroke="rgba(0,209,255,0.22)" strokeDasharray="4 4" />
                  <text x="290" y="168" textAnchor="middle" fill="#F1F5F9" fontFamily="Sora, sans-serif" fontSize="11.5" fontWeight="600">
                    Embedded
                  </text>
                  <text x="290" y="184" textAnchor="middle" fill="#00D1FF" fontFamily="Sora, sans-serif" fontSize="11" fontWeight="600">
                    Systems
                  </text>
                  <text x="290" y="199" textAnchor="middle" fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="8">
                    CORE HUB
                  </text>
                </g>

                {/* Domain Nodes */}
                {skillCategories.map((cat) => {
                  const pos = NODE_POSITIONS[cat.id];
                  const isSelected = cat.id === selectedCategory.id;
                  const shortLabel =
                    cat.id === 'protocols'
                      ? 'Protocols'
                      : cat.id === 'robotics'
                      ? 'Robotics & ROS'
                      : cat.id === 'tools'
                      ? 'CAD & Tools'
                      : cat.title;

                  return (
                    <g
                      key={cat.id}
                      onClick={() => setSelectedId(cat.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={pos.x - 56}
                        y={pos.y - 24}
                        width="112"
                        height="48"
                        rx="8"
                        fill={isSelected ? '#151E28' : '#0B0F14'}
                        stroke={isSelected ? '#00D1FF' : '#263544'}
                        strokeWidth={isSelected ? 1.8 : 1.1}
                      />
                      <text
                        x={pos.x}
                        y={pos.y - 3}
                        textAnchor="middle"
                        fill={isSelected ? '#00D1FF' : '#F1F5F9'}
                        fontFamily="Sora, sans-serif"
                        fontSize="10"
                        fontWeight="600"
                      >
                        {shortLabel}
                      </text>
                      <text
                        x={pos.x}
                        y={pos.y + 13}
                        textAnchor="middle"
                        fill="#94A3B8"
                        fontFamily="JetBrains Mono, monospace"
                        fontSize="8.5"
                      >
                        {cat.skills.length} skills
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Keyboard-accessible domain node buttons */}
              <div
                role="group"
                aria-label="Select technical domain node"
                className="mt-4 flex flex-wrap gap-1.5 border-t border-border-subtle pt-4"
              >
                {skillCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedId(cat.id)}
                    aria-pressed={cat.id === selectedCategory.id}
                    className={`rounded-md px-2.5 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                      cat.id === selectedCategory.id
                        ? 'bg-accent-primary/15 text-accent-primary'
                        : 'text-text-secondary hover:bg-white/[0.04] hover:text-text-primary'
                    }`}
                  >
                    {cat.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Selected Domain Inspector */}
            <div className="flex flex-col justify-between rounded-xl border border-border-subtle bg-surface-card p-6 lg:col-span-5">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-text-primary">
                    {selectedCategory.title}
                  </h3>
                  <span className="font-mono text-xs text-accent-primary tabular-nums">
                    {selectedCategory.skills.length} verified skills
                  </span>
                </div>
                <p className="mt-2 text-sm text-text-secondary">{selectedCategory.summary}</p>

                {/* Verified Skills List */}
                <div className="mt-5 border-t border-border-subtle pt-4">
                  <div className="font-mono text-[11px] text-accent-primary">Verified Capabilities</div>
                  <ul className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2">
                    {selectedCategory.skills.map((skill) => (
                      <li
                        key={skill}
                        className="flex items-center gap-2 font-mono text-xs text-text-primary"
                      >
                        <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 bg-accent-primary" />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Associated Projects */}
                {relatedProjects.length > 0 && (
                  <div className="mt-5 border-t border-border-subtle pt-4">
                    <div className="font-mono text-[11px] text-text-secondary">
                      Applied in Engineering Projects
                    </div>
                    <div className="mt-2 space-y-2">
                      {relatedProjects.map((project) => (
                        <button
                          key={project.id}
                          type="button"
                          onClick={() => onOpenProject(project.id)}
                          className="flex w-full items-center justify-between rounded-lg border border-border-subtle bg-bg-secondary px-3.5 py-2.5 text-left text-xs text-text-primary transition-colors hover:border-accent-primary/50 hover:text-accent-primary cursor-pointer"
                        >
                          <span className="truncate font-medium">{project.title}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Supporting Credentials */}
              {relatedCerts.length > 0 && (
                <div className="mt-5 border-t border-border-subtle pt-4">
                  <div className="font-mono text-[11px] text-text-secondary">
                    Supporting Certifications
                  </div>
                  <p className="mt-1.5 font-mono text-xs leading-relaxed text-text-primary/85">
                    {relatedCerts.map((c) => `${c.name} (${c.issuer})`).join(' · ')}
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Accessible Full Structured Grid View */
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {skillCategories.map((category) => (
              <article
                key={category.id}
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
                <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-border-subtle pt-4">
                  {category.skills.map((skill) => (
                    <li
                      key={skill}
                      className="flex items-center gap-2 font-mono text-xs text-text-primary/90"
                    >
                      <span aria-hidden="true" className="h-1 w-1 shrink-0 bg-accent-primary" />
                      <span className="truncate">{skill}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
