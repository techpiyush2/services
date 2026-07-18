import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { CheckCircle2, XCircle, AlertTriangle, Info, X, AlertCircle } from 'lucide-react'

const NotificationContext = createContext(null)

const TOAST_ICONS = {
    success: CheckCircle2,
    error: XCircle,
    warning: AlertTriangle,
    info: Info
}

const TOAST_THEME = {
    success: { color: '#059669', bg: '#ECFDF5', ring: 'rgba(16, 185, 129, 0.18)' },
    error: { color: '#DC2626', bg: '#FEF2F2', ring: 'rgba(239, 68, 68, 0.18)' },
    warning: { color: '#D97706', bg: '#FFFBEB', ring: 'rgba(245, 158, 11, 0.18)' },
    info: { color: '#2563EB', bg: '#EFF6FF', ring: 'rgba(37, 99, 235, 0.18)' }
}

let idCounter = 0

export function NotificationProvider({ children }) {
    const [toasts, setToasts] = useState([])
    const [confirmState, setConfirmState] = useState(null)
    const resolverRef = useRef(null)

    const dismissToast = useCallback((id) => {
        setToasts(prev => prev.map(t => t.id === id ? { ...t, exiting: true } : t))
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id))
        }, 220)
    }, [])

    const showToast = useCallback((message, type = 'info', opts = {}) => {
        const id = ++idCounter
        const duration = opts.duration ?? 3200
        setToasts(prev => [...prev, { id, message, type, title: opts.title }])
        if (duration > 0) {
            setTimeout(() => dismissToast(id), duration)
        }
        return id
    }, [dismissToast])

    const toast = {
        success: (message, opts) => showToast(message, 'success', opts),
        error: (message, opts) => showToast(message, 'error', opts),
        warning: (message, opts) => showToast(message, 'warning', opts),
        info: (message, opts) => showToast(message, 'info', opts)
    }

    const confirm = useCallback((options) => {
        const opts = typeof options === 'string' ? { message: options } : options
        return new Promise((resolve) => {
            resolverRef.current = resolve
            setConfirmState({
                title: opts.title || 'Are you sure?',
                message: opts.message || '',
                confirmLabel: opts.confirmLabel || 'Confirm',
                cancelLabel: opts.cancelLabel || 'Cancel',
                danger: opts.danger !== undefined ? opts.danger : true,
                closing: false
            })
        })
    }, [])

    const closeConfirm = useCallback((result) => {
        setConfirmState(prev => prev ? { ...prev, closing: true } : prev)
        setTimeout(() => {
            setConfirmState(null)
            if (resolverRef.current) {
                resolverRef.current(result)
                resolverRef.current = null
            }
        }, 180)
    }, [])

    return (
        <NotificationContext.Provider value={{ toast, confirm }}>
            {children}

            {/* TOAST STACK */}
            <div style={{
                position: 'fixed', top: 20, right: 20, zIndex: 4000,
                display: 'flex', flexDirection: 'column', gap: 10,
                width: 360, pointerEvents: 'none'
            }}>
                {toasts.map(t => {
                    const Icon = TOAST_ICONS[t.type] || Info
                    const theme = TOAST_THEME[t.type] || TOAST_THEME.info
                    return (
                        <div
                            key={t.id}
                            style={{
                                pointerEvents: 'auto',
                                display: 'flex', alignItems: 'flex-start', gap: 12,
                                background: 'rgba(255,255,255,0.92)',
                                backdropFilter: 'blur(14px) saturate(180%)',
                                WebkitBackdropFilter: 'blur(14px) saturate(180%)',
                                border: '1px solid rgba(226,232,240,0.7)',
                                borderRadius: 16,
                                padding: '14px 16px',
                                boxShadow: `0 12px 32px rgba(15,23,42,0.14), 0 0 0 1px ${theme.ring}`,
                                animation: t.exiting
                                    ? 'toast-out 0.2s ease forwards'
                                    : 'toast-in 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
                                transition: 'transform 0.2s ease'
                            }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <div style={{
                                width: 34, height: 34, borderRadius: 11, flexShrink: 0,
                                background: theme.bg, color: theme.color,
                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }}>
                                <Icon size={18} strokeWidth={2.2} />
                            </div>
                            <div style={{ flex: 1, paddingTop: 1 }}>
                                {t.title && (
                                    <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 2 }}>{t.title}</div>
                                )}
                                <div style={{ fontSize: 13, color: '#334155', lineHeight: 1.45, fontWeight: t.title ? 400 : 500 }}>{t.message}</div>
                            </div>
                            <button
                                onClick={() => dismissToast(t.id)}
                                style={{
                                    border: 'none', background: 'none', cursor: 'pointer', color: '#94A3B8',
                                    padding: 2, borderRadius: 6, flexShrink: 0, display: 'flex', transition: 'background 0.15s, color 0.15s'
                                }}
                                onMouseEnter={e => { e.currentTarget.style.background = '#F1F5F9'; e.currentTarget.style.color = '#475569' }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#94A3B8' }}
                            >
                                <X size={15} />
                            </button>
                        </div>
                    )
                })}
            </div>

            {/* CONFIRM MODAL */}
            {confirmState && (
                <div
                    style={{
                        position: 'fixed', inset: 0, zIndex: 4100,
                        background: 'rgba(15, 23, 42, 0.45)',
                        backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        animation: confirmState.closing ? 'overlay-out 0.18s ease forwards' : 'overlay-in 0.2s ease'
                    }}
                    onClick={() => closeConfirm(false)}
                >
                    <div
                        onClick={e => e.stopPropagation()}
                        style={{
                            width: '90%', maxWidth: 400, background: 'white', borderRadius: 20,
                            padding: 28, boxShadow: '0 24px 60px rgba(15,23,42,0.25)',
                            animation: confirmState.closing ? 'confirm-out 0.18s ease forwards' : 'confirm-in 0.28s cubic-bezier(0.16, 1, 0.3, 1)'
                        }}
                    >
                        <div style={{
                            width: 52, height: 52, borderRadius: 16, marginBottom: 18,
                            background: confirmState.danger ? '#FEF2F2' : '#EFF6FF',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            {confirmState.danger
                                ? <AlertTriangle size={24} color="#DC2626" strokeWidth={2.2} />
                                : <AlertCircle size={24} color="#2563EB" strokeWidth={2.2} />}
                        </div>
                        <h3 style={{ fontSize: 17, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>{confirmState.title}</h3>
                        {confirmState.message && (
                            <p style={{ fontSize: 13.5, color: '#64748B', lineHeight: 1.55, marginBottom: 24 }}>{confirmState.message}</p>
                        )}
                        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                            <button
                                onClick={() => closeConfirm(false)}
                                style={{
                                    padding: '10px 18px', borderRadius: 10, border: '1.5px solid #E2E8F0',
                                    background: 'white', color: '#334155', fontWeight: 600, fontSize: 13.5,
                                    cursor: 'pointer', transition: 'background 0.15s, border-color 0.15s'
                                }}
                                onMouseEnter={e => { e.currentTarget.style.background = '#F8FAFC'; e.currentTarget.style.borderColor = '#CBD5E1' }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.borderColor = '#E2E8F0' }}
                            >
                                {confirmState.cancelLabel}
                            </button>
                            <button
                                onClick={() => closeConfirm(true)}
                                style={{
                                    padding: '10px 20px', borderRadius: 10, border: 'none',
                                    background: confirmState.danger
                                        ? 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)'
                                        : 'linear-gradient(135deg, var(--primary) 0%, #7C3AED 100%)',
                                    color: 'white', fontWeight: 600, fontSize: 13.5, cursor: 'pointer',
                                    boxShadow: confirmState.danger ? '0 6px 16px rgba(220,38,38,0.3)' : '0 6px 16px rgba(37,99,235,0.3)',
                                    transition: 'transform 0.15s, box-shadow 0.15s'
                                }}
                                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)' }}
                                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)' }}
                            >
                                {confirmState.confirmLabel}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
        @keyframes toast-in {
          from { opacity: 0; transform: translateX(40px) scale(0.96); }
          to   { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes toast-out {
          from { opacity: 1; transform: translateX(0) scale(1); }
          to   { opacity: 0; transform: translateX(40px) scale(0.96); }
        }
        @keyframes overlay-in { from { opacity: 0 } to { opacity: 1 } }
        @keyframes overlay-out { from { opacity: 1 } to { opacity: 0 } }
        @keyframes confirm-in {
          from { opacity: 0; transform: translateY(16px) scale(0.95); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes confirm-out {
          from { opacity: 1; transform: translateY(0) scale(1); }
          to   { opacity: 0; transform: translateY(10px) scale(0.96); }
        }
      `}</style>
        </NotificationContext.Provider>
    )
}

export function useNotification() {
    const ctx = useContext(NotificationContext)
    if (!ctx) {
        throw new Error('useNotification must be used within a NotificationProvider')
    }
    return ctx
}

export function useToast() {
    return useNotification().toast
}

export function useConfirm() {
    return useNotification().confirm
}
