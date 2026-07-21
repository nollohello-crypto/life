import { getIcon } from '../lib/icons'
import { ACCENTS } from '../lib/accent'

const COLOR_KEYS = ['amber', 'ember', 'emerald', 'violet', 'sky', 'rose']

export default function IconPicker({ icons, icon, color, onChange }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {icons.map((name) => {
          const Icon = getIcon(name)
          const active = icon === name
          return (
            <button
              type="button"
              key={name}
              onClick={() => onChange({ icon: name, color })}
              className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                active ? `${ACCENTS[color]?.border || ''} bg-[var(--color-surface-hover)]` : 'border-[var(--color-border)] hover:bg-[var(--color-surface-hover)]'
              }`}
            >
              <Icon size={18} className={active ? ACCENTS[color]?.text : 'text-[var(--color-ink-dim)]'} />
            </button>
          )
        })}
      </div>
      <div className="flex gap-2">
        {COLOR_KEYS.map((c) => (
          <button
            type="button"
            key={c}
            onClick={() => onChange({ icon, color: c })}
            className={`h-7 w-7 rounded-full ${ACCENTS[c].bg} transition ring-offset-2 ring-offset-[var(--color-surface)] ${color === c ? 'ring-2 ' + ACCENTS[c].ring : ''}`}
          />
        ))}
      </div>
    </div>
  )
}
