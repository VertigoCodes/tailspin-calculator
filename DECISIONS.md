# Architecture Decision Records (ADR)

This document records significant architectural decisions made during development, including tradeoffs considered and rationale for chosen approaches.

---

## ADR-001: Tech Stack Selection

**Date:** 2026-01-08  
**Status:** Accepted  
**Decision:** React 18 + TypeScript + Vite + Tailwind CSS + Zustand

### Context
Need a modern, performant web app for score calculation and game management with fast iteration.

### Options Considered
1. **React + Vite + TypeScript + Tailwind + Zustand** (Chosen)
   - Pros: Fast HMR, excellent TS support, small bundle, great ecosystem, simple state management
   - Cons: More setup than vanilla JS

2. **Vue 3 + Vite + TypeScript + Pinia**
   - Pros: Similar benefits, slightly simpler reactivity
   - Cons: Team less familiar, smaller ecosystem for this use case

3. **SvelteKit**
   - Pros: Compile-time optimization, less boilerplate
   - Cons: Smaller ecosystem, less familiar patterns

4. **Vanilla JS + ESBuild**
   - Pros: Zero framework overhead
   - Cons: More boilerplate for state, routing, reactivity

### Decision
React + Vite + TypeScript + Tailwind + Zustand chosen for:
- Fastest development velocity with hot module replacement
- Excellent TypeScript integration for type-safe scoring logic
- Tailwind enables rapid thematic UI without custom CSS
- Zustand provides minimal, unopinionated state management perfect for game state
- Large ecosystem for dictionary, PWA, testing tools

---

## ADR-002: State Management with Zustand

**Date:** 2026-01-08  
**Status:** Accepted  
**Decision:** Use Zustand for global game state

### Context
Game state includes players, scores, turn management, deck counts, word formation, and history.

### Options Considered
1. **Zustand** (Chosen)
   - Pros: Minimal boilerplate, no providers, TypeScript-first, easy testing, middleware support
   - Cons: Less familiar than Redux/Context

2. **React Context + useReducer**
   - Pros: Built-in, no dependencies
   - Cons: Boilerplate, re-render optimization manual, harder to test in isolation

3. **Redux Toolkit**
   - Pros: DevTools, time-travel debugging, opinionated patterns
   - Cons: Overkill for this scope, more boilerplate

4. **Jotai/Recoil**
   - Pros: Atomic state, fine-grained reactivity
   - Cons: Newer, less mature, overkill

### Decision
Zustand chosen for:
- Single store with clean TypeScript interfaces
- Easy to persist to localStorage (current game only)
- No Provider wrapper needed
- Simple to test pure actions in isolation
- Middleware for persistence/logging if needed

---

## ADR-003: Pure Scoring Functions (No Side Effects)

**Date:** 2026-01-08  
**Status:** Accepted  
**Decision:** Implement scoring as pure, testable functions in `utils/scoring.ts`

### Context
Scoring logic is the core domain logic: base points + length bonus + modifiers (DOUBLE/TRIPLE/SPLIT).

### Options Considered
1. **Pure functions** (Chosen)
   - Pros: Trivially testable, no mocking needed, portable, easy to reason about
   - Cons: Must pass all dependencies explicitly

2. **Class-based Scorer with injected dependencies**
   - Pros: Encapsulation, can hold config
   - Cons: More complex testing, over-engineered for stateless math

3. **Zustand actions with scoring logic inline**
   - Pros: Colocated with state
   - Cons: Harder to test, mixes concerns, less reusable

### Decision
Pure functions chosen for:
- 100% unit test coverage achievable with simple inputs/outputs
- Scoring rules may need to run in web worker or server-side later
- Easy to audit and verify against game rules
- TypeScript types serve as living documentation

---

## ADR-004: Dictionary Strategy - Local First + MW Fallback

**Date:** 2026-01-08  
**Status:** Accepted  
**Decision:** Local ENABLE word list (~173k words) with Merriam-Webster API fallback

### Context
Need fast, reliable word validation with support for edge cases not in standard lists.

### Options Considered
1. **Local ENABLE + MW API fallback** (Chosen)
   - Pros: Instant validation for 99% of words, comprehensive coverage via MW, offline-capable for common words
   - Cons: MW API rate limit (1000/day free), need caching strategy

2. **MW API only**
   - Pros: Always up-to-date, authoritative
   - Cons: Network latency, rate limits, fails offline, 1000/day too low for gameplay

3. **Local only (ENABLE or CSW)**
   - Pros: Fast, offline, no API key
   - Cons: Missing newer words, no definitions for challenge feature

4. **Custom word list provided by user**
   - Pros: Tailored to game
   - Cons: Maintenance burden, incomplete

### Decision
Local-first with MW fallback chosen for:
- Sub-millisecond validation for vast majority of words
- MW provides definitions for "Challenge Word" feature
- LocalStorage cache (30 days) mitigates rate limits
- Works offline for common gameplay
- ENABLE is standard for North American word games

---

## ADR-005: No Per-Player Hand Tracking

**Date:** 2026-01-08  
**Status:** Accepted  
**Decision:** App tracks only scores, turn order, deck count — not individual player hands

### Context
User explicitly stated: "we are not following each players hand... No need to track each players hands"

### Options Considered
1. **No hand tracking** (Chosen)
   - Pros: Simpler state, matches user requirements, faster development
   - Cons: Can't enforce "cards in hand" validation

2. **Full hand tracking per player**
   - Pros: Complete game simulation, could enforce rules
   - Cons: Complex UI, contradicts user requirements, over-engineering

3. **Shared pool only**
   - Pros: Middle ground
   - Cons: Still more complex than needed

### Decision
No hand tracking chosen because:
- User explicitly requested this
- App purpose: word validation + scorekeeping, not game enforcement
- Physical cards handle hand management
- Reduces state complexity significantly

---

## ADR-006: SPLIT IT! Scoring Implementation

**Date:** 2026-01-08  
**Status:** Accepted  
**Decision:** SPLIT IT! divides total score by (players × splitCount), rounded to nearest integer

### Context
User clarified: "split it just splits the score amongst multiple people. multiple people can stack so it will round to the nearest multiple"

### Options Considered
1. **Divide by (players × splitCount), round** (Chosen)
   - Pros: Matches user description exactly, simple math
   - Cons: Rounding may cause total distributed ≠ total score

2. **Divide by players^splitCount**
   - Pros: Exponential stacking
   - Cons: Not what user described

3. **Each SPLIT IT! creates additional split (÷2, ÷3, ÷4...)**
   - Pros: Linear stacking
   - Cons: Not "multiple people can stack"

### Decision
Formula: `round(subtotal / (playerCount * splitItCount))` per player

Example: 4 players, 2 SPLIT IT! → each gets `round(score / 8)`

Rounding: Standard Math.round() (nearest integer, .5 rounds up)

---

## ADR-007: Wildcards Never Form Digraphs

**Date:** 2026-01-08  
**Status:** Accepted  
**Decision:** Wildcards always worth 1 point, never combine to form digraphs (CH, SH, TH, etc.)

### Context
User clarified: "any wildcard is 1 point" and "no" to digraph formation.

### Options Considered
1. **Wildcards = 1pt, no digraphs** (Chosen)
   - Pros: Simple, explicit, matches user rule
   - Cons: Less flexible

2. **Wildcards can form digraphs if adjacent**
   - Pros: More strategic
   - Cons: Complex validation, contradicts user rule

### Decision
Wildcards are always 1 point, single letter, never part of digraph scoring. Digraphs only from physical CH, SH, TH, etc. cards.

---

## ADR-008: Game Changer Feedback via Toast Only

**Date:** 2026-01-08  
**Status:** Accepted  
**Decision:** Game Changer cards (SWITCH IT!, DITCH IT!, NO WAY!) show toast notification only

### Context
Since no hand tracking, visual feedback for Game Changers is informational only.

### Options Considered
1. **Toast notification only** (Chosen)
   - Pros: Simple, non-intrusive, matches "not needed" feedback
   - Cons: Less visual polish

2. **Modal with animation**
   - Pros: More engaging
   - Cons: Overkill for informational-only, interrupts flow

3. **Full resolution UI (select target, cards, etc.)**
   - Pros: Complete simulation
   - Cons: Contradicts no-hand-tracking decision

### Decision
Toast: "🎲 [Player] played SWITCH IT! — rolled 3" (auto-dismiss 3s)

---

## ADR-009: Pass-and-Play Only (No Network)

**Date:** 2026-01-08  
**Status:** Accepted  
**Decision:** Single-device pass-and-play only, no real-time multiplayer

### Context
User selected "Pass-and-play only" for multiplayer.

### Options Considered
1. **Pass-and-play only** (Chosen)
   - Pros: Zero backend, works offline, simple state, matches requirement
   - Cons: Can't play remotely

2. **WebRTC peer-to-peer**
   - Pros: No server cost
   - Cons: Complex, NAT traversal issues, over-engineering

3. **WebSocket server (Firebase/Supabase)**
   - Pros: Real-time sync
   - Cons: Backend cost, complexity, not requested

### Decision
Pass-and-play only. All state in browser (localStorage for current game persistence).

---

## ADR-010: PWA Configuration for Offline-First Assets

**Date:** 2026-01-08  
**Status:** Accepted  
**Decision:** Configure Vite PWA plugin for stale-while-revalidate assets, network-first for API

### Context
User wants online-only but PWA-ready for installability.

### Options Considered
1. **Stale-while-revalidate + network-first API** (Chosen)
   - Pros: Fast loads after first visit, installable, API always fresh
   - Cons: Slightly more complex SW config

2. **Cache-first everything**
   - Pros: Fully offline
   - Cons: Stale API data, contradicts "online only"

3. **No PWA**
   - Pros: Simpler
   - Cons: Not installable, user requested PWA-ready

### Decision
PWA with:
- Assets: stale-while-revalidate (instant load, update in background)
- MW API: network-first (always fresh definitions)
- Manifest: standalone display, custom icons

---

## ADR-011: Challenge Word Feature with Definition Lookup

**Date:** 2026-01-08  
**Status:** Accepted  
**Decision:** Add "Challenge Word" button that re-validates and shows MW definition

### Context
User requested challenge feature for social play.

### Options Considered
1. **Re-validate + show definition** (Chosen)
   - Pros: Educational, resolves disputes, leverages MW API
   - Cons: Additional API calls

2. **Simple valid/invalid badge only**
   - Pros: Fewer API calls
   - Cons: Less useful for learning/disputes

3. **Challenge creates "dispute" state in history**
   - Pros: Tracks challenges
   - Cons: Over-engineering for casual play

### Decision
Button triggers:
1. Re-run validation pipeline (local → cache → MW)
2. Show "✅ Valid" or "❌ Invalid: [reason]"
3. If MW has definition, show first 2 definitions
4. Cache result for future challenges

---

## Template for Future ADRs

### ADR-XXX: Title

**Date:** YYYY-MM-DD  
**Status:** Proposed | Accepted | Superseded  
**Decision:** One-sentence summary

### Context
What problem are we solving?

### Options Considered
1. Option A - Pros/Cons
2. Option B - Pros/Cons
3. Option C - Pros/Cons

### Decision
Chosen option with rationale

### Consequences
- Positive:
- Negative:
- Neutral:

---

## ADR-012: TypeScript Strict Mode Compliance

**Date:** 2026-01-08  
**Status:** Accepted  
**Decision:** Enable full TypeScript strict mode with `verbatimModuleSyntax`, `noUnusedLocals`, `noUnusedParameters`, and `erasableSyntaxOnly`

### Context
The project uses TypeScript 7 with strict settings. During development, ~80 TypeScript errors accumulated across the codebase, primarily:
- Missing type-only imports (`verbatimModuleSyntax`)
- Unused variables and imports (`noUnusedLocals`, `noUnusedParameters`)
- Type mismatches in drag handlers and game state
- Missing exports causing cascade errors

### Options Considered
1. **Loosen TypeScript settings** - Disable strict flags to allow build to pass
2. **Fix all errors systematically** - Address each error category while maintaining strict mode
3. **Use `// @ts-ignore` suppressions** - Quick fix but loses type safety

### Decision
Option 2 - Fix all errors systematically while maintaining strict TypeScript mode

### Rationale
- Strict mode catches real bugs early (e.g., missing `score` property on Player, incorrect `letterCount` types)
- Type-only imports improve tree-shaking and build performance
- Unused variable detection prevents dead code accumulation
- Drag handler type fixes prevent runtime errors in drag-and-drop

### Consequences
- Positive: Full type safety, better IDE support, catches bugs at compile time
- Negative: Initial development velocity slower due to strict requirements
- Neutral: Requires discipline to maintain clean imports and types

### Implementation Notes
- Added missing `ScoreBreakdown` import to `types/game.ts`
- Converted all type imports to `import type` syntax
- Fixed `GameCard` drag handlers to use native `React.DragEvent` with proper signatures
- Added `score?: number` to `Player` interface for game results
- Fixed `letterCount` type in `LetterCard` to `1 | 2`
- Resolved `pendingGameChanger` type handling with explicit null checks
- Prefixed intentionally unused variables with `_` or removed them
- Fixed async/await in non-async functions
- Added test harness with Vitest for core utilities

---

## ADR-013: Design System & UI Framework

**Date:** 2026-12-09  
**Status:** Accepted  
**Decision:** Define a design system in `design.md` with Tailwind CSS v4, Inter font, and a 4-color palette (#2E406E, #1E1E1E, #FEFEFE, #FE5B3F). Design assets stored in gitignored `design_files/` directory.

### Context
The application needed a cohesive visual design language for the home page, game setup, and rules pages. Figma exports were provided as reference for the hero section with "Start Scoring" and "How to Play" buttons, player count slider, and player name fields.

### Options Considered
1. **Tailwind CSS v4 + Custom Design System** (Chosen)
   - Pros: Already configured in project, utility-first, rapid iteration, easy theming via config
   - Cons: Requires manual design token definition
2. **Component Library (e.g., MUI, Chakra, Radix)**
   - Pros: Pre-built accessible components, faster initial development
   - Cons: Heavy bundle, less design control, theming overhead
3. **Custom CSS + CSS Modules**
   - Pros: Full control, no framework overhead
   - Cons: More boilerplate, harder to maintain consistency

### Decision
Option 1 - Tailwind CSS v4 with a custom design system documented in `design.md`

### Rationale
- Tailwind v4 is already integrated and configured in the project
- Utility-first approach allows rapid UI iteration during redesign
- Design tokens (colors, typography, spacing) documented centrally in `design.md`
- Figma exports stored locally in gitignored `design_files/` for reference without committing binary assets

### Consequences
- Positive: Centralized design documentation, consistent styling across pages, easy to update theme
- Negative: Requires manual implementation of all UI components from scratch
- Neutral: Design assets (Figma exports) are gitignored, only referenced locally

### Implementation Notes
- Color palette: #2E406E (navy), #1E1E1E (charcoal), #FEFEFE (white), #FE5B3F (coral)
- Typography: Inter (primary, via Google Fonts), Helvetica Neue (secondary option, via @font-face if licensed)
- Layout: Hero section with CTA buttons, game setup with player slider (2-6), rules page from SPEC.md
- Design files folder: `design_files/` — gitignored, contains figma-exports, ui-mockups, card-designs