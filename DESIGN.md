# Applied AI Path design system

The reference is DataCamp's logged-in app (app.datacamp.com): a white top bar with pill tabs and search, a dark navy grouped sidebar, navy rounded page banners with a small highlighted tag and a flat illustration, chip filter rows, and bordered course cards with an uppercase eyebrow, a level indicator, a description and a footer with progress and a button. We follow that structure with our own palette. The goal is to look like a real, shipped learning product, not a generated landing page.

## Themes

| Token (Tailwind) | Paper (light, default) | Midnight (dark) | Use |
| --- | --- | --- | --- |
| `bg-bg` | cream `#f5efe3` | navy `#0c1726` | page canvas |
| `bg-surface` | paper `#fffbf3` | `#122035` | cards, top bar, inputs |
| `bg-surface-2` / `-3` | `#efe7d7` / `#e6dcc8` | `#182a43` / `#203553` | panels, chips, tags, hover, tracks |
| `border-line` / `border-line-strong` | `#e1d7c4` / `#c9bca4` | `#22385a` / `#345077` | 1px borders, outlined buttons |
| `text-fg` / `text-muted` | ink `#14233a` / `#5d6472` | `#ecf1f8` / `#9cabc0` | text |
| `bg-ink`, `bg-ink-2`, `bg-ink-3`, `text-ink-fg`, `text-ink-muted` | navy `#13233b`… | `#07101d`… | sidebar and page banners in BOTH themes |
| `bg-accent`, `hover:bg-accent-hover`, `text-accent-ink` | blue `#2563eb` (white text) | `#5b9bff` (navy text) | primary buttons, progress fill, the one key highlight |
| `text-accent-text`, `bg-accent-soft` | `#1d4fd7` / `#dce7fd` | `#8fbaff` / `#172c4f` | accent text on surfaces, accent tags |
| `text-link` | `#2251c9` | `#8fb0ff` | "See all" links, inline links |
| `text-ok`, `bg-ok-soft` | green | green | completed states, level bars |
| `text-warn`, `text-bad` | | | warnings, destructive |
| `shadow-card`, `shadow-lift` | | | resting card, hovered card |

Font: Figtree (`font-sans`), Geist Mono for code or timers only.

## Primitives (`src/components/ui.tsx`)

- `PageHero`: ink banner at the top of every app page. Props: eyebrow, title, tag (accent badge next to the title), children (description), actions, art.
- `Button` variants:
  - `primary`: accent fill.
  - `secondary`: 2px ink outline, like DataCamp "View details".
  - `ghost`.
  - `dark`: ink fill on surfaces.
  - `inverse`: use on ink banners.
- `Card`: rounded-lg with a border and `shadow-card`.
- `Eyebrow` (or the `.eyebrow` class): the uppercase micro-label above titles, e.g. COURSE 05, CAREER TRACK, PRACTICE.
- `Chip`: filter toggle. Active is an ink fill. Takes an optional count.
- `Pill`: small square-ish tag. Tones: neutral, accent, ok, warn, dark, outline.
- `LevelBadge`: green signal bars plus the level. Use `onInk` on banners.
- `ProgressBar`, `ProgressRing`: accent by default. Pass `color="var(--ok)"` when complete and `track` on ink.
- `SectionTitle`: title, subtitle, action and an optional lucide icon.
- `TextLink`: blue link with a chevron.
- `StatTile`, `Page`.
- Illustrations (`src/components/illustrations.tsx`): `ArtLayers` (track), `ArtLoop` (courses), `ArtCards` (practice), `ArtBlueprint` (system design), `ArtBlocks` (projects), `ArtShelf` (resources), `ArtSummit` (dashboard and landing).
- Shared app components: `CourseCard`, `CourseIcon`, `CheckItem`, `AppShell`, `Logo` and `LogoMark` (the brand mark is a stepped route line ending in a blue node; never draw a letter-in-a-tile logo).

## Rules

1. **Radius.** Controls (buttons, chips, inputs, tags) use `rounded-md` (6px), cards and panels `rounded-lg` (8px), page banners `rounded-xl` (12px). Use `rounded-full` only for avatars, dots, progress tracks, rings and the search field. Never `rounded-2xl` or `rounded-3xl`. Small radius is a big part of looking like DataCamp, which uses 4px.
2. **Depth.** 1px borders and `shadow-card`. On hover, use `border-line-strong` and `shadow-lift`. No gradients, glows, blurs, glassmorphism or colored shadows.
3. **Colour.**
   - The accent is rare: one primary button per view, progress fills, the active marker.
   - Everything else is cream, navy or neutral.
   - Use `course.color` only on `CourseIcon` and tiny marks such as a 3px left bar or a dot. Never use it for large fills.
   - **No hex colours in components** (except `opengraph-image.tsx`).
   - No yellow.
   - Don't use the legacy classes `bg-brand`, `text-brand-ink`, `bg-side`, `text-side-*` or `side-active`.
4. **Hierarchy pattern.** Eyebrow, then a bold title (`text-lg`/`text-xl` `font-bold tracking-tight`), then muted body at `text-[15px]`, then a meta row (icons at 15–16px, `text-sm text-muted`), then a footer with `border-t` holding progress on the left and the action on the right.
5. **Section headers.** Use `SectionTitle` with a lucide icon and a "See all ›" `TextLink` where relevant, like DataCamp's "Learn ›", "My Activity ›" and "Leaderboard ›".
6. **Panels.** Group related small cards inside a `bg-surface-2 rounded-lg p-5` panel, like DataCamp's "Review" block. Inner cards are `bg-surface`.
7. **Density.** This is an app, not a marketing page. Use compact spacing (gap-4 to gap-6), real data everywhere, and tables or lists where they fit. No giant empty hero text inside the app.
8. **Banners.** Every app page starts with a `PageHero` (except the dashboard, which uses its own two-column home layout with an ink "continue" card). The landing page has its own marketing layout using the same tokens.
9. **Copy.** Sentence case. No emoji. No invented stats, testimonials, logos or ratings.
10. **Accessibility.** Real buttons and links, labelled inputs, visible focus, tap targets of 40px or more, and contrast that holds in both themes. Check every element in both themes. Ink banners stay dark in both.
11. **Responsive.** No horizontal page scroll from 360px to 1600px. The sidebar appears at `lg` (≥1024px); the top-bar tabs appear at `xl`.
12. **Hydration.** Anything that reads `localStorage` or the clock goes through `useProgress` or a client-only `useHydrated` gate.
