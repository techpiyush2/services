import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft, Plus, Search, FileText, Sparkles, X, Check, CheckCircle2, Circle,
  Pencil, Send, Copy, Star, Globe, Mail, MessageSquare, Smartphone, Code, Share2, Trash2
} from 'lucide-react'

// Human-readable labels for question types shown as a pill under each question
const TYPE_LABELS = {
  mcq: 'Multiple Choice',
  text: 'Text Response',
  rating: 'Rating',
  nps: 'Opinion Scale',
  boolean: 'Yes or No',
  dropdown: 'Dropdown',
  upload: 'File Upload',
  email: 'Email',
  phone: 'Phone Number',
  contact: 'Contact Form',
  picture: 'Picture Choice',
  matrix: 'Matrix',
  bipolar: 'Bipolar Matrix',
  slider: 'Slider',
  rank: 'Rank Order',
  group_rank: 'Group Rank',
  date: 'Date',
  constant_sum: 'Constant Sum',
  payment: 'Payment',
  consent: 'Consent / Agreement',
  website: 'Website',
  signature: 'Signature',
  heatmap: 'Heatmap',
  photo: 'Photo Capture',
  group_rating: 'Group Rating',
  audio: 'Record Audio',
  message: 'Message',
  number: 'Number'
}

const CHOICE_TYPES = ['mcq', 'dropdown', 'rank', 'picture', 'matrix', 'bipolar', 'constant_sum', 'group_rating']

function getQuestionOptions(q) {
  if (q.type === 'picture') return (q.pictures || []).map(p => p.label)
  if (q.type === 'matrix' || q.type === 'bipolar') return q.rows || []
  return q.options || []
}

// Computes real completion metrics from a template's question list
function computeTemplateStats(questions) {
  const total = questions.length
  const requiredCount = questions.filter(q => q.required).length
  const hasContent = total > 0 && questions.every(q => q.text && q.text.trim().length > 0)
  const choiceQuestions = questions.filter(q => CHOICE_TYPES.includes(q.type))
  const optionsConfigured = choiceQuestions.length === 0 || choiceQuestions.every(q => getQuestionOptions(q).length > 0)
  const requiredSet = requiredCount > 0
  const hasQuestions = total > 0

  const checklist = [
    { label: 'Has questions', done: hasQuestions },
    { label: 'All questions have text', done: hasContent },
    { label: 'Required questions set', done: requiredSet },
    { label: 'Choice questions configured', done: optionsConfigured }
  ]

  const doneCount = checklist.filter(c => c.done).length
  const healthPercent = checklist.length > 0 ? Math.round((doneCount / checklist.length) * 100) : 0

  return { total, requiredCount, healthPercent, checklist }
}
import { api } from '../lib/api'
import { useToast, useConfirm } from '../components/common/NotificationProvider'

const COVER_IMAGES = {
  'Customer Satisfaction Survey': 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=500&q=80',
  'Online Suggestion Box': 'https://images.unsplash.com/photo-1533750349088-cd871a92f312?auto=format&fit=crop&w=500&q=80',
  'Employee Engagement': 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=500&q=80',
  'Proposal Review Feedback': 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=500&q=80',
  'Market Research Study': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=500&q=80',
  'Event Feedback Form': 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=500&q=80',
  'Net Promoter Score (NPS) Survey': 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=500&q=80',
  'Product Usability & Feedback': 'https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=500&q=80',
  'Website Experience Poll': 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=500&q=80'
}

export default function Templates() {
  const navigate = useNavigate()
  const toast = useToast()
  const confirm = useConfirm()
  const [step, setStep] = useState('library') // 'library' | 'preview'
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)

  const user = api.auth.getCurrentUser()
  const isSuper = user?.role === 'SUPER_ADMIN'

  const loadTemplates = async () => {
    setLoading(true)
    try {
      const data = await api.templates.getAll()
      const mapped = data.map(t => ({
        ...t,
        questions: t.questionsJson ? JSON.parse(t.questionsJson) : []
      }))
      setTemplates(mapped)
    } catch (err) {
      console.error('Failed to load templates:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTemplates()
  }, [])

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template)
    setStep('preview')
  }

  const handleUseTemplate = () => {
    // Navigate to Survey Builder and pass selected template
    navigate('/surveys/builder', { state: { template: selectedTemplate } })
  }

  const handleDeleteTemplate = async () => {
    const ok = await confirm({
      title: 'Delete this template?',
      message: 'This action cannot be undone. The template will be permanently removed from your library.',
      confirmLabel: 'Delete',
      danger: true
    })
    if (!ok) return
    try {
      await api.templates.delete(selectedTemplate.id)
      setStep('library')
      loadTemplates()
      toast.success('Template deleted successfully')
    } catch (err) {
      console.error('Failed to delete template:', err)
      toast.error('Failed to delete template')
    }
  }

  const handleStartBlank = () => {
    navigate('/surveys/builder')
  }

  // A "system" template is a global/predefined one (no owning tenant)
  const isSystemTemplate = (t) => t.tenantId === null || t.tenantId === undefined || Number(t.tenantId) === 0
  // A template belongs to the current user when its tenantId matches the logged-in tenant
  const isMyTemplate = (t) => {
    if (isSuper) return isSystemTemplate(t)
    return !isSystemTemplate(t) && Number(t.tenantId) === Number(user?.tenantId)
  }

  // Filter templates
  const filteredTemplates = templates.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.description || '').toLowerCase().includes(searchQuery.toLowerCase())

    let matchesCategory = false
    if (activeCategory === 'All') {
      matchesCategory = true
    } else if (activeCategory === 'My templates') {
      matchesCategory = isMyTemplate(t)
    } else {
      // Show templates in this category that are either system-wide or owned by the current tenant
      matchesCategory = t.category === activeCategory && (isSystemTemplate(t) || isMyTemplate(t))
    }

    return matchesSearch && matchesCategory
  })

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: 'calc(100vh - 64px)', alignItems: 'center', justifyContent: 'center', background: '#F8F9FC' }}>
        <div className="spin" style={{ width: 32, height: 32, border: '3px solid var(--primary-shadow)', borderTopColor: 'var(--primary)', borderRadius: '50%' }} />
      </div>
    )
  }

  // 1. TEMPLATE LIBRARY GRID
  if (step === 'library') {
    return (
      <div className="page-wrap animate-fadeIn" style={{ background: '#F8F9FC', minHeight: 'calc(100vh - 64px)' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: '#111827', letterSpacing: '-0.02em' }}>Template Library</h1>
            <p style={{ fontSize: 13, color: '#6B7280', marginTop: 4 }}>Start with professionally designed survey templates</p>
          </div>
          <button
            onClick={handleStartBlank}
            className="btn btn-primary"
            style={{ padding: '10px 18px', background: 'var(--primary)', borderRadius: 8 }}
          >
            <Plus size={16} /> Create New Template
          </button>
        </div>

        {/* Search Bar Capsule */}
        <div style={{ position: 'relative', width: '100%', maxWidth: 420, marginBottom: 28 }}>
          <Search size={18} color="#64748B" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          <input
            type="text"
            placeholder="Search templates by name or description..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 16px 12px 46px',
              borderRadius: 99,
              border: '1px solid #E2E8F0',
              background: 'white',
              fontSize: 14,
              outline: 'none',
              transition: 'all 0.2s ease',
              boxShadow: 'var(--shadow-xs)'
            }}
            onFocus={e => {
              e.currentTarget.style.borderColor = 'var(--primary)'
              e.currentTarget.style.boxShadow = '0 0 0 3px var(--primary-shadow)'
            }}
            onBlur={e => {
              e.currentTarget.style.borderColor = '#E2E8F0'
              e.currentTarget.style.boxShadow = 'var(--shadow-xs)'
            }}
          />
        </div>

        {/* Category Pills Tabs */}
        <div
          className="hide-scrollbar"
          style={{
            display: 'flex',
            gap: 12,
            marginBottom: 20,
            overflowX: 'auto',
            padding: '8px 4px 14px 4px',
            WebkitOverflowScrolling: 'touch'
          }}
        >
          {['All', 'My templates', 'Customer Feedback', 'Employee', 'Market Research', 'Product', 'Event'].map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`template-category-pill ${activeCategory === cat ? 'active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Templates list grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 28 }}>
          {filteredTemplates.map(t => {
            const hasCoverImage = COVER_IMAGES[t.name]
            return (
              <div
                key={t.id}
                onClick={() => handleSelectTemplate(t)}
                className="template-card"
              >
                {/* Cover area */}
                <div className="template-card-cover">
                  {hasCoverImage ? (
                    <img
                      src={COVER_IMAGES[t.name]}
                      alt={t.name}
                      className="template-card-image"
                    />
                  ) : (
                    <div className="template-card-image" style={{ background: t.gradient || 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }} />
                  )}
                  {/* Subtle Dark Gradient Overlay to blend content */}
                  <div className="template-card-overlay" />

                  {/* Floating Icon Badge on bottom left */}
                  <div className="template-card-icon-badge" style={{ color: t.iconColor || 'var(--primary)' }}>
                    <FileText size={20} />
                  </div>
                </div>

                {/* Info area */}
                <div style={{ padding: '20px 24px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <h4 style={{ fontSize: 16, fontWeight: 700, color: '#0F172B', marginBottom: 8 }}>{t.name}</h4>
                    <p style={{
                      fontSize: 13,
                      color: '#64748B',
                      lineHeight: 1.5,
                      marginBottom: 20,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      height: 38
                    }}>
                      {t.description}
                    </p>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #F1F5F9', paddingTop: 14 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#7C3AED', display: 'flex', alignItems: 'center', gap: 6 }}>
                      {t.questionsCount || (t.questions ? t.questions.length : 0)} questions
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 99, background: '#F1F5F9', color: '#475569', border: '1px solid #E2E8F0' }}>
                      {t.category}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

      </div>
    )
  }

  // 2. TEMPLATE DETAIL PREVIEW
  const previewQuestions = selectedTemplate?.questions || []
  const { total: totalQuestions, requiredCount, healthPercent, checklist } = computeTemplateStats(previewQuestions)

  return (
    <div style={{ background: '#F8F9FC', minHeight: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column' }} className="animate-fadeIn">

      {/* Header */}
      <div style={{
        height: 64, background: 'white', borderBottom: '1px solid #E5E7EB',
        padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button
            onClick={() => setStep('library')}
            className="btn btn-ghost btn-sm"
            style={{ gap: 5, padding: '6px 12px', color: '#4B5563' }}
          >
            <ArrowLeft size={14} /> Back to Templates
          </button>
          <div style={{ width: 1, height: 18, background: '#E5E7EB' }} />
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#111827' }}>{selectedTemplate?.name}</h2>
          <span style={{ fontSize: 9, fontWeight: 700, background: '#F3E8FF', color: '#7E22CE', padding: '2px 8px', borderRadius: 99 }}>PREVIEW</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button className="btn btn-outline btn-sm" style={{ gap: 5, borderRadius: 6 }}><Sparkles size={13} /> AI Assistant</button>
          <button className="btn btn-outline btn-sm" style={{ gap: 5, borderRadius: 6 }} onClick={handleUseTemplate}><Pencil size={13} /> Edit</button>
          <button className="btn btn-outline btn-sm" style={{ gap: 5, borderRadius: 6 }}><Copy size={13} /> Copy</button>
          {((isSuper ? (selectedTemplate?.tenantId === null || selectedTemplate?.tenantId === 0) : (selectedTemplate?.tenantId !== null && selectedTemplate?.tenantId !== 0))) && (
            <button
              className="btn btn-outline btn-sm"
              style={{ gap: 5, borderRadius: 6, color: '#EF4444', borderColor: '#FCA5A5' }}
              onClick={handleDeleteTemplate}
            >
              <Trash2 size={13} /> Delete
            </button>
          )}
          <button
            className="btn btn-primary btn-sm"
            style={{ gap: 5, background: 'var(--primary)', border: 'none', borderRadius: 6, padding: '8px 18px' }}
            onClick={handleUseTemplate}
          >
            <Send size={13} /> Publish
          </button>
        </div>
      </div>

      {/* Content Pane */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* Left Preview List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '32px 48px', background: '#F9FAFB' }}>
          <div style={{ maxWidth: 680, margin: '0 auto', display: 'flex', flexDirection: 'column' }}>
            {previewQuestions.map((q, idx) => {
              const options = getQuestionOptions(q)
              const isLast = idx === previewQuestions.length - 1
              return (
                <div key={q.id || idx} style={{ padding: '20px 0', borderBottom: isLast ? 'none' : '1px solid #EEF1F6' }}>
                  <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)', minWidth: 18, paddingTop: 1 }}>{idx + 1}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, marginBottom: 8 }}>
                        <h4 style={{ fontSize: 14.5, fontWeight: 600, color: '#0F172B', lineHeight: 1.4 }}>{q.text}</h4>
                        {q.required && (
                          <span style={{ fontSize: 10, fontWeight: 700, color: '#94A3B8', flexShrink: 0, paddingTop: 2 }}>Required</span>
                        )}
                      </div>
                      <span style={{
                        display: 'inline-block', fontSize: 11, fontWeight: 600, padding: '3px 10px',
                        borderRadius: 99, background: 'white', border: '1px solid #E2E8F0', color: '#475569'
                      }}>
                        {TYPE_LABELS[q.type] || q.type}
                      </span>

                      {/* Choice-style options list */}
                      {options.length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 12 }}>
                          {options.map(opt => (
                            <div key={opt} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <CheckCircle2 size={13} color="#94A3B8" strokeWidth={2} />
                              <span style={{ fontSize: 13, color: '#64748B' }}>{opt}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Rating stub */}
                      {q.type === 'rating' && (
                        <div style={{ display: 'flex', gap: 6, marginTop: 12 }}>
                          {Array.from({ length: q.steps || 5 }).map((_, i) => (
                            <div key={i} style={{ width: 32, height: 32, border: '1px solid #E2E8F0', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#64748B', background: 'white' }}>
                              {i + 1}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* NPS stub */}
                      {q.type === 'nps' && (
                        <div style={{ display: 'flex', gap: 4, marginTop: 12 }}>
                          {Array.from({ length: 11 }).map((_, i) => (
                            <div key={i} style={{ flex: 1, height: 32, border: '1px solid #E2E8F0', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#64748B', background: 'white' }}>
                              {i}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Plain text response placeholder */}
                      {q.type === 'text' && (
                        <div style={{ marginTop: 12, padding: '10px 12px', borderRadius: 8, border: '1px dashed #CBD5E1', fontSize: 12.5, color: '#94A3B8', background: 'white' }}>
                          Text Response
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Right Analytics Panel */}
        <div style={{ width: 300, background: 'white', borderLeft: '1px solid #E5E7EB', padding: 24, flexShrink: 0, overflowY: 'auto' }}>

          {/* Template Health */}
          <div style={{ background: '#F8F9FA', border: '1px solid #E5E7EB', borderRadius: 12, padding: 18, marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#4B5563' }}>Template Health</span>
              <span style={{ fontSize: 16, fontWeight: 800, color: healthPercent === 100 ? '#10B981' : healthPercent >= 50 ? '#F59E0B' : '#EF4444' }}>{healthPercent}%</span>
            </div>
            <div style={{ height: 6, background: '#E5E7EB', borderRadius: 9, overflow: 'hidden', marginBottom: 10 }}>
              <div style={{
                width: `${healthPercent}%`, height: '100%',
                background: healthPercent === 100 ? '#10B981' : healthPercent >= 50 ? '#F59E0B' : '#EF4444',
                transition: 'width 0.3s ease'
              }} />
            </div>
            <p style={{ fontSize: 11, color: '#6B7280', lineHeight: 1.4 }}>
              {healthPercent === 100 ? 'Perfect! Template is ready to publish.' : 'Some setup items still need attention.'}
            </p>
          </div>

          {/* Question completion breakdown */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
            <div style={{ background: '#EFF6FF', borderRadius: 10, padding: '12px 14px' }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#1D4ED8' }}>{totalQuestions}</div>
              <div style={{ fontSize: 11, color: '#3B5C93', fontWeight: 600 }}>Total questions</div>
            </div>
            <div style={{ background: '#FEF2F2', borderRadius: 10, padding: '12px 14px' }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#DC2626' }}>{requiredCount}</div>
              <div style={{ fontSize: 11, color: '#9F5C5C', fontWeight: 600 }}>Required</div>
            </div>
          </div>

          {/* Checklist — dynamically computed from the actual question list */}
          <h4 style={{ fontSize: 12, fontWeight: 700, color: '#111827', marginBottom: 14 }}>Checklist</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {checklist.map(item => (
              <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 16, height: 16, borderRadius: '50%',
                  background: item.done ? '#ECFDF5' : '#F1F5F9',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: item.done ? '#10B981' : '#94A3B8', flexShrink: 0
                }}>
                  {item.done ? <Check size={11} strokeWidth={3} /> : <Circle size={7} fill="currentColor" stroke="none" />}
                </div>
                <span style={{ fontSize: 12, color: item.done ? '#4B5563' : '#94A3B8' }}>{item.label}</span>
              </div>
            ))}
          </div>

        </div>

      </div>

    </div>
  )
}
