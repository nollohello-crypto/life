import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

const todayISO = () => new Date().toISOString().slice(0, 10)

export function getWeekKey(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = (d.getUTCDay() + 6) % 7
  d.setUTCDate(d.getUTCDate() - dayNum + 3)
  const firstThursday = new Date(Date.UTC(d.getUTCFullYear(), 0, 4))
  const week = 1 + Math.round(((d - firstThursday) / 86400000 - 3 + ((firstThursday.getUTCDay() + 6) % 7)) / 7)
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}

const seedRecipes = [
  {
    id: 'r1', title: 'Koshari', icon: 'Wheat', color: 'amber', cuisine: 'Egyptian', sectionId: 'sec-egyptian', prepMinutes: 45, baseServings: 4,
    calories: 620, protein: 19, carbs: 105, fat: 14, image: '',
    ingredients: [
      { id: 'i1', name: 'Rice', amount: 2, unit: 'cup' },
      { id: 'i2', name: 'Brown lentils', amount: 1, unit: 'cup' },
      { id: 'i3', name: 'Macaroni', amount: 2, unit: 'cup' },
      { id: 'i4', name: 'Crispy fried onions', amount: 1, unit: 'cup' },
      { id: 'i5', name: 'Tomato sauce', amount: 2, unit: 'cup' },
    ],
    steps: [
      { id: 's1', text: 'Cook rice, lentils, and macaroni separately.' },
      { id: 's2', text: 'Make the tangy tomato sauce with garlic and vinegar.' },
      { id: 's3', text: 'Layer rice, lentils, and macaroni in a bowl.' },
      { id: 's4', text: 'Top with sauce and crispy onions, then serve.' },
    ],
    benefits: ['Steady energy from complex carbs', 'Iron support from lentils', 'Comfort meal for busy nights'],
    notes: 'A weeknight favorite — leftovers reheat well.',
  },
  {
    id: 'r2', title: 'Lemon Garlic Salmon', icon: 'Fish', color: 'sky', cuisine: 'Mediterranean', sectionId: 'sec-high-protein', prepMinutes: 25, baseServings: 2,
    calories: 430, protein: 39, carbs: 8, fat: 27, image: '',
    ingredients: [
      { id: 'i1', name: 'Salmon fillets', amount: 2, unit: null },
      { id: 'i2', name: 'Lemon', amount: 1, unit: null },
      { id: 'i3', name: 'Garlic cloves', amount: 3, unit: null },
      { id: 'i4', name: 'Olive oil', amount: 2, unit: 'tbsp' },
    ],
    steps: [
      { id: 's1', text: 'Marinate salmon in lemon, garlic, and oil for 10 minutes.' },
      { id: 's2', text: 'Sear skin-side down until crisp.' },
      { id: 's3', text: 'Flip and finish in the oven until flaky.' },
    ],
    benefits: ['Omega-3 support for skin and hair', 'High protein for muscle repair', 'Supports heart health'],
    notes: '',
  },
  {
    id: 'r3', title: 'Spiced Chickpea Salad', icon: 'Salad', color: 'emerald', cuisine: 'Vegetarian', sectionId: 'sec-fast', prepMinutes: 15, baseServings: 3,
    calories: 360, protein: 16, carbs: 45, fat: 13, image: '',
    ingredients: [
      { id: 'i1', name: 'Chickpeas', amount: 2, unit: 'cup' },
      { id: 'i2', name: 'Cucumber', amount: 1, unit: null },
      { id: 'i3', name: 'Red onion', amount: 0.5, unit: null },
      { id: 'i4', name: 'Cumin', amount: 1, unit: 'tsp' },
    ],
    steps: [
      { id: 's1', text: 'Chop cucumber and onion.' },
      { id: 's2', text: 'Toss everything with cumin, oil, and lemon juice.' },
      { id: 's3', text: 'Chill for 10 minutes before serving.' },
    ],
    benefits: ['Fiber for digestion', 'Plant protein for steady fullness', 'Hydrating vegetables for skin freshness'],
    notes: 'Great meal-prep lunch.',
  },
]

const seedRecipeSections = [
  { id: 'sec-all', name: 'All Recipes', color: 'amber' },
  { id: 'sec-egyptian', name: 'Egyptian Favorites', color: 'amber' },
  { id: 'sec-high-protein', name: 'High Protein', color: 'sky' },
  { id: 'sec-fast', name: 'Fast Meals', color: 'emerald' },
]

const seedFoodLists = [
  {
    id: 'fl1',
    title: 'Koshari market run',
    recipeId: 'r1',
    color: 'amber',
    createdAt: todayISO(),
    items: [
      { id: 'fli1', name: 'Rice', amount: 2, unit: 'cup', checked: false },
      { id: 'fli2', name: 'Brown lentils', amount: 1, unit: 'cup', checked: false },
      { id: 'fli3', name: 'Crispy fried onions', amount: 1, unit: 'cup', checked: false },
    ],
  },
]

const seedCategories = [
  { id: 'c1', name: 'Groceries', color: 'emerald', monthlyBudget: 500 },
  { id: 'c2', name: 'Transport', color: 'sky', monthlyBudget: 150 },
  { id: 'c3', name: 'Entertainment', color: 'violet', monthlyBudget: 100 },
  { id: 'c4', name: 'Dining Out', color: 'amber', monthlyBudget: 200 },
  { id: 'c5', name: 'Subscriptions', color: 'ember', monthlyBudget: 60 },
]

function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

const seedTransactions = [
  { id: 't1', amount: 64.2, type: 'expense', categoryId: 'c1', date: daysAgo(2), note: 'Weekly groceries' },
  { id: 't2', amount: 18.5, type: 'expense', categoryId: 'c2', date: daysAgo(3), note: 'Gas' },
  { id: 't3', amount: 32, type: 'expense', categoryId: 'c4', date: daysAgo(5), note: 'Dinner out' },
  { id: 't4', amount: 15.99, type: 'expense', categoryId: 'c3', date: daysAgo(6), note: 'Movie tickets' },
  { id: 't5', amount: 2400, type: 'income', categoryId: 'c1', date: daysAgo(10), note: 'Paycheck' },
]

const seedSubscriptions = [
  { id: 'sub1', name: 'Streaming Plus', amount: 15.99, cycle: 'monthly', nextRenewal: daysAgo(-4), categoryId: 'c5' },
  { id: 'sub2', name: 'Cloud Storage', amount: 9.99, cycle: 'monthly', nextRenewal: daysAgo(-18), categoryId: 'c5' },
  { id: 'sub3', name: 'Design Software', amount: 120, cycle: 'yearly', nextRenewal: daysAgo(-60), categoryId: 'c5' },
]

const seedBooks = [
  { id: 'b1', title: 'The Midnight Library', author: 'Matt Haig', icon: 'Sparkles', color: 'violet', totalPages: 304, currentPage: 180, status: 'reading', rating: 0, tags: ['Fiction'], startDate: daysAgo(9), finishDate: null, coverImage: '', pages: [], notes: 'Add page images to read this book inside Life Deck.', sessions: [{ date: daysAgo(1), pagesRead: 22 }, { date: daysAgo(3), pagesRead: 30 }] },
  { id: 'b2', title: 'Atomic Habits', author: 'James Clear', icon: 'Compass', color: 'amber', totalPages: 320, currentPage: 320, status: 'finished', rating: 5, tags: ['Non-fiction'], startDate: daysAgo(40), finishDate: daysAgo(20), coverImage: '', pages: [], notes: '', sessions: [] },
  { id: 'b3', title: 'Project Hail Mary', author: 'Andy Weir', icon: 'Rocket', color: 'sky', totalPages: 476, currentPage: 0, status: 'want-to-read', rating: 0, tags: ['Sci-Fi'], startDate: null, finishDate: null, coverImage: '', pages: [], notes: '', sessions: [] },
]

const seedExerciseLibrary = [
  { id: 'e1', name: 'Bench Press', kind: 'strength' },
  { id: 'e2', name: 'Squat', kind: 'strength' },
  { id: 'e3', name: 'Deadlift', kind: 'strength' },
  { id: 'e4', name: 'Running', kind: 'cardio' },
]

const seedSessions = [
  {
    id: 'ws1', date: daysAgo(1), name: 'Push Day',
    exercises: [
      { exerciseId: 'e1', kind: 'strength', sets: [{ id: 'x1', weight: 60, reps: 8 }, { id: 'x2', weight: 65, reps: 6 }, { id: 'x3', weight: 65, reps: 6 }] },
    ],
  },
  {
    id: 'ws2', date: daysAgo(4), name: 'Leg Day',
    exercises: [
      { exerciseId: 'e2', kind: 'strength', sets: [{ id: 'x1', weight: 80, reps: 8 }, { id: 'x2', weight: 85, reps: 6 }] },
      { exerciseId: 'e3', kind: 'strength', sets: [{ id: 'x1', weight: 100, reps: 5 }] },
    ],
  },
  {
    id: 'ws3', date: daysAgo(8), name: 'Morning Run',
    exercises: [
      { exerciseId: 'e4', kind: 'cardio', sets: [{ id: 'x1', durationSec: 1800, distanceKm: 5 }] },
    ],
  },
]

const emptyDeckData = () => ({
  recipes: [],
  recipeSections: [{ id: 'sec-all', name: 'All Recipes', color: 'amber' }],
  mealPlan: {},
  shoppingList: [],
  foodLists: [],
  exerciseLibrary: [],
  sessions: [],
  categories: [],
  transactions: [],
  subscriptions: [],
  books: [],
})

export const useStore = create(
  persist(
    (set, get) => ({
      // ---------- Shared UI ----------
      toasts: [],
      celebration: false,
      settings: { accent: 'violet', currency: '$' },
      authUser: null,
      users: [],

      pushToast: (message, tone = 'default') => {
        const id = uid()
        set((s) => ({ toasts: [...s.toasts, { id, message, tone }] }))
        setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3200)
      },
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
      fireCelebration: () => {
        set({ celebration: true })
        setTimeout(() => set({ celebration: false }), 1800)
      },
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      signUp: ({ name, email, password }) => {
        const cleanEmail = email.trim().toLowerCase()
        if (!cleanEmail || !password || get().users.some((u) => u.email === cleanEmail)) return false
        const user = { id: uid(), name: name.trim() || 'Life Deck User', email: cleanEmail, password }
        set((s) => ({ users: [...s.users, user], authUser: { id: user.id, name: user.name, email: user.email } }))
        get().pushToast('Welcome to Life Deck', 'success')
        return true
      },
      signIn: ({ email, password }) => {
        const cleanEmail = email.trim().toLowerCase()
        const user = get().users.find((u) => u.email === cleanEmail && u.password === password)
        if (!user) return false
        set({ authUser: { id: user.id, name: user.name, email: user.email } })
        get().pushToast('Signed in')
        return true
      },
      signOut: () => set({ authUser: null }),
      updateProfile: (patch) => set((s) => {
        if (!s.authUser) return {}
        const nextUser = { ...s.authUser, ...patch }
        return {
          authUser: nextUser,
          users: s.users.map((u) => (u.id === s.authUser.id ? { ...u, ...patch } : u)),
        }
      }),

      // ---------- Recipes & Meal Plan ----------
      recipes: seedRecipes,
      recipeSections: seedRecipeSections,
      mealPlan: {},
      shoppingList: [],
      foodLists: seedFoodLists,

      addRecipe: (recipe) => set((s) => ({ recipes: [{ id: uid(), ...recipe }, ...s.recipes] })),
      updateRecipe: (id, patch) => set((s) => ({ recipes: s.recipes.map((r) => (r.id === id ? { ...r, ...patch } : r)) })),
      deleteRecipe: (id) => set((s) => ({ recipes: s.recipes.filter((r) => r.id !== id) })),
      addRecipeSection: (section) => set((s) => ({ recipeSections: [...s.recipeSections, { id: uid(), ...section }] })),
      updateRecipeSection: (id, patch) => set((s) => ({ recipeSections: s.recipeSections.map((sec) => (sec.id === id ? { ...sec, ...patch } : sec)) })),
      deleteRecipeSection: (id) => set((s) => ({
        recipeSections: s.recipeSections.filter((sec) => sec.id !== id),
        recipes: s.recipes.map((r) => (r.sectionId === id ? { ...r, sectionId: 'sec-all' } : r)),
      })),
      moveRecipeToSection: (recipeId, sectionId) => set((s) => ({ recipes: s.recipes.map((r) => (r.id === recipeId ? { ...r, sectionId } : r)) })),

      assignMeal: (weekKey, dayIndex, slot, value) => set((s) => {
        const week = s.mealPlan[weekKey] || {}
        const day = week[dayIndex] || {}
        return { mealPlan: { ...s.mealPlan, [weekKey]: { ...week, [dayIndex]: { ...day, [slot]: value } } } }
      }),
      clearDay: (weekKey, dayIndex) => set((s) => {
        const week = { ...(s.mealPlan[weekKey] || {}) }
        delete week[dayIndex]
        return { mealPlan: { ...s.mealPlan, [weekKey]: week } }
      }),
      clearWeek: (weekKey) => set((s) => ({ mealPlan: { ...s.mealPlan, [weekKey]: {} } })),

      generateShoppingList: (weekKey) => {
        const { mealPlan, recipes } = get()
        const week = mealPlan[weekKey] || {}
        const agg = new Map()
        Object.values(week).forEach((day) => {
          ;['breakfast', 'lunch', 'dinner'].forEach((slot) => {
            const val = day?.[slot]
            if (!val) return
            const recipe = recipes.find((r) => r.id === val)
            if (!recipe) return
            recipe.ingredients.forEach((ing) => {
              const key = `${ing.name.toLowerCase()}__${ing.unit || ''}`
              const existing = agg.get(key)
              if (existing) {
                existing.amount += ing.amount
                if (!existing.fromRecipeIds.includes(recipe.id)) existing.fromRecipeIds.push(recipe.id)
              } else {
                agg.set(key, { id: uid(), name: ing.name, amount: ing.amount, unit: ing.unit, checked: false, fromRecipeIds: [recipe.id] })
              }
            })
          })
        })
        set({ shoppingList: Array.from(agg.values()) })
        get().pushToast('Shopping list generated')
      },
      toggleShoppingItem: (id) => set((s) => ({ shoppingList: s.shoppingList.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i)) })),
      clearShoppingList: () => set({ shoppingList: [] }),
      addFoodList: (list) => set((s) => ({ foodLists: [{ id: uid(), createdAt: todayISO(), ...list }, ...s.foodLists] })),
      updateFoodList: (id, patch) => set((s) => ({ foodLists: s.foodLists.map((l) => (l.id === id ? { ...l, ...patch } : l)) })),
      deleteFoodList: (id) => set((s) => ({ foodLists: s.foodLists.filter((l) => l.id !== id) })),
      toggleFoodListItem: (listId, itemId) => {
        let completed = false
        set((s) => ({
          foodLists: s.foodLists.map((list) => {
            if (list.id !== listId) return list
            const items = list.items.map((item) => (item.id === itemId ? { ...item, checked: !item.checked } : item))
            completed = items.length > 0 && items.every((item) => item.checked)
            return { ...list, items }
          }),
        }))
        if (completed) {
          get().fireCelebration()
          get().pushToast('All items bought - you can make this recipe now', 'success')
        }
      },
      makeFoodListFromRecipe: (recipeId) => {
        const recipe = get().recipes.find((r) => r.id === recipeId)
        if (!recipe) return
        get().addFoodList({
          title: `${recipe.title} buying list`,
          recipeId,
          color: recipe.color || 'amber',
          items: recipe.ingredients.map((ing) => ({ id: uid(), name: ing.name, amount: ing.amount, unit: ing.unit || '', checked: false })),
        })
        get().pushToast('Food list created from recipe')
      },

      // ---------- Workouts ----------
      exerciseLibrary: seedExerciseLibrary,
      sessions: seedSessions,

      addExerciseToLibrary: (name, kind) => {
        const existing = get().exerciseLibrary.find((e) => e.name.toLowerCase() === name.toLowerCase())
        if (existing) return existing.id
        const id = uid()
        set((s) => ({ exerciseLibrary: [...s.exerciseLibrary, { id, name, kind }] }))
        return id
      },
      addSession: (session) => set((s) => ({ sessions: [{ id: uid(), ...session }, ...s.sessions] })),
      updateSession: (id, patch) => set((s) => ({ sessions: s.sessions.map((w) => (w.id === id ? { ...w, ...patch } : w)) })),
      deleteSession: (id) => set((s) => ({ sessions: s.sessions.filter((w) => w.id !== id) })),

      // ---------- Budget ----------
      categories: seedCategories,
      transactions: seedTransactions,
      subscriptions: seedSubscriptions,

      addCategory: (cat) => set((s) => ({ categories: [...s.categories, { id: uid(), ...cat }] })),
      updateCategory: (id, patch) => set((s) => ({ categories: s.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
      deleteCategory: (id) => set((s) => ({ categories: s.categories.filter((c) => c.id !== id) })),

      addTransaction: (tx) => set((s) => ({ transactions: [{ id: uid(), ...tx }, ...s.transactions] })),
      deleteTransaction: (id) => set((s) => ({ transactions: s.transactions.filter((t) => t.id !== id) })),

      addSubscription: (sub) => set((s) => ({ subscriptions: [{ id: uid(), ...sub }, ...s.subscriptions] })),
      updateSubscription: (id, patch) => set((s) => ({ subscriptions: s.subscriptions.map((sub) => (sub.id === id ? { ...sub, ...patch } : sub)) })),
      deleteSubscription: (id) => set((s) => ({ subscriptions: s.subscriptions.filter((sub) => sub.id !== id) })),

      // ---------- Reading ----------
      books: seedBooks,

      addBook: (book) => set((s) => ({ books: [{ id: uid(), ...book }, ...s.books] })),
      updateBook: (id, patch) => set((s) => ({ books: s.books.map((b) => (b.id === id ? { ...b, ...patch } : b)) })),
      deleteBook: (id) => set((s) => ({ books: s.books.filter((b) => b.id !== id) })),
      logPages: (id, pages) => set((s) => ({
        books: s.books.map((b) => {
          if (b.id !== id) return b
          const currentPage = Math.min(b.totalPages, b.currentPage + pages)
          return { ...b, currentPage, sessions: [...b.sessions, { date: todayISO(), pagesRead: pages }] }
        }),
      })),
      finishBook: (id, rating) => {
        set((s) => ({
          books: s.books.map((b) => (b.id === id ? { ...b, status: 'finished', rating, finishDate: todayISO(), currentPage: b.totalPages } : b)),
        }))
        get().fireCelebration()
        get().pushToast('Book finished')
      },
      moveBookStatus: (id, status) => set((s) => ({
        books: s.books.map((b) => {
          if (b.id !== id) return b
          const patch = { status }
          if (status === 'reading' && !b.startDate) patch.startDate = todayISO()
          return { ...b, ...patch }
        }),
      })),

      // ---------- Global ----------
      exportData: () => {
        const s = get()
        const { toasts: _toasts, celebration: _celebration, pushToast: _pushToast, dismissToast: _dismissToast, fireCelebration: _fireCelebration, ...data } = s
        return JSON.stringify(data, null, 2)
      },
      importData: (json) => {
        try {
          const data = JSON.parse(json)
          set(data)
          get().pushToast('Data imported')
          return true
        } catch {
          return false
        }
      },
      resetAll: () => {
        set({
          recipes: seedRecipes, recipeSections: seedRecipeSections, mealPlan: {}, shoppingList: [], foodLists: seedFoodLists,
          exerciseLibrary: seedExerciseLibrary, sessions: seedSessions,
          categories: seedCategories, transactions: seedTransactions, subscriptions: seedSubscriptions,
          books: seedBooks,
          settings: { accent: 'violet', currency: '$' },
          authUser: null, users: [],
        })
      },
    }),
    {
      name: 'life-deck-storage',
      partialize: (s) => {
        const { toasts: _toasts, celebration: _celebration, ...rest } = s
        return rest
      },
    }
  )
)
