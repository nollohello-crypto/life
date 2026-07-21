import { motion } from 'framer-motion'
import { LayoutGrid, ChefHat, Dumbbell, Wallet, BookOpen, Settings, Layers, LogOut, UserRound } from 'lucide-react'
import { MODULE_ACCENT, ACCENTS } from '../lib/accent'
import { useStore } from '../store/useStore'

const ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'recipes', label: 'Recipes', icon: ChefHat },
  { id: 'workouts', label: 'Workouts', icon: Dumbbell },
  { id: 'budget', label: 'Budget', icon: Wallet },
  { id: 'reading', label: 'Reading', icon: BookOpen },
]

export default function Sidebar({ active, onChange }) {
  const authUser = useStore((s) => s.authUser)
  const signOut = useStore((s) => s.signOut)
  return (
    <>
      {/* Desktop rail */}
      <nav className="hidden md:flex md:flex-col md:items-center md:w-20 md:py-6 md:gap-2 border-r border-[var(--color-border)] bg-[var(--color-surface)] shrink-0">
        <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-surface-raised)] text-[var(--color-violet)]">
          <Layers size={20} strokeWidth={2} />
        </div>
        {ITEMS.map((item) => (
          <NavButton key={item.id} item={item} active={active === item.id} onClick={() => onChange(item.id)} />
        ))}
        <div className="mt-auto flex flex-col items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-surface-raised)] text-[var(--color-sky)]" title={authUser?.name || 'Profile'}>
            <UserRound size={17} />
          </div>
          <NavButton item={{ id: 'settings', label: 'Settings', icon: Settings }} active={active === 'settings'} onClick={() => onChange('settings')} />
          <button onClick={signOut} className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--color-ink-faint)] transition hover:bg-[var(--color-surface-raised)] hover:text-[var(--color-rose)]" title="Sign out">
            <LogOut size={18} />
          </button>
        </div>
      </nav>

      {/* Mobile top bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 flex items-center justify-around border-t border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur px-1 py-2">
        {[...ITEMS, { id: 'settings', label: 'Settings', icon: Settings }].map((item) => (
          <NavButton key={item.id} item={item} active={active === item.id} onClick={() => onChange(item.id)} compact />
        ))}
        <button onClick={signOut} className="relative flex w-12 flex-col items-center justify-center gap-1 rounded-xl py-1 text-[var(--color-ink-faint)]" title="Sign out">
          <LogOut size={18} />
          <span className="text-[9px] font-medium">Exit</span>
        </button>
      </nav>
    </>
  )
}

function NavButton({ item, active, onClick, compact }) {
  const Icon = item.icon
  const accentKey = MODULE_ACCENT[item.id] || 'violet'
  const accent = ACCENTS[accentKey]
  return (
    <button
      onClick={onClick}
      className={`relative flex flex-col items-center justify-center gap-1 rounded-xl transition ${compact ? 'w-14 py-1' : 'w-14 h-14'} `}
      aria-current={active}
      title={item.label}
    >
      {active && (
        <motion.div
          layoutId={compact ? 'mobile-pill' : 'desktop-pill'}
          className="absolute inset-0 rounded-xl bg-[var(--color-surface-raised)] border border-[var(--color-border-strong)]"
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
        />
      )}
      <Icon size={compact ? 18 : 20} strokeWidth={1.8} className={`relative z-10 transition-colors ${active ? accent.text : 'text-[var(--color-ink-faint)]'}`} />
      {compact && <span className={`relative z-10 text-[9px] font-medium ${active ? accent.text : 'text-[var(--color-ink-faint)]'}`}>{item.label}</span>}
    </button>
  )
}
