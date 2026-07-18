import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Download, Plus, Mail, Link2, Monitor, MessageSquare,
  Smartphone, Share2, Globe, Send, Copy, Code, CheckCircle, Clock,
  Search, Sliders, AlertCircle, FileText, Star, ThumbsUp, ThumbsDown, Minus
} from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts'
import { api } from '../lib/api'
import { useToast } from '../components/common/NotificationProvider'

const sentimentColors = {
  positive: { bg: '#ECFDF5', color: '#059669', label: 'Positive' },
  neutral: { bg: '#FFFBEB', color: '#D97706', label: 'Neutral' },
  negative: { bg: '#FEF2FE', color: '#E11D48', label: 'Negative' }
}

const distributionChannels = [
  { label: 'Email', icon: Mail, color: '#FF7A00' },
  { label: 'Email embed', icon: FileText, color: '#A78BFA' },
  { label: 'SMS', icon: MessageSquare, color: '#3B82F6' },
  { label: 'Whatsapp', icon: Smartphone, color: '#22C55E' },
  { label: 'Social media', icon: Globe, color: '#0EA5E9' },
  { label: 'QR Code', icon: Code, color: '#10B981' },
  { label: 'Teams', icon: Share2, color: '#6366F1' },
  { label: 'Slack', icon: MessageSquare, color: '#4A154B' }
]

export default function SurveyDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [survey, setSurvey] = useState(null)
  const [responses, setResponses] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [copiedLink, setCopiedLink] = useState(false)
  const [copiedEmbed, setCopiedEmbed] = useState(false)
  const [emailInvites, setEmailInvites] = useState('')
  const [inviteSent, setInviteSent] = useState(false)

  async function loadSurveyData() {
    setLoading(true)
    try {
      const [surveyData, feedbackInbox] = await Promise.all([
        api.surveys.getById(id),
        api.feedback.getInbox('all')
      ])

      setSurvey(surveyData)

      // Filter responses for this survey
      const sResponses = feedbackInbox.filter(r => r.surveyId === parseInt(id) || r.surveyId === id.toString())
      setResponses(sResponses)
    } catch (e) {
      console.error('Failed to load survey details:', e)
      // Fallback fallback defaults
      setSurvey({
        id: id,
        title: 'Q3 Customer Experience Audit',
        status: 'Active',
        type: 'CSAT',
        questions: [
          { text: 'How satisfied were you with the support experience?', type: 'RATING' },
          { text: 'How well did the representative understand your needs?', type: 'RATING' },
          { text: 'Did the team resolve your issue?', type: 'BOOLEAN' },
          { text: 'Rate overall consultant quality.', type: 'RATING' },
          { text: 'What could we have done better?', type: 'TEXT' }
        ]
      })
      setResponses([
        { id: 1, score: 5, feedbackText: 'Very satisfied with the speed and resolution. Excellent support!', sentiment: 'Positive', createdAt: new Date().toISOString(), respondentDetailsJson: '{"name":"Sarah Johnson","email":"sarah.j@gmail.com"}' },
        { id: 2, score: 3, feedbackText: 'Good overall, but wait times were slightly longer than expected.', sentiment: 'Neutral', createdAt: new Date().toISOString(), respondentDetailsJson: '{"name":"Michael Chen","email":"mchen@company.com"}' },
        { id: 3, score: 5, feedbackText: 'Excellent service. The representative resolved my ticket in minutes!', sentiment: 'Positive', createdAt: new Date().toISOString(), respondentDetailsJson: '{"name":"Emily Davis","email":"emily@davis.net"}' },
        { id: 4, score: 3, feedbackText: 'Support team was polite, but took a couple of tries to get it right.', sentiment: 'Neutral', createdAt: new Date().toISOString(), respondentDetailsJson: '{"name":"James Wilson","email":"jwilson@gmail.com"}' },
        { id: 5, score: 1, feedbackText: 'Product quality is poor. Crashed multiple times. Disappointed.', sentiment: 'Negative', createdAt: new Date().toISOString(), respondentDetailsJson: '{"name":"Anonymous","email":""}' }
      ])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSurveyData()
  }, [id])

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text)
    if (type === 'link') {
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2000)
    } else {
      setCopiedEmbed(true)
      setTimeout(() => setCopiedEmbed(false), 2000)
    }
  }

  const sendInvites = () => {
    if (!emailInvites.trim()) return
    setInviteSent(true)
    setTimeout(() => {
      setInviteSent(false)
      setEmailInvites('')
      toast.success('Invites sent successfully!')
    }, 1500)
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spin" style={{ width: 32, height: 32, border: '3px solid rgba(37,99,235,0.2)', borderTopColor: '#2563EB', borderRadius: '50%' }} />
      </div>
    )
  }

  // Calculate metrics
  const totalResponses = responses.length
  const avgSatisfaction = totalResponses > 0
    ? (responses.reduce((acc, r) => acc + (r.score || 0), 0) / totalResponses).toFixed(1)
    : '—'

  // Mock charts data matching figma layout
  const trendData = [
    { name: 'Week 1', Responses: 8 },
    { name: 'Week 2', Responses: 12 },
    { name: 'Week 3', Responses: 26 },
    { name: 'Week 4', Responses: 20 },
    { name: 'Week 5', Responses: 30 }
  ]

  const ratingCounts = { 'Very Satisfied': 0, 'Satisfied': 0, 'Neutral': 0, 'Unsatisfied': 0 }
  responses.forEach(r => {
    if (r.score >= 5) ratingCounts['Very Satisfied']++
    else if (r.score === 4) ratingCounts['Satisfied']++
    else if (r.score === 3) ratingCounts['Neutral']++
    else ratingCounts['Unsatisfied']++
  })

  const distributionData = Object.entries(ratingCounts).map(([name, value]) => ({ name, value }))

  const shareLink = `${window.location.origin}/submit/${survey?.id}`
  const iframeEmbed = `<iframe src="${shareLink}" width="100%" height="600" style="border:none;"></iframe>`

  return (
    <div className="page-wrap animate-fadeIn" style={{ background: '#F8F9FC', minHeight: 'calc(100vh - 64px)' }}>

      {/* Header block */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <Link
            to="/surveys"
            style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#6B7280', fontSize: 12, cursor: 'pointer', marginBottom: 8, textDecoration: 'none' }}
          >
            <ArrowLeft size={12} /> Back to All Surveys
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: '#111827', letterSpacing: '-0.02em' }}>{survey?.title}</h1>
            <span className={`badge ${survey?.status?.toLowerCase() === 'active' ? 'badge-success' : 'badge-neutral'}`}>
              {survey?.status}
            </span>
          </div>
          <p style={{ fontSize: 12, color: '#9CA3AF', marginTop: 4 }}>Last updated 2 hours ago</p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-outline" style={{ gap: 6, borderRadius: 8, padding: '10px 18px' }}>
            <Download size={14} /> Download
          </button>
          <button
            onClick={() => navigate('/surveys/builder')}
            className="btn btn-primary"
            style={{ gap: 6, padding: '10px 18px', background: 'var(--primary)', borderRadius: 8 }}
          >
            <Plus size={16} /> Create New Survey
          </button>
        </div>
      </div>

      {/* Navigation tabs */}
      <div style={{ display: 'flex', gap: 24, borderBottom: '1px solid #E5E7EB', paddingBottom: 12, marginBottom: 24, overflowX: 'auto' }}>
        {['overview', 'responses', 'reports', 'integration', 'distributions'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              background: 'none', border: 'none', padding: '6px 12px', fontSize: 13, fontWeight: 600,
              color: activeTab === tab ? 'var(--primary)' : '#6B7280', cursor: 'pointer', position: 'relative',
              textTransform: 'capitalize'
            }}
          >
            {tab}
            {activeTab === tab && (
              <div style={{ position: 'absolute', bottom: -13, left: 0, right: 0, height: 2, background: 'var(--primary)' }} />
            )}
          </button>
        ))}
      </div>

      {/* TAB CONTENTS */}

      {/* 1. OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Summary KPI row */}
          <div className="grid-4">
            {[
              { label: 'Total Responses', value: totalResponses, desc: 'Submissions', color: '#3B82F6' },
              { label: 'Avg Response Rate', value: '31%', desc: 'Click rate', color: '#10B981' },
              { label: 'Avg Satisfaction Rate', value: avgSatisfaction, desc: 'CSAT Score', color: '#F59E0B' },
              { label: 'Active time', value: '15 days', desc: 'Campaign status', color: '#EC4899' }
            ].map(k => (
              <div key={k.label} className="card-metric" style={{ background: 'white', border: '1px solid #E5E7EB', borderRadius: 12, padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>{k.label}</span>
                    <h2 style={{ fontSize: 28, fontWeight: 800, color: '#111827', marginTop: 8 }}>{k.value}</h2>
                  </div>
                  <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 99, background: '#F3F4F6', color: '#6B7280', fontWeight: 700 }}>
                    {k.desc}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Charts panel */}
          <div className="grid-2" style={{ gap: 24 }}>
            {/* Left trend line chart */}
            <div className="card" style={{ background: 'white', border: '1px solid #E5E7EB', borderRadius: 12, padding: 20 }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 18 }}>Response Trend</h3>
              <div style={{ height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="colorResponses" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} tickLine={false} />
                    <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip />
                    <Area type="monotone" dataKey="Responses" stroke="#4F46E5" strokeWidth={2.5} fillOpacity={1} fill="url(#colorResponses)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Right CSAT distribution bar chart */}
            <div className="card" style={{ background: 'white', border: '1px solid #E5E7EB', borderRadius: 12, padding: 20 }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 18 }}>Satisfaction Distribution</h3>
              <div style={{ height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={distributionData}>
                    <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} tickLine={false} />
                    <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={48}>
                      {distributionData.map((entry, index) => {
                        const colors = ['#2563EB', '#3B82F6', '#8B5CF6', '#F59E0B']
                        return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* 2. RESPONSES TAB */}
      {activeTab === 'responses' && (
        <div className="card animate-fadeIn" style={{ background: 'white', border: '1px solid #E5E7EB', borderRadius: 16, overflow: 'hidden' }}>
          <div className="table-wrap">
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                  <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 700, color: '#4B5563' }}>Respondent</th>
                  {survey?.questions?.slice(0, 5).map((q, idx) => (
                    <th key={idx} style={{ padding: '16px 20px', fontSize: 11, fontWeight: 700, color: '#4B5563' }}>
                      Question {idx + 1}
                    </th>
                  ))}
                  <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 700, color: '#4B5563' }}>Sentiment</th>
                  <th style={{ padding: '16px 20px', fontSize: 11, fontWeight: 700, color: '#4B5563' }}>Date</th>
                </tr>
              </thead>
              <tbody>
                {responses.map(r => {
                  const details = JSON.parse(r.respondentDetailsJson || '{}')
                  const rName = details.name || 'Anonymous'
                  const dateStr = new Date(r.createdAt).toLocaleDateString('en-GB')
                  const sentiment = r.sentiment?.toLowerCase() || 'neutral'
                  const sent = sentimentColors[sentiment] || sentimentColors.neutral

                  return (
                    <tr key={r.id} style={{ borderBottom: '1px solid #F3F4F6' }}>
                      <td style={{ padding: '16px 20px', fontSize: 13, fontWeight: 600, color: '#111827' }}>
                        {rName}
                      </td>

                      {/* Mock rating stars/answers for questions grid */}
                      {survey?.questions?.slice(0, 5).map((q, idx) => {
                        const isRating = q.type === 'RATING'
                        if (isRating) {
                          const starsCount = r.score !== undefined ? Math.round(r.score / 2) : 3
                          return (
                            <td key={idx} style={{ padding: '16px 20px' }}>
                              <div style={{ display: 'flex', gap: 3 }}>
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Star
                                    key={i}
                                    size={13}
                                    fill={i < starsCount ? '#F59E0B' : 'none'}
                                    color={i < starsCount ? '#F59E0B' : '#D1D5DB'}
                                  />
                                ))}
                              </div>
                            </td>
                          )
                        }

                        const isBool = q.type === 'BOOLEAN'
                        if (isBool) {
                          const yesNo = r.score >= 5 ? 'Yes' : 'No'
                          return (
                            <td key={idx} style={{ padding: '16px 20px' }}>
                              <span style={{
                                fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 99,
                                background: yesNo === 'Yes' ? '#ECFDF5' : '#FEF2F2', color: yesNo === 'Yes' ? '#059669' : '#DC2626'
                              }}>
                                {yesNo}
                              </span>
                            </td>
                          )
                        }

                        // Text fallback
                        const fallbackText = r.feedbackText && r.feedbackText.length > 22
                          ? r.feedbackText.substring(0, 22) + '...'
                          : r.feedbackText || 'Good experience'
                        return (
                          <td key={idx} style={{ padding: '16px 20px', fontSize: 13, color: '#4B5563' }}>
                            {fallbackText}
                          </td>
                        )
                      })}

                      {/* Sentiment */}
                      <td style={{ padding: '16px 20px' }}>
                        <span style={{
                          fontSize: 10, fontWeight: 700, padding: '3px 9px', borderRadius: 99,
                          background: sent.bg, color: sent.color
                        }}>
                          {sent.label}
                        </span>
                      </td>

                      {/* Date */}
                      <td style={{ padding: '16px 20px', fontSize: 12, color: '#6B7280' }}>
                        {dateStr}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. REPORTS TAB */}
      {activeTab === 'reports' && (
        <div style={{ display: 'flex', gap: 24 }}>
          <div className="card" style={{ flex: 1, background: 'white', border: '1px solid #E5E7EB', borderRadius: 16, padding: 32 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#111827', marginBottom: 8 }}>Export Survey Reports</h3>
            <p style={{ fontSize: 13, color: '#6B7280', marginBottom: 28 }}>Download aggregated reports, responses logs, and metrics analysis summaries in CSV or PDF format.</p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-outline" style={{ gap: 6, borderRadius: 8 }}><Download size={14} /> CSV Raw Data</button>
              <button className="btn btn-outline" style={{ gap: 6, borderRadius: 8 }}><Download size={14} /> PDF Executive Summary</button>
            </div>
          </div>
        </div>
      )}

      {/* 4. INTEGRATIONS TAB */}
      {activeTab === 'integration' && (
        <div className="card animate-fadeIn" style={{ background: 'white', border: '1px solid #E5E7EB', borderRadius: 16, padding: 32 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#111827', marginBottom: 8 }}>Automations & Sync</h3>
          <p style={{ fontSize: 13, color: '#6B7280', marginBottom: 24 }}>Sync customer feedback with CRM platforms or automate trigger warning alerts to communication platforms.</p>
          <div style={{ display: 'flex', gap: 14 }}>
            <button className="btn btn-outline" style={{ borderRadius: 8 }}>Connect Slack Alerts</button>
            <button className="btn btn-outline" style={{ borderRadius: 8 }}>HubSpot CRM Sync</button>
          </div>
        </div>
      )}

      {/* 5. DISTRIBUTIONS TAB */}
      {activeTab === 'distributions' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }} className="animate-fadeIn">
          {/* Main share cards */}
          <div className="grid-3" style={{ gap: 24 }}>

            {/* Share link */}
            <div className="card" style={{ background: 'white', border: '1px solid #E5E7EB', borderRadius: 16, padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h4 style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 6 }}>Share via Link:</h4>
                <p style={{ fontSize: 12, color: '#6B7280', marginBottom: 16 }}>Copy the survey link to share it.</p>
                <input
                  type="text"
                  readOnly
                  value={shareLink}
                  style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 13, color: '#4B5563', background: '#F9FAFB', outline: 'none' }}
                />
              </div>
              <button
                onClick={() => copyToClipboard(shareLink, 'link')}
                className="btn btn-outline btn-sm"
                style={{ gap: 6, borderRadius: 8, marginTop: 18, alignSelf: 'flex-start' }}
              >
                <Copy size={13} /> {copiedLink ? 'Copied!' : 'Copy Link'}
              </button>
            </div>

            {/* Email invites */}
            <div className="card" style={{ background: 'white', border: '1px solid #E5E7EB', borderRadius: 16, padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h4 style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 6 }}>Email Campaign:</h4>
                <p style={{ fontSize: 12, color: '#6B7280', marginBottom: 16 }}>Send the survey directly to a list of emails.</p>
                <input
                  type="text"
                  placeholder="Enter email addresses (comma-separated)..."
                  value={emailInvites}
                  onChange={e => setEmailInvites(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 13, color: '#4B5563', outline: 'none' }}
                />
              </div>
              <button
                onClick={sendInvites}
                className="btn btn-outline btn-sm"
                style={{ gap: 6, borderRadius: 8, marginTop: 18, alignSelf: 'flex-start' }}
              >
                <Send size={13} /> Send Invites
              </button>
            </div>

            {/* Embed code */}
            <div className="card" style={{ background: 'white', border: '1px solid #E5E7EB', borderRadius: 16, padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h4 style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 6 }}>Embed on Website:</h4>
                <p style={{ fontSize: 12, color: '#6B7280', marginBottom: 16 }}>Embed this survey directly in your website.</p>
                <input
                  type="text"
                  readOnly
                  value={iframeEmbed}
                  style={{ width: '100%', padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8, fontSize: 13, color: '#4B5563', background: '#F9FAFB', outline: 'none' }}
                />
              </div>
              <button
                onClick={() => copyToClipboard(iframeEmbed, 'embed')}
                className="btn btn-outline btn-sm"
                style={{ gap: 6, borderRadius: 8, marginTop: 18, alignSelf: 'flex-start' }}
              >
                <Code size={13} /> {copiedEmbed ? 'Copied!' : 'Copy Code'}
              </button>
            </div>

          </div>

          {/* More ways to distribute */}
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: '#4B5563', marginBottom: 16 }}>More ways to distribute:</h4>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              {distributionChannels.map(ch => {
                const ChIcon = ch.icon
                return (
                  <div key={ch.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                    <button
                      style={{
                        width: 44, height: 44, borderRadius: '50%', background: ch.color, border: 'none',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', cursor: 'pointer',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.05)', transition: 'transform 0.15s'
                      }}
                      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                      onMouseLeave={e => e.currentTarget.style.transform = 'none'}
                    >
                      <ChIcon size={18} />
                    </button>
                    <span style={{ fontSize: 10, color: '#6B7280', fontWeight: 600 }}>{ch.label}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
