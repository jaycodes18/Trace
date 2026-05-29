const CATEGORY_RULES = {
  Coffee: {
    keywords: ['starbucks', 'dunkin', 'dunkin donuts', 'coffee', 'latte', 'espresso', 'cappuccino', 'frappuccino', 'brew', 'roast', 'cafe', 'peet', 'dutch bros', 'tim hortons'],
    necessityScore: 'easily_cut',
    color: '#F59E0B',
    emoji: '☕',
  },
  'Dining Out': {
    keywords: ["mcdonald's", 'mcdonalds', 'burger king', 'wendy', 'subway', 'chipotle', 'taco bell', 'pizza', 'domino', 'papa john', 'kfc', 'chick-fil-a', 'popeyes', 'five guys', 'shake shack', 'panera', 'diner', 'grill', 'restaurant', 'bistro', 'sushi', 'ramen', 'noodle', 'thai', 'chinese', 'italian', 'bbq', 'steakhouse', 'ihop', 'denny'],
    necessityScore: 'could_reduce',
    color: '#F97316',
    emoji: '🍔',
  },
  'Food Delivery': {
    keywords: ['uber eats', 'doordash', 'grubhub', 'postmates', 'instacart', 'delivery', 'food delivery'],
    necessityScore: 'easily_cut',
    color: '#EF4444',
    emoji: '🛵',
  },
  Groceries: {
    keywords: ['whole foods', 'trader joe', 'kroger', 'safeway', 'publix', 'aldi', 'walmart', 'costco', 'target', 'sprouts', 'wegmans', 'heb', 'harris teeter', 'giant', 'stop & shop', 'grocery', 'supermarket', 'market', 'food co'],
    necessityScore: 'essential',
    color: '#00D4A0',
    emoji: '🛒',
  },
  Gas: {
    keywords: ['shell', 'bp', 'exxon', 'chevron', 'mobil', 'sunoco', 'speedway', 'circle k', 'wawa', 'marathon', 'phillips', 'fuel', 'gas station', 'gasoline', 'gallon'],
    necessityScore: 'essential',
    color: '#6B7280',
    emoji: '⛽',
  },
  Subscriptions: {
    keywords: ['netflix', 'spotify', 'hulu', 'disney', 'amazon prime', 'apple music', 'youtube premium', 'hbo', 'paramount', 'peacock', 'subscription', 'monthly plan', 'annual plan', 'membership', 'adobe', 'microsoft 365', 'icloud', 'google one'],
    necessityScore: 'could_reduce',
    color: '#7C6FF7',
    emoji: '📱',
  },
  Shopping: {
    keywords: ['amazon', 'ebay', 'etsy', 'nordstrom', 'macy', 'h&m', 'zara', 'gap', 'old navy', 'forever 21', 'urban outfitters', 'marshall', 'tj maxx', 'ross', 'clothing', 'apparel', 'shoes', 'accessories', 'online order', 'best buy', 'apple store'],
    necessityScore: 'could_reduce',
    color: '#EC4899',
    emoji: '🛍️',
  },
  Health: {
    keywords: ['cvs', 'walgreens', 'rite aid', 'pharmacy', 'medicine', 'prescription', 'doctor', 'clinic', 'hospital', 'dental', 'vision', 'urgent care', 'gym', 'planet fitness', 'vitamin', 'supplement', 'health', 'medical'],
    necessityScore: 'essential',
    color: '#10B981',
    emoji: '💊',
  },
  Transportation: {
    keywords: ['uber', 'lyft', 'taxi', 'metro', 'subway', 'bus', 'train', 'amtrak', 'transit', 'parking', 'toll', 'car wash', 'auto repair', 'jiffy lube'],
    necessityScore: 'essential',
    color: '#3B82F6',
    emoji: '🚗',
  },
  Entertainment: {
    keywords: ['movie', 'cinema', 'amc', 'regal', 'theater', 'theatre', 'concert', 'event', 'ticket', 'bowling', 'arcade', 'game', 'bar', 'club', 'nightlife', 'dave & buster'],
    necessityScore: 'could_reduce',
    color: '#8B5CF6',
    emoji: '🎬',
  },
}

export function categorize(merchant, items = []) {
  const text = [merchant, ...items.map(i => i.name)].join(' ').toLowerCase()

  for (const [category, rule] of Object.entries(CATEGORY_RULES)) {
    if (rule.keywords.some(kw => text.includes(kw))) {
      return { category, ...rule }
    }
  }

  return {
    category: 'Other',
    necessityScore: 'could_reduce',
    color: '#6B7280',
    emoji: '🧾',
  }
}

export function getCategoryMeta(category) {
  return CATEGORY_RULES[category] || { color: '#6B7280', emoji: '🧾', necessityScore: 'could_reduce' }
}

export const NECESSITY_LABELS = {
  essential: 'Essential',
  could_reduce: 'Could Reduce',
  easily_cut: 'Easily Cut',
}

export const ALL_CATEGORIES = Object.keys(CATEGORY_RULES)

export function parseReceiptText(rawText) {
  const lines = rawText
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 1)

  const pricePattern = /\$?\s*(\d{1,4}[.,]\d{2})\b/
  const totalPattern = /\b(total|amount due|balance|subtotal|grand total|order total)\b/i

  let merchant = 'Unknown Merchant'
  for (const line of lines.slice(0, 6)) {
    if (!pricePattern.test(line) && line.length > 2 && !/^\d+$/.test(line)) {
      merchant = line.replace(/[^a-zA-Z0-9\s'&.-]/g, '').trim()
      if (merchant.length > 2) break
    }
  }

  const items = []
  let total = 0

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const priceMatch = line.match(pricePattern)
    if (!priceMatch) continue

    const price = parseFloat(priceMatch[1].replace(',', '.'))
    if (isNaN(price) || price <= 0 || price > 9999) continue

    if (totalPattern.test(line)) {
      if (price > total) total = price
      continue
    }

    const name = line.replace(pricePattern, '').replace(/\$/g, '').trim()
    const cleanName = name.replace(/[^a-zA-Z0-9\s]/g, '').trim()

    if (cleanName.length > 1 && cleanName.length < 50) {
      items.push({ name: cleanName, price })
    } else if (i > 0) {
      const prev = lines[i - 1].replace(/[^a-zA-Z0-9\s]/g, '').trim()
      if (prev.length > 1 && !pricePattern.test(prev)) {
        items.push({ name: prev, price })
      }
    }
  }

  if (total === 0 && items.length > 0) {
    total = parseFloat(items.reduce((s, item) => s + item.price, 0).toFixed(2))
  }

  const { category, necessityScore } = categorize(merchant, items)

  return { merchant, items, total, category, necessityScore }
}
