export interface MetricRow {
  label: string;
  value: string;
  detail: string;
}

export interface DecisionRecord {
  title: string;
  choice: string;
  rejected: string;
  tradeoff: string;
}

export interface EvidenceSlot {
  id: string;
  filename: string;
  caption: string;
  command: string;
  expectedOutput: string;
  imageSrc?: string;
}

export interface SystemProject {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  category: 'systems' | 'security' | 'ml-infra' | 'research';
  primaryLang: string;
  stack: string[];
  repoUrl: string;
  status: string;
  brief: string;
  problem: string;
  architectureSummary: string;
  pipelineSteps: string[];
  metrics: MetricRow[];
  decisions: DecisionRecord[];
  limitations: string[];
  reproduceCmd: string;
  evidenceSlots: EvidenceSlot[];
}

export interface LogEntry {
  id: string;
  title: string;
  date: string;
  location: string;
  status: string;
  kind: 'EXPERIENCE' | 'BUG JOURNAL' | 'BENCHMARK' | 'ARCHITECTURE';
  summary: string;
  cards: {
    heading: string;
    body: string;
    expandedBody?: string;
  }[];
  repoRef?: string;
}

export interface CredentialItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  tier: 'VERIFIED' | 'ACTIVE' | 'CERTIFIED' | 'IN PROGRESS';
  status: 'achieved' | 'in_progress' | 'todo';
  description: string;
}

export const PROFILE = {
  name: 'Sneha C',
  handle: 'csneha9902',
  role: 'Software Engineer Intern Candidate',
  affiliation: 'BMSIT&M · Bengaluru, IN',
  degree: 'B.E. in Artificial Intelligence & Machine Learning',
  tenure: '2023 – 2027',
  cgpa: '8.76 / 10',
  availability: 'OPEN FOR HIRE',
  location: 'Bengaluru, India',
  email: 'csneha912@gmail.com',
  phone: '+91 9108626210',
  github: 'https://github.com/csneha9902',
  linkedin: 'https://www.linkedin.com/in/csneha99021',
  motto: 'Build deterministic systems. Measure under real faults. Disclose every blind spot.',
  headline:
    'Final-year AI & ML undergraduate building crash-safe storage, consensus systems, cryptographic ledgers, and verifiable ML infrastructure in C++17, Go, and Python.',
  activeObjective: {
    track: '2027 INTERNSHIP TRACK',
    name: 'SWE INTERN · SYSTEMS / FULL-STACK',
    goal: 'Seeking a Software Engineer Intern role across systems software, distributed infrastructure, security tooling, or full-stack product engineering.',
    highlights: [
      { label: '06', sub: 'SYSTEMS' },
      { label: '8.76', sub: 'CGPA' },
    ],
  },
};

export const SKILLS_MATRIX = [
  {
    group: 'LANGUAGES',
    items: ['C++17', 'Go', 'Python', 'Java', 'TypeScript', 'SQL'],
  },
  {
    group: 'CORE CS',
    items: [
      'Data Structures & Algorithms',
      'Object-Oriented Programming',
      'Distributed Systems (Raft)',
      'Concurrency',
      'File Systems & Durability',
    ],
  },
  {
    group: 'SYSTEMS & TOOLING',
    items: ['CMake', 'GoogleTest', 'pytest', 'gRPC / net/rpc', 'SQLite STRICT', 'GitHub Actions CI'],
  },
  {
    group: 'WEB & MOBILE',
    items: ['React Native (Expo)', 'React', 'FastAPI', 'REST APIs'],
  },
  {
    group: 'ML (SUPPORTING)',
    items: ['PyTorch', 'SpikingJelly', 'Scikit-learn', 'TensorFlow', 'MNE'],
  },
];

export const SYSTEMS: SystemProject[] = [
  {
    id: 'rgbackup',
    code: 'SYS-01',
    name: 'rgbackup',
    subtitle: 'Ransomware-Aware Deduplicating Backup Engine',
    category: 'systems',
    primaryLang: 'C++17',
    stack: ['C++17', 'CMake', 'OpenSSL', 'GoogleTest', 'FastCDC', 'Python'],
    repoUrl: 'https://github.com/csneha9902/rgbackup',
    status: '11 GoogleTest suites · 168 evaluation trials',
    brief: 'FastCDC content-addressed backup engine with F_FULLFSYNC crash barriers and 6-signal ransomware snapshot detection.',
    problem:
      'Deduplicating backup engines optimize storage by reusing immutable chunks across snapshots—which turns silent when ransomware encrypts primary files and scheduled backups store ciphertext over clean history.',
    architectureSummary:
      'Streams files through a 256-entry 64-bit Gear-hash FastCDC chunker (2–8–64 KB bounds), writes SHA-256 content-addressed chunks atomically via temp-file + F_FULLFSYNC/fsync + rename + directory sync, manages retention with flock()-protected mark-and-sweep GC, and scores snapshots with a 6-signal anomaly detector.',
    pipelineSteps: [
      'CLI (init / backup / list / restore / verify / scan / gc)',
      'Streaming FastCDC Chunker (Gear hash, 2–8–64 KB)',
      'SHA-256 CAS Store + Canonical Manifest (snapshot_id = SHA256(bytes))',
      'POSIX Durability Wrapper (F_FULLFSYNC on macOS / fsync on Linux)',
      '6-Signal Detector (churn, new-chunk ratio, entropy delta, magic bytes, rename pairing)',
    ],
    metrics: [
      { label: 'FastCDC 8 KB Dedup', value: '4.72x', detail: 'vs. 2.67x Fixed 8 KB (6-release source tree, Apple M2)' },
      { label: 'Ingest Throughput', value: '10.70 MB/s', detail: '3.85x faster than Fixed 8 KB (2.78 MB/s) under F_FULLFSYNC' },
      { label: 'Restore Speed', value: '146.93 MB/s', detail: '182.69 MB/s with FastCDC 16 KB · 6.5 MB peak RSS' },
      { label: 'Held-Out Detection', value: '83.3% TPR / 0.0% FPR', detail: '40/48 attacks caught, 0/54 false alarms across 9 benign workloads' },
    ],
    decisions: [
      {
        title: 'macOS F_FULLFSYNC over plain fsync()',
        choice: 'Route every chunk & manifest barrier through fcntl(fd, F_FULLFSYNC) on macOS.',
        rejected: 'Calling fsync(fd) directly across all platforms.',
        tradeoff: 'Guarantees real NVMe media flush on APFS at the cost of lower small-chunk ingest (~10.7 MB/s).',
      },
      {
        title: 'Mark-and-Sweep GC with flock() over Refcounts',
        choice: 'Derive live chunks from immutable manifests under exclusive flock() and a 3600s grace window.',
        rejected: 'Mutable per-chunk reference counters.',
        tradeoff: 'Immune to SIGKILL mid-backup refcount corruption; scans all manifests during gc.',
      },
    ],
    limitations: [
      'Explicitly fails on detector-aware Base64 + prose-padded + fake-magic evasion (0/8 detected, mean score 0.454 < 0.55 threshold).',
      'Minimum changed-file gate (< 5 files) intentionally skips single-file edits to avoid false alarms on ZIP/archive updates.',
      'Not append-only/WORM: malware with write access to the repo directory can delete objects/ or snapshots/.',
    ],
    reproduceCmd: 'cmake -B build -G Ninja && cmake --build build --parallel && ctest --test-dir build --output-on-failure',
    evidenceSlots: [
      {
        id: 'rg-1',
        filename: 'ctest-11-suites.png',
        caption: 'GoogleTest 11-suite run (SIGKILL crash, 1-byte corruption, 10MB boundary shift, GC)',
        command: 'ctest --test-dir build --output-on-failure',
        expectedOutput: '11/11 test suites passed including crash recovery and case-collision checks',
      },
      {
        id: 'rg-2',
        filename: 'fastcdc-benchmark.png',
        caption: '5-rep FastCDC vs Fixed 8 KB dedup & F_FULLFSYNC throughput comparison',
        command: 'python3 benchmark/run_benchmark.py --bin ./build/rgbackup --local-multiversion --reps 5',
        expectedOutput: 'Table comparing 2.67x vs 4.72x dedup ratio and 10.70–16.80 MB/s ingest',
      },
      {
        id: 'rg-3',
        filename: 'ransomware-scan-cli.png',
        caption: 'Simulator attack + scan verdict naming the last clean snapshot',
        command: './build/rgbackup scan /tmp/rg_repo HEAD',
        expectedOutput: 'Flagged snapshot score, triggered signals, and clean restore snapshot ID',
      },
    ],
  },
  {
    id: 'raftlab',
    code: 'SYS-02',
    name: 'raftlab',
    subtitle: 'Raft Key-Value Store with Fault Injection',
    category: 'systems',
    primaryLang: 'Go',
    stack: ['Go', 'net/rpc', 'Porcupine', 'CRC32', 'F_FULLFSYNC', 'Python'],
    repoUrl: 'https://github.com/csneha9902/raftlab',
    status: '600/600 chaos runs (-race) · 9 ADRs',
    brief: 'Linearizable Raft KV store in Go verified across 600 seeded chaos runs with Porcupine and real disk crash hooks.',
    problem:
      'Distributed KV stores must preserve strict linearizability when leaders crash mid-commit, network partitions isolate stale leaders, and RPC packets drop, duplicate, or reorder.',
    architectureSummary:
      'Implements Figure 2 & Section 8 Raft consensus in Go behind a replicated KV state machine with (ClientID, SeqNum) exactly-once Clerk semantics, ReadIndex quorum heartbeats, a clean Transport split (SimNetwork vs TCP NetTransport), and CRC32 + F_FULLFSYNC atomic disk persistence.',
    pipelineSteps: [
      'Clerk Client (62-bit ClientID + serialized SeqNum)',
      'pkg/kv State Machine (single-goroutine applyLoop + dedup table)',
      'pkg/raft (Election, Fast Back-off, Figure 8 Commit, ReadIndex)',
      'pkg/storage (CRC32 RFT1 frame + Atomic Rename + 5 crash hooks)',
      'pkg/chaos (SimNetwork fault injection + Porcupine dual oracle)',
    ],
    metrics: [
      { label: 'Chaos Fault Matrix', value: '600 / 600 PASS', detail: '100 seeded runs × 6 fault scenarios under go test -race' },
      { label: 'Leader Failover', value: '460.06 ms', detail: 'Median leader crash → next committed write (3-node M2 loopback)' },
      { label: 'Node Catch-Up', value: '48.97 ms', detail: 'Median crashed follower restart → last_applied >= commit_index' },
      { label: 'ReadIndex Throughput', value: '111.65 ops/s', detail: '8 concurrent clients, p50 69.73 ms / p95 116.36 ms (vs 74.15 ops/s ReadViaLog)' },
    ],
    decisions: [
      {
        title: 'ReadIndex Quorum Heartbeat over Leader Leases',
        choice: 'Confirm leadership with a majority heartbeat round at readIdx = commitIndex.',
        rejected: 'Wall-clock leader leases or reading all Gets through the Raft log.',
        tradeoff: 'Avoids clock-skew linearizability bugs and disk F_FULLFSYNC on reads, paying 1 majority RTT.',
      },
      {
        title: 'Dual Linearizability Verification',
        choice: 'Check every chaos history with Porcupine + cross-check bounded runs with CheckLinearizableCustom.',
        rejected: 'Final-state equality checks alone.',
        tradeoff: 'Catches intermediate stale reads and validates the Porcupine KVModel against adversarial traces.',
      },
    ],
    limitations: [
      'No log compaction/snapshots yet: Raft logs grow unboundedly and DiskStorage rewrites full state on Save().',
      'Static cluster membership at startup; crash-stop/network-fault model only (no Byzantine healing).',
      'Chaos matrix runs over in-process SimNetwork rather than kernel-level tc/pfctl packet shaping.',
    ],
    reproduceCmd: 'ulimit -n 10240 && go test -race -v -count=1 ./pkg/chaos -runs=100 -timeout 15m',
    evidenceSlots: [
      {
        id: 'rf-1',
        filename: 'chaos-matrix-race.png',
        caption: '600-run fault-injection matrix passing under Go race detector',
        command: 'go test -race -v -count=1 ./pkg/chaos -runs=100',
        expectedOutput: 'PASS across LeaderCrash, MinorityPartition, PartitionAndHeal, PacketLossReorderDup',
      },
      {
        id: 'rf-2',
        filename: 'cluster-demo-asciinema.png',
        caption: '3-node real TCP cluster failover and raftctl status output',
        command: 'python3 scripts/cluster_demo.py --nodes 3',
        expectedOutput: 'Live leader election, write propagation, and automatic failover after kill',
      },
      {
        id: 'rf-3',
        filename: 'loopback-bench.png',
        caption: 'ReadIndex vs ReadViaLog throughput and recovery latency summary',
        command: 'python3 scripts/bench.py',
        expectedOutput: '5-rep median failover, catch-up, ops/s, and p50/p95 latency',
      },
    ],
  },
  {
    id: 'custodylog',
    code: 'SYS-03',
    name: 'custodylog (ChainLens)',
    subtitle: 'Tamper-Evident Forensic Timeline Builder',
    category: 'security',
    primaryLang: 'Python',
    stack: ['Python', 'SQLite STRICT', 'Ed25519', 'RFC 6962 Merkle', 'Pydantic'],
    repoUrl: 'https://github.com/csneha9902/custodylog',
    status: '330/330 covered mutations detected',
    brief: 'Normalizes Windows EVTX, Linux syslog, and Chrome history into a SQLite ledger backed by RFC 6962 Merkle proofs and Ed25519 Signed Tree Heads.',
    problem:
      'Merging heterogeneous forensic logs into one UTC timeline makes silent post-collection row edits, deletions, or reordering hard to detect.',
    architectureSummary:
      'Parses EVTX, syslog (with DST fold handling), and Chrome SQLite backups into deterministic Canonical JSON v1 leaves, commits both evidence_source provenance and normalized events in a single fullfsync SQLite STRICT transaction, and signs RFC 6962 Merkle roots with Ed25519 for off-host pinned verification.',
    pipelineSteps: [
      'Raw Evidence (EVTX / Syslog / Chrome SQLite) + SHA-256 + RecordID Gap Check',
      'Lossless Parsers → Canonical JSON v1 (UTC, no floats, ASCII keys)',
      'Atomic SQLite STRICT Transaction (fullfsync + BEFORE UPDATE/DELETE triggers)',
      'RFC 6962 Binary Merkle Tree (0x00 leaf / 0x01 node) + Ed25519 STH',
      'Standalone Verifier (field-level diff + inclusion + pinned STH consistency)',
    ],
    metrics: [
      { label: 'Covered DB Mutations', value: '330 / 330 (100%)', detail: '11 mutation types × 30 randomized runs each detected & pinpointed' },
      { label: 'Uncovered Boundary', value: '0 / 30 (Expected)', detail: 'findings_edit_uncovered explicitly documented outside Merkle root' },
      { label: 'Rule CL-003 / CL-004', value: '1.00 F1', detail: 'Evaluated against pinned EVTX-ATTACK-SAMPLES & LogHub OpenSSH_2k' },
      { label: 'Canon Validation', value: 'Zero Float Drift', detail: 'Strict [-2^53, 2^53] int bounds, no Unicode normalization' },
    ],
    decisions: [
      {
        title: 'Bind evidence_sources as Merkle Leaves',
        choice: 'Hash raw file SHA-256, byte size, CLI flags, and EVTX gaps as "evidence_source" leaves.',
        rejected: 'Storing source metadata in an unhashed SQLite lookup table.',
        tradeoff: 'Prevents silent tampering with provenance metadata (file_sha256, --tz, --year).',
      },
      {
        title: 'Typed Column + Canonical JSON Cross-Check',
        choice: 'Re-serialize typed STRICT columns during verify() and assert byte equality with canonical_json.',
        rejected: 'Trusting canonical_json alone or reconstructing JSON solely from columns.',
        tradeoff: 'Catches both column-only SQL edits and raw JSON blob tampering while preserving SQL query speed.',
      },
    ],
    limitations: [
      'Tamper-evident from ingest forward—cannot prove source logs were unaltered prior to acquisition.',
      'Local STH timestamps use host clock (no RFC 3161 TSA anchor in v1).',
      'Uses Python deterministic JSON profile (canon_version: 1) rather than cross-language RFC 8785 JCS.',
    ],
    reproduceCmd: 'pytest --cov=chainlens && python -m chainlens.eval.mutate && python scripts/tamper_demo.py',
    evidenceSlots: [
      {
        id: 'cl-1',
        filename: 'tamper-demo-diff.png',
        caption: 'Standalone verifier pinpointing modified event field and Merkle proof failure',
        command: 'python scripts/tamper_demo.py',
        expectedOutput: 'Field-level diff showing tampered leaf index, expected vs actual SHA-256',
      },
      {
        id: 'cl-2',
        filename: 'mutation-matrix-360.png',
        caption: '360-trial database mutation evaluation scorecard',
        command: 'python -m chainlens.eval.mutate',
        expectedOutput: '100% detection across 11 covered categories + uncovered findings boundary',
      },
      {
        id: 'cl-3',
        filename: 'chainlens-html-report.png',
        caption: 'Self-contained HTML forensic timeline & rule findings report',
        command: 'chainlens verify --db case.db --pubkey keys/verify.pub --pinned-sth checkpoint.sth.json',
        expectedOutput: 'Verified STH signature, inclusion summary, and CL-001..006 findings',
      },
    ],
  },
  {
    id: 'leakcheck',
    code: 'SYS-04',
    name: 'leakcheck',
    subtitle: 'Data-Leakage Auditor for ML Pipelines',
    category: 'ml-infra',
    primaryLang: 'Python',
    stack: ['Python', 'scikit-learn', 'pandas', 'blake2b', 'pytest', 'GitHub Actions'],
    repoUrl: 'https://github.com/csneha9902/leakcheck',
    status: '60/60 clean · 29/31 planted leaks · CI Ubuntu & macOS',
    brief: 'Deterministic zero-network ML split & pipeline auditor that catches duplicate, group, sliding-window, temporal, and fit-time preprocessing leakage.',
    problem:
      'ML evaluation scores are routinely inflated when overlapping subject/EEG windows cross train/test splits or preprocessors are fitted before splitting.',
    architectureSummary:
      'Normalizes tabular/array splits in bounded 10,000-row chunks using canonical blake2b row hashing, hashes group tokens so shareable JSON/HTML reports emit zero raw PII, and combines watch(pipeline) fit-entry tracing with fitted-parameter inspection across scikit-learn preprocessors.',
    pipelineSteps: [
      'Split Inputs (X_train, X_test, groups, time) + Optional watch(pipeline)',
      'Chunked Canonical blake2b Row Hasher (10k-row chunks)',
      '7 Structural & Heuristic Checks (Exact, Near-Dup, Group/Window, Temporal, Fit-Time, Target, CV)',
      'Hashed AuditReport (zero raw rows/PII emitted)',
      'Self-Contained summary() / to_json() / to_html()',
    ],
    metrics: [
      { label: 'Clean Pipeline FPR', value: '0 / 60 (0.0%)', detail: 'Zero false failures or warnings across 5 clean modes' },
      { label: 'Planted Leak Suite', value: '29 / 31 Caught', detail: '5/5 preprocessors, 3/3 temporal, 3/3 group, 2/2 window autocorrelation' },
      { label: 'OpenML EEG Inflation', value: '+0.4495 Acc Caught', detail: 'RandomForest 0.9302 leaky vs 0.4807 clean · 5/5 seeds caught' },
      { label: 'UCI HAR Inflation', value: '+0.0465 Acc Caught', detail: 'HistGradientBoosting 0.9879 leaky vs 0.9414 clean · 5/5 caught' },
    ],
    decisions: [
      {
        title: 'Dual Fit-Time Detection (watch + Param Diff)',
        choice: 'Pair entry-point row hashing in watch() with fitted-attribute inspection for StandardScaler/PCA/Imputer.',
        rejected: 'Monkey-patching fit() alone.',
        tradeoff: 'Catches pre-split scaler.fit(X_all) and warns when sklearn.base.clone() strips wrappers.',
      },
      {
        title: 'Hashed Group Tokens & Zero-Network HTML',
        choice: 'Hash overlapping group IDs via blake2b and generate pure-Python offline HTML reports.',
        rejected: 'Printing raw patient/user IDs or loading CDN chart JS.',
        tradeoff: 'Shareable reports never expose PII or require external network access.',
      },
    ],
    limitations: [
      'A clean report does not prove a pipeline is leak-free—only that enabled checks found nothing.',
      'Blind to shuffled sliding windows lacking group IDs and multi-feature nonlinear interactions (e.g. XOR target leak).',
      'Near-duplicate check is opt-in and capped at near_dup_max_rows (25,000) to avoid O(N^2) blowup.',
    ],
    reproduceCmd: 'uv run pytest -v --cov=leakcheck && uv run python -m benchmarks.run_all',
    evidenceSlots: [
      {
        id: 'lc-1',
        filename: 'leakcheck-html-report.png',
        caption: 'Self-contained HTML audit report with severity tiers and hashed group tokens',
        command: 'leakcheck demo --html-out demo_report.html',
        expectedOutput: 'Interactive zero-network HTML audit breakdown with check statuses',
      },
      {
        id: 'lc-2',
        filename: 'inflation-benchmark.png',
        caption: 'UCI HAR & OpenML EEG Eye State leaky vs clean accuracy inflation run',
        command: 'uv run python -m benchmarks.run_all',
        expectedOutput: '5-seed table comparing leaky split inflation vs leakcheck detection',
      },
    ],
  },
  {
    id: 'driftgraph',
    code: 'SYS-05',
    name: 'driftgraph',
    subtitle: 'Entra ID Permission Drift & Escalation Path Analyzer',
    category: 'security',
    primaryLang: 'Python',
    stack: ['Python', 'NetworkX', 'httpx', 'MSAL', 'Terraform', 'Jinja2'],
    repoUrl: 'https://github.com/csneha9902/driftgraph',
    status: '31 tests (90% cov) · 6/6 seeded recall',
    brief: 'Read-only Microsoft Entra ID graph collector and snapshot-to-snapshot privilege escalation drift detector with --redact HTML reports.',
    problem:
      'In Microsoft Entra ID, routine changes—like granting a user app ownership—can quietly shorten multi-hop escalation paths to privileged directory roles.',
    architectureSummary:
      'Enforces strictly GET-only Graph API queries via httpx + MSAL, constructs a NetworkX MultiDiGraph keyed by immutable Entra GUIDs, runs bounded reverse-BFS (max_depth=5) from privileged roleTemplateIds, diffs snapshots for NEW_PATH/SHORTENED_PATH drift, and outputs redacted single-file HTML/SVG reports.',
    pipelineSteps: [
      'Terraform Lab (dg-lab-* seeded weaknesses in disposable Entra tenant)',
      'GET-Only Collector (httpx + MSAL + 429 Retry-After)',
      'NetworkX MultiDiGraph (immutable GUIDs + direct-only member_of)',
      'Bounded Reverse-BFS (max_depth=5) + Snapshot Drift Diff',
      'Self-Contained Redacted HTML + Inline SVG Escalation Subgraph',
    ],
    metrics: [
      { label: 'Seeded Recall', value: '6 / 6 (100%)', detail: 'SEED-01..SEED-06 escalation weaknesses detected on lab fixtures' },
      { label: 'Negative Controls', value: '2 / 2 Passed · 0 FP', detail: 'Correctly ignores nested group & User.Read.All non-escalation edges' },
      { label: 'Engine Runtime', value: '2.27 ms median', detail: 'Peak traced memory 166.5 KiB (CLI end-to-end 256.52 ms)' },
      { label: 'Test Coverage', value: '31 passed · 90%', detail: 'Includes respx HTTP mocks & Hypothesis diff property invariants' },
    ],
    decisions: [
      {
        title: 'Direct-Only member_of & appRoleAssignments',
        choice: 'Block Group -> Group hops for Entra directory roles and inspect consented appRoleAssignments.',
        rejected: 'Transitive group closure or Application.requiredResourceAccess.',
        tradeoff: 'Eliminates false positives on Entra semantics (verified by NEG-02), scoped to directory roles over Azure RBAC.',
      },
      {
        title: 'Universal roleTemplateId & Tier-0 Boundaries',
        choice: 'Key roles by roleTemplateId GUIDs and exclude User/Helpdesk Admin from Tier-0 credential reset.',
        rejected: 'Fragile displayName strings or flagging all password-reset roles.',
        tradeoff: 'Cross-tenant invariant and respects Entra Tier-0 protection boundaries.',
      },
    ],
    limitations: [
      'Live terraform apply + driftgraph collect against a live Entra tenant has not been executed in the current sandbox (verified via recorded lab fixtures & respx mocks).',
      'Designed for lab-sized tenants (~20–50 principals); enterprise scale requires $delta queries and streaming SQLite/Parquet.',
    ],
    reproduceCmd: 'uv run pytest --cov=driftgraph && uv run driftgraph diff tests/fixtures/lab_seeded.json tests/fixtures/lab_drift_after.json --redact --out reports/demo.html',
    evidenceSlots: [
      {
        id: 'dg-1',
        filename: 'driftgraph-redacted-report.png',
        caption: 'Single-file HTML drift verdict with inline SVG escalation subgraph',
        command: 'uv run driftgraph diff tests/fixtures/lab_seeded.json tests/fixtures/lab_drift_after.json --redact --out reports/demo.html',
        expectedOutput: 'NEW_PATH verdict showing dg-lab-user-10 -> Application Administrator (3 hops)',
      },
      {
        id: 'dg-2',
        filename: 'driftgraph-eval-json.png',
        caption: 'Seeded recall & negative control JSON evaluation harness',
        command: 'uv run driftgraph eval --json',
        expectedOutput: '6/6 recall, 2/2 negative controls, 0 baseline false positives',
      },
    ],
  },
  {
    id: 'major-project-snn',
    code: 'SYS-06',
    name: 'major-project-SNN',
    subtitle: 'Event-Driven Spiking Neural Network for Cognitive Health',
    category: 'research',
    primaryLang: 'Python / React',
    stack: ['Python', 'PyTorch', 'SpikingJelly', 'MNE', 'FastAPI', 'React'],
    repoUrl: 'https://github.com/csneha9902/major-project-SNN',
    status: '95/95 tests passing · 7 test phases',
    brief: 'EEG/HRV cognitive-state classification with SpikingJelly LIF neurons, subject-disjoint DEAP evaluation, and Bellman Q-Learning difficulty adaptation.',
    problem:
      'EEG affective/cognitive state models often leak subject identity across random splits while failing to separate synthetic demo traces from held-out clinical evaluation.',
    architectureSummary:
      'Enforces zero subject overlap via GroupShuffleSplit on DEAP .dat recordings, extracts 128-dim Welch PSD features across 32 EEG channels × 4 bands (Delta/Theta/Alpha/Beta), classifies arousal via a 3-layer SpikingJelly LIF network (ArcTan surrogate gradients), adapts task difficulty with tabular Bellman Q-Learning, and exposes dual Research & Clinical portals in FastAPI + React.',
    pipelineSteps: [
      'DEAP Dataset Loader (GroupShuffleSplit, 0 subject overlap)',
      'Welch PSD Feature Extractor (32 channels × 4 EEG bands = 128-dim)',
      'DEAPArousalSNN (Poisson encoding + Multi-Step LIF + ArcTan surrogate)',
      'Tabular Bellman Q-Learning Engine (s -> s\', epsilon decay)',
      'FastAPI Backend + Dual-Portal React UI (DEMO vs RESEARCH isolation)',
    ],
    metrics: [
      { label: 'Automated Test Suite', value: '95 / 95 PASS', detail: 'Covers DEAP loader, PSD, LIF traces, Q-learning, API & reproducibility' },
      { label: 'Subject Isolation', value: '0 Overlap', detail: 'Strict GroupShuffleSplit disjoint subject partitioning verified in Phase 8' },
      { label: 'Feature Space', value: '128-Dim PSD', detail: '32 EEG channels × Delta (1–4), Theta (4–8), Alpha (8–13), Beta (13–30 Hz)' },
      { label: 'Dual Portals', value: 'Research + Hub', detail: 'Explicit UI separation between synthetic DEMO and held-out RESEARCH' },
    ],
    decisions: [
      {
        title: 'Subject-Wise Disjoint Splitting over Random Windows',
        choice: 'Partition DEAP trials strictly by subject ID before feature/window extraction.',
        rejected: 'Random trial/window shuffling across all subjects.',
        tradeoff: 'Lower headline accuracy than leaky splits, ensuring genuine cross-subject generalization.',
      },
      {
        title: 'Strict DEMO vs RESEARCH Mode Isolation',
        choice: 'Separate synthetic interactive traces from real DEAP held-out benchmarks in API and UI.',
        rejected: 'Substituting synthetic waveforms when local .dat files are absent.',
        tradeoff: 'Zero fabricated research metrics; requires local DEAP dataset for benchmark runs.',
      },
    ],
    limitations: [
      'Full DEAP held-out benchmark execution requires the local s01.dat..s32.dat dataset directory.',
      'Tabular Q-learning adapter targets discrete difficulty states rather than continuous multi-objective curriculum spaces.',
    ],
    reproduceCmd: 'MNE_DONTWRITE_HOME=true python3 -m pytest backend/tests/ -v --tb=short',
    evidenceSlots: [
      {
        id: 'snn-1',
        filename: 'snn-research-portal.png',
        caption: 'Academic Research & Benchmark Lab portal (/research)',
        command: './run.sh  # http://localhost:5173/research',
        expectedOutput: 'Held-out SNN vs SVM/RF comparison & provenance guardrails',
      },
      {
        id: 'snn-2',
        filename: 'snn-clinical-hub.png',
        caption: 'Clinical Neuro-Monitoring Hub & spike trace viewer (/dashboard)',
        command: './run.sh  # http://localhost:5173/dashboard',
        expectedOutput: 'LIF membrane/spike traces & Q-learning difficulty recommendation',
      },
      {
        id: 'snn-3',
        filename: 'pytest-95-pass.png',
        caption: '95/95 unit & integration test scorecard across 7 phases',
        command: 'MNE_DONTWRITE_HOME=true python3 -m pytest backend/tests/ -v',
        expectedOutput: '95 passed across pipeline, SNN, Q-learning, API, and reproducibility suites',
      },
    ],
  },
];

export const LOGS: LogEntry[] = [
  {
    id: 'exp-goldtree',
    title: 'EXPERIENCE: GOLDTREE GROUP OF BUSINESS',
    date: 'AUG 2026 – OCT 2026',
    location: 'REMOTE · FULL STACK DEVELOPER INTERN',
    status: 'COMPLETED',
    kind: 'EXPERIENCE',
    summary:
      'Built an offline-first Medicine Reminder mobile application in React Native (Expo) and TypeScript with deterministic local persistence and adherence reporting.',
    cards: [
      {
        heading: 'OFFLINE-FIRST DATA LAYER',
        body: 'Designed and implemented a 6-table local SQLite schema in Expo / React Native with TypeScript models so schedules, doses, and adherence logs operate cleanly without connectivity.',
        expandedBody:
          'Structured normalized tables for medications, dose schedules, intake events, snooze/skip states, profile metadata, and report snapshots so state stays consistent across app restarts.',
      },
      {
        heading: 'NOTIFICATIONS & MISSED-DOSE ENGINE',
        body: 'Engineered local notification scheduling paired with missed-dose detection windows to surface overdue reminders accurately.',
        expandedBody:
          'Handled reschedule transitions when doses are marked taken late or skipped, avoiding duplicate alerts.',
      },
      {
        heading: 'PDF HEALTH REPORT',
        body: 'Built an exportable PDF Health Report summarizing dose adherence metrics and history for patient/clinician sharing.',
      },
      {
        heading: 'STACK & OWNERSHIP',
        body: 'React Native (Expo), TypeScript, SQLite, local notifications, and PDF generation owned end-to-end as Full Stack Developer Intern.',
      },
    ],
  },
  {
    id: 'exp-alchemy',
    title: 'EXPERIENCE: ALCHEMY TECHSOL',
    date: 'JUL 2026 – SEP 2026',
    location: 'BENGALURU, INDIA · IT SUPPORT INTERN',
    status: 'COMPLETED',
    kind: 'EXPERIENCE',
    summary:
      'Supported enterprise IT infrastructure operations on an Alchemy–IBM engagement covering networking, Microsoft 365, and Active Directory / Azure administration.',
    cards: [
      {
        heading: 'IDENTITY & ACCESS OPS',
        body: 'Administered Active Directory and Azure AD / Entra user accounts, permissions, and Microsoft 365 operational workflows.',
      },
      {
        heading: 'NETWORKING & INFRASTRUCTURE',
        body: 'Diagnosed workstation and network connectivity incidents on an enterprise IBM engagement, informing later security tooling like driftgraph and custodylog.',
      },
    ],
  },
  {
    id: 'log-raftlab-bugs',
    title: 'BUG JOURNAL: RAFTLAB CONSENSUS & RACE FIXES',
    date: 'DEC 2026',
    location: 'REPO: CSNEHA9902/RAFTLAB',
    status: '6 DEFECTS RESOLVED',
    kind: 'BUG JOURNAL',
    repoRef: 'https://github.com/csneha9902/raftlab',
    summary:
      'Real concurrency, socket lifecycle, and client ordering defects uncovered under go test -race and loopback benchmarking.',
    cards: [
      {
        heading: '1. READINDEX GOROUTINE LEAK',
        body: 'Inline go func() waiting on <-ctx.Done() inside sync.Cond.Wait() leaked whenever commitWaiter woke early on normal commits.',
        expandedBody: 'Fixed by replacing the inline goroutine with context.AfterFunc + defer stopAfter() in pkg/raft/node.go.',
      },
      {
        heading: '2. NETTRANSPORT.CLOSE() HANG',
        body: 'net.Listener.Close() stopped new accepts while active ServeConn TCP sockets held wg.Wait() open.',
        expandedBody: 'Tracked accepted net.Conn handles and closed them explicitly inside Close(); verified via waitGoroutinesSettled.',
      },
      {
        heading: '3. CONCURRENT CLERK OUT-OF-ORDER SEQ',
        body: 'Shared Clerk calls incremented seqNum atomically without per-session request serialization, causing SeqNum=2 to race ahead of SeqNum=1.',
        expandedBody: 'Added reqMu serialization in pkg/client/clerk.go so retries and sequential ops stay ordered.',
      },
      {
        heading: '4. PER-NODE BENCHMARK POLLING & CLEAN CLONE',
        body: 'Added KVRPC.Status so bench.py verifies the restarted follower’s last_applied >= target_commit, and anchored /raftd in .gitignore.',
      },
    ],
  },
  {
    id: 'log-rgbackup-durability',
    title: 'CASE LOG: APFS F_FULLFSYNC & RANSOMWARE EVASION',
    date: 'DEC 2026',
    location: 'REPO: CSNEHA9902/RGBACKUP',
    status: 'EMPIRICALLY MEASURED',
    kind: 'BENCHMARK',
    repoRef: 'https://github.com/csneha9902/rgbackup',
    summary:
      'Why FastCDC outperforms Fixed chunking 3.85x under real macOS APFS durability barriers—and where entropy-based ransomware detection still breaks.',
    cards: [
      {
        heading: 'WHY FASTCDC BEATS FIXED BY 3.85X',
        body: 'Under F_FULLFSYNC, every new chunk triggers temp write + F_FULLFSYNC + rename + dir F_FULLFSYNC. FastCDC 8 KB cuts unique chunks from 1,362 to 340.',
        expandedBody: 'Resulting ingest jumps from 2.78 MB/s (Fixed 8 KB) to 10.70 MB/s (FastCDC 8 KB) and 16.80 MB/s (FastCDC 16 KB).',
      },
      {
        heading: 'HONEST EVASION FAILURE (0 / 8)',
        body: 'Base64-encoding ciphertext, padding with natural-language prose, and prepending valid magic headers held mean score to 0.454 (< 0.55 threshold).',
        expandedBody: 'Documented as an explicit limitation rather than tuning thresholds overfit to one evasion seed.',
      },
    ],
  },
  {
    id: 'log-leakcheck-eeg',
    title: 'STUDY: MEASURED LEAKAGE INFLATION ON EEG & HAR',
    date: 'DEC 2026',
    location: 'REPO: CSNEHA9902/LEAKCHECK',
    status: 'REPRODUCIBLE',
    kind: 'BENCHMARK',
    repoRef: 'https://github.com/csneha9902/leakcheck',
    summary:
      'Quantifying how naive chronological/window splitting inflates RandomForest accuracy by +44.95% on OpenML EEG Eye State and +4.65% on UCI HAR.',
    cards: [
      {
        heading: 'OPENML EEG EYE STATE (ID=1471)',
        body: 'RandomForest drops from 0.9302 ± 0.0036 (leaky split) to 0.4807 ± 0.0856 (clean subject/temporal split)—a +0.4495 artificial inflation caught 5/5 times.',
      },
      {
        heading: 'UCI HAR V240 (30 SUBJECTS)',
        body: 'HistGradientBoosting drops from 0.9879 to 0.9414 when subject boundaries are enforced (+0.0465 inflation caught 5/5 times).',
      },
    ],
  },
];

export const CREDENTIALS: CredentialItem[] = [
  {
    id: 'cred-bms',
    title: 'B.E. IN ARTIFICIAL INTELLIGENCE & MACHINE LEARNING',
    issuer: 'BMS Institute of Technology and Management · Bengaluru',
    date: '2023 – 2027 · CGPA 8.76 / 10',
    tier: 'ACTIVE',
    status: 'achieved',
    description: 'Final-year undergraduate specializing in systems engineering, distributed consensus, security tooling, and applied ML.',
  },
  {
    id: 'cred-gcp',
    title: 'GOOGLE CLOUD DATA ANALYTICS CERTIFICATE',
    issuer: 'Google Cloud',
    date: 'MAY 2026',
    tier: 'CERTIFIED',
    status: 'achieved',
    description: 'Completed Google Cloud Data Analytics certification covering cloud data pipelines, analytics, and SQL workflows.',
  },
  {
    id: 'cred-infosys',
    title: 'DEEP LEARNING FOR DEVELOPERS',
    issuer: 'Infosys Springboard',
    date: 'APR 2026',
    tier: 'CERTIFIED',
    status: 'achieved',
    description: 'Certification in neural network architectures, training workflows, and practical deep learning implementation.',
  },
  {
    id: 'cred-astra',
    title: 'SOCIAL TEAM HEAD · ASTRA CLUB',
    issuer: 'BMS Institute of Technology & Management',
    date: 'SEP 2025 – PRESENT',
    tier: 'VERIFIED',
    status: 'achieved',
    description: 'Leading social outreach, technical community coordination, and campus initiatives for Astra Club.',
  },
  {
    id: 'cred-systems-suite',
    title: '6 DOCUMENTED SYSTEMS + CI SUITES SHIPPED',
    issuer: 'GitHub · csneha9902',
    date: '2026',
    tier: 'VERIFIED',
    status: 'achieved',
    description: 'Published rgbackup, raftlab, custodylog, leakcheck, driftgraph, and major-project-SNN with ADRs, benchmarks, and reproducible test suites.',
  },
  {
    id: 'cred-screenshots',
    title: 'CAPTURE LIVE TERMINAL & UI SCREENSHOTS',
    issuer: 'Local Verification Queue',
    date: 'IN PROGRESS',
    tier: 'IN PROGRESS',
    status: 'in_progress',
    description: 'Slots staged across all 6 system pages for real terminal benchmark runs and UI captures once local verification finishes.',
  },
  {
    id: 'cred-entra-lab',
    title: 'EXECUTE LIVE ENTRA TENANT TERRAFORM LAB',
    issuer: 'driftgraph · Live Verification',
    date: 'PLANNED',
    tier: 'IN PROGRESS',
    status: 'in_progress',
    description: 'Run terraform apply + driftgraph collect against a disposable Azure Entra ID P2 test tenant.',
  },
  {
    id: 'cred-intern',
    title: 'JOIN 2027 SOFTWARE ENGINEER INTERN TEAM',
    issuer: 'Bengaluru / Remote',
    date: 'OPEN FOR HIRE',
    tier: 'IN PROGRESS',
    status: 'todo',
    description: 'Available for Software Engineer Intern roles in systems, infrastructure, security, or full-stack engineering.',
  },
];
