import { useEffect, useRef, useState } from 'react';
import { AboutView } from './components/AboutView';
import { CornerBrackets } from './components/CornerBrackets';
import { CredentialsView } from './components/CredentialsView';
import {
  ConnectionDialog,
  CreditsDialog,
  EvidenceLightboxDialog,
  HireDialog,
  VisualSettingsDialog,
  type HudConfig,
} from './components/HudDialogs';
import { LogsView } from './components/LogsView';
import { SandboxView } from './components/SandboxView';
import { SystemsView } from './components/SystemsView';
import { TopologyCanvas } from './components/TopologyCanvas';
import {
  PROFILE,
  SYSTEMS,
  type EvidenceSlot,
  type SystemProject,
} from './data/portfolioData';
import { hudAudio } from './utils/audio';

type TabKey = 'beginning' | 'logs' | 'credentials' | 'systems' | 'sandbox' | 'about';

const DEFAULT_CONFIG: HudConfig = {
  hue: 0,
  hudSize: 1,
  textScale: 1,
};

const STORAGE_KEY = 'sneha_hud_config_v1';

const NAV_TABS: { id: Exclude<TabKey, 'about'>; label: string; sub: string }[] = [
  { id: 'beginning', label: 'BEGINNING', sub: 'SYSTEMS TOPOLOGY & OVERVIEW' },
  { id: 'logs', label: 'LOGS', sub: 'INTERNSHIPS & BUG JOURNALS' },
  { id: 'credentials', label: 'CREDENTIALS', sub: 'EDUCATION, CERTS & SKILLS' },
  { id: 'systems', label: 'SYSTEMS', sub: '6 REPOS, BENCHMARKS & SLOTS' },
  { id: 'sandbox', label: 'SANDBOX', sub: 'RAFT & ENTROPY INTERACTIVES' },
];

function formatClock(timeZone?: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      ...(timeZone ? { timeZone } : {}),
    }).format(new Date());
  } catch {
    return '--:--';
  }
}

function loadSavedConfig(): HudConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<HudConfig>;
    return {
      hue: typeof parsed.hue === 'number' ? parsed.hue : DEFAULT_CONFIG.hue,
      hudSize: typeof parsed.hudSize === 'number' ? parsed.hudSize : DEFAULT_CONFIG.hudSize,
      textScale: typeof parsed.textScale === 'number' ? parsed.textScale : DEFAULT_CONFIG.textScale,
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('beginning');
  const [selectedSystemId, setSelectedSystemId] = useState<string>(SYSTEMS[0].id);
  const [savedConfig, setSavedConfig] = useState<HudConfig>(loadSavedConfig);
  const [liveConfig, setLiveConfig] = useState<HudConfig>(savedConfig);

  const [sfxEnabled, setSfxEnabled] = useState<boolean>(true);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const [openModal, setOpenModal] = useState<'none' | 'visual' | 'hire' | 'connection' | 'credits'>('none');
  const [evidenceState, setEvidenceState] = useState<{
    project: SystemProject | null;
    slot: EvidenceSlot | null;
    previewUrl?: string;
  }>({ project: null, slot: null });

  const [istTime, setIstTime] = useState<string>(() => formatClock('Asia/Kolkata'));
  const [localTime, setLocalTime] = useState<string>(() => formatClock());

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--hud-hue', String(liveConfig.hue));
    root.style.setProperty('--hud-size', String(liveConfig.hudSize));
    root.style.setProperty('--text-scale', String(liveConfig.textScale));
  }, [liveConfig]);

  useEffect(() => {
    const id = setInterval(() => {
      setIstTime(formatClock('Asia/Kolkata'));
      setLocalTime(formatClock());
    }, 15000);
    return () => clearInterval(id);
  }, []);

  const handleSelectTab = (tab: TabKey) => {
    hudAudio.playTabSwitch();
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const handleOpenSystem = (id: string) => {
    setSelectedSystemId(id);
    setActiveTab('systems');
    setMobileMenuOpen(false);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % NAV_TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + NAV_TABS.length) % NAV_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = NAV_TABS.length - 1;
    else return;

    e.preventDefault();
    const nextTab = NAV_TABS[nextIdx];
    tabRefs.current[nextIdx]?.focus();
    handleSelectTab(nextTab.id);
  };

  const handleSaveConfig = (next: HudConfig) => {
    setSavedConfig(next);
    setLiveConfig(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota restrictions
    }
    setOpenModal('none');
  };

  const handleDiscardConfig = () => {
    setLiveConfig(savedConfig);
    setOpenModal('none');
  };

  const toggleSfx = () => {
    const next = !sfxEnabled;
    setSfxEnabled(next);
    hudAudio.setSfxEnabled(next);
  };

  const toggleMusic = () => {
    const next = !musicEnabled;
    setMusicEnabled(next);
    hudAudio.setMusicEnabled(next);
  };

  return (
    <div className="hud-shell">
      {/* Top Telemetry Bar */}
      <header className="hud-topbar">
        <div className="hud-stats-group">
          <div className="hud-stat">
            <span className="hud-stat-value">06</span>
            <span className="hud-stat-label">SYSTEMS</span>
          </div>
          <button
            type="button"
            className="hud-square-btn"
            title="Inspect all systems"
            aria-label="Inspect all 6 systems"
            onClick={() => handleSelectTab('systems')}
          >
            +
          </button>
          <div className="hud-stat">
            <span className="hud-stat-value">8.76</span>
            <span className="hud-stat-label">CGPA · BMSIT&amp;M</span>
          </div>
        </div>

        <div className="hud-meta-right">
          <button
            type="button"
            className="hud-link-btn"
            onClick={() => {
              hudAudio.playClick();
              handleSelectTab('about');
            }}
          >
            ABOUT ME
          </button>
          <button
            type="button"
            className="hud-link-btn"
            onClick={() => {
              hudAudio.playClick();
              setOpenModal('credits');
            }}
          >
            CREDITS
          </button>
          <span className="hud-clock">
            <span>BLR IST: </span>
            {istTime}
          </span>
          <span className="hud-clock">
            <span>LOCAL TIME: </span>
            {localTime}
          </span>
        </div>
      </header>

      {/* Mobile Profile / Controls Drawer Trigger */}
      <div className="hud-mobile-bar">
        <button
          type="button"
          className="hud-btn-ghost"
          style={{ padding: '6px 12px', fontSize: '0.88rem' }}
          onClick={() => {
            hudAudio.playClick();
            setMobileMenuOpen((v) => !v);
          }}
        >
          {mobileMenuOpen ? 'HIDE PROFILE & CONTROLS' : 'PROFILE & HUD CONTROLS'}
        </button>
        <button
          type="button"
          className="hud-btn"
          style={{ padding: '6px 12px', fontSize: '0.88rem' }}
          onClick={() => {
            hudAudio.playClick();
            setOpenModal('hire');
          }}
        >
          OPEN FOR HIRE
        </button>
      </div>

      {/* Main 3-Column Command Layout */}
      <div className="hud-grid">
        {/* Left Sidebar: Profile Card */}
        <aside className={`hud-sidebar hud-sidebar-left ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          <div className="hud-profile-block">
            <div className="hud-brackets avatar-card">
              <CornerBrackets />
              <div className="avatar-monogram" aria-hidden="true">
                SC
              </div>
              <div className="avatar-sub">BLR // SYS·AI</div>
              <button
                type="button"
                className="avatar-about-trigger"
                onClick={() => handleSelectTab('about')}
              >
                WHO IS SNEHA C ↗
              </button>
            </div>

            <div className="hud-field-list">
              <div>
                <p className="hud-field-label">NAME</p>
                <p className="hud-field-value">{PROFILE.name}</p>
              </div>
              <div>
                <p className="hud-field-label">ROLE</p>
                <p className="hud-field-value">{PROFILE.role}</p>
              </div>
              <div>
                <p className="hud-field-label">BASE</p>
                <p className="hud-field-value">{PROFILE.affiliation}</p>
              </div>
              <div>
                <p className="hud-field-label">AVAILABILITY</p>
                <button
                  type="button"
                  className="hud-chamfer-cta"
                  onClick={() => {
                    hudAudio.playClick();
                    setOpenModal('hire');
                  }}
                >
                  <span>{PROFILE.availability}</span>
                  <span aria-hidden="true">›</span>
                </button>
              </div>
              <div>
                <p className="hud-field-label">SOCIAL</p>
                <button
                  type="button"
                  className="hud-outline-cta"
                  onClick={() => {
                    hudAudio.playClick();
                    setOpenModal('connection');
                  }}
                >
                  <span>OPEN CONNECTION</span>
                  <span aria-hidden="true">⌘</span>
                </button>
              </div>
            </div>
          </div>

          <div className="hud-motto">
            <p className="hud-motto-label">MOTTO:</p>
            <p className="hud-motto-text">{PROFILE.motto}</p>
          </div>
        </aside>

        {/* Center Viewport */}
        <main className="hud-stage">
          <CornerBrackets />

          <div
            className="stage-content"
            role={activeTab === 'about' ? undefined : 'tabpanel'}
            aria-labelledby={activeTab === 'about' ? undefined : `tab-${activeTab}`}
          >
            {activeTab === 'beginning' && (
              <TopologyCanvas
                hudHue={liveConfig.hue}
                onSelectSystem={handleOpenSystem}
                onOpenHire={() => setOpenModal('hire')}
              />
            )}
            {activeTab === 'logs' && <LogsView />}
            {activeTab === 'credentials' && <CredentialsView />}
            {activeTab === 'systems' && (
              <SystemsView
                selectedId={selectedSystemId}
                onSelectId={setSelectedSystemId}
                onInspectEvidence={(project, slot, previewUrl) =>
                  setEvidenceState({ project, slot, previewUrl })
                }
              />
            )}
            {activeTab === 'sandbox' && <SandboxView />}
            {activeTab === 'about' && <AboutView onOpenHire={() => setOpenModal('hire')} />}
          </div>

          {/* Bottom 5-Tab Navigation Bar (matches Figma 5:1857) */}
          <nav className="hud-tabs-wrap" aria-label="Portfolio sections">
            <div className="hud-tablist" role="tablist" aria-label="Portfolio views">
              {NAV_TABS.map((tab, idx) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    id={`tab-${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    tabIndex={selected || (activeTab === 'about' && idx === 0) ? 0 : -1}
                    className="hud-tab"
                    onClick={() => handleSelectTab(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  >
                    <span className="hud-tab-head">{tab.label}</span>
                    <span className="hud-tab-sub">{tab.sub}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </main>

        {/* Right Sidebar: Active Objective & Visual/Audio Controls */}
        <aside className={`hud-sidebar hud-sidebar-right ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          <div className="quest-panel">
            <div className="quest-header">
              <span>ACTIVE OBJECTIVE</span>
              <span aria-hidden="true">◈</span>
            </div>
            <div className="quest-body">
              <div className="quest-sub">{PROFILE.activeObjective.track}</div>
              <div>
                <p className="quest-kicker">TARGET ROLE</p>
                <p className="quest-title">{PROFILE.activeObjective.name}</p>
              </div>
              <div>
                <p className="quest-kicker">FOCUS</p>
                <p className="quest-goal">{PROFILE.activeObjective.goal}</p>
              </div>
              <div>
                <p className="quest-kicker" style={{ marginBottom: '6px' }}>
                  SUMMARY TELEMETRY
                </p>
                <div className="quest-badges">
                  {PROFILE.activeObjective.highlights.map((h) => (
                    <div key={h.sub} className="quest-badge">
                      <strong>{h.label}</strong>
                      <span>{h.sub}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="hud-controls-stack">
            <button
              type="button"
              className="hud-toggle-row"
              aria-pressed={sfxEnabled}
              onClick={toggleSfx}
            >
              <span className="hud-toggle-label">SOUND EFFECTS</span>
              <span className="hud-toggle-box" aria-hidden="true">
                {sfxEnabled ? '✓' : '×'}
              </span>
            </button>

            <button
              type="button"
              className="hud-toggle-row"
              aria-pressed={musicEnabled}
              onClick={toggleMusic}
            >
              <span className="hud-toggle-label">AMBIENT AUDIO</span>
              <span className="hud-toggle-box" aria-hidden="true">
                {musicEnabled ? '✓' : '×'}
              </span>
            </button>

            <button
              type="button"
              className="hud-settings-btn"
              onClick={() => {
                hudAudio.playClick();
                setOpenModal('visual');
              }}
            >
              <span>VISUAL SETTINGS</span>
              <span aria-hidden="true">⚙</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Native <dialog> Modals */}
      <VisualSettingsDialog
        open={openModal === 'visual'}
        config={liveConfig}
        onPreview={setLiveConfig}
        onSave={handleSaveConfig}
        onDiscard={handleDiscardConfig}
      />

      <HireDialog open={openModal === 'hire'} onClose={() => setOpenModal('none')} />

      <ConnectionDialog open={openModal === 'connection'} onClose={() => setOpenModal('none')} />

      <CreditsDialog open={openModal === 'credits'} onClose={() => setOpenModal('none')} />

      <EvidenceLightboxDialog
        open={Boolean(evidenceState.slot)}
        project={evidenceState.project}
        slot={evidenceState.slot}
        previewUrl={evidenceState.previewUrl}
        onClose={() => setEvidenceState({ project: null, slot: null })}
      />
    </div>
  );
}
