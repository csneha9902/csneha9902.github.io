import { useState } from 'react';
import { SYSTEMS, type EvidenceSlot, type SystemProject } from '../data/portfolioData';
import { hudAudio } from '../utils/audio';
import { CornerBrackets } from './CornerBrackets';

interface SystemsViewProps {
  selectedId: string;
  onSelectId: (id: string) => void;
  onInspectEvidence: (project: SystemProject, slot: EvidenceSlot, previewUrl?: string) => void;
}

export function SystemsView({
  selectedId,
  onSelectId,
  onInspectEvidence,
}: SystemsViewProps) {
  const [viewMode, setViewMode] = useState<'single' | 'grid'>('single');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const [localPreviews, setLocalPreviews] = useState<Record<string, string>>({});

  const project = SYSTEMS.find((s) => s.id === selectedId) ?? SYSTEMS[0];

  const filteredSystems =
    categoryFilter === 'all'
      ? SYSTEMS
      : SYSTEMS.filter((s) => s.category === categoryFilter);

  const handleCopyCommand = async (cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCmd(cmd);
      hudAudio.playConfirm();
      setTimeout(() => setCopiedCmd(null), 1800);
    } catch {
      hudAudio.playClick();
    }
  };

  const handleFilePreview = (slotId: string, file: File | undefined) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setLocalPreviews((prev) => ({ ...prev, [slotId]: url }));
    hudAudio.playConfirm();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <p className="panel-kicker" style={{ margin: 0, textAlign: 'left' }}>
          SYSTEMS &amp; REPOSITORIES // {SYSTEMS.length} PRODUCTION-GRADE PROJECTS
        </p>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={viewMode === 'single' ? 'hud-btn' : 'hud-btn-ghost'}
            style={{ padding: '5px 12px', fontSize: '0.88rem' }}
            onClick={() => {
              hudAudio.playClick();
              setViewMode('single');
            }}
          >
            SYSTEM INSPECTOR
          </button>
          <button
            type="button"
            className={viewMode === 'grid' ? 'hud-btn' : 'hud-btn-ghost'}
            style={{ padding: '5px 12px', fontSize: '0.88rem' }}
            onClick={() => {
              hudAudio.playClick();
              setViewMode('grid');
            }}
          >
            ALL SYSTEMS GRID
          </button>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: 'ALL (6)' },
              { id: 'systems', label: 'STORAGE & CONSENSUS' },
              { id: 'security', label: 'SECURITY & FORENSICS' },
              { id: 'ml-infra', label: 'ML INFRA' },
              { id: 'research', label: 'NEURO SNN' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                className="hud-mono"
                onClick={() => {
                  hudAudio.playClick();
                  setCategoryFilter(cat.id);
                }}
                style={{
                  padding: '4px 10px',
                  fontSize: '0.72rem',
                  border: `1px solid ${categoryFilter === cat.id ? 'var(--accent)' : 'var(--border)'}`,
                  background: categoryFilter === cat.id ? 'var(--accent-tint)' : 'transparent',
                  color: categoryFilter === cat.id ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '14px',
            }}
          >
            {filteredSystems.map((sys) => (
              <article
                key={sys.id}
                className="hud-brackets"
                style={{
                  padding: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '12px',
                  background: 'rgba(8, 8, 12, 0.85)',
                }}
              >
                <CornerBrackets />
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '8px',
                    }}
                  >
                    <span className="hud-mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {sys.code} · {sys.primaryLang}
                    </span>
                    <span className="hud-mono" style={{ fontSize: '0.68rem', color: 'var(--green)' }}>
                      {sys.evidenceSlots.length} SCREENSHOT SLOTS
                    </span>
                  </div>

                  <h3 className="hud-card-title" style={{ fontSize: '1.35rem' }}>
                    {sys.name}
                  </h3>
                  <p style={{ margin: '0 0 8px', fontSize: '0.88rem', color: 'var(--text)' }}>
                    {sys.subtitle}
                  </p>
                  <p style={{ margin: '0 0 10px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {sys.brief}
                  </p>

                  <div
                    className="hud-mono"
                    style={{
                      padding: '8px 10px',
                      border: '1px solid var(--border-subtle)',
                      background: 'rgba(255,255,255,0.02)',
                      fontSize: '0.72rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <strong style={{ color: 'var(--accent)' }}>{sys.metrics[0]?.label}:</strong>{' '}
                    {sys.metrics[0]?.value}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="hud-btn"
                    style={{ flex: 1, padding: '6px 10px', fontSize: '0.88rem' }}
                    onClick={() => {
                      hudAudio.playConfirm();
                      onSelectId(sys.id);
                      setViewMode('single');
                    }}
                  >
                    OPEN INSPECTOR
                  </button>
                  <a
                    href={sys.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hud-btn-ghost"
                    style={{ padding: '6px 10px', fontSize: '0.88rem' }}
                  >
                    REPO
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : (
        /* Single System Inspector matching Figma 5:1621 */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Quick Switcher across the 6 repos */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {SYSTEMS.map((sys) => {
              const active = sys.id === project.id;
              return (
                <button
                  key={sys.id}
                  type="button"
                  className="hud-mono"
                  onClick={() => {
                    hudAudio.playTabSwitch();
                    onSelectId(sys.id);
                  }}
                  style={{
                    padding: '5px 10px',
                    fontSize: '0.74rem',
                    border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                    background: active ? 'var(--accent)' : 'rgba(255,255,255,0.03)',
                    color: active ? '#020203' : 'var(--text-secondary)',
                    fontWeight: active ? 600 : 400,
                  }}
                >
                  {sys.code} {sys.name}
                </button>
              );
            })}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(260px, 0.95fr) minmax(300px, 1.35fr)',
              gap: '16px',
              alignItems: 'start',
            }}
            className="system-inspector-grid"
          >
            {/* Left Column: Details, Stack, Problem & Architecture */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="hud-card" style={{ padding: 0 }}>
                <div className="hud-section-bar">
                  <span>DETAILS</span>
                  <span className="hud-mono" style={{ fontSize: '0.72rem' }}>
                    {project.code}
                  </span>
                </div>
                <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div>
                    <div className="hud-field-label">SYSTEM NAME</div>
                    <div className="hud-field-value" style={{ fontSize: '1.45rem' }}>
                      {project.name}
                    </div>
                  </div>
                  <div>
                    <div className="hud-field-label">SUBTITLE</div>
                    <div style={{ fontSize: '0.92rem', color: 'var(--text)' }}>{project.subtitle}</div>
                  </div>
                  <div>
                    <div className="hud-field-label">VERIFICATION STATUS</div>
                    <div className="hud-mono" style={{ fontSize: '0.76rem', color: 'var(--green)' }}>
                      {project.status}
                    </div>
                  </div>
                </div>
              </div>

              <div className="hud-card" style={{ padding: 0 }}>
                <div className="hud-section-bar">
                  <span>TECHNOLOGIES</span>
                </div>
                <div
                  style={{
                    padding: '12px 14px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '6px',
                  }}
                >
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="hud-mono"
                      style={{
                        padding: '4px 9px',
                        fontSize: '0.74rem',
                        border: '1px solid var(--accent-dim)',
                        background: 'var(--accent-tint)',
                        color: 'var(--text)',
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="hud-card">
                <h4 className="hud-card-title">PROBLEM &amp; ARCHITECTURE</h4>
                <p style={{ margin: '0 0 8px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {project.problem}
                </p>
                <p style={{ margin: '0 0 10px', fontSize: '0.86rem', color: 'var(--text)' }}>
                  {project.architectureSummary}
                </p>
                <ol
                  className="hud-mono"
                  style={{
                    margin: 0,
                    paddingLeft: '18px',
                    fontSize: '0.72rem',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}
                >
                  {project.pipelineSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Right Column: File Explorer (Screenshot Evidence Slots) + Benchmarks + ADRs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* File Explorer Box matching Figma 5:1621 */}
              <div className="hud-brackets" style={{ background: 'rgba(3,3,6,0.92)' }}>
                <CornerBrackets />
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '6px 12px',
                    background: 'var(--accent-tint)',
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 800,
                      letterSpacing: '0.08em',
                      color: 'var(--accent)',
                    }}
                  >
                    FILE EXPLORER // EVIDENCE &amp; SCREENSHOT SLOTS
                  </span>
                  <span className="hud-mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                    /PROJECTS/{project.id.toUpperCase()}/EVIDENCE
                  </span>
                </div>

                <div style={{ padding: '12px 14px' }}>
                  <p
                    className="hud-mono"
                    style={{
                      margin: '0 0 10px',
                      fontSize: '0.72rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    STATUS: AWAITING LOCAL TEST SCREENSHOTS — CLICK ANY SLOT TO INSPECT COMMAND OR ATTACH A LOCAL PNG PREVIEW.
                  </p>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                      gap: '10px',
                    }}
                  >
                    {project.evidenceSlots.map((slot) => {
                      const previewUrl = localPreviews[slot.id] ?? slot.imageSrc;
                      return (
                        <div
                          key={slot.id}
                          style={{
                            border: '1px solid var(--border)',
                            background: 'rgba(255,255,255,0.02)',
                            padding: '10px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                          }}
                        >
                          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                            <button
                              type="button"
                              onClick={() => {
                                hudAudio.playClick();
                                onInspectEvidence(project, slot, previewUrl);
                              }}
                              style={{
                                width: '44px',
                                height: '44px',
                                flexShrink: 0,
                                border: '1px solid var(--accent-dim)',
                                background: previewUrl ? '#000' : 'var(--accent-tint)',
                                color: 'var(--accent)',
                                display: 'grid',
                                placeItems: 'center',
                                padding: 0,
                                overflow: 'hidden',
                              }}
                              title="Inspect evidence slot"
                            >
                              {previewUrl ? (
                                <img
                                  src={previewUrl}
                                  alt={slot.caption}
                                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                              ) : (
                                <span className="hud-mono" style={{ fontSize: '0.65rem' }}>
                                  IMG
                                </span>
                              )}
                            </button>
                            <div style={{ minWidth: 0 }}>
                              <div
                                className="hud-mono"
                                style={{
                                  fontSize: '0.74rem',
                                  color: 'var(--text)',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {slot.filename}
                              </div>
                              <div
                                className="hud-mono"
                                style={{
                                  fontSize: '0.66rem',
                                  color: previewUrl ? 'var(--green)' : 'var(--accent)',
                                }}
                              >
                                {previewUrl ? 'PREVIEW ATTACHED' : 'SLOT READY · PENDING TEST'}
                              </div>
                            </div>
                          </div>

                          <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                            {slot.caption}
                          </p>

                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className="hud-link-btn hud-mono"
                              style={{
                                fontSize: '0.68rem',
                                border: '1px solid var(--border)',
                                padding: '3px 7px',
                              }}
                              onClick={() => {
                                hudAudio.playClick();
                                onInspectEvidence(project, slot, previewUrl);
                              }}
                            >
                              VIEW SPEC
                            </button>
                            <label
                              className="hud-link-btn hud-mono"
                              style={{
                                fontSize: '0.68rem',
                                border: '1px solid var(--border)',
                                padding: '3px 7px',
                                cursor: 'pointer',
                              }}
                            >
                              ATTACH PNG
                              <input
                                type="file"
                                accept="image/*"
                                style={{ display: 'none' }}
                                onChange={(e) => handleFilePreview(slot.id, e.target.files?.[0])}
                              />
                            </label>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Measured Benchmarks */}
              <div className="hud-card">
                <h4 className="hud-card-title">MEASURED BENCHMARKS &amp; RESULTS</h4>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                    gap: '8px',
                  }}
                >
                  {project.metrics.map((m) => (
                    <div
                      key={m.label}
                      style={{
                        border: '1px solid var(--border-subtle)',
                        padding: '8px 10px',
                        background: 'rgba(255,255,255,0.02)',
                      }}
                    >
                      <div className="hud-mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                        {m.label}
                      </div>
                      <div
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontWeight: 800,
                          fontSize: '1.25rem',
                          color: 'var(--green)',
                          letterSpacing: '0.04em',
                        }}
                      >
                        {m.value}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{m.detail}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Architecture Decisions + Honest Limitations */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: '12px',
                }}
              >
                <div className="hud-card">
                  <h4 className="hud-card-title">KEY DECISIONS (DECISIONS.MD)</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {project.decisions.map((d) => (
                      <div key={d.title} style={{ borderLeft: '2px solid var(--accent)', paddingLeft: '10px' }}>
                        <div style={{ fontSize: '0.88rem', color: 'var(--text)', fontWeight: 600 }}>
                          {d.title}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          {d.choice} <em>Trade-off:</em> {d.tradeoff}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="hud-card">
                  <h4 className="hud-card-title">DISCLOSED LIMITATIONS</h4>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: '16px',
                      fontSize: '0.82rem',
                      color: 'var(--text-secondary)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                    }}
                  >
                    {project.limitations.map((lim) => (
                      <li key={lim}>{lim}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Row matching Figma 5:1621 */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hud-btn"
                  >
                    OPEN GITHUB REPO
                  </a>
                  <button
                    type="button"
                    className="hud-btn-ghost hud-mono"
                    style={{ fontSize: '0.74rem' }}
                    onClick={() => void handleCopyCommand(project.reproduceCmd)}
                  >
                    {copiedCmd === project.reproduceCmd ? 'COPIED REPRODUCE CMD' : 'COPY TEST CMD'}
                  </button>
                </div>

                <button
                  type="button"
                  className="hud-btn-ghost"
                  onClick={() => {
                    hudAudio.playClick();
                    setViewMode('grid');
                  }}
                >
                  BACK TO ALL SYSTEMS
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
