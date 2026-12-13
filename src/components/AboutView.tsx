import { PROFILE } from '../data/portfolioData';
import { hudAudio } from '../utils/audio';
import { CornerBrackets } from './CornerBrackets';

interface AboutViewProps {
  onOpenHire: () => void;
}

export function AboutView({ onOpenHire }: AboutViewProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
      <p className="panel-kicker" style={{ margin: 0 }}>
        WHO IS {PROFILE.name.toUpperCase()}
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.35fr) minmax(240px, 0.85fr)',
          gap: '18px',
          alignItems: 'start',
        }}
        className="about-layout"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="hud-card">
            <div className="hud-mono" style={{ fontSize: '0.72rem', color: 'var(--accent)', marginBottom: '6px' }}>
              01 // ACADEMIC &amp; SYSTEMS FOCUS
            </div>
            <p style={{ margin: 0, fontSize: '0.94rem', color: 'var(--text)' }}>
              I am a final-year B.E. (Artificial Intelligence &amp; Machine Learning) student at BMS Institute of
              Technology and Management, Bengaluru (CGPA {PROFILE.cgpa}, graduating 2027). Rather than treating
              AI and software systems separately, I build low-level infrastructure and verification tooling—from
              crash-safe C++17 backup engines and Go Raft consensus clusters to cryptographic forensic ledgers
              and ML data-leakage auditors.
            </p>
          </div>

          <div className="hud-card">
            <div className="hud-mono" style={{ fontSize: '0.72rem', color: 'var(--accent)', marginBottom: '6px' }}>
              02 // INTERNSHIP &amp; PRODUCT EXECUTION
            </div>
            <p style={{ margin: 0, fontSize: '0.94rem', color: 'var(--text)' }}>
              As a Full Stack Developer Intern at Goldtree Group of Business (Aug–Oct 2026), I shipped an
              offline-first Medicine Reminder app in Expo / React Native and TypeScript backed by a 6-table
              local SQLite data layer, missed-dose notification engine, and PDF Health Report export. Earlier at
              Alchemy Techsol (Jul–Sep 2026) on an Alchemy–IBM engagement, I worked on enterprise networking,
              Microsoft 365, and Active Directory / Azure administration.
            </p>
          </div>

          <div className="hud-card">
            <div className="hud-mono" style={{ fontSize: '0.72rem', color: 'var(--accent)', marginBottom: '6px' }}>
              03 // HOW I ENGINEER &amp; TEST
            </div>
            <p style={{ margin: 0, fontSize: '0.94rem', color: 'var(--text)' }}>
              Every repository I ship documents explicit architectural trade-offs (DECISIONS.md), reproducible
              benchmark commands, and honest failure disclosures—such as where entropy-based ransomware detection
              can be evaded, or where ML auditors have blind spots. I am currently open to Software Engineer
              Intern opportunities in Bengaluru or remote.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="hud-btn"
              onClick={() => {
                hudAudio.playConfirm();
                onOpenHire();
              }}
            >
              CONTACT FOR INTERNSHIP
            </button>
            <button
              type="button"
              className="hud-btn-ghost"
              onClick={() => {
                hudAudio.playClick();
                window.print();
              }}
            >
              PRINT SUMMARY
            </button>
          </div>
        </div>

        {/* Right Telemetry Schematic Frame (replaces Figma 27:559 wireframe figure with engineering blueprint) */}
        <aside
          className="hud-brackets"
          style={{
            padding: '18px 16px',
            background: 'radial-gradient(circle at 50% 35%, var(--accent-tint), #020205 78%)',
          }}
        >
          <CornerBrackets />
          <div className="hud-mono" style={{ fontSize: '0.72rem', color: 'var(--accent)', marginBottom: '12px' }}>
            ENGINEER SPEC // BLR-IST
          </div>

          <svg
            viewBox="0 0 260 220"
            width="100%"
            aria-label="Engineering architecture stack schematic"
            style={{ display: 'block', marginBottom: '14px' }}
          >
            <rect x="16" y="16" width="228" height="38" fill="none" stroke="var(--accent)" strokeWidth="1.2" />
            <text x="130" y="39" textAnchor="middle" fill="#f3f4f6" fontSize="11" fontFamily="IBM Plex Mono, monospace">
              UI / CLI LAYER (REACT · GO · C++)
            </text>

            <line x1="130" y1="54" x2="130" y2="72" stroke="var(--accent)" strokeDasharray="3 3" />

            <rect x="16" y="72" width="228" height="44" fill="rgba(232,74,74,0.08)" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
            <text x="130" y="92" textAnchor="middle" fill="var(--accent)" fontSize="11" fontFamily="IBM Plex Mono, monospace">
              CONSENSUS &amp; GRAPH ENGINES
            </text>
            <text x="130" y="107" textAnchor="middle" fill="#b2b7ba" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
              RAFT · FASTCDC · NETWORKX · SNN
            </text>

            <line x1="130" y1="116" x2="130" y2="134" stroke="var(--accent)" strokeDasharray="3 3" />

            <rect x="16" y="134" width="228" height="44" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
            <text x="130" y="154" textAnchor="middle" fill="#f3f4f6" fontSize="11" fontFamily="IBM Plex Mono, monospace">
              STORAGE &amp; VERIFICATION
            </text>
            <text x="130" y="169" textAnchor="middle" fill="#b2b7ba" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
              F_FULLFSYNC · SQLITE STRICT · MERKLE
            </text>

            <text x="130" y="204" textAnchor="middle" fill="var(--green)" fontSize="10" fontFamily="IBM Plex Mono, monospace">
              STATUS: AVAILABLE FOR 2027 SWE INTERN
            </text>
          </svg>

          <div className="hud-mono" style={{ fontSize: '0.74rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>BASE: </span>
              {PROFILE.location}
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>EMAIL: </span>
              <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>GITHUB: </span>
              <a href={PROFILE.github} target="_blank" rel="noreferrer">
                github.com/{PROFILE.handle}
              </a>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>LINKEDIN: </span>
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                in/csneha99021
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
