// Literal class maps so Tailwind's scanner can find every class at build time.
export const ACCENTS = {
  amber: {
    text: 'text-[var(--color-amber)]',
    bg: 'bg-[var(--color-amber)]',
    bgDim: 'bg-[var(--color-amber-dim)]',
    border: 'border-[var(--color-amber)]',
    ring: 'ring-[var(--color-amber)]',
    fill: '#E8A33D',
  },
  ember: {
    text: 'text-[var(--color-ember)]',
    bg: 'bg-[var(--color-ember)]',
    bgDim: 'bg-[var(--color-ember-dim)]',
    border: 'border-[var(--color-ember)]',
    ring: 'ring-[var(--color-ember)]',
    fill: '#FF6F52',
  },
  emerald: {
    text: 'text-[var(--color-emerald)]',
    bg: 'bg-[var(--color-emerald)]',
    bgDim: 'bg-[var(--color-emerald-dim)]',
    border: 'border-[var(--color-emerald)]',
    ring: 'ring-[var(--color-emerald)]',
    fill: '#34D399',
  },
  violet: {
    text: 'text-[var(--color-violet)]',
    bg: 'bg-[var(--color-violet)]',
    bgDim: 'bg-[var(--color-violet-dim)]',
    border: 'border-[var(--color-violet)]',
    ring: 'ring-[var(--color-violet)]',
    fill: '#A78BFA',
  },
  sky: {
    text: 'text-[var(--color-sky)]',
    bg: 'bg-[var(--color-sky)]',
    bgDim: 'bg-[var(--color-sky-dim)]',
    border: 'border-[var(--color-sky)]',
    ring: 'ring-[var(--color-sky)]',
    fill: '#38BDF8',
  },
  rose: {
    text: 'text-[var(--color-rose)]',
    bg: 'bg-[var(--color-rose)]',
    bgDim: 'bg-[var(--color-rose-dim)]',
    border: 'border-[var(--color-rose)]',
    ring: 'ring-[var(--color-rose)]',
    fill: '#FB7185',
  },
}

export function accent(name) {
  return ACCENTS[name] || ACCENTS.violet
}

export const MODULE_ACCENT = {
  overview: 'sky',
  recipes: 'amber',
  workouts: 'ember',
  budget: 'emerald',
  reading: 'violet',
}
