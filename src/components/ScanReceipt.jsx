import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera, Upload, X, Check, Edit3, ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react'
import { recognizeReceipt } from '../utils/ocr'
import { parseReceiptText, categorize, getCategoryMeta, ALL_CATEGORIES, NECESSITY_LABELS } from '../utils/categorizer'
import { saveExpense } from '../utils/storage'

const DEMO_DATA = {
  merchant: 'Starbucks Coffee',
  total: 19.45,
  items: [
    { name: 'Caramel Frappuccino', price: 6.95 },
    { name: 'Vanilla Latte', price: 5.75 },
    { name: 'Chocolate Croissant', price: 3.95 },
    { name: 'Cake Pop', price: 2.80 },
  ],
  category: 'Coffee',
  necessityScore: 'easily_cut',
}

function CategoryPicker({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const meta = getCategoryMeta(value)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 rounded-2xl transition-all"
        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
      >
        <span className="flex items-center gap-2">
          <span>{meta.emoji || '🧾'}</span>
          <span className="text-white font-medium">{value}</span>
        </span>
        {open ? <ChevronUp className="w-4 h-4 text-white/40" /> : <ChevronDown className="w-4 h-4 text-white/40" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-2 rounded-2xl z-50 overflow-hidden"
            style={{ background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 20px 60px rgba(0,0,0,0.6)' }}
          >
            {ALL_CATEGORIES.map(cat => {
              const m = getCategoryMeta(cat)
              return (
                <button
                  key={cat}
                  onClick={() => { onChange(cat); setOpen(false) }}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/5 transition-colors ${value === cat ? 'bg-violet-dim' : ''}`}
                >
                  <span>{m.emoji || '🧾'}</span>
                  <span className="text-white/80 text-sm font-medium">{cat}</span>
                </button>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function ScanReceipt({ onNavigate }) {
  const [stage, setStage] = useState('idle') // idle | scanning | review | saved
  const [progress, setProgress] = useState(0)
  const [imageUrl, setImageUrl] = useState(null)
  const [rawText, setRawText] = useState('')
  const [parsed, setParsed] = useState(null)
  const [showRaw, setShowRaw] = useState(false)
  const [error, setError] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef()

  const processFile = useCallback(async (file) => {
    if (!file?.type.startsWith('image/')) {
      setError('Please upload an image file.')
      return
    }

    const url = URL.createObjectURL(file)
    setImageUrl(url)
    setStage('scanning')
    setProgress(0)
    setError(null)

    try {
      const text = await recognizeReceipt(file, setProgress)
      setRawText(text)
      const result = parseReceiptText(text)
      setParsed({ ...result, id: crypto.randomUUID(), date: new Date().toISOString().split('T')[0] })
      setStage('review')
    } catch (err) {
      setError(err.message)
      setStage('idle')
    }
  }, [])

  const loadDemo = () => {
    setImageUrl(null)
    setParsed({ ...DEMO_DATA, id: crypto.randomUUID(), date: new Date().toISOString().split('T')[0] })
    setStage('review')
    setError(null)
  }

  const handleSave = () => {
    if (!parsed) return
    const { category, merchant, items } = parsed
    const { necessityScore } = categorize(merchant, items)
    saveExpense({ ...parsed, necessityScore })
    setStage('saved')
    setTimeout(() => {
      setStage('idle')
      setImageUrl(null)
      setParsed(null)
      setProgress(0)
      onNavigate('dashboard')
    }, 1800)
  }

  const updateItem = (i, field, val) => {
    setParsed(p => {
      const items = [...p.items]
      items[i] = { ...items[i], [field]: field === 'price' ? parseFloat(val) || 0 : val }
      const total = parseFloat(items.reduce((s, it) => s + it.price, 0).toFixed(2))
      return { ...p, items, total }
    })
  }

  const removeItem = (i) => {
    setParsed(p => {
      const items = p.items.filter((_, idx) => idx !== i)
      const total = parseFloat(items.reduce((s, it) => s + it.price, 0).toFixed(2))
      return { ...p, items, total }
    })
  }

  const addItem = () => {
    setParsed(p => ({
      ...p,
      items: [...p.items, { name: '', price: 0 }],
    }))
  }

  const necColors = { essential: '#00D4A0', could_reduce: '#F59E0B', easily_cut: '#FF6B6B' }

  return (
    <div className="page-container pb-24 min-h-screen">
      <motion.div
        className="px-5 pt-14 pb-6"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold text-white">Scan Receipt</h1>
        <p className="text-white/40 text-sm mt-1">Take or upload a photo of any receipt</p>
      </motion.div>

      <AnimatePresence mode="wait">
        {/* IDLE */}
        {stage === 'idle' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="px-5 space-y-4"
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={e => processFile(e.target.files[0])}
            />

            {/* Main upload zone */}
            <motion.div
              onDragOver={e => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); processFile(e.dataTransfer.files[0]) }}
              onClick={() => fileRef.current?.click()}
              animate={{ borderColor: dragOver ? 'rgba(124,111,247,0.6)' : 'rgba(124,111,247,0.2)', scale: dragOver ? 1.01 : 1 }}
              className="rounded-3xl p-10 text-center cursor-pointer transition-all"
              style={{
                background: dragOver ? 'rgba(124,111,247,0.08)' : 'rgba(124,111,247,0.04)',
                border: '2px dashed rgba(124,111,247,0.25)',
              }}
            >
              <motion.div
                className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-5 glass-card-violet"
                animate={{ y: [0, -6, 0] }}
                transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
              >
                <Camera className="w-10 h-10 text-violet" />
              </motion.div>
              <h3 className="text-white font-bold text-lg mb-2">Snap or upload a receipt</h3>
              <p className="text-white/40 text-sm">Tap to use camera, or drag & drop an image</p>
            </motion.div>

            <div className="flex gap-3">
              <button
                onClick={() => fileRef.current?.click()}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                <Camera className="w-4 h-4" /> Camera
              </button>
              <button
                onClick={() => { const f = document.createElement('input'); f.type='file'; f.accept='image/*'; f.onchange=e=>processFile(e.target.files[0]); f.click() }}
                className="btn-ghost flex-1 flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4" /> Upload
              </button>
            </div>

            <button
              onClick={loadDemo}
              className="w-full py-3 rounded-2xl text-sm font-semibold transition-all"
              style={{ background: 'rgba(0,212,160,0.08)', border: '1px solid rgba(0,212,160,0.2)', color: '#00D4A0' }}
            >
              ✨ Load demo receipt (for testing)
            </button>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-2xl text-sm text-coral"
                style={{ background: 'rgba(255,107,107,0.1)', border: '1px solid rgba(255,107,107,0.2)' }}
              >
                {error}
              </motion.div>
            )}
          </motion.div>
        )}

        {/* SCANNING */}
        {stage === 'scanning' && (
          <motion.div
            key="scanning"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-5 space-y-6"
          >
            <div className="relative rounded-3xl overflow-hidden" style={{ maxHeight: 340 }}>
              {imageUrl && (
                <img src={imageUrl} alt="Receipt" className="w-full object-cover" style={{ maxHeight: 340 }} />
              )}
              {/* Scanning overlay */}
              <div
                className="absolute inset-0 rounded-3xl"
                style={{ background: 'rgba(7,7,15,0.4)' }}
              />
              {/* Laser line */}
              <motion.div
                className="absolute left-0 right-0 h-0.5 z-10"
                style={{ background: 'linear-gradient(90deg, transparent, #7C6FF7, #A78BFA, #7C6FF7, transparent)', boxShadow: '0 0 12px rgba(124,111,247,0.8)' }}
                animate={{ top: ['0%', '100%'] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              />
              {/* Corner brackets */}
              {[
                { top: 12, left: 12 }, { top: 12, right: 12 },
                { bottom: 12, left: 12 }, { bottom: 12, right: 12 }
              ].map((style, i) => (
                <div
                  key={i}
                  className="absolute w-6 h-6"
                  style={{
                    ...style,
                    borderTop: i < 2 ? '2px solid #7C6FF7' : 'none',
                    borderBottom: i >= 2 ? '2px solid #7C6FF7' : 'none',
                    borderLeft: i % 2 === 0 ? '2px solid #7C6FF7' : 'none',
                    borderRight: i % 2 === 1 ? '2px solid #7C6FF7' : 'none',
                    boxShadow: '0 0 8px rgba(124,111,247,0.5)',
                  }}
                />
              ))}
            </div>

            <div className="glass-card p-5">
              <div className="flex justify-between items-center mb-3">
                <p className="text-white font-semibold">Reading receipt...</p>
                <span className="text-violet-light font-bold">{progress}%</span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: 'linear-gradient(90deg, #7C6FF7, #A78BFA)' }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <p className="text-white/30 text-xs mt-3 text-center">This can take 15–30 seconds for first use</p>
            </div>
          </motion.div>
        )}

        {/* REVIEW */}
        {stage === 'review' && parsed && (
          <motion.div
            key="review"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="px-5 space-y-4"
          >
            {/* Verdict banner */}
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="p-4 rounded-2xl flex items-center gap-3"
              style={{
                background: `${necColors[parsed.necessityScore] || '#6B7280'}15`,
                border: `1px solid ${necColors[parsed.necessityScore] || '#6B7280'}30`,
              }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${necColors[parsed.necessityScore]}20` }}
              >
                <span className="text-xl">{getCategoryMeta(parsed.category).emoji || '🧾'}</span>
              </div>
              <div>
                <p className="text-white font-bold">{parsed.merchant || 'Unknown Merchant'}</p>
                <p className="text-xs font-semibold mt-0.5" style={{ color: necColors[parsed.necessityScore] }}>
                  {NECESSITY_LABELS[parsed.necessityScore]} · {parsed.category}
                </p>
              </div>
              <div className="ml-auto text-right">
                <p className="text-white font-extrabold text-xl">${parsed.total?.toFixed(2)}</p>
              </div>
            </motion.div>

            {/* Editable fields */}
            <div className="glass-card p-5 space-y-4">
              <h3 className="font-bold text-white">Review & Edit</h3>

              <div>
                <label className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-1.5 block">Merchant</label>
                <input
                  className="input-field"
                  value={parsed.merchant}
                  onChange={e => setParsed(p => ({ ...p, merchant: e.target.value }))}
                />
              </div>

              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-1.5 block">Total ($)</label>
                  <input
                    className="input-field"
                    type="number"
                    step="0.01"
                    value={parsed.total}
                    onChange={e => setParsed(p => ({ ...p, total: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-1.5 block">Date</label>
                  <input
                    className="input-field"
                    type="date"
                    value={parsed.date}
                    onChange={e => setParsed(p => ({ ...p, date: e.target.value }))}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-1.5 block">Category</label>
                <CategoryPicker
                  value={parsed.category}
                  onChange={cat => {
                    const meta = getCategoryMeta(cat)
                    setParsed(p => ({ ...p, category: cat, necessityScore: meta.necessityScore }))
                  }}
                />
              </div>

              {/* Necessity */}
              <div>
                <label className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-1.5 block">Necessity</label>
                <div className="flex gap-2">
                  {Object.entries(NECESSITY_LABELS).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setParsed(p => ({ ...p, necessityScore: key }))}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                        parsed.necessityScore === key ? '' : 'opacity-40'
                      }`}
                      style={{
                        background: parsed.necessityScore === key ? `${necColors[key]}20` : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${parsed.necessityScore === key ? necColors[key] + '50' : 'rgba(255,255,255,0.06)'}`,
                        color: necColors[key],
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Items */}
            {parsed.items?.length > 0 && (
              <div className="glass-card p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-white">Items</h3>
                  <button onClick={addItem} className="text-violet-light text-xs font-semibold flex items-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
                <div className="space-y-2">
                  {parsed.items.map((item, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex gap-2 items-center"
                    >
                      <input
                        className="input-field flex-1 text-sm py-2"
                        placeholder="Item name"
                        value={item.name}
                        onChange={e => updateItem(i, 'name', e.target.value)}
                      />
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm">$</span>
                        <input
                          className="input-field w-20 text-sm py-2 pl-7"
                          type="number"
                          step="0.01"
                          value={item.price}
                          onChange={e => updateItem(i, 'price', e.target.value)}
                        />
                      </div>
                      <button onClick={() => removeItem(i)} className="p-2 text-white/20 hover:text-coral transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Raw OCR toggle */}
            {rawText && (
              <button
                onClick={() => setShowRaw(r => !r)}
                className="w-full text-xs text-white/30 flex items-center justify-center gap-1 py-2"
              >
                <Edit3 className="w-3 h-3" />
                {showRaw ? 'Hide' : 'Show'} raw OCR text
              </button>
            )}
            {showRaw && rawText && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                className="glass-card p-4 text-xs text-white/40 font-mono whitespace-pre-wrap overflow-auto max-h-40"
              >
                {rawText}
              </motion.div>
            )}

            <div className="flex gap-3 pb-4">
              <button className="btn-ghost flex-1 flex items-center justify-center gap-2" onClick={() => { setStage('idle'); setImageUrl(null); setParsed(null) }}>
                <X className="w-4 h-4" /> Discard
              </button>
              <button className="btn-primary flex-1 flex items-center justify-center gap-2" onClick={handleSave}>
                <Check className="w-4 h-4" /> Save Receipt
              </button>
            </div>
          </motion.div>
        )}

        {/* SAVED */}
        {stage === 'saved' && (
          <motion.div
            key="saved"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center px-5 py-20 text-center relative overflow-hidden"
          >
            {/* Confetti particles */}
            {Array.from({ length: 18 }).map((_, i) => {
              const colors = ['#7C6FF7','#00D4A0','#FF6B6B','#F59E0B','#A78BFA','#34EAB9']
              const color = colors[i % colors.length]
              const size  = Math.random() * 8 + 6
              const x     = (Math.random() - 0.5) * 260
              const rot   = Math.random() * 720 - 360
              return (
                <motion.div key={i}
                  className="absolute rounded-sm"
                  style={{ width: size, height: size * 0.5, background: color, top: '30%', left: '50%', borderRadius: 2 }}
                  initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 }}
                  animate={{ x, y: -(Math.random() * 180 + 80), opacity: 0, rotate: rot, scale: 0.3 }}
                  transition={{ duration: 1.2 + Math.random() * 0.5, ease: 'easeOut', delay: i * 0.04 }}
                />
              )
            })}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.2, 1] }}
              transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
              className="w-28 h-28 rounded-[32px] flex items-center justify-center mb-6 relative"
              style={{ background: 'rgba(0,212,160,0.15)', border: '2px solid rgba(0,212,160,0.35)', boxShadow: '0 0 40px rgba(0,212,160,0.25)' }}
            >
              <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 300, delay: 0.25 }}>
                <Check className="w-14 h-14 text-mint" />
              </motion.div>
            </motion.div>
            <motion.h2 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="text-3xl font-extrabold text-white mb-2">
              Receipt saved!
            </motion.h2>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}
              className="text-white/40 text-sm">
              Heading back to dashboard...
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
