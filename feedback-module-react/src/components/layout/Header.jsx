import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, Search, Settings, LogOut, X } from 'lucide-react'
import { api } from '../../lib/api'

const titles = {
  '/superadmin': { title: 'Platform Control Center', sub: 'Last updated: 03 Jul 2026' },
}

const notifs = [
  { id: 1, text: 'New detractor: James Patel (NPS 3)',             time: '2h ago',  unread: true  },
  { id: 2, text: 'Survey "Q4 CSAT" reached 500 responses',         time: '4h ago',  unread: true  },
  { id: 3, text: 'Alert triggered: Negative sentiment spike',      time: '6h ago',  unread: true  },
  { id: 4, text: 'Monthly report generated and ready to download', time: '1d ago',  unread: false },
]

export default function Header() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [showNotif, setShowNotif] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const currentUser = api.auth.getCurrentUser()
  const unread = notifs.filter(n => n.unread).length

  // Generate initials (e.g. "Sarah Connor" -> "SC")
  const initials = currentUser?.name
    ? currentUser.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'SC'

  const handleLogout = () => {
    api.auth.logout()
    navigate('/login')
  }

  const showTitle = pathname === '/superadmin'
  const page = titles[pathname] || { title: 'Platform Control Center', sub: 'Last updated: 03 Jul 2026' }

  return (
    <header className="header" style={{ height: 72, borderBottom: '1px solid var(--gray-200)', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', position: 'sticky', top: 0, zIndex: 100, boxShadow: 'none' }}>

      {/* Left: Search or Title */}
      {showTitle ? (
        <div>
          <div className="header-title" style={{ fontSize: 20, fontWeight: 700, color: 'var(--gray-900)' }}>{page.title}</div>
          {page.sub && <div className="header-sub" style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 2 }}>{page.sub}</div>}
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', flex: 1, maxWidth: 360 }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ width: '100%', padding: '10px 16px 10px 40px', borderRadius: 99, border: '1px solid var(--gray-200)', background: '#F9FAFB', fontSize: 14, color: 'var(--gray-700)', outline: 'none', transition: 'all 0.15s ease' }}
              onFocus={e => { e.target.style.background = 'white'; e.target.style.borderColor = 'var(--primary)'; e.target.style.boxShadow = '0 0 0 3px var(--primary-shadow)'; }}
              onBlur={e => { e.target.style.background = '#F9FAFB'; e.target.style.borderColor = 'var(--gray-200)'; e.target.style.boxShadow = 'none'; }}
            />
          </div>
        </div>
      )}

      {/* Right: Notifications + Avatar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>

        {/* Notifications Bell */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowNotif(v => !v)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-500)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 6, position: 'relative' }}
          >
            <Bell size={20} />
            {unread > 0 && <span style={{ position: 'absolute', top: 4, right: 4, width: 7, height: 7, borderRadius: '50%', background: 'var(--primary)', border: '1px solid white' }} />}
          </button>

          {showNotif && (
            <div style={{ position: 'absolute', right: 0, top: '100%', marginTop: 8, width: 320, background: 'white', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)', zIndex: 1000 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid var(--gray-100)' }}>
                <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--gray-900)' }}>Notifications</span>
                <button style={{ fontSize: 11, color: 'var(--primary)', fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer' }}>Mark all read</button>
              </div>
              <div style={{ maxHeight: 240, overflowY: 'auto' }}>
                {notifs.map(n => (
                  <div key={n.id} style={{ padding: '12px 16px', borderBottom: '1px solid var(--gray-50)', background: n.unread ? 'var(--primary-light)' : 'transparent' }}>
                    <div style={{ fontSize: 12, color: 'var(--gray-800)', lineHeight: 1.4 }}>{n.text}</div>
                    <div style={{ fontSize: 10, color: 'var(--gray-400)', marginTop: 4 }}>{n.time}</div>
                  </div>
                ))}
              </div>
              <div style={{ padding: '10px 16px', textAlign: 'center', borderTop: '1px solid var(--gray-100)' }}>
                <button onClick={() => { setShowNotif(false); navigate('/alerts?tab=history') }} style={{ fontSize: 11, color: 'var(--primary)', fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer' }}>
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Avatar Dropdown */}
        <div style={{ position: 'relative' }}>
          <div
            onClick={() => setShowUserMenu(v => !v)}
            style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, cursor: 'pointer', boxShadow: '0 2px 8px var(--primary-shadow)', transition: 'transform 0.15s ease', userSelect: 'none' }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            {initials}
          </div>

          {showUserMenu && (
            <>
              {/* Backdrop to close on outside click */}
              <div onClick={() => setShowUserMenu(false)} style={{ position: 'fixed', inset: 0, zIndex: 999 }} />
              <div style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', width: 188, background: 'white', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)', zIndex: 1000, overflow: 'hidden', animation: 'slideUp 0.15s ease' }}>
                <button
                  onClick={() => { setShowUserMenu(false); navigate('/settings') }}
                  className="btn btn-ghost"
                  style={{ width: '100%', justifyContent: 'flex-start', gap: 10, borderRadius: 0, padding: '11px 16px', fontSize: 13 }}
                >
                  <Settings size={15} /> Settings
                </button>
                <div style={{ height: 1, background: 'var(--gray-100)', margin: '0 12px' }} />
                <button
                  onClick={() => { setShowUserMenu(false); setShowLogoutModal(true) }}
                  className="btn btn-ghost"
                  style={{ width: '100%', justifyContent: 'flex-start', gap: 10, borderRadius: 0, padding: '11px 16px', fontSize: 13, color: '#EF4444' }}
                >
                  <LogOut size={15} /> Log Out
                </button>
              </div>
            </>
          )}
        </div>

      </div>

      {/* Logout Confirmation Modal — uses project's standard modal classes */}
      {showLogoutModal && (
        <div className="modal-overlay" onClick={() => setShowLogoutModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 420 }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <h3 className="modal-title">Log Out?</h3>
                <p style={{ fontSize: 13, color: 'var(--gray-500)', marginTop: 4 }}>You'll need to sign in again to continue.</p>
              </div>
              <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setShowLogoutModal(false)}>
                <X size={16} />
              </button>
            </div>

            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowLogoutModal(false)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleLogout}>Log Out</button>
            </div>

          </div>
        </div>
      )}

    </header>
  )
}
