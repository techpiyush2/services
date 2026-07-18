import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookOpen, Star, FileSpreadsheet, Activity, Search, Folder, Plus, Clock, BarChart2, Eye, Trash2, StarOff } from 'lucide-react'
import { surveys as mockSurveys } from '../lib/mockData'
import { api } from '../lib/api'

const TABS = ['Saved Surveys', 'Favourite Templates', 'Shared With Me']

const favouriteTemplates = [
  { id: 't1', name: 'NPS Quarterly Review', category: 'NPS', questions: 5, uses: 12, lastUsed: '2 days ago', emoji: '📊' },
  { id: 't2', name: 'Post-Support CSAT', category: 'CSAT', questions: 3, uses: 8, lastUsed: '1 week ago', emoji: '⭐' },
  { id: 't3', name: 'Product Feedback Deep Dive', category: 'Custom', questions: 10, uses: 4, lastUsed: '3 weeks ago', emoji: '🔍' },
  { id: 't4', name: 'Onboarding Experience', category: 'CSAT', questions: 6, uses: 7, lastUsed: '5 days ago', emoji: '🚀' },
]

const sharedSurveys = [
  { id: 's1', name: 'Team Satisfaction Q2', sharedBy: 'Sarah Connor', role: 'Manager', sharedAt: '3 days ago', responses: 42 },
  { id: 's2', name: 'Product Roadmap Voting', sharedBy: 'Amar', role: 'Admin', sharedAt: '1 week ago', responses: 128 },
  { id: 's3', name: 'Support Experience Check', sharedBy: 'Sarah Connor', role: 'Manager', sharedAt: '2 weeks ago', responses: 67 },
]

const categoryColors = {
  NPS:    { bg: '#EFF6FF', color: '#1D4ED8' },
  CSAT:   { bg: '#FFFBEB', color: '#92400E' },
  CES:    { bg: '#F5F3FF', color: '#5B21B6' },
  Custom: { bg: '#ECFDF5', color: '#065F46' },
}

export default function Library() {
  const navigate = useNavigate()
  const [activeTab, setTab] = useState('Saved Surveys')
  const [search, setSearch] = useState('')
  const [savedIds, setSavedIds] = useState(['sv-001', 'sv-003', 'sv-005'])

  const savedSurveys = mockSurveys.filter(s => savedIds.includes(s.id))
  const filtered = savedSurveys.filter(s => s.name.toLowerCase().includes(search.toLowerCase()))

  const removeSaved = (id) => {
    setSavedIds(prev => prev.filter(x => x !== id))
  }

  const statusColor = { active: '#059669', draft: '#6B7280', paused: '#D97706', closed: '#EF4444' }

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Library</h1>
          <p className="page-sub">Your saved surveys, favourite templates, and shared resources</p>
        </div>
        <Link to="/surveys/builder">
          <button className="btn btn-primary" style={{ gap: 6 }}>
            <Plus size={15} /> New Survey
          </button>
        </Link>
      </div>

      {/* Stats bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 28 }}>
        {[
          { label: 'Saved Surveys', value: savedIds.length, icon: Activity, bg: '#EFF6FF', color: '#2563EB' },
          { label: 'Favourite Templates', value: favouriteTemplates.length, icon: FileSpreadsheet, bg: '#FFFBEB', color: '#D97706' },
          { label: 'Shared With Me', value: sharedSurveys.length, icon: Folder, bg: '#F5F3FF', color: '#7C3AED' },
        ].map(stat => (
          <div key={stat.label} className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: stat.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <stat.icon size={20} color={stat.color} />
            </div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#111827' }}>{stat.value}</div>
              <div style={{ fontSize: 12, color: '#6B7280' }}>{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '2px solid #E5E7EB', marginBottom: 24 }}>
        {TABS.map(tab => (
          <button key={tab} onClick={() => setTab(tab)} style={{
            padding: '10px 20px', fontWeight: 500, fontSize: 14, border: 'none',
            background: 'transparent', cursor: 'pointer',
            color: activeTab === tab ? '#4F46E5' : '#6B7280',
            borderBottom: activeTab === tab ? '2px solid #4F46E5' : '2px solid transparent',
            marginBottom: '-2px', transition: 'all 0.15s',
          }}>
            {tab}
          </button>
        ))}
      </div>

      {/* SAVED SURVEYS TAB */}
      {activeTab === 'Saved Surveys' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
              <input
                className="input"
                placeholder="Search saved surveys..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ paddingLeft: 32 }}
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px' }}>
              <BookOpen size={48} color="#E5E7EB" style={{ margin: '0 auto 16px' }} />
              <h3 style={{ fontSize: 16, fontWeight: 600, color: '#374151', marginBottom: 8 }}>No saved surveys yet</h3>
              <p style={{ fontSize: 13, color: '#9CA3AF', marginBottom: 20 }}>Save surveys from your Surveys list to access them quickly here.</p>
              <Link to="/surveys"><button className="btn btn-primary">Browse Surveys</button></Link>
            </div>
          ) : (
            <div className="grid-3">
              {filtered.map(s => (
                <div key={s.id} className="card" style={{ padding: 0, overflow: 'hidden', cursor: 'pointer' }}
                  onClick={() => navigate(`/surveys/${s.id}`)}>
                  <div style={{ height: 4, background: s.status === 'active' ? 'linear-gradient(90deg,#3B82F6,#8B5CF6)' : '#E5E7EB' }} />
                  <div style={{ padding: '16px 18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                      <div style={{ flex: 1 }}>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 99, background: categoryColors[s.type]?.bg, color: categoryColors[s.type]?.color, textTransform: 'uppercase' }}>
                          {s.type}
                        </span>
                        <div style={{ fontWeight: 700, fontSize: 14, color: '#111827', marginTop: 8, lineHeight: 1.3 }}>{s.name}</div>
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); removeSaved(s.id) }}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#F59E0B', padding: 4, flexShrink: 0 }}
                        title="Remove from saved">
                        <Star size={16} fill="#F59E0B" />
                      </button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                      {[['Responses', s.responses.toLocaleString()], ['Completion', s.completionRate > 0 ? `${s.completionRate}%` : '—']].map(([l, v]) => (
                        <div key={l} style={{ background: '#F9FAFB', borderRadius: 7, padding: '7px 10px' }}>
                          <div style={{ fontSize: 10, color: '#6B7280' }}>{l}</div>
                          <div style={{ fontSize: 15, fontWeight: 700, color: '#111827' }}>{v}</div>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid #F3F4F6' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <div style={{ width: 7, height: 7, borderRadius: '50%', background: statusColor[s.status] }} />
                        <span style={{ fontSize: 11, color: '#6B7280', textTransform: 'capitalize' }}>{s.status}</span>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-secondary btn-sm" style={{ gap: 4 }} onClick={e => { e.stopPropagation(); navigate(`/surveys/${s.id}`) }}>
                          <BarChart2 size={12} />Results
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* FAVOURITE TEMPLATES TAB */}
      {activeTab === 'Favourite Templates' && (
        <div className="grid-3">
          {favouriteTemplates.map(t => {
            const cc = categoryColors[t.category] || categoryColors.Custom
            return (
              <div key={t.id} className="card card-hover" style={{ padding: '20px 22px', cursor: 'pointer' }}
                onClick={() => navigate('/templates')}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: cc.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
                    {t.emoji}
                  </div>
                  <Star size={16} fill="#F59E0B" color="#F59E0B" />
                </div>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#111827', marginBottom: 4 }}>{t.name}</div>
                <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 99, background: cc.bg, color: cc.color }}>{t.category}</span>
                <div style={{ display: 'flex', gap: 16, marginTop: 14, paddingTop: 12, borderTop: '1px solid #F3F4F6' }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: '#111827' }}>{t.questions}</div>
                    <div style={{ fontSize: 10, color: '#9CA3AF' }}>questions</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: '#111827' }}>{t.uses}</div>
                    <div style={{ fontSize: 10, color: '#9CA3AF' }}>uses</div>
                  </div>
                  <div style={{ flex: 1, textAlign: 'right' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'flex-end', color: '#9CA3AF' }}>
                      <Clock size={11} />
                      <span style={{ fontSize: 11 }}>{t.lastUsed}</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* SHARED WITH ME TAB */}
      {activeTab === 'Shared With Me' && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Survey Name</th>
                <th>Shared By</th>
                <th>Shared</th>
                <th>Responses</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sharedSurveys.map(s => (
                <tr key={s.id}>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: 13, color: '#111827' }}>{s.name}</div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>
                        {s.sharedBy.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{s.sharedBy}</div>
                        <div style={{ fontSize: 11, color: '#9CA3AF' }}>{s.role}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontSize: 13, color: '#6B7280' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <Clock size={12} color="#9CA3AF" />{s.sharedAt}
                    </div>
                  </td>
                  <td style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>{s.responses}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-outline btn-sm" style={{ gap: 4 }}
                        onClick={() => navigate('/surveys')}>
                        <Eye size={12} />View
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
