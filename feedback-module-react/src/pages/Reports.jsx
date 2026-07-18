import { useState } from 'react'
import { Plus, Download, Play, Clock, FileText, FileSpreadsheet, File, MoreVertical, RefreshCw, Calendar } from 'lucide-react'
import SelectDropdown from '../components/common/SelectDropdown'
import { savedReports } from '../lib/mockData'
import { api } from '../lib/api'

const formatIcon = { PDF: FileText, Excel: FileSpreadsheet, CSV: File }
const formatColor = { PDF: '#DC2626', Excel: '#16A34A', CSV: '#2563EB' }
const typeColor = {
  NPS:    { bg:'#EFF6FF', color:'#1D4ED8' },
  CSAT:   { bg:'#FFFBEB', color:'#92400E' },
  Custom: { bg:'#F5F3FF', color:'#5B21B6' },
}

const reportTemplates = [
  { name:'NPS Executive Summary',    desc:'Monthly NPS score, trend and segment breakdown for leadership', type:'NPS',    icon:'📊' },
  { name:'CSAT Detailed Analysis',   desc:'Star rating distribution, CSAT by channel and team',            type:'CSAT',   icon:'⭐' },
  { name:'Detractor Outreach List',  desc:'All NPS 0–6 scores with contact info for follow-up',            type:'NPS',    icon:'📋' },
  { name:'Feedback Theme Report',    desc:'AI-generated theme clusters from open-text responses',           type:'Custom', icon:'✨' },
  { name:'Response Rate Dashboard',  desc:'Survey open, click and completion rates by channel',             type:'Custom', icon:'📈' },
  { name:'Integration Health Report',desc:'Data sync status and events across all connected platforms',    type:'Custom', icon:'🔌' },
]

const superSavedReports = [
  { id: 1, name: 'Platform Revenue & Subscription Audit', type: 'Custom', schedule: 'Monthly', format: 'PDF', lastRun: '24 Jun 2026' },
  { id: 2, name: 'Global Customer Active Surveys Audit', type: 'Custom', schedule: 'Weekly', format: 'Excel', lastRun: '23 Jun 2026' },
  { id: 3, name: 'Detractor and Alert History Log', type: 'Custom', schedule: 'Daily', format: 'CSV', lastRun: '24 Jun 2026' },
  { id: 4, name: 'Tenant Growth & Retention Metrics', type: 'Custom', schedule: 'One-time', format: 'PDF', lastRun: '20 Jun 2026' },
]

const superReportTemplates = [
  { name: 'MRR & ARPU Financial Summary', desc: 'Detailed platform revenue growth, subscription plans share and billing audits', type: 'Custom', icon: '💵' },
  { name: 'Customer Usage Comparison', desc: 'Grid analytics of total users, surveys, and responses counts across all active customer domains', type: 'Custom', icon: '📊' },
  { name: 'Detractor Spike Alerts Audit', desc: 'Analysis of detonated Detractor alert rules, alert history times, and resolution logs', type: 'Custom', icon: '🚨' },
  { name: 'Platform Growth & Onboarding Rates', desc: 'Conversion metrics of new tenant signups, onboarding completions, and plan upgrades', type: 'Custom', icon: '📈' },
]

export default function Reports() {
  const [showModal, setModal] = useState(false)
  const [running, setRunning] = useState(null)

  const runReport = async (id) => {
    setRunning(id); await new Promise(r=>setTimeout(r,1500)); setRunning(null)
  }

  const user = api.auth.getCurrentUser()
  const isSuper = user?.role === 'SUPER_ADMIN'

  const activeSavedReports = isSuper ? superSavedReports : savedReports
  const activeTemplates = isSuper ? superReportTemplates : reportTemplates

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <h1 className="page-title">{isSuper ? 'System Reports' : 'Reports'}</h1>
          <p className="page-sub">{isSuper ? 'Generate and schedule platform-wide financial and usage audit logs' : 'Export and schedule automated feedback reports'}</p>
        </div>
        <button className="btn btn-primary" style={{ gap:6 }} onClick={()=>setModal(true)}>
          <Plus size={15}/> New Report
        </button>
      </div>

      {/* Saved reports */}
      <div style={{ marginBottom:32 }}>
        <h2 style={{ fontSize:16, fontWeight:700, color:'#111827', marginBottom:14 }}>Saved Reports</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Report Name</th>
                <th>Type</th>
                <th>Schedule</th>
                <th>Format</th>
                <th>Last Run</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {activeSavedReports.map(r=>{
                const FmtIcon = formatIcon[r.format] || File
                const tc = typeColor[r.type] || typeColor.Custom
                return (
                  <tr key={r.id}>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                        <div style={{ width:34, height:34, borderRadius:8, background:tc.bg, display:'flex', alignItems:'center', justifyContent:'center', border:`1px solid ${tc.color}25` }}>
                          <FileText size={16} color={tc.color}/>
                        </div>
                        <span style={{ fontWeight:600, fontSize:13, color:'#111827' }}>{r.name}</span>
                      </div>
                    </td>
                    <td><span style={{ fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:99, background:tc.bg, color:tc.color }}>{r.type}</span></td>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                        <Clock size={12} color="#9CA3AF"/>
                        <span style={{ fontSize:13, color:'#4B5563' }}>{r.schedule}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                        <FmtIcon size={13} color={formatColor[r.format]}/>
                        <span style={{ fontSize:13, color:'#4B5563', fontWeight:500 }}>{r.format}</span>
                      </div>
                    </td>
                    <td style={{ fontSize:13, color:'#6B7280' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                        <Calendar size={12} color="#9CA3AF"/>
                        {r.lastRun}
                      </div>
                    </td>
                    <td>
                      <div style={{ display:'flex', gap:6 }}>
                        <button className="btn btn-primary btn-sm" style={{ gap:4 }} onClick={()=>runReport(r.id)} disabled={running===r.id}>
                          {running===r.id
                            ? <><RefreshCw size={11} className="spin"/>Running…</>
                            : <><Play size={11}/>Run</>
                          }
                        </button>
                        <button className="btn btn-outline btn-sm" style={{ gap:4 }}><Download size={11}/>Export</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Templates */}
      <div>
        <h2 style={{ fontSize:16, fontWeight:700, color:'#111827', marginBottom:14 }}>Report Templates</h2>
        <div className="grid-3">
          {activeTemplates.map(t=>{
            const tc = typeColor[t.type] || typeColor.Custom
            return (
              <div key={t.name} className="card card-hover" style={{ padding:'20px 22px', cursor:'pointer' }}>
                <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:12 }}>
                  <div style={{ width:44, height:44, borderRadius:12, background:tc.bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>
                    {t.icon}
                  </div>
                  <div>
                    <div style={{ fontWeight:600, fontSize:14, color:'#111827', lineHeight:1.3 }}>{t.name}</div>
                    <span style={{ fontSize:11, fontWeight:700, padding:'1px 7px', borderRadius:99, background:tc.bg, color:tc.color }}>{t.type}</span>
                  </div>
                </div>
                <p style={{ fontSize:12, color:'#6B7280', lineHeight:1.55, marginBottom:16 }}>{t.desc}</p>
                <button className="btn btn-outline btn-sm" style={{ width:'100%', justifyContent:'center', gap:5 }} onClick={()=>setModal(true)}>
                  <Plus size={12}/> Use Template
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* New Report Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={()=>setModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:22 }}>
              <h3 className="modal-title">Create New Report</h3>
              <button className="btn btn-ghost btn-icon btn-sm" onClick={()=>setModal(false)}>✕</button>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              <div className="input-group">
                <label className="input-label">Report Name *</label>
                <input className="input" placeholder="e.g. Monthly NPS Summary Q3"/>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                <div className="input-group">
                  <label className="input-label">Report Type</label>
                  <SelectDropdown><option>NPS</option><option>CSAT</option><option>CES</option><option>Custom</option></SelectDropdown>
                </div>
                <div className="input-group">
                  <label className="input-label">Date Range</label>
                  <SelectDropdown><option>Last 30 days</option><option>Last 90 days</option><option>Custom range</option></SelectDropdown>
                </div>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                <div className="input-group">
                  <label className="input-label">Export Format</label>
                  <SelectDropdown><option>PDF</option><option>Excel</option><option>CSV</option></SelectDropdown>
                </div>
                <div className="input-group">
                  <label className="input-label">Schedule</label>
                  <SelectDropdown><option>One-time</option><option>Daily</option><option>Weekly</option><option>Monthly</option></SelectDropdown>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Recipients (comma-separated emails)</label>
                <input className="input" placeholder="e.g. ceo@company.com, team@company.com"/>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={()=>setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={()=>setModal(false)}>Create & Run</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
