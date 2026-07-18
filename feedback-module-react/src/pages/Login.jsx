import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, Zap, ArrowRight, CheckCircle } from 'lucide-react'
import { api } from '../lib/api'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('amar@techeonit.ai')
  const [password, setPassword] = useState('demo123456')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')
    try {
      const data = await api.auth.login(email, password)
      if (data.role === 'SUPER_ADMIN') {
        navigate('/superadmin')
      } else {
        navigate('/dashboard')
      }
    } catch (err) {
      setErrorMsg(err.message || 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', background:'linear-gradient(135deg,#0F172A 0%,#1E1B4B 55%,#0F172A 100%)' }}>
      {/* Left panel */}
      <div style={{ width:'50%', display:'flex', flexDirection:'column', justifyContent:'center', padding:'60px', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:-120, left:-120, width:450, height:450, borderRadius:'50%', background:'rgba(37,99,235,0.12)', filter:'blur(80px)', pointerEvents:'none' }} />
        <div style={{ position:'absolute', bottom:-80, right:-60, width:380, height:380, borderRadius:'50%', background:'rgba(124,58,237,0.12)', filter:'blur(80px)', pointerEvents:'none' }} />

        {/* Logo */}
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:56, zIndex:1 }}>
          <div style={{ width:46, height:46, borderRadius:13, background:'linear-gradient(135deg,#2563EB,#7C3AED)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Zap size={23} color="white" strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ color:'#F1F5F9', fontWeight:800, fontSize:22 }}>Feedback Survey</div>
            <div style={{ color:'#64748B', fontSize:12 }}>Feedback Platform</div>
          </div>
        </div>

        {/* Headline */}
        <div style={{ zIndex:1 }}>
          <h1 style={{ fontSize:44, fontWeight:800, color:'#F1F5F9', lineHeight:1.15, marginBottom:18 }}>
            Turn Customer<br />
            <span style={{ background:'linear-gradient(135deg,#60A5FA,#A78BFA)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
              Feedback Into Action
            </span>
          </h1>
          <p style={{ color:'#94A3B8', fontSize:16, lineHeight:1.65, maxWidth:400, marginBottom:36 }}>
            Enterprise platform for NPS, CSAT & CES surveys with AI-powered insights, real-time alerts, and 40+ integrations.
          </p>
          {['AI-powered sentiment analysis & theme extraction', 'Real-time alerts with Slack, Teams, email', 'Multi-channel: email, SMS, widget, QR code', 'Advanced analytics & scheduled reports'].map(f => (
            <div key={f} style={{ display:'flex', alignItems:'center', gap:10, marginBottom:11, zIndex:1 }}>
              <CheckCircle size={16} color="#10B981" style={{ flexShrink:0 }} />
              <span style={{ color:'#CBD5E1', fontSize:14 }}>{f}</span>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div style={{ display:'flex', gap:44, marginTop:48, zIndex:1 }}>
          {[['2,800+','Responses/day'],['47','NPS Score'],['98.9%','Uptime SLA']].map(([v,l]) => (
            <div key={l}>
              <div style={{ fontSize:28, fontWeight:800, color:'#F1F5F9' }}>{v}</div>
              <div style={{ fontSize:12, color:'#64748B', marginTop:2 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div style={{ width:'50%', display:'flex', alignItems:'center', justifyContent:'center', padding:'60px' }}>
        <div style={{ width:'100%', maxWidth:440, background:'rgba(255,255,255,0.04)', backdropFilter:'blur(24px)', border:'1px solid rgba(255,255,255,0.09)', borderRadius:24, padding:44 }}>
          <h2 style={{ fontSize:28, fontWeight:700, color:'#F1F5F9', marginBottom:6 }}>Sign in</h2>
          <p style={{ color:'#64748B', fontSize:14, marginBottom:32 }}>
            New here? <Link to="#" style={{ color:'#60A5FA', fontWeight:500 }}>Create a free account</Link>
          </p>

          {errorMsg && (
            <div style={{ color:'#EF4444', background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)', padding:'10px 14px', borderRadius:10, fontSize:13, marginBottom:20 }}>
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:20 }}>
            {/* Email */}
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              <label style={{ fontSize:13, fontWeight:500, color:'#CBD5E1' }}>Email address</label>
              <div style={{ position:'relative' }}>
                <Mail size={14} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'#64748B' }} />
                <input
                  type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  style={{ width:'100%', padding:'11px 12px 11px 36px', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, fontSize:14, color:'#F1F5F9', outline:'none' }}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              <div style={{ display:'flex', justifyContent:'space-between' }}>
                <label style={{ fontSize:13, fontWeight:500, color:'#CBD5E1' }}>Password</label>
                <Link to="#" style={{ fontSize:12, color:'#60A5FA' }}>Forgot password?</Link>
              </div>
              <div style={{ position:'relative' }}>
                <Lock size={14} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'#64748B' }} />
                <input
                  type={showPw ? 'text' : 'password'} required value={password} onChange={e => setPassword(e.target.value)}
                  style={{ width:'100%', padding:'11px 38px 11px 36px', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, fontSize:14, color:'#F1F5F9', outline:'none' }}
                />
                <button type="button" onClick={() => setShowPw(v=>!v)} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', color:'#64748B', background:'none', border:'none', cursor:'pointer' }}>
                  {showPw ? <EyeOff size={14}/> : <Eye size={14}/>}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading}
              style={{ width:'100%', padding:'13px', background: loading ? '#1D4ED8' : 'linear-gradient(135deg,#2563EB,#7C3AED)', border:'none', borderRadius:10, color:'white', fontWeight:600, fontSize:15, cursor: loading ? 'not-allowed' : 'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8, marginTop:4 }}
            >
              {loading
                ? <><div style={{ width:16,height:16,border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'white',borderRadius:'50%',animation:'spin 0.8s linear infinite' }}/> Signing in…</>
                : <> Sign in <ArrowRight size={16}/></>
              }
            </button>

            {/* SSO divider */}
            <div style={{ display:'flex', alignItems:'center', gap:12, color:'#475569', fontSize:12 }}>
              <div style={{ flex:1, height:1, background:'rgba(255,255,255,0.08)' }} />
              or continue with
              <div style={{ flex:1, height:1, background:'rgba(255,255,255,0.08)' }} />
            </div>

            <button type="button" onClick={handleSubmit}
              style={{ width:'100%', padding:'11px', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, color:'#CBD5E1', fontWeight:500, fontSize:14, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}
            >
              <svg width="18" height="18" viewBox="0 0 18 18"><path fill="#EA4335" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 0 0 2.38-5.88c0-.57-.05-.66-.15-1.18z"/><path fill="#4285F4" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2a4.8 4.8 0 0 1-7.18-2.54H1.83v2.07A8 8 0 0 0 8.98 17z"/><path fill="#FBBC05" d="M4.5 10.52a4.8 4.8 0 0 1 0-3.04V5.41H1.83a8 8 0 0 0 0 7.18l2.67-2.07z"/><path fill="#34A853" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 0 0 1.83 5.4L4.5 7.49a4.77 4.77 0 0 1 4.48-3.31z"/></svg>
              Continue with Google
            </button>
          </form>

          <p style={{ textAlign:'center', color:'#475569', fontSize:11, marginTop:24 }}>
            By signing in, you agree to our <Link to="#" style={{ color:'#60A5FA' }}>Terms</Link> &amp; <Link to="#" style={{ color:'#60A5FA' }}>Privacy Policy</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
