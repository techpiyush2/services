import { useState, useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'
import { api } from '../../lib/api'

export default function AppShell() {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()

  // Setup authentication guard check on mount
  useEffect(() => {
    const user = api.auth.getCurrentUser()
    if (!user) {
      navigate('/login')
    }
  }, [navigate])

  const currentUser = api.auth.getCurrentUser()
  const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN'

  const themeStyles = isSuperAdmin ? {
    '--primary': '#155DFC',
    '--primary-hover': '#1146E5',
    '--primary-shadow': 'rgba(21, 93, 252, 0.3)',
    '--primary-light': 'rgba(21, 93, 252, 0.08)'
  } : {
    '--primary': '#155DFC',
    '--primary-hover': '#1146E5',
    '--primary-shadow': 'rgba(21, 93, 252, 0.3)',
    '--primary-light': 'rgba(21, 93, 252, 0.08)'
  };

  return (
    <div className="app-shell" style={themeStyles}>
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="main-content" style={{ marginLeft: collapsed ? 72 : 256, transition: 'margin-left 0.2s cubic-bezier(0.4, 0, 0.2, 1)' }}>
        <Header />
        <main className="page-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
