import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Users, Globe, AlertCircle, Search, Plus, Download,
  CheckCircle, DollarSign, Shield, ArrowUpRight, X,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight,
} from 'lucide-react'
import { api } from '../lib/api'
import SelectDropdown from '../components/common/SelectDropdown'

const PAGE_SIZES = [5, 10, 20, 50]

const PLAN_COLORS = {
  Enterprise: { bg: '#FEE2E2', text: '#991B1B' },
  Premium:    { bg: '#F3E8FF', text: '#6B21A8' },
  Startup:    { bg: '#E0F2FE', text: '#0369A1' },
  Free:       { bg: '#F3F4F6', text: '#374151' },
}

export default function Customers() {
  const navigate = useNavigate()
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  // Filters
  const [search, setSearch]       = useState('')
  const [planFilter, setPlanFilter] = useState('All')

  // Pagination
  const [page, setPage]         = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // Drawer
  const [selectedTenantId, setSelectedTenantId] = useState(null)
  const [tenantDetails, setTenantDetails]       = useState(null)
  const [detailsLoading, setDetailsLoading]     = useState(false)
  const [detailsError, setDetailsError]         = useState(null)
  const [detailsTab, setDetailsTab]             = useState('overview')

  /* ── Data loading ── */
  useEffect(() => {
    const user = api.auth.getCurrentUser()
    if (!user || user.role !== 'SUPER_ADMIN') { navigate('/login'); return }
    ;(async () => {
      setLoading(true)
      try { setData(await api.superAdmin.getDashboard()) }
      catch (err) { setError(err.message || 'Failed to load customers') }
      finally { setLoading(false) }
    })()
  }, [navigate])

  /* ── Drawer handler ── */
  const handleView = async (tenantId) => {
    setSelectedTenantId(tenantId)
    setDetailsLoading(true); setDetailsError(null); setTenantDetails(null); setDetailsTab('overview')
    try { setTenantDetails(await api.superAdmin.getTenantDetails(tenantId)) }
    catch (err) { setDetailsError(err.message || 'Failed to load details') }
    finally { setDetailsLoading(false) }
  }

  /* ── Derived data ── */
  const tenants = data?.tenants || []
  const plans   = ['All', ...Array.from(new Set(tenants.map(t => t.subscriptionPlan || 'Free')))]

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return tenants.filter(t => {
      const matchSearch = !q || t.name.toLowerCase().includes(q) || t.domain.toLowerCase().includes(q)
      const matchPlan   = planFilter === 'All' || (t.subscriptionPlan || 'Free') === planFilter
      return matchSearch && matchPlan
    })
  }, [tenants, search, planFilter])

  // Reset to page 1 when filters change
  useEffect(() => setPage(1), [search, planFilter, pageSize])

  const totalPages  = Math.max(1, Math.ceil(filtered.length / pageSize))
  const paginated   = filtered.slice((page - 1) * pageSize, page * pageSize)

  /* ── Summary stats ── */
  const totalMRR    = tenants.reduce((s, t) => s + (t.monthlyRevenue || 0), 0)
  const paying      = tenants.filter(t => (t.subscriptionPlan || 'Free') !== 'Free').length
  const enterprise  = tenants.filter(t => t.subscriptionPlan === 'Enterprise').length

  /* ── Pagination helpers ── */
  const gotoPage = (p) => setPage(Math.max(1, Math.min(totalPages, p)))
  const pageNumbers = () => {
    const delta = 2
    const range = []
    for (let i = Math.max(1, page - delta); i <= Math.min(totalPages, page + delta); i++) range.push(i)
    if (range[0] > 1) { range.unshift('...'); range.unshift(1) }
    if (range[range.length - 1] < totalPages) { range.push('...'); range.push(totalPages) }
    return range
  }

  /* ── Loading / error states ── */
  if (loading) return (
    <div style={{ display:'flex', minHeight:'80vh', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:14 }}>
      <div style={{ width:36, height:36, border:'3px solid rgba(37,99,235,0.2)', borderTopColor:'#2563EB', borderRadius:'50%', animation:'spin 1s linear infinite' }} />
      <span style={{ fontSize:13, color:'#6B7280' }}>Loading customers…</span>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
  if (error) return (
    <div className="page-wrap" style={{ textAlign:'center' }}>
      <div style={{ maxWidth:400, margin:'100px auto', background:'white', border:'1px solid #FCA5A5', borderRadius:16, padding:32 }}>
        <AlertCircle size={44} color="#EF4444" style={{ margin:'0 auto 16px' }} />
        <h3 style={{ fontSize:16, fontWeight:700, color:'#111827', marginBottom:8 }}>Failed to load</h3>
        <p style={{ fontSize:13, color:'#6B7280', marginBottom:20 }}>{error}</p>
        <button className="btn btn-primary" onClick={() => navigate('/login')}>Go to Login</button>
      </div>
    </div>
  )

  return (
    <div className="page-wrap">
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>

      {/* ── Header ── */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Customers</h1>
          <p className="page-sub">Manage all registered organizations, usage, and billing plans</p>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <button className="btn btn-outline" style={{ gap:5 }}>
            <Download size={14} /> Export CSV
          </button>
          <button className="btn btn-primary" style={{ gap:5 }}>
            <Plus size={14} /> Add Customer
          </button>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:24 }}>
        {[
          { label:'Total Customers',    value: tenants.length,          icon: Users,        bg:'#EFF6FF', color:'#2563EB' },
          { label:'Paying Customers',   value: paying,                  icon: CheckCircle,  bg:'#ECFDF5', color:'#059669' },
          { label:'Total MRR',          value: `$${totalMRR.toFixed(0)}`,icon: DollarSign,  bg:'#FFFBEB', color:'#D97706' },
          { label:'Enterprise Accounts',value: enterprise,              icon: Shield,       bg:'#F5F3FF', color:'#7C3AED' },
        ].map(s => (
          <div key={s.label} className="card" style={{ display:'flex', alignItems:'center', gap:14, padding:'16px 18px' }}>
            <div style={{ width:42, height:42, borderRadius:10, background:s.bg, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <s.icon size={20} color={s.color} />
            </div>
            <div>
              <div style={{ fontSize:22, fontWeight:800, color:'#111827' }}>{s.value}</div>
              <div style={{ fontSize:11, color:'#6B7280' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Search & Filters ── */}
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16, flexWrap:'wrap' }}>
        {/* Search input */}
        <div style={{ position:'relative', flex:'1 1 240px', maxWidth:340 }}>
          <Search size={14} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'#9CA3AF' }} />
          <input
            className="input"
            placeholder="Search by name or domain…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft:32 }}
          />
          {search && (
            <button onClick={() => setSearch('')} style={{ position:'absolute', right:8, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#9CA3AF', display:'flex', alignItems:'center' }}>
              <X size={14} />
            </button>
          )}
        </div>

        {/* Plan filter pills */}
        <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
          {plans.map(p => (
            <button key={p} onClick={() => setPlanFilter(p)} style={{
              padding:'5px 14px', borderRadius:99, fontSize:12, fontWeight:600,
              border:'1px solid', cursor:'pointer', transition:'all 0.12s',
              background: planFilter === p ? '#4F46E5' : 'white',
              color:       planFilter === p ? 'white'   : '#374151',
              borderColor: planFilter === p ? '#4F46E5' : '#D1D5DB',
            }}>
              {p}
            </button>
          ))}
        </div>

        {/* Page size selector */}
        <div style={{ display:'flex', alignItems:'center', gap:8, marginLeft:'auto' }}>
          <span style={{ fontSize:12, color:'#6B7280', whiteSpace:'nowrap' }}>
            {filtered.length === 0 ? 'No results' : `${(page-1)*pageSize + 1}–${Math.min(page*pageSize, filtered.length)} of ${filtered.length}`}
          </span>
          <SelectDropdown
            value={pageSize}
            onChange={e => setPageSize(Number(e.target.value))}
            style={{ width: '110px', padding: '5px 10px', fontSize: 12 }}
          >
            {PAGE_SIZES.map(n => <option key={n} value={n}>{n} / page</option>)}
          </SelectDropdown>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="card" style={{ padding:0, overflow:'hidden', marginBottom:0 }}>
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', textAlign:'left' }}>
            <thead>
              <tr style={{ background:'#F9FAFB', borderBottom:'1px solid #E5E7EB' }}>
                {['Organization','Domain','Plan','Users','Surveys','Responses','MRR','Action'].map((h, i) => (
                  <th key={h} style={{ padding:'12px 18px', fontSize:11, fontWeight:700, color:'#4B5563', textTransform:'uppercase', textAlign: i >= 3 && i <= 6 ? 'center' : i===7?'center':'left', whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody style={{ background:'white' }}>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding:'56px 20px', textAlign:'center', color:'#9CA3AF', fontSize:13 }}>
                    {search || planFilter !== 'All' ? `No customers match "${search || planFilter}".` : 'No customers found.'}
                  </td>
                </tr>
              ) : paginated.map((t, idx) => {
                const plan = t.subscriptionPlan || 'Free'
                const pc   = PLAN_COLORS[plan] || PLAN_COLORS.Free
                const initials = t.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
                return (
                  <tr
                    key={t.id}
                    style={{ borderBottom: idx === paginated.length - 1 ? 'none' : '1px solid #F3F4F6', transition:'background 0.1s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#FAFAFA'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    {/* Org */}
                    <td style={{ padding:'13px 18px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                        <div style={{ width:34, height:34, borderRadius:9, flexShrink:0, background:`linear-gradient(135deg,${t.primaryColor||'#2563EB'},${t.secondaryColor||'#7C3AED'})`, display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:12, fontWeight:800 }}>
                          {initials}
                        </div>
                        <div>
                          <div style={{ fontSize:13, fontWeight:700, color:'#111827' }}>{t.name}</div>
                          <div style={{ fontSize:11, color:'#9CA3AF' }}>ID #{t.id}</div>
                        </div>
                      </div>
                    </td>
                    {/* Domain */}
                    <td style={{ padding:'13px 18px', fontSize:13, color:'#6B7280' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                        <Globe size={12} color="#9CA3AF" />{t.domain}
                      </div>
                    </td>
                    {/* Plan */}
                    <td style={{ padding:'13px 18px' }}>
                      <span style={{ fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:99, background:pc.bg, color:pc.text, textTransform:'uppercase', whiteSpace:'nowrap' }}>
                        {plan}
                      </span>
                    </td>
                    {/* Users */}
                    <td style={{ padding:'13px 18px', fontSize:13, fontWeight:600, color:'#374151', textAlign:'center' }}>{t.userCount}</td>
                    {/* Surveys */}
                    <td style={{ padding:'13px 18px', fontSize:13, fontWeight:600, color:'#374151', textAlign:'center' }}>{t.surveyCount}</td>
                    {/* Responses */}
                    <td style={{ padding:'13px 18px', fontSize:13, fontWeight:600, color:'#374151', textAlign:'center' }}>{t.responseCount}</td>
                    {/* MRR */}
                    <td style={{ padding:'13px 18px', fontSize:13, fontWeight:700, color: plan==='Free'?'#9CA3AF':'#059669', textAlign:'center' }}>
                      {plan==='Free' ? '—' : `$${(t.monthlyRevenue||0).toFixed(2)}`}
                    </td>
                    {/* Action */}
                    <td style={{ padding:'13px 18px', textAlign:'center' }}>
                      <button className="btn btn-outline btn-sm" style={{ gap:4 }} onClick={() => handleView(t.id)}>
                        <ArrowUpRight size={12} />View
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* ── Pagination Bar ── */}
        {totalPages > 1 && (
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 20px', borderTop:'1px solid #E5E7EB', background:'#FAFAFA' }}>
            {/* Info */}
            <span style={{ fontSize:12, color:'#6B7280' }}>
              Page <strong style={{ color:'#374151' }}>{page}</strong> of <strong style={{ color:'#374151' }}>{totalPages}</strong>
            </span>

            {/* Controls */}
            <div style={{ display:'flex', gap:4, alignItems:'center' }}>
              {/* First */}
              <button
                onClick={() => gotoPage(1)} disabled={page === 1}
                style={{ width:30, height:30, borderRadius:6, border:'1px solid #E5E7EB', background: page===1?'#F9FAFB':'white', cursor: page===1?'not-allowed':'pointer', display:'flex', alignItems:'center', justifyContent:'center', color: page===1?'#D1D5DB':'#374151' }}
              >
                <ChevronsLeft size={14} />
              </button>
              {/* Prev */}
              <button
                onClick={() => gotoPage(page - 1)} disabled={page === 1}
                style={{ width:30, height:30, borderRadius:6, border:'1px solid #E5E7EB', background: page===1?'#F9FAFB':'white', cursor: page===1?'not-allowed':'pointer', display:'flex', alignItems:'center', justifyContent:'center', color: page===1?'#D1D5DB':'#374151' }}
              >
                <ChevronLeft size={14} />
              </button>

              {/* Page numbers */}
              {pageNumbers().map((n, i) => (
                typeof n === 'number' ? (
                  <button
                    key={i}
                    onClick={() => gotoPage(n)}
                    style={{
                      minWidth:30, height:30, borderRadius:6, fontSize:12, fontWeight:600,
                      border:'1px solid', cursor:'pointer', transition:'all 0.1s',
                      borderColor: n===page?'#4F46E5':'#E5E7EB',
                      background:  n===page?'#4F46E5':'white',
                      color:       n===page?'white':'#374151',
                    }}
                  >
                    {n}
                  </button>
                ) : (
                  <span key={i} style={{ fontSize:12, color:'#9CA3AF', width:24, textAlign:'center' }}>…</span>
                )
              ))}

              {/* Next */}
              <button
                onClick={() => gotoPage(page + 1)} disabled={page === totalPages}
                style={{ width:30, height:30, borderRadius:6, border:'1px solid #E5E7EB', background: page===totalPages?'#F9FAFB':'white', cursor: page===totalPages?'not-allowed':'pointer', display:'flex', alignItems:'center', justifyContent:'center', color: page===totalPages?'#D1D5DB':'#374151' }}
              >
                <ChevronRight size={14} />
              </button>
              {/* Last */}
              <button
                onClick={() => gotoPage(totalPages)} disabled={page === totalPages}
                style={{ width:30, height:30, borderRadius:6, border:'1px solid #E5E7EB', background: page===totalPages?'#F9FAFB':'white', cursor: page===totalPages?'not-allowed':'pointer', display:'flex', alignItems:'center', justifyContent:'center', color: page===totalPages?'#D1D5DB':'#374151' }}
              >
                <ChevronsRight size={14} />
              </button>
            </div>

            {/* Quick jump */}
            <div style={{ display:'flex', alignItems:'center', gap:6 }}>
              <span style={{ fontSize:12, color:'#6B7280' }}>Go to</span>
              <input
                type="number" min={1} max={totalPages}
                defaultValue={page}
                key={page}
                onBlur={e => gotoPage(Number(e.target.value))}
                onKeyDown={e => e.key === 'Enter' && gotoPage(Number(e.target.value))}
                style={{ width:48, padding:'4px 8px', border:'1px solid #D1D5DB', borderRadius:6, fontSize:12, textAlign:'center', outline:'none' }}
              />
            </div>
          </div>
        )}
      </div>

      {/* ── Tenant Detail Drawer ── */}
      {selectedTenantId && (
        <div
          onClick={() => setSelectedTenantId(null)}
          style={{ position:'fixed', top:0, left:0, width:'100vw', height:'100vh', background:'rgba(15,23,42,0.45)', backdropFilter:'blur(4px)', zIndex:1000, display:'flex', justifyContent:'flex-end' }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{ width:660, maxWidth:'95vw', height:'100vh', background:'white', boxShadow:'-4px 0 30px rgba(0,0,0,0.15)', display:'flex', flexDirection:'column', overflow:'hidden' }}
          >
            {/* Drawer Header */}
            <div style={{ padding:'20px 24px', borderBottom:'1px solid #E5E7EB', display:'flex', justifyContent:'space-between', alignItems:'center', background:'#FAFAFA' }}>
              <div>
                <h3 style={{ fontSize:17, fontWeight:800, color:'#111827' }}>
                  {detailsLoading ? 'Loading…' : tenantDetails?.tenant?.name || 'Customer Details'}
                </h3>
                {!detailsLoading && tenantDetails?.tenant && (
                  <p style={{ fontSize:12, color:'#6B7280', marginTop:3 }}>
                    {tenantDetails.tenant.domain} · <span style={{ fontWeight:700, color:'#4F46E5' }}>{tenantDetails.tenant.subscriptionPlan || 'Free'} Plan</span>
                  </p>
                )}
              </div>
              <button onClick={() => setSelectedTenantId(null)} style={{ background:'#F3F4F6', border:'none', width:32, height:32, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:'#6B7280' }}>
                <X size={15} />
              </button>
            </div>

            {/* Drawer Tabs */}
            {!detailsLoading && !detailsError && tenantDetails && (
              <div style={{ display:'flex', background:'#F9FAFB', borderBottom:'1px solid #E5E7EB', padding:'0 24px', overflowX:'auto' }}>
                {[
                  { id:'overview', label:'Overview' },
                  { id:'users',    label:`Users (${tenantDetails.users?.length || 0})` },
                  { id:'surveys',  label:`Surveys (${tenantDetails.surveys?.length || 0})` },
                  { id:'feedback', label:`Feedback (${tenantDetails.responses?.length || 0})` },
                  { id:'settings', label:'Alerts & Integrations' },
                ].map(tab => (
                  <button key={tab.id} onClick={() => setDetailsTab(tab.id)} style={{
                    padding:'13px 16px', border:'none', background:'none', fontSize:13, fontWeight:600, whiteSpace:'nowrap', cursor:'pointer', transition:'all 0.12s',
                    color:       detailsTab===tab.id ? '#4F46E5' : '#6B7280',
                    borderBottom:detailsTab===tab.id ? '2px solid #4F46E5' : '2px solid transparent',
                  }}>
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            {/* Drawer Content */}
            <div style={{ flex:1, overflowY:'auto', padding:24 }}>
              {detailsLoading && (
                <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:'100%', gap:14 }}>
                  <div style={{ width:36, height:36, border:'3px solid rgba(79,70,229,0.15)', borderTopColor:'#4F46E5', borderRadius:'50%', animation:'spin 1s linear infinite' }} />
                  <span style={{ fontSize:13, color:'#6B7280' }}>Fetching organization data…</span>
                </div>
              )}
              {detailsError && (
                <div style={{ textAlign:'center', padding:'48px 0' }}>
                  <AlertCircle size={36} color="#EF4444" style={{ margin:'0 auto 12px' }} />
                  <p style={{ fontSize:13, color:'#6B7280' }}>{detailsError}</p>
                </div>
              )}
              {!detailsLoading && !detailsError && tenantDetails && (<>
                {/* Overview */}
                {detailsTab === 'overview' && (
                  <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
                    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                      <div style={{ background:'#F8FAFC', border:'1px solid #E2E8F0', padding:16, borderRadius:12 }}>
                        <span style={{ fontSize:11, fontWeight:700, color:'#94A3B8', textTransform:'uppercase' }}>Monthly Revenue</span>
                        <h4 style={{ fontSize:22, fontWeight:800, color:'#059669', marginTop:4 }}>${(tenantDetails.tenant?.monthlyRevenue||0).toFixed(2)}</h4>
                      </div>
                      <div style={{ background:'#F8FAFC', border:'1px solid #E2E8F0', padding:16, borderRadius:12 }}>
                        <span style={{ fontSize:11, fontWeight:700, color:'#94A3B8', textTransform:'uppercase' }}>Subscription Tier</span>
                        <h4 style={{ fontSize:22, fontWeight:800, color:'#4F46E5', marginTop:4 }}>{tenantDetails.tenant?.subscriptionPlan||'Free'}</h4>
                      </div>
                    </div>
                    <div style={{ background:'white', border:'1px solid #E5E7EB', borderRadius:12, padding:20 }}>
                      <h4 style={{ fontSize:14, fontWeight:700, color:'#111827', marginBottom:14 }}>Usage Metrics</h4>
                      {[['Team Members',tenantDetails.users?.length||0],['Projects',tenantDetails.projects?.length||0],['Survey Campaigns',tenantDetails.surveys?.length||0],['Feedback Responses',tenantDetails.responses?.length||0]].map(([l,v],i,a) => (
                        <div key={l} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingBottom:i===a.length-1?0:12, borderBottom:i===a.length-1?'none':'1px solid #F3F4F6', marginBottom: i===a.length-1?0:12 }}>
                          <span style={{ fontSize:13, color:'#374151' }}>{l}</span>
                          <span style={{ fontSize:16, fontWeight:800, color:'#111827' }}>{v}</span>
                        </div>
                      ))}
                    </div>
                    <div style={{ background:'white', border:'1px solid #E5E7EB', borderRadius:12, padding:20 }}>
                      <h4 style={{ fontSize:14, fontWeight:700, color:'#111827', marginBottom:12 }}>Brand Colors</h4>
                      <div style={{ display:'flex', gap:20 }}>
                        {[['Primary',tenantDetails.tenant?.primaryColor||'#2563EB'],['Secondary',tenantDetails.tenant?.secondaryColor||'#7C3AED']].map(([l,v]) => (
                          <div key={l} style={{ display:'flex', alignItems:'center', gap:10 }}>
                            <div style={{ width:28, height:28, borderRadius:'50%', background:v, border:'1px solid #D1D5DB' }} />
                            <div><span style={{ fontSize:11, color:'#6B7280', display:'block' }}>{l}</span><code style={{ fontSize:12, fontWeight:700 }}>{v}</code></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Users */}
                {detailsTab === 'users' && (
                  <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                    {!tenantDetails.users?.length
                      ? <div style={{ textAlign:'center', color:'#9CA3AF', fontSize:13, padding:'40px 0' }}>No users found.</div>
                      : tenantDetails.users.map(u => (
                        <div key={u.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'11px 14px', background:'#F9FAFB', border:'1px solid #E5E7EB', borderRadius:10 }}>
                          <div style={{ width:34, height:34, borderRadius:'50%', background:'#E0E7FF', color:'#4F46E5', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:12, flexShrink:0 }}>
                            {u.name.split(' ').map(n=>n[0]).join('').toUpperCase()}
                          </div>
                          <div style={{ flex:1, minWidth:0 }}>
                            <div style={{ fontSize:13, fontWeight:700, color:'#111827' }}>{u.name}</div>
                            <div style={{ fontSize:11, color:'#6B7280', marginTop:2 }}>{u.email}</div>
                          </div>
                          <span style={{ fontSize:10, fontWeight:700, padding:'2px 8px', borderRadius:99, background:'#EEF2F6', color:'#475569', textTransform:'uppercase' }}>{u.role}</span>
                        </div>
                      ))
                    }
                  </div>
                )}

                {/* Surveys */}
                {detailsTab === 'surveys' && (
                  <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                    <div>
                      <h4 style={{ fontSize:13, fontWeight:700, color:'#374151', marginBottom:10 }}>Projects</h4>
                      {!tenantDetails.projects?.length
                        ? <div style={{ fontSize:12, color:'#9CA3AF', padding:10, border:'1px dashed #D1D5DB', borderRadius:8, textAlign:'center' }}>No projects.</div>
                        : tenantDetails.projects.map(p => (
                          <div key={p.id} style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 14px', background:'#F8FAFC', border:'1px solid #E2E8F0', borderRadius:9, marginBottom:7 }}>
                            <span style={{ fontSize:16 }}>💼</span>
                            <div><div style={{ fontSize:13, fontWeight:700, color:'#334155' }}>{p.name}</div><div style={{ fontSize:11, color:'#64748B' }}>{p.type}</div></div>
                          </div>
                        ))
                      }
                    </div>
                    <div>
                      <h4 style={{ fontSize:13, fontWeight:700, color:'#374151', marginBottom:10 }}>Survey Campaigns</h4>
                      {!tenantDetails.surveys?.length
                        ? <div style={{ fontSize:12, color:'#9CA3AF', padding:10, border:'1px dashed #D1D5DB', borderRadius:8, textAlign:'center' }}>No surveys.</div>
                        : tenantDetails.surveys.map(s => (
                          <div key={s.id} style={{ padding:'12px 16px', background:'white', border:'1px solid #E5E7EB', borderRadius:10, marginBottom:8 }}>
                            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                              <span style={{ fontSize:13, fontWeight:700, color:'#111827' }}>{s.title}</span>
                              <span style={{ fontSize:9, fontWeight:700, padding:'2px 6px', borderRadius:99, background:s.status==='Active'?'#D1FAE5':'#F3F4F6', color:s.status==='Active'?'#065F46':'#374151' }}>{s.status}</span>
                            </div>
                            <p style={{ fontSize:11, color:'#6B7280', marginTop:5, lineHeight:1.4 }}>{s.description}</p>
                          </div>
                        ))
                      }
                    </div>
                  </div>
                )}

                {/* Feedback */}
                {detailsTab === 'feedback' && (
                  <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                    {!tenantDetails.responses?.length
                      ? <div style={{ textAlign:'center', color:'#9CA3AF', fontSize:13, padding:'40px 0' }}>No responses yet.</div>
                      : tenantDetails.responses.map(r => {
                        const isPos = r.sentiment?.toLowerCase()==='positive'
                        const isNeg = r.sentiment?.toLowerCase()==='negative'
                        let respName = 'Anonymous'
                        try { const p=JSON.parse(r.respondentDetailsJson||'{}'); if(p.name) respName=p.name } catch(e) {}
                        return (
                          <div key={r.id} style={{ padding:'12px 16px', background:'#F8FAFC', border:'1px solid #E2E8F0', borderRadius:10 }}>
                            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                                <span style={{ fontSize:12, fontWeight:700, color:'#334155' }}>{respName}</span>
                                <span style={{ fontSize:9, fontWeight:700, padding:'2px 6px', borderRadius:99, background:isPos?'#D1FAE5':isNeg?'#FEE2E2':'#FEF3C7', color:isPos?'#065F46':isNeg?'#991B1B':'#92400E', textTransform:'uppercase' }}>{r.sentiment}</span>
                              </div>
                              <span style={{ fontSize:14, fontWeight:800, color:'#4F46E5' }}>Score: {r.score}</span>
                            </div>
                            <p style={{ fontSize:12, color:'#475569', lineHeight:1.5 }}>"{r.feedbackText}"</p>
                            <div style={{ fontSize:10, color:'#94A3B8', marginTop:6, textAlign:'right' }}>{new Date(r.createdAt).toLocaleDateString()}</div>
                          </div>
                        )
                      })
                    }
                  </div>
                )}

                {/* Alerts & Integrations */}
                {detailsTab === 'settings' && (
                  <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
                    <div>
                      <h4 style={{ fontSize:13, fontWeight:700, color:'#374151', marginBottom:10 }}>App Integrations</h4>
                      {!tenantDetails.integrations?.length
                        ? <div style={{ fontSize:12, color:'#9CA3AF', padding:10, border:'1px dashed #D1D5DB', borderRadius:8, textAlign:'center' }}>No integrations configured.</div>
                        : <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                            {tenantDetails.integrations.map(i => (
                              <div key={i.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 14px', background:'#F9FAFB', border:'1px solid #E5E7EB', borderRadius:9 }}>
                                <span style={{ fontSize:12, fontWeight:600, color:'#374151' }}>{i.name}</span>
                                <span style={{ fontSize:9, fontWeight:700, padding:'2px 6px', borderRadius:99, background:i.connected?'#D1FAE5':'#F3F4F6', color:i.connected?'#065F46':'#374151' }}>{i.connected?'Connected':'Offline'}</span>
                              </div>
                            ))}
                          </div>
                      }
                    </div>
                    <div>
                      <h4 style={{ fontSize:13, fontWeight:700, color:'#374151', marginBottom:10 }}>Alert Rules</h4>
                      {!tenantDetails.alertRules?.length
                        ? <div style={{ fontSize:12, color:'#9CA3AF', padding:10, border:'1px dashed #D1D5DB', borderRadius:8, textAlign:'center' }}>No alert rules configured.</div>
                        : tenantDetails.alertRules.map(rule => (
                          <div key={rule.id} style={{ padding:'11px 14px', background:'white', border:'1px solid #E5E7EB', borderRadius:9, display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                            <div>
                              <div style={{ fontSize:13, fontWeight:700, color:'#111827' }}>{rule.name}</div>
                              <div style={{ fontSize:11, color:'#6B7280', marginTop:3 }}>Triggers when <strong style={{ color:'#4F46E5' }}>{rule.metric}</strong> {rule.condition?.toLowerCase()} {rule.threshold}</div>
                            </div>
                            <span style={{ fontSize:9, fontWeight:700, padding:'2px 6px', borderRadius:99, background:rule.status==='active'?'#E0F2FE':'#F3F4F6', color:rule.status==='active'?'#0369A1':'#374151', textTransform:'uppercase' }}>{rule.status}</span>
                          </div>
                        ))
                      }
                    </div>
                  </div>
                )}
              </>)}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
