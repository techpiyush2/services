import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plus, Search, Bell, X, Check, BarChart2, MessageSquare,
  Clock, MapPin, Shield, RefreshCw, Smartphone, Trash2
} from 'lucide-react'
import { api } from '../lib/api'
import SelectDropdown from '../components/common/SelectDropdown'
import bgBorderImage from '../assets/Projects/Background+Border.png'
import { useToast, useConfirm } from '../components/common/NotificationProvider'

// Mapping string names to Lucide icons for rendering
const ICON_MAP = {
  check: Check,
  chart: BarChart2,
  message: MessageSquare,
  clock: Clock,
  pin: MapPin,
  shield: Shield,
  refresh: RefreshCw
}

const ICONS = ['check', 'chart', 'message', 'clock', 'pin', 'shield', 'refresh']

export default function Projects() {
  const navigate = useNavigate()
  const toast = useToast()
  const confirm = useConfirm()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('ACTIVE')

  // Modal states
  const [showModal, setShowModal] = useState(false)
  const [projName, setProjName] = useState('')
  const [projType, setProjType] = useState('Customer CSAT')
  const [customType, setCustomType] = useState('')
  const [selectedIcon, setSelectedIcon] = useState('check')

  // User profile
  const [userName, setUserName] = useState('Amar')
  const [userInitials, setUserInitials] = useState('A')

  async function fetchProjects() {
    setLoading(true)
    try {
      const data = await api.projects.getAll(statusFilter)
      setProjects(data)
    } catch (e) {
      console.error('Error fetching projects:', e)
      toast.error(e.message || 'Unable to load projects')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProjects()

    // Fetch logged in user initials
    const user = api.auth.getCurrentUser()
    if (user) {
      setUserName(user.name)
      const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase()
      setUserInitials(initials)
    }
  }, [statusFilter])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!projName.trim()) return

    const type = projType === 'Others' ? customType : projType
    const payload = {
      name: projName,
      type: type || 'Others',
      icon: selectedIcon
    }

    try {
      await api.projects.create(payload)
      // Reset form & close modal
      setProjName('')
      setProjType('Customer CSAT')
      setCustomType('')
      setSelectedIcon('check')
      setShowModal(false)
      await fetchProjects()
      toast.success('Project created successfully')
    } catch (e) {
      console.error('Failed to create project:', e)
      toast.error(e.message || 'Failed to create project')
    }
  }

  const handleDelete = async (id, e) => {
    e.stopPropagation() // prevent clicking card
    const ok = await confirm({
      title: 'Delete this project?',
      message: 'This will permanently remove the project. Associated surveys will not be deleted.',
      confirmLabel: 'Delete',
      danger: true
    })
    if (!ok) return
    try {
      await api.projects.delete(id)
      fetchProjects()
      toast.success('Project deleted successfully')
    } catch (e) {
      console.error('Failed to delete project:', e)
      toast.error('Failed to delete project')
    }
  }

  return (
    <div className="page-wrap animate-fadeIn">

      {loading ? (
        <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', padding: 80 }}>
          <div className="spin" style={{ width: 32, height: 32, border: '3px solid var(--primary-light, rgba(37,99,235,0.2))', borderTopColor: 'var(--primary)', borderRadius: '50%' }} />
        </div>
      ) : projects.length === 0 ? (

        /* EMPTY STATE SCREEN */
        <div style={{ display: 'flex', flex: 1, height: '70vh', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{
            maxWidth: 540, width: '100%', textAlign: 'center',
            display: 'flex', flexDirection: 'column', alignItems: 'center'
          }}>
            {/* Modern Figma empty state illustration */}
            <img
              src={bgBorderImage}
              alt="Ready to start with your first project"
              style={{
                width: 240,
                height: 'auto',
                marginBottom: 32,
                userSelect: 'none',
                pointerEvents: 'none'
              }}
            />

            <h2 style={{ fontSize: 22, fontWeight: 800, color: '#111827', marginBottom: 12 }}>
              Ready to start with your first project?
            </h2>
            <p style={{ fontSize: 13, color: '#6B7280', lineHeight: 1.6, marginBottom: 32 }}>
              Gathering feedback is just the beginning. Create a project to start building surveys, collecting responses, and uncovering actionable insights.
            </p>

            <div style={{ display:'flex', gap:8, alignItems:'center' }}>
              <div style={{ display:'flex', padding:3, background:'#F1F5F9', borderRadius:9 }}>
                {['ACTIVE','ARCHIVED'].map(status => <button key={status} onClick={() => setStatusFilter(status)} style={{ padding:'7px 12px', borderRadius:7, background:statusFilter===status?'white':'transparent', boxShadow:statusFilter===status?'var(--shadow-xs)':'none', color:statusFilter===status?'#155DFC':'#64748B', fontSize:11, fontWeight:700 }}>{status==='ACTIVE'?'Active':'Archived'}</button>)}
              </div>
            <button
              onClick={() => setShowModal(true)}
              className="btn btn-primary btn-lg"
              style={{ padding: '12px 28px', fontSize: 14, fontWeight: 600 }}
            >
              Create Your First Project
            </button>
          </div>
        </div>

      ) : (

        /* PROJECTS LIST GRID VIEW */
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
            <div>
              <h1 style={{ fontSize: 28, fontWeight: 800, color: '#111827', letterSpacing: '-0.02em' }}>Projects</h1>
              <p style={{ fontSize: 13, color: '#6B7280', marginTop: 4 }}>Manage your feedback collection projects and surveys</p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="btn btn-primary"
              style={{ gap: 6, padding: '10px 18px', borderRadius: 8 }}
            >
              <Plus size={16} /> Create New Project
            </button>
            </div>
          </div>

          {/* Grid list of projects */}
          <div className="grid-auto">
            {projects.map(proj => {
              const ProjectIcon = ICON_MAP[proj.icon] || Smartphone
              return (
                <div
                  key={proj.id}
                  onClick={() => navigate(`/projects/${proj.id}`)}
                  style={{
                    background: 'white', border: '1px solid #E5E7EB', borderRadius: 16,
                    overflow: 'hidden', cursor: 'pointer', display: 'flex', flexDirection: 'column',
                    boxShadow: 'var(--shadow-sm)', transition: 'all 0.2s', position: 'relative'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateY(-2px)'
                    e.currentTarget.style.boxShadow = 'var(--shadow-md)'
                    e.currentTarget.querySelector('.trash-btn').style.opacity = '1'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'none'
                    e.currentTarget.style.boxShadow = 'var(--shadow-sm)'
                    e.currentTarget.querySelector('.trash-btn').style.opacity = '0'
                  }}
                >
                  {/* Trash Delete button on hover */}
                  <button
                    className="trash-btn"
                    onClick={(e) => handleDelete(proj.id, e)}
                    style={{
                      position: 'absolute', top: 12, right: 12, width: 32, height: 32,
                      borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', color: '#EF4444', border: '1px solid #E5E7EB',
                      opacity: 0, transition: 'opacity 0.2s', zIndex: 5, boxShadow: '0 2px 6px rgba(0,0,0,0.05)'
                    }}
                  >
                    <Trash2 size={14} />
                  </button>

                  {/* Top visual part of card */}
                  <div style={{
                    height: 124, background: '#F5F7FA', display: 'flex',
                    alignItems: 'center', justifyContent: 'center', borderBottom: '1px solid #E5E7EB'
                  }}>
                    <div style={{
                      width: 48, height: 48, borderRadius: 12, background: 'white',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'var(--primary)', boxShadow: '0 4px 12px var(--primary-light, rgba(37,99,235,0.08))',
                      border: '1px solid #E5E7EB'
                    }}>
                      <ProjectIcon size={20} />
                    </div>
                  </div>

                  {/* Bottom descriptive part of card */}
                  <div style={{ padding: '16px 20px' }}>
                    <h4 style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {proj.name}
                    </h4>
                    <p style={{ fontSize: 11, color: '#9CA3AF' }}>Last modified: {proj.lastModified}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* CREATE NEW PROJECT MODAL */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 460 }}>

            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div>
                <h3 className="modal-title">Create New Project</h3>
                <p style={{ fontSize: 12, color: '#6B7280', marginTop: 2 }}>Give your project a name to get started</p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                style={{ cursor: 'pointer', border: 'none', background: 'none', color: '#9CA3AF' }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Project Name */}
              <div className="input-group">
                <label className="input-label">Project Name</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Customer Feedback Q2 2026"
                  value={projName}
                  onChange={e => setProjName(e.target.value)}
                  required
                />
              </div>

              {/* Project Type */}
              <div className="input-group">
                <label className="input-label">Project Type</label>
                <SelectDropdown
                  value={projType}
                  onChange={e => setProjType(e.target.value)}
                >
                  <option>Customer CSAT</option>
                  <option>NPS Review</option>
                  <option>Employee feedback</option>
                  <option>Others</option>
                </SelectDropdown>
              </div>

              {/* Conditionally render others type input */}
              {projType === 'Others' && (
                <div className="input-group animate-slideUp">
                  <input
                    type="text"
                    className="input"
                    placeholder="Enter project type"
                    value={customType}
                    onChange={e => setCustomType(e.target.value)}
                    required
                  />
                </div>
              )}

              {/* Icon selector */}
              <div className="input-group">
                <label className="input-label">Icon</label>
                <div style={{ display: 'flex', gap: 10, marginTop: 6, flexWrap: 'wrap' }}>
                  {ICONS.map(ic => {
                    const VisualIcon = ICON_MAP[ic]
                    const isSelected = selectedIcon === ic
                    return (
                      <button
                        type="button"
                        key={ic}
                        onClick={() => setSelectedIcon(ic)}
                        style={{
                          width: 38, height: 38, borderRadius: '50%',
                          background: isSelected ? 'var(--primary)' : 'white',
                          border: isSelected ? 'none' : '1px solid #E5E7EB',
                          color: isSelected ? 'white' : '#6B7280',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          cursor: 'pointer', transition: 'all 0.15s'
                        }}
                      >
                        <VisualIcon size={16} />
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="modal-footer" style={{ padding: 0, marginTop: 12, borderTop: 'none' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowModal(false)}
                  style={{ borderRadius: 8, padding: '9px 18px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ borderRadius: 8, padding: '9px 24px' }}
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
