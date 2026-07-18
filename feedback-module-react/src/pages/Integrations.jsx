import { useState } from 'react'
import { Search, CheckCircle, Plus, ExternalLink, RefreshCw } from 'lucide-react'
import { integrations } from '../lib/mockData'

const categories = ['All', 'CRM', 'Notifications', 'Project Mgmt', 'Analytics', 'Messaging', 'Support', 'HRMS', 'Email']

export default function Integrations() {
  const [search, setSearch]     = useState('')
  const [cat, setCat]           = useState('All')
  const [connected, setConnected] = useState(
    integrations.reduce((a,i)=>({...a,[i.id]:i.connected}),{})
  )
  const [connecting, setConnecting] = useState(null)

  const filtered = integrations.filter(i =>
    (cat==='All' || i.category===cat) &&
    i.name.toLowerCase().includes(search.toLowerCase())
  )

  const toggle = async (id) => {
    setConnecting(id)
    await new Promise(r=>setTimeout(r,900))
    setConnected(prev=>({...prev,[id]:!prev[id]}))
    setConnecting(null)
  }

  const connectedCount = Object.values(connected).filter(Boolean).length

  return (
    <div className="page-wrap">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Integrations</h1>
          <p className="page-sub">{connectedCount} of {integrations.length} connected</p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid-4" style={{ marginBottom:28 }}>
        {[
          { label:'Connected',    value:connectedCount,               bg:'#ECFDF5', color:'#059669' },
          { label:'Available',    value:integrations.length - connectedCount, bg:'#F9FAFB', color:'#6B7280' },
          { label:'CRM Tools',    value:integrations.filter(i=>i.category==='CRM').length,          bg:'#EFF6FF', color:'#2563EB' },
          { label:'Analytics',    value:integrations.filter(i=>i.category==='Analytics').length,    bg:'#F5F3FF', color:'#7C3AED' },
        ].map(s=>(
          <div key={s.label} className="card-metric" style={{ display:'flex', alignItems:'center', gap:14 }}>
            <div style={{ width:44, height:44, borderRadius:12, background:s.bg, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <span style={{ fontSize:22, fontWeight:800, color:s.color }}>{s.value}</span>
            </div>
            <div>
              <div style={{ fontSize:11, color:'#9CA3AF', fontWeight:500 }}>{s.label}</div>
              <div style={{ fontSize:16, fontWeight:700, color:'#111827' }}>Integrations</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:12, alignItems:'center', marginBottom:22, flexWrap:'wrap' }}>
        <div className="input-icon-wrap" style={{ flex:1, maxWidth:280 }}>
          <Search size={13}/>
          <input className="input" style={{ fontSize:13 }} placeholder="Search integrations…" value={search} onChange={e=>setSearch(e.target.value)}/>
        </div>
        <div style={{ display:'flex', gap:5, flexWrap:'wrap' }}>
          {categories.map(c=>(
            <button key={c} className={`chip${cat===c?' active':''}`} onClick={()=>setCat(c)} style={{ fontSize:11 }}>{c}</button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid-3">
        {filtered.map(intg=>{
          const isConnected = connected[intg.id]
          const isLoading   = connecting===intg.id
          return (
            <div key={intg.id} className="card card-hover" style={{ padding:'20px 22px' }}>
              {/* Top */}
              <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:10, marginBottom:14 }}>
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <div style={{ width:48, height:48, borderRadius:12, background:`${intg.color}15`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:26, border:`1px solid ${intg.color}25`, flexShrink:0 }}>
                    {intg.emoji}
                  </div>
                  <div>
                    <div style={{ fontWeight:700, fontSize:15, color:'#111827' }}>{intg.name}</div>
                    <span style={{ fontSize:11, fontWeight:500, padding:'2px 7px', borderRadius:99, background:'#F3F4F6', color:'#4B5563' }}>{intg.category}</span>
                  </div>
                </div>
                {isConnected && (
                  <CheckCircle size={18} color="#10B981" style={{ flexShrink:0, marginTop:4 }}/>
                )}
              </div>

              <p style={{ fontSize:13, color:'#4B5563', lineHeight:1.55, marginBottom:16 }}>{intg.description}</p>

              {/* Status bar */}
              {isConnected && (
                <div style={{ display:'flex', alignItems:'center', gap:6, padding:'8px 12px', background:'#ECFDF5', borderRadius:8, marginBottom:14, border:'1px solid #A7F3D0' }}>
                  <div style={{ width:7, height:7, borderRadius:'50%', background:'#10B981', animation:'pulse-ring 2s infinite' }}/>
                  <span style={{ fontSize:12, color:'#047857', fontWeight:500 }}>Connected & syncing</span>
                </div>
              )}

              {/* Action */}
              <div style={{ display:'flex', gap:8 }}>
                <button
                  className={`btn btn-sm ${isConnected ? 'btn-outline' : 'btn-primary'}`}
                  style={{ flex:1, justifyContent:'center', gap:5 }}
                  onClick={()=>toggle(intg.id)}
                  disabled={isLoading}
                >
                  {isLoading
                    ? <><RefreshCw size={12} className="spin"/>Connecting…</>
                    : isConnected
                      ? 'Disconnect'
                      : <><Plus size={12}/>Connect</>
                  }
                </button>
                {isConnected && (
                  <button className="btn btn-ghost btn-sm btn-icon" title="Settings">
                    <ExternalLink size={13}/>
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
