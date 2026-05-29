const PROFILE_KEY = 'trace_profile'
const EXPENSES_KEY = 'trace_expenses'

export function getProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
}

export function getExpenses() {
  try {
    const raw = localStorage.getItem(EXPENSES_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveExpense(expense) {
  const expenses = getExpenses()
  expenses.unshift(expense)
  localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses))
}

export function deleteExpense(id) {
  const expenses = getExpenses().filter(e => e.id !== id)
  localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses))
}

export function clearAll() {
  localStorage.removeItem(PROFILE_KEY)
  localStorage.removeItem(EXPENSES_KEY)
}

export function seedSampleData() {
  const existing = getExpenses()
  if (existing.length > 0) return

  const now = new Date()
  const day = (offset) => {
    const d = new Date(now)
    d.setDate(d.getDate() - offset)
    return d.toISOString().split('T')[0]
  }

  const samples = [
    { id: 's1', date: day(0), merchant: 'Starbucks', total: 6.50, category: 'Coffee', necessityScore: 'easily_cut', items: [{ name: 'Caramel Latte', price: 6.50 }] },
    { id: 's2', date: day(0), merchant: 'Whole Foods', total: 47.30, category: 'Groceries', necessityScore: 'essential', items: [{ name: 'Weekly Groceries', price: 47.30 }] },
    { id: 's3', date: day(1), merchant: "McDonald's", total: 12.80, category: 'Dining Out', necessityScore: 'could_reduce', items: [{ name: 'Big Mac Meal', price: 12.80 }] },
    { id: 's4', date: day(1), merchant: 'Shell Gas Station', total: 45.00, category: 'Gas', necessityScore: 'essential', items: [{ name: 'Fuel', price: 45.00 }] },
    { id: 's5', date: day(2), merchant: 'Netflix', total: 15.99, category: 'Subscriptions', necessityScore: 'could_reduce', items: [{ name: 'Monthly Plan', price: 15.99 }] },
    { id: 's6', date: day(2), merchant: 'Starbucks', total: 7.20, category: 'Coffee', necessityScore: 'easily_cut', items: [{ name: 'Frappuccino', price: 7.20 }] },
    { id: 's7', date: day(3), merchant: 'Chipotle', total: 11.50, category: 'Dining Out', necessityScore: 'could_reduce', items: [{ name: 'Burrito Bowl', price: 11.50 }] },
    { id: 's8', date: day(4), merchant: 'Target', total: 68.40, category: 'Shopping', necessityScore: 'could_reduce', items: [{ name: 'Misc Items', price: 68.40 }] },
    { id: 's9', date: day(4), merchant: 'Dunkin\'', total: 5.80, category: 'Coffee', necessityScore: 'easily_cut', items: [{ name: 'Coffee + Donut', price: 5.80 }] },
    { id: 's10', date: day(5), merchant: 'CVS Pharmacy', total: 23.60, category: 'Health', necessityScore: 'essential', items: [{ name: 'Medicine', price: 23.60 }] },
    { id: 's11', date: day(6), merchant: 'Spotify', total: 9.99, category: 'Subscriptions', necessityScore: 'could_reduce', items: [{ name: 'Premium Plan', price: 9.99 }] },
    { id: 's12', date: day(7), merchant: 'Uber Eats', total: 34.20, category: 'Dining Out', necessityScore: 'easily_cut', items: [{ name: 'Food Delivery', price: 34.20 }] },
    { id: 's13', date: day(8), merchant: 'Amazon', total: 29.99, category: 'Shopping', necessityScore: 'could_reduce', items: [{ name: 'Online Order', price: 29.99 }] },
    { id: 's14', date: day(9), merchant: 'Trader Joe\'s', total: 38.70, category: 'Groceries', necessityScore: 'essential', items: [{ name: 'Groceries', price: 38.70 }] },
  ]

  localStorage.setItem(EXPENSES_KEY, JSON.stringify(samples))
}
