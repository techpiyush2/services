import { useState, useRef } from 'react'
import { Plus, Trash2, Calendar, Flag, X } from 'lucide-react'
import SelectDropdown from '../components/common/SelectDropdown'
import { actionsData } from '../lib/mockData'

const COLS = [
  { id:'open',        label:'Open',        dot:'#6B7280', bg:'#F9FAFB', border:'#E5E7EB', text:'#374151' },
  { id:'in_progress', label:'In Progress',  dot:'#2563EB', bg:'#EFF6FF', border:'#BFDBFE', text:'#1D4ED8' },
  { id:'resolved',    label:'Resolved',     dot:'#10B981', bg:'#ECFDF5', border:'#A7F3D0', text:'#047857' },
]
const PRIORITY = {
  critical: { bg:'#FEF2F2', color:'#DC2626', label:'Critical' },
  high:     { bg:'#FFFBEB', color:'#D97706', label:'High' },
  medium:   { bg:'#EFF6FF', color:'#2563EB', label:'Medium' },
  low:      { bg:'#F9FAFB', color:'#6B7280', label:'Low' },
}

function ActionCard({ a, onDragStart, onDelete }) {
  const [hov, setHov] = useState(false)
  const p = PRIORITY[a.priority] || PRIORITY.medium
  const overdue = !a.resolvedAt && new Date(a.dueDate) < new Date()
  return (
    <div
      draggable onDragStart={e => onDragStart(e, a.id)}
      style={{ background:'white', border:`1px solid ${hov?'#BFDBFE':'#E5E7EB'}`, borderRadius:12, padding:'14px 14px 12px', cursor:'grab', boxShadow:hov?'0 4px 16px rgba(37,99,235,0.1)':'var(--shadow-sm)', transition:'all 0.15s', borderLeft:`3px solid ${p.color}` }}
      onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
    >
      {/* Priority + tags */}
      <div style={{ display:'flex', alignItems:'center', gap:5, marginBottom:8, flexWrap:'wrap' }}>
        <span style={{ fontSize:10, fontWeight:700, padding:'2px 7px', borderRadius:99, background:p.bg, color:p.color }}>{p.label}</span>
        {(a.tags||[]).slice(0,2).map(t=>(
          <span key={t} style={{ fontSize:9, padding:'1px 5px', borderRadius:99, background:'#F3F4F6', color:'#6B7280' }}>#{t}</span>
        ))}
      </div>

      {/* Title */}
      <h4 style={{ fontSize:13, fontWeight:600, color:'#111827', lineHeight:1.4, marginBottom:5 }}>{a.title}</h4>
      <p style={{ fontSize:11, color:'#6B7280', lineHeight:1.5, marginBottom:10, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
        {a.description}
      </p>

      {/* Feedback quote */}
      {a.feedbackText && (
        <div style={{ background:'#F9FAFB', borderRadius:6, padding:'6px 9px', marginBottom:10, borderLeft:'2px solid #D1D5DB' }}>
          <p style={{ fontSize:10, color:'#6B7280', fontStyle:'italic', lineHeight:1.4 }}>"{a.feedbackText}"</p>
        </div>
      )}

      {/* Footer */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
          <div className="avatar avatar-sm">{a.ownerAvatar || a.owner?.charAt(0) || '?'}</div>
          <span style={{ fontSize:11, color:'#4B5563' }}>{a.owner?.split(' ')[0]}</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <div style={{ display:'flex', alignItems:'center', gap:4 }}>
            <Calendar size={11} color={overdue?'#EF4444':'#9CA3AF'}/>
            <span style={{ fontSize:11, color:overdue?'#EF4444':'#6B7280' }}>{a.dueDate}</span>
          </div>
          <button
            onClick={e => { e.stopPropagation(); onDelete(a.id) }}
            style={{ background:'none', border:'none', cursor:'pointer', color:'#EF4444', padding:'2px', borderRadius:4, opacity:0.6, transition:'opacity 0.1s' }}
            title="Delete action"
            onMouseEnter={e => e.currentTarget.style.opacity = '1'}
            onMouseLeave={e => e.currentTarget.style.opacity = '0.6'}
          >
            <Trash2 size={12}/>
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Actions() {
  const [items, setItems] = useState(actionsData)
  const [dragId, setDragId] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [dragOver, setDragOver] = useState(null)

  // Form state
  const titleRef = useRef()
  const descRef = useRef()
  const [formPriority, setFormPriority] = useState('medium')
  const [formOwner, setFormOwner] = useState('Amar')
  const [formDue, setFormDue] = useState('')
  const [formStatus, setFormStatus] = useState('open')
  const [formTags, setFormTags] = useState('')
  const [formError, setFormError] = useState('')

  const onDragStart = (e, id) => { setDragId(id); e.dataTransfer.effectAllowed='move' }
  const onDrop = (e, colId) => {
    e.preventDefault()
    setItems(prev => prev.map(a => a.id===dragId ? {...a, status:colId} : a))
    setDragId(null); setDragOver(null)
  }
  const onDelete = (id) => setItems(prev => prev.filter(a => a.id !== id))

  const handleCreate = () => {
    const title = titleRef.current?.value?.trim()
    if (!title) { setFormError('Action title is required.'); return }
    const newAction = {
      id: `ac-${Date.now()}`,
      title,
      description: descRef.current?.value?.trim() || '',
      priority: formPriority,
      status: formStatus,
      owner: formOwner,
      ownerAvatar: formOwner.split(' ').map(n=>n[0]).join(''),
      dueDate: formDue || '2026-12-31',
      feedbackText: '',
      tags: formTags.split(',').map(t=>t.trim()).filter(Boolean),
      createdAt: new Date().toISOString().split('T')[0],
    }
    setItems(prev => [newAction, ...prev])
    setShowModal(false)
    setFormError('')
    // Reset
    setFormPriority('medium'); setFormOwner('Amar'); setFormDue(''); setFormStatus('open'); setFormTags('')
  }

  const counts = COLS.reduce((acc,c) => ({...acc, [c.id]: items.filter(a=>a.status===c.id).length }), {})

  return (
    <div className="page-wrap" style={{ height:'calc(100vh - 60px)', overflow:'hidden', display:'flex', flexDirection:'column' }}>
      {/* Header */}
      <div className="page-header" style={{ flexShrink:0 }}>
        <div>
          <h1 className="page-title">Action Tracking</h1>
          <p className="page-sub">{items.length} total · {counts.open} open · {counts.in_progress} in progress · {counts.resolved} resolved</p>
        </div>
        <button className="btn btn-primary" style={{ gap:6 }} onClick={()=>{setFormError('');setShowModal(true)}}>
          <Plus size={15}/> New Action
        </button>
      </div>

      {/* Kanban */}
      <div style={{ display:'flex', gap:20, flex:1, overflow:'auto', alignItems:'flex-start', paddingBottom:24 }}>
        {COLS.map(col=>(
          <div key={col.id}
            style={{ width:296, flexShrink:0, display:'flex', flexDirection:'column' }}
            onDragOver={e=>{e.preventDefault();setDragOver(col.id)}}
            onDragLeave={()=>setDragOver(null)}
            onDrop={e=>onDrop(e,col.id)}
          >
            {/* Column header */}
            <div style={{
              display:'flex', alignItems:'center', justifyContent:'space-between',
              padding:'10px 14px', background:col.bg,
              border:`1px solid ${dragOver===col.id ? col.dot : col.border}`,
              borderRadius:10, marginBottom:12,
              transition:'border-color 0.15s',
              boxShadow: dragOver===col.id ? `0 0 0 2px ${col.dot}33` : 'none',
            }}>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <div style={{ width:8, height:8, borderRadius:'50%', background:col.dot }}/>
                <span style={{ fontSize:13, fontWeight:700, color:col.text }}>{col.label}</span>
              </div>
              <span style={{ fontSize:11, fontWeight:700, background:'white', color:col.text, padding:'2px 9px', borderRadius:99, border:`1px solid ${col.border}` }}>
                {counts[col.id]}
              </span>
            </div>

            {/* Cards */}
            <div style={{ display:'flex', flexDirection:'column', gap:10, minHeight:80 }}>
              {items.filter(a=>a.status===col.id).map(a=>(
                <ActionCard key={a.id} a={a} onDragStart={onDragStart} onDelete={onDelete}/>
              ))}
            </div>

            {/* Add button */}
            <button
              onClick={()=>{setFormError('');setFormStatus(col.id);setShowModal(true)}}
              style={{ marginTop:10, width:'100%', padding:'10px', border:'1px dashed #D1D5DB', borderRadius:9, background:'transparent', color:'#9CA3AF', fontSize:12, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:5, transition:'all 0.12s' }}
              onMouseEnter={e=>{e.currentTarget.style.borderColor='#93C5FD';e.currentTarget.style.color='#2563EB';e.currentTarget.style.background='#EFF6FF'}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor='#D1D5DB';e.currentTarget.style.color='#9CA3AF';e.currentTarget.style.background='transparent'}}
            >
              <Plus size={13}/> Add Action
            </button>
          </div>
        ))}
      </div>

      {/* Create modal */}
      {showModal && (
        <div className="modal-overlay" onClick={()=>setShowModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:22 }}>
              <h3 className="modal-title">Create New Action</h3>
              <button className="btn btn-ghost btn-icon btn-sm" onClick={()=>setShowModal(false)}><X size={16}/></button>
            </div>
            {formError && (
              <div style={{ color:'#EF4444', background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)', padding:'8px 12px', borderRadius:8, fontSize:13, marginBottom:16 }}>
                {formError}
              </div>
            )}
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              <div className="input-group">
                <label className="input-label">Action Title *</label>
                <input ref={titleRef} className="input" placeholder="Describe what needs to be done…"/>
              </div>
              <div className="input-group">
                <label className="input-label">Description</label>
                <textarea ref={descRef} className="input" rows={3} placeholder="Add more context and details…" style={{ resize:'vertical' }}/>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                <div className="input-group">
                  <label className="input-label">Priority</label>
                  <SelectDropdown value={formPriority} onChange={e=>setFormPriority(e.target.value)}>
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </SelectDropdown>
                </div>
                <div className="input-group">
                  <label className="input-label">Owner</label>
                  <SelectDropdown value={formOwner} onChange={e=>setFormOwner(e.target.value)}>
                    <option>Amar</option><option>Maria Garcia</option><option>Tom Wilson</option><option>Lisa Park</option>
                  </SelectDropdown>
                </div>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                <div className="input-group">
                  <label className="input-label">Due Date</label>
                  <input className="input" type="date" value={formDue} onChange={e=>setFormDue(e.target.value)}/>
                </div>
                <div className="input-group">
                  <label className="input-label">Status</label>
                  <SelectDropdown value={formStatus} onChange={e=>setFormStatus(e.target.value)}>
                    <option value="open">Open</option><option value="in_progress">In Progress</option><option value="resolved">Resolved</option>
                  </SelectDropdown>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Tags (comma-separated)</label>
                <input className="input" placeholder="e.g. support, api, ux" value={formTags} onChange={e=>setFormTags(e.target.value)}/>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={()=>setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreate}>Create Action</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
