import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, ChevronDown } from 'lucide-react'

const PLANS = {
  individual: [
    {
      id: 'free',
      name: 'Free',
      price: 0,
      period: 'Per Month • Billed Yearly',
      popular: false,
      responseLabel: null,
      features: [
        '1 User',
        '3 Active Classic Surveys',
        '20+ Common Question Types',
        '1000+ Templates',
        'Survey Collaboration',
      ],
      integrations: 'Slack, 3+ integrations',
    },
    {
      id: 'basic',
      name: 'Basic',
      price: 599,
      period: 'Per Month • Billed Yearly',
      popular: true,
      responseOptions: [2500, 5000, 10000],
      features: [
        '1 User',
        'Send Surveys via Email',
        'Collect Partial Responses',
        'Display and Skip Logic',
        'Notify Respondents via Email',
      ],
      integrations: 'Airtable, 8+ integrations',
    },
    {
      id: 'starter',
      name: 'Starter',
      price: 1499,
      period: 'Per Month • Billed Yearly',
      popular: false,
      responseOptions: [1500, 3000, 6000],
      features: [
        '1 User',
        'Customize surveys with Formula',
        'Embed Survey in Email',
        'Survey Translation',
        'Redirect post Survey Completion',
      ],
      integrations: 'Hubspot, 10+ integrations',
    },
  ],
  team: [
    {
      id: 'team-basic',
      name: 'Team Basic',
      price: 999,
      period: 'Per Month • Billed Yearly',
      popular: false,
      responseOptions: [5000, 10000, 25000],
      features: [
        'Up to 5 Users',
        'All Basic Features',
        'Team Collaboration',
        'Role-based Access',
        'Shared Templates',
      ],
      integrations: 'Slack, Hubspot, 10+ integrations',
    },
    {
      id: 'team-pro',
      name: 'Team Pro',
      price: 2499,
      period: 'Per Month • Billed Yearly',
      popular: true,
      responseOptions: [25000, 50000, 100000],
      features: [
        'Up to 25 Users',
        'All Starter Features',
        'Advanced Analytics',
        'Priority Support',
        'Custom Branding',
      ],
      integrations: 'All 40+ integrations',
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: 4999,
      period: 'Per Month • Billed Yearly',
      popular: false,
      responseOptions: [100000, 250000, 500000],
      features: [
        'Unlimited Users',
        'SSO / SAML',
        'Dedicated Account Manager',
        'SLA & Uptime Guarantee',
        'Custom Contracts',
      ],
      integrations: 'All integrations + API access',
    },
  ],
}

export default function Pricing() {
  const navigate  = useNavigate()
  const [tab, setTab]         = useState('individual')
  const [yearly, setYearly]   = useState(true)
  const [responses, setResp]  = useState({})

  const plans = PLANS[tab]

  return (
    <div style={{ minHeight:'100vh', background:'#F8F9FB', display:'flex' }}>
      {/* Left pane */}
      <div style={{ width:320, flexShrink:0, padding:'60px 44px', display:'flex', flexDirection:'column', justifyContent:'center' }}>
        {/* Illustration placeholder */}
        <div style={{ width:240, height:160, background:'#A0533A', borderRadius:12, marginBottom:36 }}/>

        <h1 style={{ fontSize:40, fontWeight:700, fontStyle:'italic', color:'#111827', lineHeight:1.15, marginBottom:18 }}>
          Trial expired.<br/>Its time to<br/>upgrade.
        </h1>

        <p style={{ fontSize:13, color:'#4B5563', lineHeight:1.65, marginBottom:20 }}>
          Your trial has expired and you've been moved to a free plan. Need more time to decide?{' '}
          <a href="#" style={{ color:'#4F46E5', fontWeight:600, textDecoration:'none' }}>Extend trial by 5 days</a>
        </p>

        <p style={{ fontSize:13, color:'#4B5563', marginBottom:20 }}>
          Need help?{' '}
          <a href="#" style={{ color:'#4F46E5', fontWeight:600, textDecoration:'none' }}>Contact our support</a>
          {' '}team
        </p>

        <p style={{ fontSize:13, fontWeight:700, color:'#111827', marginBottom:10 }}>Continue for free?</p>
        <p style={{ fontSize:13, color:'#4B5563', lineHeight:1.6 }}>
          <a href="#" style={{ color:'#4F46E5', fontWeight:600, textDecoration:'none' }}>Downgrade to free plan</a>
          {' '}with limited offerings.
        </p>
      </div>

      {/* Right pane */}
      <div style={{ flex:1, padding:'44px 44px 44px 20px', display:'flex', flexDirection:'column' }}>
        {/* Controls row */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:32 }}>
          {/* Tab switcher */}
          <div style={{ display:'flex', gap:0, borderBottom:'2px solid #E5E7EB' }}>
            {['individual','team'].map(t=>(
              <button key={t} onClick={()=>setTab(t)} style={{
                padding:'10px 20px', fontWeight:500, fontSize:14, border:'none',
                background:'transparent', cursor:'pointer',
                color: tab===t ? '#4F46E5' : '#6B7280',
                borderBottom: tab===t ? '2px solid #4F46E5' : '2px solid transparent',
                marginBottom:'-2px', transition:'all 0.15s',
              }}>
                {t==='individual' ? 'Individual Plans' : 'Team Plans'}
              </button>
            ))}
          </div>

          {/* Yearly toggle */}
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ fontSize:13, color:'#4B5563' }}>Yearly Billing (Save upto 37%)</span>
            <div
              onClick={()=>setYearly(v=>!v)}
              style={{
                width:48, height:26, borderRadius:99, cursor:'pointer',
                background: yearly ? '#4F46E5' : '#D1D5DB', position:'relative',
                transition:'background 0.2s', display:'flex', alignItems:'center', padding:3,
              }}
            >
              <div style={{
                width:20, height:20, borderRadius:'50%', background:'white',
                boxShadow:'0 1px 3px rgba(0,0,0,0.2)',
                transform: yearly ? 'translateX(22px)' : 'translateX(0)',
                transition:'transform 0.2s',
              }}/>
            </div>
            <span style={{ fontSize:12, fontWeight:700, color: yearly ? '#4F46E5' : '#9CA3AF' }}>
              {yearly ? 'ON' : 'OFF'}
            </span>
          </div>
        </div>

        {/* Plan cards */}
        <div style={{ display:'flex', gap:20, flex:1, alignItems:'flex-start' }}>
          {plans.map(plan=>{
            const selectedResp = responses[plan.id] || (plan.responseOptions?.[0])
            const isPopular = plan.popular
            return (
              <div key={plan.id} style={{
                flex:1,
                background:'white',
                border: isPopular ? '2px solid #4F46E5' : '1px solid #E5E7EB',
                borderRadius:16,
                padding:'28px 24px 20px',
                position:'relative',
                boxShadow: isPopular ? '0 8px 32px rgba(79,70,229,0.14)' : '0 1px 3px rgba(0,0,0,0.06)',
                display:'flex', flexDirection:'column',
              }}>
                {/* Popular badge */}
                {isPopular && (
                  <div style={{
                    position:'absolute', top:-14, left:'50%', transform:'translateX(-50%)',
                    background:'#4F46E5', color:'white',
                    fontSize:11, fontWeight:700, padding:'4px 12px', borderRadius:99,
                    display:'flex', alignItems:'center', gap:5, whiteSpace:'nowrap',
                  }}>
                    ✦ POPULAR
                  </div>
                )}

                {/* Plan name + price */}
                <div style={{ marginBottom:6 }}>
                  <div style={{ fontSize:18, fontWeight:700, color:'#111827', marginBottom:4 }}>{plan.name}</div>
                  <div style={{ display:'flex', alignItems:'flex-start', gap:2 }}>
                    <span style={{ fontSize:16, fontWeight:700, color:'#111827', marginTop:8 }}>₹</span>
                    <span style={{ fontSize:52, fontWeight:800, color:'#111827', lineHeight:1 }}>
                      {yearly ? plan.price : Math.round(plan.price * 1.37)}
                    </span>
                  </div>
                  <div style={{ fontSize:11, color:'#9CA3AF', marginTop:2 }}>{plan.period}</div>
                </div>

                {/* Response selector */}
                {plan.responseOptions && (
                  <div style={{ marginBottom:16, marginTop:4 }}>
                    <div style={{
                      display:'flex', alignItems:'center', justifyContent:'space-between',
                      padding:'7px 12px', border:'1px solid #E5E7EB', borderRadius:8,
                      fontSize:13, color:'#374151', cursor:'pointer', fontWeight:500,
                      background:'#FAFAFA',
                    }}>
                      <span>{(selectedResp||plan.responseOptions[0]).toLocaleString()} responses /year</span>
                      <ChevronDown size={14} color="#9CA3AF"/>
                    </div>
                  </div>
                )}

                <div style={{ height:1, background:'#F3F4F6', marginBottom:16 }}/>

                {/* Features */}
                <div style={{ flex:1, marginBottom:20 }}>
                  {plan.features.map(f=>(
                    <div key={f} style={{ display:'flex', gap:10, alignItems:'flex-start', marginBottom:11 }}>
                      <Check size={14} color="#4F46E5" style={{ flexShrink:0, marginTop:2 }}/>
                      <span style={{ fontSize:12, color:'#374151', lineHeight:1.4 }}>{f}</span>
                    </div>
                  ))}
                </div>

                {/* Integrations note */}
                <div style={{ fontSize:11, color:'#9CA3AF', marginBottom:20 }}>
                  {plan.integrations}
                </div>

                {/* CTA */}
                <button
                  onClick={()=>navigate('/payment')}
                  style={{
                    width:'100%', padding:'12px',
                    background: isPopular ? '#4F46E5' : 'transparent',
                    color: isPopular ? 'white' : '#374151',
                    border: isPopular ? 'none' : '1.5px solid #D1D5DB',
                    borderRadius:10, fontSize:14, fontWeight:600,
                    cursor:'pointer', transition:'all 0.15s',
                  }}
                  onMouseEnter={e=>{ if(!isPopular){ e.currentTarget.style.borderColor='#4F46E5'; e.currentTarget.style.color='#4F46E5' }}}
                  onMouseLeave={e=>{ if(!isPopular){ e.currentTarget.style.borderColor='#D1D5DB'; e.currentTarget.style.color='#374151' }}}
                >
                  Buy now
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
