import { useMemo, useEffect, useState, useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { Camera, TrendingDown, ChevronRight, Zap, Flame, Target, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { getExpenses } from '../utils/storage'
import { getCategoryMeta, NECESSITY_LABELS } from '../utils/categorizer'

/* ── Animated counter ─────────────────────────────────────── */
function AnimatedNumber({ value, prefix = '', suffix = '', decimals = 0, className = '' }) {
  const [displayed, setDisplayed] = useState(0)
  const prev = useRef(0)

  useEffect(() => {
    const from = prev.current
    prev.current = value
    const duration = 1000
    const startTime = performance.now()
    const tick = (now) => {
      const p = Math.min((now - startTime) / duration, 1)
      const e = 1 - Math.pow(1 - p, 4)
      setDisplayed(from + (value - from) * e)
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [value])

  const fmt = decimals > 0 ? displayed.toFixed(decimals) : Math.round(displayed).toLocaleString()
  return <span className={className}>{prefix}{fmt}{suffix}</span>
}

/* ── Spending persona map ──────────────────────────────────── */
const PERSONAS = {
  Coffee:         { label: 'Coffee Addict',       emoji: '☕', color: '#F59E0B', tip: 'Your caffeine habit is quietly wrecking your budget.' },
  'Dining Out':   { label: 'Foodie at Heart',      emoji: '🍔', color: '#F97316', tip: "You eat out more than most. That's where your savings went." },
  'Food Delivery':{ label: 'Delivery Devotee',     emoji: '🛵', color: '#EF4444', tip: 'Delivery fees add up to hundreds a year. Consider pickup.' },
  Shopping:       { label: 'Impulse Buyer',         emoji: '🛍️', color: '#EC4899', tip: "Your cart runneth over. A 24-hour rule would help." },
  Subscriptions:  { label: 'Subscription Hoarder', emoji: '📱', color: '#7C6FF7', tip: "You're probably paying for things you forgot about." },
  Entertainment:  { label: 'Good Times Spender',   emoji: '🎬', color: '#8B5CF6', tip: "Life is short, but so is your balance." },
  Groceries:      { label: 'Smart Saver',           emoji: '🥦', color: '#00D4A0', tip: "Cooking at home? You're already winning." },
  Gas:            { label: 'Road Warrior',          emoji: '⛽', color: '#6B7280', tip: "On the move. Consider carpooling to cut costs." },
  Health:         { label: 'Wellness First',        emoji: '💊', color: '#10B981', tip: "Investing in health is always worth it." },
}

/* ── Waste meter arc ───────────────────────────────────────── */
function WasteMeter({ percentage }) {
  const clamp = Math.min(100, Math.max(0, percentage))
  const radius = 58
  const circumference = Math.PI * radius
  const strokeDashoffset = circumference * (1 - clamp / 100)
  const color = clamp < 30 ? '#00D4A0' : clamp < 60 ? '#F59E0B' : '#FF6B6B'
  const label = clamp < 30 ? 'Great!' : clamp < 60 ? 'Watch out' : 'Overspending'

  return (
    <div className="flex flex-col items-center">
      <svg width="150" height="88" viewBox="0 0 150 88">
        <path d="M 18 82 A 58 58 0 0 1 132 82" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" strokeLinecap="round" />
        <motion.path
          d="M 18 82 A 58 58 0 0 1 132 82"
          fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.6, ease: 'easeOut', delay: 0.3 }}
          style={{ filter: `drop-shadow(0 0 10px ${color}90)` }}
        />
        <motion.text x="75" y="74" textAnchor="middle" fill="white" fontSize="22" fontWeight="800" fontFamily="Plus Jakarta Sans"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
          {Math.round(clamp)}%
        </motion.text>
      </svg>
      <motion.span initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}
        className="text-xs font-bold uppercase tracking-widest -mt-1" style={{ color }}>
        {label}
      </motion.span>
    </div>
  )
}

/* ── Card entrance variants ────────────────────────────────── */
const card = {
  hidden: { opacity: 0, y: 28 },
  show: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.09, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } }),
}

/* ═══════════════════════════════════════════════════════════ */
export default function Dashboard({ profile, onNavigate }) {
  const expenses   = getExpenses()
  const now        = new Date()
  const monthName  = now.toLocaleString('default', { month: 'long' })
  const hour       = now.getHours()
  const greeting   = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const stats = useMemo(() => {
    const ms   = now.toISOString().slice(0, 7)
    const mo   = expenses.filter(e => e.date?.startsWith(ms))
    const total      = mo.reduce((s, e) => s + (e.total || 0), 0)
    const cutTotal   = mo.filter(e => e.necessityScore === 'easily_cut').reduce((s, e) => s + (e.total || 0), 0)
    const essTotal   = mo.filter(e => e.necessityScore === 'essential').reduce((s, e) => s + (e.total || 0), 0)
    const midTotal   = mo.filter(e => e.necessityScore === 'could_reduce').reduce((s, e) => s + (e.total || 0), 0)
    const wastePercent  = total > 0 ? (cutTotal / total) * 100 : 0
    const budgetPercent = profile.monthlyBudget > 0 ? Math.min((total / profile.monthlyBudget) * 100, 100) : 0
    const budgetLeft    = Math.max(profile.monthlyBudget - total, 0)

    const byCategory = mo.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + (e.total || 0)
      return acc
    }, {})
    const topCategories = Object.entries(byCategory).sort((a, b) => b[1] - a[1])
    const topCat = topCategories[0]?.[0] || null

    return { total, cutTotal, essTotal, midTotal, wastePercent, budgetPercent, budgetLeft, topCategories, topCat, monthlyCount: mo.length }
  }, [expenses])

  const persona       = stats.topCat ? (PERSONAS[stats.topCat] || null) : null
  const recentExpenses = expenses.slice(0, 4)
  const budgetGood    = stats.budgetPercent < 80

  return (
    <div className="page-container pb-28 overflow-x-hidden">

      {/* ── Ambient background orbs ─────────────────────── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
        <motion.div animate={{ x: [0, 20, 0], y: [0, -15, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute w-96 h-96 rounded-full opacity-[0.07]"
          style={{ background: 'radial-gradient(circle, #7C6FF7 0%, transparent 70%)', top: '-80px', right: '-80px' }} />
        <motion.div animate={{ x: [0, -15, 0], y: [0, 20, 0] }} transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
          className="absolute w-72 h-72 rounded-full opacity-[0.05]"
          style={{ background: 'radial-gradient(circle, #00D4A0 0%, transparent 70%)', bottom: '200px', left: '-60px' }} />
      </div>

      <div className="relative" style={{ zIndex: 1 }}>
        {/* ── Header ──────────────────────────────────────── */}
        <motion.div className="px-5 pt-14 pb-2" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-white/40 text-sm font-medium tracking-wide">{greeting} 👋</p>
          <h1 className="text-[26px] font-extrabold text-white leading-tight">{profile.name}</h1>
        </motion.div>

        {/* ── HERO card ───────────────────────────────────── */}
        <motion.div custom={0} variants={card} initial="hidden" animate="show" className="mx-5 mt-3 mb-4">
          <div className="rounded-[28px] p-6 relative overflow-hidden"
            style={{ background: 'linear-gradient(145deg, #1C1640 0%, #0F0F2A 50%, #09090E 100%)' }}>

            {/* glow orbs inside card */}
            <div className="absolute -top-10 -right-10 w-52 h-52 rounded-full opacity-25"
              style={{ background: 'radial-gradient(circle, #7C6FF7 0%, transparent 65%)' }} />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full opacity-15"
              style={{ background: 'radial-gradient(circle, #00D4A0 0%, transparent 65%)' }} />
            {/* card border */}
            <div className="absolute inset-0 rounded-[28px]" style={{ border: '1px solid rgba(124,111,247,0.22)', pointerEvents: 'none' }} />

            <div className="relative">
              <div className="flex items-start justify-between mb-1">
                <p className="text-white/45 text-sm font-semibold tracking-wide">{monthName} spending</p>
                <span className={`px-2.5 py-1 rounded-xl text-xs font-bold ${budgetGood ? 'text-mint' : 'text-coral'}`}
                  style={{ background: budgetGood ? 'rgba(0,212,160,0.12)' : 'rgba(255,107,107,0.12)', border: `1px solid ${budgetGood ? 'rgba(0,212,160,0.25)' : 'rgba(255,107,107,0.25)'}` }}>
                  {budgetGood ? '✓ On track' : '⚠ Over budget'}
                </span>
              </div>

              {/* big number */}
              <div className="flex items-end gap-3 mt-1 mb-5">
                <span className="text-[52px] font-black text-white leading-none tracking-tight">
                  $<AnimatedNumber value={stats.total} decimals={0} />
                </span>
                <span className="text-white/30 text-xl pb-2">/ ${profile.monthlyBudget.toLocaleString()}</span>
              </div>

              {/* budget bar */}
              <div className="mb-5">
                <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
                  <motion.div className="h-full rounded-full relative overflow-hidden"
                    style={{ background: stats.budgetPercent > 80 ? 'linear-gradient(90deg,#FF6B6B,#EF4444)' : 'linear-gradient(90deg,#7C6FF7,#00D4A0)' }}
                    initial={{ width: 0 }} animate={{ width: `${stats.budgetPercent}%` }}
                    transition={{ duration: 1.3, delay: 0.4, ease: 'easeOut' }}>
                    <div className="absolute inset-0 shimmer" />
                  </motion.div>
                </div>
                <div className="flex justify-between mt-1.5">
                  <span className="text-white/35 text-xs">{Math.round(stats.budgetPercent)}% used</span>
                  <span className="text-white/35 text-xs">${stats.budgetLeft.toFixed(0)} left</span>
                </div>
              </div>

              {/* 3 mini stats */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Wasted',   val: `$${stats.cutTotal.toFixed(0)}`,    color: '#FF6B6B', bg: 'rgba(255,107,107,0.1)' },
                  { label: 'Goal',     val: `$${profile.savingsGoal}`,           color: '#00D4A0', bg: 'rgba(0,212,160,0.1)'   },
                  { label: 'Receipts', val: stats.monthlyCount,                  color: '#A78BFA', bg: 'rgba(124,111,247,0.1)' },
                ].map(s => (
                  <div key={s.label} className="rounded-2xl p-3 text-center" style={{ background: s.bg, border: `1px solid ${s.color}22` }}>
                    <p className="font-extrabold text-lg leading-tight" style={{ color: s.color }}>{s.val}</p>
                    <p className="text-white/35 text-xs mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── PERSONA card ────────────────────────────────── */}
        {persona && (
          <motion.div custom={1} variants={card} initial="hidden" animate="show" className="mx-5 mb-4">
            <div className="rounded-[24px] p-5 flex items-center gap-4 relative overflow-hidden"
              style={{ background: `linear-gradient(135deg, ${persona.color}18 0%, ${persona.color}08 100%)`, border: `1px solid ${persona.color}30` }}>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[80px] opacity-10 select-none pointer-events-none">
                {persona.emoji}
              </div>
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
                style={{ background: `${persona.color}20`, border: `1px solid ${persona.color}35` }}>
                {persona.emoji}
              </div>
              <div className="flex-1 min-w-0 relative">
                <p className="text-white/50 text-xs font-semibold uppercase tracking-widest mb-0.5">Your Spending Persona</p>
                <p className="text-white font-extrabold text-xl leading-tight">{persona.label}</p>
                <p className="text-white/45 text-xs mt-1 leading-relaxed">{persona.tip}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Horizontal category scroll ───────────────────── */}
        {stats.topCategories.length > 0 && (
          <motion.div custom={2} variants={card} initial="hidden" animate="show" className="mb-4">
            <div className="px-5 mb-3 flex items-center justify-between">
              <h3 className="font-bold text-white text-base">Where it goes</h3>
              <button onClick={() => onNavigate('history')} className="text-violet-light text-xs font-semibold flex items-center gap-0.5">
                All <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex gap-3 px-5 overflow-x-auto pb-1 no-scrollbar">
              {stats.topCategories.slice(0, 6).map(([cat, amt], i) => {
                const meta = getCategoryMeta(cat)
                const pctOfTotal = stats.total > 0 ? (amt / stats.total) * 100 : 0
                return (
                  <motion.div key={cat}
                    initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 + i * 0.07 }}
                    className="flex-shrink-0 rounded-2xl p-4 w-28 relative overflow-hidden"
                    style={{ background: `${meta.color}10`, border: `1px solid ${meta.color}22` }}>
                    <span className="text-2xl block mb-2">{meta.emoji || '🧾'}</span>
                    <p className="text-white font-bold text-sm leading-tight truncate">{cat}</p>
                    <p className="font-extrabold mt-0.5" style={{ color: meta.color }}>${amt.toFixed(0)}</p>
                    <p className="text-white/30 text-xs">{pctOfTotal.toFixed(0)}% of total</p>
                    {/* mini fill bar */}
                    <div className="mt-2 h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.07)' }}>
                      <motion.div className="h-full rounded-full" style={{ background: meta.color }}
                        initial={{ width: 0 }} animate={{ width: `${pctOfTotal}%` }}
                        transition={{ duration: 1, delay: 0.6 + i * 0.07 }} />
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        )}

        {/* ── Waste meter ─────────────────────────────────── */}
        <motion.div custom={3} variants={card} initial="hidden" animate="show" className="mx-5 mb-4">
          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-white">Waste Meter</h3>
                <p className="text-white/40 text-xs mt-0.5">How much of your spending is cuttable</p>
              </div>
              <Zap className="w-5 h-5 text-amber" />
            </div>
            <div className="flex items-center gap-4">
              <WasteMeter percentage={stats.wastePercent} />
              <div className="flex-1 space-y-3">
                {[
                  { label: 'Essential',    val: `$${stats.essTotal.toFixed(0)}`,  color: '#00D4A0', score: 'essential' },
                  { label: 'Could Reduce', val: `$${stats.midTotal.toFixed(0)}`,  color: '#F59E0B', score: 'could_reduce' },
                  { label: 'Cut Now',      val: `$${stats.cutTotal.toFixed(0)}`,  color: '#FF6B6B', score: 'easily_cut' },
                ].map(row => {
                  const count = expenses.filter(e => e.necessityScore === row.score).length
                  const pct   = expenses.length > 0 ? (count / expenses.length) * 100 : 0
                  return (
                    <div key={row.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-white/50 font-medium">{row.label}</span>
                        <span className="font-bold" style={{ color: row.color }}>{row.val}</span>
                      </div>
                      <div className="h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
                        <motion.div className="h-full rounded-full" style={{ background: row.color }}
                          initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                          transition={{ duration: 1, delay: 0.6 }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Recent receipts ──────────────────────────────── */}
        {recentExpenses.length > 0 && (
          <motion.div custom={4} variants={card} initial="hidden" animate="show" className="mx-5 mb-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-white text-base">Recent Receipts</h3>
              <button onClick={() => onNavigate('history')} className="text-violet-light text-xs font-semibold flex items-center gap-0.5">
                See all <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="space-y-2">
              {recentExpenses.map((expense, i) => {
                const meta = getCategoryMeta(expense.category)
                const necColor = expense.necessityScore === 'essential' ? '#00D4A0' : expense.necessityScore === 'could_reduce' ? '#F59E0B' : '#FF6B6B'
                return (
                  <motion.div key={expense.id}
                    initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + i * 0.07 }}
                    className="flex items-center gap-3 rounded-2xl p-4"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                      style={{ background: `${meta.color}18`, border: `1px solid ${meta.color}28` }}>
                      {meta.emoji || '🧾'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-semibold text-sm truncate">{expense.merchant}</p>
                      <p className="text-white/35 text-xs mt-0.5">{expense.date}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-white font-bold text-sm">${expense.total?.toFixed(2)}</p>
                      <span className="text-xs font-bold" style={{ color: necColor }}>
                        {NECESSITY_LABELS[expense.necessityScore]}
                      </span>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        )}

        {/* ── Empty state ──────────────────────────────────── */}
        {expenses.length === 0 && (
          <motion.div custom={2} variants={card} initial="hidden" animate="show"
            className="mx-5 glass-card p-10 text-center">
            <div className="text-5xl mb-3">🧾</div>
            <h3 className="text-white font-bold mb-2">No receipts yet</h3>
            <p className="text-white/40 text-sm mb-5">Snap your first receipt to start tracking spending</p>
            <button className="btn-primary flex items-center gap-2 mx-auto" onClick={() => onNavigate('scan')}>
              <Camera className="w-4 h-4" /> Scan First Receipt
            </button>
          </motion.div>
        )}
      </div>

      {/* ── FAB ─────────────────────────────────────────── */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.9, type: 'spring', stiffness: 200 }}
        whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
        onClick={() => onNavigate('scan')}
        className="fixed bottom-[88px] right-5 w-14 h-14 rounded-2xl flex items-center justify-center z-20"
        style={{ background: 'linear-gradient(135deg,#7C6FF7,#5B50E8)', boxShadow: '0 8px 32px rgba(124,111,247,0.55)' }}>
        <Camera className="w-6 h-6 text-white" />
      </motion.button>
    </div>
  )
}
