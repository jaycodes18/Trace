import { motion } from 'framer-motion'
import { LayoutDashboard, Camera, Clock, Sparkles } from 'lucide-react'

const TABS = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'scan', label: 'Scan', icon: Camera },
  { id: 'history', label: 'History', icon: Clock },
  { id: 'insights', label: 'Insights', icon: Sparkles },
]

export default function BottomNav({ current, onNavigate }) {
  return (
    <motion.nav
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
      className="fixed bottom-0 left-0 right-0 z-50"
      style={{ maxWidth: 430, margin: '0 auto', left: '50%', transform: 'translateX(-50%)' }}
    >
      <div
        className="mx-3 mb-3 px-2 py-2 rounded-3xl flex items-center justify-around"
        style={{
          background: 'rgba(13, 13, 26, 0.88)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 -4px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(124,111,247,0.05)',
        }}
      >
        {TABS.map(tab => {
          const Icon = tab.icon
          const active = current === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => onNavigate(tab.id)}
              className="flex flex-col items-center gap-1 px-4 py-2 rounded-2xl relative transition-all duration-200"
              style={{
                background: active ? 'rgba(124,111,247,0.15)' : 'transparent',
                minWidth: 64,
              }}
            >
              {active && (
                <motion.div
                  layoutId="tab-pill"
                  className="absolute inset-0 rounded-2xl"
                  style={{ background: 'rgba(124,111,247,0.15)', border: '1px solid rgba(124,111,247,0.25)' }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <Icon
                className="w-5 h-5 relative z-10 transition-colors duration-200"
                style={{ color: active ? '#A78BFA' : 'rgba(255,255,255,0.35)' }}
              />
              <span
                className="text-xs font-semibold relative z-10 transition-colors duration-200"
                style={{ color: active ? '#A78BFA' : 'rgba(255,255,255,0.3)' }}
              >
                {tab.label}
              </span>
              {active && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-violet"
                />
              )}
            </button>
          )
        })}
      </div>
    </motion.nav>
  )
}
