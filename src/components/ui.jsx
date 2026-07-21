import { motion, useSpring, useTransform } from 'framer-motion'
import { Check, ChevronDown, Minus, Plus, Star } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export function Checkbox({ checked, onChange, accentClass = 'bg-[var(--color-amber)] border-[var(--color-amber)]', className = '' }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onChange}
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${checked ? accentClass : 'border-[var(--color-border-strong)] bg-[var(--color-surface-raised)] hover:border-[var(--color-ink-dim)]'} ${className}`}
    >
      <motion.span
        initial={false}
        animate={{ scale: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className="flex items-center justify-center text-[var(--color-base)]"
      >
        <Check size={13} strokeWidth={3} />
      </motion.span>
    </button>
  )
}

export function StarRating({ value = 0, onChange, size = 18, readOnly = false }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <button
          key={i}
          type="button"
          disabled={readOnly}
          onClick={(e) => { e.stopPropagation(); onChange?.(i + 1 === value ? 0 : i + 1) }}
          className={readOnly ? 'cursor-default' : 'transition hover:scale-110'}
        >
          <Star size={size} className={i < value ? 'fill-[var(--color-amber)] text-[var(--color-amber)]' : 'text-[var(--color-ink-faint)]'} />
        </button>
      ))}
    </div>
  )
}

export function Header({ eyebrow, title, icon: Icon, accentClass, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        {eyebrow && <p className={`text-xs font-medium uppercase tracking-wider ${accentClass}`}>{eyebrow}</p>}
        <h1 className="mt-1 flex items-center gap-2.5 font-[family-name:var(--font-display)] text-2xl font-semibold">
          {Icon && <Icon size={22} className={accentClass} />}
          {title}
        </h1>
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  )
}

export function ProgressBar({ value, max, tone = 'emerald', className = '', height = 'h-2' }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  const toneClass = {
    emerald: 'bg-[var(--color-emerald)]',
    amber: 'bg-[var(--color-amber)]',
    rose: 'bg-[var(--color-rose)]',
    sky: 'bg-[var(--color-sky)]',
    violet: 'bg-[var(--color-violet)]',
    ember: 'bg-[var(--color-ember)]',
  }[tone]
  return (
    <div className={`w-full overflow-hidden rounded-full bg-[var(--color-surface-hover)] ${height} ${className}`}>
      <motion.div
        className={`h-full rounded-full ${toneClass}`}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ type: 'spring', stiffness: 90, damping: 20 }}
      />
    </div>
  )
}

export function Chip({ active, onClick, children, accentClass }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
        active
          ? `border-transparent bg-[var(--color-surface-hover)] ${accentClass}`
          : 'border-[var(--color-border)] text-[var(--color-ink-dim)] hover:bg-[var(--color-surface-hover)]'
      }`}
    >
      {children}
    </button>
  )
}

export function AnimatedNumber({ value, format = (v) => Math.round(v).toLocaleString(), className = '' }) {
  const spring = useSpring(0, { stiffness: 90, damping: 22 })
  const display = useTransform(spring, (v) => format(v))
  const ref = useRef(null)

  useEffect(() => { spring.set(value) }, [value, spring])
  useEffect(() => {
    const unsub = display.on('change', (v) => { if (ref.current) ref.current.textContent = v })
    return unsub
  }, [display])

  return <span ref={ref} className={`tabular font-[family-name:var(--font-mono)] ${className}`}>{format(value)}</span>
}

export function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-[var(--color-ink-dim)]">{label}</span>
      {children}
    </label>
  )
}

export const inputCls =
  'w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] px-3 py-2 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-faint)] focus:border-[var(--color-border-strong)] transition'

export function AppSelect({ value, onChange, options, className = '', placeholder = 'Choose', icon: Icon }) {
  const [open, setOpen] = useState(false)
  const selected = options.find((option) => option.value === value)
  const SelectedIcon = selected?.icon || Icon

  return (
    <div className={`relative ${className}`} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`${inputCls} flex min-h-10 items-center justify-between gap-2 text-left`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {SelectedIcon && <SelectedIcon size={15} className={selected?.accentClass || 'text-[var(--color-ink-dim)]'} />}
          {selected?.dotClass && <span className={`h-2.5 w-2.5 rounded-full ${selected.dotClass}`} />}
          <span className={selected ? 'truncate text-[var(--color-ink)]' : 'truncate text-[var(--color-ink-faint)]'}>{selected?.label || placeholder}</span>
        </span>
        <ChevronDown size={16} className={`shrink-0 text-[var(--color-ink-dim)] transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-[95] max-h-64 overflow-y-auto rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-1 shadow-2xl shadow-black/45"
        >
          {options.map((option) => {
            const OptionIcon = option.icon
            const active = option.value === value
            return (
              <button
                key={option.value}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => { onChange(option.value); setOpen(false) }}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition ${active ? 'bg-[var(--color-surface-hover)] text-[var(--color-ink)]' : 'text-[var(--color-ink-dim)] hover:bg-[var(--color-surface-raised)] hover:text-[var(--color-ink)]'}`}
              >
                {OptionIcon && <OptionIcon size={15} className={option.accentClass || 'text-[var(--color-ink-dim)]'} />}
                {option.dotClass && <span className={`h-2.5 w-2.5 rounded-full ${option.dotClass}`} />}
                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                {active && <Check size={14} className="text-[var(--color-sky)]" />}
              </button>
            )
          })}
        </motion.div>
      )}
    </div>
  )
}

export function NumberStepper({ value, onChange, min = 0, step = 1, placeholder = '', className = '' }) {
  const numeric = Number(value || 0)
  const set = (next) => onChange(String(Math.max(min, Math.round(next * 100) / 100)))

  return (
    <div className={`flex overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] ${className}`}>
      <input
        type="number"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-faint)] focus:outline-none"
      />
      <div className="flex border-l border-[var(--color-border)]">
        <button type="button" onClick={() => set(numeric - step)} className="flex w-8 items-center justify-center text-[var(--color-ink-dim)] transition hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-ink)]" aria-label="Decrease">
          <Minus size={13} />
        </button>
        <button type="button" onClick={() => set(numeric + step)} className="flex w-8 items-center justify-center text-[var(--color-ink-dim)] transition hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-ink)]" aria-label="Increase">
          <Plus size={13} />
        </button>
      </div>
    </div>
  )
}

export function PrimaryButton({ children, className = '', ...props }) {
  return (
    <button
      {...props}
      className={`rounded-lg bg-[var(--color-ink)] px-4 py-2 text-sm font-medium text-[var(--color-base)] hover:brightness-90 active:scale-[0.97] transition ${className}`}
    >
      {children}
    </button>
  )
}

export function GhostButton({ children, className = '', ...props }) {
  return (
    <button
      {...props}
      className={`rounded-lg border border-[var(--color-border-strong)] bg-transparent px-4 py-2 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-hover)] active:scale-[0.97] transition ${className}`}
    >
      {children}
    </button>
  )
}

export function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}
