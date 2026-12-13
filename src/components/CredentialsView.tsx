import { useState } from 'react';
import { CREDENTIALS, PROFILE, SKILLS_MATRIX } from '../data/portfolioData';
import { hudAudio } from '../utils/audio';

export function CredentialsView() {
  const [showAchieved, setShowAchieved] = useState(true);
  const [showInProgress, setShowInProgress] = useState(true);
  const [showTodo, setShowTodo] = useState(true);

  const achievedCount = CREDENTIALS.filter((c) => c.status === 'achieved').length;
  const totalCount = CREDENTIALS.length;
  const pct = Math.round((achievedCount / totalCount) * 100);
  const dashOffset = 226.2 * (1 - achievedCount / totalCount);

  const visibleItems = CREDENTIALS.filter((item) => {
    if (item.status === 'achieved' && !showAchieved) return false;
    if (item.status === 'in_progress' && !showInProgress) return false;
    if (item.status === 'todo' && !showTodo) return false;
    return true;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', flex: 1 }}>
      <p className="panel-kicker" style={{ margin: 0 }}>
        CREDENTIALS // EDUCATION, CERTIFICATIONS, LEADERSHIP &amp; SKILLS
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(200px, 240px) minmax(0, 1fr)',
          gap: '18px',
          alignItems: 'start',
        }}
        className="credentials-layout"
      >
        {/* Left Progress Ring + Filter Checkboxes (matches Figma 3:641) */}
        <div className="hud-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
            <svg width="96" height="96" viewBox="0 0 96 96" aria-label={`${achievedCount} of ${totalCount} milestones verified`}>
              <circle
                cx="48"
                cy="48"
                r="36"
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="7"
              />
              <circle
                cx="48"
                cy="48"
                r="36"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="7"
                strokeDasharray="226.2"
                strokeDashoffset={dashOffset}
                transform="rotate(-90 48 48)"
              />
              <text
                x="48"
                y="53"
                textAnchor="middle"
                fill="var(--text)"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '20px',
                }}
              >
                {achievedCount}/{totalCount}
              </text>
            </svg>
            <div className="hud-mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              MILESTONES VERIFIED ({pct}%)
            </div>
          </div>

          <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Education ({PROFILE.cgpa} CGPA), verified cloud/ML certifications, leadership, and active verification queues.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {[
              { label: 'VERIFIED', checked: showAchieved, toggle: () => setShowAchieved((v) => !v) },
              { label: 'IN PROGRESS', checked: showInProgress, toggle: () => setShowInProgress((v) => !v) },
              { label: 'OPEN GOAL', checked: showTodo, toggle: () => setShowTodo((v) => !v) },
            ].map((f) => (
              <label
                key={f.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.82rem',
                  color: 'var(--accent)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={f.checked}
                  onChange={() => {
                    hudAudio.playClick();
                    f.toggle();
                  }}
                  style={{ accentColor: 'var(--accent)' }}
                />
                {f.label}
              </label>
            ))}
          </div>
        </div>

        {/* Right Milestones + Skills Matrix */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {visibleItems.map((item) => {
              const isVerified = item.status === 'achieved';
              return (
                <div
                  key={item.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '100px minmax(0, 1fr)',
                    border: '1px solid var(--border)',
                    background: isVerified
                      ? 'linear-gradient(90deg, var(--accent-tint), rgba(10,10,14,0.8))'
                      : 'rgba(10,10,14,0.65)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      borderRight: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div
                      className="hud-mono"
                      style={{
                        padding: '12px 8px',
                        textAlign: 'center',
                        fontSize: '0.7rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {item.date}
                    </div>
                    <div
                      style={{
                        padding: '4px 6px',
                        textAlign: 'center',
                        fontFamily: 'var(--font-display)',
                        fontWeight: 800,
                        fontSize: '0.86rem',
                        letterSpacing: '0.07em',
                        background: isVerified ? 'var(--accent)' : 'rgba(255,255,255,0.1)',
                        color: isVerified ? '#020203' : 'var(--text)',
                      }}
                    >
                      {item.tier}
                    </div>
                  </div>

                  <div style={{ padding: '10px 14px' }}>
                    <div
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontWeight: 800,
                        fontSize: '1.16rem',
                        letterSpacing: '0.06em',
                        color: isVerified ? 'var(--accent)' : 'var(--text)',
                      }}
                    >
                      {item.title}
                    </div>
                    <div className="hud-mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                      {item.issuer}
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      {item.description}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Technical Skills Matrix */}
          <div className="hud-card">
            <h3 className="hud-card-title">TECHNICAL SKILLS MATRIX</h3>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '10px',
              }}
            >
              {SKILLS_MATRIX.map((group) => (
                <div
                  key={group.group}
                  style={{
                    border: '1px solid var(--border-subtle)',
                    padding: '10px',
                    background: 'rgba(255,255,255,0.02)',
                  }}
                >
                  <div
                    className="hud-mono"
                    style={{
                      fontSize: '0.72rem',
                      color: 'var(--accent)',
                      marginBottom: '6px',
                    }}
                  >
                    {group.group}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="hud-mono"
                        style={{
                          fontSize: '0.72rem',
                          padding: '2px 6px',
                          border: '1px solid var(--border-subtle)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
