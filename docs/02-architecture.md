# 02 — Architecture

## Repository layout

```
AC-CSM_Tool/
├── index.html              # UI markup, styles and browser policy
├── boot.js                 # Apply saved theme/fullscreen before first paint
├── app.js                  # UI events, rendering and export
├── planner.js              # CSMPlanner — all business logic
├── data.json               # Authoritative programme registry (edit this)
├── data-embed.js           # Mirror of data.json for offline/file:// fallback
├── start-planner.sh        # Local dev server (macOS/Linux)
├── start-planner.bat       # Local dev server (Windows)
├── serve_planner.py        # Allowlisted staging and loopback preview
├── verify.py               # AC data checks vs Excel v2
├── docs/                   # This documentation set
├── assets/banners/         # Programme banner images (referenced by data.json)
└── .github/workflows/
    └── deploy-pages.yml    # GitHub Pages deploy on push to main
```

**Not in git (local only):** `Candidature Plan_30 Jun 26 v*.xlsx`, `~$*.xlsx`, `assets/banners/_full/`, `.venv/`

---

## Module boundaries

```
┌─────────────────────────────────────────────────────────┐
│  index.html + app.js (presentation + interaction)       │
│  - DOM build/update                                     │
│  - Event handlers → mutate plan → render()              │
│  - Export HTML clone                                    │
└───────────────────────┬─────────────────────────────────┘
                        │ calls CSMPlanner.*
┌───────────────────────▼─────────────────────────────────┐
│  planner.js (domain logic)                              │
│  - Plan state shape, validation, credit math            │
│  - Calendar / study trimester mapping                   │
│  - No DOM access                                        │
└───────────────────────┬─────────────────────────────────┘
                        │ reads
┌───────────────────────▼─────────────────────────────────┐
│  data.json / data-embed.js (configuration)              │
│  - Programmes, courses, intakes, rules, feature flags   │
└─────────────────────────────────────────────────────────┘
```

**Rule for changes:** Put schedulable rules in `planner.js`; put programme-specific constants in `data.json`. Keep `app.js` focused on orchestration and DOM changes.

---

## Script load order

```html
<script src="boot.js"></script>        <!-- head: saves first-paint styling -->
<script src="data-embed.js"></script>  <!-- sets global.__CSM_PROGRAMME_DATA__ -->
<script src="planner.js"></script>     <!-- defines global.CSMPlanner -->
<script src="app.js"></script>         <!-- initializes UI -->
```

The early `<head>` script reads `localStorage` for theme/fullscreen before paint.

---

## Data loading (`CSMPlanner.loadData`)

1. If registry not loaded: `fetch('data.json')` → on success parse JSON.
2. On fetch failure (e.g. `file://`): use `global.__CSM_PROGRAMME_DATA__`.
3. `normalizeRegistry(raw)` — validates credit fields, unique course/unit IDs, programme structure and local banner paths. It accepts both multi-programme and legacy single-programme catalogues.
4. `applyProgram(programId)` — sets module-level `DATA` to the active programme object.

`init()` in `app.js` loads the saved programme if present, or the default programme.

---

## Runtime state (`app.js`)

| Variable | Role |
|----------|------|
| `data` | Active programme object from `CSMPlanner.getData()` |
| `plan` | User's candidature plan (see [04-planner-logic.md](./04-planner-logic.md#plan-object)) |
| `intakeKey` | `'sep'` \| `'jan'` \| `'may'` |
| `startYear` | Cohort start year (default from `data.defaultCohortYear`, min `minCohortYear`) |
| `programId` | Always `'applied-computing'` while locked |
| `catalogView` | `'available'` \| `'selected'` |
| `creditsWereComplete` | Animation flag when crossing 180 credits |

**Persistence:** Plan is **not** saved to `localStorage`. Changing intake **month** resets `plan` to `emptyPlan()`. Changing cohort **year** does not reset the plan.

---

## Render pipeline

```
render()
  ├── ensurePlanShape()           // pad mc/leave/reattempt/remodule/rpl arrays
  ├── sanitizePlanSchedule()      // clear invalid riweAt after deferral shifts
  ├── applyAutoExtension()        // bump programmeDuration select if needed
  ├── analyze(plan, intakeKey)    // validation + credit breakdown
  ├── update credit summary DOM
  ├── renderTimeline()
  ├── renderCatalog()
  ├── renderIssues()
  └── updateCohortBtn() + scroll hints
```

Every user action that changes `plan` ends in `render()`.

---

## `CSMPlanner` export surface

`planner.js` exposes ~80+ methods on `global.CSMPlanner`. Grouped list in [04-planner-logic.md](./04-planner-logic.md#public-api-reference). Constants: `CSMPlanner.EMPTY` (`''`) for empty MC slots.

Internal module state (not exported):

- `REGISTRY` — full multi-programme JSON
- `DATA` — active programme
- `ACTIVE_PROGRAM_ID`

---

## Academic year / trimester display

Calendar metadata is computed from `(intakeKey, startYear, trimester)`:

- `trimesterMeta()` — AY label, period months, break labels, extension flag
- `buildAyGroups()` — colspan groups for timeline header (handles partial AYs at extension boundary)
- `monthForTrimester(intakeKey, t)` — which offering month applies to calendar column `t`

These are **display/calendar** helpers. **Scheduling constraints** for RIWE/Capstone use **study trimester** indices (see deferral section in planner logic doc).
