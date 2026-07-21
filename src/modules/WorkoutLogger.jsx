import { useMemo, useState, useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import {
  Dumbbell, Plus, ChevronDown, Trophy, Timer, Play, Pause, RotateCcw, X, Activity, HeartPulse, Pencil,
} from 'lucide-react'
import { useStore } from '../store/useStore'
import { ACCENTS } from '../lib/accent'
import { Header, Field, inputCls, PrimaryButton, GhostButton, AppSelect, NumberStepper } from '../components/ui'
import EmptyState from '../components/EmptyState'
import ConfirmButton from '../components/ConfirmDialog'
import Modal from '../components/Modal'

const accent = ACCENTS.ember
const QUICK_EXERCISES = [
  { name: 'Bench Press', kind: 'strength' },
  { name: 'Squat', kind: 'strength' },
  { name: 'Deadlift', kind: 'strength' },
  { name: 'Push Ups', kind: 'strength' },
  { name: 'Running', kind: 'cardio' },
  { name: 'Cycling', kind: 'cardio' },
]

export default function WorkoutLogger() {
  const [tab, setTab] = useState('log')
  return (
    <div>
      <Header eyebrow="Training" title="Workout Logger" icon={Dumbbell} accentClass={accent.text}>
        <div className="flex rounded-lg border border-[var(--color-border)] p-0.5">
          {[{ id: 'log', label: 'Log' }, { id: 'history', label: 'History' }, { id: 'progress', label: 'Progress' }].map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${tab === t.id ? `bg-[var(--color-surface-raised)] ${accent.text}` : 'text-[var(--color-ink-dim)]'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </Header>
      <ConsistencyStrip />
      {tab === 'log' && <LogView />}
      {tab === 'history' && <HistoryView />}
      {tab === 'progress' && <ProgressView />}
    </div>
  )
}

function ConsistencyStrip() {
  const sessions = useStore((s) => s.sessions)
  const days = useMemo(() => {
    const map = new Set(sessions.map((s) => s.date))
    const arr = []
    for (let i = 83; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const iso = d.toISOString().slice(0, 10)
      arr.push({ iso, active: map.has(iso) })
    }
    return arr
  }, [sessions])

  const streak = useMemo(() => {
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
  }, [sessions])

  return (
    <div className="mb-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-medium text-[var(--color-ink-dim)]">Last 12 weeks</span>
        <span className="text-xs text-[var(--color-ink-dim)]">Streak: <span className={`font-semibold ${accent.text}`}>{streak} day{streak !== 1 ? 's' : ''}</span></span>
      </div>
      <div className="grid grid-cols-12 gap-2 overflow-x-auto pb-1">
        {Array.from({ length: 12 }).map((_, week) => (
          <div key={week} className="grid grid-rows-7 gap-1">
            {days.slice(week * 7, week * 7 + 7).map((d) => (
              <div key={d.iso} title={d.iso} className={`h-3.5 w-3.5 rounded ${d.active ? accent.bg : 'bg-[var(--color-surface-hover)]'}`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// PART 2: reusable "Date + Session Name" fields.
// Used both when logging a brand-new workout (LogView) and when editing an
// existing one from History (WorkoutEditModal) — same function, two call sites.
// ---------------------------------------------------------------------------
function SessionMetaFields({ date, name, onDateChange, onNameChange }) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
      <div className="grid sm:grid-cols-2 gap-3">
        <Field label="Date"><input type="date" className={inputCls} value={date} onChange={(e) => onDateChange(e.target.value)} /></Field>
        <Field label="Session Name"><input className={inputCls} placeholder="Push Day, Leg Day, Run…" value={name} onChange={(e) => onNameChange(e.target.value)} /></Field>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// PART 1: reusable, editable exercise list.
// Owns add/remove exercise + add/remove set for a `exercises` array, and
// reports every change back up through `onChange`. Used both for a brand-new
// workout (LogView) and for editing an already-saved workout's exercises
// (WorkoutEditModal) — same function, two call sites, fully editable either way.
// ---------------------------------------------------------------------------
function ExerciseEditor({ exercises, onChange, library, onAddToLibrary }) {
  function addExercise(exName, kind) {
    if (!exName.trim()) return
    onAddToLibrary?.(exName.trim(), kind)
    onChange([...exercises, { id: rid(), exerciseId: null, name: exName.trim(), kind, sets: [] }])
  }

  function addSet(idx, set) {
    onChange(exercises.map((e, i) => (i === idx ? { ...e, sets: [...e.sets, { id: rid(), ...set }] } : e)))
  }

  function removeSet(idx, setId) {
    onChange(exercises.map((e, i) => (i === idx ? { ...e, sets: e.sets.filter((s) => s.id !== setId) } : e)))
  }

  function removeExercise(idx) {
    onChange(exercises.filter((_, i) => i !== idx))
  }

  return (
    <div className="space-y-5">
      <ExercisePicker library={library} onAdd={addExercise} />
      <div className="space-y-3">
        {exercises.map((ex, idx) => (
          <ExerciseRow key={ex.id} exercise={ex} onAddSet={(set) => addSet(idx, set)} onRemoveSet={(setId) => removeSet(idx, setId)} onRemove={() => removeExercise(idx)} />
        ))}
      </div>
    </div>
  )
}

function LogView() {
  const exerciseLibrary = useStore((s) => s.exerciseLibrary)
  const addExerciseToLibrary = useStore((s) => s.addExerciseToLibrary)
  const addSession = useStore((s) => s.addSession)
  const pushToast = useStore((s) => s.pushToast)

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [name, setName] = useState('')
  const [exercises, setExercises] = useState([])
  const [restOpen, setRestOpen] = useState(false)

  function saveSession() {
    if (exercises.length === 0) {
      pushToast('Add an exercise first')
      return
    }
    if (!exercises.some((e) => e.sets.length > 0)) {
      pushToast('Add at least one set')
      return
    }
    const resolved = exercises.map((e) => ({
      exerciseId: addExerciseToLibrary(e.name, e.kind),
      kind: e.kind,
      sets: e.sets,
    }))
    addSession({ date, name: name.trim() || 'Workout', exercises: resolved })
    pushToast('Workout logged')
    setName('')
    setExercises([])
  }

  return (
    <div className="space-y-5">
      <SessionMetaFields date={date} name={name} onDateChange={setDate} onNameChange={setName} />

      <ExerciseEditor exercises={exercises} onChange={setExercises} library={exerciseLibrary} onAddToLibrary={addExerciseToLibrary} />

      {exercises.length > 0 && (
        <PrimaryButton onClick={saveSession} className="w-full flex items-center justify-center gap-2">
          <Plus size={15} /> Save Workout
        </PrimaryButton>
      )}

      <RestTimer open={restOpen} onClose={() => setRestOpen(false)} />
    </div>
  )
}

function ExercisePicker({ library, onAdd }) {
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState('strength')
  const matches = query ? library.filter((e) => e.name.toLowerCase().includes(query.toLowerCase())) : []
  const quick = library.length ? library : QUICK_EXERCISES

  return (
    <div className="relative rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)]/40 p-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          className={inputCls}
          placeholder="Type an exercise name…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { onAdd(query, kind); setQuery('') } }}
        />
        <AppSelect className="sm:w-40" value={kind} onChange={setKind} options={[
          { value: 'strength', label: 'Strength', icon: Dumbbell, accentClass: accent.text },
          { value: 'cardio', label: 'Cardio', icon: HeartPulse, accentClass: 'text-[var(--color-sky)]' },
        ]} />
        <PrimaryButton onClick={() => { onAdd(query, kind); setQuery('') }} className="flex shrink-0 items-center justify-center gap-1.5"><Plus size={15} /> Add</PrimaryButton>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {quick.slice(0, 8).map((item) => {
          const Icon = item.kind === 'strength' ? Dumbbell : Activity
          return (
            <button key={`${item.name}-${item.kind}`} onClick={() => onAdd(item.name, item.kind)} className="flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-raised)] px-3 py-1.5 text-xs text-[var(--color-ink-dim)] transition hover:border-[var(--color-border-strong)] hover:text-[var(--color-ink)]">
              <Icon size={13} /> {item.name}
            </button>
          )
        })}
      </div>
      {matches.length > 0 && (
        <div className="absolute z-20 mt-1 w-[calc(100%-1.5rem)] max-w-md rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-1 shadow-lg">
          {matches.slice(0, 5).map((m) => (
            <button key={m.id} onClick={() => { onAdd(m.name, m.kind); setQuery('') }} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-[var(--color-surface-hover)]">
              {m.name} <span className="text-xs text-[var(--color-ink-faint)]">· {m.kind}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function ExerciseRow({ exercise, onAddSet, onRemoveSet, onRemove }) {
  const [weight, setWeight] = useState('')
  const [reps, setReps] = useState('')
  const [duration, setDuration] = useState('')
  const [distance, setDistance] = useState('')

  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-medium text-sm">{exercise.name}</span>
        <button onClick={onRemove} className="text-[var(--color-ink-faint)] hover:text-[var(--color-rose)]"><X size={14} /></button>
      </div>

      {exercise.sets.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {exercise.sets.map((s) => (
            <span key={s.id} className="group flex items-center gap-1 rounded-md bg-[var(--color-surface-raised)] px-2 py-1 text-xs tabular font-[family-name:var(--font-mono)]">
              {exercise.kind === 'strength' ? `${s.weight}kg × ${s.reps}` : `${(s.durationSec / 60).toFixed(1)}min / ${s.distanceKm}km`}
              <button onClick={() => onRemoveSet(s.id)} className="opacity-0 group-hover:opacity-100 text-[var(--color-ink-faint)] hover:text-[var(--color-rose)]"><X size={10} /></button>
            </span>
          ))}
        </div>
      )}

      {exercise.kind === 'strength' ? (
        <div className="flex flex-wrap gap-2">
          <NumberStepper placeholder="kg" className="min-w-28 flex-1" value={weight} onChange={setWeight} min={0} step={2.5} />
          <NumberStepper placeholder="reps" className="min-w-28 flex-1" value={reps} onChange={setReps} min={0} step={1} />
          <GhostButton
            onClick={() => { if (weight && reps) { onAddSet({ weight: Number(weight), reps: Number(reps) }); setWeight(''); setReps('') } }}
            className="flex flex-1 items-center justify-center gap-1 !py-1.5 sm:flex-none"
          >
            <Plus size={13} /> Add Set
          </GhostButton>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <NumberStepper placeholder="minutes" className="min-w-32 flex-1" value={duration} onChange={setDuration} min={0} step={5} />
          <NumberStepper placeholder="km" className="min-w-28 flex-1" value={distance} onChange={setDistance} min={0} step={0.5} />
          <GhostButton
            onClick={() => { if (duration && distance) { onAddSet({ durationSec: Number(duration) * 60, distanceKm: Number(distance) }); setDuration(''); setDistance('') } }}
            className="flex flex-1 items-center justify-center gap-1 !py-1.5 sm:flex-none"
          >
            <Plus size={13} /> Add Set
          </GhostButton>
        </div>
      )}
    </div>
  )
}

function RestTimer({ open, onClose }) {
  const [duration, setDuration] = useState(90)
  const [remaining, setRemaining] = useState(90)
  const [running, setRunning] = useState(false)
  const intervalRef = useRef(null)

  useEffect(() => {
    if (open) { setRemaining(duration); setRunning(true) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    if (running && remaining > 0) {
      intervalRef.current = setTimeout(() => setRemaining((r) => r - 1), 1000)
    } else if (remaining === 0) {
      setRunning(false)
    }
    return () => clearTimeout(intervalRef.current)
  }, [running, remaining])

  function setPreset(sec) { setDuration(sec); setRemaining(sec); setRunning(true) }

  if (!open) return null
  const pct = (remaining / duration) * 100
  const r = 54
  const circumference = 2 * Math.PI * r

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="fixed bottom-20 md:bottom-6 right-6 z-50 rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-surface-raised)] p-4 shadow-2xl shadow-black/40">
      <div className="mb-2 flex items-center justify-between gap-6">
        <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-ink-dim)]"><Timer size={13} /> Rest Timer</span>
        <button onClick={onClose} className="text-[var(--color-ink-faint)] hover:text-[var(--color-ink)]"><X size={14} /></button>
      </div>
      <div className="relative flex items-center justify-center">
        <svg width={128} height={128} className="-rotate-90">
          <circle cx={64} cy={64} r={r} fill="none" stroke="var(--color-border)" strokeWidth={8} />
          <motion.circle
            cx={64} cy={64} r={r} fill="none" stroke="var(--color-ember)" strokeWidth={8} strokeLinecap="round"
            strokeDasharray={circumference}
            animate={{ strokeDashoffset: circumference - (pct / 100) * circumference }}
            transition={{ duration: 0.4 }}
          />
        </svg>
        <span className="absolute font-[family-name:var(--font-mono)] text-xl font-semibold tabular">{remaining}s</span>
      </div>
      <div className="mt-3 flex justify-center gap-1.5">
        {[60, 90, 120].map((p) => (
          <button key={p} onClick={() => setPreset(p)} className={`rounded-md px-2 py-1 text-xs ${duration === p ? 'bg-[var(--color-ember-dim)] text-[var(--color-ember)]' : 'bg-[var(--color-surface-hover)] text-[var(--color-ink-dim)]'}`}>{p}s</button>
        ))}
      </div>
      <div className="mt-2 flex justify-center gap-2">
        <button onClick={() => setRunning((r) => !r)} className="rounded-lg border border-[var(--color-border)] p-2 hover:bg-[var(--color-surface-hover)]">
          {running ? <Pause size={14} /> : <Play size={14} />}
        </button>
        <button onClick={() => setRemaining(duration)} className="rounded-lg border border-[var(--color-border)] p-2 hover:bg-[var(--color-surface-hover)]"><RotateCcw size={14} /></button>
      </div>
    </motion.div>
  )
}

function HistoryView() {
  const sessions = useStore((s) => s.sessions)
  const updateSession = useStore((s) => s.updateSession)
  const deleteSession = useStore((s) => s.deleteSession)
  const exerciseLibrary = useStore((s) => s.exerciseLibrary)
  const [expanded, setExpanded] = useState(null)
  const [editing, setEditing] = useState(null)

  const sorted = [...sessions].sort((a, b) => (a.date < b.date ? 1 : -1))
  const nameOf = (id) => exerciseLibrary.find((e) => e.id === id)?.name || 'Exercise'

  if (sorted.length === 0) {
    return <EmptyState icon={Dumbbell} accentClass={accent.text} title="No workouts logged" message="Log your first session from the Log tab." />
  }

  return (
    <div className="space-y-2.5">
      {sorted.map((sess) => {
        const open = expanded === sess.id
        return (
          <div key={sess.id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
            <button onClick={() => setExpanded(open ? null : sess.id)} className="flex w-full items-center justify-between p-3.5 hover:bg-[var(--color-surface-raised)] transition">
              <div className="flex items-center gap-3 text-left">
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${accent.bgDim}`}><Dumbbell size={16} className={accent.text} /></div>
                <div>
                  <p className="font-medium text-sm">{sess.name}</p>
                  <p className="text-xs text-[var(--color-ink-dim)]">{sess.date} · {sess.exercises.length} exercise{sess.exercises.length !== 1 ? 's' : ''}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={(e) => { e.stopPropagation(); setEditing(sess) }} className="rounded-lg p-1.5 text-[var(--color-ink-faint)] transition hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-ink)]" title="Edit workout">
                  <Pencil size={14} />
                </button>
                <ConfirmButton onConfirm={() => deleteSession(sess.id)} />
                <ChevronDown size={16} className={`transition-transform text-[var(--color-ink-dim)] ${open ? 'rotate-180' : ''}`} />
              </div>
            </button>
            <AnimatePresence>
              {open && (
                <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                  <div className="space-y-2 border-t border-[var(--color-border)] p-3.5">
                    {sess.exercises.map((ex, i) => (
                      <div key={i}>
                        <p className="text-xs font-medium text-[var(--color-ink-dim)] mb-1">{nameOf(ex.exerciseId)}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {ex.sets.map((s, si) => (
                            <span key={si} className="rounded-md bg-[var(--color-surface-raised)] px-2 py-1 text-xs tabular font-[family-name:var(--font-mono)]">
                              {ex.kind === 'strength' ? `${s.weight}kg × ${s.reps}` : `${(s.durationSec / 60).toFixed(1)}min / ${s.distanceKm}km`}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
      <WorkoutEditModal session={editing} onClose={() => setEditing(null)} onSave={(id, patch) => { updateSession(id, patch); setEditing(null) }} />
    </div>
  )
}

function WorkoutEditModal({ session, onClose, onSave }) {
  const exerciseLibrary = useStore((s) => s.exerciseLibrary)
  const addExerciseToLibrary = useStore((s) => s.addExerciseToLibrary)
  const [form, setForm] = useState({ name: '', date: '', exercises: [] })

  useEffect(() => {
    if (session) {
      setForm({
        name: session.name || '',
        date: session.date || new Date().toISOString().slice(0, 10),
        // give each existing exercise a local row id + resolved name so ExerciseEditor can render it
        exercises: (session.exercises || []).map((e) => ({
          id: rid(),
          exerciseId: e.exerciseId,
          name: exerciseLibrary.find((lib) => lib.id === e.exerciseId)?.name || 'Exercise',
          kind: e.kind,
          sets: e.sets,
        })),
      })
    }
  }, [session, exerciseLibrary])

  function save() {
    const resolved = form.exercises.map((e) => ({
      exerciseId: e.exerciseId || addExerciseToLibrary(e.name, e.kind),
      kind: e.kind,
      sets: e.sets,
    }))
    onSave(session.id, { name: form.name, date: form.date, exercises: resolved })
  }

  return (
    <Modal open={!!session} onClose={onClose} title="Edit Workout" width="max-w-lg" icon={Dumbbell}>
      <div className="space-y-4">
        <SessionMetaFields
          date={form.date}
          name={form.name}
          onDateChange={(date) => setForm({ ...form, date })}
          onNameChange={(name) => setForm({ ...form, name })}
        />
        <ExerciseEditor
          exercises={form.exercises}
          onChange={(exercises) => setForm({ ...form, exercises })}
          library={exerciseLibrary}
          onAddToLibrary={addExerciseToLibrary}
        />
        <PrimaryButton onClick={save} className="w-full">Save Workout</PrimaryButton>
      </div>
    </Modal>
  )
}

function ProgressView() {
  const exerciseLibrary = useStore((s) => s.exerciseLibrary)
  const sessions = useStore((s) => s.sessions)
  const [exId, setExId] = useState(exerciseLibrary[0]?.id || '')

  useEffect(() => {
    if (!exId && exerciseLibrary[0]?.id) setExId(exerciseLibrary[0].id)
  }, [exId, exerciseLibrary])

  const exercise = exerciseLibrary.find((e) => e.id === exId)

  const data = useMemo(() => {
    if (!exercise) return []
    const points = []
    ;[...sessions].sort((a, b) => (a.date > b.date ? 1 : -1)).forEach((sess) => {
      const match = sess.exercises.find((e) => e.exerciseId === exId)
      if (!match || match.sets.length === 0) return
      const best = exercise.kind === 'strength'
        ? Math.max(...match.sets.map((s) => s.weight))
        : Math.max(...match.sets.map((s) => s.distanceKm / (s.durationSec / 3600)))
      points.push({ date: sess.date.slice(5), value: Math.round(best * 10) / 10 })
    })
    return points
  }, [exercise, sessions, exId])

  const pb = data.length ? Math.max(...data.map((d) => d.value)) : 0

  if (exerciseLibrary.length === 0) {
    return <EmptyState icon={Trophy} accentClass={accent.text} title="No exercises yet" message="Log a workout to start tracking progress." />
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <AppSelect className="w-full max-w-xs" value={exId} onChange={setExId} options={exerciseLibrary.map((e) => ({ value: e.id, label: e.name, icon: e.kind === 'strength' ? Dumbbell : Activity, accentClass: e.kind === 'strength' ? accent.text : 'text-[var(--color-sky)]' }))} />
        {pb > 0 && (
          <span className="flex items-center gap-1.5 rounded-full bg-[var(--color-amber-dim)] px-3 py-1 text-xs font-medium text-[var(--color-amber)]">
            <Trophy size={13} /> PB: {pb}{exercise?.kind === 'strength' ? 'kg' : 'km/h'}
          </span>
        )}
      </div>

      {data.length === 0 ? (
        <EmptyState icon={Trophy} accentClass={accent.text} title="Not enough data" message="Log this exercise a few times to see a trend line." />
      ) : (
        <div className="h-72 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" stroke="var(--color-ink-faint)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--color-ink-faint)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: 'var(--color-surface-raised)', border: '1px solid var(--color-border-strong)', borderRadius: 8, fontSize: 12 }} />
              <Line type="monotone" dataKey="value" stroke="var(--color-ember)" strokeWidth={2.5} dot={{ fill: 'var(--color-ember)', r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

function rid() { return Math.random().toString(36).slice(2, 9) }
