import { useState } from 'react'
import { User, Bell, Shield, Globe, CreditCard, Users, Key, Palette, Plus, Trash2, CheckCircle } from 'lucide-react'
import { teamMembers } from '../lib/mockData'
import { api } from '../lib/api'
import UpgradeCheckoutModal from '../components/UpgradeCheckoutModal'
import SelectDropdown from '../components/common/SelectDropdown'

const tabs = [
  { id:'profile',   label:'Profile',         icon:User },
  { id:'team',      label:'Team Members',     icon:Users },
  { id:'notifications', label:'Notifications',icon:Bell },
  { id:'security',  label:'Security',         icon:Shield },
  { id:'branding',  label:'Branding',         icon:Palette },
  { id:'billing',   label:'Billing & Plan',   icon:CreditCard },
]

const roleBadge = { Admin:'badge-danger', Manager:'badge-warning', Analyst:'badge-primary', Viewer:'badge-neutral' }
const statusBadge = { active:'badge-success', invited:'badge-info' }

export default function Settings() {
  const [activeTab, setTab] = useState('profile')
  const [saved, setSaved]   = useState(false)
  const [showUpgrade, setShowUpgrade] = useState(false)
  const currentUser = api.auth.getCurrentUser()
  const currentPlan = currentUser?.plan || 'Business Pro'
  const isSuper = currentUser?.role === 'SUPER_ADMIN'

  const activeTabs = tabs.filter(t => !isSuper || (t.id !== 'branding' && t.id !== 'billing'))

  const save = async () => {
    setSaved(true); await new Promise(r=>setTimeout(r,2000)); setSaved(false)
  }

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div><h1 className="page-title">Settings</h1><p className="page-sub">Manage your workspace and preferences</p></div>
      </div>

      <div style={{ display:'flex', gap:28 }}>
        {/* Side nav */}
        <div style={{ width:200, flexShrink:0 }}>
          <div style={{ background:'white', border:'1px solid #E5E7EB', borderRadius:12, overflow:'hidden', boxShadow:'var(--shadow-sm)' }}>
            {activeTabs.map(t=>(
              <button key={t.id} onClick={()=>setTab(t.id)} style={{
                width:'100%', display:'flex', alignItems:'center', gap:10,
                padding:'11px 16px', border:'none', background: activeTab===t.id ? '#EFF6FF' : 'transparent',
                color: activeTab===t.id ? '#1D4ED8' : '#374151',
                fontWeight: activeTab===t.id ? 600 : 400, fontSize:13,
                cursor:'pointer', transition:'all 0.12s', borderLeft: activeTab===t.id ? '3px solid #2563EB' : '3px solid transparent',
                textAlign:'left',
              }}>
                <t.icon size={15} color={activeTab===t.id?'#2563EB':'#6B7280'}/>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div style={{ flex:1, minWidth:0 }}>
          {/* Profile Tab */}
          {activeTab==='profile' && (
            <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
              <div className="card">
                <div className="card-header" style={{ marginBottom:20 }}>
                  <div><div className="card-title">Profile Information</div><div className="card-sub">Update your personal details</div></div>
                </div>
                {/* Avatar */}
                <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:24, padding:'16px 20px', background:'#F9FAFB', borderRadius:12 }}>
                  <div className="avatar avatar-lg" style={{ width:64, height:64, fontSize:22 }}>A</div>
                  <div>
                    <div style={{ fontWeight:600, fontSize:15, color:'#111827', marginBottom:4 }}>Amar</div>
                    <div style={{ fontSize:13, color:'#6B7280', marginBottom:10 }}>amar@techeonit.ai</div>
                    <button className="btn btn-outline btn-sm">Change Photo</button>
                  </div>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
                  <div className="input-group"><label className="input-label">First Name</label><input className="input" defaultValue="Amar"/></div>
                  <div className="input-group"><label className="input-label">Last Name</label><input className="input" defaultValue=""/></div>
                  <div className="input-group"><label className="input-label">Email Address</label><input className="input" type="email" defaultValue="amar@techeonit.ai"/></div>
                  <div className="input-group"><label className="input-label">Phone</label><input className="input" placeholder="+1 (555) 000-0000"/></div>
                </div>
                <div className="input-group" style={{ marginBottom:16 }}>
                  <label className="input-label">Role / Title</label>
                  <input className="input" defaultValue="Head of Customer Experience"/>
                </div>
                <div className="input-group" style={{ marginBottom:20 }}>
                  <label className="input-label">Timezone</label>
                  <SelectDropdown>
                    <option>UTC+05:30 (India Standard Time)</option>
                    <option>UTC+00:00 (GMT)</option>
                    <option>UTC-05:00 (EST)</option>
                    <option>UTC-08:00 (PST)</option>
                  </SelectDropdown>
                </div>
                <div style={{ display:'flex', gap:10 }}>
                  <button className={`btn btn-primary`} onClick={save} style={{ gap:5 }} disabled={saved}>
                    {saved ? <><CheckCircle size={14}/>Saved!</> : 'Save Changes'}
                  </button>
                  <button className="btn btn-outline">Cancel</button>
                </div>
              </div>

              {/* Workspace */}
              <div className="card">
                <div className="card-header" style={{ marginBottom:16 }}>
                  <div><div className="card-title">Workspace Settings</div><div className="card-sub">Configure your organization</div></div>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
                  <div className="input-group"><label className="input-label">Organization Name</label><input className="input" defaultValue="Acme Corp"/></div>
                  <div className="input-group"><label className="input-label">Industry</label><SelectDropdown><option>Technology</option><option>Finance</option><option>Healthcare</option><option>Retail</option><option>Other</option></SelectDropdown></div>
                </div>
                <div className="input-group" style={{ marginBottom:16 }}>
                  <label className="input-label">Workspace URL</label>
                  <div style={{ display:'flex', alignItems:'center' }}>
                    <span style={{ padding:'9px 12px', background:'#F3F4F6', border:'1px solid #D1D5DB', borderRight:'none', borderRadius:'8px 0 0 8px', fontSize:13, color:'#6B7280' }}>cxintel.io/</span>
                    <input className="input" defaultValue="acmecorp" style={{ borderRadius:'0 8px 8px 0' }}/>
                  </div>
                </div>
                <button className="btn btn-primary" onClick={save} disabled={saved}>Save Workspace</button>
              </div>
            </div>
          )}

          {/* Team Tab */}
          {activeTab==='team' && (
            <div className="card" style={{ padding:0, overflow:'hidden' }}>
              <div className="card-header" style={{ padding:'20px 24px', borderBottom:'1px solid #F3F4F6' }}>
                <div><div className="card-title">Team Members</div><div className="card-sub">{teamMembers.length} members in your workspace</div></div>
                <button className="btn btn-primary btn-sm" style={{ gap:5 }}><Plus size={13}/>Invite Member</button>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Last Active</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {teamMembers.map(m=>(
                    <tr key={m.id}>
                      <td>
                        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                          <div className="avatar">{m.avatar}</div>
                          <div>
                            <div style={{ fontWeight:600, fontSize:13 }}>{m.name}</div>
                            <div style={{ fontSize:11, color:'#9CA3AF' }}>{m.email}</div>
                          </div>
                        </div>
                      </td>
                      <td><span className={`badge badge-sm ${roleBadge[m.role]}`}>{m.role}</span></td>
                      <td><span className={`badge badge-sm ${statusBadge[m.status]}`}>{m.status}</span></td>
                      <td style={{ fontSize:13, color:'#6B7280' }}>{m.lastActive}</td>
                      <td>
                        <div style={{ display:'flex', gap:6 }}>
                          <button className="btn btn-outline btn-xs">Edit Role</button>
                          <button className="btn btn-ghost btn-xs btn-icon" style={{ color:'#EF4444' }}><Trash2 size={12}/></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab==='notifications' && (
            <div className="card">
              <div className="card-header" style={{ marginBottom:20 }}>
                <div><div className="card-title">Notification Preferences</div><div className="card-sub">Choose how and when you get notified</div></div>
              </div>
              {[
                { section:'Email Notifications', items:[
                  ['New detractor response (NPS 0–6)',true],
                  ['Weekly NPS summary digest',true],
                  ['Alert rule triggered',true],
                  ['New team member joined',false],
                  ['Report ready to download',true],
                ]},
                { section:'Slack Notifications', items:[
                  ['Real-time detractor alerts',true],
                  ['Daily response summary',false],
                  ['Alert threshold breached',true],
                ]},
                { section:'In-App Notifications', items:[
                  ['New feedback received',true],
                  ['Action item assigned to me',true],
                  ['Survey response milestone',false],
                ]},
              ].map(group=>(
                <div key={group.section} style={{ marginBottom:24 }}>
                  <div style={{ fontSize:13, fontWeight:700, color:'#374151', marginBottom:12 }}>{group.section}</div>
                  {group.items.map(([label,on])=>(
                    <div key={label} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid #F9FAFB' }}>
                      <span style={{ fontSize:13, color:'#374151' }}>{label}</span>
                      <div className={`toggle${on?' on':''}`}><div className="toggle-knob"/></div>
                    </div>
                  ))}
                </div>
              ))}
              <button className="btn btn-primary" onClick={save} disabled={saved}>Save Preferences</button>
            </div>
          )}

          {/* Security Tab */}
          {activeTab==='security' && (
            <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
              <div className="card">
                <div className="card-header" style={{ marginBottom:16 }}><div><div className="card-title">Change Password</div><div className="card-sub">Use a strong password with at least 12 characters</div></div></div>
                <div style={{ display:'flex', flexDirection:'column', gap:14, maxWidth:420 }}>
                  <div className="input-group"><label className="input-label">Current Password</label><input className="input" type="password" placeholder="••••••••••••"/></div>
                  <div className="input-group"><label className="input-label">New Password</label><input className="input" type="password" placeholder="••••••••••••"/></div>
                  <div className="input-group"><label className="input-label">Confirm New Password</label><input className="input" type="password" placeholder="••••••••••••"/></div>
                  <button className="btn btn-primary" style={{ alignSelf:'flex-start' }}>Update Password</button>
                </div>
              </div>
              <div className="card">
                <div className="card-header" style={{ marginBottom:12 }}><div><div className="card-title">Two-Factor Authentication</div><div className="card-sub">Add an extra layer of security to your account</div></div><span className="badge badge-warning">Not enabled</span></div>
                <p style={{ fontSize:13, color:'#6B7280', marginBottom:16, lineHeight:1.6 }}>Protect your account with an authenticator app like Google Authenticator or Authy. You'll need to enter a code each time you sign in.</p>
                <button className="btn btn-secondary" style={{ gap:6 }}><Shield size={14}/> Enable 2FA</button>
              </div>
              <div className="card">
                <div className="card-header" style={{ marginBottom:12 }}><div><div className="card-title">API Keys</div><div className="card-sub">Manage access tokens for API integrations</div></div><button className="btn btn-outline btn-sm" style={{ gap:5 }}><Plus size={12}/>Generate Key</button></div>
                <div style={{ padding:'12px 16px', background:'#F9FAFB', borderRadius:10, border:'1px solid #E5E7EB' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <Key size={14} color="#9CA3AF"/>
                    <code style={{ fontSize:12, color:'#374151', fontFamily:'Menlo,monospace', flex:1 }}>sk_live_••••••••••••••••••••••XK7a</code>
                    <span className="badge badge-success badge-sm">Active</span>
                    <button className="btn btn-ghost btn-xs" style={{ color:'#EF4444' }}>Revoke</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Branding Tab */}
          {activeTab==='branding' && (
            <div className="card">
              <div className="card-header" style={{ marginBottom:20 }}>
                <div><div className="card-title">Survey Branding</div><div className="card-sub">Customize how surveys appear to respondents</div></div>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                  <div className="input-group"><label className="input-label">Brand Name</label><input className="input" defaultValue="Acme Corp"/></div>
                  <div className="input-group"><label className="input-label">Support Email</label><input className="input" defaultValue="support@acmecorp.com"/></div>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:16 }}>
                  {[['Primary Color','#2563EB'],['Accent Color','#7C3AED'],['Button Color','#2563EB']].map(([l,v])=>(
                    <div key={l} className="input-group">
                      <label className="input-label">{l}</label>
                      <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                        <input type="color" defaultValue={v} style={{ width:36, height:36, border:'1px solid #E5E7EB', borderRadius:8, padding:2, cursor:'pointer' }}/>
                        <input className="input" defaultValue={v} style={{ fontFamily:'monospace', fontSize:12 }}/>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="input-group">
                  <label className="input-label">Survey Footer Text</label>
                  <input className="input" defaultValue="This survey is powered by Feedback Survey. Your responses are confidential."/>
                </div>
                {/* Preview */}
                <div style={{ border:'1px solid #E5E7EB', borderRadius:12, overflow:'hidden' }}>
                  <div style={{ padding:'10px 16px', background:'#F9FAFB', borderBottom:'1px solid #E5E7EB', fontSize:12, fontWeight:600, color:'#6B7280' }}>PREVIEW</div>
                  <div style={{ padding:24, background:'#F5F7FA', display:'flex', justifyContent:'center' }}>
                    <div style={{ background:'white', borderRadius:12, padding:'24px', maxWidth:360, width:'100%', boxShadow:'var(--shadow-md)' }}>
                      <div style={{ background:'linear-gradient(135deg,#2563EB,#7C3AED)', borderRadius:8, padding:'14px 16px', marginBottom:16, color:'white' }}>
                        <div style={{ fontWeight:700, fontSize:15 }}>Acme Corp</div>
                        <div style={{ fontSize:12, opacity:0.8, marginTop:2 }}>Customer Survey</div>
                      </div>
                      <div style={{ fontSize:14, fontWeight:600, color:'#111827', marginBottom:14 }}>How likely are you to recommend us?</div>
                      <div style={{ display:'flex', gap:4 }}>
                        {[0,1,2,3,4,5,6,7,8,9,10].map(n=>(
                          <div key={n} style={{ flex:1, height:28, border:'1px solid #E5E7EB', borderRadius:5, display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:600, color:'#374151', background:'#F9FAFB' }}>{n}</div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <button className="btn btn-primary" style={{ alignSelf:'flex-start' }} onClick={save} disabled={saved}>
                  {saved ? <><CheckCircle size={14}/>Saved!</> : 'Save Branding'}
                </button>
              </div>
            </div>
          )}

          {/* Billing Tab */}
          {activeTab==='billing' && (
            <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
              {/* Current plan */}
              <div className="card-gradient" style={{ borderRadius:12 }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                  <div>
                    <div style={{ fontSize:11, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.1em', opacity:0.7, marginBottom:6 }}>Current Plan</div>
                    <div style={{ fontSize:28, fontWeight:800, marginBottom:4 }}>Business Pro</div>
                    <div style={{ fontSize:14, opacity:0.8 }}>$299 / month · Renews Jul 1, 2026</div>
                  </div>
                  <span style={{ background:'rgba(255,255,255,0.2)', padding:'4px 12px', borderRadius:99, fontSize:12, fontWeight:600 }}>Active</span>
                </div>
                <div style={{ display:'flex', gap:24, marginTop:20 }}>
                  {[['50,000','Monthly Responses'],['Unlimited','Surveys'],['10','Team Members'],['40+','Integrations']].map(([v,l])=>(
                    <div key={l}>
                      <div style={{ fontSize:18, fontWeight:800 }}>{v}</div>
                      <div style={{ fontSize:11, opacity:0.7 }}>{l}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <div className="card-header" style={{ marginBottom:14 }}><div className="card-title">Usage This Month</div></div>
                {[['Responses','28,450','50,000',57],['Surveys','12','Unlimited',null],['Team Members','6','10',60],['API Calls','142k','500k',28]].map(([l,used,limit,pct])=>(
                  <div key={l} style={{ marginBottom:14 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                      <span style={{ fontSize:13, fontWeight:500, color:'#374151' }}>{l}</span>
                      <span style={{ fontSize:13, color:'#6B7280' }}>{used} / {limit}</span>
                    </div>
                    {pct && <div className="progress"><div className="progress-bar" style={{ width:`${pct}%`, background: pct>80?'#EF4444':pct>60?'#F59E0B':'#3B82F6' }}/></div>}
                  </div>
                ))}
              </div>

              <div style={{ display:'flex', gap:12 }}>
                <button className="btn btn-primary" style={{ gap:6 }} onClick={() => setShowUpgrade(true)}>Upgrade Plan</button>
                <button className="btn btn-outline" style={{ gap:6 }}>Download Invoice</button>
                <button className="btn btn-ghost" style={{ color:'#EF4444' }}>Cancel Subscription</button>
              </div>
            </div>
          )}
        </div>
      </div>

      <UpgradeCheckoutModal
        isOpen={showUpgrade}
        onClose={() => setShowUpgrade(false)}
        onUpgradeSuccess={(planKey) => {
          const u = api.auth.getCurrentUser()
          if (u) {
            localStorage.setItem('user', JSON.stringify({ ...u, plan: planKey }))
          }
          setShowUpgrade(false)
        }}
      />
    </div>
  )
}
