import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, Search, MoreVertical, Play, Pause, Copy, Trash2, BarChart2, Rocket, Smile, Users, TrendingUp, ArrowRight, Activity, Clock, Zap, Pencil } from 'lucide-react'
import { api } from '../lib/api'
import UpgradeCheckoutModal from '../components/UpgradeCheckoutModal'
import { useToast, useConfirm } from '../components/common/NotificationProvider'

const EMPTY_STATE_TEMPLATES = [
  { name: 'Customer Satisfaction', desc: 'Measure NPS and CSAT scores with professional multi-channel tracking.', Icon: Smile, bg: 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)', color: '#4F46E5' },
  { name: 'Employee Engagement', desc: 'Anonymous feedback loops designed to improve internal culture and retention.', Icon: Users, bg: 'linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 100%)', color: '#7C3AED' },
  { name: 'Market Research', desc: 'Competitive analysis and consumer behavior studies with deep analytics.', Icon: TrendingUp, bg: 'linear-gradient(135deg, #ECFEFF 0%, #CFFAFE 100%)', color: '#0891B2' }
]

const statusCfg = {
  active: { label: 'Active', cls: 'badge-success' },
  draft: { label: 'Draft', cls: 'badge-neutral' },
  paused: { label: 'Paused', cls: 'badge-warning' },
  closed: { label: 'Closed', cls: 'badge-primary' },
}
const typeCfg = {
  NPS: { bg: '#EFF6FF', color: '#1D4ED8' },
  CSAT: { bg: '#FFFBEB', color: '#92400E' },
  CES: { bg: '#F5F3FF', color: '#5B21B6' },
}

export default function Surveys() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const projectId = searchParams.get('projectId')
  const toast = useToast()
  const confirm = useConfirm()

  const [surveys, setSurveys] = useState([])
  const [projects, setProjects] = useState([])
  const [currentProject, setCurrentProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [openMenu, setOpenMenu] = useState(null)

  const planLimits = {
    'Free': 1,
    'Startup': 3,
    'Premium': 10,
    'Enterprise': 9999
  }

  const user = api.auth.getCurrentUser()
  const [plan, setPlan] = useState(user?.tenantPlan || 'Free')
  const [showUpgradeModal, setShowUpgradeModal] = useState(false)
  const limit = planLimits[plan] || 1
  const count = surveys.length
  const remaining = Math.max(0, limit - count)
  const isLimitReached = count >= limit

  const handleCreateClick = async (e) => {
    if (isLimitReached) {
      e.preventDefault()
      const ok = await confirm({
        title: 'Survey limit reached',
        message: `You have reached the limit of ${limit} survey(s) allowed on your ${plan} plan. Would you like to upgrade your plan now?`,
        confirmLabel: 'Upgrade Plan',
        danger: false
      })
      if (ok) {
        setShowUpgradeModal(true)
      }
    }
  }

  async function loadProjects() {
    try {
      const data = await api.projects.getAll()
      setProjects(data)
    } catch (e) {
      console.error('Failed to load projects:', e)
    }
  }

  async function loadSurveys() {
    setLoading(true)
    try {
      const [surveyList, feedbackInbox] = await Promise.all([
        api.surveys.getAll(projectId),
        api.feedback.getInbox('all')
      ])

      const mapped = surveyList.map(s => {
        const sResponses = feedbackInbox.filter(r => r.surveyId === s.id)
        const responsesCount = sResponses.length

        let avgScore = null
        if (responsesCount > 0) {
          const sum = sResponses.reduce((acc, r) => acc + (r.score || 0), 0)
          avgScore = sum / responsesCount
        }

        if (s.type === 'CSAT' && avgScore !== null && avgScore > 5) {
          avgScore = avgScore / 2
        }

        const channels = s.type === 'CSAT' ? ['Email', 'Web Widget'] : ['Link', 'QR Code']

        let updatedAt = '1d ago'
        if (sResponses.length > 0) {
          updatedAt = 'Just now'
        }

        const completionRate = responsesCount > 0 ? (s.type === 'NPS' ? 84 : 78) : 0

        return {
          id: s.id,
          name: s.title,
          type: s.type || 'NPS',
          status: (s.status || 'draft').toLowerCase(),
          responses: responsesCount,
          completionRate,
          avgScore,
          questions: s.questions ? s.questions.length : 0,
          channels,
          updatedAt
        }
      })

      setSurveys(mapped)
    } catch (e) {
      console.error('Failed to load surveys from backend:', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProjects()
  }, [])

  useEffect(() => {
    loadSurveys()
  }, [projectId])

  useEffect(() => {
    if (projectId && projects.length > 0) {
      const p = projects.find(x => x.id.toString() === projectId.toString())
      setCurrentProject(p)
    } else {
      setCurrentProject(null)
    }
  }, [projectId, projects])

  const handleDelete = async (id, e) => {
    if (e) e.stopPropagation()
    const ok = await confirm({
      title: 'Delete this survey?',
      message: 'This will permanently remove the survey and its responses cannot be recovered.',
      confirmLabel: 'Delete',
      danger: true
    })
    if (!ok) return
    try {
      await api.surveys.delete(id)
      loadSurveys()
      toast.success('Survey deleted successfully')
    } catch (err) {
      console.error('Failed to delete survey:', err)
      toast.error('Failed to delete survey')
    }
  }

  const items = surveys.filter(s =>
    (filter === 'all' || s.status === filter) &&
    s.name.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '60vh', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spin" style={{ width: 32, height: 32, border: '3px solid rgba(37,99,235,0.2)', borderTopColor: '#2563EB', borderRadius: '50%' }} />
      </div>
    )
  }

  // EMPTY STATE — no surveys created yet
  if (surveys.length === 0) {
    return (
      <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '70vh', padding: '40px 24px', textAlign: 'center' }}>
        <div style={{ position: 'relative', width: 88, height: 88, marginBottom: 24 }}>
          {/* Pulsing glow ring */}
          <div style={{
            position: 'absolute', inset: -14, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(79,70,229,0.18) 0%, rgba(79,70,229,0) 70%)',
            animation: 'rocket-pulse 2.4s ease-in-out infinite'
          }} />
          <div style={{
            position: 'relative', width: 88, height: 88, borderRadius: '50%',
            background: 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(79, 70, 229, 0.12)',
            animation: 'rocket-float 3s ease-in-out infinite'
          }}>
            <Rocket size={36} color="#4F46E5" strokeWidth={1.8} style={{ transform: 'rotate(0deg)', animation: 'rocket-wiggle 3s ease-in-out infinite' }} />
          </div>
        </div>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: '#0F172A', marginBottom: 10, letterSpacing: '-0.01em' }}>Ready to go live?</h2>
        <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.6, maxWidth: 420, marginBottom: 28 }}>
          You don't have any surveys currently collecting data. Launch your first project to start generating actionable insights.
        </p>
        <Link to={projectId ? `/surveys/builder?projectId=${projectId}` : "/surveys/builder"} onClick={handleCreateClick}>
          <button
            className="btn btn-primary"
            style={{
              gap: 8, padding: '12px 26px', fontSize: 14.5, borderRadius: 10,
              background: 'linear-gradient(135deg, var(--primary) 0%, #7C3AED 100%)',
              border: 'none', boxShadow: '0 8px 20px rgba(79, 70, 229, 0.3)',
              transition: 'transform 0.15s, box-shadow 0.15s'
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 28px rgba(79, 70, 229, 0.38)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(79, 70, 229, 0.3)' }}
          >
            <Rocket size={16} /> Launch a survey
          </button>
        </Link>

        <div style={{ width: '100%', maxWidth: 900, marginTop: 56 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Or start with a proven template
            </span>
            <Link to="/templates" style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: 4 }}>
              View All Templates <ArrowRight size={13} />
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18 }}>
            {EMPTY_STATE_TEMPLATES.map(t => (
              <div
                key={t.name}
                onClick={() => navigate('/templates')}
                style={{
                  background: 'white', border: '1px solid #EEF1F6', borderRadius: 16,
                  padding: 20, textAlign: 'left', cursor: 'pointer',
                  boxShadow: '0 1px 2px rgba(15,23,42,0.03)',
                  transition: 'transform 0.2s, box-shadow 0.2s, border-color 0.2s'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-3px)'
                  e.currentTarget.style.boxShadow = '0 12px 28px rgba(15,23,42,0.09)'
                  e.currentTarget.style.borderColor = t.color
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = '0 1px 2px rgba(15,23,42,0.03)'
                  e.currentTarget.style.borderColor = '#EEF1F6'
                }}
              >
                <div style={{
                  width: 42, height: 42, borderRadius: 11, background: t.bg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14
                }}>
                  <t.Icon size={20} color={t.color} strokeWidth={2} />
                </div>
                <h4 style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--primary)', marginBottom: 6 }}>{t.name}</h4>
                <p style={{ fontSize: 12.5, color: '#64748B', lineHeight: 1.5 }}>{t.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <UpgradeCheckoutModal
          isOpen={showUpgradeModal}
          onClose={() => setShowUpgradeModal(false)}
          onUpgradeSuccess={(newPlan) => {
            setPlan(newPlan)
            loadSurveys()
          }}
        />

        <style>{`
          @keyframes rocket-float {
            0%, 100% { transform: translateY(0); }
            50%      { transform: translateY(-8px); }
          }
          @keyframes rocket-wiggle {
            0%, 100% { transform: rotate(0deg); }
            25%      { transform: rotate(-8deg); }
            75%      { transform: rotate(8deg); }
          }
          @keyframes rocket-pulse {
            0%, 100% { transform: scale(1); opacity: 1; }
            50%      { transform: scale(1.15); opacity: 0.6; }
          }
        `}</style>
      </div>
    )
  }

  // Derived stats for the top cards
  const activeCount = surveys.filter(s => s.status === 'active').length
  const totalResponses = surveys.reduce((sum, s) => sum + s.responses, 0)
  const highEngagementCount = surveys.filter(s => s.completionRate >= 80).length

  const statCards = [
    { label: 'Active Surveys', value: activeCount, Icon: Activity, bg: '#FEF2F2', color: '#EF4444' },
    { label: 'Total Responses', value: totalResponses.toLocaleString(), Icon: Users, bg: '#ECFDF5', color: '#10B981' },
    { label: 'Avg Response Time', value: '2 min', Icon: Clock, bg: '#EFF6FF', color: '#3B82F6' },
    { label: 'High Engagement', value: highEngagementCount, Icon: Zap, bg: '#FFF7ED', color: '#F59E0B' }
  ]

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <h1 className="page-title">Active Surveys</h1>
          <p className="page-sub">Monitor and manage all your ongoing surveys in real-time</p>
          {currentProject && (
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: '#EFF6FF',
              border: '1px solid #BFDBFE',
              borderRadius: '99px',
              padding: '4px 12px',
              fontSize: '12px',
              color: '#1E40AF',
              fontWeight: 600,
              marginTop: '8px'
            }}>
              Project Filter: {currentProject.name}
              <button
                onClick={() => navigate('/surveys')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#1E40AF',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: 0,
                  marginLeft: 4,
                  fontSize: 10
                }}
              >
                ✕
              </button>
            </div>
          )}
        </div>
        <Link to={projectId ? `/surveys/builder?projectId=${projectId}` : "/surveys/builder"} onClick={handleCreateClick}>
          <button
            className="btn btn-primary"
            style={{
              gap: 6, background: 'linear-gradient(135deg, var(--primary) 0%, #7C3AED 100%)',
              border: 'none', boxShadow: '0 6px 16px rgba(79, 70, 229, 0.28)',
              transition: 'transform 0.15s, box-shadow 0.15s'
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)' }}
          >
            <Plus size={15} />Create New Survey
          </button>
        </Link>
      </div>

      {/* Plan limits — compact inline strip */}
      {plan !== 'Enterprise' && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap',
          padding: '8px 4px', marginBottom: 20
        }}>
          <span style={{ fontSize: 10.5, fontWeight: 700, padding: '3px 9px', borderRadius: 99, background: '#EEF2F6', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
            {plan} Plan
          </span>
          <span style={{ fontSize: 12.5, color: '#475569', fontWeight: 500 }}>
            {count} of {limit} surveys used
          </span>
          <div style={{ width: 90, height: 5, background: '#EEF2F6', borderRadius: 3, overflow: 'hidden' }}>
            <div style={{
              width: `${Math.min(100, (count / limit) * 100)}%`,
              height: '100%',
              background: isLimitReached ? '#EF4444' : 'linear-gradient(90deg,#3B82F6,#8B5CF6)',
              borderRadius: 3
            }} />
          </div>
          <button
            onClick={() => setShowUpgradeModal(true)}
            style={{
              marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--primary)',
              fontSize: 12.5, fontWeight: 700, cursor: 'pointer', padding: '4px 2px'
            }}
          >
            {isLimitReached ? 'Upgrade Plan →' : 'Buy More / Upgrade Plan →'}
          </button>
        </div>
      )}

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
        {statCards.map(sc => (
          <div
            key={sc.label}
            style={{
              background: 'white', border: '1px solid #EEF1F6', borderRadius: 14,
              padding: '18px 20px', boxShadow: '0 1px 2px rgba(15,23,42,0.03)',
              transition: 'transform 0.18s, box-shadow 0.18s'
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(15,23,42,0.06)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 2px rgba(15,23,42,0.03)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <div style={{
                width: 34, height: 34, borderRadius: 10, background: sc.bg,
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>
                <sc.Icon size={17} color={sc.color} strokeWidth={2.2} />
              </div>
              <span style={{ fontSize: 12.5, color: '#64748B', fontWeight: 600 }}>{sc.label}</span>
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.01em' }}>{sc.value}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 20 }}>
        <div className="input-icon-wrap" style={{ flex: 1, maxWidth: 300 }}>
          <Search size={14} />
          <input className="input" placeholder="Search surveys…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {['all', 'active', 'draft', 'paused', 'closed'].map(f => (
            <button key={f} className={`chip${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
              {f[0].toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ background: 'white', border: '1px solid #EEF1F6', borderRadius: 16, overflow: 'hidden', boxShadow: '0 1px 2px rgba(15,23,42,0.03)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #EEF1F6' }}>
              <th style={{ padding: '14px 24px', fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Survey Name</th>
              <th style={{ padding: '14px 24px', fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Status</th>
              <th style={{ padding: '14px 24px', fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Responses</th>
              <th style={{ padding: '14px 24px', fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Shared With</th>
              <th style={{ padding: '14px 24px', fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Last Updated</th>
              <th style={{ padding: '14px 24px', fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map(s => {
              const sc = statusCfg[s.status]
              const sharedWith = s.completionRate > 0 ? Math.round(s.responses / (s.completionRate / 100)) : s.responses
              const responsePercent = Math.min(100, Math.max(6, (s.responses / Math.max(sharedWith, 1)) * 100))
              const internalId = `SV-${s.id.toString().padStart(4, '0')}`
              return (
                <tr
                  key={s.id}
                  style={{ borderBottom: '1px solid #F5F7FA', cursor: 'pointer', transition: 'background 0.15s' }}
                  onClick={() => navigate(`/surveys/${s.id}`)}
                  onMouseEnter={e => e.currentTarget.style.background = '#FAFBFF'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '18px 24px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>{s.name}</span>
                      <span style={{ fontSize: 11, color: '#94A3B8' }}>Internal ID: {internalId}</span>
                    </div>
                  </td>
                  <td style={{ padding: '18px 24px' }}>
                    <span className={`badge ${sc.cls} badge-dot`} style={{ fontSize: 11, padding: '4px 10px', textTransform: 'uppercase', fontWeight: 700 }}>{sc.label}</span>
                  </td>
                  <td style={{ padding: '18px 24px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', minWidth: 100 }}>
                      <span style={{ fontSize: 14.5, fontWeight: 700, color: '#0F172A' }}>{s.responses.toLocaleString()}</span>
                      <div style={{ width: 90, height: 4, background: '#EEF1F6', borderRadius: 99, marginTop: 6, overflow: 'hidden' }}>
                        <div style={{ width: `${responsePercent}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary), #7C3AED)', borderRadius: 99 }} />
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '18px 24px' }}>
                    <span style={{ fontSize: 13.5, fontWeight: 600, color: '#475569' }}>{sharedWith.toLocaleString()}</span>
                  </td>
                  <td style={{ padding: '18px 24px' }}>
                    <span style={{ fontSize: 13, color: '#64748B' }}>{s.updatedAt}</span>
                  </td>
                  <td style={{ padding: '18px 24px', textAlign: 'right' }} onClick={e => e.stopPropagation()}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                      <button
                        onClick={() => navigate(`/surveys/${s.id}`)}
                        style={{
                          background: 'var(--primary-light, rgba(79,70,229,0.08))', border: 'none', color: 'var(--primary)',
                          padding: '7px 14px', fontWeight: 700, fontSize: 12.5, borderRadius: 8, cursor: 'pointer',
                          transition: 'background 0.15s'
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(79,70,229,0.15)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'var(--primary-light, rgba(79,70,229,0.08))'}
                      >
                        View Results
                      </button>
                      <Link
                        to={projectId ? `/surveys/builder?surveyId=${s.id}&projectId=${projectId}` : `/surveys/builder?surveyId=${s.id}`}
                        style={{ color: '#64748B', display: 'inline-flex', alignItems: 'center', transition: 'color 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.color = 'var(--primary)'}
                        onMouseLeave={e => e.currentTarget.style.color = '#64748B'}
                      >
                        <Pencil size={16} />
                      </Link>
                      <div style={{ position: 'relative' }}>
                        <button
                          className="btn btn-ghost btn-icon btn-sm"
                          style={{ color: '#64748B' }}
                          onClick={() => setOpenMenu(openMenu === s.id ? null : s.id)}
                        >
                          <MoreVertical size={15} />
                        </button>
                        {openMenu === s.id && (
                          <div className="dropdown-menu" style={{ minWidth: 155, right: 0 }}>
                            <div className="dropdown-item" onClick={() => navigate(`/surveys/${s.id}`)}><BarChart2 size={13} />View Results</div>
                            <div className="dropdown-item"><Copy size={13} />Duplicate</div>
                            {s.status === 'active' && <div className="dropdown-item"><Pause size={13} />Pause</div>}
                            {s.status === 'paused' && <div className="dropdown-item"><Play size={13} />Resume</div>}
                            <div className="dropdown-divider" />
                            <div className="dropdown-item red" onClick={() => handleDelete(s.id)}><Trash2 size={13} />Delete</div>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <UpgradeCheckoutModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        onUpgradeSuccess={(newPlan) => {
          setPlan(newPlan)
          loadSurveys()
        }}
      />
    </div>
  )
}
