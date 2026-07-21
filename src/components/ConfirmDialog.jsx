import { useState } from 'react'
import { motion } from 'framer-motion'
import { Trash2, Check, X } from 'lucide-react'

// Inline "are you sure" button: click once to arm, click confirm to commit.
export default function ConfirmButton({ onConfirm, label = 'Delete', size = 14, className = '' }) {
  const [armed, setArmed] = useState(false)

  if (armed) {
    return (
      <motion.div initial={{ width: 0, opacity: 0 }} animate={{ width: 'auto', opacity: 1 }} className="flex items-center gap-1 overflow-hidden">
        <button
          onClick={(e) => { e.stopPropagation(); onConfirm(); setArmed(false) }}
          className="flex items-center gap-1 rounded-lg bg-[var(--color-rose-dim)] px-2 py-1 text-xs font-medium text-[var(--color-rose)] hover:brightness-125 transition"
        >
          <Check size={12} /> Confirm
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); setArmed(false) }}
          className="rounded-lg p-1 text-[var(--color-ink-faint)] hover:text-[var(--color-ink)] transition"
        >
          <X size={12} />
        </button>
      </motion.div>
    )
  }

  return (
    <button
      onClick={(e) => { e.stopPropagation(); setArmed(true) }}
      className={`rounded-lg p-1.5 text-[var(--color-ink-faint)] hover:bg-[var(--color-rose-dim)] hover:text-[var(--color-rose)] transition ${className}`}
      aria-label={label}
    >
      <Trash2 size={size} />
    </button>
  )
}
