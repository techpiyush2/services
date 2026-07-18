import { useState } from 'react'
import { Search, Download, X, ThumbsUp, ThumbsDown, Minus, CheckSquare, MessageSquare, ChevronRight, Filter } from 'lucide-react'
import SelectDropdown from '../components/common/SelectDropdown'
import { feedbackData } from '../lib/mockData'

const sentMap = {
  positive: { cls:'badge-success', label:'Positive', icon:ThumbsUp,    scoreMin:9 },
  neutral:  { cls:'badge-warning', label:'Neutral',  icon:Minus,        scoreMin:7 },
  negative: { cls:'badge-danger',  label:'Negative', icon:ThumbsDown,   scoreMin:0 },
}
const statusMap = {
  new:             { cls:'badge-primary', label:'New' },
  action_required: { cls:'badge-danger',  label:'Action Required' },
  reviewed:        { cls:'badge-neutral', label:'Reviewed' },
}

function scoreColor(type, score) {
  if (type==='NPS') {
    if (score>=9) return { bg:'#ECFDF5', color:'#047857' }
    if (score>=7) return { bg:'#FFFBEB', color:'#D97706' }
    return { bg:'#FEF2F2', color:'#DC2626' }
  }
  return { bg:'#EFF6FF', color:'#1D4ED8' }
}

export default function FeedbackInbox() {
  const [selected, setSelected]   = useState(null)
  const [sentiment, setSentiment] = useState('all')
  const [typeF, setTypeF]         = useState('all')
  const [search, setSearch]       = useState('')

  const items = feedbackData.filter(fb =>
    (sentiment === 'all' || fb.sentiment === sentiment) &&
    (typeF === 'all' || fb.type === typeF) &&
    (fb.respondent.toLowerCase().includes(search.toLowerCase()) ||
     fb.text.toLowerCase().includes(search.toLowerCase()) ||
     fb.company.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div style={{ display:'flex', height:'calc(100vh - 60px)', overflow:'hidden' }}>
      {/* List panel */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
        {/* Toolbar */}
        <div style={{ padding:'18px 28px 14px', borderBottom:'1px solid #E5E7EB', background:'white', flexShrink:0 }}>
          <div className="page-header" style={{ marginBottom:14 }}>
            <div>
              <h1 className="page-title">Feedback Inbox</h1>
              <p className="page-sub">{items.length} of {feedbackData.length} responses</p>
            </div>
            <div style={{ display:'flex', gap:8 }}>
              <button className="btn btn-outline btn-sm" style={{ gap:5 }}><Download size={13}/>Export CSV</button>
            </div>
          </div>
          <div style={{ display:'flex', gap:10, alignItems:'center', flexWrap:'wrap' }}>
            <div className="input-icon-wrap" style={{ flex:1, maxWidth:280 }}>
              <Search size={13}/>
              <input className="input" style={{ fontSize:13 }} placeholder="Search feedback…" value={search} onChange={e=>setSearch(e.target.value)}/>
            </div>
            <div style={{ display:'flex', gap:5 }}>
              {['all','positive','neutral','negative'].map(s=>(
                <button key={s} className={`chip${sentiment===s?' active':''}`} onClick={()=>setSentiment(s)}>
                  {s[0].toUpperCase()+s.slice(1)}
                </button>
              ))}
            </div>
            <SelectDropdown style={{ fontSize: 13, padding: '6px 12px', width: '130px' }} value={typeF} onChange={e=>setTypeF(e.target.value)}>
              <option value="all">All Types</option>
              <option>NPS</option><option>CSAT</option><option>CES</option>
            </SelectDropdown>
          </div>
        </div>

        {/* Table */}
        <div style={{ flex:1, overflowY:'auto', padding:'16px 28px' }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th><input type="checkbox"/></th>
                  <th>Respondent</th>
                  <th>Survey</th>
                  <th>Score</th>
                  <th>Sentiment</th>
                  <th>Feedback Preview</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map(fb=>{
                  const sm = sentMap[fb.sentiment]
                  const st = statusMap[fb.status]
                  const sc = scoreColor(fb.type, fb.score)
                  return (
                    <tr key={fb.id} onClick={()=>setSelected(fb)} style={{ background: selected?.id===fb.id ? '#F0F9FF' : undefined }}>
                      <td onClick={e=>e.stopPropagation()}><input type="checkbox"/></td>
                      <td>
                        <div style={{ display:'flex', alignItems:'center', gap:9 }}>
                          <div className="avatar avatar-sm">
                            {fb.respondent.split(' ').map(n=>n[0]).join('')}
                          </div>
                          <div>
                            <div style={{ fontWeight:600, fontSize:13, color:'#111827' }}>{fb.respondent}</div>
                            <div style={{ fontSize:11, color:'#9CA3AF' }}>{fb.company}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ maxWidth:140 }}>
                        <div style={{ fontSize:12, color:'#4B5563', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{fb.survey}</div>
                      </td>
                      <td>
                        <span style={{ fontSize:12, fontWeight:700, padding:'3px 9px', borderRadius:99, background:sc.bg, color:sc.color, whiteSpace:'nowrap' }}>
                          {fb.type} {fb.score}
                        </span>
                      </td>
                      <td><span className={`badge badge-sm ${sm.cls}`}>{sm.label}</span></td>
                      <td style={{ maxWidth:220 }}>
                        <div style={{ fontSize:12, color:'#4B5563', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{fb.text}</div>
                      </td>
                      <td><span className={`badge badge-sm ${st.cls}`}>{st.label}</span></td>
                      <td style={{ fontSize:12, color:'#6B7280', whiteSpace:'nowrap' }}>{new Date(fb.date).toLocaleDateString()}</td>
                      <td><ChevronRight size={15} color="#9CA3AF"/></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Detail slide-over */}
      {selected && (
        <div style={{ width:400, borderLeft:'1px solid #E5E7EB', background:'white', overflowY:'auto', flexShrink:0, animation:'slideInRight 0.2s ease' }}>
          {/* Header */}
          <div style={{ padding:'18px 20px', borderBottom:'1px solid #E5E7EB', display:'flex', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, background:'white', zIndex:10 }}>
            <div style={{ fontWeight:700, fontSize:15, color:'#111827' }}>Feedback Detail</div>
            <button className="btn btn-ghost btn-icon btn-sm" onClick={()=>setSelected(null)}><X size={16}/></button>
          </div>

          <div style={{ padding:'20px' }}>
            {/* Respondent */}
            <div style={{ display:'flex', alignItems:'center', gap:12, padding:'14px 16px', background:'#F9FAFB', borderRadius:12, marginBottom:18 }}>
              <div className="avatar avatar-lg">{selected.respondent.split(' ').map(n=>n[0]).join('')}</div>
              <div>
                <div style={{ fontWeight:700, fontSize:15, color:'#111827' }}>{selected.respondent}</div>
                <div style={{ fontSize:12, color:'#6B7280' }}>{selected.email}</div>
                <div style={{ fontSize:12, color:'#9CA3AF' }}>{selected.company}</div>
              </div>
            </div>

            {/* Scores grid */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8, marginBottom:18 }}>
              {[['Type',selected.type],['Score',selected.score],['Source',selected.source]].map(([l,v])=>(
                <div key={l} style={{ background:'#F9FAFB', padding:'10px 12px', borderRadius:10, textAlign:'center' }}>
                  <div style={{ fontSize:10, color:'#9CA3AF', marginBottom:3 }}>{l}</div>
                  <div style={{ fontSize:18, fontWeight:800, color:'#111827' }}>{v}</div>
                </div>
              ))}
            </div>

            {/* AI Summary */}
            <div style={{ background:'linear-gradient(135deg,#F5F3FF,#EFF6FF)', border:'1px solid #DDD6FE', borderRadius:10, padding:'12px 14px', marginBottom:16 }}>
              <div style={{ fontSize:12, fontWeight:600, color:'#6D28D9', marginBottom:5 }}>✨ AI Summary</div>
              <p style={{ fontSize:13, color:'#5B21B6', lineHeight:1.55 }}>{selected.aiSummary}</p>
            </div>

            {/* Feedback text */}
            <div style={{ marginBottom:16 }}>
              <div className="section-label">Customer Feedback</div>
              <p style={{ fontSize:13, color:'#374151', lineHeight:1.65, background:'#F9FAFB', padding:'12px 14px', borderRadius:10, borderLeft:'3px solid #3B82F6' }}>"{selected.text}"</p>
            </div>

            {/* Tags */}
            <div style={{ marginBottom:20 }}>
              <div className="section-label">Tags</div>
              <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                {selected.tags.map(t=>(
                  <span key={t} className="chip active" style={{ fontSize:11 }}>#{t}</span>
                ))}
              </div>
            </div>

            {/* Status + meta */}
            <div style={{ background:'#F9FAFB', borderRadius:10, padding:'12px 14px', marginBottom:20 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                <span style={{ fontSize:12, color:'#6B7280' }}>Status</span>
                <span className={`badge badge-sm ${statusMap[selected.status].cls}`}>{statusMap[selected.status].label}</span>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                <span style={{ fontSize:12, color:'#6B7280' }}>Survey</span>
                <span style={{ fontSize:12, color:'#374151', fontWeight:500, maxWidth:200, textAlign:'right' }}>{selected.survey}</span>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between' }}>
                <span style={{ fontSize:12, color:'#6B7280' }}>Submitted</span>
                <span style={{ fontSize:12, color:'#374151', fontWeight:500 }}>{new Date(selected.date).toLocaleString()}</span>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              <button className="btn btn-primary" style={{ width:'100%', justifyContent:'center', gap:7 }}>
                <CheckSquare size={15}/> Create Action Item
              </button>
              <button className="btn btn-outline" style={{ width:'100%', justifyContent:'center', gap:7 }}>
                <MessageSquare size={15}/> Add Internal Comment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
