import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Trash2, X, Receipt } from 'lucide-react'
import { getExpenses, deleteExpense } from '../utils/storage'
import { getCategoryMeta, NECESSITY_LABELS } from '../utils/categorizer'

const FILTER_OPTIONS = [
  { key: 'all',          label: 'All' },
  { key: 'essential',    label: '✅ Essential' },
  { key: 'could_reduce', label: '⚠️ Reduce' },
  { key: 'easily_cut',   label: '✂️ Cut Now' },
]

function groupByDate(expenses) {
  const now  = new Date()
  const today     = now.toISOString().split('T')[0]
  const yesterday = new Date(new Date().setDate(now.getDate() - 1)).toISOString().split('T')[0]
  const groups = {}
  expenses.forEach(e => {
    let label = e.date === today     ? 'Today'
              : e.date === yesterday ? 'Yesterday'
              : new Date(e.date).toLocaleDateString('default', { weekday: 'long', month: 'short', day: 'numeric' })
    if (!groups[label]) groups[label] = []
    groups[label].push(e)
  })
  return groups
}

const necColors = { essential: '#00D4A0', could_reduce: '#F59E0B', easily_cut: '#FF6B6B' }
const necBgs    = { essential: 'rgba(0,212,160,0.1)', could_reduce: 'rgba(245,158,11,0.1)', easily_cut: 'rgba(255,107,107,0.1)' }

/* ── Receipt-paper card ──────────────────────────────────── */
function ReceiptCard({ expense, onDelete }) {
  const meta     = getCategoryMeta(expense.category)
  const necColor = necColors[expense.necessityScore] || '#6B7280'
  const necBg    = necBgs[expense.necessityScore]    || 'rgba(107,114,128,0.1)'

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 60, height: 0, marginBottom: 0 }}
      transition={{ duration: 0.25 }}
      className="relative overflow-hidden rounded-2xl"
      style={{ background: 'rgba(17,17,35,0.8)', border: '1px solid rgba(255,255,255,0.07)' }}
    >
      {/* left accent strip */}
      <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl" style={{ background: meta.color }} />

      {/* dashed divider line (receipt aesthetic) */}
      <div className="absolute left-5 right-5 bottom-12 h-px"
        style={{ backgroundImage: `repeating-linear-gradient(90deg, rgba(255,255,255,0.08) 0, rgba(255,255,255,0.08) 4px, transparent 4px, transparent 10px)` }} />

      <div className="pl-5 pr-4 pt-4 pb-0">
        <div className="flex items-start gap-3">
          {/* icon */}
          <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0 mt-0.5"
            style={{ background: `${meta.color}18`, border: `1px solid ${meta.color}28` }}>
            {meta.emoji || '🧾'}
          </div>

          {/* merchant + category */}
          <div className="flex-1 min-w-0">
            <p className="text-white font-bold text-[15px] truncate">{expense.merchant}</p>
            <p className="text-white/40 text-xs mt-0.5" style={{ color: meta.color, opacity: 0.8 }}>{expense.category}</p>
          </div>

          {/* amount */}
          <div className="text-right flex-shrink-0">
            <p className="text-white font-extrabold text-lg">${expense.total?.toFixed(2)}</p>
            <p className="text-white/30 text-xs">{expense.date}</p>
          </div>
        </div>

        {/* items preview */}
        {expense.items?.length > 0 && (
          <div className="mt-3 space-y-1 ml-14">
            {expense.items.slice(0, 2).map((item, i) => (
              <div key={i} className="flex justify-between text-xs text-white/30">
                <span className="truncate mr-4">{item.name}</span>
                <span>${item.price?.toFixed(2)}</span>
              </div>
            ))}
            {expense.items.length > 2 && (
              <p className="text-xs text-white/20">+{expense.items.length - 2} more items</p>
            )}
          </div>
        )}
      </div>

      {/* bottom strip */}
      <div className="flex items-center justify-between pl-5 pr-4 py-2.5 mt-2">
        <span className="px-2.5 py-1 rounded-xl text-xs font-bold" style={{ background: necBg, color: necColor, border: `1px solid ${necColor}30` }}>
          {NECESSITY_LABELS[expense.necessityScore]}
        </span>
        <motion.button whileTap={{ scale: 0.8 }} onClick={() => onDelete(expense.id)}
          className="p-1.5 rounded-lg transition-colors text-white/20 hover:text-coral hover:bg-coral/10">
          <Trash2 className="w-3.5 h-3.5" />
        </motion.button>
      </div>
    </motion.div>
  )
}

/* ═══════════════════════════════════════════════════════════ */
export default function History() {
  const [filter, setFilter]   = useState('all')
  const [search, setSearch]   = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [expenses, setExpenses]     = useState(getExpenses)

  const refresh = () => setExpenses(getExpenses())

  const handleDelete = (id) => {
    setDeletingId(id)
    setTimeout(() => { deleteExpense(id); refresh(); setDeletingId(null) }, 280)
  }

  const filtered = useMemo(() =>
    expenses
      .filter(e => filter === 'all' || e.necessityScore === filter)
      .filter(e => !search || e.merchant?.toLowerCase().includes(search.toLowerCase()) || e.category?.toLowerCase().includes(search.toLowerCase())),
    [expenses, filter, search])

  const grouped    = useMemo(() => groupByDate(filtered), [filtered])
  const totalShown = filtered.reduce((s, e) => s + (e.total || 0), 0)
  const cutShown   = filtered.filter(e => e.necessityScore === 'easily_cut').reduce((s, e) => s + (e.total || 0), 0)

  return (
    <div className="page-container pb-28">
      {/* header */}
      <motion.div className="px-5 pt-14 pb-4" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-extrabold text-white">History</h1>

        {/* summary pills */}
        <div className="flex gap-2 mt-2 mb-5">
          <div className="px-3 py-1.5 rounded-xl text-xs font-bold" style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.5)' }}>
            {expenses.length} receipts
          </div>
          <div className="px-3 py-1.5 rounded-xl text-xs font-bold" style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.5)' }}>
            ${totalShown.toFixed(0)} total
          </div>
          {cutShown > 0 && (
            <div className="px-3 py-1.5 rounded-xl text-xs font-bold" style={{ background: 'rgba(255,107,107,0.1)', color: '#FF6B6B', border: '1px solid rgba(255,107,107,0.2)' }}>
              ${cutShown.toFixed(0)} cuttable
            </div>
          )}
        </div>

        {/* search */}
        <div className="relative mb-3">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input className="input-field pl-11 pr-10" placeholder="Search merchants or categories..."
            value={search} onChange={e => setSearch(e.target.value)} />
          {search && (
            <button onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/30 hover:text-white/60 transition-colors">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* filter chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {FILTER_OPTIONS.map(opt => {
            const active = filter === opt.key
            const color  = opt.key === 'all' ? '#7C6FF7' : necColors[opt.key]
            return (
              <motion.button key={opt.key} whileTap={{ scale: 0.93 }}
                onClick={() => setFilter(opt.key)}
                className="flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-semibold transition-all"
                style={{
                  background: active ? `${color}20`                  : 'rgba(255,255,255,0.04)',
                  border:     active ? `1px solid ${color}50`        : '1px solid rgba(255,255,255,0.07)',
                  color:      active ? color                         : 'rgba(255,255,255,0.4)',
                }}>
                {opt.label}
              </motion.button>
            )
          })}
        </div>
      </motion.div>

      {/* list */}
      <div className="px-5 space-y-6">
        {Object.keys(grouped).length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-10 text-center">
            <Receipt className="w-10 h-10 text-white/20 mx-auto mb-3" />
            <p className="text-white font-bold mb-1">No receipts found</p>
            <p className="text-white/40 text-sm">{search ? 'Try a different search' : 'Scan your first receipt to get started'}</p>
          </motion.div>
        ) : (
          Object.entries(grouped).map(([date, items]) => (
            <div key={date}>
              <div className="flex items-center gap-3 mb-2.5">
                <h3 className="text-xs font-bold text-white/35 uppercase tracking-widest">{date}</h3>
                <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.05)' }} />
                <span className="text-xs text-white/25 font-semibold">${items.reduce((s, e) => s + (e.total || 0), 0).toFixed(2)}</span>
              </div>
              <div className="space-y-2.5">
                <AnimatePresence>
                  {items.map(expense => (
                    <ReceiptCard
                      key={expense.id}
                      expense={expense}
                      onDelete={handleDelete}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
