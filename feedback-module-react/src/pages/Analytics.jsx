import { TrendingUp, TrendingDown, Download } from 'lucide-react'
import SelectDropdown from '../components/common/SelectDropdown'
import { npsData, csatData, analyticsData } from '../lib/mockData'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Cell
} from 'recharts'

const trendData = npsData.months.map((m,i) => ({ month:m, nps:npsData.trend[i] }))
const segData   = analyticsData.segments
const weeklyData = analyticsData.weekly.map((v,i) => ({ day:analyticsData.weekdays[i], count:v }))

const themeColors = score => score>=0.65 ? '#10B981' : score>=0.5 ? '#F59E0B' : '#EF4444'
const themeBg    = score => score>=0.65 ? '#ECFDF5' : score>=0.5 ? '#FFFBEB' : '#FEF2F2'
const themeText  = score => score>=0.65 ? '#047857' : score>=0.5 ? '#D97706' : '#DC2626'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'white', border:'1px solid #E5E7EB', borderRadius:8, padding:'8px 12px', boxShadow:'0 4px 12px rgba(0,0,0,0.1)' }}>
      <p style={{ fontSize:11, color:'#6B7280', marginBottom:3 }}>{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ fontSize:13, fontWeight:700, color:p.color }}>{p.value}</p>
      ))}
    </div>
  )
}

export default function Analytics() {
  return (
    <div className="page-wrap">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-sub">Deep insights from your feedback data</p>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <SelectDropdown style={{ fontSize: 13, padding: '7px 12px', width: '150px' }}>
            <option>Last 12 months</option><option>Last 30 days</option><option>Last 7 days</option>
          </SelectDropdown>
          <SelectDropdown style={{ fontSize: 13, padding: '7px 12px', width: '130px' }}>
            <option>All Segments</option><option>Enterprise</option><option>SMB</option><option>Startup</option>
          </SelectDropdown>
          <button className="btn btn-outline btn-sm" style={{ gap:5 }}><Download size={13}/>Export</button>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid-4" style={{ marginBottom:24 }}>
        {[
          { label:'NPS Score',       value:47,       change:'+8',    up:true,  suffix:'',    sub:`${npsData.totalResponses.toLocaleString()} total responses` },
          { label:'CSAT Score',      value:'4.3/5',  change:'+0.3',  up:true,  suffix:'',    sub:`${csatData.totalResponses.toLocaleString()} responses` },
          { label:'Total Responses', value:'4,229',  change:'+12%',  up:true,  suffix:'',    sub:'vs previous period' },
          { label:'Avg Response Time',value:'1.8d',  change:'-0.4d', up:true,  suffix:'',    sub:'faster than target' },
        ].map(k=>(
          <div key={k.label} className="stat-card">
            <div className="stat-label">{k.label}</div>
            <div className="stat-value">{k.value}</div>
            <div className={`stat-change ${k.up?'stat-up':'stat-down'}`} style={{ marginTop:6 }}>
              {k.up ? <TrendingUp size={11}/> : <TrendingDown size={11}/>} {k.change}
              <span style={{ color:'#9CA3AF', fontWeight:400, marginLeft:4 }}>vs prev period</span>
            </div>
            <div style={{ fontSize:11, color:'#9CA3AF', marginTop:4 }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* NPS Trend + Segment */}
      <div className="grid-2" style={{ marginBottom:24 }}>
        {/* Trend */}
        <div className="card">
          <div className="card-header">
            <div><div className="card-title">NPS Trend</div><div className="card-sub">Score over time</div></div>
            <span className="badge badge-success">↑ +8 pts</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trendData} margin={{ top:8, right:4, bottom:0, left:-22 }}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.18}/>
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false}/>
              <XAxis dataKey="month" tick={{ fontSize:10, fill:'#9CA3AF' }} axisLine={false} tickLine={false}/>
              <YAxis domain={[20,60]} tick={{ fontSize:10, fill:'#9CA3AF' }} axisLine={false} tickLine={false}/>
              <Tooltip content={<CustomTooltip/>}/>
              <Area type="monotone" dataKey="nps" stroke="#2563EB" strokeWidth={2.5} fill="url(#g1)"
                dot={{ r:3, fill:'white', stroke:'#2563EB', strokeWidth:2 }} activeDot={{ r:5, fill:'#2563EB' }}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Segment bar */}
        <div className="card">
          <div className="card-header">
            <div><div className="card-title">NPS by Segment</div><div className="card-sub">Performance by customer tier</div></div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={segData} margin={{ top:8, right:4, bottom:0, left:-22 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false}/>
              <XAxis dataKey="segment" tick={{ fontSize:11, fill:'#6B7280' }} axisLine={false} tickLine={false}/>
              <YAxis domain={[0,70]} tick={{ fontSize:10, fill:'#9CA3AF' }} axisLine={false} tickLine={false}/>
              <Tooltip content={<CustomTooltip/>}/>
              <Bar dataKey="score" radius={[6,6,0,0]}>
                {segData.map((_, i) => <Cell key={i} fill={['#3B82F6','#8B5CF6','#10B981'][i]}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display:'flex', gap:16, marginTop:8 }}>
            {segData.map((s,i)=>(
              <div key={s.segment} style={{ display:'flex', alignItems:'center', gap:6 }}>
                <div style={{ width:8, height:8, borderRadius:2, background:['#3B82F6','#8B5CF6','#10B981'][i] }}/>
                <span style={{ fontSize:11, color:'#6B7280' }}>{s.segment} <strong style={{ color:'#1F2937' }}>{s.score}</strong></span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Themes + CSAT */}
      <div className="grid-2" style={{ marginBottom:24 }}>
        {/* AI Themes */}
        <div className="card">
          <div className="card-header">
            <div><div className="card-title">Feedback Themes</div><div className="card-sub">AI-extracted topics from all responses</div></div>
            <span className="badge badge-accent">✨ AI-Powered</span>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {analyticsData.themes.map(t=>(
              <div key={t.theme}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:5 }}>
                  <span style={{ fontSize:13, fontWeight:500, color:'#1F2937' }}>{t.theme}</span>
                  <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                    <span style={{ fontSize:11, color:'#9CA3AF' }}>{t.count} mentions</span>
                    <span style={{ fontSize:10, fontWeight:600, padding:'2px 7px', borderRadius:99, background:themeBg(t.sentiment), color:themeText(t.sentiment) }}>
                      {Math.round(t.sentiment*100)}% positive
                    </span>
                  </div>
                </div>
                <div className="progress">
                  <div className="progress-bar" style={{ width:`${(t.count/analyticsData.themes[0].count)*100}%`, background:themeColors(t.sentiment) }}/>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CSAT + Weekly */}
        <div style={{ display:'flex', flexDirection:'column', gap:22 }}>
          {/* CSAT breakdown */}
          <div className="card">
            <div className="card-header" style={{ marginBottom:14 }}>
              <div><div className="card-title">CSAT Breakdown</div><div className="card-sub">Star rating distribution</div></div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:26, fontWeight:800, color:'#111827' }}>{csatData.score}</div>
                <div style={{ fontSize:11, color:'#9CA3AF' }}>out of 5.0</div>
              </div>
            </div>
            {csatData.breakdown.map(b=>(
              <div key={b.label} style={{ display:'flex', gap:10, alignItems:'center', marginBottom:8 }}>
                <span style={{ fontSize:11, color:'#6B7280', width:44, flexShrink:0 }}>{b.label}</span>
                <div style={{ flex:1, height:8, background:'#F3F4F6', borderRadius:99, overflow:'hidden' }}>
                  <div style={{ height:'100%', width:`${b.pct}%`, borderRadius:99, transition:'width 0.7s ease',
                    background: b.label==='5 Stars'?'#10B981':b.label==='4 Stars'?'#3B82F6':b.label==='3 Stars'?'#F59E0B':'#EF4444' }}/>
                </div>
                <span style={{ fontSize:11, fontWeight:600, color:'#374151', width:30, textAlign:'right' }}>{b.pct}%</span>
              </div>
            ))}
          </div>

          {/* Weekly responses */}
          <div className="card">
            <div className="card-header" style={{ marginBottom:10 }}>
              <div><div className="card-title">Weekly Responses</div><div className="card-sub">Response volume by day</div></div>
            </div>
            <ResponsiveContainer width="100%" height={110}>
              <BarChart data={weeklyData} margin={{ top:4, right:0, bottom:0, left:-28 }}>
                <XAxis dataKey="day" tick={{ fontSize:10, fill:'#9CA3AF' }} axisLine={false} tickLine={false}/>
                <Tooltip content={<CustomTooltip/>}/>
                <Bar dataKey="count" radius={[4,4,0,0]}>
                  {weeklyData.map((_,i) => <Cell key={i} fill={i===5?'#8B5CF6':'#3B82F6'}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
