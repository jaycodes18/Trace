import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { TrendingDown, Lightbulb, AlertTriangle, Target, Coffee, ShoppingBag, Tv, Star } from 'lucide-react'
import { getExpenses } from '../utils/storage'
import { getCategoryMeta } from '../utils/categorizer'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts'

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } }),
}

function generateInsights(expenses, profile) {
  const insights = []
  const monthly = expenses
  const byCategory = {}
  const byNecessity = { essential: 0, could_reduce: 0, easily_cut: 0 }

  monthly.forEach(e => {
    byCategory[e.category] = (byCategory[e.category] || 0) + (e.total || 0)
    if (e.necessityScore) byNecessity[e.necessityScore] += e.total || 0
  })

  const total = Object.values(byCategory).reduce((s, v) => s + v, 0)
  const cutAmount = byNecessity.easily_cut
  const sorted = Object.entries(byCategory).sort((a, b) => b[1] - a[1])
  const [topCat, topAmt] = sorted[0] || ['', 0]

  if (cutAmount > 0) {
    insights.push({
      type: 'warning',
      icon: AlertTriangle,
      color: '#FF6B6B',
      title: `$${cutAmount.toFixed(0)} you could stop spending today`,
      body: `You've spent $${cutAmount.toFixed(0)} on things categorized as "easily cut." Eliminating these saves $${(cutAmount * 12).toFixed(0)} a year.`,
      action: 'Review "Cut Now" items in History',
    })
  }

  if (topCat) {
    const catMeta = getCategoryMeta(topCat)
    const pct = total > 0 ? ((topAmt / total) * 100).toFixed(0) : 0
    insights.push({
      type: 'info',
      icon: Coffee,
      color: catMeta.color,
      title: `${topCat} is eating ${pct}% of your budget`,
      body: `You've spent $${topAmt.toFixed(2)} on ${topCat}. That's $${(topAmt * 12).toFixed(0)} a year — enough for a flight, a new laptop, or a real emergency fund.`,
      action: `Find cheaper ${topCat.toLowerCase()} alternatives`,
    })
  }

  if (byCategory['Coffee'] > 30) {
    insights.push({
      type: 'tip',
      icon: Coffee,
      color: '#F59E0B',
      title: 'The coffee habit is costing you more than you think',
      body: `At $${byCategory['Coffee'].toFixed(0)}/month on coffee shops, you're spending $${(byCategory['Coffee'] * 12).toFixed(0)}/year. Brewing at home ($20/month for quality beans) saves ~$${((byCategory['Coffee'] - 20) * 12).toFixed(0)}/year.`,
      action: 'Switch to 1–2 coffee shop visits per week',
    })
  }

  if (byCategory['Food Delivery'] > 20) {
    insights.push({
      type: 'warning',
      icon: ShoppingBag,
      color: '#EF4444',
      title: 'Delivery fees are silently draining you',
      body: `$${byCategory['Food Delivery'].toFixed(0)} on delivery — but 30–40% of that is just fees and tips. Picking up instead saves $${((byCategory['Food Delivery'] || 0) * 0.35 * 12).toFixed(0)}/year with no sacrifice.`,
      action: 'Enable pickup-only mode on delivery apps',
    })
  }

  if (byCategory['Subscriptions'] > 15) {
    insights.push({
      type: 'tip',
      icon: Tv,
      color: '#7C6FF7',
      title: 'Subscription creep is real',
      body: `$${byCategory['Subscriptions'].toFixed(0)}/month in subscriptions. The average person pays for 3 they forgot about. Go through your bank statement — there's likely $10–20/month in forgotten charges.`,
      action: 'Audit subscriptions → cancel unused ones',
    })
  }

  const savingsProgress = profile.savingsGoal > 0 ? Math.min((cutAmount / profile.savingsGoal) * 100, 100) : 0

  insights.push({
    type: 'goal',
    icon: Target,
    color: '#00D4A0',
    title: `You're ${Math.round(savingsProgress)}% toward your $${profile.savingsGoal}/month goal`,
    body: savingsProgress >= 100
      ? `You've already identified enough wasteful spending to hit your goal. Now act on it — cut the "easily cut" items and watch your savings grow.`
      : `You need to find $${(profile.savingsGoal - cutAmount).toFixed(0)} more in cuttable spending to hit your monthly goal. Focus on ${topCat || 'dining and coffee'} first.`,
    action: savingsProgress >= 100 ? 'Start cutting the flagged expenses' : 'Scan more receipts to find savings',
  })

  if (total > 0) {
    const wasteRate = (cutAmount / total) * 100
    const level = wasteRate < 20 ? '🏆 Excellent' : wasteRate < 40 ? '👍 Decent' : '⚠️ Needs work'
    insights.push({
      type: 'score',
      icon: Star,
      color: wasteRate < 20 ? '#00D4A0' : wasteRate < 40 ? '#F59E0B' : '#FF6B6B',
      title: `Your Spending Score: ${level}`,
      body: `${wasteRate.toFixed(0)}% of your tracked spending is wasteful. The national average for your age group is ~35%. ${wasteRate < 35 ? "You're doing better than most!" : "There's real room to improve."}`,
      action: 'Keep scanning receipts to improve your score',
    })
  }

  return insights
}

const typeStyle = {
  warning: 'border-coral/20 bg-coral/5',
  tip: 'border-amber/20 bg-amber/5',
  info: 'border-violet/20 bg-violet/5',
  goal: 'border-mint/20 bg-mint/5',
  score: 'border-white/10 bg-white/3',
}

export default function Insights({ profile }) {
  const expenses = getExpenses()
  const insights = useMemo(() => generateInsights(expenses, profile), [expenses, profile])

  const byCategory = useMemo(() => {
    const map = {}
    expenses.forEach(e => {
      map[e.category] = (map[e.category] || 0) + (e.total || 0)
    })
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, value]) => ({ name, value: parseFloat(value.toFixed(2)), ...getCategoryMeta(name) }))
  }, [expenses])

  const total = byCategory.reduce((s, c) => s + c.value, 0)

  return (
    <div className="page-container pb-24">
      <motion.div
        className="px-5 pt-14 pb-6"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold text-white">Insights</h1>
        <p className="text-white/40 text-sm mt-1">Personalized tips based on your spending</p>
      </motion.div>

      {/* Spending breakdown chart */}
      {byCategory.length > 0 && (
        <motion.div
          custom={0}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          className="mx-5 mb-4"
        >
          <div className="glass-card p-5">
            <h3 className="font-bold text-white mb-4">Spending Breakdown</h3>
            <div className="flex items-center gap-4">
              <div style={{ width: 130, height: 130 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={byCategory}
                      cx="50%"
                      cy="50%"
                      innerRadius={38}
                      outerRadius={58}
                      paddingAngle={3}
                      dataKey="value"
                      animationBegin={200}
                      animationDuration={1000}
                    >
                      {byCategory.map((entry, i) => (
                        <Cell key={i} fill={entry.color || '#6B7280'} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12 }}
                      formatter={(val) => [`$${val}`, '']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2">
                {byCategory.map(cat => (
                  <div key={cat.name} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: cat.color }} />
                    <span className="text-xs text-white/60 flex-1 truncate">{cat.name}</span>
                    <span className="text-xs font-bold text-white">{total > 0 ? ((cat.value / total) * 100).toFixed(0) : 0}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Projection card */}
      <motion.div custom={1} variants={cardVariants} initial="hidden" animate="visible" className="mx-5 mb-4">
        <div
          className="rounded-3xl p-5 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #0D1A13 0%, #0A1510 100%)', border: '1px solid rgba(0,212,160,0.2)' }}
        >
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-15"
            style={{ background: 'radial-gradient(circle, #00D4A0 0%, transparent 70%)', transform: 'translate(20%,-20%)' }}
          />
          <div className="flex items-start gap-3 relative">
            <TrendingDown className="w-6 h-6 text-mint mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs text-mint/70 font-semibold uppercase tracking-wider mb-1">12-Month Projection</p>
              <p className="text-3xl font-extrabold text-white mb-1">
                ${(profile.savingsGoal * 12).toLocaleString()}
              </p>
              <p className="text-white/50 text-sm">
                possible savings if you hit your ${profile.savingsGoal}/month goal consistently
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Insight cards */}
      <div className="px-5 space-y-3">
        {insights.map((insight, i) => {
          const Icon = insight.icon
          return (
            <motion.div
              key={i}
              custom={i + 2}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              className={`rounded-2xl p-5 border ${typeStyle[insight.type] || typeStyle.info}`}
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ background: `${insight.color}18` }}
                >
                  <Icon className="w-4.5 h-4.5" style={{ color: insight.color, width: 18, height: 18 }} />
                </div>
                <div className="flex-1">
                  <p className="text-white font-bold text-sm mb-1.5">{insight.title}</p>
                  <p className="text-white/50 text-xs leading-relaxed mb-3">{insight.body}</p>
                  <div
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold"
                    style={{ background: `${insight.color}15`, color: insight.color }}
                  >
                    <Lightbulb className="w-3 h-3" />
                    {insight.action}
                  </div>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {expenses.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mx-5 glass-card p-10 text-center"
        >
          <div className="text-5xl mb-3">💡</div>
          <h3 className="text-white font-bold mb-2">No insights yet</h3>
          <p className="text-white/40 text-sm">Scan a few receipts and insights will appear here automatically</p>
        </motion.div>
      )}
    </div>
  )
}
