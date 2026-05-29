import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, DollarSign, Target, Sparkles, TrendingDown } from 'lucide-react'
import { saveProfile, seedSampleData } from '../utils/storage'

const SPENDING_AREAS = [
  { id: 'coffee', label: 'Coffee', emoji: '☕' },
  { id: 'dining', label: 'Dining Out', emoji: '🍔' },
  { id: 'delivery', label: 'Food Delivery', emoji: '🛵' },
  { id: 'shopping', label: 'Shopping', emoji: '🛍️' },
  { id: 'subscriptions', label: 'Subscriptions', emoji: '📱' },
  { id: 'entertainment', label: 'Entertainment', emoji: '🎬' },
  { id: 'gas', label: 'Gas', emoji: '⛽' },
  { id: 'health', label: 'Health', emoji: '💊' },
]

const slideVariants = {
  enter: (dir) => ({ x: dir > 0 ? 40 : -40, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? -40 : 40, opacity: 0 }),
}

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [form, setForm] = useState({
    name: '',
    monthlyBudget: '',
    savingsGoal: 200,
    spendingAreas: [],
  })

  const go = (next) => {
    setDir(next > step ? 1 : -1)
    setStep(next)
  }

  const toggleArea = (id) => {
    setForm(f => ({
      ...f,
      spendingAreas: f.spendingAreas.includes(id)
        ? f.spendingAreas.filter(a => a !== id)
        : [...f.spendingAreas, id],
    }))
  }

  const finish = () => {
    const profile = {
      name: form.name.trim() || 'Friend',
      monthlyBudget: parseFloat(form.monthlyBudget) || 2000,
      savingsGoal: form.savingsGoal,
      spendingAreas: form.spendingAreas,
      createdAt: new Date().toISOString(),
    }
    saveProfile(profile)
    seedSampleData()
    onComplete(profile)
  }

  const canNext = [
    true,
    form.name.trim().length > 0 && form.monthlyBudget.length > 0,
    true,
    true,
  ][step]

  return (
    <div className="page-container flex flex-col min-h-screen relative" style={{ overflow: 'hidden' }}>
      {/* Ambient blobs */}
      <div className="blob w-80 h-80 bg-violet" style={{ top: '-100px', right: '-80px', animationDelay: '0s' }} />
      <div className="blob w-64 h-64 bg-mint" style={{ bottom: '100px', left: '-60px', animationDelay: '3s' }} />

      {/* Progress dots */}
      {step > 0 && (
        <div className="absolute top-6 left-0 right-0 flex justify-center gap-2 z-10">
          {[1, 2, 3].map(i => (
            <motion.div
              key={i}
              className="h-1.5 rounded-full transition-all duration-500"
              animate={{
                width: step === i ? 24 : 8,
                backgroundColor: step >= i ? '#7C6FF7' : 'rgba(255,255,255,0.15)',
              }}
            />
          ))}
        </div>
      )}

      <div className="flex-1 flex flex-col justify-center px-6 py-16" style={{ overflow: 'hidden' }}>
        <AnimatePresence mode="wait" custom={dir}>
          {step === 0 && (
            <motion.div
              key="welcome"
              custom={dir}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="flex flex-col items-center text-center gap-6"
            >
              <motion.div
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                className="relative"
              >
                <div className="w-24 h-24 rounded-3xl flex items-center justify-center glass-card-violet glow-violet">
                  <TrendingDown className="w-12 h-12 text-violet" />
                </div>
                <motion.div
                  className="absolute -top-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #7C6FF7, #5B50E8)' }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                >
                  <Sparkles className="w-4 h-4 text-white" />
                </motion.div>
              </motion.div>

              <div>
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-5xl font-extrabold text-gradient-violet mb-3"
                >
                  Trace
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-xl text-white/70 font-medium"
                >
                  Snap receipts. Slash spending.
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="glass-card p-5 text-left w-full space-y-3"
              >
                {[
                  { icon: '📸', text: 'Snap any receipt with your camera' },
                  { icon: '🤖', text: 'AI reads and categorizes every purchase' },
                  { icon: '💡', text: 'Find exactly where to cut spending' },
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + i * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <span className="text-2xl">{item.icon}</span>
                    <span className="text-white/80 font-medium text-sm">{item.text}</span>
                  </motion.div>
                ))}
              </motion.div>

              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="btn-primary w-full text-lg py-4 flex items-center justify-center gap-2"
                onClick={() => go(1)}
              >
                Get Started <ArrowRight className="w-5 h-5" />
              </motion.button>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="profile"
              custom={dir}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="space-y-8"
            >
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">Let's set you up</h2>
                <p className="text-white/50">Quick setup, powerful results.</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-2 block">Your Name</label>
                  <input
                    className="input-field text-lg"
                    placeholder="What should we call you?"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    autoFocus
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-2 block">Monthly Income / Budget</label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                    <input
                      className="input-field text-lg pl-11"
                      placeholder="0.00"
                      type="number"
                      value={form.monthlyBudget}
                      onChange={e => setForm(f => ({ ...f, monthlyBudget: e.target.value }))}
                    />
                  </div>
                  <p className="text-xs text-white/30 mt-2 ml-1">Used to calculate how well you're doing</p>
                </div>
              </div>

              <div className="flex gap-3">
                <button className="btn-ghost flex-1" onClick={() => go(0)}>Back</button>
                <button
                  className={`btn-primary flex-1 flex items-center justify-center gap-2 ${!canNext ? 'opacity-40 cursor-not-allowed' : ''}`}
                  onClick={() => canNext && go(2)}
                >
                  Next <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="goal"
              custom={dir}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="space-y-8"
            >
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">Set your goal</h2>
                <p className="text-white/50">How much do you want to cut per month?</p>
              </div>

              <div className="glass-card-violet p-6 text-center space-y-4">
                <motion.div
                  key={form.savingsGoal}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-6xl font-extrabold text-gradient-violet"
                >
                  ${form.savingsGoal}
                </motion.div>
                <p className="text-white/50 text-sm">per month in savings</p>

                <input
                  type="range"
                  min={50}
                  max={1000}
                  step={25}
                  value={form.savingsGoal}
                  style={{ '--val': `${((form.savingsGoal - 50) / 950) * 100}%` }}
                  onChange={e => setForm(f => ({ ...f, savingsGoal: Number(e.target.value) }))}
                  className="w-full mt-4"
                />

                <div className="flex justify-between text-xs text-white/30">
                  <span>$50/mo</span>
                  <span>$1,000/mo</span>
                </div>
              </div>

              <div className="glass-card p-4 flex items-center gap-3">
                <Target className="w-5 h-5 text-mint flex-shrink-0" />
                <p className="text-sm text-white/60">
                  That's <span className="text-mint font-bold">${(form.savingsGoal * 12).toLocaleString()}</span> saved in a year. Enough for a trip or an emergency fund.
                </p>
              </div>

              <div className="flex gap-3">
                <button className="btn-ghost flex-1" onClick={() => go(1)}>Back</button>
                <button className="btn-primary flex-1 flex items-center justify-center gap-2" onClick={() => go(3)}>
                  Next <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="areas"
              custom={dir}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="space-y-8"
            >
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">Where do you overspend?</h2>
                <p className="text-white/50">Pick your weak spots. We'll watch them closely.</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {SPENDING_AREAS.map((area, i) => {
                  const selected = form.spendingAreas.includes(area.id)
                  return (
                    <motion.button
                      key={area.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                      onClick={() => toggleArea(area.id)}
                      className={`p-4 rounded-2xl text-left transition-all duration-200 border ${
                        selected
                          ? 'border-violet bg-violet-dim'
                          : 'border-space-border bg-space-card hover:border-white/15'
                      }`}
                    >
                      <span className="text-2xl block mb-1">{area.emoji}</span>
                      <span className={`text-sm font-semibold ${selected ? 'text-violet-light' : 'text-white/70'}`}>
                        {area.label}
                      </span>
                      {selected && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute top-2 right-2 w-4 h-4 rounded-full bg-violet flex items-center justify-center"
                        >
                          <span className="text-white text-xs">✓</span>
                        </motion.div>
                      )}
                    </motion.button>
                  )
                })}
              </div>

              <div className="flex gap-3">
                <button className="btn-ghost flex-1" onClick={() => go(2)}>Back</button>
                <button
                  className="btn-primary flex-1 text-lg py-4 flex items-center justify-center gap-2"
                  onClick={finish}
                >
                  <Sparkles className="w-5 h-5" /> Let's Go
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
