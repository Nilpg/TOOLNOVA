# TOOLNOVA

**One Universe. Every Tool You Need.**

A premium global platform for discovering and using high-quality online tools for documents, images, videos, productivity, education, business, finance, developers and everyday tasks.

---

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check
npm run typecheck

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## Project Structure

```
toolnova/
├── public/                 # Static assets, manifest, icons
├── src/
│   ├── app/                # App shell, providers, routing
│   ├── components/         # Shared UI components
│   ├── design-system/      # Tokens, theme, global styles
│   ├── features/           # Feature modules (home, tools, categories, search)
│   ├── tools/              # Tool registry + individual tools
│   ├── engines/            # Processing engines (workers, etc.)
│   ├── hooks/              # Shared hooks
│   ├── lib/                # Pure utilities, validation, math
│   ├── routes/             # Route definitions
│   ├── styles/             # Global CSS, resets
│   ├── types/              # Shared TypeScript types
│   └── utils/              # Helpers
├── functions/              # Cloudflare Functions (server-only)
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/               # Playwright
├── docs/
│   ├── AUDIT_REPORT.md
│   ├── ARCHITECTURE.md
│   ├── DESIGN_SYSTEM.md
│   ├── TOOL_CATALOGUE.md
│   ├── GLOBAL_TOOL_RESEARCH.md
│   ├── SECURITY_AND_PRIVACY.md
│   ├── TESTING_STRATEGY.md
│   ├── DEPLOYMENT_GUIDE.md
│   ├── CHANGELOG.md
│   ├── KNOWN_LIMITATIONS.md
│   └── RELEASE_CHECKLIST.md
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── playwright.config.ts
├── eslint.config.js
└── README.md
```

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React 18 + TypeScript 5 |
| Build | Vite 5 |
| Routing | React Router 6 |
| 3D | Three.js + React Three Fiber + Drei |
| Animation | GSAP + Framer Motion |
| State | Zustand |
| Styling | CSS Modules + CSS Custom Properties (Design Tokens) |
| Testing | Vitest + React Testing Library + Playwright |
| Linting | ESLint 9 + TypeScript ESLint + Prettier |
| Hosting | Cloudflare Pages |

---

## Design System

**COSMIC CHROME + CRYSTAL GLASS + HOLOGRAPHIC ENERGY**

- Deep Space Black, Midnight Navy, Cosmic Blue, Electric Cyan, Violet, Purple, Controlled Magenta
- Metallic Silver, Chrome White, Subtle Gold accents
- Complete token system: colors, typography, spacing, borders, radius, shadows, elevation, animation timing, breakpoints, focus states

---

## Phase Status

| Phase | Status | Description |
|-------|--------|-------------|
| **0** | ✅ Complete | Audit report — no existing repo found, greenfield path confirmed |
| **1** | ✅ Complete | Foundation: Vite + React + TS scaffold, config, routing, error boundaries, design tokens |
| **2** | 🔄 Next | Design system + 3D brand homepage (N emblem, hero, categories) |
| **3** | ⏳ Planned | Core tool platform (registry, search, workspaces, processing engine) |
| **4** | ⏳ Planned | First tool releases (research-backed, tested) |
| **5** | ⏳ Planned | Global readiness (SEO, PWA, privacy, i18n foundation) |
| **6** | ⏳ Planned | NOVA Intelligence + NOVA-Guard (research + quality automation) |
| **7** | ⏳ Planned | Production release (preview → verification → production) |

---

## Documentation

| Document | Purpose |
|----------|---------|
| [AUDIT_REPORT.md](docs/AUDIT_REPORT.md) | Phase 0 audit findings and greenfield plan |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | System architecture (to be created) |
| [DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | Design tokens and usage (to be created) |
| [TOOL_CATALOGUE.md](docs/TOOL_CATALOGUE.md) | 30 launch tools specification (to be created) |
| [GLOBAL_TOOL_RESEARCH.md](docs/GLOBAL_TOOL_RESEARCH.md) | Market research evidence (to be created) |
| [SECURITY_AND_PRIVACY.md](docs/SECURITY_AND_PRIVACY.md) | Security/privacy engineering (to be created) |
| [TESTING_STRATEGY.md](docs/TESTING_STRATEGY.md) | Testing approach (to be created) |
| [DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md) | Cloudflare deployment guide (to be created) |
| [CHANGELOG.md](docs/CHANGELOG.md) | Version history (to be created) |
| [KNOWN_LIMITATIONS.md](docs/KNOWN_LIMITATIONS.md) | Documented limitations (to be created) |
| [RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md) | Release gate checklist (to be created) |

---

## Development Notes

### Network Restriction Note
This sandboxed environment has a proxy that blocks npm registry access (`403 host is not on the allow list`). Dependencies cannot be installed here. To run locally:

```bash
git clone <this-repo>
cd toolnova
npm install  # Works in normal network environments
npm run dev
```

### Quality Gates (run locally)
```bash
npm run typecheck  # TypeScript strict mode
npm run lint       # ESLint with zero warnings
npm run test       # Vitest unit/integration tests
npm run build      # Production build verification
npm run e2e        # Playwright E2E tests
```

---

## License

Proprietary — All rights reserved.