import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, X } from 'lucide-react'
import { useStore } from '../store/useStore'

export default function ToastStack() {
  const toasts = useStore((s) => s.toasts)
  const dismissToast = useStore((s) => s.dismissToast)

  return (
    <div className="fixed bottom-4 right-4 z-[70] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, transition: { duration: 0.2 } }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="flex items-center gap-2.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface-raised)] px-4 py-3 shadow-lg shadow-black/30"
          >
            <CheckCircle2 size={18} className="text-[var(--color-emerald)] shrink-0" />
            <span className="text-sm text-[var(--color-ink)] flex-1">{t.message}</span>
            <button onClick={() => dismissToast(t.id)} className="text-[var(--color-ink-faint)] hover:text-[var(--color-ink)] transition">
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
