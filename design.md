# TailSpin ScoreKeeper — Design System Document

**Last Updated:** 2026-12-09  
**Status:** Implemented — Home page, Game Setup, Rules page, Footer built per this design system

---

## 1. Color Palette

| Name | Hex | Usage |
|------|-----|-------|
| Deep Navy | `#2E406E` | Primary brand color, headers, active states |
| Charcoal | `#1E1E1E` | Secondary text, borders, dark backgrounds |
| Pure White | `#FEFEFE` | Background, primary text on dark |
| Coral Orange | `#FE5B3F` | Primary actions, hover states, accents |

### Semantic Usage
- **Backgrounds:** `#FEFEFE` for main content, `#1E1E1E` for hero/navigation sections
- **Primary Text:** `#1E1E1E` on light backgrounds, `#FEFEFE` on dark backgrounds
- **Primary Buttons:** `#2E406E` background with `#FEFEFE` text
- **Secondary / Accent Buttons:** `#FE5B3F` background with `#FEFEFE` text
- **Hover States:** Darken by 10% (`#27365A` for navy, `#E45239` for coral)
- **Input Borders:** `#1E1E1E` with 2px width, orange glow on focus
- **Focus Rings:** `#FE5B3F` with 2px width

---

## 2. Typography

### Font Stack
```
font-family: 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif;
```

### How to Add Helvetica Neue
Helvetica Neue is **not a system font** on all platforms. Options:

| Option | Method | Pros | Cons |
|--------|--------|------|------|
| **Google Fonts (Inter)** | `<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">` | Free, fast, reliable | Inter only |
| **Local Helvetica Neue** | `@font-face` with `.woff2` files in `public/fonts/` | Offline, exact match | License restricted, larger bundle |
| **System Font Fallback** | `font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif` | No download, instant | Not exact Helvetica Neue |

### Recommended Approach
1. Use **Inter** from Google Fonts for body/UI text (free, excellent readability)
2. Add **Helvetica Neue** via `@font-face` if you have licensed font files:
   ```css
   @font-face {
     font-family: 'Helvetica Neue';
     src: url('/fonts/HelveticaNeue.woff2') format('woff2');
     font-weight: 400, 700;
     font-display: swap;
   }
   ```
3. Fallback chain: `'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif`

### Type Scale
| Element | Size | Weight | Color |
|---------|------|--------|-------|
| H1 (Hero) | 3rem / 48px | 700 | `#FEFEFE` |
| H2 (Section) | 2rem / 32px | 600 | `#1E1E1E` |
| H3 (Card title) | 1.25rem / 20px | 600 | `#2E406E` |
| Body | 1rem / 16px | 400 | `#1E1E1E` |
| Small / Caption | 0.875rem / 14px | 400 | `#1E1E1E` (70% opacity) |
| Button text | 1rem / 16px | 500 | `#FEFEFE` |

---

## 3. Layout Structure

### 3.1 Top Navigation Bar
- **Height:** 64px
- **Background:** `#1E1E1E`
- **Text:** `#FEFEFE`
- **Logo:** Left-aligned, "TailSpin ScoreKeeper" in Inter bold
- **Nav Links:** Right-aligned, "Rules", "Settings"
- **Mobile:** Hamburger menu on right

### 3.2 Hero Section (Home Page)
- **Background:** `#1E1E1E` (dark)
- **Text:** `#FEFEFE`
- **Padding:** 6rem top/bottom, 1rem sides
- **Max-width:** 1200px, centered

#### Hero Content (Left Column — 50% width)
- **Heading:** "ScoreKeeper for TailSpin" — H1, 3rem
- **Subheading:** Short tagline about pass-and-play card game scoring — Body, 1.125rem
- **CTA Buttons (side by side):**
  - **Start Scoring** — Primary button, `#2E406E` bg, `#FEFEFE` text → navigates to Game Setup
  - **How to Play** — Secondary button, transparent bg, `#FE5B3F` border/text → navigates to Rules page

#### Hero Content (Right Column — 50% width)
- **Visual:** Card game illustration or decorative card arrangement
- **Purpose:** Visual interest, brand reinforcement

### 3.3 Game Setup Page (Start Scoring →)
- **Header:** "Setup Your Game"
- **Player Count Slider:**
  - Range: 2–6 players
  - Default: 4 players
  - Visual: Horizontal slider with step=1
- **Player Name Fields:**
  - One field per selected player (e.g., 4 players = 4 fields)
  - Each field: text input, placeholder "Player X", orange border on hover
  - Hover border: `#FE5B3F`, 2px solid
- **Default Names:** "Player 1", "Player 2", etc.
- **Start Game Button:** Primary, `#2E406E`, full width

### 3.4 Rules Page (How to Play →)
- **Header:** "How to Play TailSpin"
- **Layout:** Single-column, scrollable
- **Content:** Rules text from `SPEC.md` (deck composition, turn structure, scoring, word validation)
- **Typography:** Clean, readable with section headers and bullet lists

### 3.5 Footer
- **Height:** 64px
- **Background:** `#1E1E1E`
- **Text:** `#FEFEFE` (70% opacity)
- **Content:** Copyright, version, links to GitHub
- **Alignment:** Centered

---

## 4. Component Styles

### 4.1 Buttons
| Variant | Background | Text | Border | Hover |
|---------|-----------|------|--------|-------|
| Primary | `#2E406E` | `#FEFEFE` | none | `#27365A` |
| Secondary | transparent | `#FE5B3F` | 2px `#FE5B3F` | `#FE5B3F` bg, `#FEFEFE` text |
| Ghost | transparent | `#FEFEFE` | none | `rgba(255,255,255,0.1)` |

- **Padding:** 0.75rem 1.5rem
- **Border-radius:** 8px
- **Font-weight:** 500
- **Transition:** all 0.2s ease

### 4.2 Input Fields
- **Background:** transparent or `#FEFEFE`
- **Border:** 2px `#1E1E1E`
- **Border-radius:** 8px
- **Padding:** 0.75rem 1rem
- **Focus:** 2px ring `#FE5B3F`
- **Hover border:** `#FE5B3F`

### 4.3 Cards (Game Cards)
- **Background:** `#FEFEFE`
- **Border:** 2px `#2E406E`
- **Border-radius:** 12px
- **Shadow:** `0 4px 14px rgba(0,0,0,0.1)`
- **Hover:** lift 4px, shadow increase

### 4.4 Panels / Cards (UI containers)
- **Background:** `#FEFEFE`
- **Border:** 1px `#1E1E1E` (20% opacity)
- **Border-radius:** 16px
- **Padding:** 1.5rem

---

## 5. Navigation Flow

```
Home Page
  ├── Start Scoring → Game Setup (2-6 player slider + name fields)
  │     └── Start Game → Game Screen (word formation, scoring, turn management)
  └── How to Play → Rules Page (SPEC.md content)
```

---

## 6. Design References

| Source | Location | Description |
|--------|----------|-------------|
| Figma Home Page Screenshot | `design_files/figma-exports/` | Top navbar + hero section with "Start Scoring" and "How to Play" buttons |
| Figma Game Setup Screenshot | `design_files/figma-exports/` | Player count slider + player name fields |
| Figma Rules Screenshot | `design_files/figma-exports/` | Rules layout reference |
| SPEC.md | Root directory | Game rules, deck composition, scoring system |
| DECISIONS.md | Root directory | Architecture decisions, tech stack |

---

## 7. Implementation Notes

- **CSS Framework:** Tailwind CSS v4 (already configured)
- **Color variables:** Use CSS custom properties or Tailwind config for the 4 brand colors
- **Font loading:** Inter via Google Fonts in `index.html`; Helvetica Neue via `@font-face` if licensed files available
- **Responsive:** Mobile-first, hero stacks vertically on small screens
- **Animations:** Framer Motion for page transitions, button hover lifts, slider interactions

---

## 8. Implementation Status

| Component | Status | File |
|-----------|--------|------|
| Home Page | ✅ Built | `src/components/pages/Home.tsx` |
| Game Setup | ✅ Redesigned | `src/components/game/GameSetup.tsx` |
| Rules Page | ✅ Built | `src/components/pages/Rules.tsx` |
| Footer | ✅ Built | `src/components/layout/Footer.tsx` |
| Header | ✅ Updated | `src/components/layout/Header.tsx` |
| Layout | ✅ Updated | `src/components/layout/Layout.tsx` |
| React Router | ✅ Added | `src/App.tsx` |

## 9. Change Log (Design)

| Date | Author | Change |
|------|--------|--------|
| 2026-12-09 | AI Assistant | Initial design system document created based on Figma exports and user requirements |
| 2026-12-09 | AI Assistant | UI implementation complete: Home, Game Setup, Rules pages built; Footer added; React Router configured |

---

## 9. Related Documentation Updates

- **CHANGELOG.md** — Design system added under [Unreleased]
- **DECISIONS.md** — ADR for design system / UI framework to be added