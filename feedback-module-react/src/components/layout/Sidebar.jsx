import { useEffect, useState } from 'react'
import { NavLink, useNavigate, Link, useLocation } from 'react-router-dom'
import {
  LayoutGrid, LineChart, Sparkles, Inbox, BookOpen, MessageSquare,
  TrendingUp, BarChart2, Settings, Building2, Briefcase, FileText,
  Users, Shield, Puzzle, Bell, ChevronLeft, ChevronRight, LogOut,
  Activity, Star, Ticket, Compass
} from 'lucide-react'
import { api } from '../../lib/api'

export default function Sidebar({ collapsed, setCollapsed }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [user, setUser] = useState({ name: 'Amar', role: 'Admin' })

  const getIconClass = (label) => {
    let cls = "nav-icon";
    const lower = label.toLowerCase();
    if (lower.includes('settings')) {
      cls += " nav-icon-settings";
    } else if (lower.includes('survey') || lower.includes('control') || lower.includes('data')) {
      cls += " nav-icon-pulse";
    } else if (lower.includes('insight') || lower.includes('library') || lower.includes('templates')) {
      cls += " nav-icon-star";
    } else if (lower.includes('analytics') || lower.includes('report') || lower.includes('tracking') || lower.includes('hub')) {
      cls += " nav-icon-chart";
    }
    return cls;
  };

  useEffect(() => {
    const currUser = api.auth.getCurrentUser()
    if (currUser) {
      setUser({
        name: currUser.name,
        role: currUser.role
      })
    }
  }, [])

  const isSuperAdmin = user.role === 'SUPER_ADMIN';

  // 1. Enterprise Portal (Super Admin) Sectioned Layout
  const superAdminSections = [
    {
      title: 'OVERVIEW',
      items: [
        { to: '/superadmin', icon: LayoutGrid, label: 'Platform Control' },
        { to: '/analytics', icon: LineChart, label: 'Analytics Hub' },
        { to: '/reports', icon: Sparkles, label: 'AI Insights' }
      ]
    },
    {
      title: 'FEEDBACK MANAGEMENT',
      items: [
        { to: '/dashboard', icon: LayoutGrid, label: 'Dashboard' },
        { to: '/feedback', icon: Inbox, label: 'Inbox' },
        { to: '/templates', icon: BookOpen, label: 'Template Library' },
        { to: '/feedback?view=responses', icon: MessageSquare, label: 'Responses' },
        { to: '/analytics?tab=nps', icon: TrendingUp, label: 'NPS Tracking' },
        { to: '/analytics', icon: BarChart2, label: 'Analytics' },
        { to: '/settings', icon: Settings, label: 'Settings' }
      ]
    },
    {
      title: 'CLIENT MANAGEMENT',
      items: [
        { to: '/customers', icon: Building2, label: 'All Clients' },
        { to: '/projects', icon: Briefcase, label: 'Active Projects' },
        { to: '/library', icon: FileText, label: 'Documents' }
      ]
    },
    {
      title: 'ADMINISTRATION',
      items: [
        { to: '/customers?tab=users', icon: Users, label: 'User Management' },
        { to: '/settings/roles', icon: Shield, label: 'Roles & Permissions', permission: 'ROLES:VIEW' }
      ]
    },
    {
      title: 'CONFIGURATION',
      items: [
        { to: '/integrations', icon: Puzzle, label: 'Integrations' },
        { to: '/alerts', icon: Bell, label: 'Notifications' },
        { to: '/settings?tab=config', icon: Settings, label: 'Settings' }
      ]
    }
  ];

  // 2. Lumina (Client Admin) Flat Layout
  const canSee = item => !item.permission || api.auth.can(item.permission)

  const clientNavItems = [
    { to: '/accounts', icon: Building2, label: 'Customers', permission: 'CUSTOMERS:VIEW' },
    { to: '/projects', icon: LayoutGrid, label: 'Projects' },
    { to: '/templates', icon: FileText, label: 'Templates' },
    { to: '/surveys', icon: Activity, label: 'Active Surveys' },
    { to: '/analytics', icon: Star, label: 'Insights' },
    { to: '/reports', icon: BarChart2, label: 'Reports' },
    { to: '/library', icon: BookOpen, label: 'My Library' },
    { to: '/feedback', icon: Users, label: 'Data' },
    { to: '/actions', icon: Ticket, label: 'Tickets' },
    { to: '/settings', icon: Settings, label: 'Settings' }
  ];

  // Theme styling configurations matching both Figma screenshots
  const theme = isSuperAdmin ? {
    sidebarBg: '#FFFFFF',
    borderRight: '1px solid #E2E8F0',
    logoColor: '#0F172B',
    logoSubColor: '#64748B',
    activeBg: '#155DFC', // Enterprise Primary Blue
    activeColor: '#FFFFFF',
    hoverBg: '#F8FAFC',
    textColor: '#475569',
    iconColor: '#64748B',
    logoText: 'Enterprise Portal',
    logoSub: 'Admin Dashboard',
    logoIcon: Building2,
    logoIconBg: 'linear-gradient(135deg, #155DFC 0%, #1447E6 100%)',
    logoIconColor: '#FFFFFF',
    profileBorder: '1px solid #E2E8F0',
    profileBg: '#FFFFFF'
  } : {
    sidebarBg: '#F4F7FE', // Soft light blue sidebar background
    borderRight: '1px solid #E2E8F0',
    logoColor: '#155DFC', // Royal blue brand text
    logoSubColor: '#64748B', // Slate gray subtext
    activeBg: '#E0EAFF', // Light blue active capsule highlight
    activeColor: '#155DFC', // Royal blue active text
    hoverBg: '#EFF6FF', // Soft hover blue
    textColor: '#475569', // Slate gray menu text
    iconColor: '#64748B', // Slate gray menu icons
    logoText: 'Lumina',
    logoSub: 'Feedback Platform',
    logoIcon: Compass,
    logoIconBg: '#E0EAFF', // Light blue circle background for the logo icon
    logoIconColor: '#155DFC', // Royal blue compass icon
    profileBorder: '1px solid #E2E8F0',
    profileBg: '#F4F7FE'
  };

  return (
    <aside
      className="sidebar-container"
      style={{
        width: collapsed ? 72 : 256,
        transition: 'width 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        background: theme.sidebarBg,
        borderRight: theme.borderRight,
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0,
        display: 'flex',
        flexDirection: 'column',
        zIndex: 300,
        overflow: 'hidden'
      }}
    >
      {/* Brand logo header */}
      <div
        style={{
          height: 72,
          boxSizing: 'border-box',
          padding: collapsed ? '0' : '0 24px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          borderBottom: isSuperAdmin ? '1px solid #F1F5F9' : '1px solid #E4E1FC',
          justifyContent: collapsed ? 'center' : 'flex-start',
          flexShrink: 0
        }}
      >
        {isSuperAdmin && (
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: theme.logoIconBg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <theme.logoIcon size={20} color={theme.logoIconColor} />
          </div>
        )}
        {!collapsed && (
          <div>
            <div style={{
              fontFamily: isSuperAdmin ? 'inherit' : "'Crimson Pro', serif",
              fontWeight: isSuperAdmin ? 700 : 700,
              fontSize: isSuperAdmin ? 16 : 22,
              color: theme.logoColor,
              letterSpacing: '-0.02em',
              lineHeight: '1.2'
            }}>{theme.logoText}</div>
            <div style={{ fontSize: 11, color: theme.logoSubColor, fontWeight: 500 }}>{theme.logoSub}</div>
          </div>
        )}
        {collapsed && !isSuperAdmin && (
          <div style={{
            fontFamily: "'Crimson Pro', serif", fontWeight: 700, fontSize: 20, color: theme.logoColor
          }}>L</div>
        )}
      </div>

      {/* Navigation list */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: isSuperAdmin ? 20 : 4
        }}
      >
        {isSuperAdmin ? (
          // Super Admin: Sectioned Layout
          superAdminSections.map((section, idx) => (
            <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {!collapsed && (
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: '#94A3B8',
                    letterSpacing: '0.08em',
                    paddingLeft: 12,
                    marginBottom: 4,
                    display: 'block'
                  }}
                >
                  {section.title}
                </span>
              )}
              {section.items.filter(canSee).map((item, itemIdx) => {
                const isActive = location.pathname + location.search === item.to || location.pathname === item.to.split('?')[0] || (item.to === '/projects' && location.pathname.startsWith('/projects'));
                return (
                  <NavLink
                    key={itemIdx}
                    to={item.to}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: collapsed ? 'center' : 'flex-start',
                      padding: '10px 16px',
                      borderRadius: 99,
                      textDecoration: 'none',
                      transition: 'all var(--t-fast)',
                      background: isActive ? theme.activeBg : 'transparent',
                      color: isActive ? theme.activeColor : theme.textColor,
                      fontWeight: isActive ? 600 : 500,
                      fontSize: 13,
                      gap: 12
                    }}
                    onMouseEnter={e => {
                      if (!isActive) {
                        e.currentTarget.style.background = theme.hoverBg;
                        e.currentTarget.style.color = isSuperAdmin ? '#0F172B' : theme.activeColor;
                      }
                    }}
                    onMouseLeave={e => {
                      if (!isActive) {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = theme.textColor;
                      }
                    }}
                    title={item.label}
                  >
                    <item.icon className={getIconClass(item.label)} size={18} strokeWidth={isActive ? 2.2 : 1.8} color={isActive ? theme.activeColor : theme.iconColor} />
                    {!collapsed && <span>{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          ))
        ) : (
          // Client Admin: Flat Layout
          clientNavItems.filter(canSee).map((item, itemIdx) => {
            const isActive = location.pathname === item.to.split('?')[0] || (item.to === '/projects' && location.pathname.startsWith('/projects'));
            return (
              <NavLink
                key={itemIdx}
                to={item.to}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  padding: '10px 16px',
                  borderRadius: 99,
                  textDecoration: 'none',
                  transition: 'all var(--t-fast)',
                  background: isActive ? theme.activeBg : 'transparent',
                  color: isActive ? theme.activeColor : theme.textColor,
                  fontWeight: isActive ? 600 : 500,
                  fontSize: 13,
                  gap: 12
                }}
                onMouseEnter={e => {
                  if (!isActive) {
                    e.currentTarget.style.background = theme.hoverBg;
                    e.currentTarget.style.color = theme.activeColor;
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = theme.textColor;
                  }
                }}
                title={item.label}
              >
                <item.icon className={getIconClass(item.label)} size={18} strokeWidth={isActive ? 2.2 : 1.8} color={isActive ? theme.activeColor : theme.iconColor} />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })
        )}
      </div>

      {/* Collapse button */}
      <div
        style={{
          borderTop: theme.borderRight,
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          background: theme.sidebarBg
        }}
      >
        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 12px',
            color: theme.textColor,
            fontWeight: 600,
            fontSize: 13,
            cursor: 'pointer',
            borderRadius: 10,
            transition: 'all 0.15s',
            justifyContent: collapsed ? 'center' : 'flex-start',
            border: 'none',
            background: 'none'
          }}
          onMouseEnter={e => e.currentTarget.style.background = isSuperAdmin ? '#E2E8F0' : '#E0EAFF'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          {collapsed ? <ChevronRight size={18} /> : (
            <>
              <ChevronLeft size={18} />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  )
}
