import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { Wallet, Plus, TrendingUp, TrendingDown, Repeat, AlertCircle, CircleDollarSign, CalendarClock } from 'lucide-react'
import { useStore } from '../store/useStore'
import { ACCENTS } from '../lib/accent'
import { Header, ProgressBar, Field, inputCls, PrimaryButton, AnimatedNumber, AppSelect, NumberStepper } from '../components/ui'
import EmptyState from '../components/EmptyState'
import Modal from '../components/Modal'
import ConfirmButton from '../components/ConfirmDialog'

const accent = ACCENTS.emerald

export default function BudgetTracker() {
  const [tab, setTab] = useState('transactions')
  const settings = useStore((s) => s.settings)
  const categories = useStore((s) => s.categories)
  const transactions = useStore((s) => s.transactions)
  const subscriptions = useStore((s) => s.subscriptions)

  const monthKey = new Date().toISOString().slice(0, 7)
  const monthTx = transactions.filter((t) => t.date.startsWith(monthKey) && t.type === 'expense')
  const totalSpent = monthTx.reduce((sum, t) => sum + t.amount, 0)
  const totalBudget = categories.reduce((sum, c) => sum + (c.monthlyBudget || 0), 0)
  const monthlyRecurring = subscriptions.reduce((sum, s) => sum + (s.cycle === 'yearly' ? s.amount / 12 : s.amount), 0)
  const upcoming = subscriptions.filter((s) => daysUntil(s.nextRenewal) <= 7 && daysUntil(s.nextRenewal) >= 0)

  const spendByCategory = categories.map((c) => ({
    ...c,
    spent: monthTx.filter((t) => t.categoryId === c.id).reduce((sum, t) => sum + t.amount, 0),
  }))

  const pieData = spendByCategory.filter((c) => c.spent > 0).map((c) => ({ name: c.name, value: Math.round(c.spent * 100) / 100, color: ACCENTS[c.color]?.fill || '#888' }))

  const sixMonthData = useMemo(() => {
    const arr = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date()
      d.setMonth(d.getMonth() - i)
      const key = d.toISOString().slice(0, 7)
      const total = transactions.filter((t) => t.date.startsWith(key) && t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
      arr.push({ month: d.toLocaleString('default', { month: 'short' }), total: Math.round(total * 100) / 100 })
    }
    return arr
  }, [transactions])

  return (
    <div>
      <Header eyebrow="Finances" title="Budget & Subscriptions" icon={Wallet} accentClass={accent.text} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <StatTile label="Spent this month" value={totalSpent} currency={settings.currency} tone={totalSpent > totalBudget ? 'rose' : 'emerald'} />
        <StatTile label="Monthly budget" value={totalBudget} currency={settings.currency} tone="sky" />
        <StatTile label="Recurring / month" value={monthlyRecurring} currency={settings.currency} tone="violet" />
        <StatTile label="Renewals (7d)" value={upcoming.length} currency="" tone="amber" isCount />
      </div>

      <div className="mb-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-[var(--color-ink-dim)]">Overall monthly progress</span>
          <span className="tabular font-[family-name:var(--font-mono)]">{settings.currency}{totalSpent.toFixed(0)} / {settings.currency}{totalBudget.toFixed(0)}</span>
        </div>
        <ProgressBar value={totalSpent} max={totalBudget} tone={budgetTone(totalSpent, totalBudget)} height="h-2.5" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <h3 className="mb-2 text-sm font-medium text-[var(--color-ink-dim)]">Spending by category</h3>
          {pieData.length === 0 ? (
            <p className="text-sm text-[var(--color-ink-faint)] py-10 text-center">No expenses logged this month.</p>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={75} paddingAngle={3}>
                    {pieData.map((d, i) => <Cell key={i} fill={d.color} stroke="none" />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--color-surface-raised)', border: '1px solid var(--color-border-strong)', borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <h3 className="mb-2 text-sm font-medium text-[var(--color-ink-dim)]">Last 6 months</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sixMonthData}>
                <defs>
                  <linearGradient id="sixMonthFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-emerald)" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="var(--color-emerald)" stopOpacity={0.5} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" stroke="var(--color-ink-faint)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--color-ink-faint)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: 'var(--color-surface-raised)', border: '1px solid var(--color-border-strong)', borderRadius: 8, fontSize: 12 }} cursor={{ fill: 'var(--color-surface-hover)' }} />
                <Bar dataKey="total" fill="url(#sixMonthFill)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="mb-3 text-sm font-medium text-[var(--color-ink-dim)]">Category budgets</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          {spendByCategory.map((c) => (
            <div key={c.id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5">
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${ACCENTS[c.color]?.bg}`} />{c.name}</span>
                <span className="tabular font-[family-name:var(--font-mono)] text-xs text-[var(--color-ink-dim)]">{settings.currency}{c.spent.toFixed(0)} / {settings.currency}{c.monthlyBudget}</span>
              </div>
              <ProgressBar value={c.spent} max={c.monthlyBudget} tone={budgetTone(c.spent, c.monthlyBudget)} />
            </div>
          ))}
        </div>
      </div>

      <div className="flex rounded-lg border border-[var(--color-border)] p-0.5 w-fit mb-4">
        {[{ id: 'transactions', label: 'Transactions' }, { id: 'subscriptions', label: 'Subscriptions' }].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${tab === t.id ? `bg-[var(--color-surface-raised)] ${accent.text}` : 'text-[var(--color-ink-dim)]'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'transactions' ? <TransactionsView categories={categories} currency={settings.currency} /> : <SubscriptionsView categories={categories} currency={settings.currency} />}
    </div>
  )
}

function StatTile({ label, value, currency, tone, isCount }) {
  const a = ACCENTS[tone]
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5">
      <p className="text-xs text-[var(--color-ink-dim)] mb-1">{label}</p>
      <p className={`text-xl font-semibold ${a.text}`}>
        {!isCount && currency}<AnimatedNumber value={value} format={(v) => isCount ? Math.round(v) : v.toFixed(0)} />
      </p>
    </div>
  )
}

function budgetTone(spent, budget) {
  if (!budget) return 'sky'
  const pct = spent / budget
  if (pct >= 1) return 'rose'
  if (pct >= 0.75) return 'amber'
  return 'emerald'
}

function daysUntil(dateStr) {
  const diff = new Date(dateStr) - new Date()
  return Math.ceil(diff / 86400000)
}

function TransactionsView({ categories, currency }) {
  const transactions = useStore((s) => s.transactions)
  const addTransaction = useStore((s) => s.addTransaction)
  const deleteTransaction = useStore((s) => s.deleteTransaction)
  const pushToast = useStore((s) => s.pushToast)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyTx(categories))

  const grouped = useMemo(() => {
    const groups = {}
    ;[...transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).forEach((t) => {
      const key = t.date.slice(0, 7)
      groups[key] = groups[key] || []
      groups[key].push(t)
    })
    return groups
  }, [transactions])

  function save() {
    if (!form.amount) return
    addTransaction({ ...form, amount: Number(form.amount) })
    pushToast('Transaction added')
    setOpen(false)
    setForm(emptyTx(categories))
  }

  const catName = (id) => categories.find((c) => c.id === id)?.name || 'Uncategorized'
  const catColor = (id) => ACCENTS[categories.find((c) => c.id === id)?.color]?.bg || 'bg-[var(--color-ink-faint)]'

  return (
    <div>
      <div className="mb-3 flex justify-end">
        <PrimaryButton onClick={() => setOpen(true)} className="flex items-center gap-1.5"><Plus size={15} /> Add Transaction</PrimaryButton>
      </div>
      {transactions.length === 0 ? (
        <EmptyState icon={Wallet} accentClass={accent.text} title="No transactions" message="Add your first income or expense." actionLabel="Add transaction" onAction={() => setOpen(true)} />
      ) : (
        Object.entries(grouped).map(([month, txs]) => {
          const total = txs.reduce((s, t) => s + (t.type === 'expense' ? -t.amount : t.amount), 0)
          return (
            <div key={month} className="mb-4">
              <div className="mb-1.5 flex justify-between text-xs text-[var(--color-ink-dim)]">
                <span>{new Date(month + '-02').toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
                <span className="tabular font-[family-name:var(--font-mono)]">{total >= 0 ? '+' : ''}{currency}{total.toFixed(2)}</span>
              </div>
              <div className="space-y-1.5">
                {txs.map((t) => (
                  <div key={t.id} className="flex items-center gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5">
                    <span className={`h-2 w-2 rounded-full shrink-0 ${catColor(t.categoryId)}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{t.note || catName(t.categoryId)}</p>
                      <p className="text-xs text-[var(--color-ink-dim)]">{catName(t.categoryId)} · {t.date}</p>
                    </div>
                    <span className={`tabular font-[family-name:var(--font-mono)] text-sm font-medium flex items-center gap-1 ${t.type === 'income' ? 'text-[var(--color-emerald)]' : 'text-[var(--color-ink)]'}`}>
                      {t.type === 'income' ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                      {currency}{t.amount.toFixed(2)}
                    </span>
                    <ConfirmButton onConfirm={() => deleteTransaction(t.id)} />
                  </div>
                ))}
              </div>
            </div>
          )
        })
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add Transaction" width="max-w-sm" icon={Wallet}>
        <div className="space-y-3">
          <div className="grid grid-cols-2 rounded-xl border border-[var(--color-border)] p-1">
            {['expense', 'income'].map((t) => (
              <button key={t} type="button" onClick={() => setForm({ ...form, type: t })} className="relative flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium capitalize">
                {form.type === t && <motion.span layoutId="tx-type-pill" className={`absolute inset-0 rounded-lg ${t === 'income' ? 'bg-[var(--color-emerald-dim)]' : 'bg-[var(--color-rose-dim)]'}`} />}
                <span className={`relative flex items-center gap-1.5 ${form.type === t ? (t === 'income' ? 'text-[var(--color-emerald)]' : 'text-[var(--color-rose)]') : 'text-[var(--color-ink-dim)]'}`}>
                  {t === 'income' ? <TrendingUp size={14} /> : <TrendingDown size={14} />} {t}
                </span>
              </button>
            ))}
          </div>
          <Field label="Amount"><NumberStepper value={form.amount} onChange={(amount) => setForm({ ...form, amount })} min={0} step={5} placeholder="0.00" /></Field>
          <Field label="Category">
            <AppSelect value={form.categoryId} onChange={(categoryId) => setForm({ ...form, categoryId })} options={categoryOptions(categories)} icon={CircleDollarSign} placeholder="Uncategorized" />
          </Field>
          <Field label="Date"><input type="date" className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
          <Field label="Note"><input className={inputCls} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Optional" /></Field>
          <PrimaryButton onClick={save} className="w-full">Add Transaction</PrimaryButton>
        </div>
      </Modal>
    </div>
  )
}

function emptyTx(categories) {
  return { amount: '', type: 'expense', categoryId: categories[0]?.id || '', date: new Date().toISOString().slice(0, 10), note: '' }
}

function SubscriptionsView({ categories, currency }) {
  const subscriptions = useStore((s) => s.subscriptions)
  const addSubscription = useStore((s) => s.addSubscription)
  const deleteSubscription = useStore((s) => s.deleteSubscription)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptySub(categories))

  function save() {
    if (!form.name.trim() || !form.amount) return
    addSubscription({ ...form, amount: Number(form.amount) })
    setOpen(false)
    setForm(emptySub(categories))
  }

  const monthlyTotal = subscriptions.reduce((sum, s) => sum + (s.cycle === 'yearly' ? s.amount / 12 : s.amount), 0)
  const yearlyTotal = subscriptions.reduce((sum, s) => sum + (s.cycle === 'yearly' ? s.amount : s.amount * 12), 0)
  const upcoming = subscriptions.filter((s) => { const d = daysUntil(s.nextRenewal); return d <= 7 && d >= 0 })
  const costData = [...subscriptions]
    .map((s) => ({ name: s.name, monthly: Math.round((s.cycle === 'yearly' ? s.amount / 12 : s.amount) * 100) / 100 }))
    .sort((a, b) => b.monthly - a.monthly)

  return (
    <div>
      {subscriptions.length > 0 && (
        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <StatTile label="Monthly cost" value={monthlyTotal} currency={currency} tone="violet" />
          <StatTile label="Yearly cost" value={yearlyTotal} currency={currency} tone="sky" />
          <StatTile label="Renewing soon" value={upcoming.length} currency="" tone="amber" isCount />
        </div>
      )}

      {costData.length > 1 && (
        <div className="mb-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <p className="mb-3 text-xs font-medium text-[var(--color-ink-dim)]">Monthly cost by subscription</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={costData} layout="vertical" margin={{ left: 8 }}>
                <defs>
                  <linearGradient id="subCostFill" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="var(--color-violet)" stopOpacity={0.55} />
                    <stop offset="100%" stopColor="var(--color-violet)" stopOpacity={0.95} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" stroke="var(--color-ink-faint)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" stroke="var(--color-ink-faint)" fontSize={11} tickLine={false} axisLine={false} width={90} />
                <Tooltip
                  contentStyle={{ background: 'var(--color-surface-raised)', border: '1px solid var(--color-border-strong)', borderRadius: 8, fontSize: 12 }}
                  cursor={{ fill: 'var(--color-surface-hover)' }}
                  formatter={(v) => [`${currency}${v}`, 'Monthly']}
                />
                <Bar dataKey="monthly" fill="url(#subCostFill)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="mb-3 flex justify-end">
        <PrimaryButton onClick={() => setOpen(true)} className="flex items-center gap-1.5"><Plus size={15} /> Add Subscription</PrimaryButton>
      </div>
      {subscriptions.length === 0 ? (
        <EmptyState icon={Repeat} accentClass={accent.text} title="No subscriptions" message="Track your recurring payments here." actionLabel="Add subscription" onAction={() => setOpen(true)} />
      ) : (
        <div className="grid sm:grid-cols-2 gap-2.5">
          {subscriptions.map((s) => {
            const days = daysUntil(s.nextRenewal)
            const soon = days <= 7 && days >= 0
            return (
              <div key={s.id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-sm">{s.name}</p>
                    <p className="text-xs text-[var(--color-ink-dim)] capitalize">{s.cycle}</p>
                  </div>
                  <ConfirmButton onConfirm={() => deleteSubscription(s.id)} />
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="tabular font-[family-name:var(--font-mono)] font-medium">{currency}{s.amount}</span>
                  <span className={`flex items-center gap-1 text-xs ${soon ? 'text-[var(--color-amber)]' : 'text-[var(--color-ink-dim)]'}`}>
                    {soon && <AlertCircle size={12} />} Renews {s.nextRenewal}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add Subscription" width="max-w-sm" icon={Repeat}>
        <div className="space-y-3">
          <Field label="Name"><input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Amount"><NumberStepper value={form.amount} onChange={(amount) => setForm({ ...form, amount })} min={0} step={5} placeholder="0.00" /></Field>
          <Field label="Billing Cycle">
            <AppSelect value={form.cycle} onChange={(cycle) => setForm({ ...form, cycle })} icon={CalendarClock} options={[{ value: 'monthly', label: 'Monthly', icon: CalendarClock, accentClass: accent.text }, { value: 'yearly', label: 'Yearly', icon: CalendarClock, accentClass: 'text-[var(--color-sky)]' }]} />
          </Field>
          <Field label="Next Renewal"><input type="date" className={inputCls} value={form.nextRenewal} onChange={(e) => setForm({ ...form, nextRenewal: e.target.value })} /></Field>
          <Field label="Category">
            <AppSelect value={form.categoryId} onChange={(categoryId) => setForm({ ...form, categoryId })} options={categoryOptions(categories)} icon={CircleDollarSign} placeholder="Uncategorized" />
          </Field>
          <PrimaryButton onClick={save} className="w-full">Add Subscription</PrimaryButton>
        </div>
      </Modal>
    </div>
  )
}

function emptySub(categories) {
  return { name: '', amount: '', cycle: 'monthly', nextRenewal: new Date().toISOString().slice(0, 10), categoryId: categories[0]?.id || '' }
}

function categoryOptions(categories) {
  return [
    { value: '', label: 'Uncategorized', icon: CircleDollarSign, accentClass: 'text-[var(--color-ink-dim)]' },
    ...categories.map((c) => ({ value: c.id, label: c.name, dotClass: ACCENTS[c.color]?.bg || 'bg-[var(--color-ink-faint)]' })),
  ]
}
