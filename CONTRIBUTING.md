# Contributing to THE MERIDIAN OF 2027

Thank you for contributing to **THE MERIDIAN OF 2027**, a global New Year 2027 observatory, horological chronometer, and pyrotechnic chronicle. Every change in this repository follows strict craftsmanship, licensing, and verification standards.

---

## 1. Design & Craftsmanship Charter

1. **Zero AI Slop:** Never add generic icon libraries (`lucide-react`, `heroicons`, `fontawesome`, `material-icons`), generic SaaS card grids, or purple-neon gradients.
2. **Zero Emojis:** Do not place Unicode emojis in HTML, CSS, TypeScript, UI labels, or copy. This rule is enforced automatically by `tests/no-slop-guard.test.ts`.
3. **Bespoke SVG & Authentic Ornaments:** All visual marks must be either handcrafted inline SVG modules in `src/scenes/` or verified Public Domain / CC0 historical SVG ornaments stored in `public/assets/ornaments/`.
4. **Verified Asset Provenance:** Every photograph, engraving, painting, or historical ornament must be **Public Domain** or **CC0 1.0**, fetched reproducibly via `scripts/fetch-assets.mjs`, and documented with artist, year, institution, license, and source URL in `CREDITS.md`.
5. **Accessibility & Motion Discipline:** Respect `prefers-reduced-motion: reduce`, provide keyboard navigation and visible focus rings, keep audio strictly opt-in behind an explicit user gesture, and never interpolate untrusted user input via `innerHTML`.

---

## 2. Development Setup

Requirements: **Node.js >= 22** and **npm**.

```bash
npm install
npm run fetch-assets   # Downloads verified Public Domain / CC0 plates & SVGs
npm run dev            # Starts local Vite dev server
npm run verify         # Full static, unit test, and production build gate
```

---

## 3. Coding Standards

- **Strict TypeScript:** `strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`, `verbatimModuleSyntax: true`. Avoid `any` and non-null assertions unless mathematically justified.
- **Separation of Concerns:**
  - `src/core/` — Pure, deterministic domain logic (calendar/clock math, 38-meridian solver, hash codec, audio modal math). Must remain DOM-free and unit-tested with Vitest.
  - `src/engine/` — Rendering, physics, procedural Web Audio, and scroll choreography engines.
  - `src/scenes/` — Handcrafted inline SVG factories (escapement dial, world meridian map, cast-bronze bell, wax seals, constellations).
  - `src/features/` — Interactive feature controllers wiring DOM, engines, and pure domain logic.
  - `src/styles/` — Modular design tokens, layout, typography, component styles, and reduced-motion rules.
- **Formatting & Linting:** Enforced via ESLint 9 (`eslint.config.js`), Prettier (`.prettierrc.json`), and `.editorconfig`. Run `npm run format` before verification if needed.

---

## 4. Commit Message Convention

All commits **must** follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/):

```text
<type>(<scope>): <imperative lowercase summary>

[optional body explaining why the change was made]
```

### Allowed Types

- `feat` — New user-facing feature, interactive centerpiece, asset collection, or engine capability
- `fix` — Bug fix, visual polish fix, accessibility fix, or layout correction
- `chore` — Tooling, dependencies, configuration, or repository scaffolding
- `docs` — Documentation updates (`README.md`, `CONTRIBUTING.md`, `CREDITS.md`)
- `style` — Formatting or CSS changes with no behavioral change
- `refactor` — Code restructuring without changing behavior
- `perf` — Performance optimization (Canvas frame times, bundle size, asset loading)
- `test` — Adding or expanding Vitest unit or guard tests
- `build` — Vite or build pipeline changes

### Allowed Scopes

`scaffold`, `assets`, `core`, `ui`, `engine`, `interactive`, `qa`, `polish`, `docs`

### Rules

- Keep the header under **72 characters**.
- Use the **imperative, present tense** (`add`, `implement`, `refine`, not `added` or `implements`).
- Do not end the subject line with a period.
- Commit **one atomic job, feature, or milestone** per commit.

### Examples

```text
chore(scaffold): initialize vite typescript project, contributing guide, and gitignore
feat(assets): add verified global public-domain imagery, svg ornaments, and credits
feat(core): implement 2027 chronometer, 38-meridian wave, dispatch codec, and audio math
fix(polish): refine responsive spacing and masthead contrast from live qa
```

---

## 5. Mandatory Pre-Commit Verification Gate

Before **every commit and push**, you must run and pass the full verification suite with **0 errors and 0 warnings**:

```bash
npm run verify
```

This runs:

1. `npm run typecheck` (`tsc --noEmit`)
2. `npm run lint` (`eslint .`)
3. `npm run format:check` (`prettier --check .`)
4. `npm run test` (`vitest run`, including the zero-emoji / zero-slop guard)
5. `npm run build` (`vite build`)

For UI or rendering milestones, also verify the production build (`npm run preview`) visually across desktop (`1440x900`) and mobile (`390x844`) viewports with zero console errors, zero failed network requests, and zero horizontal overflow.

---

## 6. Workspace Hygiene

Local AI planning notes, research catalogs, QA scripts, browser profiles, and QA screenshots must stay strictly inside `.agent/` (excluded via `.gitignore`) and must **never** be committed to git.
