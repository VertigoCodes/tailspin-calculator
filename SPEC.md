# TailSpin ScoreKeeper - Technical Specification

## 1. Project Overview

**Project Name:** TailSpin ScoreKeeper  
**Type:** Web Application (PWA-ready)  
**Purpose:** Score calculation and game management for the TailSpin card game  
**Target Platform:** Web (Mobile-first responsive, desktop compatible)  
**Hosting:** Vercel/Netlify (static deployment)  
**Timeline:** ASAP - MVP in days  

---

## 2. Game Rules Summary

### 2.1 Deck Composition (110 Cards Total)

#### Letter & Digraph Cards (92 cards)
| Card | Frequency | Points | Notes |
|------|-----------|--------|-------|
| A | 7 | 2 | |
| B | 2 | 7 | |
| C | 2 | 5 | |
| CH | 1 | 10 | Digraph - counts as 2 letters for length bonus |
| D | 3 | 5 | |
| E | 9 | 2 | |
| EE | 1 | 5 | Digraph |
| ER | 1 | 8 | Digraph |
| F | 1 | 7 | |
| G | 3 | 7 | |
| H | 2 | 7 | |
| I | 7 | 2 | |
| IN | 1 | 8 | Digraph |
| J | 1 | 12 | |
| K | 1 | 7 | |
| L | 3 | 3 | |
| M | 2 | 7 | |
| N | 3 | 4 | |
| O | 7 | 2 | |
| OO | 1 | 5 | Digraph |
| P | 2 | 6 | |
| QU | 1 | 10 | Digraph |
| R | 4 | 5 | |
| S | 4 | 4 | |
| SH | 1 | 10 | Digraph |
| ST | 1 | 8 | Digraph |
| T | 4 | 3 | |
| TH | 1 | 8 | Digraph |
| U | 3 | 4 | |
| V | 1 | 10 | |
| W | 1 | 10 | |
| X | 1 | 12 | |
| Y | 2 | 5 | |
| Z | 1 | 12 | |

#### Wildcard Cards (10 cards)
| Card | Type | Frequency | Points | Effect |
|------|------|-----------|--------|--------|
| USE A VOWEL | wildcard | 3 | 1 | Substitutes for any vowel (A, E, I, O, U) |
| USE A CONSONANT | wildcard | 3 | 1 | Substitutes for any consonant |
| USE A LETTER | wildcard | 4 | 1 | Substitutes for any letter |

#### Score Changer Cards (7 cards)
| Card | Type | Frequency | Points | Effect |
|------|------|-----------|--------|--------|
| DOUBLE IT! | scorechanger | 2 | 0 | Doubles the total word score (base + length bonus) |
| TRIPLE IT! | scorechanger | 2 | 0 | Triples the total word score |
| SPLIT IT! | scorechanger | 3 | 0 | Splits the total score evenly among all players. Multiple SPLIT IT! cards stack (multiply divisor). Final score per player rounded to nearest integer. |

#### Game Changer Cards (8 cards)
| Card | Type | Frequency | Points | Effect |
|------|------|-----------|--------|--------|
| SWITCH IT! | gamechanger | 2 | 0 | Roll die, exchange that many cards with any player (user chooses which to give, target has no choice) |
| DITCH IT! | gamechanger | 2 | 0 | Roll die, give away that many cards to any player (no exchange) |
| NO WAY! | gamechanger | 4 | 0 | Cancels the effect of a Game Changer card played immediately before |

---

### 2.2 Game Setup
- **Players:** 2-6+
- **Starting Hand:** 11 cards per player
- **Deck:** Remaining cards form draw pile; discard pile starts empty
- **Game End:** Deck exhaustion (when draw pile empty and no valid plays)

### 2.3 Turn Structure
On their turn, a player chooses **one** of four options:

1. **Make a Word** - Form a valid word from cards in hand
2. **Roll & Draw** - Roll die, draw that many cards, then make a word
3. **Roll & Exchange** - Roll die, exchange that many cards with deck, **cannot make a word this turn**
4. **Skip Turn** - Pass without action

**Game Changer Cards:** Played at **start of turn** (before choosing option 1-4). After playing a Game Changer, player may still make a word (Option 1), but **cannot** choose Options 2 or 3 (no die rolling).

**NO WAY!** - Can be played by any player immediately after a Game Changer is played to cancel it. Does not count as the cancelling player's turn.

### 2.4 Scoring System

#### 2.4.1 Base Score
Sum of point values of all cards used in the word (including wildcards at 1 point each).

#### 2.4.2 Word Length Bonus
| Word Length | Bonus Points |
|-------------|--------------|
| 1-4 letters | +0 |
| 5 letters | +5 |
| 6 letters | +8 |
| 7 letters | +10 |
| 8+ letters | +12 |

**Note:** Digraphs (CH, EE, ER, IN, OO, QU, SH, ST, TH) count as **2 letters** for length bonus calculation.

#### 2.4.3 Score Changer Effects
- **DOUBLE IT!** - Total Score = (Base + Length Bonus) × 2
- **TRIPLE IT!** - Total Score = (Base + Length Bonus) × 3
- **SPLIT IT!** - Splits the **total score** evenly among all players in the game. Multiple SPLIT IT! cards stack (multiply divisor). Final score per player rounded to nearest integer.
  - Example: 3 players, 1 SPLIT IT! → total ÷ 3 each
  - Example: 4 players, 2 SPLIT IT! → total ÷ 8 each (stacking)

#### 2.4.4 Score Calculation Formula
```
baseScore = sum(card.points for card in word)
lengthBonus = getLengthBonus(wordLetterCount)
subtotal = baseScore + lengthBonus

if DOUBLE_IT: total = subtotal * 2
else if TRIPLE_IT: total = subtotal * 3
else if SPLIT_IT (count = n): total = round(subtotal / (players * n))
else: total = subtotal
```

**Wildcard Note:** Wildcards always worth 1 point. They do NOT form digraphs (e.g., "USE A LETTER" as "C" + "H" ≠ CH digraph).

#### 2.4.5 Card Disposition
- Cards used in a word → Discard pile
- Wildcards/Score Changers used → Discard pile
- Game Changers played → Discard pile (after resolution)
- When draw pile exhausted → Shuffle discard pile to form new draw pile

---

### 2.5 Word Validation Rules

**Dictionary:** Local word list (ENABLE/CSW) + Merriam-Webster API fallback for edge cases

**Disallowed Categories:**
- ✅ Proper nouns (capitalized names, places)
- ✅ Abbreviations/acronyms (NASA, TV, etc.)
- ✅ Slang/colloquialisms
- ✅ Foreign words not naturalized in English
- ✅ Hyphenated/compound words (mother-in-law)
- ✅ Archaic/obsolete words
- ✅ Offensive/profane words

**Allowed:** Standard English dictionary words, verb forms, plurals, comparatives/superlatives

**Validation Flow:**
1. Check local word list (fast, offline)
2. If not found → Query Merriam-Webster API (rate limited)
3. Apply disallowed category filters
4. Cache results locally

---

## 3. Application Requirements

### 3.1 Core Features

#### 3.1.1 Score Calculator (Primary)
- Input: Word + cards used (multiple input methods)
- Output: Detailed score breakdown (base, length bonus, modifiers, total)
- Real-time calculation as user builds word

#### 3.1.2 Game Manager (Hybrid)
- Track: Current player, turn number, scores per player, game phase
- Turn order management (2-6+ players)
- Game state persistence (current game only, survives refresh)
- Game history (words played, scores, by whom)
- Deck tracking (count only, no discard pile visibility)
- Game Changer card resolution: simple toast notification (e.g., "Alex played SWITCH IT! — rolled 3")
- **No per-player hand tracking** — app is for word validation & scorekeeping only

#### 3.1.3 Rules Reference
- Collapsible sections: Setup, Turn Options, Scoring, Card Reference, Word Rules
- Searchable, mobile-friendly
- Available as modal/sidebar

### 3.2 Input Methods (All Supported)
1. **Visual Card Selection** - Click/tap cards from virtual hand/pool
2. **Keyboard Entry** - Type word, auto-match to available cards
3. **Drag & Drop** - Drag cards to word formation area
4. **Hybrid** - Mix methods freely

### 3.3 Multiplayer
- **Pass-and-play only** (single device)
- Player names entered at game start
- Turn indicator with player name
- No network/sync required

### 3.4 Sharing & Challenges
- **"Share Result"** button at game end
  - Generates shareable image/card with: winner + final scores, highest scoring word, game date/duration
  - Web Share API (native) + fallback to copy image/download
- **"Challenge Word"** button (available after any word played)
  - Re-validates word against dictionary
  - Shows definition (from MW API if available)
  - Shows "Valid" / "Invalid" badge with reason

---

## 4. Technical Architecture

### 4.1 Tech Stack
| Layer | Technology | Version |
|-------|------------|---------|
| Framework | React | 18+ |
| Language | TypeScript | 5+ |
| Build Tool | Vite | 5+ |
| Styling | Tailwind CSS | 3+ |
| State Management | Zustand | 4+ |
| Routing | React Router | 6+ |
| Dictionary | Local word list (ENABLE) + MW API | - |
| Icons | Lucide React | - |
| Animations | Framer Motion | 10+ |
| PWA | Vite PWA Plugin | - |

### 4.2 Project Structure
```
tailspin-scorekeeper/
├── public/
│   ├── manifest.json
│   ├── sw.js (generated)
│   └── icons/
├── src/
│   ├── assets/
│   │   ├── cards/          # Card artwork/SVGs
│   │   └── fonts/
│   ├── components/
│   │   ├── calculator/     # Score calculator components
│   │   ├── game/           # Game manager components
│   │   ├── rules/          # Rules reference
│   │   ├── shared/         # Buttons, inputs, modals, etc.
│   │   └── layout/         # Header, footer, layout
│   ├── hooks/
│   │   ├── useGameState.ts
│   │   ├── useScoreCalculator.ts
│   │   ├── useDictionary.ts
│   │   └── useLocalStorage.ts
│   ├── stores/
│   │   ├── gameStore.ts
│   │   └── settingsStore.ts
│   ├── utils/
│   │   ├── scoring.ts      # Core scoring logic
│   │   ├── dictionary.ts   # Word validation
│   │   ├── deck.ts         # Deck management
│   │   ├── dice.ts         # Die rolling
│   │   └── share.ts        # Share functionality
│   ├── types/
│   │   ├── game.ts
│   │   ├── cards.ts
│   │   └── scoring.ts
│   ├── data/
│   │   ├── deck.json       # Full deck definition
│   │   └── wordlist.txt    # Local dictionary (ENABLE)
│   ├── styles/
│   │   ├── globals.css
│   │   └── theme.css
│   ├── App.tsx
│   ├── main.tsx
│   └── vite-env.d.ts
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

### 4.3 State Management (Zustand)

```typescript
// stores/gameStore.ts
interface GameState {
  // Players
  players: Player[];
  currentPlayerIndex: number;
  
  // Game flow
  phase: 'setup' | 'playing' | 'gameover';
  turnNumber: number;
  turnPhase: 'start' | 'gamechanger' | 'action' | 'scoring' | 'end';
  
  // Scores
  scores: Record<string, number>; // playerId -> total
  roundScores: RoundScore[];      // history
  
  // Deck tracking (counts only)
  drawPileCount: number;
  discardPileCount: number;
  
  // Current turn
  pendingGameChanger: GameChangerCard | null;
  pendingNoWay: boolean;
  selectedAction: TurnAction | null;
  
  // Word being formed
  currentWord: FormingWord;
  
  // Actions
  startGame: (playerNames: string[]) => void;
  playGameChanger: (card: GameChangerCard) => void;
  playNoWay: () => void;
  selectAction: (action: TurnAction) => void;
  addCardToWord: (card: Card) => void;
  removeCardFromWord: (index: number) => void;
  submitWord: () => void;
  rollDie: () => number;
  nextTurn: () => void;
  endGame: () => void;
}
```

### 4.4 Core Scoring Module (Pure Functions)

```typescript
// utils/scoring.ts
export interface ScoreBreakdown {
  baseScore: number;
  letterCount: number;
  lengthBonus: number;
  subtotal: number;
  modifier: 'none' | 'double' | 'triple' | 'split';
  modifierValue: number;
  total: number;
  splitDetails?: { word1: ScoreBreakdown; word2: ScoreBreakdown };
}

export function calculateScore(
  cards: Card[],
  scoreChanger: ScoreChangerCard | null,
  word: string
): ScoreBreakdown

export function getLengthBonus(letterCount: number): number

export function countLetters(cards: Card[]): number
  // Digraphs count as 2

export function validateWord(word: string): ValidationResult

export function findOptimalSplit(word: string, cards: Card[]): [string, string] | null
```

---

## 5. UI/UX Design

### 5.1 Design Language
- **Theme:** Thematic/immersive card game aesthetic
- **Color Palette:** Rich, warm tones (cards, felt, wood)
- **Typography:** Serif for headings (card-like), sans-serif for UI
- **Animations:** Subtle transitions (Framer Motion)
  - Card deal/flip: 200ms ease-out
  - Score popup: 300ms spring
  - Turn transitions: 150ms fade
  - Drag preview: 100ms scale

### 5.2 Key Screens

#### 5.2.1 Landing / Setup
- Game title + thematic background
- "New Game" button
- Player count selector (2-6+)
- Player name inputs (defaults: Player 1, Player 2...)
- "Quick Rules" link

#### 5.2.2 Main Game Screen
**Layout (Mobile):**
```
┌─────────────────────┐
│  Player: Alex ▼  42  │  ← Current player + score
│  Turn 3  │  🎴 34  │  ← Turn #, deck count
├─────────────────────┤
│                     │
│   [WORD AREA]       │  ← Drag/tap cards here
│   C A T             │
│   3+2+3 = 8  +0 = 8 │  ← Live score preview
│                     │
├─────────────────────┤
│  [HAND / POOL]      │  ← Available cards (scrollable)
│  A(2) B(7) C(5)...  │
├─────────────────────┤
│ [Roll&Draw] [Roll&Exch] [Make Word] [Skip]  ← Turn actions
├─────────────────────┤
│ [Challenge Last Word]  ← Re-validate previous word
└─────────────────────┘
```

**Layout (Desktop):** Side-by-side panels (Game state left, Hand/Word right)

**Game Changer Feedback:** Toast notification only (e.g., "🎲 Alex played SWITCH IT! — rolled 3")

#### 5.2.3 Score Breakdown Modal
- Triggered after word submission
- Animated breakdown: Base → Length Bonus → Modifier → Total
- "Add to Score" confirmation

#### 5.2.4 Game Over Screen
- Final rankings
- Stats: Highest word, longest word, total words
- Share button
- "Play Again" / "New Game"

#### 5.2.5 Rules Reference
- Sidebar/modal with tabs:
  - Quick Start
  - Turn Options
  - Scoring Guide
  - Card Reference (searchable)
  - Word Rules

### 5.3 Accessibility
- Semantic HTML
- Keyboard navigation (Tab, Enter, Space, Arrows)
- Focus indicators (visible, high contrast)
- ARIA labels for card grids, drag-drop
- Screen reader announcements for turn changes, scores
- Color contrast ≥ 4.5:1
- Reduced motion preference respected

---

## 6. Data Models

### 6.1 Card Types
```typescript
type CardType = 'letter' | 'digraph' | 'wildcard' | 'scorechanger' | 'gamechanger';

interface BaseCard {
  id: string;           // unique instance id
  name: string;         // display name: "A", "CH", "USE A VOWEL"
  type: CardType;
  frequency: number;    // in full deck
}

interface LetterCard extends BaseCard {
  type: 'letter' | 'digraph';
  letter: string;       // "A" or "CH"
  points: number;
  letterCount: number;  // 1 for letters, 2 for digraphs
}

interface WildcardCard extends BaseCard {
  type: 'wildcard';
  wildcardType: 'vowel' | 'consonant' | 'any';
  points: 1;
}

interface ScoreChangerCard extends BaseCard {
  type: 'scorechanger';
  changerType: 'double' | 'triple' | 'split';
  points: 0;
}

interface GameChangerCard extends BaseCard {
  type: 'gamechanger';
  changerType: 'switch' | 'ditch' | 'noway';
  points: 0;
}

type Card = LetterCard | WildcardCard | ScoreChangerCard | GameChangerCard;
```

### 6.2 Game Entities
```typescript
interface Player {
  id: string;
  name: string;
  color: string;  // for UI distinction
}

interface RoundScore {
  id: string;
  playerId: string;
  playerName: string;
  turn: number;
  word: string;
  cards: Card[];
  breakdown: ScoreBreakdown;
  timestamp: number;
}

interface FormingWord {
  cards: Card[];        // cards placed in word area
  text: string;         // resolved text (wildcards substituted)
  isValid: boolean;
  validationMessage?: string;
  liveScore: ScoreBreakdown | null;
}
```

---

## 7. Dictionary Integration

### 7.1 Local Word List
- **Source:** ENABLE (Enhanced North American Benchmark Lexicon) - ~173k words
- **Format:** Compressed text file, loaded at build time
- **Storage:** In-memory Set for O(1) lookup
- **Filters applied:** Remove proper nouns, abbreviations, hyphenated, offensive

### 7.2 Merriam-Webster API Fallback
- **Endpoint:** `https://www.dictionaryapi.com/api/v3/references/collegiate/json/{word}`
- **Rate Limit:** 1000/day (free tier)
- **Usage:** Only when word not in local list
- **Caching:** LocalStorage cache (30 days)
- **API Key:** Stored in `.env` (not committed)

### 7.3 Validation Pipeline
```typescript
async function validateWord(word: string): Promise<ValidationResult> {
  const normalized = word.toLowerCase();
  
  // 1. Local check
  if (localDictionary.has(normalized)) {
    return checkDisallowedCategories(normalized) 
      ? { valid: false, reason: 'disallowed_category' }
      : { valid: true, source: 'local' };
  }
  
  // 2. Cache check
  const cached = mwCache.get(normalized);
  if (cached !== undefined) {
    return cached;
  }
  
  // 3. API call (debounced, batched)
  const result = await fetchMW(normalized);
  mwCache.set(normalized, result);
  return result;
}
```

---

## 8. Deployment & DevOps

### 8.1 Build Commands
```bash
npm run dev      # Development server
npm run build    # Production build (dist/)
npm run preview  # Preview production build
npm run lint     # ESLint + Prettier
npm run typecheck # TypeScript check
```

### 8.2 Vercel/Netlify Config
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:**
  - `VITE_MW_API_KEY` (optional)
- **Headers:** Cache-Control for static assets

### 8.3 PWA Configuration
- **Manifest:** name, icons, theme_color, display: "standalone"
- **Service Worker:** Auto-generated (Vite PWA plugin)
- **Strategy:** Stale-while-revalidate for assets, network-first for API

---

## 9. Development Phases

### Phase 1: Core Engine (Days 1-2)
- [ ] Project setup (Vite + React + TS + Tailwind + Zustand)
- [ ] Card data models + deck.json
- [ ] Scoring engine (pure functions, unit tested)
- [ ] Dictionary integration (local + MW)
- [ ] Basic word validation

### Phase 2: Calculator UI (Days 2-3)
- [ ] Card components (visual, interactive)
- [ ] Word formation area (click, type, drag-drop)
- [ ] Live score preview
- [ ] Score breakdown display
- [ ] Input method switching

### Phase 3: Game Manager (Days 3-4)
- [ ] Game store (Zustand)
- [ ] Setup screen (players, names)
- [ ] Turn management UI
- [ ] Game Changer resolution flow
- [ ] Die rolling animation
- [ ] Score tracking + history
- [ ] Game over detection

### Phase 4: Polish & Deploy (Days 4-5)
- [ ] Rules reference page
- [ ] Thematic styling + animations
- [ ] Share functionality
- [ ] Accessibility audit
- [ ] PWA setup
- [ ] Deploy to Vercel/Netlify
- [ ] Testing on mobile/desktop

---

## 10. Testing Strategy

### 10.1 Unit Tests (Vitest)
- Scoring calculations (all card combos, modifiers, splits)
- Word validation (edge cases, disallowed categories)
- Deck management (shuffle, draw, discard, reshuffle)
- Game state transitions

### 10.2 Integration Tests
- Full turn flow (action → word → score → next turn)
- Game Changer + No Way interactions
- Multi-turn game simulation

### 10.3 E2E Tests (Playwright)
- New game → 3 turns → game over
- Share result generation
- Mobile viewport testing

---

## 11. Future Enhancements (Post-MVP)

- Real-time multiplayer (WebRTC/WebSocket)
- Player accounts + cloud sync
- Statistics dashboard
- Tournament mode
- Custom house rules settings
- Additional languages
- AI opponent (solo mode)
- Physical card scanner (camera OCR)

---

## 12. Resolved Questions (Confirmed)

1. **SPLIT IT!** → Splits total score evenly among all players. Multiple SPLIT IT! cards stack (multiply divisor). Rounded to nearest integer.
2. **Wildcard + Digraphs** → No. Wildcards always 1 point, never form digraphs.
3. **Die Type** → Standard d6 (1-6).
4. **Game Changer Visuals** → Toast notification only (no hand tracking needed).
5. **Discard Pile** → Not shown (deck count only).
6. **Word Challenge** → "Challenge Word" button added for social play.

---

*Document Version: 1.1*  
*Created: 2026*  
*Status: Ready for Implementation — All Questions Resolved*