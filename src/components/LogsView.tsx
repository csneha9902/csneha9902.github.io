import { useState } from 'react';
import { LOGS } from '../data/portfolioData';
import { hudAudio } from '../utils/audio';

export function LogsView() {
  const [activeLogId, setActiveLogId] = useState<string>(LOGS[0].id);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  const activeLog = LOGS.find((l) => l.id === activeLogId) ?? LOGS[0];

  const toggleExpand = (key: string) => {
    hudAudio.playClick();
    setExpandedCards((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
      <p className="panel-kicker" style={{ margin: 0 }}>
        DATA LOGS // INTERNSHIPS, BUG JOURNALS &amp; BENCHMARK REPORTS
      </p>

      {/* Active Log Entry Header Bar (matches Figma 3:186) */}
      <div>
        <div className="hud-section-bar">
          <span>{activeLog.title}</span>
          <span className="hud-mono" style={{ fontSize: '0.82rem' }}>
            DATE: {activeLog.date}
          </span>
        </div>
        <div
          className="hud-mono"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
            padding: '8px 2px 4px',
            fontSize: '0.75rem',
            color: 'var(--text-secondary)',
          }}
        >
          <span>LOCATION: {activeLog.location}</span>
          <span style={{ color: 'var(--green)' }}>STATUS: {activeLog.status}</span>
        </div>
        <p style={{ margin: '4px 0 0', fontSize: '0.94rem', color: 'var(--text)' }}>
          {activeLog.summary}
        </p>
      </div>

      {/* 4-Card Breakdown Grid matching Figma 3:186 */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '12px',
        }}
      >
        {activeLog.cards.map((card, idx) => {
          const cardKey = `${activeLog.id}-${idx}`;
          const isOpen = Boolean(expandedCards[cardKey]);
          return (
            <div key={cardKey} className="hud-card">
              <h3 className="hud-card-title">{card.heading}</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                {card.body}
              </p>
              {isOpen && card.expandedBody && (
                <p
                  style={{
                    margin: '8px 0 0',
                    paddingTop: '8px',
                    borderTop: '1px solid var(--border-subtle)',
                    fontSize: '0.84rem',
                    color: 'var(--text)',
                  }}
                >
                  {card.expandedBody}
                </p>
              )}
              {card.expandedBody && (
                <button
                  type="button"
                  onClick={() => toggleExpand(cardKey)}
                  className="hud-link-btn hud-mono"
                  style={{
                    marginTop: '8px',
                    padding: 0,
                    fontSize: '0.72rem',
                    color: 'var(--accent)',
                  }}
                >
                  {isOpen ? '- COLLAPSE' : '+ EXPAND'}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {activeLog.repoRef && (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <a href={activeLog.repoRef} target="_blank" rel="noreferrer" className="hud-btn-ghost">
            VIEW SOURCE REPOSITORY ON GITHUB
          </a>
        </div>
      )}

      {/* Older Logs Ledger Rows matching Figma 3:186 */}
      <div>
        <div
          className="hud-mono"
          style={{
            fontSize: '0.75rem',
            letterSpacing: '0.08em',
            color: 'var(--text-muted)',
            marginBottom: '8px',
          }}
        >
          ARCHIVE LOGS ({LOGS.length}):
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {LOGS.map((entry) => {
            const isSelected = entry.id === activeLog.id;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  hudAudio.playTabSwitch();
                  setActiveLogId(entry.id);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  width: '100%',
                  padding: '8px 12px',
                  textAlign: 'left',
                  border: `1px solid ${isSelected ? 'var(--accent)' : 'var(--border-subtle)'}`,
                  background: isSelected ? 'var(--accent-tint)' : 'rgba(255,255,255,0.02)',
                  color: isSelected ? 'var(--text)' : 'var(--accent)',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '1.05rem',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                }}
              >
                <span>
                  [{entry.kind}] {entry.title}
                </span>
                <span className="hud-mono" style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                  {entry.date}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
