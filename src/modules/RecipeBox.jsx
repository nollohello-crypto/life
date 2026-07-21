import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Apple, CalendarDays, Check, ChefHat, ChevronLeft, ChevronRight, ClipboardList, Clock, Copy,
  FolderPlus, Heart, HeartPulse, Image, LayoutGrid, List, Minus, MoveRight, Pencil, Plus, Search,
  ShieldCheck, ShoppingCart, Sparkles, Star, Trash2, Users, UtensilsCrossed, Wand2, Zap,
} from 'lucide-react'
import { useStore, getWeekKey } from '../store/useStore'
import { getIcon, RECIPE_ICONS } from '../lib/icons'
import { ACCENTS } from '../lib/accent'
import { Header, ProgressBar, Chip, Field, inputCls, PrimaryButton, GhostButton, AppSelect, NumberStepper, Checkbox, StarRating } from '../components/ui'
import EmptyState from '../components/EmptyState'
import Modal from '../components/Modal'
import ConfirmButton from '../components/ConfirmDialog'
import IconPickerReal from '../components/IconPicker'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const SLOTS = ['breakfast', 'lunch', 'dinner']
const accent = ACCENTS.amber

export default function RecipeBox() {
  const [tab, setTab] = useState('box')
  const tabs = [
    { id: 'box', label: 'Recipe Box', icon: ChefHat },
    { id: 'plan', label: 'Meal Planner', icon: CalendarDays },
    { id: 'food', label: 'List Food', icon: ShoppingCart },
    { id: 'sections', label: 'Sections', icon: FolderPlus },
    { id: 'health', label: 'Health', icon: HeartPulse },
  ]

  return (
    <div>
      <Header eyebrow="Kitchen" title="Recipes & Meal Plan" icon={ChefHat} accentClass={accent.text}>
        <div className="flex max-w-full gap-1 overflow-x-auto rounded-lg border border-[var(--color-border)] p-0.5">
          {tabs.map((t) => {
            const Icon = t.icon
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition ${tab === t.id ? `bg-[var(--color-surface-raised)] ${accent.text}` : 'text-[var(--color-ink-dim)] hover:text-[var(--color-ink)]'}`}
              >
                <Icon size={14} /> {t.label}
              </button>
            )
          })}
        </div>
      </Header>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
          {tab === 'box' && <RecipeBoxView />}
          {tab === 'plan' && <MealPlannerView />}
          {tab === 'food' && <FoodListView />}
          {tab === 'sections' && <SectionsView />}
          {tab === 'health' && <HealthView />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function RecipeBoxView() {
  const recipes = useStore((s) => s.recipes)
  const recipeSections = useStore((s) => s.recipeSections || [])
  const deleteRecipe = useStore((s) => s.deleteRecipe)
  const updateRecipe = useStore((s) => s.updateRecipe)
  const makeFoodListFromRecipe = useStore((s) => s.makeFoodListFromRecipe)
  const pushToast = useStore((s) => s.pushToast)
  const [view, setView] = useState('grid')
  const [query, setQuery] = useState('')
  const [cuisine, setCuisine] = useState('All')
  const [sectionId, setSectionId] = useState('all')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [editing, setEditing] = useState(null)
  const [detail, setDetail] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [moveTarget, setMoveTarget] = useState(null)
  const { panel, openPanel, closePanel, longPressHandlers } = useContextPanel()

  const cuisines = useMemo(() => ['All', ...new Set(recipes.map((r) => r.cuisine).filter(Boolean))], [recipes])
  const sections = recipeSections.length ? recipeSections : [{ id: 'sec-all', name: 'All Recipes', color: 'amber' }]

  const filtered = recipes
    .filter((r) => {
      const matchesQuery =
        !query ||
        r.title.toLowerCase().includes(query.toLowerCase()) ||
        (r.ingredients || []).some((i) => i.name.toLowerCase().includes(query.toLowerCase())) ||
        r.cuisine?.toLowerCase().includes(query.toLowerCase())
      const matchesCuisine = cuisine === 'All' || r.cuisine === cuisine
      const matchesSection = sectionId === 'all' || r.sectionId === sectionId
      const matchesFavorite = !favoritesOnly || r.favorite
      return matchesQuery && matchesCuisine && matchesSection && matchesFavorite
    })
    .sort((a, b) => (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0))

  function duplicate(recipe) {
    const copy = { ...recipe, title: `${recipe.title} copy` }
    delete copy.id
    useStore.getState().addRecipe(copy)
    pushToast('Recipe duplicated')
  }

  function actionsFor(recipe) {
    return [
      { icon: ChefHat, label: 'Open recipe', onClick: () => setDetail(recipe) },
      { icon: Heart, label: recipe.favorite ? 'Unfavorite' : 'Favorite', onClick: () => updateRecipe(recipe.id, { favorite: !recipe.favorite }) },
      { icon: Pencil, label: 'Edit recipe', onClick: () => { setEditing(recipe); setFormOpen(true) } },
      { icon: MoveRight, label: 'Move section', onClick: () => setMoveTarget(recipe) },
      { icon: ShoppingCart, label: 'Make food list', onClick: () => makeFoodListFromRecipe(recipe.id) },
      { icon: Copy, label: 'Duplicate recipe', onClick: () => duplicate(recipe) },
      { icon: Trash2, label: 'Delete recipe', danger: true, onClick: () => deleteRecipe(recipe.id) },
    ]
  }

  return (
    <div onClick={closePanel}>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-ink-faint)]" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, ingredient, or cuisine..." className={`${inputCls} pl-9`} />
        </div>
        <div className="flex rounded-lg border border-[var(--color-border)] p-0.5">
          <button title="Grid view" onClick={() => setView('grid')} className={`rounded-md p-1.5 ${view === 'grid' ? 'bg-[var(--color-surface-raised)]' : ''}`}><LayoutGrid size={15} /></button>
          <button title="List view" onClick={() => setView('list')} className={`rounded-md p-1.5 ${view === 'list' ? 'bg-[var(--color-surface-raised)]' : ''}`}><List size={15} /></button>
        </div>
        <PrimaryButton onClick={() => { setEditing(null); setFormOpen(true) }} className="flex items-center gap-1.5">
          <Plus size={15} /> New Recipe
        </PrimaryButton>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {cuisines.map((c) => <Chip key={c} active={cuisine === c} onClick={() => setCuisine(c)} accentClass={accent.text}>{c}</Chip>)}
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        <Chip active={sectionId === 'all'} onClick={() => setSectionId('all')} accentClass={accent.text}>All sections</Chip>
        {sections.map((s) => <Chip key={s.id} active={sectionId === s.id} onClick={() => setSectionId(s.id)} accentClass={(ACCENTS[s.color] || accent).text}>{s.name}</Chip>)}
        <Chip active={favoritesOnly} onClick={() => setFavoritesOnly((v) => !v)} accentClass="text-[var(--color-rose)]">
          <span className="flex items-center gap-1"><Heart size={12} className={favoritesOnly ? 'fill-current' : ''} /> Favorites</span>
        </Chip>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={ChefHat} accentClass={accent.text} title="No recipes yet" message="Add your first recipe to start building your box." actionLabel="Add a recipe" onAction={() => { setEditing(null); setFormOpen(true) }} />
      ) : (
        <div className={view === 'grid' ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3' : 'flex flex-col gap-2.5'}>
          <AnimatePresence>
            {filtered.map((r) => (
              <RecipeCard
                key={r.id}
                recipe={r}
                view={view}
                onOpen={() => setDetail(r)}
                onEdit={() => { setEditing(r); setFormOpen(true) }}
                onDelete={() => deleteRecipe(r.id)}
                onToggleFavorite={() => updateRecipe(r.id, { favorite: !r.favorite })}
                onContext={(e) => openPanel(e, r.title, actionsFor(r), ChefHat)}
                longPressHandlers={longPressHandlers(r.title, actionsFor(r), ChefHat)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      <ContextPanel panel={panel} onClose={closePanel} />
      <MoveRecipeModal recipe={moveTarget} sections={sections} onClose={() => setMoveTarget(null)} onMove={(id) => { updateRecipe(moveTarget.id, { sectionId: id }); setMoveTarget(null) }} />
      <RecipeFormModal open={formOpen} onClose={() => setFormOpen(false)} recipe={editing} />
      <RecipeDetailModal recipe={detail} onClose={() => setDetail(null)} />
    </div>
  )
}

function RecipeCard({ recipe, view, onOpen, onEdit, onDelete, onToggleFavorite, onContext, longPressHandlers }) {
  const Icon = getIcon(recipe.icon)
  const a = ACCENTS[recipe.color] || ACCENTS.amber
  const image = recipe.image
  if (view === 'list') {
    return (
      <motion.div
        layout
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, x: -20 }}
        onClick={onOpen}
        onContextMenu={onContext}
        {...longPressHandlers}
        className="flex cursor-pointer items-center gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 transition hover:bg-[var(--color-surface-raised)]"
      >
        <RecipeThumb image={image} icon={Icon} accent={a} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{recipe.title}</p>
          <p className="text-xs text-[var(--color-ink-dim)]">{recipe.cuisine || 'Recipe'} · {recipe.prepMinutes || 0} min · {recipe.baseServings || 1} servings</p>
          {recipe.rating > 0 && <StarRating value={recipe.rating} readOnly size={11} />}
        </div>
        <button onClick={(e) => { e.stopPropagation(); onToggleFavorite() }} className="rounded-lg p-2 text-[var(--color-ink-dim)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-rose)]" title="Favorite">
          <Heart size={15} className={recipe.favorite ? 'fill-[var(--color-rose)] text-[var(--color-rose)]' : ''} />
        </button>
        <button onClick={(e) => { e.stopPropagation(); onEdit() }} className="rounded-lg p-2 text-[var(--color-ink-dim)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-ink)]" title="Edit"><Pencil size={15} /></button>
        <div onClick={(e) => e.stopPropagation()}><ConfirmButton onConfirm={onDelete} /></div>
      </motion.div>
    )
  }
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      whileHover={{ y: -4 }}
      onClick={onOpen}
      onContextMenu={onContext}
      {...longPressHandlers}
      className="group relative cursor-pointer overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] transition hover:border-[var(--color-border-strong)]"
    >
      <button
        onClick={(e) => { e.stopPropagation(); onToggleFavorite() }}
        className="absolute right-2 top-2 z-10 rounded-full bg-[var(--color-base)]/60 p-1.5 backdrop-blur transition hover:bg-[var(--color-base)]/80"
        title="Favorite"
      >
        <Heart size={15} className={recipe.favorite ? 'fill-[var(--color-rose)] text-[var(--color-rose)]' : 'text-white'} />
      </button>
      {image ? (
        <img src={image} alt="" className="h-32 w-full object-cover" />
      ) : (
        <div className={`flex h-32 w-full items-center justify-center ${a.bgDim}`}><Icon size={38} className={a.text} /></div>
      )}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate font-[family-name:var(--font-display)] font-semibold">{recipe.title}</h3>
            <p className="text-xs text-[var(--color-ink-dim)]">{recipe.cuisine || 'Recipe'}</p>
          </div>
          <div className="hidden items-center gap-1 group-hover:flex">
            <button onClick={(e) => { e.stopPropagation(); onEdit() }} className="rounded-md p-1.5 text-[var(--color-ink-dim)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-ink)]" title="Edit"><Pencil size={14} /></button>
            <div onClick={(e) => e.stopPropagation()}><ConfirmButton onConfirm={onDelete} /></div>
          </div>
        </div>
        {recipe.rating > 0 && <StarRating value={recipe.rating} readOnly size={13} />}
        <div className="mt-3 flex items-center gap-3 text-xs text-[var(--color-ink-dim)]">
          <span className="flex items-center gap-1"><Clock size={12} /> {recipe.prepMinutes || 0}m</span>
          <span className="flex items-center gap-1"><Users size={12} /> {recipe.baseServings || 1}</span>
          <span className="flex items-center gap-1"><Apple size={12} /> {recipe.calories || 0} cal</span>
        </div>
      </div>
    </motion.div>
  )
}

function RecipeThumb({ image, icon: Icon, accent: a }) {
  return image ? (
    <img src={image} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
  ) : (
    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${a.bgDim}`}><Icon size={20} className={a.text} /></div>
  )
}

function RecipeDetailModal({ recipe, onClose }) {
  const [servings, setServings] = useState(1)
  const [cookMode, setCookMode] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)
  const makeFoodListFromRecipe = useStore((s) => s.makeFoodListFromRecipe)
  const updateRecipe = useStore((s) => s.updateRecipe)

  useEffect(() => {
    if (recipe) setServings(recipe.baseServings || 1)
  }, [recipe])

  return (
    <Modal open={!!recipe} onClose={() => { onClose(); setCookMode(false); setStepIndex(0) }} title={recipe?.title || ''} width="max-w-2xl" icon={ChefHat}>
      {recipe && !cookMode && (
        <ScaledDetail
          recipe={recipe}
          servings={servings}
          setServings={setServings}
          onCook={() => { setCookMode(true); setStepIndex(0) }}
          onList={() => makeFoodListFromRecipe(recipe.id)}
          onRate={(rating) => updateRecipe(recipe.id, { rating })}
          onToggleFavorite={() => updateRecipe(recipe.id, { favorite: !recipe.favorite })}
        />
      )}
      {recipe && cookMode && <CookMode recipe={recipe} stepIndex={stepIndex} setStepIndex={setStepIndex} onExit={() => setCookMode(false)} />}
    </Modal>
  )
}

function ScaledDetail({ recipe, servings, setServings, onCook, onList, onRate, onToggleFavorite }) {
  const factor = servings / (recipe.baseServings || 1)
  const benefits = recipe.benefits || []
  return (
    <div>
      {recipe.image && <img src={recipe.image} alt="" className="mb-4 h-56 w-full rounded-xl object-cover" />}
      <div className="mb-4 flex items-center justify-between">
        <StarRating value={recipe.rating || 0} onChange={onRate} size={20} />
        <button onClick={onToggleFavorite} className="flex items-center gap-1.5 rounded-full border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink-dim)] transition hover:border-[var(--color-rose)]/40 hover:text-[var(--color-rose)]">
          <Heart size={14} className={recipe.favorite ? 'fill-[var(--color-rose)] text-[var(--color-rose)]' : ''} />
          {recipe.favorite ? 'Favorited' : 'Add to favorites'}
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_1.2fr]">
        <div className="rounded-xl bg-[var(--color-surface-raised)] p-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[var(--color-ink-dim)]">Servings</span>
            <div className="flex items-center gap-3">
              <button onClick={() => setServings(Math.max(1, servings - 1))} className="rounded-lg border border-[var(--color-border)] p-1.5 hover:bg-[var(--color-surface-hover)]"><Minus size={14} /></button>
              <span className="w-6 text-center font-[family-name:var(--font-mono)] font-medium tabular">{servings}</span>
              <button onClick={() => setServings(servings + 1)} className="rounded-lg border border-[var(--color-border)] p-1.5 hover:bg-[var(--color-surface-hover)]"><Plus size={14} /></button>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Metric label="Calories" value={round((recipe.calories || 0) * factor)} />
            <Metric label="Protein" value={`${round((recipe.protein || 0) * factor)}g`} />
            <Metric label="Carbs" value={`${round((recipe.carbs || 0) * factor)}g`} />
            <Metric label="Fat" value={`${round((recipe.fat || 0) * factor)}g`} />
          </div>
        </div>
        <div className="rounded-xl border border-[var(--color-border)] p-3">
          <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-dim)]"><HeartPulse size={14} /> Body benefits</h4>
          <div className="flex flex-wrap gap-2">
            {(benefits.length ? benefits : ['Add benefits like hair, skin, energy, digestion, or muscle support.']).map((b) => (
              <span key={b} className="rounded-full bg-[var(--color-surface-raised)] px-2.5 py-1 text-xs text-[var(--color-ink-dim)]">{b}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-dim)]">Ingredients</h4>
        <ul className="space-y-1.5">
          {(recipe.ingredients || []).map((ing) => (
            <li key={ing.id} className="flex justify-between border-b border-[var(--color-border)]/60 pb-1.5 text-sm">
              <span>{ing.name}</span>
              <span className="font-[family-name:var(--font-mono)] text-[var(--color-ink-dim)] tabular">{round((ing.amount || 0) * factor)} {ing.unit || ''}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4">
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-dim)]">Steps</h4>
        <ol className="list-inside list-decimal space-y-2 text-sm text-[var(--color-ink)]">
          {(recipe.steps || []).map((s) => <li key={s.id}>{s.text}</li>)}
        </ol>
      </div>

      {recipe.notes && <p className="mt-4 rounded-lg bg-[var(--color-surface-raised)] p-3 text-sm italic text-[var(--color-ink-dim)]">{recipe.notes}</p>}

      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        <GhostButton onClick={onList} className="flex items-center justify-center gap-2"><ShoppingCart size={15} /> Make List Food</GhostButton>
        <PrimaryButton onClick={onCook} className="flex items-center justify-center gap-2"><ChefHat size={15} /> Start Cook Mode</PrimaryButton>
      </div>
    </div>
  )
}

function Metric({ label, value }) {
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-2">
      <p className="text-[10px] uppercase tracking-wide text-[var(--color-ink-faint)]">{label}</p>
      <p className="font-[family-name:var(--font-mono)] text-sm font-semibold tabular">{value}</p>
    </div>
  )
}

function CookMode({ recipe, stepIndex, setStepIndex, onExit }) {
  const total = Math.max(1, (recipe.steps || []).length)
  const step = (recipe.steps || [])[stepIndex] || { text: 'No steps yet.' }
  return (
    <div>
      <ProgressBar value={stepIndex + 1} max={total} tone="amber" height="h-1.5" className="mb-6" />
      <p className="mb-2 text-xs text-[var(--color-ink-dim)]">Step {stepIndex + 1} of {total}</p>
      <AnimatePresence mode="wait">
        <motion.p key={stepIndex} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="min-h-[100px] font-[family-name:var(--font-display)] text-lg leading-relaxed">
          {step.text}
        </motion.p>
      </AnimatePresence>
      <div className="mt-6 flex items-center justify-between">
        <GhostButton onClick={() => (stepIndex === 0 ? onExit() : setStepIndex(stepIndex - 1))} className="flex items-center gap-1">
          <ChevronLeft size={15} /> {stepIndex === 0 ? 'Exit' : 'Back'}
        </GhostButton>
        {stepIndex < total - 1 ? (
          <PrimaryButton onClick={() => setStepIndex(stepIndex + 1)} className="flex items-center gap-1">Next Step <ChevronRight size={15} /></PrimaryButton>
        ) : (
          <PrimaryButton onClick={onExit} className="flex items-center gap-1"><Check size={15} /> Done</PrimaryButton>
        )}
      </div>
    </div>
  )
}

function RecipeFormModal({ open, onClose, recipe }) {
  const addRecipe = useStore((s) => s.addRecipe)
  const updateRecipe = useStore((s) => s.updateRecipe)
  const sections = useStore((s) => s.recipeSections || [])
  const [form, setForm] = useState(() => emptyRecipe())

  useEffect(() => {
    if (open) {
      setForm(recipe ? {
        ...emptyRecipe(),
        ...recipe,
        ingredients: [...(recipe.ingredients || [])],
        steps: [...(recipe.steps || [])],
        benefits: [...(recipe.benefits || [])],
      } : emptyRecipe())
    }
  }, [open, recipe])

  function save() {
    if (!form.title.trim()) return
    const payload = {
      ...form,
      prepMinutes: Number(form.prepMinutes) || 0,
      baseServings: Math.max(1, Number(form.baseServings) || 1),
      calories: Number(form.calories) || 0,
      protein: Number(form.protein) || 0,
      carbs: Number(form.carbs) || 0,
      fat: Number(form.fat) || 0,
      ingredients: form.ingredients.filter((i) => i.name.trim()),
      steps: form.steps.filter((s) => s.text.trim()),
      benefits: form.benefits.filter((b) => b.trim()),
    }
    if (recipe) updateRecipe(recipe.id, payload)
    else addRecipe(payload)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={recipe ? 'Edit Recipe' : 'New Recipe'} width="max-w-2xl" icon={recipe ? Pencil : Plus}>
      <div className="space-y-4">
        <Field label="Title"><input className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Recipe title" /></Field>
        <ImagePicker image={form.image} label="Recipe image" onChange={(image) => setForm({ ...form, image })} />
        <Field label="Icon & Color"><IconColorPicker value={{ icon: form.icon, color: form.color }} onChange={(v) => setForm({ ...form, ...v })} icons={RECIPE_ICONS} /></Field>
        <div className="grid gap-3 sm:grid-cols-4">
          <Field label="Cuisine"><input className={inputCls} value={form.cuisine} onChange={(e) => setForm({ ...form, cuisine: e.target.value })} placeholder="e.g. Italian" /></Field>
          <Field label="Section">
            <AppSelect value={form.sectionId} onChange={(sectionId) => setForm({ ...form, sectionId })} icon={FolderPlus} options={sectionOptions(sections.length ? sections : [{ id: 'sec-all', name: 'All Recipes', color: 'amber' }])} />
          </Field>
          <Field label="Prep"><NumberStepper value={form.prepMinutes} onChange={(prepMinutes) => setForm({ ...form, prepMinutes })} min={0} step={5} /></Field>
          <Field label="Servings"><NumberStepper value={form.baseServings} onChange={(baseServings) => setForm({ ...form, baseServings })} min={1} step={1} /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label="Calories"><NumberStepper value={form.calories} onChange={(calories) => setForm({ ...form, calories })} min={0} step={25} /></Field>
          <Field label="Protein g"><NumberStepper value={form.protein} onChange={(protein) => setForm({ ...form, protein })} min={0} step={5} /></Field>
          <Field label="Carbs g"><NumberStepper value={form.carbs} onChange={(carbs) => setForm({ ...form, carbs })} min={0} step={5} /></Field>
          <Field label="Fat g"><NumberStepper value={form.fat} onChange={(fat) => setForm({ ...form, fat })} min={0} step={5} /></Field>
        </div>

        <ListEditor label="Ingredients" items={form.ingredients} onChange={(items) => setForm({ ...form, ingredients: items })} renderRow={(item, update) => (
  <div className="grid flex-1 grid-cols-3 gap-2">    <input className={inputCls} placeholder="Name" value={item.name} onChange={(e) => update({ ...item, name: e.target.value })} />
    <input type="number" className={inputCls} placeholder="Amt" value={item.amount} onChange={(e) => update({ ...item, amount: Number(e.target.value) })} min={0} />
    <input className={inputCls} placeholder="Unit" value={item.unit || ''} onChange={(e) => update({ ...item, unit: e.target.value })} />
  </div>
)} newItem={() => ({ id: rid(), name: '', amount: 1, unit: '' })} />

        <ListEditor label="Steps" items={form.steps} onChange={(items) => setForm({ ...form, steps: items })} renderRow={(item, update) => (
          <textarea className={`${inputCls} flex-1`} rows={2} placeholder="Describe this step" value={item.text} onChange={(e) => update({ ...item, text: e.target.value })} />
        )} newItem={() => ({ id: rid(), text: '' })} />

        <ListEditor label="Body benefits" items={form.benefits} onChange={(items) => setForm({ ...form, benefits: items })} renderRow={(item, update) => (
          <input className={inputCls} placeholder="Example: supports hair freshness, digestion, energy" value={item} onChange={(e) => update(e.target.value)} />
        )} newItem={() => ''} />

        <Field label="Notes"><textarea className={inputCls} rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Optional notes" /></Field>
        <div className="flex justify-end gap-2 pt-2">
          <GhostButton onClick={onClose}>Cancel</GhostButton>
          <PrimaryButton onClick={save}>{recipe ? 'Save Changes' : 'Add Recipe'}</PrimaryButton>
        </div>
      </div>
    </Modal>
  )
}

export function ListEditor({ label, items, onChange, renderRow, newItem }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-medium text-[var(--color-ink-dim)]">{label}</span>
        <button onClick={() => onChange([...items, newItem()])} className="flex items-center gap-1 text-xs text-[var(--color-ink-dim)] hover:text-[var(--color-ink)]"><Plus size={12} /> Add</button>
      </div>
      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={item.id || idx} className="flex items-center gap-2">
            {renderRow(item, (updated) => onChange(items.map((it, i) => (i === idx ? updated : it))))}
            <button onClick={() => onChange(items.filter((_, i) => i !== idx))} className="shrink-0 text-[var(--color-ink-faint)] hover:text-[var(--color-rose)]"><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
    </div>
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
          <Image size={15} /> Choose image
          <input type="file" accept="image/*" className="hidden" onChange={(e) => readImage(e.target.files?.[0], onChange)} />
        </label>
        {image && <button onClick={() => onChange('')} className="text-xs text-[var(--color-ink-dim)] hover:text-[var(--color-rose)]">Remove</button>}
      </div>
    </Field>
  )
}

function IconColorPicker({ value, onChange, icons }) {
  return <IconPickerReal icons={icons} icon={value.icon} color={value.color} onChange={onChange} />
}

function emptyRecipe() {
  return {
    title: '', icon: 'UtensilsCrossed', color: 'amber', cuisine: '', sectionId: 'sec-all', prepMinutes: 20, baseServings: 2,
    calories: 0, protein: 0, carbs: 0, fat: 0, image: '', ingredients: [], steps: [], benefits: [], notes: '', rating: 0, favorite: false,
  }
}

function MealPlannerView() {
  const recipes = useStore((s) => s.recipes)
  const mealPlan = useStore((s) => s.mealPlan)
  const assignMeal = useStore((s) => s.assignMeal)
  const clearDay = useStore((s) => s.clearDay)
  const clearWeek = useStore((s) => s.clearWeek)
  const generateShoppingList = useStore((s) => s.generateShoppingList)
  const shoppingList = useStore((s) => s.shoppingList)
  const toggleShoppingItem = useStore((s) => s.toggleShoppingItem)
  const clearShoppingList = useStore((s) => s.clearShoppingList)
  const weekKey = getWeekKey()
  const week = mealPlan[weekKey] || {}
  const [assigning, setAssigning] = useState(null)

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm text-[var(--color-ink-dim)]"><CalendarDays size={15} /> Week {weekKey}</div>
        <div className="flex gap-2">
          <GhostButton onClick={() => clearWeek(weekKey)}>Clear Week</GhostButton>
          <PrimaryButton onClick={() => generateShoppingList(weekKey)} className="flex items-center gap-1.5"><ShoppingCart size={15} /> Generate Shopping List</PrimaryButton>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="grid min-w-[720px] grid-cols-7 gap-2">
          {DAYS.map((day, dayIndex) => (
            <motion.div key={day} whileHover={{ y: -2 }} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold">{day}</span>
                <button onClick={() => clearDay(weekKey, dayIndex)} className="text-[var(--color-ink-faint)] hover:text-[var(--color-rose)]"><Trash2 size={12} /></button>
              </div>
              <div className="space-y-1.5">
                {SLOTS.map((slot) => {
                  const val = week[dayIndex]?.[slot]
                  const recipe = recipes.find((r) => r.id === val)
                  const label = recipe ? recipe.title : val || null
                  return (
                    <button key={slot} onClick={() => setAssigning({ dayIndex, slot })} className="w-full rounded-lg border border-dashed border-[var(--color-border)] bg-[var(--color-surface-raised)]/50 px-2 py-1.5 text-left transition hover:bg-[var(--color-surface-hover)]">
                      <span className="block text-[10px] uppercase tracking-wide text-[var(--color-ink-faint)]">{slot}</span>
                      <span className="block truncate text-xs">{label || '-'}</span>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {shoppingList.length > 0 && (
        <div className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-[family-name:var(--font-display)] font-semibold"><ShoppingCart size={16} className={accent.text} /> Shopping List</h3>
            <button onClick={clearShoppingList} className="text-xs text-[var(--color-ink-dim)] hover:text-[var(--color-ink)]">Clear</button>
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {shoppingList.map((item) => (
              <div key={item.id} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-[var(--color-surface-hover)]">
                <Checkbox checked={item.checked} onChange={() => toggleShoppingItem(item.id)} />
                <span className={`flex-1 text-sm ${item.checked ? 'text-[var(--color-ink-faint)] line-through' : ''}`}>{item.name}</span>
                <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--color-ink-dim)] tabular">{round(item.amount)} {item.unit || ''}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <AssignSlotModal open={!!assigning} onClose={() => setAssigning(null)} recipes={recipes} onAssign={(value) => { assignMeal(weekKey, assigning.dayIndex, assigning.slot, value); setAssigning(null) }} />
    </div>
  )
}

function FoodListView() {
  const recipes = useStore((s) => s.recipes)
  const foodLists = useStore((s) => s.foodLists || [])
  const addFoodList = useStore((s) => s.addFoodList)
  const updateFoodList = useStore((s) => s.updateFoodList)
  const deleteFoodList = useStore((s) => s.deleteFoodList)
  const toggleFoodListItem = useStore((s) => s.toggleFoodListItem)
  const [editing, setEditing] = useState(null)

  function save(list) {
    if (list.id) updateFoodList(list.id, list)
    else addFoodList(list)
    setEditing(null)
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-[var(--color-ink-dim)]">Create buying lists, connect them to recipes, and check items as you buy them.</p>
        <PrimaryButton onClick={() => setEditing(emptyFoodList(recipes[0]?.id || ''))} className="flex items-center gap-1.5"><Plus size={15} /> New List</PrimaryButton>
      </div>
      {foodLists.length === 0 ? (
        <EmptyState icon={ShoppingCart} accentClass={accent.text} title="No food lists" message="Add a buying list or create one from a recipe." actionLabel="Add List" onAction={() => setEditing(emptyFoodList(recipes[0]?.id || ''))} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {foodLists.map((list) => {
            const recipe = recipes.find((r) => r.id === list.recipeId)
            const done = list.items.filter((i) => i.checked).length
            const total = list.items.length
            const complete = total > 0 && done === total
            return (
              <motion.div key={list.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -3 }} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="flex items-center gap-2 font-[family-name:var(--font-display)] font-semibold"><ShoppingCart size={16} className={(ACCENTS[list.color] || accent).text} /> {list.title}</h3>
                    <p className="mt-1 text-xs text-[var(--color-ink-dim)]">{recipe ? `Connected to ${recipe.title}` : 'Manual list'} · {done}/{total} bought</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => setEditing(list)} className="rounded-lg p-1.5 text-[var(--color-ink-dim)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-ink)]" title="Edit"><Pencil size={15} /></button>
                    <ConfirmButton onConfirm={() => deleteFoodList(list.id)} />
                  </div>
                </div>
                <ProgressBar value={done} max={Math.max(1, total)} tone={complete ? 'emerald' : 'amber'} height="h-1.5" className="mb-3" />
                {complete && (
                  <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mb-3 rounded-xl border border-[var(--color-emerald)]/40 bg-[var(--color-emerald-dim)]/45 p-3 text-sm text-[var(--color-emerald)]">
                    You can make this food recipe now.
                  </motion.div>
                )}
                <div className="space-y-1.5">
                  {list.items.map((item) => (
                    <div key={item.id} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-[var(--color-surface-hover)]">
                      <Checkbox checked={item.checked} onChange={() => toggleFoodListItem(list.id, item.id)} />
                      <span className={`flex-1 text-sm ${item.checked ? 'text-[var(--color-ink-faint)] line-through' : ''}`}>{item.name}</span>
                      <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--color-ink-dim)] tabular">{round(item.amount)} {item.unit || ''}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
      <FoodListModal open={!!editing} list={editing} recipes={recipes} onClose={() => setEditing(null)} onSave={save} />
    </div>
  )
}

function FoodListModal({ open, list, recipes, onClose, onSave }) {
  const [form, setForm] = useState(emptyFoodList(''))
  useEffect(() => {
    if (open && list) setForm({ ...list, items: [...(list.items || [])] })
  }, [open, list])

  const connectedRecipe = recipes.find((r) => r.id === form.recipeId)

  function useRecipeItems() {
    if (!connectedRecipe) return
    setForm({
      ...form,
      title: form.title || `${connectedRecipe.title} buying list`,
      color: connectedRecipe.color || 'amber',
      items: (connectedRecipe.ingredients || []).map((ing) => ({ id: rid(), name: ing.name, amount: ing.amount || 1, unit: ing.unit || '', checked: false })),
    })
  }

  return (
    <Modal open={open} onClose={onClose} title={form.id ? 'Edit Food List' : 'New Food List'} width="max-w-xl" icon={ShoppingCart}>
      <div className="space-y-4">
        <Field label="List name"><input className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <Field label="Connect recipe">
            <AppSelect
              value={form.recipeId || ''}
              onChange={(recipeId) => {
                const recipe = recipes.find((r) => r.id === recipeId)
                setForm({
                  ...form,
                  recipeId,
                  title: form.title || (recipe ? `${recipe.title} buying list` : form.title),
                  color: recipe?.color || form.color,
                  // connecting a recipe pulls its ingredients straight into the buying list
                  items: recipe ? (recipe.ingredients || []).map((ing) => ({ id: rid(), name: ing.name, amount: ing.amount || 1, unit: ing.unit || '', checked: false })) : form.items,
                })
              }}
              icon={UtensilsCrossed}
              placeholder="No recipe"
              options={[{ value: '', label: 'No recipe', icon: UtensilsCrossed }, ...recipes.map((r) => ({ value: r.id, label: r.title, icon: getIcon(r.icon), accentClass: (ACCENTS[r.color] || accent).text }))]}
            />
          </Field>
          <div className="flex items-end"><GhostButton onClick={useRecipeItems} className="flex items-center gap-1.5"><UtensilsCrossed size={15} /> Re-sync from recipe</GhostButton></div>
        </div>
        <ListEditor label="Buying items" items={form.items} onChange={(items) => setForm({ ...form, items })} renderRow={(item, update) => (
  <div className="grid flex-1 grid-cols-3 gap-2">    <input className={inputCls} placeholder="Item" value={item.name} onChange={(e) => update({ ...item, name: e.target.value })} />
    <input type="number" className={inputCls} placeholder="Amt" value={item.amount} onChange={(e) => update({ ...item, amount: Number(e.target.value) })} min={0} />
    <input className={inputCls} placeholder="Unit" value={item.unit || ''} onChange={(e) => update({ ...item, unit: e.target.value })} />
  </div>
)} newItem={() => ({ id: rid(), name: '', amount: 1, unit: '', checked: false })} />
        <div className="flex justify-end gap-2">
          <GhostButton onClick={onClose}>Cancel</GhostButton>
          <PrimaryButton onClick={() => form.title.trim() && onSave(form)}>Save List</PrimaryButton>
        </div>
      </div>
    </Modal>
  )
}

function SectionsView() {
  const sections = useStore((s) => s.recipeSections || [])
  const recipes = useStore((s) => s.recipes)
  const addRecipeSection = useStore((s) => s.addRecipeSection)
  const updateRecipeSection = useStore((s) => s.updateRecipeSection)
  const deleteRecipeSection = useStore((s) => s.deleteRecipeSection)
  const moveRecipeToSection = useStore((s) => s.moveRecipeToSection)
  const [draft, setDraft] = useState({ name: '', color: 'amber' })

  function addSection() {
    if (!draft.name.trim()) return
    addRecipeSection(draft)
    setDraft({ name: '', color: 'amber' })
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-lg font-semibold"><FolderPlus size={18} className={accent.text} /> Recipe groups</h3>
            <p className="mt-1 text-sm text-[var(--color-ink-dim)]">Make groups, color them, then move recipes with the picker on each recipe row.</p>
          </div>
          <span className="rounded-full bg-[var(--color-surface-raised)] px-3 py-1 text-xs text-[var(--color-ink-dim)]">{sections.length} section{sections.length === 1 ? '' : 's'}</span>
        </div>
        <div className="grid gap-3 md:grid-cols-[1fr_190px_170px]">
          <Field label="New group name"><input className={inputCls} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Family dinners" /></Field>
          <Field label="Color"><AppSelect value={draft.color} onChange={(color) => setDraft({ ...draft, color })} options={colorOptions()} /></Field>
          <div className="flex items-end"><PrimaryButton onClick={addSection} className="flex w-full items-center justify-center gap-2"><Plus size={15} /> Add Section</PrimaryButton></div>
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {sections.map((section) => {
          const a = ACCENTS[section.color] || accent
          const contained = recipes.filter((r) => r.sectionId === section.id)
          return (
            <motion.div key={section.id} layout whileHover={{ y: -3 }} className="overflow-visible rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <span className={`h-3 w-3 shrink-0 rounded-full ${a.bg}`} />
                  <input className={`${inputCls} font-medium`} value={section.name} onChange={(e) => updateRecipeSection(section.id, { name: e.target.value })} />
                </div>
                {section.id !== 'sec-all' && <ConfirmButton onConfirm={() => deleteRecipeSection(section.id)} />}
              </div>
              <p className={`mb-3 text-xs font-medium ${a.text}`}>{contained.length} recipe{contained.length === 1 ? '' : 's'} in this group</p>
              <div className="space-y-2">
                {contained.length === 0 && <p className="rounded-xl border border-dashed border-[var(--color-border)] p-3 text-sm text-[var(--color-ink-faint)]">No recipes here yet.</p>}
                {contained.map((r) => (
                  <div key={r.id} className="flex items-center gap-2 rounded-lg bg-[var(--color-surface-raised)] p-2">
                    <span className="min-w-0 flex-1 truncate text-sm">{r.title}</span>
                    <AppSelect className="w-44" value={r.sectionId || 'sec-all'} onChange={(nextSectionId) => moveRecipeToSection(r.id, nextSectionId)} options={sectionOptions(sections)} />
                  </div>
                ))}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

function HealthView() {
  const recipes = useStore((s) => s.recipes)
  const totalCalories = recipes.reduce((sum, r) => sum + (r.calories || 0), 0)
  const avgCalories = recipes.length ? Math.round(totalCalories / recipes.length) : 0
  const avgProtein = recipes.length ? Math.round(recipes.reduce((sum, r) => sum + (r.protein || 0), 0) / recipes.length) : 0
  const highProtein = [...recipes].sort((a, b) => (b.protein || 0) - (a.protein || 0))[0]
  const fastMeal = [...recipes].sort((a, b) => (a.prepMinutes || 0) - (b.prepMinutes || 0))[0]
  const lowCal = [...recipes].filter((r) => r.calories).sort((a, b) => a.calories - b.calories)[0]
  const benefits = recipes.flatMap((r) => r.benefits || [])
  const focus = [
    { icon: HeartPulse, title: 'Heart', value: benefits.filter((b) => /heart|omega|salmon/i.test(b)).length },
    { icon: Sparkles, title: 'Hair/Skin', value: benefits.filter((b) => /hair|skin|fresh/i.test(b)).length },
    { icon: Zap, title: 'Energy', value: benefits.filter((b) => /energy|carb|full/i.test(b)).length },
    { icon: ShieldCheck, title: 'Recovery', value: benefits.filter((b) => /protein|muscle|repair/i.test(b)).length },
  ]

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <motion.div whileHover={{ y: -3 }} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <h3 className="mb-4 flex items-center gap-2 font-[family-name:var(--font-display)] text-lg font-semibold"><HeartPulse size={18} className="text-[var(--color-rose)]" /> Health snapshot</h3>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            <Metric label="Avg calories" value={avgCalories} />
            <Metric label="Avg protein" value={`${avgProtein}g`} />
            <Metric label="Recipes" value={recipes.length} />
            <Metric label="Benefits" value={benefits.length} />
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Idea icon={Apple} title="Light choice" value={lowCal ? `${lowCal.title} has ${lowCal.calories} calories.` : 'Add calories to recipes for lighter suggestions.'} />
            <Idea icon={ShieldCheck} title="Protein choice" value={highProtein ? `${highProtein.title} has ${highProtein.protein || 0}g protein.` : 'Add protein to recipes for recovery suggestions.'} />
            <Idea icon={ClipboardList} title="Fast prep" value={fastMeal ? `${fastMeal.title} is ready in ${fastMeal.prepMinutes || 0} minutes.` : 'Add prep minutes to unlock planning suggestions.'} />
            <Idea icon={Zap} title="Energy balance" value={recipes.length ? 'Use carbs, protein, and benefits together to choose meals for the day.' : 'Add a recipe to start health planning.'} />
          </div>
        </motion.div>
        <motion.div whileHover={{ y: -3 }} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <h3 className="mb-4 flex items-center gap-2 font-[family-name:var(--font-display)] text-lg font-semibold"><Wand2 size={18} className="text-[var(--color-sky)]" /> Body focus</h3>
          <div className="space-y-2">
            {focus.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="flex items-center justify-between rounded-xl bg-[var(--color-surface-raised)] p-3">
                  <span className="flex items-center gap-2 text-sm"><Icon size={16} className={accent.text} /> {item.title}</span>
                  <span className="rounded-full bg-[var(--color-surface-hover)] px-2 py-0.5 text-xs text-[var(--color-ink-dim)]">{item.value}</span>
                </div>
              )
            })}
          </div>
        </motion.div>
      </div>
      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <h3 className="mb-3 flex items-center gap-2 font-[family-name:var(--font-display)] text-lg font-semibold"><Sparkles size={18} className={accent.text} /> Body improvements</h3>
        <div className="flex flex-wrap gap-2">
          {(benefits.length ? benefits : ['Add body benefits while editing recipes.']).map((b, i) => (
            <motion.span key={`${b}-${i}`} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.02 }} className="rounded-full bg-[var(--color-surface-raised)] px-3 py-1.5 text-xs text-[var(--color-ink-dim)]">
              {b}
            </motion.span>
          ))}
        </div>
      </div>
    </div>
  )
}

function Idea({ icon: Icon, title, value }) {
  return (
    <div className="flex gap-3 rounded-xl bg-[var(--color-surface-raised)] p-3">
      <Icon size={17} className={accent.text} />
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-xs text-[var(--color-ink-dim)]">{value}</p>
      </div>
    </div>
  )
}

function AssignSlotModal({ open, onClose, recipes, onAssign }) {
  const [custom, setCustom] = useState('')
  return (
    <Modal open={open} onClose={onClose} title="Assign Meal" width="max-w-sm" icon={CalendarDays}>
      <div className="max-h-64 space-y-3 overflow-y-auto">
        {recipes.map((r) => {
          const Icon = getIcon(r.icon)
          const a = ACCENTS[r.color] || ACCENTS.amber
          return (
            <button key={r.id} onClick={() => onAssign(r.id)} className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition hover:bg-[var(--color-surface-hover)]">
              <RecipeThumb image={r.image} icon={Icon} accent={a} />
              <span className="text-sm">{r.title}</span>
            </button>
          )
        })}
      </div>
      <div className="mt-3 flex gap-2 border-t border-[var(--color-border)] pt-3">
        <input className={inputCls} placeholder="Or type a custom meal..." value={custom} onChange={(e) => setCustom(e.target.value)} />
        <PrimaryButton onClick={() => custom.trim() && onAssign(custom.trim())}>Set</PrimaryButton>
      </div>
    </Modal>
  )
}

function MoveRecipeModal({ recipe, sections, onClose, onMove }) {
  return (
    <Modal open={!!recipe} onClose={onClose} title={`Move ${recipe?.title || 'recipe'}`} width="max-w-sm" icon={MoveRight}>
      <div className="space-y-2">
        {sections.map((section) => (
          <button key={section.id} onClick={() => onMove(section.id)} className="flex w-full items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-3 text-left hover:bg-[var(--color-surface-hover)]">
            <span>{section.name}</span>
            <MoveRight size={15} className={(ACCENTS[section.color] || accent).text} />
          </button>
        ))}
      </div>
    </Modal>
  )
}

function ContextPanel({ panel, onClose }) {
  if (!panel) return null
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      className="fixed z-[90] w-64 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-2 shadow-2xl shadow-black/50"
      style={{ left: panel.x, top: panel.y }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="mb-1 flex items-center gap-2 px-2 py-1.5">
        {panel.Icon && <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--color-amber-dim)] text-[var(--color-amber)]"><panel.Icon size={15} /></span>}
        <p className="min-w-0 flex-1 truncate font-[family-name:var(--font-display)] text-sm font-semibold text-[#EDE9F5]" style={{ color: '#EDE9F5' }}>{panel.title}</p>
      </div>
      {panel.actions.map((action) => {
        const Icon = action.icon
        return (
          <button key={action.label} onClick={() => { action.onClick(); onClose() }} className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition hover:bg-[var(--color-surface-hover)] ${action.danger ? 'text-[var(--color-rose)]' : 'text-[var(--color-ink)]'}`}>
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
    const width = 260
    const height = 320
    setPanel({
      x: Math.max(12, Math.min(e.clientX || 16, window.innerWidth - width - 12)),
      y: Math.max(12, Math.min(e.clientY || 16, window.innerHeight - height - 12)),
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

function emptyFoodList(recipeId) {
  return { title: '', recipeId, color: 'amber', items: [{ id: rid(), name: '', amount: 1, unit: '', checked: false }] }
}

function sectionOptions(sections) {
  return sections.map((section) => ({
    value: section.id,
    label: section.name,
    icon: FolderPlus,
    accentClass: (ACCENTS[section.color] || accent).text,
  }))
}

function colorOptions() {
  return Object.keys(ACCENTS).map((color) => ({
    value: color,
    label: color,
    dotClass: ACCENTS[color].bg,
  }))
}

function readImage(file, onChange) {
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => onChange(reader.result)
  reader.readAsDataURL(file)
}

function rid() {
  return Math.random().toString(36).slice(2, 9)
}

function round(n) {
  return Math.round(Number(n || 0) * 100) / 100
}
