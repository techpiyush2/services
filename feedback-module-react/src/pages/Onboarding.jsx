import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Building2, Users, Goal, Target, Star, Smile, Sparkles, Check,
  ArrowRight, Phone, Mail, Award, TrendingDown, ClipboardList, CheckCircle2
} from 'lucide-react'
import InputGroup from '../components/common/InputGroup'
import SelectDropdown from '../components/common/SelectDropdown'
import { useToast } from '../components/common/NotificationProvider'
import { api } from '../lib/api'

const GOALS = [
  { id: 'service', title: 'Improve Service Quality', desc: 'Identify bottlenecks in customer service delivery.', icon: Award, color: '#3B82F6', bg: '#EFF6FF' },
  { id: 'csat_nps', title: 'Measure CSAT/NPS', desc: 'Track key experience metrics across touchpoints.', icon: Smile, color: '#10B981', bg: '#ECFDF5' },
  { id: 'churn', title: 'Reduce Customer Churn', desc: 'Alert teams when detractors submit negative reviews.', icon: TrendingDown, color: '#EF4444', bg: '#FEF2F2' },
  { id: 'staff', title: 'Improve Staff Performance', desc: 'Drive agent accountability with alert governance.', icon: Users, color: '#F59E0B', bg: '#FFFBEB' },
  { id: 'product', title: 'Collect Product Feedback', desc: 'Gather user feature requests and satisfaction ratings.', icon: ClipboardList, color: '#7C3AED', bg: '#F5F3FF' },
  { id: 'employee', title: 'Employee Feedback', desc: 'Improve workplace environment and employee NPS.', icon: Target, color: '#0EA5E9', bg: '#F0F9FF' },
]

export default function Onboarding() {
  const navigate = useNavigate()
  const toast = useToast()
  const [step, setStep] = useState(1)

  // Step 1 states
  const [form, setForm] = useState({
    name: '',
    mobile: '',
    email: '',
    department: 'Customer Experience',
    businessName: '',
    businessType: 'SaaS / Tech',
    businessSize: '10-50',
    hasMultipleLocations: false
  })
  const [errors, setErrors] = useState({})

  // Step 2 states
  const [selectedGoals, setSelectedGoals] = useState([])

  const handleTextChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const toggleLocation = () => {
    setForm(prev => ({ ...prev, hasMultipleLocations: !prev.hasMultipleLocations }))
  }

  const handleGoalToggle = (id) => {
    setSelectedGoals(prev =>
      prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
    )
  }

  const validateStep1 = () => {
    const errs = {}
    if (!form.name.trim()) errs.name = 'Full name is required'
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Valid email is required'
    if (!form.mobile.trim() || form.mobile.length < 10) errs.mobile = 'Valid contact number is required'
    if (!form.businessName.trim()) errs.businessName = 'Business name is required'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const nextStep = () => {
    if (step === 1) {
      if (validateStep1()) setStep(2)
    } else if (step === 2) {
      if (selectedGoals.length === 0) {
        toast.warning('Please select at least one feedback goal to continue.')
        return
      }
      setStep(3)
    }
  }

  const prevStep = () => {
    setStep(prev => Math.max(prev - 1, 1))
  }

  const completeOnboarding = async () => {
    try {
      await api.tenant.completeOnboarding({
        name: form.name.trim(), mobile: form.mobile.trim(), department: form.department,
        businessName: form.businessName.trim(), businessType: form.businessType,
        businessSize: form.businessSize, hasMultipleLocations: form.hasMultipleLocations,
        goals: selectedGoals
      })
      const user = api.auth.getCurrentUser()
      localStorage.setItem('feedback.user', JSON.stringify({ ...user, tenantName: form.businessName, onboardingComplete: true }))
      toast.success('Workspace configured successfully.')
      navigate('/dashboard')
    } catch (error) {
      toast.error(error.message || 'Unable to save workspace settings.')
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#F8F9FB', fontFamily: 'Inter, sans-serif' }}>

      {/* Top Header / Progress Indicator */}
      <div style={{ background: 'white', borderBottom: '1px solid #E5E7EB', padding: '20px 0', sticky: 'top', zIndex: 10 }}>
        <div style={{ maxWidth: 800, margin: '0 auto', width: '100%', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: 'linear-gradient(135deg,#2563EB,#7C3AED)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Smile size={18} color="white" />
            </div>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#111827', letterSpacing: '-0.02em' }}>
              Feedback Survey
            </span>
          </div>

          {/* Stepper bubbles */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* Step 1 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: step >= 1 ? '#2563EB' : '#E5E7EB',
                color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 700, transition: 'all 0.3s'
              }}>
                {step > 1 ? <Check size={14} /> : '1'}
              </div>
              <span style={{ fontSize: 13, fontWeight: step === 1 ? 700 : 500, color: step === 1 ? '#2563EB' : '#6B7280' }}>Basics</span>
            </div>

            <div style={{ width: 32, height: 1, background: step >= 2 ? '#2563EB' : '#E5E7EB' }} />

            {/* Step 2 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: step >= 2 ? '#2563EB' : '#E5E7EB',
                color: step >= 2 ? 'white' : '#6B7280', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 700, transition: 'all 0.3s'
              }}>
                {step > 2 ? <Check size={14} /> : '2'}
              </div>
              <span style={{ fontSize: 13, fontWeight: step === 2 ? 700 : 500, color: step === 2 ? '#2563EB' : '#6B7280' }}>Goals</span>
            </div>

            <div style={{ width: 32, height: 1, background: step >= 3 ? '#2563EB' : '#E5E7EB' }} />

            {/* Step 3 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: step >= 3 ? '#10B981' : '#E5E7EB',
                color: step >= 3 ? 'white' : '#6B7280', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 700, transition: 'all 0.3s'
              }}>
                3
              </div>
              <span style={{ fontSize: 13, fontWeight: step === 3 ? 700 : 500, color: step === 3 ? '#10B981' : '#6B7280' }}>Setup</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Body */}
      <div style={{ flex: 1, display: 'flex', padding: '48px 24px' }}>
        <div style={{ maxWidth: 800, width: '100%', margin: 'auto', display: 'flex', flexDirection: 'column' }}>

          {/* STEP 1: Business Basics */}
          {step === 1 && (
            <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
              <div style={{ textAlign: 'center' }}>
                <h1 style={{ fontSize: 32, fontWeight: 800, color: '#111827', marginBottom: 12 }}>
                  Let's configure your workspace
                </h1>
                <p style={{ fontSize: 15, color: '#4B5563' }}>
                  Please fill in your basic business coordinates to let us tailor the CX dashboard layouts.
                </p>
              </div>

              <div style={{
                background: 'white', borderRadius: 16, border: '1px solid #E5E7EB',
                padding: 36, boxShadow: '0 4px 20px rgba(0,0,0,0.02)', display: 'flex', flexDirection: 'column', gap: 24
              }}>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: '#111827', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Building2 size={20} color="#2563EB" /> Business Basics
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  <InputGroup
                    label="FULL NAME"
                    name="name"
                    placeholder="e.g. Rahul Sharma"
                    value={form.name}
                    onChange={handleTextChange}
                    error={errors.name}
                  />

                  <InputGroup
                    label="CONTACT MOBILE"
                    name="mobile"
                    type="text"
                    placeholder="+91 98765 43210"
                    value={form.mobile}
                    onChange={handleTextChange}
                    error={errors.mobile}
                    icon={Phone}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  <InputGroup
                    label="BUSINESS EMAIL"
                    name="email"
                    type="email"
                    placeholder="rahul@company.com"
                    value={form.email}
                    onChange={handleTextChange}
                    error={errors.email}
                    icon={Mail}
                  />

                  <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label className="input-label" style={{ fontSize: 13, fontWeight: 500, color: 'var(--gray-700)' }}>DEPARTMENT / TEAM</label>
                    <SelectDropdown name="department" value={form.department} onChange={handleTextChange}>
                      <option>Customer Experience</option>
                      <option>Product Management</option>
                      <option>Customer Success</option>
                      <option>Operations & Support</option>
                      <option>HR & People Operations</option>
                    </SelectDropdown>
                  </div>
                </div>

                <div style={{ height: 1, background: '#F3F4F6', margin: '8px 0' }} />

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 20 }}>
                  <InputGroup
                    label="BUSINESS / COMPANY NAME"
                    name="businessName"
                    placeholder="e.g. Acme Corporation"
                    value={form.businessName}
                    onChange={handleTextChange}
                    error={errors.businessName}
                  />

                  <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label className="input-label" style={{ fontSize: 13, fontWeight: 500, color: 'var(--gray-700)' }}>BUSINESS INDUSTRY TYPE</label>
                    <SelectDropdown name="businessType" value={form.businessType} onChange={handleTextChange}>
                      <option>SaaS / Tech</option>
                      <option>Retail & E-commerce</option>
                      <option>Healthcare & Biotech</option>
                      <option>Banking & Finance</option>
                      <option>Education</option>
                      <option>Travel & Hospitality</option>
                    </SelectDropdown>
                  </div>
                </div>

                {/* Business Size radio group */}
                <div className="input-group">
                  <label className="input-label">COMPANY SIZE</label>
                  <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                    {['1-10', '10-50', '50-250', '250+'].map(size => (
                      <label key={size} style={{
                        flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
                        justifyContent: 'center', padding: '12px 0', border: '1px solid',
                        borderColor: form.businessSize === size ? '#2563EB' : '#E5E7EB',
                        borderRadius: 10, cursor: 'pointer', transition: 'all 0.15s',
                        background: form.businessSize === size ? '#EFF6FF' : 'white',
                        fontWeight: form.businessSize === size ? 600 : 400,
                        fontSize: 13, color: form.businessSize === size ? '#1D4ED8' : '#374151'
                      }}>
                        <input
                          type="radio"
                          name="businessSize"
                          value={size}
                          checked={form.businessSize === size}
                          onChange={handleTextChange}
                          style={{ display: 'none' }}
                        />
                        {size} members
                      </label>
                    ))}
                  </div>
                </div>

                {/* Multiple locations toggle */}
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  background: '#F9FAFB', padding: '16px 20px', borderRadius: 12, border: '1px solid #E5E7EB'
                }}>
                  <div>
                    <h5 style={{ fontSize: 13, fontWeight: 700, color: '#111827', marginBottom: 2 }}>Multiple Operating Locations</h5>
                    <p style={{ fontSize: 12, color: '#6B7280' }}>Enable location segmentation filters in dashboards and surveys.</p>
                  </div>
                  <div
                    onClick={toggleLocation}
                    className={`toggle ${form.hasMultipleLocations ? 'on' : ''}`}
                  >
                    <div className="toggle-knob" />
                  </div>
                </div>

                {/* Location Selection Input if Toggle is ON */}
                {form.hasMultipleLocations && (
                  <div className="input-group animate-slideUp">
                    <label className="input-label">ADD REGIONAL LOCATIONS (COMMA SEPARATED)</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g. Mumbai, Bangalore, Delhi NCR, London Office"
                    />
                  </div>
                )}

                {/* Submit row */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
                  <button
                    onClick={nextStep}
                    className="btn btn-primary btn-lg"
                    style={{ gap: 6 }}
                  >
                    Next Step: Goals <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Feedback Goals */}
          {step === 2 && (
            <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
              <div style={{ textAlign: 'center' }}>
                <h1 style={{ fontSize: 32, fontWeight: 800, color: '#111827', marginBottom: 12 }}>
                  What are your feedback goals?
                </h1>
                <p style={{ fontSize: 15, color: '#4B5563' }}>
                  Select the main objectives you want to achieve with the platform. You can pick multiple.
                </p>
              </div>

              {/* Grid of goals */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                {GOALS.map(goal => {
                  const isSelected = selectedGoals.includes(goal.id)
                  const Icon = goal.icon
                  return (
                    <div
                      key={goal.id}
                      onClick={() => handleGoalToggle(goal.id)}
                      style={{
                        background: 'white',
                        border: isSelected ? `2.5px solid #2563EB` : '1px solid #E5E7EB',
                        borderRadius: 14,
                        padding: 24,
                        cursor: 'pointer',
                        boxShadow: isSelected ? '0 8px 24px rgba(37,99,235,0.06)' : 'var(--shadow-sm)',
                        transform: isSelected ? 'scale(1.01)' : 'none',
                        transition: 'all 0.2s',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        minHeight: 160
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                          <div style={{
                            width: 44, height: 44, borderRadius: 10, background: goal.bg,
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                          }}>
                            <Icon size={20} color={goal.color} />
                          </div>

                          <div style={{
                            width: 22, height: 22, borderRadius: '50%',
                            border: isSelected ? 'none' : '2px solid #E5E7EB',
                            background: isSelected ? '#2563EB' : 'transparent',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            transition: 'all 0.15s'
                          }}>
                            {isSelected && <Check size={12} color="white" strokeWidth={3} />}
                          </div>
                        </div>

                        <h4 style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginBottom: 6 }}>{goal.title}</h4>
                        <p style={{ fontSize: 12, color: '#6B7280', lineHeight: 1.5 }}>{goal.desc}</p>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Navigation buttons */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
                <button
                  onClick={prevStep}
                  className="btn btn-outline btn-lg"
                >
                  Back
                </button>
                <button
                  onClick={nextStep}
                  className="btn btn-primary btn-lg"
                  style={{ gap: 6 }}
                >
                  Configure Dashboard <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Setup & Celebrations */}
          {step === 3 && (
            <div className="animate-fadeIn" style={{ textAlign: 'center', maxWidth: 540, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 32 }}>

              <div style={{
                background: 'white',
                border: '1px solid #E5E7EB',
                borderRadius: 24,
                padding: '48px 36px',
                boxShadow: '0 12px 40px rgba(0,0,0,0.04)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                position: 'relative',
                overflow: 'hidden'
              }}>
                {/* Celebratory sparkles */}
                <div style={{
                  position: 'absolute', top: 24, left: 24,
                  animation: 'pulse-ring 2s infinite'
                }}>
                  <Sparkles size={24} color="#F59E0B" />
                </div>
                <div style={{
                  position: 'absolute', bottom: 24, right: 24,
                  animation: 'pulse-ring 2.5s infinite'
                }}>
                  <Sparkles size={20} color="#7C3AED" />
                </div>

                {/* Big check icon */}
                <div style={{
                  width: 80, height: 80, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #10B981, #059669)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 8px 24px rgba(16,185,129,0.3)',
                  marginBottom: 28,
                  animation: 'slideUp 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
                }}>
                  <CheckCircle2 size={44} color="white" />
                </div>

                <h2 style={{ fontSize: 26, fontWeight: 800, color: '#111827', marginBottom: 12 }}>
                  Workspace setup complete!
                </h2>

                <p style={{ fontSize: 13, color: '#6B7280', lineHeight: 1.6, marginBottom: 28 }}>
                  Our AI is currently syncing templates for <strong>{form.businessName}</strong> to optimize tracking for <strong>{selectedGoals.length} feedback goals</strong>. Your secure customer portals are ready to publish.
                </p>

                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12, background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 14, padding: 18, marginBottom: 32, textAlign: 'left' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                    <span style={{ color: '#6B7280' }}>Organization:</span>
                    <span style={{ fontWeight: 600, color: '#111827' }}>{form.businessName}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                    <span style={{ color: '#6B7280' }}>Assigned Administrator:</span>
                    <span style={{ fontWeight: 600, color: '#111827' }}>{form.name}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                    <span style={{ color: '#6B7280' }}>Integrations ready:</span>
                    <span style={{ fontWeight: 600, color: '#111827' }}>Slack, Email Channel</span>
                  </div>
                </div>

                <button
                  onClick={completeOnboarding}
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%', padding: '12px 0', justifyContent: 'center', gap: 8, fontSize: 15 }}
                >
                  Launch Dashboard <ArrowRight size={16} />
                </button>
              </div>

            </div>
          )}

        </div>
      </div>

    </div>
  )
}
