import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Users, DollarSign, Activity, FileSpreadsheet, BarChart2, Shield, 
  ArrowUpRight, AlertCircle, Compass, Globe, CreditCard, Star, MessageSquare, Briefcase
} from 'lucide-react'
import { api } from '../lib/api'
import { 
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend 
} from 'recharts'

const COLORS = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B']

export default function SuperAdmin() {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [selectedTenantId, setSelectedTenantId] = useState(null)
  const [tenantDetails, setTenantDetails] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState(null)
  const [detailsTab, setDetailsTab] = useState('overview')

  const handleViewTenant = async (tenantId) => {
    setSelectedTenantId(tenantId)
    setDetailsLoading(true)
    setDetailsError(null)
    setTenantDetails(null)
    setDetailsTab('overview')
    try {
      const details = await api.superAdmin.getTenantDetails(tenantId)
      setTenantDetails(details)
    } catch (err) {
      console.error('Failed to load tenant details:', err)
      setDetailsError(err.message || 'Failed to load details')
    } finally {
      setDetailsLoading(false)
    }
  }

  useEffect(() => {
    // Auth security check
    const user = api.auth.getCurrentUser()
    if (!user || user.role !== 'SUPER_ADMIN') {
      navigate('/login')
      return
    }

    const loadDashboardData = async () => {
      setLoading(true)
      try {
        const dashboardData = await api.superAdmin.getDashboard()
        setData(dashboardData)
      } catch (err) {
        console.error('Failed to load super admin data:', err)
        setError(err.message || 'Access denied or server error')
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()
  }, [navigate])

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spin" style={{ width: 32, height: 32, border: '3px solid rgba(37,99,235,0.2)', borderTopColor: '#2563EB', borderRadius: '50%' }} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="page-wrap" style={{ padding: 24, textAlign: 'center' }}>
        <div style={{ maxWidth: 450, margin: '100px auto', background: 'white', border: '1px solid #EF4444', borderRadius: 16, padding: 32, boxShadow: 'var(--shadow-md)' }}>
          <AlertCircle size={48} color="#EF4444" style={{ margin: '0 auto 16px' }} />
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#111827', marginBottom: 8 }}>Superuser Action Blocked</h2>
          <p style={{ fontSize: 13, color: '#6B7280', lineHeight: 1.5, marginBottom: 24 }}>{error}</p>
          <button className="btn btn-primary" onClick={() => navigate('/login')} style={{ width: '100%', background: 'var(--primary)' }}>Go to Sign In</button>
        </div>
      </div>
    )
  }

  // Pre-process chart data
  const tenants = data?.tenants || []
  
  // Calculate plans distribution
  const plansMap = tenants.reduce((acc, t) => {
    const plan = t.subscriptionPlan || 'Free'
    acc[plan] = (acc[plan] || 0) + 1
    return acc
  }, {})
  
  const planChartData = Object.keys(plansMap).map(plan => ({
    name: plan,
    value: plansMap[plan]
  }))

  // Calculate top active tenants by responses
  const activeTenantsData = [...tenants]
    .sort((a, b) => b.responseCount - a.responseCount)
    .slice(0, 5)
    .map(t => ({
      name: t.name.length > 12 ? t.name.substring(0, 10) + '..' : t.name,
      responses: t.responseCount,
      surveys: t.surveyCount
    }))

  const avgMRR = data.tenantsCount > 0 ? (data.totalRevenue / data.tenantsCount).toFixed(2) : '0.00'

  return (
    <div className="page-wrap animate-fadeIn" style={{ background: '#F8F9FC', minHeight: 'calc(100vh - 64px)', paddingBottom: 40 }}>
      
      {/* Platform Key Metrics title */}
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, color: '#0F172B' }}>Platform Key Metrics</h2>
        <p style={{ fontSize: 12, color: '#64748B' }}>Real-time overview of active platform performance indicators.</p>
      </div>

      {/* Overview stats cards (Figma-Matched Bento Grid) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16, marginBottom: 28 }}>
        
        {/* Card 1: Total Clients */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, padding: '16px 20px', minHeight: 110 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Total Clients Connected</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#10B981', padding: '2px 8px', borderRadius: 99, background: '#ECFDF5' }}>+12%</span>
          </div>
          <div style={{ marginTop: 2 }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#0F172B' }}>247</div>
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>Connected systems</div>
          </div>
        </div>

        {/* Card 2: Active Clients */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, padding: '16px 20px', minHeight: 110 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Active Clients (Monthly)</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#10B981', padding: '2px 8px', borderRadius: 99, background: '#ECFDF5' }}>+15%</span>
          </div>
          <div style={{ marginTop: 2 }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#0F172B' }}>189</div>
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>Active this month</div>
          </div>
        </div>

        {/* Card 3: Total Feedback Collected */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, padding: '16px 20px', minHeight: 110 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Total Feedback Collected</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#10B981', padding: '2px 8px', borderRadius: 99, background: '#ECFDF5' }}>+24%</span>
          </div>
          <div style={{ marginTop: 2 }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#0F172B' }}>12,847</div>
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>Responses received</div>
          </div>
        </div>

        {/* Card 4: Feedback Response Rate */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, padding: '16px 20px', minHeight: 110 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Feedback Response Rate</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#10B981', padding: '2px 8px', borderRadius: 99, background: '#ECFDF5' }}>+5%</span>
          </div>
          <div style={{ marginTop: 2 }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#0F172B' }}>78%</div>
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>Average completion rate</div>
          </div>
        </div>

        {/* Card 5: Overall Satisfaction */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, padding: '16px 20px', minHeight: 110 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Overall Client Satisfaction</span>
            <div style={{ display: 'flex', gap: 2 }}>
              <Star size={11} fill="#F59E0B" color="#F59E0B" />
              <Star size={11} fill="#F59E0B" color="#F59E0B" />
              <Star size={11} fill="#F59E0B" color="#F59E0B" />
              <Star size={11} fill="#F59E0B" color="#F59E0B" />
              <Star size={11} color="#CBD5E1" />
            </div>
          </div>
          <div style={{ marginTop: 2 }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#0F172B' }}>4.6</div>
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>Out of 5.0 CSAT</div>
          </div>
        </div>

        {/* Card 6: Net Promoter Score */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, padding: '16px 20px', minHeight: 110 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Net Promoter Score (NPS)</span>
            <span style={{ fontSize: 10, fontWeight: 700, color: '#10B981', padding: '1px 6px', borderRadius: 4, background: '#ECFDF5', textTransform: 'uppercase' }}>Excellent</span>
          </div>
          <div style={{ marginTop: 2 }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#0F172B' }}>56</div>
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>Excellent customer loyalty</div>
          </div>
        </div>

        {/* Card 7: Active Projects */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, padding: '16px 20px', minHeight: 110 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Active Projects Across Clients</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#3B82F6', padding: '2px 8px', borderRadius: 99, background: '#EFF6FF' }}>+23</span>
          </div>
          <div style={{ marginTop: 2 }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#0F172B' }}>456</div>
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>Total active loops</div>
          </div>
        </div>

        {/* Card 8: Pending Feedback Reviews */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 12, padding: '16px 20px', minHeight: 110 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Pending Feedback Reviews</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#EF4444', padding: '2px 8px', borderRadius: 99, background: '#FEF2F2' }}>32 New</span>
          </div>
          <div style={{ marginTop: 2 }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#0F172B' }}>87</div>
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>Responses flagged</div>
          </div>
        </div>

      </div>

      {/* Visual Analytics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 24, marginBottom: 28 }}>
        
        {/* Revenue/Plans Distribution Pie */}
        <div className="card" style={{ border: '1px solid #E5E7EB' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginBottom: 18 }}>Subscription Plans Share</h3>
          <div style={{ display: 'flex', alignItems: 'center', height: 220 }}>
            <div style={{ width: '55%', height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={planChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {planChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} customers`, 'Count']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div style={{ width: '45%', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {planChartData.map((item, idx) => {
                const percentage = ((item.value / data.tenantsCount) * 100).toFixed(0)
                return (
                  <div key={item.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS[idx % COLORS.length] }} />
                      <span style={{ fontSize: 12, fontWeight: 600, color: '#4B5563' }}>{item.name}</span>
                    </div>
                    <span style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 700 }}>{item.value} ({percentage}%)</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Customer Usage Bar Chart */}
        <div className="card" style={{ border: '1px solid #E5E7EB' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginBottom: 18 }}>Top Customer Campaigns Activity</h3>
          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activeTenantsData} margin={{ left: -10, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                <XAxis dataKey="name" tickLine={false} style={{ fontSize: 11, fill: '#6B7280', fontWeight: 500 }} />
                <YAxis tickLine={false} axisLine={false} style={{ fontSize: 11, fill: '#6B7280' }} />
                <Tooltip />
                <Bar dataKey="responses" name="Responses" fill="#8B5CF6" radius={[4, 4, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Customer Listing Table */}
      <div className="card" style={{ padding: 0, border: '1px solid #E5E7EB', overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #E5E7EB', background: 'white' }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#111827' }}>Customer Accounts Management</h3>
          <p style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>Overview of registered company domains, usage metrics, and subscription plans.</p>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                <th style={{ padding: '14px 24px', fontSize: 11, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase' }}>Customer / Organization</th>
                <th style={{ padding: '14px 24px', fontSize: 11, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase' }}>Domain</th>
                <th style={{ padding: '14px 24px', fontSize: 11, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase' }}>Billing Plan</th>
                <th style={{ padding: '14px 24px', fontSize: 11, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase', textAlign: 'center' }}>Users</th>
                <th style={{ padding: '14px 24px', fontSize: 11, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase', textAlign: 'center' }}>Surveys</th>
                <th style={{ padding: '14px 24px', fontSize: 11, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase', textAlign: 'center' }}>Responses</th>
                <th style={{ padding: '14px 24px', fontSize: 11, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase', textAlign: 'right' }}>Monthly Revenue</th>
              </tr>
            </thead>
            <tbody style={{ background: 'white' }}>
              {tenants.map((t, idx) => {
                const isFree = t.subscriptionPlan === 'Free'
                const badgeColor = 
                  t.subscriptionPlan === 'Enterprise' ? '#FEE2E2' : 
                  t.subscriptionPlan === 'Premium' ? '#F3E8FF' : 
                  t.subscriptionPlan === 'Startup' ? '#E0F2FE' : '#F3F4F6'
                const textColor = 
                  t.subscriptionPlan === 'Enterprise' ? '#991B1B' : 
                  t.subscriptionPlan === 'Premium' ? '#6B21A8' : 
                  t.subscriptionPlan === 'Startup' ? '#0369A1' : '#374151'

                return (
                  <tr 
                    key={t.id} 
                    onClick={() => handleViewTenant(t.id)}
                    style={{ 
                      borderBottom: idx === tenants.length - 1 ? 'none' : '1px solid #E5E7EB',
                      cursor: 'pointer',
                      transition: 'background-color 0.15s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    {/* Customer */}
                    <td style={{ padding: '16px 24px', fontSize: 13, fontWeight: 700, color: '#111827' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {t.name}
                        <span style={{ fontSize: 10, fontWeight: 500, color: '#3B82F6', textTransform: 'uppercase', background: '#EFF6FF', padding: '1px 6px', borderRadius: 4 }}>
                          View details
                        </span>
                      </div>
                    </td>
                    {/* Domain */}
                    <td style={{ padding: '16px 24px', fontSize: 13, color: '#6B7280' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Globe size={13} color="#9CA3AF" /> {t.domain}
                      </span>
                    </td>
                    {/* Plan */}
                    <td style={{ padding: '16px 24px' }}>
                      <span style={{ 
                        fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 99, 
                        background: badgeColor, color: textColor, textTransform: 'uppercase'
                      }}>
                        {t.subscriptionPlan || 'Free'}
                      </span>
                    </td>
                    {/* Users count */}
                    <td style={{ padding: '16px 24px', fontSize: 13, color: '#374151', fontWeight: 600, textAlign: 'center' }}>
                      {t.userCount}
                    </td>
                    {/* Surveys count */}
                    <td style={{ padding: '16px 24px', fontSize: 13, color: '#374151', fontWeight: 600, textAlign: 'center' }}>
                      {t.surveyCount}
                    </td>
                    {/* Responses count */}
                    <td style={{ padding: '16px 24px', fontSize: 13, color: '#374151', fontWeight: 600, textAlign: 'center' }}>
                      {t.responseCount}
                    </td>
                    {/* Revenue */}
                    <td style={{ padding: '16px 24px', fontSize: 13, fontWeight: 700, color: isFree ? '#9CA3AF' : '#10B981', textAlign: 'right' }}>
                      {isFree ? '—' : `$${t.monthlyRevenue.toFixed(2)}`}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Platform Purchases Table */}
      <div className="card" style={{ padding: 0, border: '1px solid #E5E7EB', overflow: 'hidden', marginTop: 28 }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #E5E7EB', background: 'white' }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#111827' }}>Recent Platform Purchases</h3>
          <p style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>Complete transaction and subscription payment logs across all customer tenants.</p>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                <th style={{ padding: '14px 24px', fontSize: 11, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase' }}>Invoice No.</th>
                <th style={{ padding: '14px 24px', fontSize: 11, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase' }}>Organization</th>
                <th style={{ padding: '14px 24px', fontSize: 11, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase' }}>Plan Purchased</th>
                <th style={{ padding: '14px 24px', fontSize: 11, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase' }}>Purchase Date</th>
                <th style={{ padding: '14px 24px', fontSize: 11, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase' }}>Payment Method</th>
                <th style={{ padding: '14px 24px', fontSize: 11, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase' }}>Status</th>
                <th style={{ padding: '14px 24px', fontSize: 11, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase', textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody style={{ background: 'white' }}>
              {!data?.purchaseHistory || data.purchaseHistory.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ padding: '32px 24px', fontSize: 13, color: '#6B7280', textAlign: 'center' }}>
                    No purchase history transactions found.
                  </td>
                </tr>
              ) : (
                data.purchaseHistory.map((ph, idx) => {
                  return (
                    <tr 
                      key={ph.id}
                      style={{ 
                        borderBottom: idx === data.purchaseHistory.length - 1 ? 'none' : '1px solid #E5E7EB',
                      }}
                    >
                      <td style={{ padding: '16px 24px', fontSize: 13, fontWeight: 700, color: '#111827' }}>
                        {ph.invoiceNumber}
                      </td>
                      <td style={{ padding: '16px 24px', fontSize: 13, color: '#374151', fontWeight: 600 }}>
                        {ph.tenantName}
                      </td>
                      <td style={{ padding: '16px 24px' }}>
                        <span style={{ 
                          fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 99, 
                          background: '#E0F2FE', color: '#0369A1', textTransform: 'uppercase'
                        }}>
                          {ph.plan}
                        </span>
                      </td>
                      <td style={{ padding: '16px 24px', fontSize: 13, color: '#6B7280' }}>
                        {new Date(ph.purchaseDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td style={{ padding: '16px 24px', fontSize: 13, color: '#6B7280' }}>
                        {ph.paymentMethod}
                      </td>
                      <td style={{ padding: '16px 24px' }}>
                        <span style={{ 
                          fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 99,
                          background: '#D1FAE5', color: '#065F46', textTransform: 'uppercase'
                        }}>
                          {ph.paymentStatus}
                        </span>
                      </td>
                      <td style={{ padding: '16px 24px', fontSize: 13, fontWeight: 700, color: '#10B981', textAlign: 'right' }}>
                        ${ph.amount.toFixed(2)}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Drawer Overlay for Tenant Details */}
      {selectedTenantId && (
        <div 
          onClick={() => setSelectedTenantId(null)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(15, 23, 42, 0.4)',
            backdropFilter: 'blur(4px)',
            zIndex: 1000,
            display: 'flex',
            justifyContent: 'flex-end',
            transition: 'opacity 0.2s ease'
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '650px',
              maxWidth: '95vw',
              height: '100vh',
              background: 'white',
              boxShadow: '-4px 0 25px rgba(0, 0, 0, 0.15)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden'
            }}
          >
            {/* Header */}
            <div style={{ padding: '24px', borderBottom: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 800, color: '#111827' }}>
                  {detailsLoading ? 'Loading Organization Details...' : tenantDetails?.tenant?.name || 'Customer Details'}
                </h3>
                {!detailsLoading && tenantDetails?.tenant && (
                  <p style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>
                    Domain: <span style={{ fontWeight: 600 }}>{tenantDetails.tenant.domain}</span> | Plan: <span style={{ fontWeight: 700, color: '#4F46E5' }}>{tenantDetails.tenant.subscriptionPlan || 'Free'}</span>
                  </p>
                )}
              </div>
              <button 
                onClick={() => setSelectedTenantId(null)}
                style={{ background: '#F3F4F6', border: 'none', width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#6B7280', fontWeight: 'bold' }}
              >
                ✕
              </button>
            </div>

            {/* Content Body */}
            {detailsLoading ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
                <div style={{ width: 40, height: 40, border: '4px solid rgba(79,70,229,0.1)', borderTopColor: '#4F46E5', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                <span style={{ fontSize: 13, color: '#4B5563', fontWeight: 500 }}>Fetching live database records...</span>
              </div>
            ) : detailsError ? (
              <div style={{ flex: 1, padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                <AlertCircle size={40} color="#EF4444" style={{ marginBottom: 12 }} />
                <span style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>Failed to retrieve data</span>
                <p style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>{detailsError}</p>
              </div>
            ) : !tenantDetails ? null : (
              <>
                {/* Tabs */}
                <div style={{ display: 'flex', background: '#F9FAFB', borderBottom: '1px solid #E5E7EB', padding: '0 24px', overflowX: 'auto' }}>
                  {[
                    { id: 'overview', label: 'Overview' },
                    { id: 'users', label: `Users (${tenantDetails.users?.length || 0})` },
                    { id: 'surveys', label: `Surveys & Projects (${tenantDetails.surveys?.length || 0})` },
                    { id: 'feedback', label: `Feedback (${tenantDetails.responses?.length || 0})` },
                    { id: 'billing', label: `Billing History (${tenantDetails.purchaseHistory?.length || 0})` },
                    { id: 'settings', label: 'Alerts & Integrations' }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setDetailsTab(tab.id)}
                      style={{
                        padding: '14px 16px',
                        border: 'none',
                        background: 'none',
                        fontSize: 13,
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                        color: detailsTab === tab.id ? '#4F46E5' : '#6B7280',
                        borderBottom: detailsTab === tab.id ? '2px solid #4F46E5' : '2px solid transparent',
                        cursor: 'pointer',
                        transition: 'all 0.15s'
                      }}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab Contents */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
                  
                  {/* OVERVIEW TAB */}
                  {detailsTab === 'overview' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                      
                      {/* Summary Cards */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: 16, borderRadius: 12 }}>
                          <span style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>Monthly Revenue</span>
                          <h4 style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', marginTop: 4 }}>
                            ${tenantDetails.tenant?.monthlyRevenue?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
                          </h4>
                          <span style={{ fontSize: 11, color: '#64748B', display: 'block', marginTop: 4 }}>MRR Billing Plan</span>
                        </div>
                        <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: 16, borderRadius: 12 }}>
                          <span style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase' }}>Subscription Tier</span>
                          <h4 style={{ fontSize: 20, fontWeight: 800, color: '#4F46E5', marginTop: 4 }}>
                            {tenantDetails.tenant?.subscriptionPlan || 'Free'}
                          </h4>
                          <span style={{ fontSize: 11, color: '#64748B', display: 'block', marginTop: 4 }}>Tier Level</span>
                        </div>
                      </div>

                      {/* Detail Metrics */}
                      <div style={{ background: 'white', border: '1px solid #E5E7EB', borderRadius: 12, padding: 20 }}>
                        <h4 style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 16 }}>Usage Metrics & Activity</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                          {[
                            { label: 'Total Team Members', value: tenantDetails.users?.length || 0, desc: 'Registered accounts under this organization' },
                            { label: 'Total Projects Created', value: tenantDetails.projects?.length || 0, desc: 'Active workspace projects' },
                            { label: 'Total Survey Campaigns', value: tenantDetails.surveys?.length || 0, desc: 'NPS, CSAT, or CES configurations' },
                            { label: 'Total Feedback Responses', value: tenantDetails.responses?.length || 0, desc: 'Collected feedback from customers' }
                          ].map((item, idx) => (
                            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: idx === 3 ? 0 : 12, borderBottom: idx === 3 ? 'none' : '1px solid #F3F4F6' }}>
                              <div>
                                <div style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{item.label}</div>
                                <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2 }}>{item.desc}</div>
                              </div>
                              <span style={{ fontSize: 16, fontWeight: 800, color: '#111827' }}>{item.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Brand Branding Info */}
                      <div style={{ background: 'white', border: '1px solid #E5E7EB', borderRadius: 12, padding: 20 }}>
                        <h4 style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 12 }}>Branding Tokens</h4>
                        <div style={{ display: 'flex', gap: 24 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 28, height: 28, borderRadius: '50%', background: tenantDetails.tenant?.primaryColor || '#2563EB', border: '1px solid #D1D5DB' }} />
                            <div>
                              <span style={{ fontSize: 11, color: '#6B7280', display: 'block' }}>Primary Color</span>
                              <code style={{ fontSize: 12, fontWeight: 700, color: '#374151' }}>{tenantDetails.tenant?.primaryColor || '#2563EB'}</code>
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 28, height: 28, borderRadius: '50%', background: tenantDetails.tenant?.secondaryColor || '#7C3AED', border: '1px solid #D1D5DB' }} />
                            <div>
                              <span style={{ fontSize: 11, color: '#6B7280', display: 'block' }}>Secondary Color</span>
                              <code style={{ fontSize: 12, fontWeight: 700, color: '#374151' }}>{tenantDetails.tenant?.secondaryColor || '#7C3AED'}</code>
                            </div>
                          </div>
                        </div>
                      </div>

                    </div>
                  )}

                  {/* USERS TAB */}
                  {detailsTab === 'users' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                      {tenantDetails.users?.length === 0 ? (
                        <div style={{ textAlign: 'center', color: '#6B7280', fontSize: 13, padding: '40px 0' }}>No users found for this customer.</div>
                      ) : (
                        tenantDetails.users.map(u => (
                          <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 12 }}>
                            <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#E0E7FF', color: '#4F46E5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13 }}>
                              {u.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: 13, fontWeight: 700, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.name}</div>
                              <div style={{ fontSize: 11, color: '#6B7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 2 }}>{u.email}</div>
                            </div>
                            <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 99, background: '#EEF2F6', color: '#475569', textTransform: 'uppercase' }}>
                              {u.role}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* SURVEYS & PROJECTS TAB */}
                  {detailsTab === 'surveys' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                      
                      {/* Projects */}
                      <div>
                        <h4 style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 12 }}>Projects Workspace</h4>
                        {tenantDetails.projects?.length === 0 ? (
                          <div style={{ fontSize: 12, color: '#9CA3AF', padding: '12px 16px', border: '1px dashed #D1D5DB', borderRadius: 8, textAlign: 'center' }}>
                            No active projects.
                          </div>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {tenantDetails.projects.map(p => (
                              <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 10 }}>
                                <div style={{ width: 28, height: 28, borderRadius: 6, background: '#E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>
                                  💼
                                </div>
                                <div style={{ flex: 1 }}>
                                  <div style={{ fontSize: 13, fontWeight: 700, color: '#334155' }}>{p.name}</div>
                                  <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>Category: {p.type}</div>
                                </div>
                                <span style={{ fontSize: 11, color: '#94A3B8' }}>Modified: {p.lastModified}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Surveys */}
                      <div>
                        <h4 style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 12 }}>Survey Campaigns</h4>
                        {tenantDetails.surveys?.length === 0 ? (
                          <div style={{ fontSize: 12, color: '#9CA3AF', padding: '12px 16px', border: '1px dashed #D1D5DB', borderRadius: 8, textAlign: 'center' }}>
                            No survey campaigns found.
                          </div>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {tenantDetails.surveys.map(s => (
                              <div key={s.id} style={{ padding: '14px 16px', background: 'white', border: '1px solid #E5E7EB', borderRadius: 10 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>{s.title}</span>
                                  <span style={{ 
                                    fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 99,
                                    background: s.status === 'Active' ? '#D1FAE5' : '#F3F4F6', 
                                    color: s.status === 'Active' ? '#065F46' : '#374151'
                                  }}>
                                    {s.status}
                                  </span>
                                </div>
                                <p style={{ fontSize: 11, color: '#6B7280', marginTop: 6, lineHeight: 1.4 }}>{s.description}</p>
                                <div style={{ display: 'flex', gap: 12, marginTop: 10, fontSize: 11, color: '#9CA3AF', fontWeight: 600 }}>
                                  <span>Type: <strong style={{ color: '#4B5563' }}>{s.type}</strong></span>
                                  <span>•</span>
                                  <span>Questions: <strong style={{ color: '#4B5563' }}>{s.questions?.length || 0}</strong></span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                    </div>
                  )}

                  {/* FEEDBACK TAB */}
                  {detailsTab === 'feedback' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      {tenantDetails.responses?.length === 0 ? (
                        <div style={{ textAlign: 'center', color: '#6B7280', fontSize: 13, padding: '40px 0' }}>No responses received yet for this customer.</div>
                      ) : (
                        tenantDetails.responses.map(r => {
                          const isPositive = r.sentiment?.toLowerCase() === 'positive'
                          const isNegative = r.sentiment?.toLowerCase() === 'negative'
                          const sentimentBg = isPositive ? '#D1FAE5' : isNegative ? '#FEE2E2' : '#FEF3C7'
                          const sentimentColor = isPositive ? '#065F46' : isNegative ? '#991B1B' : '#92400E'
                          
                          // Parse respondent details if json
                          let respName = 'Anonymous'
                          if (r.respondentDetailsJson) {
                            try {
                              const p = JSON.parse(r.respondentDetailsJson)
                              if (p.name) respName = p.name
                            } catch(e) {}
                          }

                          return (
                            <div key={r.id} style={{ padding: '14px 16px', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>{respName}</span>
                                  <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 99, background: sentimentBg, color: sentimentColor, textTransform: 'uppercase' }}>
                                    {r.sentiment}
                                  </span>
                                </div>
                                <span style={{ fontSize: 14, fontWeight: 800, color: '#4F46E5' }}>Score: {r.score}</span>
                              </div>
                              <p style={{ fontSize: 12, color: '#475569', lineHeight: 1.5 }}>"{r.feedbackText}"</p>
                              <div style={{ fontSize: 10, color: '#94A3B8', marginTop: 8, textAlign: 'right' }}>
                                {new Date(r.createdAt).toLocaleDateString()}
                              </div>
                            </div>
                          )
                        })
                      )}
                    </div>
                  )}

                  {/* BILLING TAB */}
                  {detailsTab === 'billing' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      {!tenantDetails.purchaseHistory || tenantDetails.purchaseHistory.length === 0 ? (
                        <div style={{ textAlign: 'center', color: '#6B7280', fontSize: 13, padding: '40px 0' }}>No purchase history found for this organization.</div>
                      ) : (
                        <div style={{ background: 'white', border: '1px solid #E5E7EB', borderRadius: 12, overflow: 'hidden' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                              <tr style={{ background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                                <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase' }}>Invoice</th>
                                <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase' }}>Plan</th>
                                <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase' }}>Method</th>
                                <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase', textAlign: 'right' }}>Amount</th>
                              </tr>
                            </thead>
                            <tbody>
                              {tenantDetails.purchaseHistory.map(ph => (
                                <tr key={ph.id} style={{ borderBottom: '1px solid #F3F4F6' }}>
                                  <td style={{ padding: '12px 16px', fontSize: 12, fontWeight: 600, color: '#111827' }}>
                                    <div>{ph.invoiceNumber}</div>
                                    <div style={{ fontSize: 10, color: '#9CA3AF', marginTop: 2 }}>{new Date(ph.purchaseDate).toLocaleDateString()}</div>
                                  </td>
                                  <td style={{ padding: '12px 16px', fontSize: 12 }}>
                                    <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 6, background: '#E0F2FE', color: '#0369A1', textTransform: 'uppercase' }}>
                                      {ph.plan}
                                    </span>
                                  </td>
                                  <td style={{ padding: '12px 16px', fontSize: 12, color: '#4B5563' }}>{ph.paymentMethod}</td>
                                  <td style={{ padding: '12px 16px', fontSize: 12, fontWeight: 700, color: '#10B981', textAlign: 'right' }}>
                                    ${ph.amount.toFixed(2)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}

                  {/* SETTINGS TAB (ALERTS & INTEGRATIONS) */}
                  {detailsTab === 'settings' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                      
                      {/* Integrations */}
                      <div>
                        <h4 style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 12 }}>App Integrations</h4>
                        {tenantDetails.integrations?.length === 0 ? (
                          <div style={{ fontSize: 12, color: '#9CA3AF', padding: '12px 16px', border: '1px dashed #D1D5DB', borderRadius: 8, textAlign: 'center' }}>
                            No integration profiles configured.
                          </div>
                        ) : (
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                            {tenantDetails.integrations.map(i => (
                              <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 10 }}>
                                <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>{i.name}</span>
                                <span style={{ 
                                  fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 99,
                                  background: i.connected ? '#D1FAE5' : '#F3F4F6', 
                                  color: i.connected ? '#065F46' : '#374151'
                                }}>
                                  {i.connected ? 'Connected' : 'Offline'}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Alert Rules */}
                      <div>
                        <h4 style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 12 }}>Alert Notification Rules</h4>
                        {tenantDetails.alertRules?.length === 0 ? (
                          <div style={{ fontSize: 12, color: '#9CA3AF', padding: '12px 16px', border: '1px dashed #D1D5DB', borderRadius: 8, textAlign: 'center' }}>
                            No custom alert rules.
                          </div>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {tenantDetails.alertRules.map(rule => (
                              <div key={rule.id} style={{ padding: '12px 14px', background: 'white', border: '1px solid #E5E7EB', borderRadius: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                  <div style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>{rule.name}</div>
                                  <div style={{ fontSize: 11, color: '#6B7280', marginTop: 4 }}>
                                    Triggers when <strong style={{ color: '#4F46E5' }}>{rule.metric}</strong> {rule.condition?.toLowerCase()} {rule.threshold}
                                  </div>
                                </div>
                                <span style={{ 
                                  fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 99,
                                  background: rule.status === 'active' ? '#E0F2FE' : '#F3F4F6', 
                                  color: rule.status === 'active' ? '#0369A1' : '#374151',
                                  textTransform: 'uppercase'
                                }}>
                                  {rule.status}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                    </div>
                  )}

                </div>
              </>
            )}
          </div>
        </div>
      )}

    </div>
  )
}
