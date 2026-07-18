import { useState, useRef, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, Bell, AlertCircle, Clock, CheckCircle, Pause, Play, Trash2, ChevronRight, X } from 'lucide-react'
import SelectDropdown from '../components/common/SelectDropdown'
import { alertRules, alertHistory } from '../lib/mockData'

const severityMap = {
  critical: { cls:'badge-danger',  color:'#DC2626', bg:'#FEF2F2' },
  high:     { cls:'badge-warning', color:'#D97706', bg:'#FFFBEB' },
  medium:   { cls:'badge-info',    color:'#0284C7', bg:'#F0F9FF' },
  low:      { cls:'badge-neutral', color:'#6B7280', bg:'#F9FAFB' },
}

function RuleCard({ rule, onToggle, onDelete }) {
  return (
    <div className="card" style={{ padding:'18px 20px' }}>
      <div style={{ display:'flex', alignItems:'flex-start', gap:14 }}>
        <div style={{
          width:40, height:40, borderRadius:10, flexShrink:0,
          background: rule.status==='active' ? 'linear-gradient(135deg,#EFF6FF,#F5F3FF)' : '#F9FAFB',
          display:'flex', alignItems:'center', justifyContent:'center',
          border:`1px solid ${rule.status==='active'?'#BFDBFE':'#E5E7EB'}`,
        }}>
          <Bell size={18} color={rule.status==='active'?'#2563EB':'#9CA3AF'}/>
        </div>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:8, marginBottom:4 }}>
            <span style={{ fontWeight:600, fontSize:15, color:'#111827' }}>{rule.name}</span>
            <div style={{ display:'flex', gap:6, alignItems:'center', flexShrink:0 }}>
              <span className={`badge badge-sm ${rule.status==='active'?'badge-success':'badge-neutral'}`}>{rule.status}</span>
            </div>
          </div>
          <p style={{ fontSize:13, color:'#6B7280', marginBottom:10 }}>
            Trigger when: <strong style={{ color:'#374151' }}>{rule.condition}</strong> <span style={{ background:'#F3F4F6', padding:'1px 7px', borderRadius:5, fontFamily:'monospace', fontSize:12, color:'#374151' }}>{rule.threshold}</span>
          </p>
          <div style={{ display:'flex', gap:16, alignItems:'center' }}>
            <div style={{ display:'flex', gap:5, alignItems:'center' }}>
              <span style={{ fontSize:11, color:'#9CA3AF' }}>Notify via:</span>
              {rule.channels.map(c=>(
                <span key={c} style={{ fontSize:10, fontWeight:600, padding:'2px 7px', borderRadius:5, background:'#F3F4F6', color:'#4B5563' }}>{c}</span>
              ))}
            </div>
            <span style={{ fontSize:11, color:'#9CA3AF' }}>Triggered {rule.triggeredCount}× · Last: {rule.lastTriggered}</span>
          </div>
        </div>
        <div style={{ display:'flex', gap:6, flexShrink:0 }}>
          <button className={`btn btn-sm ${rule.status==='active'?'btn-outline':'btn-primary'}`} style={{ gap:4 }} onClick={()=>onToggle(rule.id)}>
            {rule.status==='active' ? <><Pause size={12}/>Pause</> : <><Play size={12}/>Enable</>}
          </button>
          <button className="btn btn-ghost btn-icon btn-sm" style={{ color:'#EF4444' }} onClick={()=>onDelete(rule.id)}><Trash2 size={13}/></button>
        </div>
      </div>
    </div>
  )
}

export default function Alerts() {
  const [searchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const [rules, setRules]     = useState(alertRules)
  const [showModal, setModal] = useState(false)
  const [activeTab, setTab]   = useState(tabParam === 'history' ? 'history' : 'rules')
  const nameRef = useRef()
  const threshRef = useRef()
  const [selectedChannels, setSelectedChannels] = useState(['Email'])
  const [metric, setMetric] = useState('NPS Score')
  const [condition, setCondition] = useState('Drops below')

  useEffect(() => {
    const tab = searchParams.get('tab')
    if (tab === 'history' || tab === 'rules') {
      setTab(tab)
    }
  }, [searchParams])

  const toggle = id => setRules(prev => prev.map(r => r.id===id ? {...r, status: r.status==='active'?'paused':'active'} : r))
  const deleteRule = id => setRules(prev => prev.filter(r => r.id !== id))

  const handleCreateAlert = () => {
    const name = nameRef.current?.value?.trim()
    if (!name) return
    const newRule = {
      id: `al-${Date.now()}`,
      name,
      condition,
      threshold: threshRef.current?.value || '0',
      channels: selectedChannels,
      status: 'active',
      triggeredCount: 0,
      lastTriggered: 'Never'
    }
    setRules(prev => [newRule, ...prev])
    setModal(false)
    setSelectedChannels(['Email'])
  }

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <h1 className="page-title">Alerts</h1>
          <p className="page-sub">{rules.filter(r=>r.status==='active').length} active rules · {alertHistory.length} recent triggers</p>
        </div>
        <button className="btn btn-primary" style={{ gap:6 }} onClick={()=>setModal(true)}>
          <Plus size={15}/> New Alert Rule
        </button>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {['rules','history'].map(t=>(
          <button key={t} className={`tab${activeTab===t?' active':''}`} onClick={()=>setTab(t)}>
            {t==='rules' ? `Alert Rules (${rules.length})` : `Alert History (${alertHistory.length})`}
          </button>
        ))}
      </div>

      {activeTab==='rules' && (
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {rules.map(r=><RuleCard key={r.id} rule={r} onToggle={toggle} onDelete={deleteRule}/>)}
        </div>
      )}

      {activeTab==='history' && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Severity</th>
                <th>Alert Rule</th>
                <th>Message</th>
                <th>Time</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {alertHistory.map(a=>{
                const s = severityMap[a.severity]
                return (
                  <tr key={a.id}>
                    <td><span className={`badge badge-sm ${s.cls}`}>{a.severity}</span></td>
                    <td style={{ fontWeight:500, fontSize:13 }}>{a.rule}</td>
                    <td style={{ fontSize:13, color:'#4B5563' }}>{a.message}</td>
                    <td style={{ fontSize:12, color:'#9CA3AF', whiteSpace:'nowrap' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:5 }}><Clock size={11}/>{a.time}</div>
                    </td>
                    <td>
                      <button className="btn btn-outline btn-xs" style={{ gap:3 }}><ChevronRight size={11}/>View</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid-4" style={{ marginTop:28 }}>
        {[
          { label:'Total Triggers',   value:alertHistory.length, icon:Bell,        bg:'#EFF6FF', color:'#2563EB' },
          { label:'Critical Alerts',  value:alertHistory.filter(a=>a.severity==='critical').length, icon:AlertCircle, bg:'#FEF2F2', color:'#DC2626' },
          { label:'Active Rules',     value:rules.filter(r=>r.status==='active').length,  icon:CheckCircle, bg:'#ECFDF5', color:'#059669' },
          { label:'Paused Rules',     value:rules.filter(r=>r.status==='paused').length,  icon:Pause,       bg:'#FFFBEB', color:'#D97706' },
        ].map(k=>(
          <div key={k.label} className="card-metric">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
              <div>
                <div className="stat-label">{k.label}</div>
                <div className="metric-value">{k.value}</div>
              </div>
              <div className="stat-icon" style={{ background:k.bg }}><k.icon size={20} color={k.color}/></div>
            </div>
          </div>
        ))}
      </div>

      {/* New Alert Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={()=>setModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:22 }}>
              <h3 className="modal-title">Create Alert Rule</h3>
              <button className="btn btn-ghost btn-icon btn-sm" onClick={()=>setModal(false)}>✕</button>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              <div className="input-group">
                <label className="input-label">Alert Name *</label>
                <input ref={nameRef} className="input" placeholder="e.g. Critical Detractor Alert"/>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                <div className="input-group">
                  <label className="input-label">Metric</label>
                  <SelectDropdown value={metric} onChange={e=>setMetric(e.target.value)}><option>NPS Score</option><option>CSAT Score</option><option>Negative Sentiment</option><option>Response Rate</option></SelectDropdown>
                </div>
                <div className="input-group">
                  <label className="input-label">Condition</label>
                  <SelectDropdown value={condition} onChange={e=>setCondition(e.target.value)}><option>Drops below</option><option>Exceeds</option><option>Equals</option></SelectDropdown>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Threshold Value</label>
                <input ref={threshRef} className="input" type="number" placeholder="e.g. 30"/>
              </div>
              <div>
                <label className="input-label" style={{ marginBottom:8, display:'block' }}>Notification Channels</label>
                <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                  {['Slack','Email','MS Teams','SMS','Webhook'].map(c=>(
                    <label key={c} style={{ display:'flex', alignItems:'center', gap:6, padding:'6px 12px', border:'1px solid #E5E7EB', borderRadius:8, cursor:'pointer', fontSize:13, color:'#374151' }}>
                      <input type="checkbox" checked={selectedChannels.includes(c)}
                        onChange={e => setSelectedChannels(prev => e.target.checked ? [...prev,c] : prev.filter(x=>x!==c))}
                      /> {c}
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={()=>setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreateAlert}>Create Alert</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
