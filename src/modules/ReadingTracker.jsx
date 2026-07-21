import { useEffect, useMemo, useRef, useState } from 'react'
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight, BookMarked, BookOpen, ChevronLeft, ChevronRight, Copy, Image, Layers,
  Pencil, Plus, Search, Star, Trash2, Upload, X,
} from 'lucide-react'
import { useStore } from '../store/useStore'
import { getIcon, BOOK_ICONS } from '../lib/icons'
import { ACCENTS } from '../lib/accent'
import { Header, ProgressBar, Chip, Field, inputCls, PrimaryButton, GhostButton, AppSelect } from '../components/ui'
import EmptyState from '../components/EmptyState'
import Modal from '../components/Modal'
import ConfirmButton from '../components/ConfirmDialog'
import IconPicker from '../components/IconPicker'

const accent = ACCENTS.violet
const COLUMNS = [
  { id: 'want-to-read', label: 'Want to Read' },
  { id: 'reading', label: 'Currently Reading' },
  { id: 'finished', label: 'Finished' },
]

export default function ReadingTracker() {
  const books = useStore((s) => s.books)
  const addBook = useStore((s) => s.addBook)
  const updateBook = useStore((s) => s.updateBook)
  const deleteBook = useStore((s) => s.deleteBook)
  const logPages = useStore((s) => s.logPages)
  const finishBook = useStore((s) => s.finishBook)
  const moveBookStatus = useStore((s) => s.moveBookStatus)
  const pushToast = useStore((s) => s.pushToast)

  const [query, setQuery] = useState('')
  const [tag, setTag] = useState('All')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [detail, setDetail] = useState(null)
  const [readerBook, setReaderBook] = useState(null)
  const { panel, openPanel, closePanel, longPressHandlers } = useContextPanel()

  const tags = useMemo(() => ['All', ...new Set(books.flatMap((b) => b.tags || []))], [books])
  const filtered = books.filter((b) => {
    const matches = !query || b.title.toLowerCase().includes(query.toLowerCase()) || b.author.toLowerCase().includes(query.toLowerCase())
    const matchesTag = tag === 'All' || b.tags?.includes(tag)
    return matches && matchesTag
  })

  const thisYear = new Date().getFullYear()
  const finishedThisYear = books.filter((b) => b.status === 'finished' && b.finishDate?.startsWith(String(thisYear)))
  const pagesThisYear = finishedThisYear.reduce((sum, b) => sum + b.totalPages, 0)
    + books.filter((b) => b.status === 'reading').reduce((sum, b) => sum + (b.sessions || []).filter((s) => s.date.startsWith(String(thisYear))).reduce((a, s) => a + s.pagesRead, 0), 0)
  const currentlyReading = books.filter((b) => b.status === 'reading').length
  const dayOfYear = Math.ceil((new Date() - new Date(thisYear, 0, 1)) / 86400000)
  const avgPagesPerDay = dayOfYear > 0 ? Math.round(pagesThisYear / dayOfYear) : 0

  const monthlyFinished = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, i) => ({ month: new Date(2000, i).toLocaleString('default', { month: 'short' }), count: 0 }))
    finishedThisYear.forEach((b) => {
      const m = new Date(b.finishDate).getMonth()
      months[m].count++
    })
    return months
  }, [finishedThisYear])

  function duplicate(book) {
    const copy = { ...book, title: `${book.title} copy`, currentPage: 0, rating: 0, status: 'want-to-read', sessions: [], startDate: null, finishDate: null }
    delete copy.id
    addBook(copy)
    pushToast('Book duplicated')
  }

  function actionsFor(book) {
    return [
      { icon: BookOpen, label: 'Open details', onClick: () => setDetail(book) },
      { icon: Image, label: 'Read in app', onClick: () => setReaderBook(book), disabled: !(book.pages || []).length },
      { icon: Pencil, label: 'Edit book', onClick: () => { setEditing(book); setFormOpen(true) } },
      { icon: Copy, label: 'Duplicate book', onClick: () => duplicate(book) },
      { icon: Trash2, label: 'Delete book', danger: true, onClick: () => deleteBook(book.id) },
    ]
  }

  return (
    <div onClick={closePanel}>
      <Header eyebrow="Bookshelf" title="Reading Tracker" icon={BookOpen} accentClass={accent.text}>
        <PrimaryButton onClick={() => { setEditing(null); setFormOpen(true) }} className="flex items-center gap-1.5"><Plus size={15} /> Add Book</PrimaryButton>
      </Header>

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Finished this year" value={finishedThisYear.length} />
        <StatCard label="Pages read this year" value={pagesThisYear.toLocaleString()} />
        <StatCard label="Currently reading" value={currentlyReading} />
        <StatCard label="Avg pages / day" value={avgPagesPerDay} />
      </div>

      <div className="mb-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <p className="mb-3 text-xs font-medium text-[var(--color-ink-dim)]">Books finished per month</p>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyFinished} margin={{ left: -20 }}>
              <defs>
                <linearGradient id="monthlyFinishedFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-violet)" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="var(--color-violet)" stopOpacity={0.5} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" stroke="var(--color-ink-faint)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--color-ink-faint)" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ background: 'var(--color-surface-raised)', border: '1px solid var(--color-border-strong)', borderRadius: 8, fontSize: 12 }} cursor={{ fill: 'var(--color-surface-hover)' }} />
              <Bar dataKey="count" name="Finished" fill="url(#monthlyFinishedFill)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-ink-faint)]" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title or author..." className={`${inputCls} pl-9`} />
        </div>
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        {tags.map((t) => <Chip key={t} active={tag === t} onClick={() => setTag(t)} accentClass={accent.text}>{t}</Chip>)}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={BookOpen} accentClass={accent.text} title="No books yet" message="Add a book to start tracking your reading." actionLabel="Add a book" onAction={() => { setEditing(null); setFormOpen(true) }} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {COLUMNS.map((col) => (
            <div key={col.id}>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-medium text-[var(--color-ink-dim)]">
                <Layers size={14} /> {col.label}
                <span className="rounded-full bg-[var(--color-surface-hover)] px-1.5 py-0.5 text-[10px]">{filtered.filter((b) => b.status === col.id).length}</span>
              </h3>
              <div className="space-y-2.5">
                {filtered.filter((b) => b.status === col.id).map((b) => (
                  <BookCard
                    key={b.id}
                    book={b}
                    onOpen={() => setDetail(b)}
                    onRead={() => setReaderBook(b)}
                    onContext={(e) => openPanel(e, b.title, actionsFor(b), BookOpen)}
                    longPressHandlers={longPressHandlers(b.title, actionsFor(b), BookOpen)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <ContextPanel panel={panel} onClose={closePanel} />
      <BookFormModal open={formOpen} onClose={() => setFormOpen(false)} book={editing} onSave={(payload) => {
        if (editing) updateBook(editing.id, payload)
        else addBook(payload)
        setFormOpen(false)
        setEditing(null)
      }} />
      <BookDetailModal
        book={detail}
        onClose={() => setDetail(null)}
        onEdit={() => { setEditing(detail); setFormOpen(true); setDetail(null) }}
        onRead={() => { setReaderBook(detail); setDetail(null) }}
        onLogPages={(pages) => logPages(detail.id, pages)}
        onMove={(status) => { moveBookStatus(detail.id, status); setDetail(null) }}
        onFinish={(rating) => { finishBook(detail.id, rating); setDetail(null) }}
        onDelete={() => { deleteBook(detail.id); setDetail(null) }}
      />
      <BookReader book={readerBook} onClose={() => setReaderBook(null)} />
    </div>
  )
}

function StatCard({ label, value }) {
  return (
    <motion.div whileHover={{ y: -2 }} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5">
      <p className="mb-1 text-xs text-[var(--color-ink-dim)]">{label}</p>
      <p className={`font-[family-name:var(--font-mono)] text-xl font-semibold tabular ${accent.text}`}>{value}</p>
    </motion.div>
  )
}

function BookCard({ book, onOpen, onRead, onContext, longPressHandlers }) {
  const Icon = getIcon(book.icon)
  const a = ACCENTS[book.color] || ACCENTS.violet
  const pages = book.pages || []
  const cover = book.coverImage || pages[0]?.src
  return (
    <motion.div
      layout
      whileHover={{ y: -3 }}
      onClick={onOpen}
      onContextMenu={onContext}
      {...longPressHandlers}
      className="cursor-pointer overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] transition hover:border-[var(--color-border-strong)]"
    >
      {cover ? (
        <img src={cover} alt="" className="h-32 w-full object-cover" />
      ) : (
        <div className={`flex h-32 w-full items-center justify-center ${a.bgDim}`}><Icon size={34} className={a.text} /></div>
      )}
      <div className="p-3.5">
        <div className="flex items-start gap-3">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${a.bgDim}`}><Icon size={18} className={a.text} /></div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{book.title}</p>
            <p className="truncate text-xs text-[var(--color-ink-dim)]">{book.author}</p>
          </div>
        </div>
        {book.status === 'reading' && (
          <div className="mt-2.5">
            <ProgressBar value={book.currentPage} max={book.totalPages} tone="violet" height="h-1.5" />
            <p className="mt-1 font-[family-name:var(--font-mono)] text-[10px] text-[var(--color-ink-dim)] tabular">{book.currentPage} / {book.totalPages} pages</p>
          </div>
        )}
        {book.status === 'finished' && book.rating > 0 && <Rating value={book.rating} size={12} />}
        <button
          onClick={(e) => { e.stopPropagation(); onRead() }}
          disabled={!pages.length}
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--color-border)] px-2 py-1.5 text-xs text-[var(--color-ink-dim)] transition hover:bg-[var(--color-surface-hover)] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Image size={13} /> {pages.length ? `Read ${pages.length} image${pages.length === 1 ? '' : 's'}` : 'Add images to read'}
        </button>
      </div>
    </motion.div>
  )
}

function BookDetailModal({ book, onClose, onEdit, onRead, onLogPages, onMove, onFinish, onDelete }) {
  const [pages, setPages] = useState('')
  const [ratingPrompt, setRatingPrompt] = useState(false)
  const [rating, setRating] = useState(5)
  if (!book) return <Modal open={false} onClose={onClose} title="" />

  const weekAgo = new Date()
  weekAgo.setDate(weekAgo.getDate() - 7)
  const pagesThisWeek = (book.sessions || []).filter((s) => new Date(s.date) >= weekAgo).reduce((sum, s) => sum + s.pagesRead, 0)
  const imageCount = (book.pages || []).length

  return (
    <Modal open={!!book} onClose={() => { onClose(); setRatingPrompt(false) }} title={book.title} width="max-w-lg" icon={BookOpen}>
      <p className="mb-3 text-sm text-[var(--color-ink-dim)]">{book.author}</p>
      {(book.coverImage || book.pages?.[0]?.src) && <img src={book.coverImage || book.pages[0].src} alt="" className="mb-4 h-52 w-full rounded-xl object-cover" />}

      {imageCount > 0 && (
        <PrimaryButton onClick={onRead} className="mb-4 flex w-full items-center justify-center gap-2"><Image size={15} /> Read inside app</PrimaryButton>
      )}

      {book.status === 'reading' && (
        <>
          <ProgressBar value={book.currentPage} max={book.totalPages} tone="violet" height="h-2" />
          <p className="mt-1.5 font-[family-name:var(--font-mono)] text-xs text-[var(--color-ink-dim)] tabular">{book.currentPage} / {book.totalPages} pages · {pagesThisWeek} read this week</p>
          {!ratingPrompt && (
            <div className="mt-3 flex gap-2">
              <input type="number" placeholder="Pages read today" className={inputCls} value={pages} onChange={(e) => setPages(e.target.value)} />
              <PrimaryButton onClick={() => { if (pages) { onLogPages(Number(pages)); setPages('') } }}>Log</PrimaryButton>
            </div>
          )}
          {book.currentPage >= book.totalPages && !ratingPrompt && (
            <GhostButton onClick={() => setRatingPrompt(true)} className="mt-3 flex w-full items-center justify-center gap-1.5"><BookMarked size={14} /> Mark as Finished</GhostButton>
          )}
        </>
      )}

      {ratingPrompt && (
        <div className="mt-4 rounded-xl bg-[var(--color-surface-raised)] p-4">
          <p className="mb-2 text-sm">Rate this book</p>
          <div className="mb-3 flex gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <button key={i} onClick={() => setRating(i + 1)}><Star size={22} className={i < rating ? 'fill-[var(--color-amber)] text-[var(--color-amber)]' : 'text-[var(--color-ink-faint)]'} /></button>
            ))}
          </div>
          <PrimaryButton onClick={() => onFinish(rating)} className="w-full">Finish Book</PrimaryButton>
        </div>
      )}

      {book.status !== 'reading' && !ratingPrompt && (
        <div className="mt-3 flex items-center gap-2">
          {book.status === 'want-to-read' && <PrimaryButton onClick={() => onMove('reading')} className="flex items-center gap-1.5"><ArrowRight size={14} /> Start Reading</PrimaryButton>}
          {book.status === 'finished' && <Rating value={book.rating} size={16} />}
        </div>
      )}

      {book.notes && <p className="mt-4 rounded-xl bg-[var(--color-surface-raised)] p-3 text-sm text-[var(--color-ink-dim)]">{book.notes}</p>}

      <div className="mt-5 flex flex-wrap justify-between gap-2 border-t border-[var(--color-border)] pt-4">
        <div className="flex gap-2">
          <GhostButton onClick={onEdit} className="flex items-center gap-1.5"><Pencil size={14} /> Edit</GhostButton>
          <ConfirmButton onConfirm={onDelete} label="Delete book" />
        </div>
        {book.status === 'reading' && <button onClick={() => onMove('want-to-read')} className="text-xs text-[var(--color-ink-dim)] hover:text-[var(--color-ink)]">Move to Want to Read</button>}
      </div>
    </Modal>
  )
}

function BookReader({ book, onClose }) {
  const [index, setIndex] = useState(0)
  const pages = book?.pages || []

  useEffect(() => {
    setIndex(0)
  }, [book])

  useEffect(() => {
    if (!book) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setIndex((i) => Math.min(pages.length - 1, i + 1))
      if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [book, onClose, pages.length])

  return (
    <AnimatePresence>
      {book && pages.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex flex-col bg-black/90 p-3 text-white sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-[family-name:var(--font-display)] text-sm font-semibold">{book.title}</p>
              <p className="text-xs text-white/55">{index + 1} of {pages.length}</p>
            </div>
            <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20" title="Close reader"><X size={16} /></button>
          </div>
          <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl bg-black">
            <AnimatePresence mode="wait">
              <motion.img
                key={pages[index].src}
                src={pages[index].src}
                alt={pages[index].label || `Page ${index + 1}`}
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.015 }}
                className="h-full w-full object-contain"
              />
            </AnimatePresence>
            <button onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0} className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/12 text-white backdrop-blur transition hover:bg-white/22 disabled:opacity-30" title="Previous image"><ChevronLeft size={22} /></button>
            <button onClick={() => setIndex((i) => Math.min(pages.length - 1, i + 1))} disabled={index === pages.length - 1} className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/12 text-white backdrop-blur transition hover:bg-white/22 disabled:opacity-30" title="Next image"><ChevronRight size={22} /></button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function BookFormModal({ open, onClose, book, onSave }) {
  const [form, setForm] = useState(emptyBook())

  useEffect(() => {
    if (open) {
      setForm(book ? {
        ...emptyBook(),
        ...book,
        pages: [...(book.pages || [])],
        tagsInput: (book.tags || []).join(', '),
      } : emptyBook())
    }
  }, [open, book])

  function save() {
    if (!form.title.trim()) return
    onSave({
      ...form,
      totalPages: Number(form.totalPages) || 0,
      currentPage: Number(form.currentPage) || 0,
      rating: Number(form.rating) || 0,
      sessions: form.sessions || [],
      startDate: form.status === 'reading' ? (form.startDate || todayISO()) : form.startDate,
      finishDate: form.finishDate || null,
      tags: form.tagsInput.split(',').map((t) => t.trim()).filter(Boolean),
    })
  }

  return (
    <Modal open={open} onClose={onClose} title={book ? 'Edit Book' : 'Add Book'} width="max-w-2xl" icon={book ? Pencil : Plus}>
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Title"><input className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <Field label="Author"><input className={inputCls} value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} /></Field>
        </div>
        <ImagePicker image={form.coverImage} label="Cover image" onChange={(coverImage) => setForm({ ...form, coverImage })} />
        <PageImages pages={form.pages} onChange={(pages) => setForm({ ...form, pages })} onSetCover={(coverImage) => setForm({ ...form, coverImage })} />
        <Field label="Icon & Color"><IconPicker icons={BOOK_ICONS} icon={form.icon} color={form.color} onChange={(v) => setForm({ ...form, ...v })} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Total Pages"><input type="number" className={inputCls} value={form.totalPages} onChange={(e) => setForm({ ...form, totalPages: e.target.value })} /></Field>
          <Field label="Current Page"><input type="number" className={inputCls} value={form.currentPage} onChange={(e) => setForm({ ...form, currentPage: e.target.value })} /></Field>
          <Field label="Status">
            <AppSelect value={form.status} onChange={(status) => setForm({ ...form, status })} options={[
              { value: 'want-to-read', label: 'Want to Read', icon: BookOpen, accentClass: 'text-[var(--color-sky)]' },
              { value: 'reading', label: 'Currently Reading', icon: BookOpen, accentClass: accent.text },
              { value: 'finished', label: 'Finished', icon: BookMarked, accentClass: 'text-[var(--color-amber)]' },
            ]} />
          </Field>
          <Field label="Rating"><input type="number" min={0} max={5} className={inputCls} value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} /></Field>
        </div>
        <Field label="Tags"><input className={inputCls} value={form.tagsInput} onChange={(e) => setForm({ ...form, tagsInput: e.target.value })} placeholder="Fiction, Sci-Fi" /></Field>
        <Field label="Notes"><textarea className={inputCls} rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Reading notes or reminders" /></Field>
        <PrimaryButton onClick={save} className="w-full">{book ? 'Save Book' : 'Add Book'}</PrimaryButton>
      </div>
    </Modal>
  )
}

function ImagePicker({ image, onChange, label }) {
  return (
    <Field label={label}>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-20 w-28 items-center justify-center overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-raised)]">
          {image ? <img src={image} alt="" className="h-full w-full object-cover" /> : <Image size={22} className="text-[var(--color-ink-faint)]" />}
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--color-border-strong)] px-3 py-2 text-sm hover:bg-[var(--color-surface-hover)]">
          <Upload size={15} /> Choose image
          <input type="file" accept="image/*" className="hidden" onChange={(e) => readImage(e.target.files?.[0], onChange)} />
        </label>
        {image && <button onClick={() => onChange('')} className="text-xs text-[var(--color-ink-dim)] hover:text-[var(--color-rose)]">Remove</button>}
      </div>
    </Field>
  )
}

function PageImages({ pages, onChange, onSetCover }) {
  function move(index, dir) {
    const next = [...pages]
    const target = index + dir
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange(next)
  }

  return (
    <Field label="Book images to read inside app">
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-3">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-[var(--color-ink-dim)]">{pages.length} image{pages.length === 1 ? '' : 's'} added</p>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--color-border-strong)] px-3 py-2 text-sm hover:bg-[var(--color-surface-hover)]">
            <Upload size={15} /> Add images
            <input type="file" multiple accept="image/*" className="hidden" onChange={async (e) => onChange([...pages, ...(await readImages(e.target.files))])} />
          </label>
        </div>
        {pages.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {pages.map((page, index) => (
              <div key={page.id} className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                <div className="relative">
                  <img src={page.src} alt="" className="h-24 w-full object-cover" />
                  <span className="absolute bottom-1 left-1 rounded bg-black/65 px-1.5 py-0.5 text-[10px] text-white">{index + 1}</span>
                </div>
                <div className="grid grid-cols-4 border-t border-[var(--color-border)]">
                  <button type="button" onClick={() => move(index, -1)} className="px-2 py-1.5 text-xs text-[var(--color-ink-dim)] hover:bg-[var(--color-surface-hover)]" title="Move left"><ChevronLeft size={13} className="mx-auto" /></button>
                  <button type="button" onClick={() => move(index, 1)} className="px-2 py-1.5 text-xs text-[var(--color-ink-dim)] hover:bg-[var(--color-surface-hover)]" title="Move right"><ChevronRight size={13} className="mx-auto" /></button>
                  <button type="button" onClick={() => onSetCover(page.src)} className="px-2 py-1.5 text-xs text-[var(--color-ink-dim)] hover:bg-[var(--color-surface-hover)]" title="Set cover"><Image size={13} className="mx-auto" /></button>
                  <button type="button" onClick={() => onChange(pages.filter((_, i) => i !== index))} className="px-2 py-1.5 text-xs text-[var(--color-rose)] hover:bg-[var(--color-rose-dim)]/30" title="Remove"><X size={13} className="mx-auto" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Field>
  )
}

function Rating({ value, size }) {
  return (
    <div className="mt-2 flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={size} className={i < value ? 'fill-[var(--color-amber)] text-[var(--color-amber)]' : 'text-[var(--color-ink-faint)]'} />)}
    </div>
  )
}

function ContextPanel({ panel, onClose }) {
  if (!panel) return null
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96, y: 4 }} animate={{ opacity: 1, scale: 1, y: 0 }} className="fixed z-[90] w-64 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-2 shadow-2xl shadow-black/50" style={{ left: panel.x, top: panel.y }} onClick={(e) => e.stopPropagation()}>
      <div className="mb-1 flex items-center gap-2 px-2 py-1.5">
        {panel.Icon && <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--color-violet-dim)] text-[var(--color-violet)]"><panel.Icon size={15} /></span>}
        <p className="min-w-0 flex-1 truncate font-[family-name:var(--font-display)] text-sm font-semibold text-[#EDE9F5]" style={{ color: '#EDE9F5' }}>{panel.title}</p>
      </div>
      {panel.actions.map((action) => {
        const Icon = action.icon
        return (
          <button key={action.label} disabled={action.disabled} onClick={() => { action.onClick(); onClose() }} className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition hover:bg-[var(--color-surface-hover)] disabled:cursor-not-allowed disabled:opacity-45 ${action.danger ? 'text-[var(--color-rose)]' : 'text-[var(--color-ink)]'}`}>
            <Icon size={15} /> {action.label}
          </button>
        )
      })}
    </motion.div>
  )
}

function useContextPanel() {
  const [panel, setPanel] = useState(null)
  const timerRef = useRef(null)
  function openPanel(e, title, actions, Icon) {
    e.preventDefault()
    e.stopPropagation()
    setPanel({
      x: Math.max(12, Math.min(e.clientX || 16, window.innerWidth - 272)),
      y: Math.max(12, Math.min(e.clientY || 16, window.innerHeight - 300)),
      title,
      Icon,
      actions,
    })
  }
  function closePanel() {
    setPanel(null)
  }
  function longPressHandlers(title, actions, Icon) {
    return {
      onPointerDown: (e) => {
        if (e.pointerType === 'mouse') return
        timerRef.current = window.setTimeout(() => openPanel(e, title, actions, Icon), 520)
      },
      onPointerUp: () => window.clearTimeout(timerRef.current),
      onPointerLeave: () => window.clearTimeout(timerRef.current),
    }
  }
  return { panel, openPanel, closePanel, longPressHandlers }
}

function emptyBook() {
  return { title: '', author: '', icon: 'BookOpen', color: 'violet', totalPages: 300, currentPage: 0, status: 'want-to-read', rating: 0, tagsInput: '', coverImage: '', pages: [], notes: '', sessions: [], startDate: null, finishDate: null }
}

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

function readImage(file, onChange) {
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => onChange(reader.result)
  reader.readAsDataURL(file)
}

function readImages(fileList) {
  const files = Array.from(fileList || [])
  return Promise.all(files.map((file) => new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve({ id: rid(), src: reader.result, label: file.name })
    reader.readAsDataURL(file)
  })))
}

function rid() {
  return Math.random().toString(36).slice(2, 9)
}
