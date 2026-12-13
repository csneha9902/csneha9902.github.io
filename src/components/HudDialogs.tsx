import { useEffect, useRef, useState } from 'react';
import { PROFILE, type EvidenceSlot, type SystemProject } from '../data/portfolioData';
import { hudAudio } from '../utils/audio';

export interface HudConfig {
  hue: number;
  hudSize: number;
  textScale: number;
}

interface ModalWrapperProps {
  open: boolean;
  onClose: () => void;
  titleId: string;
  wide?: boolean;
  children: React.ReactNode;
}

function ModalWrapper({ open, onClose, titleId, wide, children }: ModalWrapperProps) {
  const ref = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);

    // Fallback light-dismiss where <dialog closedby="any"> is unsupported (per Modern Web Guidance)
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={`hud-dialog ${wide ? 'hud-dialog-wide' : ''}`}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="hud-dialog-inner">{children}</div>
    </dialog>
  );
}

/* 1. Visual Configurator Dialog (matches Figma 59:227 & 3:386) */
interface VisualSettingsDialogProps {
  open: boolean;
  config: HudConfig;
  onPreview: (next: HudConfig) => void;
  onSave: (next: HudConfig) => void;
  onDiscard: () => void;
}

export function VisualSettingsDialog({
  open,
  config,
  onPreview,
  onSave,
  onDiscard,
}: VisualSettingsDialogProps) {
  const [draft, setDraft] = useState<HudConfig>(config);

  useEffect(() => {
    if (open) setDraft(config);
  }, [open, config]);

  const updateDraft = (patch: Partial<HudConfig>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    onPreview(next);
  };

  return (
    <ModalWrapper open={open} onClose={onDiscard} titleId="visual-cfg-title">
      <div className="hud-dialog-header">
        <div>
          <h1 id="visual-cfg-title" className="hud-dialog-title">
            VISUAL CONFIGURATOR
          </h1>
          <p className="hud-dialog-sub">APPLY WHAT WORKS BEST FOR YOU</p>
        </div>
        <button
          type="button"
          className="hud-close-btn"
          aria-label="Close visual configurator"
          onClick={() => {
            hudAudio.playClick();
            onDiscard();
          }}
        >
          ×
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          hudAudio.playConfirm();
          onSave(draft);
        }}
        style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
      >
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '4px' }}>
            <label htmlFor="hud-hue-slider" className="hud-card-title" style={{ margin: 0 }}>
              HUD HUE
            </label>
            <span className="hud-mono" style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
              HUE: {draft.hue}° · BLACK CONTRAST: HIGH
            </span>
          </div>
          <input
            id="hud-hue-slider"
            type="range"
            min={0}
            max={340}
            step={5}
            value={draft.hue}
            aria-valuetext={`${draft.hue} degrees`}
            className="hud-range"
            style={{
              ['--attr-min' as string]: 0,
              ['--attr-max' as string]: 340,
              ['--control-value' as string]: draft.hue,
            }}
            onChange={(e) => updateDraft({ hue: Number(e.target.value) })}
          />
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '4px' }}>
            <label htmlFor="hud-size-slider" className="hud-card-title" style={{ margin: 0 }}>
              HUD SIZE
            </label>
            <span className="hud-mono" style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
              DENSITY: {Math.round(draft.hudSize * 100)}%
            </span>
          </div>
          <input
            id="hud-size-slider"
            type="range"
            min={0.85}
            max={1.15}
            step={0.05}
            value={draft.hudSize}
            aria-valuetext={`${Math.round(draft.hudSize * 100)} percent`}
            className="hud-range"
            style={{
              ['--attr-min' as string]: 0.85,
              ['--attr-max' as string]: 1.15,
              ['--control-value' as string]: draft.hudSize,
            }}
            onChange={(e) => updateDraft({ hudSize: Number(e.target.value) })}
          />
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '4px' }}>
            <label htmlFor="text-scale-slider" className="hud-card-title" style={{ margin: 0 }}>
              TEXT SCALE
            </label>
            <span className="hud-mono" style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
              BASE: {Math.round(16 * draft.textScale)}PX (14PX – 20PX)
            </span>
          </div>
          <input
            id="text-scale-slider"
            type="range"
            min={0.88}
            max={1.25}
            step={0.02}
            value={draft.textScale}
            aria-valuetext={`${Math.round(16 * draft.textScale)} pixels`}
            className="hud-range"
            style={{
              ['--attr-min' as string]: 0.88,
              ['--attr-max' as string]: 1.25,
              ['--control-value' as string]: draft.textScale,
            }}
            onChange={(e) => updateDraft({ textScale: Number(e.target.value) })}
          />
        </div>

        <div
          style={{
            borderTop: '1px solid var(--accent-dim)',
            paddingTop: '12px',
            display: 'flex',
            gap: '10px',
            alignItems: 'flex-start',
            color: 'var(--accent)',
            fontSize: '0.82rem',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              border: '1px solid var(--accent)',
              display: 'inline-grid',
              placeItems: 'center',
              flexShrink: 0,
              fontSize: '0.72rem',
            }}
          >
            !
          </span>
          <span>
            Configuration data is stored locally in your browser. If you open this portfolio from another
            device, your custom HUD values will reset to defaults.
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
          <button type="submit" className="hud-btn" style={{ width: '100%' }}>
            WRITE TO DISK [ENTER]
          </button>
          <button
            type="button"
            className="hud-btn-ghost"
            style={{ width: '100%' }}
            onClick={() => {
              hudAudio.playClick();
              onDiscard();
            }}
          >
            DISCARD [ESC]
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
}

/* 2. Open for Hire Dialog (matches Figma 4:1289) */
interface HireDialogProps {
  open: boolean;
  onClose: () => void;
}

export function HireDialog({ open, onClose }: HireDialogProps) {
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      hudAudio.playConfirm();
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      hudAudio.playClick();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !message.trim()) {
      setStatusMsg('Please enter your name and message before sending.');
      return;
    }
    hudAudio.playConfirm();
    const subject = encodeURIComponent(`Software Engineer Intern Inquiry — ${senderName.trim()}`);
    const body = encodeURIComponent(
      `From: ${senderName.trim()} (${senderEmail.trim() || 'no-reply'})\n\n${message.trim()}`
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    setStatusMsg('Opened your mail client with a pre-filled inquiry to ' + PROFILE.email);
  };

  return (
    <ModalWrapper open={open} onClose={onClose} titleId="hire-title">
      <div className="hud-dialog-header">
        <div>
          <h1 id="hire-title" className="hud-dialog-title">
            OPEN FOR HIRE
          </h1>
          <p className="hud-dialog-sub">SEEKING 2027 SOFTWARE ENGINEER INTERN ROLES · BENGALURU / REMOTE</p>
        </div>
        <button
          type="button"
          className="hud-close-btn"
          aria-label="Close hire dialog"
          onClick={() => {
            hudAudio.playClick();
            onClose();
          }}
        >
          ×
        </button>
      </div>

      <div
        className="hud-mono"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          padding: '8px 10px',
          border: '1px solid var(--border)',
          marginBottom: '14px',
          fontSize: '0.76rem',
          flexWrap: 'wrap',
        }}
      >
        <span>DIRECT EMAIL: {PROFILE.email}</span>
        <button
          type="button"
          className="hud-link-btn hud-mono"
          style={{ border: '1px solid var(--accent)', color: 'var(--accent)', fontSize: '0.72rem' }}
          onClick={() => void handleCopyEmail()}
        >
          {copiedEmail ? 'COPIED!' : 'COPY EMAIL'}
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div>
          <label htmlFor="hire-name" className="hud-card-title" style={{ display: 'block', fontSize: '0.96rem' }}>
            HOW SHOULD I CALL YOU?
          </label>
          <input
            id="hire-name"
            type="text"
            className="hud-input"
            placeholder="YOUR NAME / TEAM"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            autoFocus
          />
        </div>

        <div>
          <label htmlFor="hire-email" className="hud-card-title" style={{ display: 'block', fontSize: '0.96rem' }}>
            SENDING FROM
          </label>
          <input
            id="hire-email"
            type="email"
            className="hud-input"
            placeholder="YOUR.NAME@COMPANY.COM"
            value={senderEmail}
            onChange={(e) => setSenderEmail(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="hire-msg" className="hud-card-title" style={{ display: 'block', fontSize: '0.96rem' }}>
            TRANSMITTED DATA
          </label>
          <textarea
            id="hire-msg"
            rows={4}
            className="hud-textarea"
            placeholder="Role details, team stack, or interview availability..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>

        {statusMsg && (
          <p className="hud-mono" style={{ margin: 0, fontSize: '0.74rem', color: 'var(--green)' }}>
            {statusMsg}
          </p>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '4px' }}>
          <button type="submit" className="hud-btn">
            SEND MESSAGE [ENTER]
          </button>
          <button
            type="button"
            className="hud-btn-ghost"
            onClick={() => {
              hudAudio.playClick();
              onClose();
            }}
          >
            DISCARD [ESC]
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
}

/* 3. Connection Dialog (matches Figma 4:1435) */
interface ConnectionDialogProps {
  open: boolean;
  onClose: () => void;
}

export function ConnectionDialog({ open, onClose }: ConnectionDialogProps) {
  return (
    <ModalWrapper open={open} onClose={onClose} titleId="conn-title">
      <div className="hud-dialog-header">
        <div>
          <h1 id="conn-title" className="hud-dialog-title">
            OPEN CONNECTION
          </h1>
          <p className="hud-dialog-sub">VERIFIED CHANNELS // {PROFILE.name.toUpperCase()}</p>
        </div>
        <button
          type="button"
          className="hud-close-btn"
          aria-label="Close connections dialog"
          onClick={() => {
            hudAudio.playClick();
            onClose();
          }}
        >
          ×
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {[
          { label: 'GITHUB', value: `github.com/${PROFILE.handle}`, href: PROFILE.github },
          { label: 'LINKEDIN', value: 'linkedin.com/in/csneha99021', href: PROFILE.linkedin },
          { label: 'EMAIL', value: PROFILE.email, href: `mailto:${PROFILE.email}` },
          { label: 'PHONE', value: PROFILE.phone, href: `tel:${PROFILE.phone.replace(/\s+/g, '')}` },
        ].map((item) => (
          <a
            key={item.label}
            href={item.href}
            target={item.href.startsWith('http') ? '_blank' : undefined}
            rel={item.href.startsWith('http') ? 'noreferrer' : undefined}
            className="hud-outline-cta"
            style={{ padding: '10px 12px', textDecoration: 'none' }}
          >
            <span>{item.label}</span>
            <span className="hud-mono" style={{ fontSize: '0.78rem', color: 'var(--text)' }}>
              {item.value} ↗
            </span>
          </a>
        ))}
      </div>
    </ModalWrapper>
  );
}

/* 4. Credits Dialog (matches Figma 4:1586) */
interface CreditsDialogProps {
  open: boolean;
  onClose: () => void;
}

export function CreditsDialog({ open, onClose }: CreditsDialogProps) {
  return (
    <ModalWrapper open={open} onClose={onClose} titleId="credits-title">
      <div className="hud-dialog-header">
        <div>
          <h1 id="credits-title" className="hud-dialog-title">
            CREDITS &amp; COLOPHON
          </h1>
          <p className="hud-dialog-sub">ENGINEERING SPECIFICATION</p>
        </div>
        <button
          type="button"
          className="hud-close-btn"
          aria-label="Close credits dialog"
          onClick={() => {
            hudAudio.playClick();
            onClose();
          }}
        >
          ×
        </button>
      </div>

      <div className="hud-mono" style={{ fontSize: '0.78rem', display: 'flex', flexDirection: 'column', gap: '10px', color: 'var(--text-secondary)' }}>
        <p style={{ margin: 0 }}>
          <strong style={{ color: 'var(--accent)' }}>OWNER:</strong> {PROFILE.name} ({PROFILE.degree}, BMSIT&amp;M).
        </p>
        <p style={{ margin: 0 }}>
          <strong style={{ color: 'var(--accent)' }}>INTERFACE SYSTEM:</strong> Adapted from the Figma HUD Portfolio design system into responsive React + TypeScript with native &lt;dialog&gt; modals, Web Audio synthesized feedback, and an interactive HTML5 Systems Topology canvas.
        </p>
        <p style={{ margin: 0 }}>
          <strong style={{ color: 'var(--accent)' }}>DATA PROVENANCE:</strong> All project benchmarks, architectural decisions, and limitations are sourced directly from Sneha&apos;s public GitHub repositories and verified resume.
        </p>
        <p style={{ margin: 0 }}>
          <strong style={{ color: 'var(--accent)' }}>TYPOGRAPHY:</strong> Big Shoulders Display, Iceland, Iceberg, IBM Plex Mono.
        </p>
      </div>
    </ModalWrapper>
  );
}

/* 5. Evidence Slot Lightbox Dialog */
interface EvidenceLightboxDialogProps {
  open: boolean;
  project: SystemProject | null;
  slot: EvidenceSlot | null;
  previewUrl?: string;
  onClose: () => void;
}

export function EvidenceLightboxDialog({
  open,
  project,
  slot,
  previewUrl,
  onClose,
}: EvidenceLightboxDialogProps) {
  return (
    <ModalWrapper open={open} onClose={onClose} titleId="evidence-title" wide>
      <div className="hud-dialog-header">
        <div>
          <h1 id="evidence-title" className="hud-dialog-title">
            {project?.name.toUpperCase()} // {slot?.filename.toUpperCase()}
          </h1>
          <p className="hud-dialog-sub">{slot?.caption}</p>
        </div>
        <button
          type="button"
          className="hud-close-btn"
          aria-label="Close evidence viewer"
          onClick={() => {
            hudAudio.playClick();
            onClose();
          }}
        >
          ×
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div
          style={{
            minHeight: '260px',
            border: '1px solid var(--border)',
            background: '#010104',
            display: 'grid',
            placeItems: 'center',
            padding: '16px',
            textAlign: 'center',
          }}
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={slot?.caption ?? 'System evidence preview'}
              style={{ maxWidth: '100%', maxHeight: '460px', objectFit: 'contain' }}
            />
          ) : (
            <div style={{ maxWidth: '520px' }}>
              <div className="hud-card-title">EVIDENCE SLOT READY // SCREENSHOT PENDING</div>
              <p style={{ margin: '0 0 10px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                This slot is reserved for your live local test capture. Run the command below and save the
                output capture as <code className="hud-mono">{slot?.filename}</code>, or attach a PNG locally
                from the File Explorer to preview it immediately.
              </p>
              <div
                className="hud-mono"
                style={{
                  padding: '10px',
                  border: '1px solid var(--accent-dim)',
                  background: 'var(--accent-tint)',
                  fontSize: '0.76rem',
                  color: 'var(--text)',
                  textAlign: 'left',
                }}
              >
                <div>$ {slot?.command}</div>
                <div style={{ color: 'var(--green)', marginTop: '6px' }}>
                  EXPECTED: {slot?.expectedOutput}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </ModalWrapper>
  );
}
