import { useEffect, useMemo, useState } from 'react'
import { Building2, Coins, Gift, Users, Zap, Trophy, ChevronRight, Plus, CheckCircle2, BriefcaseBusiness, Sparkles } from 'lucide-react'
import { supabase } from './supabase'
type Tab = 'home' | 'business' | 'tasks' | 'friends'
type Biz = { id: string; name: string; icon: string; cost: number; income: number; description: string }
type State = { coins: number; owned: Record<string, number>; lastClaim: number; completed: string[]; referrals: number }

const businesses: Biz[] = [
  { id: 'shop', name: 'Neon Store', icon: '🏪', cost: 500, income: 10, description: 'Your first retail empire' },
  { id: 'miner', name: 'Crypto Mine', icon: '⛏️', cost: 2000, income: 45, description: 'Turn computing power into profit' },
  { id: 'datacenter', name: 'Data Center', icon: '🖥️', cost: 8000, income: 200, description: 'Power the digital underground' },
  { id: 'bank', name: 'Neon Bank', icon: '🏦', cost: 30000, income: 900, description: 'Make capital work for you' },
]
const initial: State = { coins: 1000, owned: { shop: 1 }, lastClaim: Date.now(), completed: [], referrals: 0 }
const SAVE_KEY = 'coin-tycoon-mvp-v1'

function loadState(): State {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return initial
    const parsed = JSON.parse(raw) as State
    return { ...initial, ...parsed, lastClaim: parsed.lastClaim || Date.now() }
  } catch { return initial }
}
const fmt = (n: number) => Math.floor(n).toLocaleString('en-US')
const hourly = (s: State) => businesses.reduce((sum, b) => sum + (s.owned[b.id] || 0) * b.income, 0)
const money = (s: State) => Math.min(8 * 60 * 60, Math.max(0, (Date.now() - s.lastClaim) / 1000)) * hourly(s) / 3600

export default function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [state, setState] = useState<State>(loadState)
  const [businessList, setBusinessList] = useState<Biz[]>(businesses)
  useEffect(() => {
  let active = true

  const loadBusinesses = async () => {
    const { data, error } = await supabase
      .from('businesses')
      .select('name, description, base_price, income_per_hour')
      .eq('is_active', true)

    if (error || !data || !active) return

    const updated = data.map((b) => {
      const local = businesses.find((x) => x.name === b.name)

      return {
        id: local?.id ?? b.name,
        name: b.name,
        icon: local?.icon ?? '',
        cost: Number(b.base_price),
        income: Number(b.income_per_hour),
        description: b.description ?? ''
      }
    })

    setBusinessList(updated)
  }

  loadBusinesses()

  return () => {
    active = false
  }
}, [])
  const [now, setNow] = useState(Date.now())
  const [notice, setNotice] = useState('')
  const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user
  const displayName = tgUser?.first_name || 'Tycoon'
  const totalBusinesses = Object.values(state.owned).reduce((a, b) => a + b, 0)
  const income = hourly(state)
  const pending = useMemo(() => money(state), [state, now])

  useEffect(() => { localStorage.setItem(SAVE_KEY, JSON.stringify(state)) }, [state])
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  useEffect(() => { if (notice) { const t = window.setTimeout(() => setNotice(''), 2400); return () => clearTimeout(t) } }, [notice])

  const buy = (b: Biz) => {
    const owned = state.owned[b.id] || 0
    const price = Math.floor(b.cost * Math.pow(1.55, owned))
    if (state.coins < price) { setNotice('Not enough coins yet'); return }
    setState(s => ({ ...s, coins: s.coins - price, owned: { ...s.owned, [b.id]: (s.owned[b.id] || 0) + 1 } }))
    setNotice(`${b.name} acquired`)
  }
  const collect = () => {
    const amount = Math.floor(pending)
    if (amount < 1) { setNotice('Your vault is still filling'); return }
    setState(s => ({ ...s, coins: s.coins + amount, lastClaim: Date.now() }))
    setNotice(`+${fmt(amount)} coins collected`)
  }
  const completeTask = (id: string, reward: number) => {
    if (state.completed.includes(id)) return
    setState(s => ({ ...s, coins: s.coins + reward, completed: [...s.completed, id] }))
    setNotice(`Task complete · +${reward}`)
  }
  const invite = async () => {
    const bot = 'YOUR_BOT_USERNAME'
    const link = `https://t.me/${bot}?startapp=ref_${tgUser?.id || 'demo'}`
    try {
      if (navigator.share) await navigator.share({ title: 'Join my COIN TYCOON empire', url: link })
      else { await navigator.clipboard.writeText(link); setNotice('Invite link copied') }
    } catch { setNotice('Invite sharing cancelled') }
  }
  const reset = () => { if (confirm('Reset your local demo progress?')) { localStorage.removeItem(SAVE_KEY); setState({ ...initial, lastClaim: Date.now() }); setNotice('Demo progress reset') } }

  return <div className="app-shell">
    <div className="ambient ambient-a" /><div className="ambient ambient-b" />
    <header className="topbar">
      <div className="brand"><div className="brand-mark">₵</div><div><div className="brand-name">COIN<span>TYCOON</span></div><div className="brand-sub">BUILD YOUR DIGITAL EMPIRE</div></div></div>
      <div className="profile-pill"><span className="online-dot" />{displayName}</div>
    </header>

    <main>
      <section className="welcome">
        <div><div className="eyebrow"><Sparkles size={13}/> SEASON 01 · GENESIS</div><h1>Rule the <span>Neon City.</span></h1><p>Your empire starts with one smart move.</p></div>
        <div className="level-chip"><Trophy size={15}/> LVL 1</div>
      </section>

      <section className="balance-panel">
        <div className="panel-grid" />
        <div className="balance-head"><span>YOUR TREASURY</span><span className="live-tag"><i/> LIVE</span></div>
        <div className="balance-value"><span className="coin-symbol">₵</span>{fmt(state.coins)}<span className="currency-label">CT</span></div>
        <div className="balance-foot"><span><Zap size={14}/> +{fmt(income)} / hour</span><span>{totalBusinesses} assets owned</span></div>
        <div className="vault">
          <div className="vault-info"><div><span className="muted">UNCLAIMED PROFIT</span><strong>+{fmt(pending)} <small>CT</small></strong></div><div className="vault-icon"><Coins size={22}/></div></div>
          <button className="primary-btn collect-btn" onClick={collect}>COLLECT PROFITS <ChevronRight size={17}/></button>
        </div>
      </section>

      <section className="quick-stats">
        <div className="stat"><span className="stat-icon cyan"><Building2 size={17}/></span><div><b>{totalBusinesses}</b><small>BUSINESSES</small></div></div>
        <div className="stat"><span className="stat-icon purple"><Zap size={17}/></span><div><b>{fmt(income)}</b><small>HOURLY INCOME</small></div></div>
        <div className="stat"><span className="stat-icon pink"><Trophy size={17}/></span><div><b>#{Math.max(1, 10000 - totalBusinesses * 17)}</b><small>RANK (DEMO)</small></div></div>
      </section>

      {tab === 'home' && <section className="content-section">
        <div className="section-title"><div><span className="eyebrow">YOUR PORTFOLIO</span><h2>Empire overview</h2></div><button className="text-btn" onClick={() => setTab('business')}>VIEW ALL <ChevronRight size={14}/></button></div>
        {businesses.filter(b => state.owned[b.id]).length === 0 ? <div className="empty">No assets yet. Buy your first business.</div> :
          businesses.filter(b => state.owned[b.id]).map(b => <div className="asset-row" key={b.id}><div className="asset-emoji">{b.icon}</div><div className="asset-main"><b>{b.name}</b><small>Level {state.owned[b.id]} · +{fmt(b.income * state.owned[b.id])}/hr</small></div><span className="asset-status">ACTIVE</span></div>)}
        <div className="tip-card"><Sparkles size={18}/><div><b>TYCOON TIP</b><p>Collect your profits regularly and reinvest in businesses to grow your hourly income.</p></div></div>
      </section>}

      {tab === 'business' && <section className="content-section">
        <div className="section-title"><div><span className="eyebrow">INVEST & EXPAND</span><h2>Business district</h2></div><span className="count-pill">{totalBusinesses} OWNED</span></div>
        <div className="business-list">{businesses.map(b => {
          const owned = state.owned[b.id] || 0
          const price = Math.floor(b.cost * Math.pow(1.55, owned))
          return <div className="business-card" key={b.id}><div className="business-top"><div className="business-emoji">{b.icon}</div><div className="business-copy"><b>{b.name}</b><small>{b.description}</small></div><span className="owned-badge">x{owned}</span></div><div className="business-bottom"><div><small>HOURLY PROFIT</small><strong>+{fmt(b.income)} CT</strong></div><button className="buy-btn" disabled={state.coins < price} onClick={() => buy(b)}><Plus size={14}/> {fmt(price)}</button></div></div>
        })}</div>
      </section>}

      {tab === 'tasks' && <section className="content-section">
        <div className="section-title"><div><span className="eyebrow">DAILY PROTOCOLS</span><h2>Mission control</h2></div><span className="count-pill">{state.completed.length}/3 DONE</span></div>
        <div className="task-card"><div className="task-icon">⚡</div><div className="task-copy"><b>First collection</b><small>Collect profits from your vault</small><strong>+100 CT</strong></div><button className="task-action" disabled={state.completed.includes('collect')} onClick={() => completeTask('collect', 100)}>{state.completed.includes('collect') ? <CheckCircle2/> : 'CLAIM'}</button></div>
        <div className="task-card"><div className="task-icon">🏢</div><div className="task-copy"><b>Urban expansion</b><small>Own at least 2 businesses</small><strong>+250 CT</strong></div><button className="task-action" disabled={state.completed.includes('expand') || totalBusinesses < 2} onClick={() => completeTask('expand', 250)}>{state.completed.includes('expand') ? <CheckCircle2/> : 'CLAIM'}</button></div>
        <div className="task-card"><div className="task-icon">💎</div><div className="task-copy"><b>First fortune</b><small>Reach 2,000 CT in treasury</small><strong>+300 CT</strong></div><button className="task-action" disabled={state.completed.includes('fortune') || state.coins < 2000} onClick={() => completeTask('fortune', 300)}>{state.completed.includes('fortune') ? <CheckCircle2/> : 'CLAIM'}</button></div>
      </section>}

      {tab === 'friends' && <section className="content-section">
        <div className="section-title"><div><span className="eyebrow">GROW TOGETHER</span><h2>Invite your crew</h2></div><Users color="#b18cff"/></div>
        <div className="referral-panel"><div className="referral-art">👾</div><h3>Every empire needs allies.</h3><p>Invite friends to discover COIN TYCOON together. Referral rewards will be activated after server-side anti-fraud checks.</p><div className="referral-count"><Users size={17}/> {state.referrals} INVITES <span>· DEMO</span></div><button className="primary-btn" onClick={invite}>INVITE FRIENDS <ChevronRight size={17}/></button></div>
        <div className="notice-card">Referral link currently uses a placeholder bot username. Replace <code>YOUR_BOT_USERNAME</code> in <code>App.tsx</code> after creating your bot.</div>
      </section>}
    </main>

    <nav className="bottom-nav">
      {([['home','Home',BriefcaseBusiness],['business','Business',Building2],['tasks','Tasks',Gift],['friends','Friends',Users]] as const).map(([id,label,Icon]) => <button key={id} className={tab === id ? 'nav-item active' : 'nav-item'} onClick={() => setTab(id)}><Icon size={19}/><span>{label}</span></button>)}
    </nav>
    {notice && <div className="toast">{notice}</div>}
    <footer><span>COIN TYCOON · MVP 0.1</span><button onClick={reset}>RESET DEMO</button></footer>
  </div>
}
