# Sneha C — Systems & AI/ML Engineering Portfolio

Live URL: https://csneha9902.github.io

## Featured Repositories
- `rgbackup` — Ransomware-aware FastCDC deduplicating backup engine (C++17)
- `raftlab` — Raft key-value store with fault injection & Porcupine verification (Go)
- `custodylog` (ChainLens) — Tamper-evident forensic timeline ledger with RFC 6962 Merkle proofs & Ed25519 STHs (Python)
- `leakcheck` — Data-leakage auditor for ML pipelines (Python)
- `driftgraph` — Microsoft Entra ID permission drift & escalation path analyzer (Python)
- `major-project-SNN` — Event-driven Spiking Neural Network for cognitive health assessment (Python / React)

## Adding Test Screenshots Later
Each repository's evidence slots live in `src/data/portfolioData.ts` (`evidenceSlots`). To attach captured screenshots permanently:
1. Place PNGs in `public/evidence/<filename>.png`
2. Add `imageSrc: '/evidence/<filename>.png'` to the corresponding slot in `src/data/portfolioData.ts`
3. Push to `source` — GitHub Actions automatically rebuilds and publishes the production bundle onto `main` for `https://csneha9902.github.io`.

## Local Development
```bash
npm install
npm run dev
npm run build
```
