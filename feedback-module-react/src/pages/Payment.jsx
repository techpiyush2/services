import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldCheck, CreditCard, ChevronLeft, ArrowRight, Lock, CheckCircle2 } from 'lucide-react'

export default function Payment() {
  const navigate = useNavigate()
  const [cardNumber, setCardNumber] = useState('')
  const [cardName, setCardName] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')
  const [isPaying, setIsPaying] = useState(false)
  const [paymentSuccess, setPaymentSuccess] = useState(false)
  const [errors, setErrors] = useState({})

  // Format Card Number (adds spaces every 4 digits)
  const handleCardNumberChange = (e) => {
    let value = e.target.value.replace(/\D/g, '')
    if (value.length > 16) value = value.slice(0, 16)
    const formatted = value.match(/.{1,4}/g)?.join(' ') || ''
    setCardNumber(formatted)
    if (errors.cardNumber) setErrors({ ...errors, cardNumber: '' })
  }

  // Format Expiry Date (adds slash MM/YY)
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

  // Handle CVV Change (max 3 digits)
  const handleCvvChange = (e) => {
    let value = e.target.value.replace(/\D/g, '')
    if (value.length > 3) value = value.slice(0, 3)
    setCvv(value)
    if (errors.cvv) setErrors({ ...errors, cvv: '' })
  }

  // Handle Cardholder Name Change
  const handleNameChange = (e) => {
    setCardName(e.target.value.toUpperCase())
    if (errors.cardName) setErrors({ ...errors, cardName: '' })
  }

  const validate = () => {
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
      newErrors.cardName = 'Name is required.'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    setIsPaying(true)
    // Simulate transaction
    setTimeout(() => {
      setIsPaying(false)
      setPaymentSuccess(true)
      setTimeout(() => {
        navigate('/onboarding')
      }, 1500)
    }, 2000)
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#F8F9FB', fontFamily: 'Inter, sans-serif' }}>
      {/* Container wrapper */}
      <div style={{ maxWidth: 1100, width: '100%', margin: 'auto', display: 'flex', gap: 40, padding: 32 }}>
        
        {/* Left Side: Summary & Secure badging */}
        <div style={{ flex: 1.2, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <button 
            onClick={() => navigate('/settings')} // goes back
            style={{ 
              display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, 
              color: '#6B7280', fontWeight: 600, border: 'none', background: 'transparent',
              marginBottom: 32, cursor: 'pointer' 
            }}
          >
            <ChevronLeft size={16} /> Back to Plans
          </button>

          <h2 style={{ fontSize: 32, fontWeight: 800, color: '#111827', marginBottom: 12 }}>
            Complete your subscription.
          </h2>
          <p style={{ fontSize: 14, color: '#4B5563', lineHeight: 1.6, marginBottom: 32 }}>
            Get instant access to all professional features, AI intelligence analysis, unlimited custom survey creations, and Slack/Teams alerting modules.
          </p>

          {/* Pricing breakdown card */}
          <div style={{ 
            background: 'white', borderRadius: 16, border: '1px solid #E5E7EB', 
            padding: 24, boxShadow: '0 4px 12px rgba(0,0,0,0.02)', marginBottom: 28 
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
              <div>
                <span className="badge badge-accent" style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', marginBottom: 8 }}>STARTER PLAN</span>
                <h4 style={{ fontSize: 16, fontWeight: 700, color: '#111827' }}>Starter Subscription</h4>
                <p style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>Billed annually • 1 User</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: 24, fontWeight: 800, color: '#111827' }}>₹17,988</span>
                <p style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2 }}>₹1,499/mo equivalent</p>
              </div>
            </div>

            <div style={{ height: 1, background: '#F3F4F6', margin: '16px 0' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#4B5563', marginBottom: 8 }}>
              <span>Subtotal</span>
              <span>₹17,988.00</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#4B5563', marginBottom: 8 }}>
              <span>GST (18%)</span>
              <span>₹3,237.84</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#059669', fontWeight: 600, marginBottom: 8 }}>
              <span>Trial Period Extension Credit</span>
              <span>-₹0.00</span>
            </div>

            <div style={{ height: 1, background: '#E5E7EB', margin: '16px 0' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 15, fontWeight: 700, color: '#111827' }}>Total Due Today</span>
              <span style={{ fontSize: 24, fontWeight: 800, color: '#2563EB' }}>₹21,225.84</span>
            </div>
          </div>

          {/* Secure lock notice */}
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <div style={{ 
              width: 36, height: 36, borderRadius: 8, background: '#ECFDF5', 
              display: 'flex', alignItems: 'center', justifycontent: 'center', flexShrink: 0 
            }}>
              <ShieldCheck size={20} color="#10B981" style={{ margin: 'auto' }} />
            </div>
            <div>
              <p style={{ fontSize: 13, fontWeight: 600, color: '#111827', marginBottom: 2 }}>Secure Connection</p>
              <p style={{ fontSize: 12, color: '#6B7280', lineHeight: 1.5 }}>
                Your payment credentials are encrypted using bank-grade AES 256 SSL algorithms and processed via PCI-DSS compliant gateways.
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Credit Card Preview + Form */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          {/* Card preview representation */}
          <div style={{
            height: 200,
            background: 'linear-gradient(135deg, #1E3A8A 0%, #1D4ED8 40%, #7C3AED 100%)',
            borderRadius: 16,
            padding: 24,
            color: 'white',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 12px 32px rgba(37,99,235,0.18)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Background design elements */}
            <div style={{
              position: 'absolute', right: -40, top: -40, width: 140, height: 140,
              borderRadius: '50%', background: 'rgba(255,255,255,0.06)', pointerEvents: 'none'
            }} />
            <div style={{
              position: 'absolute', left: '20%', bottom: -50, width: 200, height: 200,
              borderRadius: '50%', background: 'rgba(255,255,255,0.03)', pointerEvents: 'none'
            }} />

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.08em', opacity: 0.8 }}>CX PLATINUM CARD</div>
              <CreditCard size={28} style={{ opacity: 0.9 }} />
            </div>

            {/* Card number */}
            <div style={{ 
              fontSize: 20, fontWeight: 600, letterSpacing: '0.15em', 
              fontFamily: 'monospace', margin: '20px 0 10px 0', zIndex: 1 
            }}>
              {cardNumber || '•••• •••• •••• ••••'}
            </div>

            {/* Bottom info */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', zIndex: 1 }}>
              <div>
                <div style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.6, marginBottom: 2 }}>Card Holder</div>
                <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.05em' }}>
                  {cardName || 'YOUR FULL NAME'}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.6, marginBottom: 2 }}>Expires</div>
                <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.05em' }}>
                  {expiry || 'MM/YY'}
                </div>
              </div>
            </div>
          </div>

          {/* Checkout Form */}
          <div style={{ 
            background: 'white', borderRadius: 16, border: '1px solid #E5E7EB', 
            padding: 28, boxShadow: '0 4px 12px rgba(0,0,0,0.02)' 
          }}>
            {paymentSuccess ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }} className="animate-fadeIn">
                <div style={{ 
                  width: 56, height: 56, borderRadius: '50%', background: '#ECFDF5', 
                  display: 'flex', alignItems: 'center', justifycontent: 'center', margin: '0 auto 16px' 
                }}>
                  <CheckCircle2 size={32} color="#10B981" style={{ margin: 'auto' }} />
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: '#111827', marginBottom: 6 }}>Payment Successful</h3>
                <p style={{ fontSize: 13, color: '#6B7280' }}>Preparing your custom CX dashboard setup...</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {/* Cardholder name */}
                <div className="input-group">
                  <label className="input-label">CARDHOLDER NAME</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="E.G. AKASH SHARMA"
                    value={cardName}
                    onChange={handleNameChange}
                    style={{ borderColor: errors.cardName ? '#EF4444' : '#D1D5DB' }}
                  />
                  {errors.cardName && <span style={{ fontSize: 11, color: '#EF4444' }}>{errors.cardName}</span>}
                </div>

                {/* Card number */}
                <div className="input-group">
                  <label className="input-label">CARD NUMBER</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      className="input"
                      placeholder="4111 2222 3333 4444"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      style={{ 
                        borderColor: errors.cardNumber ? '#EF4444' : '#D1D5DB',
                        paddingLeft: 36 
                      }}
                    />
                    <CreditCard size={16} color="#9CA3AF" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                  </div>
                  {errors.cardNumber && <span style={{ fontSize: 11, color: '#EF4444' }}>{errors.cardNumber}</span>}
                </div>

                {/* Expiry and CVV */}
                <div style={{ display: 'flex', gap: 16 }}>
                  <div className="input-group" style={{ flex: 1 }}>
                    <label className="input-label">EXPIRY DATE</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="MM/YY"
                      value={expiry}
                      onChange={handleExpiryChange}
                      style={{ borderColor: errors.expiry ? '#EF4444' : '#D1D5DB' }}
                    />
                    {errors.expiry && <span style={{ fontSize: 11, color: '#EF4444' }}>{errors.expiry}</span>}
                  </div>

                  <div className="input-group" style={{ flex: 1 }}>
                    <label className="input-label">CVV / CVC</label>
                    <input
                      type="password"
                      className="input"
                      placeholder="•••"
                      value={cvv}
                      onChange={handleCvvChange}
                      style={{ borderColor: errors.cvv ? '#EF4444' : '#D1D5DB' }}
                    />
                    {errors.cvv && <span style={{ fontSize: 11, color: '#EF4444' }}>{errors.cvv}</span>}
                  </div>
                </div>

                {/* Secured by text */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center', marginTop: 8 }}>
                  <Lock size={12} color="#9CA3AF" />
                  <span style={{ fontSize: 11, color: '#9CA3AF' }}>AES 256 SSL Encrypted Transaction</span>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isPaying}
                  className="btn btn-primary btn-lg"
                  style={{ justifyContent: 'center', width: '100%', padding: '12px 0', marginTop: 8 }}
                >
                  {isPaying ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="spin" style={{ display: 'inline-block', width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%' }} />
                      Processing Payment...
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      Pay ₹21,225.84 <ArrowRight size={16} />
                    </div>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
        
      </div>
    </div>
  )
}
