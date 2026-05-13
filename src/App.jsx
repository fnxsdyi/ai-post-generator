import { useState, useEffect, useCallback } from 'react'

// ─── Constants ───────────────────────────────────────────────
const FREE_DAILY_LIMIT = 5
const STORAGE_KEY_USAGE = 'apg_usage'
const STORAGE_KEY_DATE = 'apg_date'

const PLATFORMS = [
  { id: 'tiktok', label: 'TikTok', icon: '🎭', placeholder: 'e.g. 5 AI tools that actually save you hours every day', color: 'from-pink-500 via-red-500 to-rose-500' },
  { id: 'youtube', label: 'YouTube Shorts', icon: '▶️', placeholder: 'e.g. How I built a $10K/mo side hustle with no experience', color: 'from-red-600 to-red-700' },
  { id: 'twitter', label: 'Twitter/X', icon: '𝕏', placeholder: 'e.g. Unpopular opinion: remote work is overrated — here\'s why', color: 'from-slate-800 to-zinc-900' },
  { id: 'instagram', label: 'Instagram', icon: '📷', placeholder: 'e.g. Morning routine that doubled my productivity', color: 'from-purple-500 to-pink-500' },
  { id: 'linkedin', label: 'LinkedIn', icon: '💼', placeholder: 'e.g. Lessons from scaling a team from 5 to 50 in 12 months', color: 'from-blue-600 to-blue-700' },
]

const SYSTEM_PROMPTS = {
  tiktok: `You are a TikTok viral content strategist with 10M+ combined views across creator accounts. Based on the user's topic, generate 3 TikTok video scripts.
Each script must include:
- Hook line (first 2 seconds — must stop the scroll immediately)
- Script body (60-90 words, optimized for voiceover pacing)
- On-screen text suggestion (what text overlays to show)
- 3-5 relevant hashtags
- Suggested trending sound/music category
Style: Gen Z energy, punchy, fast-paced, authentic (not corporate). Use casual language, short sentences.
Output format: separate each script with ===`,

  youtube: `You are a YouTube Shorts content expert with multiple viral videos (1M+ views). Based on the user's topic, generate 3 YouTube Shorts scripts.
Each script must include:
- Hook (first 3 seconds — pattern interrupt or bold claim)
- Script body (60-90 words, conversational but authoritative)
- CTA (what to say in the last 2 seconds to drive engagement)
- 3-5 relevant hashtags
- Suggested title (compelling, under 60 characters)
Style: Energetic but informative, value-packed, "just learned this" energy. Think MrBeast meets educational content.
Output format: separate each script with ===`,

  twitter: `You are an elite social media copywriter for Twitter/X with a track record of viral threads. Based on the user's topic, generate 5 tweets.
Requirements:
- Each tweet under 280 characters
- Mix of styles: 1 thought-provoking take, 1 hot take/contrarian, 1 actionable thread starter, 1 humorous observation, 1 data-backed insight
- Use 1-2 relevant hashtags per tweet max
- Be witty, sharp, and engagement-bait (but authentic, not clickbait)
- Each tweet should work standalone AND potentially as a thread starter
Output format: separate each tweet with ===`,

  instagram: `You are an Instagram content expert with 500k+ followers across niches. Based on the user's topic, generate 3 Instagram posts.
Each post must include:
- First line (the hook — must stop the scroll in feed)
- Caption body (150-200 words, storytelling style with line breaks)
- Engagement question or CTA at the end
- 5-6 relevant hashtags (mix of broad and niche)
- Suggested post format (carousel, reel, or single image)
Style: Aesthetic, aspirational but relatable. Think "friend who has it all together sharing real talk."
Output format: separate each post with ===`,

  linkedin: `You are a LinkedIn Top Voice content strategist who regularly gets 100k+ impressions per post. Based on the user's topic, generate 2 LinkedIn posts.
Each post must include:
- Opening hook (counter-intuitive statement, bold claim, or surprising statistic)
- Story or insight (2-3 short paragraphs, personal tone with data backing)
- Key takeaway or framework
- Engagement question (that invites real discussion, not just likes)
- 3-5 relevant hashtags
Style: Professional but conversational. No corporate jargon. Write like you're talking to a smart friend over coffee, not giving a TED talk.
Output format: separate each post with ===`,
}

const API_URL = 'https://api.deepseek.com/v1/chat/completions'
const API_KEY = 'sk-09b437dbb3f14e7f9b41823ead121917'
const API2D_URL = 'https://oa.api2d.com/v1/chat/completions'
const API2D_KEY = 'fk246068-fK9H-4V4Q-bd83-aaaaaaaaaaaa'

const PLANS = [
  {
    name: 'Free',
    price: '$0',
    period: '',
    features: ['5 generations/day', 'All 5 platforms', 'Basic quality'],
    cta: 'Current Plan',
    highlighted: false,
    popular: false,
  },
  {
    name: 'Pro',
    price: '$19',
    period: '/month',
    features: ['100 generations/day', 'All 5 platforms', 'History & favorites', 'Priority API access', 'Export to CSV'],
    cta: 'Upgrade to Pro',
    highlighted: true,
    popular: true,
  },
  {
    name: 'Business',
    price: '$49',
    period: '/month',
    features: ['Unlimited generations', 'All 5 platforms', 'Team collaboration', 'API access', 'Custom brand voice', 'Priority support'],
    cta: 'Contact Sales',
    highlighted: false,
    popular: false,
  },
]

// ─── Usage Limit Hook ────────────────────────────────────────
function useDailyLimit() {
  const [usage, setUsage] = useState(() => {
    const savedDate = localStorage.getItem(STORAGE_KEY_DATE)
    const today = new Date().toDateString()
    if (savedDate === today) {
      return parseInt(localStorage.getItem(STORAGE_KEY_USAGE) || '0', 10)
    }
    return 0
  })

  useEffect(() => {
    const today = new Date().toDateString()
    localStorage.setItem(STORAGE_KEY_DATE, today)
    localStorage.setItem(STORAGE_KEY_USAGE, String(usage))
  }, [usage])

  const canGenerate = usage < FREE_DAILY_LIMIT
  const remaining = FREE_DAILY_LIMIT - usage

  const increment = useCallback(() => {
    setUsage(prev => prev + 1)
  }, [])

  return { usage, remaining, canGenerate, increment }
}

// ─── Pages ───────────────────────────────────────────────────

function PricingPage({ onBack }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      <header className="border-b border-slate-700/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={onBack} className="text-slate-400 hover:text-white transition-colors text-lg">← Back</button>
          <h1 className="text-lg font-bold">Pricing</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Choose Your Plan
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Start free. Upgrade when you need more power.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {PLANS.map(plan => (
            <div
              key={plan.name}
              className={`relative rounded-2xl p-6 flex flex-col ${
                plan.highlighted
                  ? 'bg-gradient-to-b from-blue-600/20 to-purple-600/10 border-2 border-blue-500/50 shadow-xl shadow-blue-500/10'
                  : 'bg-slate-800/50 border border-slate-700/50'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-500 to-purple-500 text-xs font-semibold px-3 py-1 rounded-full">
                  Most Popular
                </div>
              )}

              <div className="mb-4">
                <h3 className="text-lg font-semibold mb-1">{plan.name}</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-slate-400">{plan.period}</span>
                </div>
              </div>

              <ul className="space-y-2 flex-1 mb-6">
                {plan.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                    <span className="text-green-400 mt-0.5">✓</span>
                    {f}
                  </li>
                ))}
              </ul>

              <a
                href={plan.name === 'Business' ? 'mailto:hello@kaki.llc?subject=Business%20Plan%20Inquiry' : 'https://www.buymeacoffee.com/'}
                target="_blank"
                rel="noopener noreferrer"
                className={`block w-full text-center py-3 rounded-xl font-semibold text-sm transition-all ${
                  plan.highlighted
                    ? 'bg-gradient-to-r from-blue-500 to-purple-500 hover:scale-105 shadow-lg text-white'
                    : plan.name === 'Free'
                    ? 'bg-slate-700 text-slate-400 cursor-default'
                    : 'bg-slate-700 hover:bg-slate-600 text-white'
                }`}
              >
                {plan.cta}
              </a>
            </div>
          ))}
        </div>

        <p className="text-center text-xs text-slate-500 mt-8">
          All plans include SSL security · No credit card required for Free · Cancel anytime
        </p>
      </main>
    </div>
  )
}

function PolicyPage({ title, content, onBack }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white" translate="no">
      <header className="border-b border-slate-700/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={onBack} className="text-slate-400 hover:text-white transition-colors text-lg">← Back</button>
          <h1 className="text-lg font-bold">{title}</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="space-y-4 text-slate-300 leading-relaxed">
          {content.map((section, i) => (
            <div key={i}>
              {section.heading && <h2 className="text-lg font-semibold text-white mt-6 mb-2">{section.heading}</h2>}
              <p className="text-sm whitespace-pre-wrap">{section.text}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}

// ─── Main App ────────────────────────────────────────────────
function App() {
  const [page, setPage] = useState('home')
  const [topic, setTopic] = useState('')
  const [platform, setPlatform] = useState('tiktok')
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copiedIndex, setCopiedIndex] = useState(-1)

  const { remaining, canGenerate, increment } = useDailyLimit()
  const currentPlatform = PLATFORMS.find(p => p.id === platform)

  const generate = async () => {
    if (!topic.trim()) return
    if (!canGenerate) {
      setError(`You've used all ${FREE_DAILY_LIMIT} free generations today. Upgrade to Pro for more!`)
      return
    }

    setLoading(true)
    setError('')
    setPosts([])

    try {
      let data
      try {
        const res = await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${API_KEY}` },
          body: JSON.stringify({
            model: 'deepseek-chat',
            messages: [
              { role: 'system', content: SYSTEM_PROMPTS[platform] },
              { role: 'user', content: topic }
            ],
            temperature: 0.85,
            max_tokens: 2000,
          })
        })
        if (!res.ok) throw new Error(`DeepSeek ${res.status}`)
        data = await res.json()
      } catch {
        console.log('DeepSeek failed, trying API2D...')
        const res = await fetch(API2D_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${API2D_KEY}` },
          body: JSON.stringify({
            model: 'gpt-4o',
            messages: [
              { role: 'system', content: SYSTEM_PROMPTS[platform] },
              { role: 'user', content: topic }
            ],
            temperature: 0.85,
            max_tokens: 2000,
          })
        })
        if (!res.ok) throw new Error(`API2D ${res.status}`)
        data = await res.json()
      }

      const content = data.choices?.[0]?.message?.content || ''
      const items = content
        .split(/===|\n\n+/)
        .map(s => s.replace(/^(\d+)[\.\)]\s*/, '').trim())
        .filter(s => s.length > 15)
        .slice(0, 5)

      if (items.length === 0) throw new Error('AI returned empty content. Try a different topic!')
      setPosts(items)
      increment()
    } catch (err) {
      console.error(err)
      setError(err.message.includes('API') ? 'Service temporarily busy. Please try again.' : err.message)
    } finally {
      setLoading(false)
    }
  }

  const copyPost = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(-1), 2000)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.cssText = 'position:fixed;left:-9999px'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(-1), 2000)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      generate()
    }
  }

  // ─── Route: Pricing ────────────────────────────────────
  if (page === 'pricing') return <PricingPage onBack={() => setPage('home')} />

  // ─── Route: Privacy Policy ─────────────────────────────
  if (page === 'privacy') {
    return <PolicyPage title="Privacy Policy" onBack={() => setPage('home')} content={[
      { heading: 'Privacy Policy', text: `Last updated: May 2026\n\nAt AI Post Generator ("we", "us", "our"), we respect your privacy and are committed to protecting your personal data.` },
      { heading: 'Information We Collect', text: `• Usage data: number of generations, platform preferences (stored locally in your browser)\n• No account required — we don't collect your name, email, or personal identity\n• No tracking cookies or third-party analytics` },
      { heading: 'How We Use Data', text: `• To enforce daily usage limits (localStorage only)\n• To improve our AI prompt quality (anonymized aggregate data only)` },
      { heading: 'Data Storage & Security', text: `• All generation data is stored in your browser's localStorage — never sent to our servers\n• API calls are made directly to DeepSeek/OpenAI endpoints\n• We do not have access to your generated content after it leaves your browser` },
      { heading: 'Third-Party Services', text: `• DeepSeek API (deepseek.com) and API2D for AI text generation\n• Cloudflare Pages for hosting\n• PayPal / Buy Me a Coffee for payments (when applicable)` },
      { heading: 'Your Rights', text: `• Clear all data anytime by clearing your browser data for this site\n• No account = no data to delete — you're in control\n• Questions? Contact hello@mailoil.com` },
      { heading: 'Changes to This Policy', text: `We may update this policy periodically. Changes will be posted on this page.` },
    ]} />
  }

  // ─── Route: Terms of Service ───────────────────────────
  if (page === 'terms') {
    return <PolicyPage title="Terms of Service" onBack={() => setPage('home')} content={[
      { heading: 'Terms of Service', text: `Last updated: May 2026\n\nBy using AI Post Generator ("the Service"), you agree to these terms.` },
      { heading: 'Acceptable Use', text: `• You may use generated content for personal and commercial purposes\n• You are responsible for reviewing and editing content before publishing\n• Do not use the service for illegal, harmful, or misleading content\n• Do not attempt to abuse or circumvent usage limits` },
      { heading: 'Intellectual Property', text: `• AI-generated content belongs to you — use it however you want\n• The service itself (code, design, branding) remains our property` },
      { heading: 'Service Availability', text: `• We strive for high uptime but make no guarantees\n• We may modify or discontinue the service at any time\n• Free tier usage is subject to fair use limits` },
      { heading: 'Disclaimer', text: `• AI-generated content may contain inaccuracies — always review before publishing\n• We are not liable for any consequences of using generated content\n• The service is provided "as is" without warranties` },
      { heading: 'Contact', text: `Questions? Reach us at hello@kaki.llc` },
    ]} />
  }

  // ─── Route: Home / Generator ───────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white" translate="no">
      {/* Header */}
      <header className="border-b border-slate-700/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xl font-bold shadow-lg">
              ✍️
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">AI Post Generator</h1>
              <p className="text-xs text-slate-400">One topic → Multiple platform posts</p>
            </div>
          </div>
          <nav className="flex items-center gap-3">
            <button
              onClick={() => setPage('pricing')}
              className="text-xs text-slate-400 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-slate-800/50"
            >
              Pricing
            </button>
            <div className="flex items-center gap-1.5 text-xs bg-slate-800/60 px-3 py-1.5 rounded-lg border border-slate-700/50">
              <span className="text-blue-400">⚡</span>
              <span className={remaining <= 1 ? 'text-amber-400 font-medium' : 'text-slate-300'}>
                {remaining}/{FREE_DAILY_LIMIT} free
              </span>
            </div>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* Platform Selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-300 mb-3">Choose Platform</label>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map(p => (
              <button
                key={p.id}
                onClick={() => setPlatform(p.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  platform === p.id
                    ? `bg-gradient-to-r ${p.color} text-white shadow-lg scale-105`
                    : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700/50 border border-slate-700'
                }`}
              >
                <span>{p.icon}</span>
                <span>{p.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-300 mb-3">
            Your topic
          </label>
          <textarea
            value={topic}
            onChange={e => setTopic(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={currentPlatform?.placeholder}
            rows={3}
            translate="no"
            className="notranslate w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 resize-none transition-all"
          />
          <div className="mt-3 flex items-center gap-3">
            <button
              onClick={generate}
              disabled={!topic.trim() || loading || !canGenerate}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all ${
                !topic.trim() || loading || !canGenerate
                  ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                  : `bg-gradient-to-r ${currentPlatform?.color} text-white hover:scale-105 shadow-lg`
              }`}
            >
              {loading ? (
                <>
                  <span className="animate-spin">⚡</span>
                  <span>Generating...</span>
                </>
              ) : !canGenerate ? (
                <>
                  <span>🔒</span>
                  <span>Daily limit reached</span>
                </>
              ) : (
                <>
                  <span>✨</span>
                  <span>Generate for {currentPlatform?.label}</span>
                </>
              )}
            </button>
            <span className="text-xs text-slate-500">Press Enter to generate</span>
            {!canGenerate && (
              <button
                onClick={() => setPage('pricing')}
                className="text-xs text-blue-400 hover:text-blue-300 underline ml-auto"
              >
                Upgrade for more →
              </button>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-red-900/30 border border-red-800/50 text-red-300 text-sm flex items-start gap-2">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Output */}
        {posts.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-medium text-slate-300">
                  Generated {posts.length} post{posts.length > 1 ? 's' : ''}
                </h2>
                <span className="text-xs text-slate-500 bg-slate-800/50 px-2 py-1 rounded-lg">
                  {currentPlatform?.icon} {currentPlatform?.label}
                </span>
              </div>
              <span className="text-xs text-slate-500">
                {remaining} remaining today
              </span>
            </div>
            <div className="space-y-4">
              {posts.map((post, index) => (
                <div
                  key={index}
                  className="group relative p-5 rounded-2xl bg-slate-800/40 border border-slate-700/50 hover:border-slate-600/50 transition-all"
                  translate="no"
                >
                  <div className="absolute top-3 right-3 text-xs text-slate-600 font-mono">#{index + 1}</div>
                  <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap pr-8 notranslate">
                    {post}
                  </div>
                  <div className="mt-3">
                    <button
                      onClick={() => copyPost(post, index)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        copiedIndex === index
                          ? 'bg-green-600/20 text-green-400 border border-green-600/30'
                          : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 border border-transparent'
                      }`}
                    >
                      {copiedIndex === index ? '✓ Copied!' : '📋 Copy'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {!loading && posts.length === 0 && !error && (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">{currentPlatform?.icon}</div>
            <h3 className="text-lg font-medium text-slate-300 mb-2">
              Enter a topic to get started
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              AI-crafted {currentPlatform?.label} posts, ready in seconds
            </p>
            <div className="flex items-center justify-center gap-6 text-xs text-slate-600">
              <span>✅ {FREE_DAILY_LIMIT} free/day</span>
              <span>✅ 5 platforms</span>
              <span>✅ No sign-up</span>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-12">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <div className="flex items-center gap-4">
              <span>AI Post Generator · Built with ❤️</span>
              <a href="https://kaki.llc" className="hover:text-slate-400 transition-colors">kaki.llc</a>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={() => setPage('privacy')} className="hover:text-slate-400 transition-colors">Privacy</button>
              <button onClick={() => setPage('terms')} className="hover:text-slate-400 transition-colors">Terms</button>
              <a href="mailto:hello@mailoil.com" className="hover:text-slate-400 transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
