# Life Deck

A local-first personal life management app with four modules: **Recipes & Meal Planner**, **Workout Logger**, **Budget & Subscriptions**, and **Reading Tracker**. Everything is stored in your browser's `localStorage` — no backend, no login, no network calls.

Note: every icon in the app (recipe covers, book covers, celebrations, navigation) is a `lucide-react` icon — there are no emoji anywhere in the codebase.

## Run it

```bash
npm install
npm run dev
```

Then open the printed local URL. `npm run build` produces a production build in `dist/`.

## Structure

```
src/
  App.jsx              root: holds the active module and renders Sidebar + module
  main.jsx             React entry point
  index.css            Tailwind v4 theme tokens (@theme block) + global styles
  store/
    useStore.js         single Zustand store (persist middleware), sectioned per module
  lib/
    icons.js            icon registry used instead of emoji for covers/avatars
    accent.js            literal Tailwind class map per accent color (amber/ember/emerald/violet/sky/rose)
  components/           shared UI: Sidebar, Modal, EmptyState, Toast, ConfirmDialog (inline
                         "confirm?" control), Celebration (icon burst), IconPicker, ui.jsx (buttons,
                         progress bar, fields, animated numbers)
  modules/
    Overview.jsx         dashboard summarizing all four modules
    RecipeBox.jsx         Recipe Box + Meal Planner (tabbed within one module)
    WorkoutLogger.jsx     session logging, history, progress chart, rest timer
    BudgetTracker.jsx     transactions, category budgets, subscriptions, charts
    ReadingTracker.jsx     kanban-style reading board, progress logging, yearly stats
    Settings.jsx           accent picker, currency, JSON export/import, reset
```

## Notes

- All four modules are seeded with realistic sample data on first run.
- Persistence is centralized in `useStore.js`'s Zustand `persist` middleware — no scattered `localStorage` calls in components.
- Settings -> Export/Import lets you back up or move your data as a single JSON file.
- Settings -> Reset All Data restores the seeded sample state (double-confirmation required).
