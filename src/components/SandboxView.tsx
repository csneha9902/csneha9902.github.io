import { useMemo, useState } from 'react';
import { hudAudio } from '../utils/audio';
import { CornerBrackets } from './CornerBrackets';

interface RaftNode {
  id: number;
  alive: boolean;
  role: 'LEADER' | 'FOLLOWER' | 'OFFLINE';
  committed: number;
}

function computeEntropy(text: string): { entropy: number; uniqueBytes: number; length: number } {
  const bytes = new TextEncoder().encode(text);
  if (bytes.length === 0) return { entropy: 0, uniqueBytes: 0, length: 0 };
  const counts = new Map<number, number>();
  for (const b of bytes) {
    counts.set(b, (counts.get(b) ?? 0) + 1);
  }
  let h = 0;
  for (const count of counts.values()) {
    const p = count / bytes.length;
    h -= p * Math.log2(p);
  }
  return { entropy: h, uniqueBytes: counts.size, length: bytes.length };
}

const PAYLOAD_SAMPLES: Record<string, { label: string; text: string }> = {
  source: {
    label: 'C++ SOURCE',
    text: `int FastCDCChunker::next_cut(const uint8_t* buf, size_t len) {\n  uint64_t fp = 0;\n  for (size_t i = min_size_; i < len; ++i) {\n    fp = (fp << 1) + gear_table_[buf[i]];\n    if ((fp & mask_s_) == 0) return static_cast<int>(i);\n  }\n  return static_cast<int>(len);\n}`,
  },
  ciphertext: {
    label: 'PSEUDO-CIPHER',
    text: '9f84a2c7e1b05d38f47a6c29b81e04d7a93c5f18e2b46d90c37a8e15f6b24d08c7a3e9f1b5d28406e1c9a7b3f5d0284e',
  },
  evasion: {
    label: 'PROSE-PADDED',
    text: 'Quarterly infrastructure review notes and standard engineering documentation repeated cleanly to lower Shannon entropy below detector thresholds. Quarterly infrastructure review notes. QkFzZTY0UGF5bG9hZEhlcmU=',
  },
};

export function SandboxView() {
  // Interactive Lab 1: Raft Quorum Simulator
  const [term, setTerm] = useState(1);
  const [logCount, setLogCount] = useState(3);
  const [nodes, setNodes] = useState<RaftNode[]>([
    { id: 1, alive: true, role: 'LEADER', committed: 3 },
    { id: 2, alive: true, role: 'FOLLOWER', committed: 3 },
    { id: 3, alive: true, role: 'FOLLOWER', committed: 3 },
    { id: 4, alive: true, role: 'FOLLOWER', committed: 3 },
    { id: 5, alive: true, role: 'FOLLOWER', committed: 3 },
  ]);
  const [raftLog, setRaftLog] = useState<string>(
    'Cluster healthy: 5/5 nodes online. Leader N1 serving linearizable ReadIndex & Append ops.'
  );

  // Interactive Lab 2: Shannon Entropy Inspector
  const [payload, setPayload] = useState<string>(PAYLOAD_SAMPLES.source.text);

  const entropyStats = useMemo(() => computeEntropy(payload), [payload]);
  const aliveCount = nodes.filter((n) => n.alive).length;
  const hasQuorum = aliveCount >= 3;

  const toggleNode = (id: number) => {
    hudAudio.playClick();
    setNodes((prev) => {
      const next = prev.map((n) => {
        if (n.id !== id) return n;
        const alive = !n.alive;
        return {
          ...n,
          alive,
          role: alive ? ('FOLLOWER' as const) : ('OFFLINE' as const),
        };
      });

      const online = next.filter((n) => n.alive);
      let leaderExists = online.some((n) => n.role === 'LEADER');

      if (online.length < 3) {
        setRaftLog(
          `PARTITION / QUORUM LOST (${online.length}/5 alive): Cannot commit writes or elect new leader (requires >= 3).`
        );
        return next.map((n) => ({
          ...n,
          role: n.alive ? ('FOLLOWER' as const) : ('OFFLINE' as const),
        }));
      }

      if (!leaderExists && online.length >= 3) {
        const electedId = online[0].id;
        setTerm((t) => t + 1);
        setRaftLog(
          `Leader stepped down -> Term ${term + 1} elected N${electedId} with ${online.length}/5 votes (No-Op appended).`
        );
        return next.map((n) => {
          if (!n.alive) return n;
          return {
            ...n,
            role: n.id === electedId ? 'LEADER' : 'FOLLOWER',
          };
        });
      }

      setRaftLog(`Node N${id} toggled. Active quorum: ${online.length}/5.`);
      return next;
    });
  };

  const proposeWrite = () => {
    if (!hasQuorum) {
      hudAudio.playClick(260, 0.08);
      setRaftLog(
        `WRITE REJECTED (ErrNoQuorum): Only ${aliveCount}/5 nodes reachable. Figure 8 safety preserved.`
      );
      return;
    }
    hudAudio.playConfirm();
    const nextIdx = logCount + 1;
    setLogCount(nextIdx);
    setNodes((prev) =>
      prev.map((n) => (n.alive ? { ...n, committed: nextIdx } : n))
    );
    setRaftLog(
      `Committed log index #${nextIdx} across ${aliveCount}/5 live replicas in Term ${term}.`
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
      <p className="panel-kicker" style={{ margin: 0 }}>
        SYSTEMS SANDBOX // INTERACTIVE CONSENSUS &amp; ENTROPY LABS
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '16px',
        }}
      >
        {/* Lab 1: Raft Quorum Simulator */}
        <section className="hud-brackets" style={{ padding: '16px', background: 'rgba(8,8,12,0.86)' }}>
          <CornerBrackets />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <h3 className="hud-card-title" style={{ margin: 0 }}>
              LAB 01 // RAFT QUORUM SIMULATOR
            </h3>
            <span className="hud-mono" style={{ fontSize: '0.72rem', color: hasQuorum ? 'var(--green)' : 'var(--accent)' }}>
              TERM {term} · {aliveCount}/5 UP
            </span>
          </div>
          <p style={{ margin: '0 0 12px', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Inspired by <strong>raftlab</strong>. Click nodes to inject crashes/recoveries and test majority commit invariants.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
              gap: '6px',
              marginBottom: '12px',
            }}
          >
            {nodes.map((node) => (
              <button
                key={node.id}
                type="button"
                onClick={() => toggleNode(node.id)}
                style={{
                  padding: '8px 4px',
                  border: `1px solid ${
                    !node.alive
                      ? '#333'
                      : node.role === 'LEADER'
                      ? 'var(--green)'
                      : 'var(--accent-dim)'
                  }`,
                  background: !node.alive
                    ? 'rgba(255,255,255,0.02)'
                    : node.role === 'LEADER'
                    ? 'rgba(125,255,104,0.12)'
                    : 'var(--accent-tint)',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize: '1.1rem',
                    color: !node.alive ? 'var(--text-muted)' : 'var(--text)',
                  }}
                >
                  N{node.id}
                </div>
                <div
                  className="hud-mono"
                  style={{
                    fontSize: '0.62rem',
                    color: !node.alive
                      ? 'var(--text-muted)'
                      : node.role === 'LEADER'
                      ? 'var(--green)'
                      : 'var(--accent)',
                  }}
                >
                  {node.role}
                </div>
                <div className="hud-mono" style={{ fontSize: '0.62rem', color: 'var(--text-secondary)' }}>
                  idx:{node.committed}
                </div>
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
            <button type="button" className="hud-btn" style={{ padding: '6px 12px' }} onClick={proposeWrite}>
              PROPOSE KV WRITE
            </button>
            <button
              type="button"
              className="hud-btn-ghost"
              style={{ padding: '6px 12px' }}
              onClick={() => {
                hudAudio.playClick();
                setTerm(1);
                setLogCount(3);
                setNodes([
                  { id: 1, alive: true, role: 'LEADER', committed: 3 },
                  { id: 2, alive: true, role: 'FOLLOWER', committed: 3 },
                  { id: 3, alive: true, role: 'FOLLOWER', committed: 3 },
                  { id: 4, alive: true, role: 'FOLLOWER', committed: 3 },
                  { id: 5, alive: true, role: 'FOLLOWER', committed: 3 },
                ]);
                setRaftLog('Cluster reset: 5/5 healthy in Term 1.');
              }}
            >
              HEAL ALL
            </button>
          </div>

          <div
            className="hud-mono"
            style={{
              padding: '8px 10px',
              border: '1px solid var(--border-subtle)',
              background: '#010103',
              fontSize: '0.74rem',
              color: hasQuorum ? 'var(--text-secondary)' : 'var(--accent)',
            }}
          >
            &gt; {raftLog}
          </div>
        </section>

        {/* Lab 2: Shannon Entropy Inspector */}
        <section className="hud-brackets" style={{ padding: '16px', background: 'rgba(8,8,12,0.86)' }}>
          <CornerBrackets />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <h3 className="hud-card-title" style={{ margin: 0 }}>
              LAB 02 // SHANNON ENTROPY PROBE
            </h3>
            <span className="hud-mono" style={{ fontSize: '0.72rem', color: 'var(--green)' }}>
              {entropyStats.entropy.toFixed(2)} BITS/BYTE
            </span>
          </div>
          <p style={{ margin: '0 0 10px', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Inspired by <strong>rgbackup</strong>. Test how differential chunk entropy behaves on source code vs encrypted/padded evasion strings.
          </p>

          <div style={{ display: 'flex', gap: '6px', marginBottom: '8px', flexWrap: 'wrap' }}>
            {Object.entries(PAYLOAD_SAMPLES).map(([key, sample]) => (
              <button
                key={key}
                type="button"
                className="hud-mono"
                onClick={() => {
                  hudAudio.playClick();
                  setPayload(sample.text);
                }}
                style={{
                  padding: '4px 8px',
                  fontSize: '0.68rem',
                  border: '1px solid var(--border)',
                  background: 'rgba(255,255,255,0.03)',
                  color: 'var(--accent)',
                }}
              >
                LOAD {sample.label}
              </button>
            ))}
          </div>

          <textarea
            value={payload}
            onChange={(e) => setPayload(e.target.value)}
            rows={4}
            aria-label="Payload buffer for Shannon entropy calculation"
            className="hud-textarea"
            style={{ marginBottom: '10px', resize: 'vertical' }}
          />

          <div
            className="hud-mono"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '8px',
              fontSize: '0.72rem',
            }}
          >
            <div style={{ border: '1px solid var(--border-subtle)', padding: '6px 8px' }}>
              <div style={{ color: 'var(--text-muted)' }}>BYTES</div>
              <div style={{ color: 'var(--text)', fontWeight: 600 }}>{entropyStats.length}</div>
            </div>
            <div style={{ border: '1px solid var(--border-subtle)', padding: '6px 8px' }}>
              <div style={{ color: 'var(--text-muted)' }}>UNIQUE SYMBOLS</div>
              <div style={{ color: 'var(--text)', fontWeight: 600 }}>{entropyStats.uniqueBytes}</div>
            </div>
            <div style={{ border: '1px solid var(--border-subtle)', padding: '6px 8px' }}>
              <div style={{ color: 'var(--text-muted)' }}>SIGNAL</div>
              <div style={{ color: entropyStats.entropy > 5.0 ? 'var(--accent)' : 'var(--green)', fontWeight: 600 }}>
                {entropyStats.entropy > 5.0 ? 'ELEVATED' : 'BENIGN RANGE'}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
