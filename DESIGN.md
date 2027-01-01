# DESIGN.md — 2027 MEB-EKYS AI Study Portal

> Editorial Academic Design System — calm, print-inspired, distraction-free exam preparation interface.

## 1. Visual Philosophy & Anti-Cliché Rules
- **Tone:** Warm academic paper, crisp navy ink, muted antique brass accents — resembles a well-typeset Turkish academic study handbook, never generic neon/purple "AI SaaS" templates.
- **Restraint:** Prefer `1px` hairline borders (`#E6E2DA`) and tonal surface shifts over heavy drop shadows or glowing gradients.
- **Clarity First:** Prioritize reading comfort for long study sessions (both desktop and Xiaomi 15T mobile), high WCAG contrast, and `tabular-nums` for all counters, timers, scores, and countdowns.
- **Hard UI Constraints:**
  - Never add option elimination (`×`) buttons next to quiz answer options.
  - Keep `ConceptMapsView.tsx` visual structure and layout intact.
  - Keep the desktop top header single-line (`h-14`), calm, and uncluttered (2 ghost utility icons + unified account popover).

## 2. Color Tokens

### Light Mode (Warm Paper)
| Role | Hex | Usage |
| :--- | :--- | :--- |
| Canvas Background | `#F8F7F4` | Page background (`body`) |
| Card / Surface | `#FFFFFF` | Primary cards, panels, modals, drawers |
| Subtle Surface | `#F1EFEA` / `#EEF2F7` | Soft pills, secondary containers, active nav tints |
| Hairline Border | `#E6E2DA` | All card borders, dividers, header/footer rules |
| Primary Brand (Navy Ink) | `#1E3A5F` | Headings, active tabs, primary buttons, badges |
| Primary Brand Dark | `#162C49` | Hover state for primary actions |
| Accent (Muted Brass) | `#9E7B2F` | Icons, active indicators, subtle highlights |
| Accent Warm Gold | `#C9A227` / `#F3DE9A` | Exam target lines, high-priority badges on navy |
| Primary Text | `#0F172A` (`slate-900`) | Body and headings |
| Secondary Text | `#475569` (`slate-600`) | Captions, metadata, subtitles |
| Semantic Success | `#059669` (`emerald-600`) | Correct answers, mastered cards |
| Semantic Warning | `#D97706` (`amber-600`) | Tips, confused pairs, caution callouts |
| Semantic Danger | `#E11D48` (`rose-600`) | Exam traps, wrong answers, error notebook |

### Dark Mode (`html.dark`)
| Role | Token | Usage |
| :--- | :--- | :--- |
| Canvas Background | `slate-950` (`#020617`) | Outer page canvas |
| Card / Surface | `slate-900` (`#0F172A`) | Cards, drawers, modals |
| Hairline Border | `slate-800` (`#1E293B`) | Borders and dividers |
| Semantic Callouts | `emerald-950/40`, `amber-950/40`, `rose-950/40` | Always paired with `-200` text for readable contrast |

## 3. Typography
- **Display / Academic Headings:** `Source Serif 4`, Georgia, serif (`font-academic`)
- **UI / Body / Questions:** `Inter`, system-ui, sans-serif
- **Numeric Data:** Always apply `tabular-nums` to timers, percentages, streaks, and question counters.
- **User Font Scale:** Respect global `A- / A / A+` root scaling (`html` font-size classes).

## 4. Layout, Spacing & Elevation
- **Max Content Width:** `max-w-7xl` centered with responsive padding (`px-4 sm:px-6`).
- **Card Radius:** `rounded-2xl` for primary panels, `rounded-xl` for nested sections, `rounded-lg` for buttons/inputs.
- **Elevation:** `shadow-2xs` or `shadow-xs` on resting cards; `shadow-xl` / `shadow-2xl` reserved strictly for floating modals, popovers, and slide-over drawers.
- **Detail Overlays:** Right slide-over drawer (`max-w-lg`) on desktop (`md:`), bottom sheet (`rounded-t-3xl`, `max-h-[88vh]`) on mobile.
- **Touch & Pen Ergonomics:** Minimum `40px` touch targets on mobile; single-finger draw / two-finger scroll in quiz pen mode; right-click pen toggle on desktop.
