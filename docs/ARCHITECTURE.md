# TOOLNOVA Architecture

**Version**: 0.1.0
**Last Updated**: 2026-11-29

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        BROWSER / CLIENT                         │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │
│  │   React 18  │  │  Three.js   │  │  Web Workers│              │
│  │   + TypeScript│  │  + R3F/Drei │  │  (Processing)│              │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘              │
│         │                │                │                      │
│         └────────────────┼────────────────┘                      │
│                          ▼                                       │
│              ┌─────────────────────┐                             │
│              │   Design System     │                             │
│              │  (CSS Tokens +      │                             │
│              │   CSS Modules)      │                             │
│              └─────────────────────┘                             │
└─────────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                     CLOUDFLARE PAGES                            │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │
│  │  Static     │  │  Functions  │  │  KV / R2    │              │
│  │  Assets     │  │  (Edge)     │  │  (Storage)  │              │
│  └─────────────┘  └─────────────┘  └─────────────┘              │
└─────────────────────────────────────────────────────────────────┘
```

---

## Module Boundaries

### `src/app/`
Application shell: providers, routing, global error boundaries.

### `src/components/`
Shared UI components used across features (Header, Footer, Layout, ErrorBoundary, Buttons, Inputs, Cards, Modals).

### `src/design-system/`
Design tokens (CSS custom properties), global styles, theme configuration. Single source of truth for visual design.

### `src/features/`
Feature modules organized by user-facing capability:
- `home/` — Homepage, hero, category universe
- `tools/` — Tool registry, tool pages, tool workspace
- `categories/` — Category browsing, filtering
- `search/` — Search engine, results, suggestions
- `errors/` — Error pages (404, 500)

### `src/tools/`
Tool-specific implementations:
- `registry/` — Tool manifest, categorization, discovery
- `engines/` — Processing engines (PDF, image, video, etc.)
- `workers/` — Web Worker implementations for heavy processing
- `validation/` — Input/output validation schemas

### `src/engines/`
Reusable processing engines shared across tools.

### `src/hooks/`
Shared React hooks (useLocalStorage, useDebounce, useMediaQuery, etc.).

### `src/lib/`
Pure utilities: validation, formatting, math, file handling, constants.

### `src/routes/`
Route definitions, lazy-loading configuration.

### `src/styles/`
Global CSS: reset, base, utilities.

### `src/types/`
Shared TypeScript types and interfaces.

### `src/utils/`
Helper functions: classnames, date formatting, etc.

---

## Data Flow

### Tool Execution Flow
```
User Input → Validation → Processing (Worker) → Progress Updates → Result Preview → Download
     │           │              │                    │                │            │
     ▼           ▼              ▼                    ▼                ▼            ▼
  File API   Zod Schema    Web Worker           useState/       Blob URL    <a download>
  / Input    Validation    / Main Thread        Context         / Object URL  Anchor Click
```

### Search Flow
```
Query Input → Debounce → Search Index → Ranked Results → Render
     │           │            │              │              │
     ▼           ▼            ▼              ▼              ▼
  onChange   useDeferred   FlexSearch/    Relevance      Virtual List
  + 300ms    Value         Custom        Scoring        (if large)
```

---

## State Management

| Scope | Solution | Use Case |
|-------|----------|----------|
| Global UI | Zustand | Theme, sidebar, toasts, user prefs |
| Server Data | TanStack Query | Search index, tool metadata, blog posts |
| Form State | React Hook Form | Tool inputs, settings |
| Local UI | useState/useReducer | Modal open/closed, tab selection |
| URL State | React Router + SearchParams | Search query, filters, pagination |

---

## 3D Rendering Architecture

### Adaptive Quality System
```typescript
type QualityTier = 'high' | 'standard' | 'reduced' | 'static';

function getQualityTier(): QualityTier {
  // 1. Check prefers-reduced-motion
  // 2. Check device memory (navigator.deviceMemory)
  // 3. Check GPU tier (WebGL benchmarks)
  // 4. Check battery status
  // 5. Fallback to 'standard'
}
```

### Scene Composition
- **Canvas**: Single `<Canvas>` at app root or per-route
- **Scene Graph**: Modular components (Emblem, Starfield, Nebula, Particles)
- **Post-Processing**: Optional, only on `high` tier
- **Cleanup**: `useFrame` subscriptions, geometries, materials, textures disposed on unmount

---

## Routing Strategy

| Route | Pattern | Lazy Load |
|-------|---------|-----------|
| Home | `/` | No |
| Tool | `/tools/:toolId` | Yes |
| Category | `/categories/:categoryId` | Yes |
| Search | `/search?q=` | Yes |
| Blog | `/blog/:slug` | Yes |
| Static | `/about`, `/privacy`, `/terms` | Yes |

---

## Build & Deployment

### Vite Configuration
- **Output**: `dist/` (Cloudflare Pages default)
- **Code Splitting**: Manual chunks for vendor libraries
- **Source Maps**: Enabled for production debugging
- **Minification**: esbuild (default)

### Cloudflare Pages
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Node Version**: 20+
- **Functions**: `functions/` directory for edge APIs

---

## Security Architecture

### Frontend
- Strict CSP via `<meta>` + Cloudflare headers
- No `dangerouslySetInnerHTML` without sanitization
- All user input validated via Zod schemas
- No secrets in client bundle

### File Processing
- Client-side only for Phase 1-4 (no server upload)
- File type validation via magic bytes + MIME
- Size limits enforced before processing
- Object URLs revoked after use

### Dependencies
- `npm audit --audit-level=high` in CI
- `devDependencies` separated from `dependencies`
- Lockfile committed (`package-lock.json`)

---

## Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| LCP | ≤ 2.5s | Lighthouse / Web Vitals |
| INP | ≤ 200ms | Lighthouse / Web Vitals |
| CLS | ≤ 0.1 | Lighthouse / Web Vitals |
| Lighthouse Perf | ≥ 90 | CI / Local |
| Lighthouse A11y | ≥ 95 | CI / Local |
| Bundle (JS) | ≤ 200KB gzip | `vite build --mode analyze` |
| Bundle (CSS) | ≤ 50KB gzip | `vite build --mode analyze` |

---

## Testing Strategy

| Level | Tool | Coverage Target |
|-------|------|-----------------|
| Unit | Vitest + RTL | ≥ 80% (utils, calculations, validation) |
| Integration | Vitest + RTL | Key user flows (tool execution, search) |
| E2E | Playwright | Critical paths (home → tool → download) |
| Visual | Playwright + Screenshots | Regression (design system, 3D) |
| Performance | Lighthouse CI | Budgets enforced in CI |

---

## Error Handling

| Layer | Approach |
|-------|----------|
| React | ErrorBoundary at route level + component level |
| Async | try/catch + user-facing toasts + structured logging |
| Workers | `onerror` + `onmessageerror` + graceful fallback |
| Network | Retry with exponential backoff (TanStack Query) |
| Validation | Zod schemas → typed errors → form field messages |

---

## Future Extensibility

- **Plugin System**: Tool registry designed for dynamic registration
- **i18n**: Token system supports locale-aware formatting
- **Theming**: CSS custom properties enable runtime theme switching
- **PWA**: Service worker + manifest ready for offline-first
- **Analytics**: Event schema defined, provider-agnostic