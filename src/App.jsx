import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Sidebar from './components/Sidebar'
import ToastStack from './components/Toast'
import Celebration from './components/Celebration'
import AuthGate from './components/AuthGate'
import Overview from './modules/Overview'
import RecipeBox from './modules/RecipeBox'
import WorkoutLogger from './modules/WorkoutLogger'
import BudgetTracker from './modules/BudgetTracker'
import ReadingTracker from './modules/ReadingTracker'
import SettingsScreen from './modules/Settings'
import { useStore } from './store/useStore'

const MODULES = {
  overview: Overview,
  recipes: RecipeBox,
  workouts: WorkoutLogger,
  budget: BudgetTracker,
  reading: ReadingTracker,
  settings: SettingsScreen,
}

export default function App() {
  const [active, setActive] = useState('overview')
  const authUser = useStore((s) => s.authUser)
  const Active = MODULES[active]

  if (!authUser) {
    return (
      <>
        <AuthGate />
        <ToastStack />
      </>
    )
  }

  return (
    <div className="flex h-screen w-full bg-[var(--color-base)] text-[var(--color-ink)]" onContextMenu={(e) => e.preventDefault()}>
      <Sidebar active={active} onChange={setActive} />
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8"
          >
            <Active onNavigate={setActive} />
          </motion.div>
        </AnimatePresence>
      </main>
      <ToastStack />
      <Celebration />
    </div>
  )
}
