import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, Check, Download, LogOut, Settings as SettingsIcon, Shield, Upload, UserRound, Wallet } from 'lucide-react'
import { useStore } from '../store/useStore'
import { ACCENTS } from '../lib/accent'
import { Header, Field, inputCls, PrimaryButton, GhostButton, AppSelect } from '../components/ui'

const ACCENT_KEYS = ['violet', 'sky', 'amber', 'emerald', 'ember', 'rose']

export default function SettingsScreen() {
  const settings = useStore((s) => s.settings)
  const authUser = useStore((s) => s.authUser)
  const updateSettings = useStore((s) => s.updateSettings)
  const updateProfile = useStore((s) => s.updateProfile)
  const signOut = useStore((s) => s.signOut)
  const exportData = useStore((s) => s.exportData)
  const importData = useStore((s) => s.importData)
  const resetAll = useStore((s) => s.resetAll)
  const pushToast = useStore((s) => s.pushToast)
  const fileRef = useRef(null)
  const [tab, setTab] = useState('profile')
  const [resetArmed, setResetArmed] = useState(false)
  const [profile, setProfile] = useState({ name: '', email: '' })

  useEffect(() => {
    setProfile({ name: authUser?.name || '', email: authUser?.email || '' })
  }, [authUser])

  function saveProfile() {
    updateProfile({ name: profile.name.trim() || 'Life Deck User', email: profile.email.trim().toLowerCase() })
    pushToast('Profile updated')
  }

  function handleExport() {
    const json = exportData()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'life-deck-data.json'
    a.click()
    URL.revokeObjectURL(url)
    pushToast('Data exported')
  }

  function handleImport(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const ok = importData(reader.result)
      if (!ok) pushToast('Import failed - invalid file')
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const tabs = [
    { id: 'profile', label: 'Profile', icon: UserRound },
    { id: 'preferences', label: 'Preferences', icon: SettingsIcon },
    { id: 'data', label: 'Data', icon: Shield },
  ]

  return (
    <div className="max-w-4xl">
      <Header eyebrow="Preferences" title="Settings" icon={SettingsIcon} accentClass={ACCENTS[settings.accent]?.text} />
      <div className="mb-5 flex w-fit rounded-xl border border-[var(--color-border)] p-1">
        {tabs.map((item) => {
          const Icon = item.icon
          return (
            <button key={item.id} onClick={() => setTab(item.id)} className="relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium">
              {tab === item.id && <motion.span layoutId="settings-tab" className="absolute inset-0 rounded-lg bg-[var(--color-surface-raised)]" />}
              <span className={`relative flex items-center gap-2 ${tab === item.id ? ACCENTS[settings.accent]?.text : 'text-[var(--color-ink-dim)]'}`}><Icon size={15} /> {item.label}</span>
            </button>
          )
        })}
      </div>

      {tab === 'profile' && (
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <h3 className="mb-4 flex items-center gap-2 font-[family-name:var(--font-display)] text-lg font-semibold"><UserRound size={18} className={ACCENTS[settings.accent]?.text} /> Profile</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name"><input className={inputCls} value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></Field>
            <Field label="Email"><input className={inputCls} value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} /></Field>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <PrimaryButton onClick={saveProfile} className="flex items-center gap-1.5"><Check size={15} /> Save Profile</PrimaryButton>
            <GhostButton onClick={signOut} className="flex items-center gap-1.5"><LogOut size={15} /> Sign Out</GhostButton>
          </div>
        </section>
      )}

      {tab === 'preferences' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
            <h3 className="mb-3 text-sm font-medium">Accent Color</h3>
            <div className="flex flex-wrap gap-2.5">
              {ACCENT_KEYS.map((k) => (
                <button key={k} onClick={() => updateSettings({ accent: k })} className={`flex h-10 w-10 items-center justify-center rounded-full ${ACCENTS[k].bg} ring-offset-2 ring-offset-[var(--color-surface)] transition ${settings.accent === k ? `ring-2 ${ACCENTS[k].ring}` : ''}`}>
                  {settings.accent === k && <Check size={16} className="text-black/60" />}
                </button>
              ))}
            </div>
          </section>
          <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-medium"><Wallet size={16} className={ACCENTS[settings.accent]?.text} /> Currency</h3>
            <Field label="Symbol">
              <AppSelect value={settings.currency} onChange={(currency) => updateSettings({ currency })} options={[
                { value: '$', label: 'USD $' },
                { value: '€', label: 'EUR euro' },
                { value: '£', label: 'GBP pound' },
                { value: 'SAR ', label: 'SAR riyal' },
                { value: 'د.إ ', label: 'AED dirham' },
              ]} />
            </Field>
          </section>
        </div>
      )}

      {tab === 'data' && (
        <div className="space-y-4">
          <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-medium"><Shield size={16} className={ACCENTS[settings.accent]?.text} /> Backup</h3>
            <div className="flex flex-wrap gap-2">
              <GhostButton onClick={handleExport} className="flex items-center gap-1.5"><Download size={14} /> Export JSON</GhostButton>
              <GhostButton onClick={() => fileRef.current?.click()} className="flex items-center gap-1.5"><Upload size={14} /> Import JSON</GhostButton>
              <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleImport} />
            </div>
          </section>
          <section className="rounded-2xl border border-[var(--color-rose-dim)] bg-[var(--color-rose-dim)]/20 p-4">
            <h3 className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-[var(--color-rose)]"><AlertTriangle size={15} /> Danger Zone</h3>
            <p className="mb-3 text-xs text-[var(--color-ink-dim)]">Reset all app data back to the sample starting state. This cannot be undone.</p>
            {!resetArmed ? (
              <GhostButton onClick={() => setResetArmed(true)} className="!border-[var(--color-rose)] !text-[var(--color-rose)]">Reset All Data</GhostButton>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <PrimaryButton onClick={() => { resetAll(); setResetArmed(false); pushToast('All data reset') }} className="!bg-[var(--color-rose)] !text-black">Confirm Reset</PrimaryButton>
                <GhostButton onClick={() => setResetArmed(false)}>Cancel</GhostButton>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
