import { motion } from 'framer-motion'

export default function EmptyState({ icon: Icon, title, message, actionLabel, onAction, accentClass = 'text-[var(--color-ink-dim)]' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center text-center py-16 px-6 rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)]/40"
    >
      <div className={`mb-4 rounded-full p-4 bg-[var(--color-surface-raised)] ${accentClass}`}>
        <Icon size={28} strokeWidth={1.5} />
      </div>
      <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--color-ink)]">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-[var(--color-ink-dim)]">{message}</p>
      {actionLabel && (
        <button
          onClick={onAction}
          className="mt-5 rounded-lg bg-[var(--color-surface-raised)] border border-[var(--color-border-strong)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-hover)] active:scale-[0.97] transition"
        >
          {actionLabel}
        </button>
      )}
    </motion.div>
  )
}
