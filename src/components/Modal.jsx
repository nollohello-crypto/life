import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect } from 'react'

export default function Modal({ open, onClose, title, children, width = 'max-w-lg', icon: Icon }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center p-2 sm:items-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 340, damping: 30 }}
            className={`relative w-full ${width} max-h-[92vh] overflow-y-auto rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-ink)] shadow-2xl shadow-black/50 sm:max-h-[88vh]`}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-[var(--color-ink)] sm:px-5 sm:py-4">
              <h2 className="flex min-w-0 items-center gap-2 font-[family-name:var(--font-display)] text-base font-semibold text-[#EDE9F5]" style={{ color: '#EDE9F5' }}>
                {Icon && <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-surface-raised)] text-[var(--color-violet)]"><Icon size={17} /></span>}
                <span className="truncate">{title}</span>
              </h2>
              <button onClick={onClose} className="ml-3 rounded-lg p-1.5 text-[var(--color-ink-dim)] transition hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-ink)]" aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div className="p-4 sm:p-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
