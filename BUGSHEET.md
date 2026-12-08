# Bug Sheet - TailSpin ScoreKeeper

**Purpose**: Centralized tracking of all defects, bugs, and issues discovered during testing. Each entry includes the bug description, reproduction steps, fix status, and related documentation updates.

**Process**: 
1. Bug reported → Added here with `🔴 Open` status
2. Fix implemented → Status updated to `🟡 Fixed` with commit/reference
3. Verified → Status updated to `🟢 Verified`
4. Related docs (SPEC.md, DECISIONS.md, CHANGELOG.md) updated as needed

---

## Bug Report Template

```markdown
### BUG-XXX: [Short Title]
**Status**: 🔴 Open / 🟡 Fixed / 🟢 Verified
**Severity**: Critical / High / Medium / Low
**Component**: [Component/File name]
**Reported**: YYYY-MM-DD
**Description**: Detailed description of the issue
**Reproduction Steps**:
1. Step 1
2. Step 2
3. Expected vs Actual
**Fix**: Description of fix applied
**Files Modified**: List of files changed
**Related Docs Updated**: SPEC.md / DECISIONS.md / CHANGELOG.md
```

---

## Active Bugs

### BUG-001: Keyboard word input with digraph support missing
**Status**: 🟡 Fixed  
**Severity**: High  
**Component**: WordFormationArea / GameScreen / GameStore  
**Reported**: 2026-01-08  
**Description**: Player must be able to type words using keyboard format like "S C OO T E R" where digraphs (e.g., OO) are recognized as single tokens. First card should be drawn from deck at game start. Score must calculate base + length bonus + any modifier cards.  
**Reproduction Steps**:
1. Start new game
2. Type word via keyboard with digraph tokens
3. Verify score calculation applies length bonus and modifier cards  
**Fix**: 
- Added `tokenToCard()` function that maps space-separated tokens to Card objects (letters, digraphs CH/EE/ER/IN/OO/QU/SH/ST/TH, wildcards VOWEL/CONS/ANY)
- Modified `handleKeyDown` to parse tokens, clear existing cards, add parsed cards via `onAddCard`, then submit
- Added `onClearCards` prop to WordFormationArea (wired to `clearCurrentWord` from store)
- Starter card drawn from deck at game start (decrements drawPileCount, increments discardPileCount, sets as first card in currentWord)
- Point values for letters and digraphs match SPEC.md deck composition  
**Files Modified**: 
- `src/components/calculator/WordFormationArea.tsx` - Added tokenToCard(), keyboard parsing, onClearCards prop
- `src/components/game/GameScreen.tsx` - Pass clearCurrentWord as onClearCards
- `src/stores/gameStore.ts` - Added starter card draw in startGame  
**Related Docs Updated**: CHANGELOG.md

### BUG-002: No End Turn button
**Status**: 🟡 Fixed  
**Severity**: High  
**Component**: GameScreen / TurnActions  
**Reported**: 2026-01-08  
**Description**: Player cannot complete their turn after forming a word. No visible button or action to end turn and advance to next player.  
**Reproduction Steps**:
1. Form a valid word
2. Look for End Turn button - none exists  
**Fix**: Added "Confirm Score & End Turn" button in GameScreen that appears when a pending score exists. Clicking it calls `confirmScore()` which commits the score and advances to the next player.  
**Files Modified**: 
- `src/stores/gameStore.ts` - Added `confirmScore` action, `pendingScore` state
- `src/types/game.ts` - Added `PendingScore` interface, `pendingScore` to GameState, `confirmScore` to GameActions
- `src/hooks/useGameState.ts` - Exposed `confirmScore` and `pendingScore` from `useWordFormation`
- `src/components/game/GameScreen.tsx` - Added End Turn button, wired `confirmScore`
- `src/components/game/TurnActions.tsx` - Simplified for passive mode, removed action gating  
**Related Docs Updated**: CHANGELOG.md

### BUG-003: Card UI elements spilling content / redesign needed
**Status**: 🟡 Fixed  
**Severity**: Medium  
**Component**: GameCard / UI Components / All Pages  
**Reported**: 2026-01-08  
**Description**: Card content appeared to spill out of card boundaries. UI needed redesign with consistent design system.  
**Fix**: Complete UI redesign using design.md system:
- Created Home page with dark theme (#1E1E1E bg), navy (#2E406E) and coral (#FE5B3F) accents
- Updated GameSetup with slider (2-6 players), name fields with orange hover borders (#FE5B3F)
- Created standalone Rules page with SPEC.md content
- Added Footer component
- Added React Router for page navigation
- Updated Layout to include Footer
- All components use design system colors, typography (Inter), and spacing  
**Files Modified**: 
- `src/components/pages/Home.tsx` - New landing page
- `src/components/pages/Rules.tsx` - New rules page
- `src/components/game/GameSetup.tsx` - Redesigned with slider + name fields
- `src/components/layout/Footer.tsx` - New footer component
- `src/components/layout/Layout.tsx` - Added Footer
- `src/components/layout/Header.tsx` - Updated for home page
- `src/App.tsx` - Added React Router with routes  
**Related Docs Updated**: CHANGELOG.md, design.md

### BUG-006: Game state persists across browser sessions (localStorage)
**Status**: 🟡 Fixed  
**Severity**: Medium  
**Component**: GameStore / main.tsx  
**Reported**: 2026-12-09  
**Description**: Player names and scores from previous rounds were visible on app relaunch because Zustand persist middleware saves state to localStorage under key `tailspin-game-state`.  
**Reproduction Steps**:
1. Play a game with players and scores
2. Close browser / refresh page
3. Reopen app - previous players and scores still visible  
**Fix**: Added `localStorage.removeItem('tailspin-game-state')` in `main.tsx` when `import.meta.env.DEV` is true. Development launches now start fresh every time. Production builds still persist state for resume capability.  
**Files Modified**: 
- `src/main.tsx` - Added dev-mode localStorage clear  
**Related Docs Updated**: CHANGELOG.md

### BUG-004: App dictates turn actions instead of passive score calculator
**Status**: 🟡 Fixed  
**Severity**: Medium  
**Component**: GameScreen / GameStore / TurnActions / WordFormationArea  
**Reported**: 2026-01-08  
**Description**: App enforces turn structure (action selection, die rolling). Should be passive: only calculate score and validate words. Player decides what to do on their turn.  
**Reproduction Steps**:
1. Observe turn flow enforcement  
**Fix**: Removed turn phase enforcement and action selection requirement. `canSubmit` now only requires cards + valid word (no `selectedAction === 'make_word'`). TurnActions no longer gates buttons by turnPhase. Game flow is: enter word → validate → calculate → confirm → next player.  
**Files Modified**: 
- `src/hooks/useGameState.ts` - Removed `selectedAction` requirement from `canSubmit`
- `src/components/game/TurnActions.tsx` - Removed action gating, simplified to optional helpers
- `src/components/calculator/WordFormationArea.tsx` - Removed `selectedAction` prop  
**Related Docs Updated**: CHANGELOG.md

### BUG-005: Scores not accumulating after turns
**Status**: 🟡 Fixed  
**Severity**: Critical  
**Component**: GameStore / GameScreen  
**Reported**: 2026-01-08  
**Description**: After 3 turns with valid words, all player scores remain at 0. Scores are not being summed/persisted.  
**Reproduction Steps**:
1. Play 3 turns with valid words
2. Check PlayerScores / ScoreBar - all show 0  
**Fix**: Refactored score flow: `submitWord` now validates + calculates + stores pending score (doesn't commit yet). New `confirmScore` action commits the score to player total, creates RoundScore, advances to next player, clears word. Scores now properly accumulate in `scores` record.  
**Files Modified**: 
- `src/stores/gameStore.ts` - Refactored `submitWord`, added `confirmScore`, added `pendingScore`
- `src/types/game.ts` - Added `PendingScore` interface, `pendingScore` field, `confirmScore` action  
**Related Docs Updated**: CHANGELOG.md

---

## Resolved Bugs (Historical - Pre-BUGSHEET)

These were fixed during the TypeScript build cleanup (see CHANGELOG.md [Unreleased] section):

| ID | Title | Status | Notes |
|----|-------|--------|-------|
| TS-001 | Missing ScoreBreakdown import in types/game.ts | 🟢 Verified | Cascading fix for ~20 errors |
| TS-002 | verbatimModuleSyntax type-only imports | 🟢 Verified | 4 files fixed |
| TS-003 | GameCard DragEventHandler type mismatch | 🟢 Verified | Drag handlers now use native React.DragEvent |
| TS-004 | Unused variables/imports (TS6133) | 🟢 Verified | 15+ files cleaned |
| TS-005 | Player type missing `score` property | 🟢 Verified | Added `score?: number` |
| TS-006 | letterCount type mismatch (number vs 1\|2) | 🟢 Verified | Already correct in types/cards.ts |
| TS-007 | pendingGameChanger boolean\|Card type conflict | 🟢 Verified | Added explicit null checks |
| TS-008 | Async/await in non-async function | 🟢 Verified | Made WordValidator effect async |
| TS-009 | Duplicate useState import in GameScreen | 🟢 Verified | Removed duplicate |
| TS-010 | Typo: pendingGameChader → pendingGameChanger | 🟢 Verified | Fixed in GameScreen.tsx |

---

## Documentation Sync Checklist

When fixing bugs, verify these are updated:

- [ ] **BUGSHEET.md** - Bug entry added/updated
- [ ] **CHANGELOG.md** - Entry in [Unreleased] under `### Fixed`
- [ ] **SPEC.md** - Only if game rules/behavior changed
- [ ] **DECISIONS.md** - Only if architectural decision changed

---

## Testing Notes

**Test Environment**: 
- `npm run dev` - Development server with HMR
- `npm run build && npm run preview` - Production build preview

**Key Flows to Test**:
1. Game Setup (2-6 players)
2. Turn Actions (Make Word, Roll & Draw, Roll & Exchange, Skip)
3. Word Formation (Click, Type, Drag-Drop)
4. Score Calculation (Base + Length Bonus + Modifiers)
5. Game Changer Cards (Switch It!, Ditch It!, No Way!)
6. Challenge Word Feature
7. Game Over / Results / Share
8. Rules Reference Modal
9. PWA Install / Offline behavior