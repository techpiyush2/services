import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { TrendingUp, TrendingDown, Star, Users, AlertCircle, ArrowRight, ThumbsUp, Minus, ThumbsDown, RefreshCw, FileSpreadsheet } from 'lucide-react'
import { npsData, csatData, cesData, feedbackData, alertHistory, analyticsData } from '../lib/mockData'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { api } from '../lib/api'
import UpgradeCheckoutModal from '../components/UpgradeCheckoutModal'
import SelectDropdown from '../components/common/SelectDropdown'

const CHANNEL_COLORS = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B']

const sentMap = {
  positive: { badge: 'badge-success', icon: ThumbsUp },
  neutral: { badge: 'badge-warning', icon: Minus },
  negative: { badge: 'badge-danger', icon: ThumbsDown },
}

function NPSGauge({ score, promoters, passives, detractors }) {
  const pct = ((score + 100) / 200) * 100
  const color = score >= 50 ? '#10B981' : score >= 0 ? '#F59E0B' : '#EF4444'
  const r = 70, cx = 90, cy = 90
  const arcLen = Math.PI * r
  const dashArray = `${pct / 100 * arcLen} ${arcLen}`
  return (
    <div style={{ textAlign: 'center' }}>
      <svg width="180" height="100" viewBox="0 0 180 100" style={{ overflow: 'visible' }}>
        <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="#E5E7EB" strokeWidth="14" strokeLinecap="round" />
        <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke={color} strokeWidth="14" strokeLinecap="round" strokeDasharray={dashArray} style={{ transition: 'stroke-dasharray 1s ease' }} />
        <text x={cx} y={cy - 6} textAnchor="middle" fontSize="26" fontWeight="800" fill={color}>{score}</text>
        <text x={cx} y={cy + 12} textAnchor="middle" fontSize="11" fill="#9CA3AF">NPS Score</text>
      </svg>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 8 }}>
        {[['Promoters', promoters, '#10B981'], ['Passives', passives, '#F59E0B'], ['Detractors', detractors, '#EF4444']].map(([l, v, c]) => (
          <div key={l} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: c }}>{v}%</div>
            <div style={{ fontSize: 11, color: '#9CA3AF' }}>{l}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [metrics, setMetrics] = useState({
    nps: 47,
    npsPromoters: 62,
    npsPassives: 23,
    npsDetractors: 15,
    csat: 4.2,
    ces: 4.5,
    totalResponses: 2841,
    surveysCount: 2
  })
  const [alerts, setAlerts] = useState([])
  const [trends, setTrends] = useState([])
  const [loading, setLoading] = useState(true)

  const planLimits = {
    'Free': 1,
    'Startup': 3,
    'Premium': 10,
    'Enterprise': 9999
  }

  const currUser = api.auth.getCurrentUser()
  const [plan, setPlan] = useState(currUser?.tenantPlan || 'Free')
  const [showUpgradeModal, setShowUpgradeModal] = useState(false)
  const limit = planLimits[plan] || 1
  const count = metrics.surveysCount || 0
  const remaining = Math.max(0, limit - count)
  const isLimitReached = count >= limit

  async function loadData() {
    setLoading(true)
    try {
      const summary = await api.analytics.getSummary()
      const trendRaw = await api.analytics.getTrend()
      const alertLogs = await api.alerts.getHistory()

      setMetrics(summary)
      setAlerts(alertLogs)
      
      const formattedTrends = trendRaw.months.map((m, i) => ({
        month: m,
        nps: trendRaw.npsTrend[i]
      }))
      setTrends(formattedTrends)
    } catch (e) {
      console.error('Error loading API analytics data, falling back to static mocks:', e)
      // Defaults to static mock mapping on error
      const formattedTrends = npsData.months.map((m, i) => ({ month: m, nps: npsData.trend[i] }))
      setTrends(formattedTrends)
      setAlerts(alertHistory)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const kpis = [
    { label: 'NPS Score', value: metrics.nps, change: '+8', up: true, icon: TrendingUp, iconBg: '#EFF6FF', iconColor: '#2563EB', sub: `${metrics.totalResponses.toLocaleString()} responses` },
    { label: 'CSAT Score', value: `${metrics.csat}/5`, change: '+0.3', up: true, icon: Star, iconBg: '#FFFBEB', iconColor: '#D97706', sub: `${metrics.totalResponses.toLocaleString()} responses` },
    { label: 'CES Score', value: `${metrics.ces}/7`, change: '-0.2', up: false, icon: TrendingDown, iconBg: '#FEF2F2', iconColor: '#DC2626', sub: `${metrics.totalResponses.toLocaleString()} responses` },
    { label: 'Response Rate', value: '68%', change: '+5%', up: true, icon: Users, iconBg: '#ECFDF5', iconColor: '#059669', sub: 'vs last period' },
    { label: 'Active Campaigns', value: metrics.surveysCount, change: 'Live surveys', up: true, icon: FileSpreadsheet, iconBg: '#F5F3FF', iconColor: '#7C3AED', sub: 'Manage in Surveys list' },
  ]

  const channelData = analyticsData.channels.map(c => ({ name: c.channel, value: c.pct }))

  return (
    <div className="page-wrap">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">Last updated: {new Date().toLocaleString()}</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={loadData} className="btn btn-secondary btn-sm" style={{ gap: 5 }}>
            <RefreshCw size={13} className={loading ? 'spin' : ''} /> {loading ? 'Syncing...' : 'Refresh'}
          </button>
          <SelectDropdown style={{ fontSize: 13, padding: '6px 12px', width: '140px' }}>
            <option>Last 30 days</option><option>Last 7 days</option><option>Last 90 days</option><option>This Year</option>
          </SelectDropdown>
        </div>
      </div>

      {/* Plan limits alert banner */}
      {plan !== 'Enterprise' && (
        <div style={{
          background: 'white',
          border: '1px solid #E5E7EB',
          borderLeft: '4px solid #4F46E5',
          borderRadius: '12px',
          padding: '16px 20px',
          marginBottom: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16
        }}>
          <div style={{ flex: 1, minWidth: 280 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 99, background: '#EEF2F6', color: '#475569', textTransform: 'uppercase' }}>
                {plan} Plan
              </span>
              <span style={{ fontSize: 13, color: '#374151', fontWeight: 600 }}>
                {count} of {limit} surveys used
              </span>
            </div>
            <p style={{ fontSize: 12, color: '#6B7280', margin: 0 }}>
              {isLimitReached 
                ? `You have reached your campaign limit. Upgrade your subscription to launch additional surveys.`
                : `You can create ${remaining} more survey${remaining !== 1 ? 's' : ''} on your current plan.`
              }
            </p>
            {/* Progress bar */}
            <div style={{ width: '100%', maxWidth: '300px', height: '6px', background: '#EEF2F6', borderRadius: '3px', marginTop: 10, overflow: 'hidden' }}>
              <div style={{ 
                width: `${Math.min(100, (count / limit) * 100)}%`, 
                height: '100%', 
                background: isLimitReached ? '#EF4444' : 'linear-gradient(90deg,#3B82F6,#8B5CF6)',
                borderRadius: '3px',
                transition: 'width 0.3s ease'
              }} />
            </div>
          </div>
          
          <button 
            onClick={() => setShowUpgradeModal(true)}
            className="btn btn-outline btn-sm" 
            style={{ borderColor: '#4F46E5', color: '#4F46E5', fontWeight: 700 }}
          >
            Buy More / Upgrade Plan
          </button>
        </div>
      )}

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, marginBottom: 24 }}>
        {kpis.map(k => (
          <div key={k.label} className="stat-card">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div>
                <div className="stat-label">{k.label}</div>
                <div className="stat-value">{k.value}</div>
                <div className={`stat-change ${k.up ? 'stat-up' : 'stat-down'}`}>
                  {k.up ? <TrendingUp size={11} /> : <TrendingDown size={11} />} {k.change} vs last period
                </div>
                <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 4 }}>{k.sub}</div>
              </div>
              <div className="stat-icon" style={{ background: k.iconBg }}>
                <k.icon size={20} color={k.iconColor} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* NPS Gauge */}
        <div className="card">
          <div className="card-header">
            <div><div className="card-title">NPS Overview</div><div className="card-sub">Net Promoter Score breakdown</div></div>
            <span className="badge badge-success badge-dot">Live</span>
          </div>
          <NPSGauge score={metrics.nps} promoters={metrics.npsPromoters} passives={metrics.npsPassives} detractors={metrics.npsDetractors} />
        </div>

        {/* NPS Trend */}
        <div className="card">
          <div className="card-header">
            <div><div className="card-title">NPS Trend</div><div className="card-sub">12-month performance</div></div>
            <SelectDropdown style={{ fontSize: 12, padding: '4px 10px', width: '110px' }}><option>12 months</option><option>6 months</option></SelectDropdown>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={trends} margin={{ top: 8, right: 8, bottom: 4, left: -20 }}>
              <defs>
                <linearGradient id="npsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} domain={[20, 60]} />
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 12 }} />
              <Area type="monotone" dataKey="nps" stroke="#2563EB" strokeWidth={2.5} fill="url(#npsGrad)" dot={{ r: 3, fill: 'white', stroke: '#2563EB', strokeWidth: 2 }} activeDot={{ r: 5 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid-2">
        {/* Recent feedback */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="card-header" style={{ padding: '20px 24px' }}>
            <div><div className="card-title">Recent Feedback</div><div className="card-sub">Latest customer responses</div></div>
            <Link to="/feedback"><button className="btn btn-ghost btn-sm" style={{ gap: 4 }}>View all <ArrowRight size={13} /></button></Link>
          </div>
          {feedbackData.slice(0, 4).map(fb => {
            const cfg = sentMap[fb.sentiment]
            const scoreColor = fb.score >= 9 ? '#059669' : fb.score >= 7 ? '#D97706' : '#DC2626'
            const scoreBg = fb.score >= 9 ? '#ECFDF5' : fb.score >= 7 ? '#FFFBEB' : '#FEF2F2'
            return (
              <div key={fb.id} style={{ padding: '13px 24px', borderBottom: '1px solid #F3F4F6', display: 'flex', gap: 11, alignItems: 'flex-start', cursor: 'pointer', transition: 'background 0.12s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#F9FAFB'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <div className="avatar" style={{ flexShrink: 0, marginTop: 2 }}>
                  {fb.respondent.split(' ').map(n => n[0]).join('')}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{fb.respondent}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: scoreBg, color: scoreColor, flexShrink: 0 }}>
                      {fb.type} {fb.score}
                    </span>
                  </div>
                  <p style={{ fontSize: 12, color: '#4B5563', lineHeight: 1.4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{fb.text}</p>
                  <div style={{ display: 'flex', gap: 8, marginTop: 3 }}>
                    <span style={{ fontSize: 11, color: '#9CA3AF' }}>{fb.company}</span>
                    <span style={{ fontSize: 11, color: '#D1D5DB' }}>·</span>
                    <span style={{ fontSize: 11, color: '#9CA3AF' }}>{new Date(fb.date).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Right col: Alerts + Channel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Active Alerts */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="card-header" style={{ padding: '18px 24px' }}>
              <div><div className="card-title">Active Alerts</div><div className="card-sub">Recent triggers</div></div>
              <Link to="/alerts"><button className="btn btn-ghost btn-sm" style={{ gap: 4 }}>View all <ArrowRight size={13} /></button></Link>
            </div>
            {alerts.slice(0, 3).map(a => (
              <div key={a.id} style={{ padding: '11px 24px', borderBottom: '1px solid #F3F4F6', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <AlertCircle size={14} color={a.severity === 'critical' ? '#DC2626' : a.severity === 'high' ? '#D97706' : '#3B82F6'} style={{ marginTop: 2, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 13, color: '#1F2937', fontWeight: 500 }}>{a.message}</div>
                  <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2 }}>{a.ruleName} · {a.time}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Channel donut */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">Responses by Channel</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <ResponsiveContainer width={110} height={110}>
                <PieChart>
                  <Pie data={channelData} cx="50%" cy="50%" innerRadius={30} outerRadius={50} dataKey="value" paddingAngle={2}>
                    {channelData.map((_, i) => <Cell key={i} fill={CHANNEL_COLORS[i]} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1 }}>
                {channelData.map((c, i) => (
                  <div key={c.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <div style={{ width: 9, height: 9, borderRadius: 2, background: CHANNEL_COLORS[i], flexShrink: 0 }} />
                      <span style={{ fontSize: 13, color: '#4B5563' }}>{c.name}</span>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#1F2937' }}>{c.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <UpgradeCheckoutModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
        onUpgradeSuccess={(newPlan) => {
          setPlan(newPlan)
          loadData()
        }} 
      />
    </div>
  )
}
