# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased] - 2026-01-08

### Added
- Initial project specification (SPEC.md) created with complete game rules, architecture, and requirements
- CHANGELOG.md initialized
- DECISIONS.md initialized

### Game Rules Documented
- Full 110-card deck composition (92 letter/digraph, 10 wildcard, 7 score changer, 8 game changer)
- Turn structure: 4 action choices per turn
- Scoring system: base points + length bonus + modifiers (DOUBLE/TRIPLE/SPLIT)
- Word validation rules with 7 disallowed categories
- Dictionary strategy: Local ENABLE + Merriam-Webster API fallback

### Architecture Decisions
- Tech stack: React 18 + TypeScript + Vite + Tailwind CSS + Zustand
- State management: Zustand store for game state
- Pure scoring functions for testability
- PWA-ready with Vite PWA plugin
- Deployment target: Vercel/Netlify

### Implementation Complete (Phases 1-4)
- **Phase 1: Core Engine** - Project initialization, card data models, deck.json, scoring engine, dictionary integration, word validation
- **Phase 2: Calculator UI** - Card components, WordFormationArea (click, type, drag-drop), live score preview, ScoreBreakdown modal
- **Phase 3: Game Manager** - Game store (Zustand), GameSetup, TurnActions, Game Changer toasts, die rolling, score history, GameOver
- **Phase 4: Polish & Deploy** - RulesReference, share functionality, Challenge Word, accessibility, PWA setup

### Fixed
- Resolved ~80 TypeScript build errors across 20+ files
- Fixed missing ScoreBreakdown import in types/game.ts
- Fixed verbatimModuleSyntax type-only imports across components
- Fixed GameCard drag handler types (DragEventHandler compatibility)
- Fixed all unused variable/import warnings (TS6133)
- Fixed Player type to include optional score property for game results
- Fixed letterCount type in Card types (1 | 2 instead of number)
- Fixed pendingGameChanger type handling in TurnActions
- Fixed async/await in non-async functions
- Fixed duplicate imports and typo (pendingGameChader → pendingGameChanger)
- Added test harness with Vitest for scoring, dictionary, deck, dice utilities

### Bug Fixes (see BUGSHEET.md)
- BUG-001: Keyboard word input with digraph support - 🟡 Fixed (Keyboard token parser + starter card)
- BUG-002: No End Turn button - 🟡 Fixed (Added Confirm Score & End Turn button)
- BUG-004: App dictates turn actions - 🟡 Fixed (Removed turn phase gating, passive calculator mode)
- BUG-005: Scores not accumulating - 🟡 Fixed (Refactored submitWord/confirmScore flow)
- BUG-003: Card UI elements spilling content / redesign needed - 🔴 Open (Medium)

---

## [1.0.0] - 2026-01-08 (Planned)

### Planned - Phase 1: Core Engine
- Project initialization with Vite + React + TS + Tailwind + Zustand
- Card data models and deck.json
- Scoring engine (pure functions)
- Dictionary integration (local ENABLE + MW API)
- Word validation with disallowed category filters

### Planned - Phase 2: Calculator UI
- Card components (visual, interactive)
- Word formation area (click, type, drag-drop)
- Live score preview
- Score breakdown display
- Input method switching

### Planned - Phase 3: Game Manager
- Game store (Zustand)
- Setup screen (players, names)
- Turn management UI
- Game Changer resolution flow (toast notifications)
- Die rolling animation
- Score tracking + history
- Game over detection

### Planned - Phase 4: Polish & Deploy
- Rules reference page
- Thematic styling + animations
- Share functionality (Web Share API)
- Challenge Word feature
- Accessibility audit
- PWA setup
- Deploy to Vercel/Netlify

---

## Template for Future Entries

### [Version] - YYYY-MM-DD

#### Added
- Feature descriptions

#### Changed
- Modifications to existing features

#### Fixed
- Bug fixes

#### Removed
- Removed features

#### Security
- Security improvements