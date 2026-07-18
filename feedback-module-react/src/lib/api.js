const PORTS = {
  auth: 9081, tenant: 9081, superadmin: 9081,
  surveys: 9082, templates: 9082, feedback: 9082, projects: 9082,
  analytics: 9083, alerts: 9083, integrations: 9083
}

const getApiBase = (moduleName) => `http://localhost:${PORTS[moduleName] || 8080}/api`
const readUser = () => {
  try { return JSON.parse(localStorage.getItem('feedback.user')) } catch { return null }
}

async function request(moduleName, path, options = {}) {
  const user = readUser()
  const headers = { 'Content-Type': 'application/json', ...options.headers }
  if (user?.token) headers.Authorization = `Bearer ${user.token}`
  if (user?.tenantId != null) headers['X-Tenant-ID'] = String(user.tenantId)

  const response = await fetch(`${getApiBase(moduleName)}${path}`, { ...options, headers })
  const data = response.status === 204 ? null : await response.json().catch(() => ({}))
  if (!response.ok) {
    if (response.status === 401 && !path.startsWith('/auth/')) localStorage.removeItem('feedback.user')
    throw new Error(data?.error || data?.message || `Request failed (${response.status})`)
  }
  return data
}

export const api = {
  request,
  auth: {
    async login(email, password) {
      const user = await request('auth', '/auth/login', {
        method: 'POST', body: JSON.stringify({ email: email.trim().toLowerCase(), password })
      })
      localStorage.setItem('feedback.user', JSON.stringify(user))
      return user
    },
    async register(payload) {
      const user = await request('auth', '/auth/register', { method: 'POST', body: JSON.stringify(payload) })
      localStorage.setItem('feedback.user', JSON.stringify(user))
      return user
    },
    getCurrentUser: readUser,
    isAuthenticated: () => Boolean(readUser()?.token),
    hasRole: (...roles) => roles.includes(readUser()?.role?.toUpperCase()),
    can: (permission) => {
      const user = readUser()
      return user?.role?.toUpperCase() === 'SUPER_ADMIN' || Boolean(user?.permissions?.includes(permission))
    },
    logout: () => localStorage.removeItem('feedback.user')
  },
  rbac: {
    roles: () => request('auth', '/rbac/roles'),
    catalog: () => request('auth', '/rbac/catalog'),
    createRole: (payload) => request('auth', '/rbac/roles', { method: 'POST', body: JSON.stringify(payload) }),
    updateRole: (id, payload) => request('auth', `/rbac/roles/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    deleteRole: (id) => request('auth', `/rbac/roles/${id}`, { method: 'DELETE' }),
    assignRoles: (userId, roleIds) => request('auth', `/rbac/users/${userId}/roles`, { method: 'PUT', body: JSON.stringify({ roleIds }) })
  },
  tenant: {
    completeOnboarding: (payload) => request('tenant', '/tenant/onboarding', {
      method: 'PUT', body: JSON.stringify(payload)
    }),
    upgrade: (plan) => request('tenant', '/tenant/upgrade', {
      method: 'POST', body: JSON.stringify({ plan })
    })
  },
  customers: {
    getAll: (search = '', status = 'ALL') => request('projects', `/customers?search=${encodeURIComponent(search)}&status=${encodeURIComponent(status)}`),
    getById: (id) => request('projects', `/customers/${id}`),
    create: (payload) => request('projects', '/customers', { method: 'POST', body: JSON.stringify(payload) }),
    update: (id, payload) => request('projects', `/customers/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    delete: (id) => request('projects', `/customers/${id}`, { method: 'DELETE' })
  },
  projects: {
    getAll: (status = 'ACTIVE') => request('projects', `/projects?status=${encodeURIComponent(status)}`),
    getById: (id) => request('projects', `/projects/${id}`),
    create: (payload) => request('projects', '/projects', { method: 'POST', body: JSON.stringify(payload) }),
    update: (id, payload) => request('projects', `/projects/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    changeStatus: (id, status) => request('projects', `/projects/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    delete: (id) => request('projects', `/projects/${id}`, { method: 'DELETE' })
  },
  surveys: {
    getAll: (projectId) => request('surveys', `/surveys${projectId ? `?projectId=${encodeURIComponent(projectId)}` : ''}`),
    getById: (id) => request('surveys', `/surveys/${id}`),
    create: (payload) => request('surveys', '/surveys', { method: 'POST', body: JSON.stringify(payload) }),
    update: (id, payload) => request('surveys', `/surveys/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    delete: (id) => request('surveys', `/surveys/${id}`, { method: 'DELETE' })
  },
  feedback: {
    getInbox: (filter = 'all') => request('feedback', `/responses?filter=${encodeURIComponent(filter)}`),
    submit: (payload) => request('feedback', '/feedback/submit', { method: 'POST', body: JSON.stringify(payload) })
  },
  superAdmin: {
    getDashboard: () => request('superadmin', '/superadmin/dashboard'),
    getTenantDetails: (tenantId) => request('superadmin', `/superadmin/tenants/${tenantId}/details`)
  },
  analytics: {
    getDashboard: () => request('analytics', '/analytics/dashboard')
  },
  alerts: {
    getAll: () => request('alerts', '/alerts')
  },
  integrations: {
    getAll: () => request('integrations', '/integrations')
  }
}

export default getApiBase
