<p align="center">
  <img src="public/brand/edupath-wordmark.svg" alt="EduPath AI" width="300" />
</p>

<p align="center">
  <strong>Your learning path should adapt to you.</strong><br />
  An adaptive, explainable learning-path agent that turns your current skills and real
  assessment evidence into a week-by-week roadmap — and revises it when you need a
  different next step, always showing <em>why</em> and letting you accept or reject the change.
</p>

<p align="center">
  <a href="https://edupath-ai-alpha.vercel.app"><img alt="Live demo" src="https://img.shields.io/badge/Live_demo-059669?style=for-the-badge" /></a>
  <a href="#getting-started"><img alt="Quickstart" src="https://img.shields.io/badge/Quickstart-4f46e5?style=for-the-badge" /></a>
  <a href="https://github.com/Tauseef666-ctrl/edupath-ai/issues/new"><img alt="Report a bug" src="https://img.shields.io/badge/Report_a_bug-e11d48?style=for-the-badge" /></a>
</p>

<p align="center">
  <a href="https://github.com/Tauseef666-ctrl/edupath-ai/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Tauseef666-ctrl/edupath-ai/actions/workflows/ci.yml/badge.svg" /></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-059669?style=flat-square" /></a>
</p>

![EduPath AI dashboard for the demo learner Alex, showing roadmap progress, skill gaps, and recent agent activity](docs/screenshot-dashboard.png)

<p align="center">
  <sub>Captured from the live demo after choosing <strong>Explore as demo learner “Alex”</strong> at <a href="https://edupath-ai-alpha.vercel.app">edupath-ai-alpha.vercel.app</a>.</sub>
</p>

---

## Why EduPath

Most course platforms and AI chatbots give everyone the same static plan. They never
check what you actually know, they treat a weak foundation the same as a strong one,
and when you struggle they tell you to try again instead of changing direction.

EduPath is **evidence-driven**. It runs a continuous loop:

> **Observe → Reason → Act → Evaluate → Adapt → Explain**

1. **Observe** — build a learner profile with skills, confidence, projects, and goals.
2. **Reason** — compare the profile with the target role and compute prioritised gaps.
3. **Act** — turn gaps into a week-by-week roadmap with matched resources.
4. **Evaluate** — score a real assessment and detect weak concepts per skill.
5. **Adapt** — propose a revised roadmap when the evidence calls for it.
6. **Explain** — show the reason and evidence behind every change.

The learner always keeps the final decision: proposed changes are **accepted or rejected**.

## Who it's for

- **Self-directed learners** working toward a target role who want to see the gap, an
  ordered roadmap, and what should change when checkpoint evidence is weak.
- **Mentors and reviewers** who want the evidence behind a plan — per-skill confidence,
  assessment results, adaptive changes, and a printable progress report.
- **Developers** exploring a deterministic multi-agent pipeline in TypeScript, with an
  optional PHP 8 + SQLite sidecar.

## The demo in 60 seconds

1. Open the [live demo](https://edupath-ai-alpha.vercel.app) and choose
   **Explore as demo learner “Alex”**.
2. Alex targets **Machine Learning Engineer**; the dashboard shows the skill gaps.
3. Open the **Roadmap** — the journey starts at _Statistics_.
4. Take the **Statistics Checkpoint**. The demo answer key scores **48%**.
5. The Evaluation Agent flags weak _Probability_ concepts.
6. Review the proposed update: reinforcement is inserted **before Machine Learning**.
7. **Accept** the change and watch the roadmap adapt.
8. Ask **“Why did my roadmap change?”** in _Ask EduPath_ for the full evidence trail.

Everything runs locally and deterministically — no keys, no external services.

## Features

| Area                          | What it does                                                                                                                                          |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Agentic pipeline**          | Eight single-responsibility agents coordinated by an orchestrator: profile, skill gap, resource, planning, evaluation, adaptive, replanning, and ask. |
| **Skill-gap analysis**        | Per-skill `Current / Required / Gap / Priority`, dependency ordering, and a plain-language reason for each gap.                                       |
| **Personalised roadmap**      | Week-by-week plan ordered by prerequisites, with objectives, practice, difficulty, and verified resources.                                            |
| **Evidence-based assessment** | Concept-level scoring, weak-concept detection, and an agent evaluation reveal before results.                                                         |
| **Adaptive replanning**       | A before/after journey diff showing inserted reinforcement, the supporting evidence, and Accept/Reject control.                                       |
| **Explainable answers**       | _Ask EduPath_ answers “why” questions from live learner state, with citations to the actual evidence.                                                 |
| **Resource library**          | Curated courses, docs, practice, projects, and videos with difficulty and duration filters.                                                           |
| **Progress report**           | Printable snapshot of gaps, evidence, and adaptive changes; optional server-rendered report via the PHP sidecar.                                      |
| **Feedback inbox**            | In-app feedback that is stored in the PHP inbox when connected, or in the browser when it is not.                                                     |
| **Accessible by default**     | Keyboard navigation, visible focus states, reduced-motion support, mobile layouts, and semantic landmarks.                                            |

## Architecture

The Next.js app owns the UI and learner state. The agent layer is deterministic and
lives entirely in TypeScript under `src/lib/agents/`. The PHP sidecar is optional and
only adds server-side persistence.

```mermaid
flowchart LR
  P[Profile] --> G[Skill gaps]
  G --> R[Roadmap]
  R --> A[Assessment]
  A --> E[Evaluation]
  E -->|weak concepts| D[Adaptive proposal]
  D -->|accept| R
  D -->|reject| R
  E --> Q[Explain / Ask]
  U[Next.js UI] -. optional .-> S[PHP 8 + SQLite sidecar]
```

| Agent        | Responsibility                                               |
| ------------ | ------------------------------------------------------------ |
| Orchestrator | Coordinates the pipeline and records the activity timeline.  |
| Profile      | Builds the learner profile and evidence confidence.          |
| Skill Gap    | Computes gaps, priorities, and dependency order.             |
| Resource     | Selects difficulty-matched, verified resources.              |
| Planning     | Packs the roadmap into weeks and orders tasks topologically. |
| Evaluation   | Scores assessments and detects weak concepts.                |
| Adaptive     | Proposes replanning when the evidence requires it.           |
| Replanning   | Re-resolves resources and re-packs the journey.              |
| Ask          | Answers questions from live learner state.                   |

## Tech stack

- **Next.js 16** (App Router) · **React 19** · **TypeScript**
- **Tailwind CSS v4** with a token-based design system and dark mode
- **Motion** for purposeful transitions (with reduced-motion fallbacks)
- **Lucide** icons
- **PHP 8 + SQLite** — optional sidecar for reports, feedback, and the remote catalog
- No database or API keys are required for the core experience

## Getting started

Requirements: **Node.js ≥ 20.9** and npm. No keys or `.env.local` are needed for the
core demo.

```bash
git clone https://github.com/Tauseef666-ctrl/edupath-ai.git
cd edupath-ai
npm install
npm run dev
```

Open <http://localhost:3000>, then choose **Build My Learning Path** or
**Explore as demo learner “Alex”**.

### Optional PHP sidecar

The app works fully without PHP. To enable server-side report snapshots, the shared
feedback inbox, and the SQLite resource catalog:

```bash
# terminal 1 — start the sidecar on http://localhost:8080
npm run php

# terminal 2 — point the app at it
NEXT_PUBLIC_PHP_API_URL=http://localhost:8080 npm run dev
```

Or add `NEXT_PUBLIC_PHP_API_URL=http://localhost:8080` to `.env.local`. The sidecar
serves `/api/health.php`, `/api/report.php`, `/api/feedback.php`,
`/api/resources.php`, and a basic-auth admin inbox at `/admin/index.php`. See
[`services/php/README.md`](services/php/README.md) for deployment and endpoint details.

Without the sidecar, resource sync falls back to bundled data, feedback stays in the
browser, and **Progress** offers browser printing as the report fallback.

## Project structure

```text
src/
  app/                    routes: /, /onboarding, /dashboard, /gaps, /roadmap,
                          /assessment, /progress, /resources, /feedback, /ask, /profile
  components/             UI kit, app shell, roadmap, gap views, agent activity
  lib/
    agents/               profile · skillgap · resource · planning · evaluation
                          adaptive · replanning · ask
    orchestrator.ts       coordinates the agent pipeline
    store.tsx             learner state + persistence
    ask.ts                grounded assistant over live learner state
    data/                 roles, resources, assessments, demo seed
    types.ts              shared domain types
services/php/             optional PHP 8 + SQLite sidecar
public/brand/             logo, mark, wordmark, and social image
scripts/generate-assets.mjs
```

## Scripts

| Command             | Description                                  |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Start the development server.                |
| `npm run build`     | Create an optimized production build.        |
| `npm run start`     | Serve the production build.                  |
| `npm run lint`      | Run ESLint.                                  |
| `npm run typecheck` | Run TypeScript without emitting files.       |
| `npm run php`       | Start the optional PHP sidecar on port 8080. |

To regenerate the brand assets (mark, wordmark, icons, OG image):

```bash
node scripts/generate-assets.mjs
```

## Environment variables

The demo runs with **no keys**.

| Variable                  | Required | Description                                                                                 |
| ------------------------- | -------- | ------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_PHP_API_URL` | no       | Base URL of the PHP sidecar, e.g. `http://localhost:8080`.                                  |
| `EDUPATH_ALLOWED_ORIGINS` | no       | PHP-only: comma-separated browser origins. Loopback origins are always allowed on any port. |
| `EDUPATH_ADMIN_USER`      | no       | PHP-only: admin username for `/admin/index.php`.                                            |
| `EDUPATH_ADMIN_PASS`      | no       | PHP-only: admin password for `/admin/index.php`.                                            |

Copy `.env.example` to `.env.local` as needed. `EDUPATH_*` variables belong to the
PHP process, not the browser. Never commit `.env.local`.

## Deployment

The Next.js app is deployed on **Vercel** from `main`:

**https://edupath-ai-alpha.vercel.app**

The optional PHP sidecar needs a PHP 8 host (Railway, Render, a VPS, or shared
hosting) with a persistent disk for SQLite. Then:

1. Set `NEXT_PUBLIC_PHP_API_URL` on Vercel to the sidecar URL.
2. Set `EDUPATH_ALLOWED_ORIGINS` on the PHP host to include the Vercel domain.
3. Override `EDUPATH_ADMIN_USER` / `EDUPATH_ADMIN_PASS` before exposing the admin page.

Without the sidecar, the deployed app remains fully usable in local mode.

## Quality

Every push and pull request runs the CI workflow (`.github/workflows/ci.yml`):

```bash
npm ci
npm run lint
npm run typecheck
npm run build
```

The demo is deterministic: same inputs produce the same plan, scores, and adaptive
proposal, so the experience is reproducible offline.

## Social preview

GitHub does not read a committed file for the repository social preview. Upload
[`docs/social-preview.png`](docs/social-preview.png) (1280×640) manually under
**Settings → General → Social preview**.

## Current scope and limits

- The answer layer is deterministic and local; there is no hosted LLM dependency
  (`src/lib/ask.ts`). An optional LLM behind the same interface is on the roadmap.
- Learner state and local feedback persist in browser `localStorage`; there are no
  accounts or server-side learner history (`src/lib/store.tsx`,
  `src/app/(app)/feedback/page.tsx`).
- The PHP 8 + SQLite sidecar is optional and is not part of the public Vercel
  deployment (`services/php/`). Without it, resources use bundled data, feedback stays
  in the browser, and reports use browser printing.
- Roles, resources, and assessment banks ship in the repository; there is no community
  submission workflow yet (`src/lib/data/`).

## Roadmap

- Replace the deterministic answer layer with an optional hosted LLM behind the same interface.
- Persist learner history server-side instead of `localStorage`.
- Community-contributed resources with verification and per-resource progress.
- Mentor/team sharing and collaborative roadmaps.
- Pluggable assessment banks per role.

## Contributing

Contributions are welcome. Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) for the
branch, commit, and validation workflow. Looking for a small first contribution? Start
with [`docs/GOOD_FIRST_ISSUES.md`](docs/GOOD_FIRST_ISSUES.md).

## License

Released under the [MIT License](LICENSE).

## Acknowledgements

- [masoodhamza07](https://github.com/masoodhamza07) — brand identity, adaptive UX
  motion, accessibility, error boundaries, and demo documentation (PR #1).
- Built for the **Agentic AI Hackathon 2026**.
