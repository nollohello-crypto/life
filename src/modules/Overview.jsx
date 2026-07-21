import { motion } from 'framer-motion'
import { ChefHat, Dumbbell, Wallet, BookOpen, ShoppingCart, Flame, ArrowUpRight } from 'lucide-react'
import { useStore, getWeekKey } from '../store/useStore'
import { getIcon } from '../lib/icons'
import { ACCENTS } from '../lib/accent'
import { ProgressBar, greeting } from '../components/ui'

export default function Overview({ onNavigate }) {
  const recipes = useStore((s) => s.recipes)
  const mealPlan = useStore((s) => s.mealPlan)
  const sessions = useStore((s) => s.sessions)
  const categories = useStore((s) => s.categories)
  const transactions = useStore((s) => s.transactions)
  const subscriptions = useStore((s) => s.subscriptions)
  const books = useStore((s) => s.books)
  const generateShoppingList = useStore((s) => s.generateShoppingList)

  const weekKey = getWeekKey()
  const week = mealPlan[weekKey] || {}
  const assignedCount = Object.values(week).reduce((sum, day) => sum + Object.values(day).filter(Boolean).length, 0)

  const lastSession = [...sessions].sort((a, b) => (a.date < b.date ? 1 : -1))[0]
  const streak = computeStreak(sessions)

  const monthKey = new Date().toISOString().slice(0, 7)
  const monthTx = transactions.filter((t) => t.date.startsWith(monthKey) && t.type === 'expense')
  const totalSpent = monthTx.reduce((s, t) => s + t.amount, 0)
  const totalBudget = categories.reduce((s, c) => s + (c.monthlyBudget || 0), 0)
  const upcomingRenewals = subscriptions.filter((s) => {
    const d = Math.ceil((new Date(s.nextRenewal) - new Date()) / 86400000)
    return d >= 0 && d <= 7
  })

  const currentlyReading = books.filter((b) => b.status === 'reading')
  const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7)
  const pagesThisWeek = books.reduce((sum, b) => sum + (b.sessions || []).filter((s) => new Date(s.date) >= weekAgo).reduce((a, s) => a + s.pagesRead, 0), 0)

  return (
    <div>
      <div className="mb-8">
        <p className="text-sm text-[var(--color-ink-dim)]">{greeting()}</p>
        <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-semibold">Your Life Deck</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <DeckCard
          index={0} accentKey="amber" icon={ChefHat} label="Recipes & Meal Plan"
          onClick={() => onNavigate('recipes')}
        >
          <p className="mb-3 text-sm text-[var(--color-ink-dim)]">{recipes.length ? `${assignedCount} of 21 meal slots planned this week` : 'No recipes yet'}</p>
          <div className="flex items-center justify-between">
            <div className="flex -space-x-2">
              {recipes.slice(0, 4).map((r) => {
                const Icon = getIcon(r.icon)
                const a = ACCENTS[r.color] || ACCENTS.amber
                return <div key={r.id} className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-[var(--color-surface)] ${a.bgDim}`}><Icon size={14} className={a.text} /></div>
              })}
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); generateShoppingList(weekKey); onNavigate('recipes') }}
              disabled={recipes.length === 0}
              className="flex items-center gap-1.5 rounded-lg bg-[var(--color-surface-hover)] px-2.5 py-1.5 text-xs font-medium transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ShoppingCart size={13} /> Shopping List
            </button>
          </div>
        </DeckCard>

        <DeckCard
          index={1} accentKey="ember" icon={Dumbbell} label="Workouts"
          onClick={() => onNavigate('workouts')}
        >
          <p className="mb-3 text-sm text-[var(--color-ink-dim)]">Last session: {lastSession ? lastSession.date : 'none yet'}</p>
          <div className="flex items-center gap-2">
            <Flame size={16} className="text-[var(--color-ember)]" />
            <span className="text-sm font-medium">{streak} day streak</span>
          </div>
        </DeckCard>

        <DeckCard
          index={2} accentKey="emerald" icon={Wallet} label="Budget"
          onClick={() => onNavigate('budget')}
        >
          <p className="mb-2 text-sm text-[var(--color-ink-dim)]">{totalBudget ? `$${totalSpent.toFixed(0)} of $${totalBudget.toFixed(0)} spent this month` : 'No budget data yet'}</p>
          <ProgressBar value={totalSpent} max={totalBudget} tone={totalSpent > totalBudget ? 'rose' : 'emerald'} height="h-2" className="mb-2" />
          {upcomingRenewals.length > 0 && <p className="text-xs text-[var(--color-amber)]">{upcomingRenewals.length} renewal{upcomingRenewals.length !== 1 ? 's' : ''} due within 7 days</p>}
        </DeckCard>

        <DeckCard
          index={3} accentKey="violet" icon={BookOpen} label="Reading"
          onClick={() => onNavigate('reading')}
        >
          {currentlyReading.length === 0 ? (
            <p className="text-sm text-[var(--color-ink-dim)]">No books in progress</p>
          ) : (
            <div className="mb-3 space-y-3">
              {currentlyReading.slice(0, 2).map((b) => (
                <div key={b.id} className="space-y-1.5">
                  <p className="truncate text-sm font-medium">{b.title}</p>
                  <ProgressBar value={b.currentPage} max={b.totalPages} tone="violet" height="h-1.5" />
                </div>
              ))}
            </div>
          )}
          <p className="text-xs text-[var(--color-ink-dim)]">{pagesThisWeek} pages read this week</p>
        </DeckCard>
      </div>
    </div>
  )
}

function DeckCard({ index, accentKey, icon: Icon, label, children, onClick }) {
  const a = ACCENTS[accentKey]
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, rotate: index % 2 === 0 ? -1.2 : 1.2 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      whileHover={{ y: -3, rotate: index % 2 === 0 ? -0.6 : 0.6 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22, delay: index * 0.05 }}
      onClick={onClick}
      className="cursor-pointer rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 hover:border-[var(--color-border-strong)] transition-colors"
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-medium">
          <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${a.bgDim}`}><Icon size={16} className={a.text} /></span>
          {label}
        </span>
        <ArrowUpRight size={15} className="text-[var(--color-ink-faint)]" />
      </div>
      {children}
    </motion.div>
  )
}

function computeStreak(sessions) {
  const set = new Set(sessions.map((s) => s.date))
  let count = 0
  for (let i = 0; i < 60; i++) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const iso = d.toISOString().slice(0, 10)
    if (set.has(iso)) count++
    else if (i > 0) break
  }
  return count
}
