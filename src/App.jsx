import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Onboarding from './components/Onboarding'
import Dashboard from './components/Dashboard'
import ScanReceipt from './components/ScanReceipt'
import History from './components/History'
import Insights from './components/Insights'
import BottomNav from './components/BottomNav'
import { getProfile, saveProfile } from './utils/storage'

const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
}

const pageTransition = {
  duration: 0.25,
  ease: [0.25, 0.46, 0.45, 0.94],
}

export default function App() {
  const [profile, setProfile] = useState(null)
  const [view, setView] = useState('dashboard')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const p = getProfile()
    setProfile(p)
    setLoaded(true)
  }, [])

  const handleOnboardingComplete = (p) => {
    setProfile(p)
    setView('dashboard')
  }

  const navigate = (v) => setView(v)

  if (!loaded) return (
    <div className="min-h-screen flex items-center justify-center bg-space">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
        className="w-8 h-8 rounded-full border-2 border-violet border-t-transparent"
      />
    </div>
  )

  if (!profile) {
    return <Onboarding onComplete={handleOnboardingComplete} />
  }

  return (
    <div className="bg-space min-h-screen">
      {/* Background ambient glow */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(124,111,247,0.08) 0%, transparent 60%)',
        }}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={view}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={pageTransition}
        >
          {view === 'dashboard' && <Dashboard profile={profile} onNavigate={navigate} />}
          {view === 'scan' && <ScanReceipt onNavigate={navigate} />}
          {view === 'history' && <History />}
          {view === 'insights' && <Insights profile={profile} />}
        </motion.div>
      </AnimatePresence>

      <BottomNav current={view} onNavigate={navigate} />
    </div>
  )
}
