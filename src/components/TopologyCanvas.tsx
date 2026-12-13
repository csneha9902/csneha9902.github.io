import { useEffect, useRef, useState } from 'react';
import { SYSTEMS, type SystemProject } from '../data/portfolioData';
import { hudAudio } from '../utils/audio';

interface TopologyCanvasProps {
  hudHue: number;
  onSelectSystem: (id: string) => void;
  onOpenHire: () => void;
}

interface NodePos {
  id: string;
  xRatio: number;
  yRatio: number;
  cluster: string;
}

const NODE_LAYOUT: NodePos[] = [
  { id: 'rgbackup', xRatio: 0.22, yRatio: 0.34, cluster: 'STORAGE' },
  { id: 'raftlab', xRatio: 0.5, yRatio: 0.24, cluster: 'CONSENSUS' },
  { id: 'custodylog', xRatio: 0.78, yRatio: 0.34, cluster: 'FORENSICS' },
  { id: 'leakcheck', xRatio: 0.25, yRatio: 0.7, cluster: 'ML AUDIT' },
  { id: 'driftgraph', xRatio: 0.5, yRatio: 0.76, cluster: 'IAM GRAPH' },
  { id: 'major-project-snn', xRatio: 0.76, yRatio: 0.68, cluster: 'NEURO SNN' },
];

const EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [0, 3],
  [1, 4],
  [2, 4],
  [3, 4],
  [3, 5],
  [4, 5],
  [0, 2],
];

export function TopologyCanvas({ hudHue, onSelectSystem, onOpenHire }: TopologyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoveredId, setHoveredId] = useState<string>('raftlab');
  const [paused, setPaused] = useState<boolean>(false);

  const activeSystem: SystemProject =
    SYSTEMS.find((s) => s.id === hoveredId) ?? SYSTEMS[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let startTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const elapsed = paused || prefersReduced ? 0 : (now - startTime) * 0.001;

      ctx.clearRect(0, 0, w, h);

      // Subtle architectural grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      const step = 44;
      for (let x = step; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = step; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const accent = `hsl(${hudHue}, 77%, 60%)`;
      const accentSoft = `hsla(${hudHue}, 77%, 60%, 0.22)`;
      const accentDim = `hsla(${hudHue}, 77%, 60%, 0.1)`;

      // Compute pixel coordinates
      const points = NODE_LAYOUT.map((n, idx) => {
        const driftX = prefersReduced || paused ? 0 : Math.sin(elapsed * 0.8 + idx * 1.3) * 4;
        const driftY = prefersReduced || paused ? 0 : Math.cos(elapsed * 0.7 + idx * 1.1) * 4;
        return {
          ...n,
          x: n.xRatio * w + driftX,
          y: n.yRatio * h + driftY,
        };
      });

      // Edges + deterministic packet pulses
      EDGES.forEach(([aIdx, bIdx], edgeIndex) => {
        const a = points[aIdx];
        const b = points[bIdx];
        const isHighlighted = a.id === hoveredId || b.id === hoveredId;

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = isHighlighted ? accentSoft : 'rgba(255, 255, 255, 0.09)';
        ctx.lineWidth = isHighlighted ? 1.5 : 1;
        ctx.stroke();

        if (!prefersReduced && !paused) {
          const t = (elapsed * 0.32 + edgeIndex * 0.19) % 1;
          const px = a.x + (b.x - a.x) * t;
          const py = a.y + (b.y - a.y) * t;
          ctx.beginPath();
          ctx.arc(px, py, isHighlighted ? 2.8 : 1.8, 0, Math.PI * 2);
          ctx.fillStyle = isHighlighted ? accent : 'rgba(255, 255, 255, 0.35)';
          ctx.fill();
        }
      });

      // Nodes
      points.forEach((pt) => {
        const sys = SYSTEMS.find((s) => s.id === pt.id);
        const active = pt.id === hoveredId;

        // Outer ring
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, active ? 26 : 19, 0, Math.PI * 2);
        ctx.fillStyle = active ? accentDim : 'rgba(4, 4, 8, 0.88)';
        ctx.fill();
        ctx.strokeStyle = active ? accent : 'rgba(255, 255, 255, 0.26)';
        ctx.lineWidth = active ? 2 : 1;
        ctx.stroke();

        // Inner core dot
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, active ? 5.5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = active ? accent : '#b2b7ba';
        ctx.fill();

        // Labels
        ctx.font = '600 11px "IBM Plex Mono", monospace';
        ctx.fillStyle = active ? accent : 'rgba(255, 255, 255, 0.65)';
        ctx.textAlign = 'center';
        ctx.fillText(pt.cluster, pt.x, pt.y - (active ? 33 : 25));

        ctx.font = '700 13px "Big Shoulders Display", sans-serif';
        ctx.fillStyle = active ? '#ffffff' : '#b2b7ba';
        ctx.fillText((sys?.name ?? pt.id).toUpperCase(), pt.x, pt.y + (active ? 41 : 33));
      });

      if (!paused && !prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [hudHue, hoveredId, paused]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    let closest: { id: string; dist: number } | null = null;
    for (const node of NODE_LAYOUT) {
      const dx = x - node.xRatio * rect.width;
      const dy = y - node.yRatio * rect.height;
      const dist = Math.hypot(dx, dy);
      if (!closest || dist < closest.dist) {
        closest = { id: node.id, dist };
      }
    }
    if (closest && closest.dist <= 44) {
      if (closest.id === hoveredId) {
        hudAudio.playConfirm();
        onSelectSystem(closest.id);
      } else {
        hudAudio.playClick();
        setHoveredId(closest.id);
      }
    }
  };

  const handleCanvasMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    for (const node of NODE_LAYOUT) {
      const dx = x - node.xRatio * rect.width;
      const dy = y - node.yRatio * rect.height;
      if (Math.hypot(dx, dy) <= 36) {
        if (hoveredId !== node.id) {
          setHoveredId(node.id);
        }
        return;
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', flex: 1 }}>
      {/* Top Hero Statement inside Stage (matches Figma 1:96 / 1:97 without Midjourney caption) */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '6px',
          textAlign: 'center',
          maxWidth: '720px',
          margin: '0 auto',
        }}
      >
        <p
          style={{
            margin: 0,
            fontSize: '1.05rem',
            letterSpacing: '0.09em',
            textTransform: 'uppercase',
            color: 'var(--text)',
          }}
        >
          Building crash-safe storage, linearizable Raft consensus, Merkle forensics, and verifiable ML pipelines.
        </p>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <p
            className="hud-mono"
            style={{
              margin: 0,
              fontSize: '0.72rem',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
            }}
          >
            SYSTEMS TOPOLOGY · CLICK ANY NODE TO INSPECT BENCHMARKS &amp; ARCHITECTURE
          </p>
          <button
            type="button"
            onClick={() => {
              hudAudio.playClick();
              setPaused((p) => !p);
            }}
            className="hud-link-btn hud-mono"
            style={{
              fontSize: '0.68rem',
              border: '1px solid var(--border)',
              background: 'rgba(0,0,0,0.7)',
              padding: '2px 8px',
            }}
          >
            {paused ? 'RESUME TELEMETRY' : 'PAUSE TELEMETRY'}
          </button>
        </div>
      </div>

      {/* Interactive Systems Topology Stage */}
      <div
        style={{
          position: 'relative',
          flex: 1,
          minHeight: '300px',
          border: '1px solid var(--border-subtle)',
          background:
            'radial-gradient(circle at 50% 50%, var(--accent-tint), rgba(1, 1, 4, 0.96) 72%)',
        }}
      >
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          onMouseMove={handleCanvasMove}
          style={{ width: '100%', height: '100%', display: 'block', cursor: 'crosshair' }}
          aria-label="Interactive graph of Sneha C engineering systems"
        />
      </div>

      {/* Selected System Quick Readout + Selector Strip */}
      <div
        className="hud-card topology-summary-card"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) auto',
          gap: '14px',
          alignItems: 'center',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span className="hud-mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              {activeSystem.code} · {activeSystem.primaryLang.toUpperCase()}
            </span>
            <strong
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.3rem',
                letterSpacing: '0.06em',
                color: 'var(--accent)',
                textTransform: 'uppercase',
              }}
            >
              {activeSystem.name}
            </strong>
            <span className="hud-mono" style={{ fontSize: '0.74rem', color: 'var(--green)' }}>
              [{activeSystem.status}]
            </span>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            {activeSystem.brief}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="hud-btn"
            onClick={() => {
              hudAudio.playConfirm();
              onSelectSystem(activeSystem.id);
            }}
          >
            INSPECT SYSTEM
          </button>
          <button
            type="button"
            className="hud-btn-ghost"
            onClick={() => {
              hudAudio.playClick();
              onOpenHire();
            }}
          >
            HIRE / CONTACT
          </button>
        </div>
      </div>

      {/* Keyboard-Accessible System Node Picker */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '6px',
          justifyContent: 'center',
        }}
        role="group"
        aria-label="Select system node"
      >
        {SYSTEMS.map((sys) => {
          const isSelected = sys.id === hoveredId;
          return (
            <button
              key={sys.id}
              type="button"
              onClick={() => {
                hudAudio.playClick();
                setHoveredId(sys.id);
              }}
              className="hud-mono"
              style={{
                padding: '4px 10px',
                fontSize: '0.72rem',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                background: isSelected ? 'var(--accent)' : 'rgba(255,255,255,0.03)',
                color: isSelected ? '#020203' : 'var(--text-secondary)',
                border: `1px solid ${isSelected ? 'var(--accent)' : 'var(--border)'}`,
                fontWeight: isSelected ? 600 : 400,
              }}
            >
              {sys.code}: {sys.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
