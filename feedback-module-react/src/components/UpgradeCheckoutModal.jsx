import { useState } from 'react'
import { ShieldCheck, CreditCard, ChevronLeft, ArrowRight, Lock, CheckCircle2, Check, X, Sparkles } from 'lucide-react'
import { api } from '../lib/api'

const PLAN_DETAILS = {
  Startup: {
    name: 'Startup Plan',
    quota: '3 active surveys limit',
    priceMonthly: 899,
    priceYearly: 599,
    features: [
      'Up to 3 Active Surveys',
      'Display & Skip Logic',
      'Email / Slack Alerts integration',
      'Advanced response reporting',
      'Standard customer support'
    ]
  },
  Premium: {
    name: 'Premium Plan',
    quota: '10 active surveys limit',
    priceMonthly: 1999,
    priceYearly: 1499,
    popular: true,
    features: [
      'Up to 10 Active Surveys',
      'AI Sentiment Analysis',
      'Full Webhook & Integration Suite',
      'Custom colors & CSS styling',
      'Priority support within 4 hours'
    ]
  },
  Enterprise: {
    name: 'Enterprise Plan',
    quota: 'Unlimited surveys',
    priceMonthly: 5999,
    priceYearly: 4999,
    features: [
      'Unlimited Active Surveys',
      'SSO & SAML Authentication',
      'Dedicated Account Executive',
      'SLA & 99.9% Uptime SLA',
      'Custom contracts & payments'
    ]
  }
}

export default function UpgradeCheckoutModal({ isOpen, onClose, onUpgradeSuccess }) {
  const [step, setStep] = useState('pricing') // 'pricing' | 'payment' | 'success'
  const [selectedPlanKey, setSelectedPlanKey] = useState('Premium')
  const [yearly, setYearly] = useState(true)
  
  // Payment states
  const [cardNumber, setCardNumber] = useState('')
  const [cardName, setCardName] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')
  const [isPaying, setIsPaying] = useState(false)
  const [errors, setErrors] = useState({})

  if (!isOpen) return null

  const handleCardNumberChange = (e) => {
    let value = e.target.value.replace(/\D/g, '')
    if (value.length > 16) value = value.slice(0, 16)
    const formatted = value.match(/.{1,4}/g)?.join(' ') || ''
    setCardNumber(formatted)
    if (errors.cardNumber) setErrors({ ...errors, cardNumber: '' })
  }

  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, '')
    if (value.length > 4) value = value.slice(0, 4)
    let formatted = value
    if (value.length > 2) {
      formatted = `${value.slice(0, 2)}/${value.slice(2)}`
    }
    setExpiry(formatted)
    if (errors.expiry) setErrors({ ...errors, expiry: '' })
  }

  const handleCvvChange = (e) => {
    let value = e.target.value.replace(/\D/g, '')
    if (value.length > 3) value = value.slice(0, 3)
    setCvv(value)
    if (errors.cvv) setErrors({ ...errors, cvv: '' })
  }

  const handleNameChange = (e) => {
    setCardName(e.target.value.toUpperCase())
    if (errors.cardName) setErrors({ ...errors, cardName: '' })
  }

  const validateForm = () => {
    const newErrors = {}
    if (cardNumber.replace(/\s/g, '').length !== 16) {
      newErrors.cardNumber = 'Invalid card number. Must be 16 digits.'
    }
    if (!expiry || expiry.length !== 5) {
      newErrors.expiry = 'Required (MM/YY).'
    } else {
      const [mm, yy] = expiry.split('/')
      const month = parseInt(mm, 10)
      if (month < 1 || month > 12) {
        newErrors.expiry = 'Invalid month.'
      }
    }
    if (cvv.length !== 3) {
      newErrors.cvv = 'Must be 3 digits.'
    }
    if (!cardName.trim()) {
      newErrors.cardName = 'Cardholder name is required.'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChoosePlan = (planKey) => {
    setSelectedPlanKey(planKey)
    setStep('payment')
  }

  const handlePaymentSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    setIsPaying(true)
    try {
      // API call to the backend to upgrade
      const upgradeData = await api.tenant.upgrade(selectedPlanKey)
      
      // Simulate transaction processing feedback
      setTimeout(() => {
        setIsPaying(false)
        setStep('success')
        
        // Notify parent context of successful upgrade
        if (onUpgradeSuccess) {
          onUpgradeSuccess(selectedPlanKey)
        }
      }, 1500)

    } catch (err) {
      setIsPaying(false)
      setErrors({ api: err.message || 'Upgrade payment failed. Please check details.' })
    }
  }

  const handleClose = () => {
    // Reset modal states
    setStep('pricing')
    setCardNumber('')
    setCardName('')
    setExpiry('')
    setCvv('')
    setErrors({})
    onClose()
  }

  // Price calculations
  const plan = PLAN_DETAILS[selectedPlanKey]
  const unitPrice = yearly ? plan.priceYearly : plan.priceMonthly
  const subtotal = unitPrice * 12
  const gst = Math.round(subtotal * 0.18 * 100) / 100
  const total = subtotal + gst

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.65)',
      backdropFilter: 'blur(6px)',
      zIndex: 9999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      fontFamily: 'Inter, sans-serif'
    }}>
      {/* Modal Wrapper */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '20px',
        width: '100%',
        maxWidth: step === 'pricing' ? '1100px' : '900px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        display: 'flex',
        flexDirection: 'column',
        maxHeight: '90vh',
        overflow: 'hidden',
        position: 'relative',
        transition: 'max-width 0.3s ease'
      }}>
        {/* Header bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '20px 32px',
          borderBottom: '1px solid #E2E8F0',
          backgroundColor: '#F8FAFC'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {step === 'payment' && (
              <button 
                onClick={() => setStep('pricing')}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  color: '#64748B',
                  fontWeight: 600,
                  fontSize: '14px',
                  padding: 0
                }}
              >
                <ChevronLeft size={16} style={{ marginRight: 4 }} /> Back
              </button>
            )}
            <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              {step === 'pricing' && 'Select Your Plan'}
              {step === 'payment' && `Complete Upgrade to ${plan.name}`}
              {step === 'success' && 'Upgrade Complete! 🎉'}
            </h3>
          </div>
          
          {step !== 'success' && (
            <button 
              onClick={handleClose}
              style={{
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                color: '#94A3B8',
                padding: '4px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F1F5F9'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Content body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '32px' }}>
          
          {/* STEP 1: PRICING PLANS */}
          {step === 'pricing' && (
            <div>
              {/* Billing Toggle Header */}
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, marginBottom: '32px' }}>
                <span style={{ fontSize: '14px', fontWeight: yearly ? 500 : 700, color: yearly ? '#64748B' : '#0F172A' }}>Monthly Billing</span>
                
                <div 
                  onClick={() => setYearly(!yearly)}
                  style={{
                    width: '52px',
                    height: '28px',
                    borderRadius: '99px',
                    backgroundColor: '#4F46E5',
                    position: 'relative',
                    cursor: 'pointer',
                    padding: '3px',
                    transition: 'background-color 0.2s'
                  }}
                >
                  <div style={{
                    width: '22px',
                    height: '22px',
                    borderRadius: '50%',
                    backgroundColor: '#FFFFFF',
                    position: 'absolute',
                    left: yearly ? '27px' : '3px',
                    transition: 'left 0.2s ease',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }} />
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: '14px', fontWeight: yearly ? 700 : 500, color: yearly ? '#0F172A' : '#64748B' }}>Yearly Billing</span>
                  <span style={{
                    backgroundColor: '#EEF2F6',
                    color: '#4F46E5',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '99px',
                    border: '1px solid rgba(79, 70, 229, 0.15)'
                  }}>
                    Save 33%
                  </span>
                </div>
              </div>

              {/* Plans cards row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                {Object.entries(PLAN_DETAILS).map(([key, details]) => {
                  const price = yearly ? details.priceYearly : details.priceMonthly
                  const isPopular = details.popular
                  
                  return (
                    <div key={key} style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '16px',
                      border: isPopular ? '2.5px solid #4F46E5' : '1px solid #E2E8F0',
                      padding: '32px 24px',
                      display: 'flex',
                      flexDirection: 'column',
                      position: 'relative',
                      boxShadow: isPopular ? '0 10px 25px -5px rgba(79, 70, 229, 0.15)' : '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                      transition: 'transform 0.2s, box-shadow 0.2s'
                    }}>
                      {isPopular && (
                        <div style={{
                          position: 'absolute',
                          top: '-14px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          backgroundColor: '#4F46E5',
                          color: '#FFFFFF',
                          fontSize: '11px',
                          fontWeight: 800,
                          letterSpacing: '0.05em',
                          padding: '4px 12px',
                          borderRadius: '99px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4
                        }}>
                          <Sparkles size={11} /> POPULAR CHOICE
                        </div>
                      )}

                      <h4 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: '0 0 4px 0' }}>{details.name}</h4>
                      <p style={{ fontSize: '12px', color: '#64748B', fontWeight: 600, textTransform: 'uppercase', margin: '0 0 16px 0', letterSpacing: '0.05em' }}>{details.quota}</p>
                      
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: '24px' }}>
                        <span style={{ fontSize: '20px', fontWeight: 700, color: '#0F172A' }}>₹</span>
                        <span style={{ fontSize: '44px', fontWeight: 800, color: '#0F172A', lineHeight: 1 }}>{price}</span>
                        <span style={{ fontSize: '13px', color: '#64748B' }}>/ month</span>
                      </div>

                      <button 
                        onClick={() => handleChoosePlan(key)}
                        style={{
                          width: '100%',
                          padding: '12px 16px',
                          borderRadius: '10px',
                          border: 'none',
                          backgroundColor: isPopular ? '#4F46E5' : '#F1F5F9',
                          color: isPopular ? '#FFFFFF' : '#0F172A',
                          fontSize: '14px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          marginBottom: '24px',
                          transition: 'background-color 0.15s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = isPopular ? '#4338CA' : '#E2E8F0'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = isPopular ? '#4F46E5' : '#F1F5F9'
                        }}
                      >
                        Upgrade Now
                      </button>

                      <div style={{ height: '1px', backgroundColor: '#E2E8F0', marginBottom: '24px' }} />

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
                        {details.features.map((feature, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                            <div style={{
                              width: '18px',
                              height: '18px',
                              borderRadius: '50%',
                              backgroundColor: '#EEF2F6',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                              marginTop: '2px'
                            }}>
                              <Check size={12} color="#4F46E5" strokeWidth={3} />
                            </div>
                            <span style={{ fontSize: '13px', color: '#334155', lineHeight: 1.4 }}>{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* STEP 2: PAYMENT & CARD DETAILS */}
          {step === 'payment' && (
            <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
              
              {/* Left Column: Plan Billing Breakdowns */}
              <div style={{ flex: 1, minWidth: '320px' }}>
                <h4 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', marginBottom: '16px' }}>Invoice Breakdown</h4>
                
                {/* Billing Summary Box */}
                <div style={{
                  backgroundColor: '#F8FAFC',
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                  padding: '20px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <div>
                      <span style={{
                        fontSize: '10px',
                        fontWeight: 800,
                        backgroundColor: '#EEF2F6',
                        color: '#4F46E5',
                        padding: '2px 8px',
                        borderRadius: '99px',
                        letterSpacing: '0.05em'
                      }}>
                        {yearly ? 'ANNUAL BILLING' : 'MONTHLY BILLING'}
                      </span>
                      <h5 style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', margin: '6px 0 2px 0' }}>{plan.name}</h5>
                      <span style={{ fontSize: '12px', color: '#64748B' }}>
                        ₹{unitPrice}/mo equivalent
                      </span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '20px', fontWeight: 800, color: '#0F172A' }}>₹{subtotal.toLocaleString()}</span>
                      <p style={{ fontSize: '11px', color: '#64748B', margin: '2px 0 0 0' }}>x 12 months</p>
                    </div>
                  </div>

                  <div style={{ height: '1px', backgroundColor: '#E2E8F0', margin: '16px 0' }} />

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#475569', marginBottom: '8px' }}>
                    <span>Subtotal</span>
                    <span>₹{subtotal.toLocaleString()}.00</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#475569', marginBottom: '8px' }}>
                    <span>GST (18%)</span>
                    <span>₹{gst.toLocaleString()}</span>
                  </div>

                  <div style={{ height: '1px', backgroundColor: '#E2E8F0', margin: '16px 0' }} />

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>Total Due Today</span>
                    <span style={{ fontSize: '22px', fontWeight: 800, color: '#4F46E5' }}>₹{total.toLocaleString()}</span>
                  </div>
                </div>

                {/* Badges and Guarantees */}
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginTop: '24px' }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                    backgroundColor: '#ECFDF5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    <ShieldCheck size={20} color="#10B981" />
                  </div>
                  <div>
                    <h6 style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', margin: '0 0 2px 0' }}>Secure PCI Connection</h6>
                    <p style={{ fontSize: '11px', color: '#64748B', lineHeight: 1.5, margin: 0 }}>
                      Card details are tokenized securely. Your actual credit card number is never stored on our servers.
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: Card graphic & checkout form */}
              <div style={{ flex: 1.2, minWidth: '340px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                {/* Real-time updating Credit Card SVG representation */}
                <div style={{
                  height: '180px',
                  background: 'linear-gradient(135deg, #1E1B4B 0%, #312E81 40%, #4F46E5 100%)',
                  borderRadius: '16px',
                  padding: '24px',
                  color: '#FFFFFF',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 10px 20px -5px rgba(79, 70, 229, 0.3)',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  {/* Card Design Details */}
                  <div style={{
                    position: 'absolute',
                    right: '-30px',
                    top: '-30px',
                    width: '120px',
                    height: '120px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    pointerEvents: 'none'
                  }} />
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', opacity: 0.8 }}>FEEDBACK SURVEY ENTERPRISE CARD</div>
                    <CreditCard size={24} style={{ opacity: 0.8 }} />
                  </div>

                  <div style={{
                    fontSize: '18px',
                    fontWeight: 700,
                    letterSpacing: '0.15em',
                    fontFamily: 'monospace',
                    margin: '12px 0',
                    textAlign: 'center'
                  }}>
                    {cardNumber || '•••• •••• •••• ••••'}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <div>
                      <span style={{ fontSize: '8px', textTransform: 'uppercase', opacity: 0.6, display: 'block', marginBottom: '2px' }}>Card Holder</span>
                      <span style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.05em' }}>
                        {cardName || 'YOUR FULL NAME'}
                      </span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '8px', textTransform: 'uppercase', opacity: 0.6, display: 'block', marginBottom: '2px' }}>Expires</span>
                      <span style={{ fontSize: '12px', fontWeight: 600 }}>
                        {expiry || 'MM/YY'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Form Input fields */}
                <form onSubmit={handlePaymentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {errors.api && (
                    <div style={{
                      backgroundColor: '#FEF2F2',
                      border: '1px solid #FCA5A5',
                      borderRadius: '8px',
                      padding: '10px 14px',
                      color: '#B91C1C',
                      fontSize: '13px',
                      fontWeight: 500
                    }}>
                      {errors.api}
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', letterSpacing: '0.05em' }}>CARDHOLDER NAME</label>
                    <input
                      type="text"
                      placeholder="E.G. AKASH SHARMA"
                      value={cardName}
                      onChange={handleNameChange}
                      required
                      style={{
                        padding: '10px 14px',
                        border: '1px solid #D1D5DB',
                        borderRadius: '8px',
                        fontSize: '14px',
                        outline: 'none',
                        borderColor: errors.cardName ? '#EF4444' : '#D1D5DB'
                      }}
                    />
                    {errors.cardName && <span style={{ fontSize: '11px', color: '#EF4444' }}>{errors.cardName}</span>}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', letterSpacing: '0.05em' }}>CARD NUMBER</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        placeholder="4111 2222 3333 4444"
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        required
                        style={{
                          width: '100%',
                          padding: '10px 14px 10px 38px',
                          border: '1px solid #D1D5DB',
                          borderRadius: '8px',
                          fontSize: '14px',
                          outline: 'none',
                          borderColor: errors.cardNumber ? '#EF4444' : '#D1D5DB',
                          boxSizing: 'border-box'
                        }}
                      />
                      <CreditCard size={16} color="#94A3B8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                    </div>
                    {errors.cardNumber && <span style={{ fontSize: '11px', color: '#EF4444' }}>{errors.cardNumber}</span>}
                  </div>

                  <div style={{ display: 'flex', gap: '16px' }}>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', letterSpacing: '0.05em' }}>EXPIRY DATE</label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        value={expiry}
                        onChange={handleExpiryChange}
                        required
                        style={{
                          padding: '10px 14px',
                          border: '1px solid #D1D5DB',
                          borderRadius: '8px',
                          fontSize: '14px',
                          outline: 'none',
                          borderColor: errors.expiry ? '#EF4444' : '#D1D5DB'
                        }}
                      />
                      {errors.expiry && <span style={{ fontSize: '11px', color: '#EF4444' }}>{errors.expiry}</span>}
                    </div>

                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', letterSpacing: '0.05em' }}>CVV / CVC</label>
                      <input
                        type="password"
                        placeholder="•••"
                        value={cvv}
                        onChange={handleCvvChange}
                        required
                        style={{
                          padding: '10px 14px',
                          border: '1px solid #D1D5DB',
                          borderRadius: '8px',
                          fontSize: '14px',
                          outline: 'none',
                          borderColor: errors.cvv ? '#EF4444' : '#D1D5DB'
                        }}
                      />
                      {errors.cvv && <span style={{ fontSize: '11px', color: '#EF4444' }}>{errors.cvv}</span>}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isPaying}
                    style={{
                      marginTop: '12px',
                      padding: '14px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: '#4F46E5',
                      color: '#FFFFFF',
                      fontSize: '15px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.2)'
                    }}
                    onMouseEnter={(e) => {
                      if (!isPaying) e.currentTarget.style.backgroundColor = '#4338CA'
                    }}
                    onMouseLeave={(e) => {
                      if (!isPaying) e.currentTarget.style.backgroundColor = '#4F46E5'
                    }}
                  >
                    {isPaying ? (
                      <>
                        <span style={{
                          display: 'inline-block',
                          width: '16px',
                          height: '16px',
                          border: '2px solid rgba(255,255,255,0.3)',
                          borderTopColor: 'white',
                          borderRadius: '50%',
                          animation: 'spin 0.8s linear infinite'
                        }} />
                        Processing Secure Payment...
                      </>
                    ) : (
                      <>
                        Confirm and Pay ₹{total.toLocaleString()} <ArrowRight size={16} />
                      </>
                    )}
                  </button>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center', marginTop: '4px' }}>
                    <Lock size={12} color="#94A3B8" />
                    <span style={{ fontSize: '11px', color: '#94A3B8' }}>SSL Secured AES-256 Transaction Gateway</span>
                  </div>
                </form>
              </div>

            </div>
          )}

          {/* STEP 3: PAYMENT & UPGRADE SUCCESS STATE */}
          {step === 'success' && (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '40px 20px',
              textAlign: 'center'
            }}>
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: '#ECFDF5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '20px',
                boxShadow: '0 4px 10px rgba(16, 185, 129, 0.15)'
              }}>
                <CheckCircle2 size={36} color="#10B981" />
              </div>

              <h4 style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', margin: '0 0 8px 0' }}>
                Subscription Upgraded!
              </h4>
              <p style={{ fontSize: '15px', color: '#475569', maxWidth: '460px', lineHeight: 1.6, margin: '0 0 28px 0' }}>
                Your tenant account was successfully upgraded to the <strong>{plan.name}</strong>. Your campaign limits and survey quotas are updated in real-time.
              </p>

              <button
                onClick={handleClose}
                style={{
                  padding: '12px 28px',
                  backgroundColor: '#0F172A',
                  color: '#FFFFFF',
                  borderRadius: '8px',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'background-color 0.15s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1E293B'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0F172A'}
              >
                Back to Workspace
              </button>
            </div>
          )}

        </div>
      </div>

      {/* Embedded CSS for spinner animation */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
