import { useEffect, useMemo, useState } from 'react'
import { Check, ChevronDown, KeyRound, LoaderCircle, Plus, RefreshCw, ShieldCheck, Trash2, X } from 'lucide-react'
import { api } from '../lib/api'
import { useToast } from '../components/common/NotificationProvider'

const EMPTY = { code: '', name: '', description: '', active: true, permissionIds: [] }

export default function RoleManagement() {
  const { toast, confirm } = useToast()
  const [roles, setRoles] = useState([])
  const [catalog, setCatalog] = useState({ modules: [], permissions: [] })
  const [selectedId, setSelectedId] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const selected = roles.find(role => role.id === selectedId)
  const grouped = useMemo(() => catalog.modules.map(module => ({
    module,
    permissions: catalog.permissions.filter(permission => permission.module?.id === module.id)
  })), [catalog])

  async function load() {
    setLoading(true); setError('')
    try {
      const [nextRoles, nextCatalog] = await Promise.all([api.rbac.roles(), api.rbac.catalog()])
      setRoles(nextRoles); setCatalog(nextCatalog)
      const id = selectedId && nextRoles.some(role => role.id === selectedId) ? selectedId : nextRoles[0]?.id
      if (id) selectRole(nextRoles.find(role => role.id === id))
    } catch (e) { setError(e.message) } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  function selectRole(role) {
    setSelectedId(role.id)
    setForm({ code: role.code, name: role.name, description: role.description || '', active: role.active, permissionIds: role.permissions?.map(p => p.id) || [] })
  }
  function newRole() { setSelectedId(null); setForm(EMPTY) }
  function togglePermission(id) {
    setForm(current => ({ ...current, permissionIds: current.permissionIds.includes(id) ? current.permissionIds.filter(value => value !== id) : [...current.permissionIds, id] }))
  }
  function toggleModule(ids) {
    const all = ids.every(id => form.permissionIds.includes(id))
    setForm(current => ({ ...current, permissionIds: all ? current.permissionIds.filter(id => !ids.includes(id)) : [...new Set([...current.permissionIds, ...ids])] }))
  }
  async function save(event) {
    event.preventDefault()
    if (!form.name.trim() || (!selectedId && !form.code.trim())) return toast.warning('Role name and code are required.')
    if (!form.permissionIds.length) return toast.warning('Select at least one permission.')
    setSaving(true)
    try {
      if (selectedId) await api.rbac.updateRole(selectedId, { name: form.name.trim(), description: form.description.trim(), active: form.active, permissionIds: form.permissionIds })
      else await api.rbac.createRole({ code: form.code.trim(), name: form.name.trim(), description: form.description.trim(), permissionIds: form.permissionIds })
      toast.success(selectedId ? 'Role updated.' : 'Role created.'); await load()
    } catch (e) { toast.error(e.message) } finally { setSaving(false) }
  }
  async function remove() {
    if (!selected || selected.systemRole) return
    const approved = await confirm({ title: 'Delete custom role?', message: `Users assigned to ${selected.name} may lose access.`, confirmLabel: 'Delete role' })
    if (!approved) return
    try { await api.rbac.deleteRole(selected.id); toast.success('Role deleted.'); setSelectedId(null); await load() } catch (e) { toast.error(e.message) }
  }

  return <div className="page-wrap rbac-page">
    <div className="page-header">
      <div><h1 className="page-title">Roles & Permissions</h1><p className="page-sub">Control feature access for this organization with tenant-scoped roles.</p></div>
      <div className="rbac-actions"><button className="btn btn-outline" onClick={load}><RefreshCw size={14}/> Refresh</button><button className="btn btn-primary" onClick={newRole}><Plus size={15}/> New role</button></div>
    </div>
    {loading ? <div className="rbac-state"><LoaderCircle className="spin"/> Loading access catalogue…</div> : error ? <div className="rbac-state error"><ShieldCheck/> {error}<button className="btn btn-outline btn-sm" onClick={load}>Retry</button></div> :
    <div className="rbac-layout">
      <aside className="rbac-role-list" aria-label="Roles">
        <div className="rbac-list-heading"><span>Organization roles</span><span>{roles.length}</span></div>
        {roles.map(role => <button key={role.id} className={`rbac-role-item ${selectedId === role.id ? 'active' : ''}`} onClick={() => selectRole(role)}>
          <span className="rbac-role-icon"><KeyRound size={16}/></span><span><strong>{role.name}</strong><small>{role.code} · {role.permissions?.length || 0} permissions</small></span>{role.systemRole && <em>System</em>}
        </button>)}
        {!roles.length && <p className="rbac-empty">No roles configured.</p>}
      </aside>
      <form className="rbac-editor" onSubmit={save}>
        <div className="rbac-editor-head"><div><h2>{selectedId ? 'Edit role' : 'Create custom role'}</h2><p>Changes apply to users assigned to this role.</p></div>{selected && !selected.systemRole && <button type="button" className="btn btn-ghost" onClick={remove} style={{color:'#DC2626'}}><Trash2 size={14}/> Delete</button>}</div>
        <div className="rbac-fields">
          <label><span>Role name</span><input className="input" maxLength="100" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Customer success manager" required/></label>
          <label><span>Role code</span><input className="input" maxLength="60" value={form.code} onChange={e=>setForm({...form,code:e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g,'_')})} placeholder="SUCCESS_MANAGER" required disabled={Boolean(selectedId)}/></label>
          <label className="wide"><span>Description</span><textarea className="input" rows="2" maxLength="255" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Explain who should receive this role."/></label>
        </div>
        <div className="rbac-matrix-head"><div><h3>Permission matrix</h3><p>{form.permissionIds.length} permissions selected</p></div><label className="rbac-active"><input type="checkbox" checked={form.active} onChange={e=>setForm({...form,active:e.target.checked})}/> Active role</label></div>
        <div className="rbac-matrix">
          {grouped.map(({module,permissions}) => { const ids=permissions.map(p=>p.id); const all=ids.length>0&&ids.every(id=>form.permissionIds.includes(id)); return <section key={module.id}>
            <button type="button" className="rbac-module" onClick={()=>toggleModule(ids)}><span className={`rbac-check ${all?'checked':''}`}>{all?<Check size={13}/>:null}</span><span><strong>{module.name}</strong><small>{module.route}</small></span><ChevronDown size={15}/></button>
            <div className="rbac-permissions">{permissions.map(permission=><label key={permission.id}><input type="checkbox" checked={form.permissionIds.includes(permission.id)} onChange={()=>togglePermission(permission.id)}/><span>{permission.action}</span></label>)}</div>
          </section>})}
        </div>
        <div className="rbac-savebar"><span>{selected?.systemRole ? 'System roles can be updated but not deleted.' : 'Permissions are enforced by the API.'}</span><button type="button" className="btn btn-outline" onClick={()=>selected?selectRole(selected):newRole()}><X size={14}/> Reset</button><button className="btn btn-primary" disabled={saving}>{saving?<LoaderCircle className="spin" size={15}/>:<ShieldCheck size={15}/>} Save role</button></div>
      </form>
    </div>}
  </div>
}
