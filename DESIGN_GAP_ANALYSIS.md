# Habitower Design Gap Analysis

Comparison of the three HTML design mockups (Challenger View, Today's Stack Hidden, Today's Stack Expanded) with the current React Native / Expo app.

---

## ✅ Already in the project

| Design element | Status | Where |
|----------------|--------|--------|
| **Clay blocks** (primary / white / danger / ghost) | ✅ | `ClayBlock.tsx`, `DESIGN_SYSTEM.md` |
| **Border-b 8px** depth (clay 3D effect) | ✅ | ClayBlock styles |
| **Violet primary** (#8B5CF6), rose danger (#FF4D6D), success (#10B981) | ✅ | DESIGN_SYSTEM.md, tailwind, ClayBlock |
| **Header**: avatar initials, name, “Master Architect”, Toppling Risk %, red dot | ✅ | `TowerScreenContent.tsx` |
| **7-dot week indicators** on each block | ✅ | `generateDots()` + ClayBlock `dots` |
| **Bolt icon on danger block** | ✅ | ClayBlock danger variant (⚡) |
| **Teetering** (rotate -4deg, translateX -12) on missed/danger | ✅ | ClayBlock `isTeetering` |
| **Ghost towers** in background (two columns) | ✅ | TowerScreenContent ghostTowerContainer |
| **Bottom sheet** with handle, “Today’s Stack”, “3 Actions Remaining”, “View All” | ✅ | tower.tsx bottomSheet |
| **Fluid World carousel** (horizontal swipe between towers) | ✅ | tower.tsx Animated.FlatList |
| **Background** #F0F4F8 | ✅ | tower.tsx, DESIGN_SYSTEM |
| **Plus Jakarta Sans** (typography) | ✅ | DESIGN_SYSTEM.md (implementation may vary) |

---

## ❌ Missing or different

### 1. **Viewing history (date picker)**

- **Design:** Chevron left/right with label e.g. “WEEK 6 • DAY 5” to view tower for a **past or future date**.
- **App:** Only “today” is shown (active-stack and integrity are today-based); no UI to change date.
- **Needed:** Optional `date` (and `user_timezone`) in tower API calls; a date control in the header that updates that date and refetches (or uses a cached endpoint) so the tower reflects the selected day.

### 2. **District / group selector**

- **Design:** Horizontal row of “districts” (e.g. Iron, **Summer**, Lecture) with icons (apartment, layers, corporate_fare); one selected; challenge title “Summer Shred” below.
- **App:** Single group used (first group the user is a member of); no way to switch groups.
- **Needed:** List of user’s groups from API; horizontal selector above the tower; when selected, refetch tower data for that group (or use `getTowerData` with a chosen group id).

### 3. **Bottom sheet expandable (Today’s Stack expanded)**

- **Design:** Sheet can expand to ~78vh and show a **scrollable list** of steps as cards (not just the collapsed “Today’s Stack” + “View All”).
- **App:** Sheet is collapsed only; “View All” has no action.
- **Needed:** Expandable bottom sheet (e.g. `react-native-bottom-sheet` or custom gesture); expanded content = list of steps as “glossy” cards (see below).

### 4. **Today’s Stack list (glossy cards)**

- **Design (expanded):** Each step is a card with:
  - Left border 8px (color by status: primary / success / rose)
  - Status badge: “New Block” / “Completed” / “Critical”
  - Week label (e.g. “WEEK 6”)
  - Title + short description
  - 7 small dots (week progress)
  - Action: primary “+” button (add log) or success “check” (completed)
- **App:** No step list; no add/check actions.
- **Needed:** Scrollable list in expanded sheet; one component per step with status, dots, and action (log progress or mark done) wired to API (e.g. POST progress_log, or existing active-stack semantics).

### 5. **Clay-style buttons in sheet**

- **Design:** `clay-btn-primary`, `clay-btn-success`, `clay-btn-danger` (6px bottom shadow, inset highlights) for add/check in the expanded list.
- **App:** “View All” is a small pill; no clay buttons.
- **Needed:** Reusable clay button component (border-b-[6px] + shadow) used for “Add” and “Check” in the stack list.

### 6. **Teetering in both directions**

- **Design (Challenger):** Some blocks use `teetering-block-left` (-4deg, -12px), others `teetering-block-right` (+4deg, +12px).
- **App:** Only left teeter (`rotate -4deg`, `translateX -12`).
- **Needed:** Optional `teeteringSide: 'left' | 'right'` (or two variants) in ClayBlock and in TowerScreenContent for alternating or design-driven assignment.

### 7. **Tab bar (navigation)**

- **Design:** Bottom nav with three items: **Towers** (layers, active), **Challenges** (emoji_events), **Feed** (bolt); active state uses primary color and fill.
- **App:** Only one tab (“Tower”); tab bar uses dark slate/indigo, not the design’s white bar + primary active.
- **Needed:** Add Challenges and Feed tabs (screens can be placeholders); restyle tab bar to match design (white bg, primary for active, correct icons/labels).

### 8. **Main Tower FAB (Design 1)**

- **Design (Challenger):** Rectangular FAB above nav: “Main Tower” + home icon, gradient, 8px bottom shadow, active press state.
- **App:** No such CTA.
- **Needed:** Optional; add FAB that e.g. scrolls carousel to “my tower” or navigates; style per design (gradient, shadow).

### 9. **Glossy card treatment**

- **Design:** Cards with subtle top gradient overlay (`::after` from white/40 to transparent) for a “glossy” look.
- **App:** Bottom sheet and list cards don’t use this.
- **Needed:** Reusable “glossy” card wrapper (e.g. overlay gradient at top) for the expanded stack list cards.

### 10. **Safe area and bottom bar**

- **Design:** `safe-area-bottom`, bottom nav above safe area; some designs have a small fixed pill (e.g. 32×4) at the very bottom.
- **App:** SafeAreaView edges `['top']`; tab bar may not match design spacing/safe area.
- **Needed:** Apply safe area to bottom of tab bar; optional small bottom pill for visual consistency.

### 11. **Design tokens in one place**

- **Design:** Tailwind theme (primary, background-clean, rose-red, success-green, font-display, rounded-2xl, etc.).
- **App:** Colors in DESIGN_SYSTEM.md and scattered in StyleSheets; tailwind has some clay colors but also neon/void.
- **Needed:** Single source of truth (e.g. theme or design tokens file) and use it in both Tailwind and StyleSheet so the app matches the mockups (e.g. no neon on Tower screen).

---

## Summary table

| # | Feature | Priority (for parity) |
|---|--------|------------------------|
| 1 | Viewing history (date) | High |
| 2 | District / group selector | High |
| 3 | Expandable bottom sheet | High |
| 4 | Today’s Stack list (glossy cards + actions) | High |
| 5 | Clay buttons (add/check) | Medium |
| 6 | Teetering right variant | Low |
| 7 | Tab bar: Challenges + Feed + design match | High |
| 8 | Main Tower FAB | Low |
| 9 | Glossy card overlay | Medium |
| 10 | Safe area + bottom pill | Low |
| 11 | Unified design tokens | Medium |

---

## Suggested implementation order

1. **Tab bar** – Add Challenges and Feed tabs and align bar with design (white, primary active, icons).
2. **District selector** – Fetch groups; horizontal selector; switch tower by group.
3. **Expandable bottom sheet** – Gesture to expand; layout for list.
4. **Today’s Stack list** – Glossy step cards, status border, dots, clay Add/Check wired to API.
5. **Viewing history** – Date state + API support for `date`/timezone; chevrons + label in header.

This keeps the existing tower and carousel intact while adding the main missing UI and data flows from the three mockups.
