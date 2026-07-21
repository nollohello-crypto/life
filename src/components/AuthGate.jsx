import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Eye, EyeOff, KeyRound, Layers, Mail, Sparkles, UserRound } from 'lucide-react'
import { useStore } from '../store/useStore'
import { inputCls, PrimaryButton } from './ui'

export default function AuthGate() {
  const signIn = useStore((s) => s.signIn)
  const signUp = useStore((s) => s.signUp)
  const [mode, setMode] = useState('signin')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name: '', email: '', password: '' })

  function submit(e) {
    e.preventDefault()
    const ok = mode === 'signin' ? signIn(form) : signUp(form)
    if (!ok) setError(mode === 'signin' ? 'Check your email and password.' : 'Use a new email and a password.')
  }

  return (
    <div className="relative flex min-h-screen overflow-hidden bg-[var(--color-base)] px-4 py-6 text-[var(--color-ink)] sm:px-8">
      <motion.div
        className="absolute left-[8%] top-[8%] h-40 w-40 rounded-full bg-[var(--color-sky)]/10 blur-3xl"
        animate={{ x: [0, 28, -12, 0], y: [0, -18, 18, 0], scale: [1, 1.15, 0.95, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-[10%] right-[8%] h-48 w-48 rounded-full bg-[var(--color-amber)]/10 blur-3xl"
        animate={{ x: [0, -24, 18, 0], y: [0, 22, -12, 0], scale: [1, 0.9, 1.12, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="hidden lg:block">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="max-w-xl">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-violet)]">
              <Layers size={24} />
            </div>
            <p className="text-sm font-medium uppercase tracking-wider text-[var(--color-sky)]">Life Deck</p>
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-5xl font-semibold leading-tight">
              Your recipes, books, money, workouts, and tiny wins in one living space.
            </h1>
            <div className="mt-8 grid grid-cols-2 gap-3">
              {['Animated modules', 'Image readers', 'Recipe sections', 'Buying lists'].map((label, i) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.06 }}
                  className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]/80 p-4"
                >
                  <Sparkles size={16} className="mb-3 text-[var(--color-amber)]" />
                  <p className="text-sm text-[var(--color-ink-dim)]">{label}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        <motion.form
          onSubmit={submit}
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 180, damping: 22 }}
          className="mx-auto w-full max-w-md rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-surface)]/95 p-5 shadow-2xl shadow-black/35 backdrop-blur sm:p-6"
        >
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--color-violet)]">{mode === 'signin' ? 'Welcome back' : 'Create account'}</p>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold">{mode === 'signin' ? 'Sign in' : 'Sign up'}</h2>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-violet-dim)] text-[var(--color-violet)]">
              <KeyRound size={20} />
            </div>
          </div>

          <div className="mb-5 grid grid-cols-2 rounded-xl border border-[var(--color-border)] p-1">
            {[
              ['signin', 'Sign in'],
              ['signup', 'Sign up'],
            ].map(([id, label]) => (
              <button key={id} type="button" onClick={() => { setMode(id); setError('') }} className="relative rounded-lg px-3 py-2 text-sm font-medium">
                {mode === id && <motion.span layoutId="auth-mode" className="absolute inset-0 rounded-lg bg-[var(--color-surface-raised)]" />}
                <span className={`relative ${mode === id ? 'text-[var(--color-violet)]' : 'text-[var(--color-ink-dim)]'}`}>{label}</span>
              </button>
            ))}
          </div>

          {mode === 'signup' && (
            <AuthField icon={UserRound}>
              <input className={`${inputCls} pl-9`} placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </AuthField>
          )}
          <AuthField icon={Mail}>
            <input className={`${inputCls} pl-9`} type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </AuthField>
          <AuthField icon={KeyRound}>
            <input className={`${inputCls} pl-9 pr-10`} type={showPassword ? 'text' : 'password'} placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-ink-faint)] hover:text-[var(--color-ink)]">
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </AuthField>

          {error && <p className="mb-3 rounded-lg border border-[var(--color-rose)]/40 bg-[var(--color-rose-dim)]/35 px-3 py-2 text-sm text-[var(--color-rose)]">{error}</p>}

          <PrimaryButton className="flex w-full items-center justify-center gap-2">
            {mode === 'signin' ? 'Enter Life Deck' : 'Start Life Deck'} <ArrowRight size={15} />
          </PrimaryButton>
        </motion.form>
      </div>
    </div>
  )
}

function AuthField({ icon: Icon, children }) {
  return (
    <label className="relative mb-3 block">
      <Icon size={15} className="absolute left-3 top-1/2 z-10 -translate-y-1/2 text-[var(--color-ink-faint)]" />
      {children}
    </label>
  )
}
