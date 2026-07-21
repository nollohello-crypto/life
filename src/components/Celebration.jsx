import { AnimatePresence, motion } from 'framer-motion'
import { Star, Sparkle, PartyPopper } from 'lucide-react'
import { useStore } from '../store/useStore'

const shapes = [Star, Sparkle, PartyPopper]
const colors = ['var(--color-amber)', 'var(--color-violet)', 'var(--color-sky)', 'var(--color-emerald)', 'var(--color-ember)']

const pieces = Array.from({ length: 18 }).map((_, i) => ({
  id: i,
  Icon: shapes[i % shapes.length],
  color: colors[i % colors.length],
  x: (Math.random() - 0.5) * 500,
  y: -(Math.random() * 300 + 80),
  rotate: (Math.random() - 0.5) * 360,
  delay: Math.random() * 0.15,
  size: 14 + Math.random() * 14,
}))

export default function Celebration() {
  const active = useStore((s) => s.celebration)

  return (
    <AnimatePresence>
      {active && (
        <div className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center overflow-hidden">
          {pieces.map((p) => (
            <motion.div
              key={p.id}
              className="absolute"
              style={{ color: p.color }}
              initial={{ x: 0, y: 40, opacity: 1, rotate: 0, scale: 0.4 }}
              animate={{ x: p.x, y: p.y, opacity: 0, rotate: p.rotate, scale: 1 }}
              transition={{ duration: 1.4, delay: p.delay, ease: 'easeOut' }}
            >
              <p.Icon size={p.size} fill={p.color} strokeWidth={0} />
            </motion.div>
          ))}
        </div>
      )}
    </AnimatePresence>
  )
}
