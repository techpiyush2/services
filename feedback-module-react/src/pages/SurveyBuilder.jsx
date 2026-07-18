import { useState, useEffect } from 'react'
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft, Plus, GripVertical, Trash2, Copy, Settings, Eye, Save,
  Mail, Link2, Monitor, MessageSquare, Star, FileText, Sparkles, X, Check,
  Pencil, Send, Shield, Smartphone, HelpCircle, CheckCircle, ChevronLeft, ChevronRight, Play, Pause,
  Download, Phone, Image, ToggleLeft, Hash, LayoutGrid, Sliders, SlidersHorizontal, ArrowUpDown,
  Users, Calendar, ChevronDown, CreditCard, ShieldCheck, Globe, PenLine, Layers, Camera, Mic,
  Type, Calculator, Upload, List
} from 'lucide-react'
import { api } from '../lib/api'
import SelectDropdown from '../components/common/SelectDropdown'
import { useToast } from '../components/common/NotificationProvider'

// Mock Themes preset defined in Figma
const CURATED_THEMES = [
  {
    id: 'lumina-blue',
    name: 'Lumina Blue',
    primary: '#155DFC',
    hover: '#1146E5',
    shadow: 'rgba(21, 93, 252, 0.3)',
    light: 'rgba(21, 93, 252, 0.08)',
    gradient: 'linear-gradient(135deg, #155DFC 0%, #1146E5 100%)',
    desc: 'Default identity, clean and corporate.'
  },
  {
    id: 'royal-violet',
    name: 'Royal Violet',
    primary: '#7C3AED',
    hover: '#6D28D9',
    shadow: 'rgba(124, 58, 237, 0.3)',
    light: 'rgba(124, 58, 237, 0.08)',
    gradient: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
    desc: 'Sleek violet theme, artistic and modern.'
  },
  {
    id: 'forest-emerald',
    name: 'Forest Emerald',
    primary: '#10B981',
    hover: '#059669',
    shadow: 'rgba(16, 185, 129, 0.3)',
    light: 'rgba(16, 185, 129, 0.08)',
    gradient: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    desc: 'Natural mint theme, eco-friendly and organic.'
  },
  {
    id: 'sunset-coral',
    name: 'Sunset Coral',
    primary: '#EC4899',
    hover: '#DB2777',
    shadow: 'rgba(236, 72, 153, 0.3)',
    light: 'rgba(236, 72, 153, 0.08)',
    gradient: 'linear-gradient(135deg, #EC4899 0%, #DB2777 100%)',
    desc: 'Friendly coral pink, warm and energetic.'
  },
  {
    id: 'midnight-onyx',
    name: 'Midnight Onyx',
    primary: '#0F172B',
    hover: '#1D2939',
    shadow: 'rgba(15, 23, 42, 0.3)',
    light: 'rgba(15, 23, 42, 0.08)',
    gradient: 'linear-gradient(135deg, #0F172B 0%, #1D2939 100%)',
    desc: 'Sleek, high contrast minimalist charcoal.'
  }
];

// Mock Templates defined in Figma
const MOCK_TEMPLATES = [
  {
    id: 't-1',
    name: 'Customer Satisfaction Survey',
    description: 'Measure overall customer satisfaction and consultation quality.',
    questionsCount: 8,
    category: 'Customer Feedback',
    gradient: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
    iconColor: '#1D4ED8',
    questions: [
      { id: 'q1', type: 'rating', text: 'How would you rate the overall quality of the sales consultation?', required: true, leftLabel: 'Poor', rightLabel: 'Excellent', steps: 5 },
      { id: 'q2', type: 'rating', text: 'How well did the sales representative understand your business needs?', required: true, leftLabel: 'Not well', rightLabel: 'Very well', steps: 5 },
      { id: 'q3', type: 'mcq', text: 'Which aspects of the consultation were most valuable?', required: false, options: ['Product demonstration', 'Pricing discussion', 'ROI analysis', 'Implementation timeline', 'Custom solution design'] },
      { id: 'q4', type: 'boolean', text: 'Did the sales team provide clear and comprehensive answers to your questions?', required: true },
      { id: 'q5', type: 'text', text: 'What additional information would have been helpful during the consultation?', required: false },
      { id: 'q6', type: 'rating', text: 'How likely are you to recommend our sales team to a colleague?', required: true, leftLabel: 'Not likely', rightLabel: 'Very likely', steps: 5 },
      { id: 'q7', type: 'text', text: 'What could we improve in our sales consultation process?', required: false },
      { id: 'q8', type: 'nps', text: 'How likely are you to proceed with our proposed solution? (0-10)', required: true, leftLabel: 'Least likely', middleLabel: 'Neutral', rightLabel: 'Most likely', steps: 10 }
    ]
  },
  {
    id: 't-2',
    name: 'Online Suggestion Box',
    description: 'Collect suggestions and features feedback from potential clients.',
    questionsCount: 3,
    category: 'Customer Feedback',
    gradient: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)',
    iconColor: '#D97706',
    questions: [
      { id: 'q1', type: 'text', text: 'What suggestions or improvements do you have for our platform?', required: true },
      { id: 'q2', type: 'text', text: 'What features would you like to see next?', required: false },
      { id: 'q3', type: 'boolean', text: 'Would you be open to a follow-up interview to discuss your ideas?', required: true }
    ]
  },
  {
    id: 't-3',
    name: 'Employee Engagement',
    description: 'Assess employee satisfaction, morale, and company alignment.',
    questionsCount: 3,
    category: 'Employee',
    gradient: 'linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 100%)',
    iconColor: '#7C3AED',
    questions: [
      { id: 'q1', type: 'rating', text: 'How happy are you working at our company?', required: true, steps: 5 },
      { id: 'q2', type: 'boolean', text: 'Do you feel your contributions are valued by your team?', required: true },
      { id: 'q3', type: 'text', text: 'What could we do to improve company culture?', required: false }
    ]
  },
  {
    id: 't-4',
    name: 'Proposal Review Feedback',
    description: 'Gather insights and ratings on project proposal quality.',
    questionsCount: 4,
    category: 'Product',
    gradient: 'linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%)',
    iconColor: '#0284C7',
    questions: [
      { id: 'q1', type: 'rating', text: 'How would you rate the clarity of the proposal?', required: true, steps: 5 },
      { id: 'q2', type: 'rating', text: 'How would you rate the alignment with our requirements?', required: true, steps: 5 },
      { id: 'q3', type: 'mcq', text: 'What section needs the most refinement?', required: false, options: ['Pricing', 'Timeline', 'Technical Scope', 'Service Level Agreement'] },
      { id: 'q4', type: 'text', text: 'Please share any specific suggestions.', required: false }
    ]
  },
  {
    id: 't-5',
    name: 'Market Research Study',
    description: 'Understand target market trends, demands, and user habits.',
    questionsCount: 5,
    category: 'Market Research',
    gradient: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
    iconColor: '#059669',
    questions: [
      { id: 'q1', type: 'mcq', text: 'Which platforms do you use daily?', required: true, options: ['Mobile App', 'Web Portal', 'Desktop App'] },
      { id: 'q2', type: 'rating', text: 'How satisfied are you with your current tools?', required: true, steps: 5 },
      { id: 'q3', type: 'text', text: 'What is the biggest pain point you experience?', required: false }
    ]
  },
  {
    id: 't-6',
    name: 'Event Feedback Form',
    description: 'Collect attendee feedback and rating metrics post-event.',
    questionsCount: 4,
    category: 'Event',
    gradient: 'linear-gradient(135deg, #FEF2FE 0%, #FEE2FE 100%)',
    iconColor: '#DB2777',
    questions: [
      { id: 'q1', type: 'rating', text: 'How would you rate the event overall?', required: true, steps: 5 },
      { id: 'q2', type: 'rating', text: 'How valuable did you find the speakers?', required: true, steps: 5 },
      { id: 'q3', type: 'boolean', text: 'Would you attend next year\'s event?', required: true },
      { id: 'q4', type: 'text', text: 'What was your favorite session?', required: false }
    ]
  }
];

// All Question Types available in palette
const PALETTE_FREQUENTLY = [
  { id: 'nps', label: 'Opinion Scale', desc: '0 to 10 scale', icon: BarText },
  { id: 'mcq', label: 'Multiple Choice', desc: 'Single/multi select', icon: CheckSquare },
  { id: 'rating', label: 'Rating', desc: 'Custom star count', icon: Star },
  { id: 'text', label: 'Text', desc: 'Free-form answers', icon: AlignLeft },
  { id: 'email', label: 'Email', desc: 'Valid email field', icon: Mail },
  { id: 'contact', label: 'Contact Form', desc: 'Basic info details', icon: FileText },
  { id: 'phone', label: 'Phone Number', desc: 'Numeric field', icon: Smartphone }
];

const PALETTE_OTHERS = [
  { id: 'picture', label: 'Picture Choice', desc: 'Select from images' },
  { id: 'boolean', label: 'Yes or No', desc: 'Simple toggle switch' },
  { id: 'upload', label: 'Upload', desc: 'File uploads' },
  { id: 'matrix', label: 'Matrix', desc: 'Grid style scoring' },
  { id: 'slider', label: 'Slider', desc: 'Draggable ranges' },
  { id: 'rank', label: 'Rank Order', desc: 'Sort preferences' },
  { id: 'dropdown', label: 'Dropdown', desc: 'Select from dropdown' },
  { id: 'consent', label: 'Consent/Agreement', desc: 'Terms checklist' },
  { id: 'heatmap', label: 'Heatmap', desc: 'Click mapping' },
  { id: 'audio', label: 'Record Audio', desc: 'Voice feedback' },
  { id: 'thankyou', label: 'Thank you page', desc: 'Success screen' },
  { id: 'welcome', label: 'Welcome page', desc: 'Landing screen' }
];

// Helper icons for builder palette since lucide might not map everything directly
function BarText(props) { return <span style={{ fontSize: 16, fontWeight: 700 }}>0-10</span> }
function CheckSquare(props) { return <span style={{ fontSize: 16, fontWeight: 700 }}>A B</span> }
function AlignLeft(props) { return <span style={{ fontSize: 16, fontWeight: 700 }}>✍️</span> }

// Renders the preview styling dynamically for any given question type (Canvas & Preview Modal)
function renderQuestionPreview(q, isInteractive = false, currentVal = null, onSelect = null) {
  const primaryColor = 'var(--primary)';
  const lightColor = 'var(--primary-light)';

  // NPS
  if (q.type === 'nps') {
    return (
      <div>
        <div style={{ display: 'flex', gap: 4, justifyContent: 'space-between', flexWrap: 'wrap' }}>
          {Array.from({ length: 11 }).map((_, i) => {
            const isSelected = currentVal === i;
            return (
              <button
                key={i}
                type="button"
                disabled={!isInteractive}
                onClick={() => onSelect && onSelect(q.id, i)}
                style={{
                  flex: '1 0 30px', height: 34, borderRadius: 6,
                  border: isSelected ? `2px solid ${primaryColor}` : '1.5px solid #E2E8F0',
                  background: isSelected ? lightColor : 'white',
                  color: isSelected ? primaryColor : '#334155',
                  fontWeight: 700, fontSize: 12, cursor: isInteractive ? 'pointer' : 'default',
                  transition: 'all 0.15s'
                }}
              >
                {i}
              </button>
            );
          })}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
          <span style={{ fontSize: 10, color: '#EF4444', fontWeight: 500 }}>{q.leftLabel || 'Least likely'}</span>
          <span style={{ fontSize: 10, color: '#6B7280', fontWeight: 500 }}>{q.middleLabel || 'Neutral'}</span>
          <span style={{ fontSize: 10, color: '#10B981', fontWeight: 500 }}>{q.rightLabel || 'Most likely'}</span>
        </div>
      </div>
    );
  }

  // RATING
  if (q.type === 'rating') {
    const steps = q.steps || 5;
    return (
      <div>
        <div style={{ display: 'flex', gap: 6 }}>
          {Array.from({ length: steps }).map((_, i) => {
            const val = i + 1;
            const isSelected = isInteractive ? (currentVal >= val) : false;
            return (
              <button
                key={i}
                type="button"
                disabled={!isInteractive}
                onClick={() => onSelect && onSelect(q.id, val)}
                style={{
                  border: 'none', background: 'transparent',
                  color: isSelected ? '#F59E0B' : '#E2E8F0',
                  fontSize: 24, cursor: isInteractive ? 'pointer' : 'default',
                  padding: 0, transition: 'transform 0.1s'
                }}
              >
                ★
              </button>
            );
          })}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
          <span style={{ fontSize: 10, color: '#94A3B8' }}>{q.leftLabel || 'Poor'}</span>
          <span style={{ fontSize: 10, color: '#94A3B8' }}>{q.rightLabel || 'Excellent'}</span>
        </div>
      </div>
    );
  }

  // MCQ
  if (q.type === 'mcq') {
    const options = q.options?.length > 0 ? q.options : ['Option 1', 'Option 2', 'Option 3'];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {options.map(opt => {
          const isSelected = currentVal === opt;
          return (
            <button
              key={opt}
              type="button"
              disabled={!isInteractive}
              onClick={() => onSelect && onSelect(q.id, opt)}
              style={{
                width: '100%', padding: '10px 14px', borderRadius: 8,
                border: isSelected ? `2px solid ${primaryColor}` : '1.5px solid #E2E8F0',
                background: isSelected ? lightColor : '#F8FAFC',
                color: isSelected ? primaryColor : '#334155',
                fontSize: 12, fontWeight: isSelected ? 600 : 500,
                textAlign: 'left', cursor: isInteractive ? 'pointer' : 'default',
                transition: 'all 0.15s'
              }}
            >
              {opt}
            </button>
          );
        })}
      </div>
    );
  }

  // YES or NO (boolean)
  if (q.type === 'boolean') {
    return (
      <div style={{ display: 'flex', gap: 10 }}>
        {['Yes', 'No'].map(opt => {
          const isSelected = currentVal === opt;
          return (
            <button
              key={opt}
              type="button"
              disabled={!isInteractive}
              onClick={() => onSelect && onSelect(q.id, opt)}
              style={{
                flex: 1, padding: '10px 14px', borderRadius: 8,
                border: isSelected ? `2px solid ${primaryColor}` : '1.5px solid #E2E8F0',
                background: isSelected ? lightColor : 'white',
                color: isSelected ? primaryColor : '#334155',
                fontSize: 13, fontWeight: 600, cursor: isInteractive ? 'pointer' : 'default',
                transition: 'all 0.15s'
              }}
            >
              {opt}
            </button>
          );
        })}
      </div>
    );
  }

  // TEXT
  if (q.type === 'text') {
    return (
      <textarea
        disabled={!isInteractive}
        value={currentVal || ''}
        placeholder="Type your response here..."
        onChange={e => onSelect && onSelect(q.id, e.target.value)}
        style={{
          width: '100%', minHeight: 60, padding: 10, borderRadius: 8,
          border: '1.5px solid #CBD5E1', fontSize: 12, outline: 'none', resize: 'vertical'
        }}
      />
    );
  }

  // EMAIL
  if (q.type === 'email') {
    return (
      <input
        type="email"
        disabled={!isInteractive}
        value={currentVal || ''}
        placeholder="email@example.com"
        onChange={e => onSelect && onSelect(q.id, e.target.value)}
        style={{
          width: '100%', padding: '10px 14px', borderRadius: 8,
          border: '1.5px solid #CBD5E1', fontSize: 12, outline: 'none'
        }}
      />
    );
  }

  // PHONE
  if (q.type === 'phone') {
    return (
      <input
        type="tel"
        disabled={!isInteractive}
        value={currentVal || ''}
        placeholder="+1 (555) 000-0000"
        onChange={e => onSelect && onSelect(q.id, e.target.value)}
        style={{
          width: '100%', padding: '10px 14px', borderRadius: 8,
          border: '1.5px solid #CBD5E1', fontSize: 12, outline: 'none'
        }}
      />
    );
  }

  // CONTACT
  if (q.type === 'contact') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <input
          type="text"
          disabled={!isInteractive}
          value={currentVal?.name || ''}
          placeholder="Full Name"
          onChange={e => onSelect && onSelect(q.id, { ...currentVal, name: e.target.value })}
          style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1.5px solid #CBD5E1', fontSize: 12, outline: 'none' }}
        />
        <input
          type="email"
          disabled={!isInteractive}
          value={currentVal?.email || ''}
          placeholder="Email Address"
          onChange={e => onSelect && onSelect(q.id, { ...currentVal, email: e.target.value })}
          style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1.5px solid #CBD5E1', fontSize: 12, outline: 'none' }}
        />
      </div>
    );
  }

  // SLIDER
  if (q.type === 'slider') {
    const val = isInteractive ? (currentVal !== null ? currentVal : 50) : 75;
    return (
      <div style={{ padding: '8px 4px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <input
            type="range"
            min="0"
            max="100"
            disabled={!isInteractive}
            value={val}
            onChange={e => onSelect && onSelect(q.id, parseInt(e.target.value))}
            style={{
              flex: 1, height: 6, background: '#E2E8F0', borderRadius: 3,
              appearance: 'none', cursor: isInteractive ? 'pointer' : 'default', outline: 'none'
            }}
          />
          <span style={{ fontSize: 14, fontWeight: 700, color: primaryColor, minWidth: 28, textAlign: 'right' }}>
            {val}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 10, color: '#94A3B8' }}>
          <span>Min (0)</span>
          <span>Max (100)</span>
        </div>
      </div>
    );
  }

  // BIPOLAR MATRIX / MATRIX
  if (q.type === 'matrix' || q.type === 'bipolar') {
    const defaultRows = q.type === 'bipolar'
      ? ['Design quality', 'Speed/Performance']
      : ['Overall product quality', 'Customer Support quality', 'Value for money'];
    const defaultColumns = q.type === 'bipolar'
      ? ['Slow / Bad', 'Neutral', 'Fast / Great']
      : ['1', '2', '3', '4', '5'];
    const rows = q.rows?.length > 0 ? q.rows : defaultRows;
    const columns = q.columns?.length > 0 ? q.columns : defaultColumns;

    return (
      <div style={{ border: '1.5px solid #E2E8F0', borderRadius: 10, background: 'white', overflow: 'hidden' }}>
        {/* Header Row */}
        <div style={{ display: 'grid', gridTemplateColumns: `2fr repeat(${columns.length}, 1fr)`, background: '#F8FAFC', borderBottom: '1.5px solid #E2E8F0', padding: '10px 14px' }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#64748B' }}>Aspect</span>
          {columns.map(col => (
            <span key={col} style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textAlign: 'center' }}>{col}</span>
          ))}
        </div>

        {/* Rows */}
        {rows.map((rowName, rowIdx) => {
          const rowVal = isInteractive ? ((currentVal && currentVal[rowName]) || null) : (q.type === 'bipolar' ? (rowIdx === 0 ? 'Slow / Bad' : 'Fast / Great') : '4');
          return (
            <div key={rowName} style={{ display: 'grid', gridTemplateColumns: `2fr repeat(${columns.length}, 1fr)`, borderBottom: rowIdx < rows.length - 1 ? '1.5px solid #E2E8F0' : 'none', padding: '12px 14px', alignItems: 'center' }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>{rowName}</span>
              {columns.map(col => {
                const isSelected = rowVal === col;
                return (
                  <div key={col} style={{ display: 'flex', justifyContent: 'center' }}>
                    <button
                      type="button"
                      disabled={!isInteractive}
                      onClick={() => {
                        const nextVal = { ...(currentVal || {}), [rowName]: col };
                        onSelect && onSelect(q.id, nextVal);
                      }}
                      style={{
                        width: 18, height: 18, borderRadius: '50%',
                        border: isSelected ? `5px solid ${primaryColor}` : '1.5px solid #CBD5E1',
                        background: 'white', cursor: isInteractive ? 'pointer' : 'default', transition: 'all 0.15s'
                      }}
                    />
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    );
  }

  // RANK ORDER
  if (q.type === 'rank') {
    const items = q.options?.length > 0 ? q.options : ['Product Catalog', 'Checkout Flow', 'Support Chat'];

    const rankVals = currentVal || [];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {items.map((item, idx) => {
          const rankIdx = isInteractive ? rankVals.indexOf(item) : (idx === 0 ? 0 : idx === 1 ? 1 : -1);
          const isRanked = isInteractive ? (rankIdx !== -1) : (idx < 2);
          return (
            <div
              key={item}
              onClick={() => {
                if (!isInteractive) return;
                let nextRankVals = [...rankVals];
                if (isRanked) {
                  nextRankVals.splice(rankIdx, 1);
                } else {
                  nextRankVals.push(item);
                }
                onSelect && onSelect(q.id, nextRankVals);
              }}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 14px', border: isRanked ? `2px solid ${primaryColor}` : '1.5px solid #E2E8F0',
                background: isRanked ? lightColor : 'white', borderRadius: 8,
                cursor: isInteractive ? 'pointer' : 'default', transition: 'all 0.15s'
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>{item}</span>
              <span style={{
                width: 22, height: 22, borderRadius: '50%',
                border: `1.5px solid ${isRanked ? primaryColor : '#CBD5E1'}`,
                background: isRanked ? primaryColor : 'transparent',
                color: isRanked ? 'white' : '#CBD5E1',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 700
              }}>
                {isRanked ? rankIdx + 1 : ''}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  // PICTURE CHOICE
  if (q.type === 'picture') {
    const pictures = q.pictures?.length > 0 ? q.pictures : [
      { id: 'p1', label: 'Option A', url: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=150&auto=format&fit=crop&q=60' },
      { id: 'p2', label: 'Option B', url: 'https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=150&auto=format&fit=crop&q=60' }
    ];
    return (
      <div style={{ display: 'flex', gap: 12 }}>
        {pictures.map(p => {
          const isSelected = isInteractive ? (currentVal === p.id) : (p.id === 'p1');
          return (
            <div
              key={p.id}
              onClick={() => onSelect && onSelect(q.id, p.id)}
              style={{
                flex: 1, border: isSelected ? `2.5px solid ${primaryColor}` : '1.5px solid #E2E8F0',
                borderRadius: 10, overflow: 'hidden', cursor: isInteractive ? 'pointer' : 'default',
                transition: 'all 0.15s', background: 'white'
              }}
            >
              <img src={p.url} alt={p.label} style={{ width: '100%', height: 90, objectFit: 'cover' }} />
              <div style={{ padding: '8px 10px', textAlign: 'center', fontSize: 12, fontWeight: 700, color: isSelected ? primaryColor : '#334155' }}>
                {p.label}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // DROPDOWN
  if (q.type === 'dropdown') {
    const options = q.options?.length > 0 ? q.options : ['Option A', 'Option B', 'Option C'];
    const displayVal = isInteractive ? (currentVal || 'Select an option...') : options[0];
    return (
      <div style={{ position: 'relative' }}>
        <select
          disabled={!isInteractive}
          value={isInteractive ? (currentVal || '') : options[0]}
          onChange={e => onSelect && onSelect(q.id, e.target.value)}
          style={{
            width: '100%', padding: '10px 14px', borderRadius: 8,
            border: '1.5px solid #CBD5E1', fontSize: 13, background: 'white',
            color: isInteractive && !currentVal ? '#9CA3AF' : '#334155', fontWeight: 500,
            appearance: 'none'
          }}
        >
          {isInteractive && <option value="" disabled>Select an option...</option>}
          {options.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>
    );
  }

  // CONSENT / AGREEMENT
  if (q.type === 'consent') {
    const isSelected = isInteractive ? (!!currentVal) : true;
    const consentText = q.consentText || 'I agree to the Terms of Service and consent to having my feedback processed in accordance with the Privacy Policy.';
    return (
      <div
        onClick={() => onSelect && onSelect(q.id, !isSelected)}
        style={{ display: 'flex', gap: 10, alignItems: 'flex-start', cursor: isInteractive ? 'pointer' : 'default' }}
      >
        <span style={{
          width: 18, height: 18, borderRadius: 4, flexShrink: 0,
          border: isSelected ? `2px solid ${primaryColor}` : '1.5px solid #CBD5E1',
          background: isSelected ? primaryColor : 'white',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          {isSelected && <span style={{ color: 'white', fontSize: 11, fontWeight: 900 }}>✓</span>}
        </span>
        <span style={{ fontSize: 12, color: '#4B5563', lineHeight: 1.5 }}>
          {consentText}
        </span>
      </div>
    );
  }

  // UPLOAD
  if (q.type === 'upload') {
    return (
      <div style={{
        width: '100%', border: '2px dashed #CBD5E1', borderRadius: 10,
        padding: '24px 16px', textAlign: 'center', background: '#F8FAFC',
        cursor: isInteractive ? 'pointer' : 'default'
      }}>
        <div style={{ fontSize: 24, marginBottom: 6 }}>☁️</div>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#334155' }}>Choose file to upload</span>
        <p style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>PDF, PNG, JPG or CSV up to 10MB</p>
      </div>
    );
  }

  // SIGNATURE
  if (q.type === 'signature') {
    return (
      <div style={{
        width: '100%', height: 100, border: '1.5px solid #CBD5E1', borderRadius: 8,
        background: '#FAFBFD', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        <span style={{ fontSize: 12, color: '#94A3B8', fontStyle: 'italic' }}>Sign here...</span>
        <div style={{ position: 'absolute', bottom: 8, right: 12, fontSize: 12, color: '#94A3B8' }}>✍️</div>
      </div>
    );
  }

  // HEATMAP
  if (q.type === 'heatmap') {
    return (
      <div style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', border: '1.5px solid #E2E8F0' }}>
        <img src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&auto=format&fit=crop&q=60" alt="Website Heatmap Mockup" style={{ width: '100%', height: 120, objectFit: 'cover' }} />
        <div style={{
          position: 'absolute', top: '40%', left: '60%', width: 24, height: 24, borderRadius: '50%',
          background: 'rgba(239, 68, 68, 0.4)', border: '2px solid #EF4444',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#EF4444' }} />
        </div>
      </div>
    );
  }

  // DATE
  if (q.type === 'date') {
    const displayVal = isInteractive ? (currentVal || '') : '2026-07-10';
    return (
      <div style={{ position: 'relative' }}>
        <input
          type="date"
          disabled={!isInteractive}
          value={displayVal}
          onChange={e => onSelect && onSelect(q.id, e.target.value)}
          style={{
            width: '100%', padding: '10px 14px', borderRadius: 8,
            border: '1.5px solid #CBD5E1', fontSize: 13, background: 'white', color: '#334155'
          }}
        />
      </div>
    );
  }

  // NUMBER
  if (q.type === 'number') {
    const displayVal = isInteractive ? (currentVal || '') : '42';
    return (
      <input
        type="number"
        disabled={!isInteractive}
        value={displayVal}
        placeholder="Enter numerical value..."
        onChange={e => onSelect && onSelect(q.id, e.target.value)}
        style={{
          width: '100%', padding: '10px 14px', borderRadius: 8,
          border: '1.5px solid #CBD5E1', fontSize: 12, outline: 'none'
        }}
      />
    );
  }

  // RECORD AUDIO
  if (q.type === 'audio') {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '8px 0' }}>
        <button
          disabled={!isInteractive}
          type="button"
          style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 99,
            background: primaryColor, color: 'white', fontWeight: 600, fontSize: 13,
            boxShadow: `0 4px 10px ${lightColor}`
          }}
        >
          <span>🎤</span> Record Audio Feedback
        </button>
      </div>
    );
  }

  // WEBSITE
  if (q.type === 'website') {
    const displayVal = isInteractive ? (currentVal || '') : 'google.com';
    return (
      <div style={{ display: 'flex', borderRadius: 8, overflow: 'hidden', border: '1.5px solid #CBD5E1' }}>
        <span style={{ background: '#F1F5F9', borderRight: '1.5px solid #CBD5E1', padding: '10px 14px', fontSize: 12, color: '#64748B', fontWeight: 600 }}>
          https://
        </span>
        <input
          type="text"
          disabled={!isInteractive}
          value={displayVal}
          placeholder="example.com"
          onChange={e => onSelect && onSelect(q.id, e.target.value)}
          style={{ flex: 1, padding: '10px 14px', border: 'none', fontSize: 12, outline: 'none' }}
        />
      </div>
    );
  }

  // CONSTANT SUM
  if (q.type === 'constant_sum') {
    const items = q.options?.length > 0 ? q.options : ['Product Pricing', 'UI Aesthetics', 'Customer Support'];
    const defaultVals = {};
    items.forEach((item, i) => { defaultVals[item] = isInteractive ? 0 : Math.round(100 / items.length); });
    const sumVals = currentVal || defaultVals;
    const total = Object.values(sumVals).reduce((a, b) => a + Number(b), 0);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {items.map(item => (
          <div key={item} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', border: '1.5px solid #E2E8F0', borderRadius: 8, background: '#F8FAFC' }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>{item}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="number"
                disabled={!isInteractive}
                value={sumVals[item] || ''}
                onChange={e => {
                  const val = Math.min(100, Math.max(0, parseInt(e.target.value) || 0));
                  const nextSum = { ...sumVals, [item]: val };
                  onSelect && onSelect(q.id, nextSum);
                }}
                style={{ width: 60, padding: '6px 8px', borderRadius: 6, border: '1.5px solid #CBD5E1', fontSize: 12, textAlign: 'center', fontWeight: 700 }}
              />
              <span style={{ fontSize: 12, color: '#64748B', fontWeight: 700 }}>%</span>
            </div>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 12px', fontSize: 13, fontWeight: 700, color: total === 100 ? '#10B981' : '#EF4444' }}>
          <span>Total</span>
          <span>{total}% / 100%</span>
        </div>
      </div>
    );
  }

  // GROUP RATING
  if (q.type === 'group_rating') {
    const items = q.options?.length > 0 ? q.options : ['Speed & Load Times', 'Ease of Navigation', 'Help & Documentation'];
    const ratings = currentVal || {};
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {items.map((item, idx) => {
          const itemVal = isInteractive ? (ratings[item] || 0) : (idx === 0 ? 5 : idx === 1 ? 4 : 3);
          return (
            <div key={item} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', border: '1.5px solid #E2E8F0', borderRadius: 8, background: '#F8FAFC' }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>{item}</span>
              <div style={{ display: 'flex', gap: 4 }}>
                {Array.from({ length: 5 }).map((_, i) => {
                  const score = i + 1;
                  const isSelected = itemVal >= score;
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={!isInteractive}
                      onClick={() => {
                        const nextRatings = { ...ratings, [item]: score };
                        onSelect && onSelect(q.id, nextRatings);
                      }}
                      style={{
                        border: 'none', background: 'transparent',
                        color: isSelected ? '#F59E0B' : '#CBD5E1',
                        fontSize: 18, cursor: isInteractive ? 'pointer' : 'default', padding: 0
                      }}
                    >
                      ★
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // GROUP RANK
  if (q.type === 'group_rank') {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div style={{ border: '1.5px dashed #CBD5E1', borderRadius: 8, padding: '10px 12px', background: '#F8FAFC' }}>
          <h5 style={{ fontSize: 11, fontWeight: 700, color: '#64748B', marginBottom: 8, textTransform: 'uppercase' }}>Must Have</h5>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ padding: '6px 10px', background: 'white', border: '1.5px solid #E2E8F0', borderRadius: 6, fontSize: 11, fontWeight: 600, color: '#334155' }}>
              ✓ Simple Interface
            </div>
            <div style={{ padding: '6px 10px', background: 'white', border: '1.5px solid #E2E8F0', borderRadius: 6, fontSize: 11, fontWeight: 600, color: '#334155' }}>
              ✓ Auto-Save feature
            </div>
          </div>
        </div>
        <div style={{ border: '1.5px dashed #CBD5E1', borderRadius: 8, padding: '10px 12px', background: '#F8FAFC' }}>
          <h5 style={{ fontSize: 11, fontWeight: 700, color: '#64748B', marginBottom: 8, textTransform: 'uppercase' }}>Nice to Have</h5>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ padding: '6px 10px', background: 'white', border: '1.5px solid #E2E8F0', borderRadius: 6, fontSize: 11, fontWeight: 600, color: '#334155' }}>
              ✓ Dark Mode
            </div>
          </div>
        </div>
      </div>
    );
  }

  // MESSAGE
  if (q.type === 'message') {
    return (
      <div style={{ padding: '14px 18px', borderLeft: `4px solid ${primaryColor}`, background: lightColor, borderRadius: '0 8px 8px 0' }}>
        <p style={{ fontSize: 12, color: '#334155', margin: 0, lineHeight: 1.5, fontWeight: 500 }}>
          Please note that your responses are strictly confidential and will be used to improve the consulting services we offer.
        </p>
      </div>
    );
  }

  // PAYMENT
  if (q.type === 'payment') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 14, border: '1.5px solid #E2E8F0', borderRadius: 10, background: '#FAFBFD' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Secure Card Payment</span>
          <span style={{ fontSize: 16 }}>💳</span>
        </div>
        <input
          type="text"
          disabled
          placeholder="Card Number"
          style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1.5px solid #CBD5E1', fontSize: 12, outline: 'none', background: 'white' }}
        />
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            type="text"
            disabled
            placeholder="MM / YY"
            style={{ flex: 1, padding: '8px 12px', borderRadius: 6, border: '1.5px solid #CBD5E1', fontSize: 12, outline: 'none', background: 'white', textAlign: 'center' }}
          />
          <input
            type="text"
            disabled
            placeholder="CVC"
            style={{ flex: 1, padding: '8px 12px', borderRadius: 6, border: '1.5px solid #CBD5E1', fontSize: 12, outline: 'none', background: 'white', textAlign: 'center' }}
          />
        </div>
      </div>
    );
  }

  // PHOTO
  if (q.type === 'photo') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '16px 12px', border: '1.5 dashed #CBD5E1', borderRadius: 10, background: '#F8FAFC' }}>
        <span style={{ fontSize: 28 }}>📷</span>
        <button
          type="button"
          disabled={!isInteractive}
          style={{
            padding: '8px 16px', borderRadius: 6, background: 'white', color: '#334155',
            border: '1.5px solid #CBD5E1', fontSize: 12, fontWeight: 700, cursor: isInteractive ? 'pointer' : 'default'
          }}
        >
          Activate Camera
        </button>
      </div>
    );
  }

  // THANK YOU PAGE
  if (q.type === 'thankyou') {
    return (
      <div style={{ textAlign: 'center', padding: '24px 16px', background: '#F8FAFC', borderRadius: 10, border: '1.5px solid #E2E8F0' }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>🎉</div>
        <h4 style={{ fontSize: 14, fontWeight: 700, color: '#334155', marginBottom: 4 }}>Thank you for your feedback!</h4>
        <p style={{ fontSize: 11, color: '#64748B', margin: 0 }}>Your response has been saved successfully.</p>
      </div>
    );
  }

  // WELCOME PAGE
  if (q.type === 'welcome') {
    return (
      <div style={{ textAlign: 'center', padding: '28px 16px', background: '#F8FAFC', borderRadius: 10, border: '1.5px solid #E2E8F0' }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>👋</div>
        <h4 style={{ fontSize: 15, fontWeight: 800, color: '#334155', marginBottom: 6 }}>Welcome to our Feedback Survey</h4>
        <p style={{ fontSize: 11, color: '#64748B', marginBottom: 16 }}>Please take 2 minutes to share your thoughts.</p>
        <button
          type="button"
          disabled
          style={{
            padding: '8px 20px', borderRadius: 6, background: primaryColor, color: 'white',
            fontWeight: 700, fontSize: 12
          }}
        >
          Start Survey
        </button>
      </div>
    );
  }

  // Fallback for everything else
  return (
    <div style={{ marginTop: 14, padding: '10px 14px', border: '1px solid #E5E7EB', borderRadius: 8, color: '#9CA3AF', fontSize: 13, background: '#F9FAFB' }}>
      Input type placeholder...
    </div>
  );
}

// Reusable styled building blocks for the Question Settings side panel
function SettingsCard({ title, children }) {
  return (
    <div style={{ background: 'white', border: '1px solid #EEF1F6', borderRadius: 14, padding: 16, boxShadow: '0 1px 2px rgba(15,23,42,0.03)' }}>
      {title && (
        <label style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 10, display: 'block' }}>
          {title}
        </label>
      )}
      {children}
    </div>
  )
}

function FieldLabel({ children }) {
  return (
    <label style={{ fontSize: 11.5, fontWeight: 600, color: '#475569', marginBottom: 6, display: 'block' }}>
      {children}
    </label>
  )
}

function ModernInput({ style, ...props }) {
  return (
    <input
      {...props}
      style={{
        padding: '9px 12px', fontSize: 13, borderRadius: 9, border: '1.5px solid #E5E9F2',
        background: '#FAFBFC', color: '#1E293B', outline: 'none', width: '100%',
        transition: 'border-color 0.15s, background 0.15s', ...style
      }}
      onFocus={e => { e.target.style.borderColor = 'var(--primary)'; e.target.style.background = 'white' }}
      onBlur={e => { e.target.style.borderColor = '#E5E9F2'; e.target.style.background = '#FAFBFC' }}
    />
  )
}

function RemoveBtn({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        width: 28, height: 28, borderRadius: 8, flexShrink: 0, border: 'none',
        background: '#FEF2F2', color: '#EF4444', cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.15s'
      }}
      onMouseEnter={e => e.currentTarget.style.background = '#FEE2E2'}
      onMouseLeave={e => e.currentTarget.style.background = '#FEF2F2'}
    >
      <X size={13} />
    </button>
  )
}

function AddBtn({ onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 5, padding: '8px 0', fontSize: 12, fontWeight: 600,
        color: 'var(--primary)', border: 'none', background: 'none', cursor: 'pointer'
      }}
    >
      <Plus size={13} /> {label}
    </button>
  )
}

export default function SurveyBuilder() {
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const [searchParams] = useSearchParams()
  const projectIdParam = searchParams.get('projectId')
  const surveyId = searchParams.get('surveyId')

  const [projectId, setProjectId] = useState(projectIdParam || '')
  const [editingSurveyId, setEditingSurveyId] = useState(surveyId || null)
  const [projects, setProjects] = useState([])
  const [showPublishModal, setShowPublishModal] = useState(false)
  const [showPreviewModal, setShowPreviewModal] = useState(false)

  useEffect(() => {
    async function loadProjects() {
      try {
        const data = await api.projects.getAll()
        setProjects(data)
      } catch (err) {
        console.error('Failed to load projects:', err)
      }
    }
    loadProjects()
  }, [])

  // Step tracker: 'create' | 'templates' | 'preview' | 'build'
  const [step, setStep] = useState('create')
  const [showQTypePicker, setShowQTypePicker] = useState(true)

  // Core Survey settings
  const [name, setName] = useState('Customer Satisfaction Survey')
  const [type, setType] = useState('CSAT')
  const [qs, setQs] = useState([])
  const [activeQId, setActiveQId] = useState(null)

  // Templates variables
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')

  // Builder tab
  const [saving, setSaving] = useState(false)
  const user = api.auth.getCurrentUser()
  const isSuper = user?.role === 'SUPER_ADMIN'
  const [showSaveTemplateModal, setShowSaveTemplateModal] = useState(false)
  const [templateDesc, setTemplateDesc] = useState('')
  const [templateCategory, setTemplateCategory] = useState('Customer Feedback')
  const [showImportModal, setShowImportModal] = useState(false)
  const [importSearch, setImportSearch] = useState('')
  const [importTemplates, setImportTemplates] = useState(MOCK_TEMPLATES)
  const [selectedImportId, setSelectedImportId] = useState(null)
  const [showThemeModal, setShowThemeModal] = useState(false)
  const [selectedThemeId, setSelectedThemeId] = useState('lumina-blue')

  useEffect(() => {
    async function loadSurveyToEdit() {
      if (!editingSurveyId) return
      try {
        const survey = await api.surveys.getById(editingSurveyId)
        setName(survey.title)
        setType(survey.type)
        if (survey.projectId) {
          setProjectId(survey.projectId.toString())
        }

        // Map questions back to builder structure
        if (survey.questions && survey.questions.length > 0) {
          const mappedQuestions = survey.questions.map(q => {
            let opts = []
            let required = !!q.required
            let steps = (q.type && q.type.toLowerCase() === 'nps') ? 10 : 5
            let leftLabel = (q.type && q.type.toLowerCase() === 'nps') ? 'Least likely' : 'Poor'
            let middleLabel = (q.type && q.type.toLowerCase() === 'nps') ? 'Neutral' : ''
            let rightLabel = (q.type && q.type.toLowerCase() === 'nps') ? 'Most likely' : 'Excellent'
            let reverseScale = false
            let pictures = []
            let rows = []
            let columns = []
            let consentText = ''
            let description = ''

            try {
              if (q.optionsJson) {
                const parsed = JSON.parse(q.optionsJson)
                if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                  opts = parsed.options || []
                  required = parsed.required !== undefined ? parsed.required : required
                  steps = parsed.steps !== undefined ? parsed.steps : steps
                  leftLabel = parsed.leftLabel !== undefined ? parsed.leftLabel : leftLabel
                  middleLabel = parsed.middleLabel !== undefined ? parsed.middleLabel : middleLabel
                  rightLabel = parsed.rightLabel !== undefined ? parsed.rightLabel : rightLabel
                  reverseScale = parsed.reverseScale !== undefined ? parsed.reverseScale : reverseScale
                  pictures = parsed.pictures || []
                  rows = parsed.rows || []
                  columns = parsed.columns || []
                  consentText = parsed.consentText || ''
                  description = parsed.description || ''
                } else if (Array.isArray(parsed)) {
                  opts = parsed
                }
              }
            } catch (err) {
              console.error('Error parsing optionsJson:', err)
            }

            return {
              id: q.id ? `q-${q.id}` : `q-${Date.now()}-${Math.random()}`,
              text: q.text,
              description: description,
              type: q.type ? q.type.toLowerCase() : 'text',
              required: required,
              steps: steps,
              leftLabel: leftLabel,
              middleLabel: middleLabel,
              rightLabel: rightLabel,
              options: opts,
              reverseScale: reverseScale,
              pictures: pictures,
              rows: rows,
              columns: columns,
              consentText: consentText
            }
          })
          setQs(mappedQuestions)
          if (mappedQuestions.length > 0) {
            setActiveQId(mappedQuestions[0].id)
          }
        }
        setStep('build') // Skip template selection and go straight to editor
        setShowQTypePicker(false)
      } catch (err) {
        console.error('Failed to load survey for editing:', err)
        toast.error('Failed to load the survey. Starting fresh.')
      }
    }
    loadSurveyToEdit()
  }, [editingSurveyId])

  useEffect(() => {
    if (location.state && location.state.template) {
      const template = location.state.template
      setName(template.name)
      setType(template.category === 'Employee' ? 'CES' : template.category === 'Customer Feedback' ? 'CSAT' : 'CUSTOM')
      setQs(template.questions.map((q, idx) => ({ ...q, id: `q-${idx}` })))
      setStep('build')
      setShowQTypePicker(false)
    }
  }, [location.state])

  // Resolve active question
  const activeQ = qs.find(q => q.id === activeQId) || qs[0]

  useEffect(() => {
    if (qs.length > 0 && !activeQId) {
      setActiveQId(qs[0].id)
    }
  }, [qs, activeQId])

  const addQ = (qType) => {
    const defaultText = `How would you rate your experience?`
    const listOptionTypes = ['mcq', 'dropdown', 'rank', 'constant_sum', 'group_rating']
    const newQ = {
      id: `q-${Date.now()}`,
      type: qType,
      text: defaultText,
      description: '',
      required: false,
      steps: qType === 'nps' ? 10 : 5,
      leftLabel: qType === 'nps' ? 'Least likely' : 'Poor',
      middleLabel: qType === 'nps' ? 'Neutral' : '',
      rightLabel: qType === 'nps' ? 'Most likely' : 'Excellent',
      options: listOptionTypes.includes(qType) ? ['Option 1', 'Option 2', 'Option 3'] : [],
      pictures: qType === 'picture' ? [
        { id: 'p1', label: 'Option A', url: '' },
        { id: 'p2', label: 'Option B', url: '' }
      ] : [],
      rows: (qType === 'matrix' || qType === 'bipolar') ? ['Row 1', 'Row 2'] : [],
      columns: (qType === 'matrix' || qType === 'bipolar') ? (qType === 'bipolar' ? ['Slow / Bad', 'Neutral', 'Fast / Great'] : ['1', '2', '3', '4', '5']) : [],
      consentText: qType === 'consent' ? 'I agree to the Terms of Service and consent to having my feedback processed in accordance with the Privacy Policy.' : ''
    }

    // Insert after active question or append
    if (activeQId) {
      const idx = qs.findIndex(q => q.id === activeQId)
      const updated = [...qs]
      updated.splice(idx + 1, 0, newQ)
      setQs(updated)
    } else {
      setQs([...qs, newQ])
    }
    setActiveQId(newQ.id)
  }

  const deleteQ = (id, e) => {
    if (e) e.stopPropagation()
    const filtered = qs.filter(q => q.id !== id)
    setQs(filtered)
    if (activeQId === id) {
      setActiveQId(filtered.length > 0 ? filtered[0].id : null)
    }
  }

  const duplicateQ = (q, e) => {
    if (e) e.stopPropagation()
    const newQ = {
      ...q,
      id: `q-${Date.now()}`,
      text: `${q.text} (Copy)`
    }
    const idx = qs.findIndex(item => item.id === q.id)
    const updated = [...qs]
    updated.splice(idx + 1, 0, newQ)
    setQs(updated)
    setActiveQId(newQ.id)
  }

  const updateActiveQ = (field, value) => {
    setQs(prev => prev.map(q => q.id === activeQId ? { ...q, [field]: value } : q))
  }

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template)
    setStep('preview')
  }

  const handleStartBlank = () => {
    setName('Blank Survey')
    setType('NPS')
    setQs([
      { id: 'q-1', type: 'nps', text: 'How likely are you to recommend us to a friend or colleague?', required: true, steps: 10, leftLabel: 'Least likely', middleLabel: 'Neutral', rightLabel: 'Most likely' }
    ])
    setStep('build')
  }

  const handleStartEditing = () => {
    setName(selectedTemplate.name)
    setType(selectedTemplate.category === 'Employee' ? 'CES' : selectedTemplate.category === 'Customer Feedback' ? 'CSAT' : 'CUSTOM')
    setQs(selectedTemplate.questions.map((q, idx) => ({ ...q, id: `q-${idx}` })))
    setStep('build')
  }

  const handlePublish = async (overrideProjectId = null) => {
    if (!name.trim()) return toast.warning('Please enter a survey name')
    setSaving(true)

    // Map questions to API models
    const questionsPayload = qs.map((q, idx) => {
      const metadata = {
        options: q.options || [],
        required: !!q.required,
        steps: q.steps || ((q.type === 'nps') ? 10 : 5),
        leftLabel: q.leftLabel || '',
        middleLabel: q.middleLabel || '',
        rightLabel: q.rightLabel || '',
        reverseScale: !!q.reverseScale,
        pictures: q.pictures || [],
        rows: q.rows || [],
        columns: q.columns || [],
        consentText: q.consentText || '',
        description: q.description || ''
      }
      return {
        text: q.text,
        type: q.type.toUpperCase(),
        optionsJson: JSON.stringify(metadata),
        sequence: idx
      }
    })

    const selectedPid = overrideProjectId || projectId;

    const surveyPayload = {
      title: name,
      description: 'Customer feedback collection survey.',
      status: 'Active',
      type: type,
      projectId: selectedPid ? parseInt(selectedPid) : null,
      questions: questionsPayload
    }

    try {
      if (editingSurveyId) {
        await api.surveys.update(editingSurveyId, surveyPayload)
      } else {
        await api.surveys.create(surveyPayload)
      }
      if (selectedPid) {
        navigate(`/surveys?projectId=${selectedPid}`)
      } else {
        navigate('/surveys')
      }
    } catch (err) {
      console.error('Failed to create survey:', err)
      toast.error('Failed to save survey. Please try again.')
    } finally {
      setSaving(false)
      setShowPublishModal(false)
    }
  }

  const handlePublishClick = () => {
    if (projectId) {
      handlePublish();
    } else {
      setShowPublishModal(true);
    }
  }

  const handleSaveTemplate = () => {
    if (qs.length === 0) {
      toast.warning('Please add at least one question.')
      return
    }
    setTemplateDesc(`Custom template for ${name}.`)
    setTemplateCategory('Customer Feedback')
    setShowSaveTemplateModal(true)
  }

  const submitSaveTemplate = async (e) => {
    if (e) e.preventDefault()
    if (!name.trim()) return toast.warning('Please enter a template name')
    setSaving(true)

    // Map questions to the template format
    const questionsForTemplate = qs.map((q, idx) => ({
      id: q.id || `q-${idx}`,
      type: q.type,
      text: q.text,
      required: !!q.required,
      steps: q.steps,
      leftLabel: q.leftLabel,
      middleLabel: q.middleLabel,
      rightLabel: q.rightLabel,
      options: q.options,
      reverseScale: !!q.reverseScale
    }))

    const templatePayload = {
      name: name,
      description: templateDesc || `Custom template for ${name}.`,
      category: templateCategory,
      gradient: isSuper ? 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' : 'linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 100%)',
      iconColor: isSuper ? '#1D4ED8' : '#7C3AED',
      questionsCount: qs.length,
      questionsJson: JSON.stringify(questionsForTemplate)
    }

    try {
      await api.templates.create(templatePayload)
      toast.success('Template saved successfully!')
      setShowSaveTemplateModal(false)
      navigate('/templates')
    } catch (err) {
      console.error('Failed to create template:', err)
      toast.error('Failed to save template. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  // Filter templates
  const filteredTemplates = MOCK_TEMPLATES.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = activeCategory === 'All' || t.category === activeCategory
    return matchesSearch && matchesCategory
  })

  // STEP 1: CREATE SURVEY OPTION SELECTOR
  if (step === 'create') {
    return (
      <div style={{ display: 'flex', flex: 1, minHeight: 'calc(100vh - 64px)', alignItems: 'center', justifyContent: 'center', background: '#F8F9FC', padding: 24 }}>
        <div style={{ maxWidth: 840, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#111827', marginBottom: 12 }}>Create New Survey</h1>
          <p style={{ fontSize: 14, color: '#6B7280', marginBottom: 48 }}>Choose how you'd like to start building your survey</p>

          <div style={{ display: 'flex', gap: 24, width: '100%' }}>

            {/* OPTION 1: USE TEMPLATE */}
            <div
              onClick={() => navigate('/templates')}
              style={{
                width: '50%', background: 'white', border: '1px solid #E4E1FC', borderRadius: 16,
                padding: '40px 32px', cursor: 'pointer', display: 'flex', flexDirection: 'column',
                boxShadow: '0 2px 10px rgba(0,0,0,0.015)', transition: 'all 0.2s', position: 'relative'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-4px)'
                e.currentTarget.style.boxShadow = 'var(--shadow-md)'
                e.currentTarget.style.borderColor = '#C7D2FE'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'none'
                e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.015)'
                e.currentTarget.style.borderColor = '#E4E1FC'
              }}
            >
              <div style={{
                width: 48, height: 48, borderRadius: 12, background: '#F3E8FF',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7E22CE', marginBottom: 28
              }}>
                <FileText size={22} />
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: '#111827', marginBottom: 12 }}>Use Template</h3>
              <p style={{ fontSize: 13, color: '#6B7280', lineHeight: 1.6 }}>
                Start with a professionally designed template and customize it to match your needs. Perfect for common survey types.
              </p>
            </div>

            {/* OPTION 2: START FROM BLANK */}
            <div
              onClick={handleStartBlank}
              style={{
                width: '50%', background: 'white', border: '1px solid #E4E1FC', borderRadius: 16,
                padding: '40px 32px', cursor: 'pointer', display: 'flex', flexDirection: 'column',
                boxShadow: '0 2px 10px rgba(0,0,0,0.015)', transition: 'all 0.2s', position: 'relative'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-4px)'
                e.currentTarget.style.boxShadow = 'var(--shadow-md)'
                e.currentTarget.style.borderColor = '#C7D2FE'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'none'
                e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.015)'
                e.currentTarget.style.borderColor = '#E4E1FC'
              }}
            >
              <div style={{
                width: 48, height: 48, borderRadius: 12, background: '#EFF6FF',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1D4ED8', marginBottom: 28
              }}>
                <Sparkles size={22} />
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: '#111827', marginBottom: 12 }}>Start from blank</h3>
              <p style={{ fontSize: 13, color: '#6B7280', lineHeight: 1.6 }}>
                Build your survey from the ground up with complete creative control. Add questions, logic, and branding as you go.
              </p>
            </div>

          </div>

        </div>
      </div>
    )
  }

  // STEP 2: TEMPLATE LIBRARY GRID
  if (step === 'templates') {
    return (
      <div className="page-wrap animate-fadeIn" style={{ background: '#F8F9FC', minHeight: 'calc(100vh - 64px)' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
          <div>
            <div
              onClick={() => setStep('create')}
              style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#6B7280', fontSize: 12, cursor: 'pointer', marginBottom: 8 }}
            >
              <ArrowLeft size={12} /> Back
            </div>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: '#111827', letterSpacing: '-0.02em' }}>Template Library</h1>
            <p style={{ fontSize: 13, color: '#6B7280', marginTop: 4 }}>Start with professionally designed survey templates</p>
          </div>
          <button
            onClick={handleStartBlank}
            className="btn btn-primary"
            style={{ padding: '10px 18px', background: '#2563EB', borderRadius: 8 }}
          >
            <Plus size={16} /> Create New Template
          </button>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', width: '100%', maxWidth: 400, marginBottom: 24 }}>
          <Search size={16} color="#9CA3AF" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search template"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{
              width: '100%', padding: '10px 12px 10px 38px', borderRadius: 8,
              border: '1px solid #E5E7EB', background: 'white', fontSize: 13, outline: 'none'
            }}
          />
        </div>

        {/* Tabs categories */}
        <div style={{ display: 'flex', gap: 10, borderBottom: '1px solid #E5E7EB', paddingBottom: 12, marginBottom: 28, overflowX: 'auto' }}>
          {['All', 'My templates', 'Customer Feedback', 'Employee', 'Market Research', 'Product', 'Event'].map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                background: 'none', border: 'none', padding: '6px 12px', fontSize: 13, fontWeight: 600,
                color: activeCategory === cat ? 'var(--primary)' : '#6B7280', cursor: 'pointer', position: 'relative'
              }}
            >
              {cat}
              {activeCategory === cat && (
                <div style={{ position: 'absolute', bottom: -13, left: 0, right: 0, height: 2, background: 'var(--primary)' }} />
              )}
            </button>
          ))}
        </div>

        {/* Templates list grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 24 }}>
          {filteredTemplates.map(t => (
            <div
              key={t.id}
              onClick={() => handleSelectTemplate(t)}
              style={{
                background: 'white', border: '1px solid #E5E7EB', borderRadius: 16,
                overflow: 'hidden', cursor: 'pointer', display: 'flex', flexDirection: 'column',
                boxShadow: 'var(--shadow-sm)', transition: 'all 0.2s'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-3px)'
                e.currentTarget.style.boxShadow = 'var(--shadow-md)'
                e.currentTarget.style.borderColor = '#C7D2FE'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'none'
                e.currentTarget.style.boxShadow = 'var(--shadow-sm)'
                e.currentTarget.style.borderColor = '#E5E7EB'
              }}
            >
              {/* Cover area */}
              <div style={{ height: 140, background: t.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 12, background: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: t.iconColor,
                  boxShadow: '0 4px 10px rgba(0,0,0,0.05)'
                }}>
                  <FileText size={20} />
                </div>
              </div>

              {/* Info area */}
              <div style={{ padding: 20, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <h4 style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginBottom: 6 }}>{t.name}</h4>
                  <p style={{ fontSize: 12, color: '#6B7280', lineHeight: 1.5, marginBottom: 18 }}>{t.description}</p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #F3F4F6', paddingTop: 14 }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: '#4F46E5' }}>{t.questionsCount} questions</span>
                  <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 99, background: '#F3F4F6', color: '#4B5563' }}>
                    {t.category}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    )
  }

  // STEP 3: TEMPLATE DETAIL PREVIEW
  if (step === 'preview') {
    return (
      <div style={{ background: '#F8F9FC', minHeight: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column' }}>

        {/* Header */}
        <div style={{
          height: 64, background: 'white', borderBottom: '1px solid #E5E7EB',
          padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button
              onClick={() => setStep('templates')}
              className="btn btn-ghost btn-sm"
              style={{ gap: 5, padding: '6px 12px', color: '#4B5563' }}
            >
              <ArrowLeft size={14} /> Back to Templates
            </button>
            <div style={{ width: 1, height: 18, background: '#E5E7EB' }} />
            <h2 style={{ fontSize: 16, fontWeight: 700, color: '#111827' }}>{selectedTemplate?.name}</h2>
            <span style={{ fontSize: 9, fontWeight: 700, background: '#F3E8FF', color: '#7E22CE', padding: '2px 8px', borderRadius: 99 }}>PREVIEW</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button className="btn btn-outline btn-sm" style={{ gap: 5, borderRadius: 6 }}><Sparkles size={13} /> AI Assistant</button>
            <button className="btn btn-outline btn-sm" style={{ gap: 5, borderRadius: 6 }} onClick={handleStartEditing}><Pencil size={13} /> Edit</button>
            <button className="btn btn-outline btn-sm" style={{ gap: 5, borderRadius: 6 }}><Copy size={13} /> Copy</button>
            <button
              className="btn btn-primary btn-sm"
              style={{ gap: 5, background: 'var(--primary)', border: 'none', borderRadius: 6, padding: '8px 18px' }}
              onClick={handlePublish}
              disabled={saving}
            >
              <Send size={13} /> {saving ? 'Saving...' : 'Publish'}
            </button>
          </div>
        </div>

        {/* Content Pane */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

          {/* Left Preview List */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '32px 48px', background: '#F9FAFB' }}>
            <div style={{ maxWidth: 680, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
              {selectedTemplate?.questions.map((q, idx) => (
                <div key={q.id} style={{ background: 'white', border: '1px solid #E5E7EB', borderRadius: 12, padding: 20 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
                    <span style={{ fontSize: 11, fontWeight: 800, color: '#4F46E5', background: '#EEF2FF', padding: '2px 8px', borderRadius: 99 }}>
                      {idx + 1}
                    </span>
                    <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 99, background: '#F3F4F6', color: '#4B5563' }}>
                      {q.type.toUpperCase()}
                    </span>
                    {q.required && (
                      <span style={{ fontSize: 9, fontWeight: 700, padding: '1px 6px', borderRadius: 99, background: '#FEF2F2', color: '#DC2626' }}>
                        Required
                      </span>
                    )}
                  </div>
                  <h4 style={{ fontSize: 14, fontWeight: 600, color: '#111827', lineHeight: 1.5 }}>{q.text}</h4>

                  {/* Rating or MCQ preview stubs */}
                  {q.type === 'rating' && (
                    <div style={{ display: 'flex', gap: 6, marginTop: 14 }}>
                      {Array.from({ length: q.steps || 5 }).map((_, i) => (
                        <div key={i} style={{ width: 34, height: 34, border: '1px solid #E5E7EB', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#4B5563' }}>
                          {i + 1}
                        </div>
                      ))}
                    </div>
                  )}

                  {q.type === 'nps' && (
                    <div style={{ display: 'flex', gap: 4, marginTop: 14 }}>
                      {Array.from({ length: 11 }).map((_, i) => (
                        <div key={i} style={{ flex: 1, height: 34, border: '1px solid #E5E7EB', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#4B5563' }}>
                          {i}
                        </div>
                      ))}
                    </div>
                  )}

                  {q.type === 'mcq' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
                      {q.options?.map(opt => (
                        <div key={opt} style={{ padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 6, fontSize: 12, color: '#4B5563' }}>
                          {opt}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right Checklist Details */}
          <div style={{ width: 280, background: 'white', borderLeft: '1px solid #E5E7EB', padding: 24, flexShrink: 0, overflowY: 'auto' }}>

            {/* Template Health */}
            <div style={{ background: '#F8F9FA', border: '1px solid #E5E7EB', borderRadius: 12, padding: 18, marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#4B5563' }}>Template Health</span>
                <span style={{ fontSize: 16, fontWeight: 800, color: '#10B981' }}>100%</span>
              </div>
              <div style={{ height: 6, background: '#E5E7EB', borderRadius: 9, overflow: 'hidden', marginBottom: 10 }}>
                <div style={{ width: '100%', height: '100%', background: '#10B981' }} />
              </div>
              <p style={{ fontSize: 11, color: '#6B7280', lineHeight: 1.4 }}>Perfect! Template is ready to publish.</p>
            </div>

            {/* Checklist */}
            <h4 style={{ fontSize: 12, fontWeight: 700, color: '#111827', marginBottom: 14 }}>Checklist</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                'Scoring configured',
                'Feedback type set',
                'Alert threshold defined',
                'Required questions set',
                'Has content'
              ].map(item => (
                <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: 16, height: 16, borderRadius: '50%', background: '#ECFDF5',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10B981'
                  }}>
                    <Check size={11} strokeWidth={3} />
                  </div>
                  <span style={{ fontSize: 12, color: '#4B5563' }}>{item}</span>
                </div>
              ))}
            </div>

          </div>

        </div>

      </div>
    )
  }

  // STEP 4: 3-PANE ACTIVE SURVEY BUILDER CANVAS
  const activeThemeObj = CURATED_THEMES.find(t => t.id === selectedThemeId) || CURATED_THEMES[0]
  const themeVars = {
    '--primary': activeThemeObj.primary,
    '--primary-hover': activeThemeObj.hover,
    '--primary-shadow': activeThemeObj.shadow,
    '--primary-light': activeThemeObj.light,
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 64px)', ...themeVars }} className="animate-fadeIn">

      {/* Top toolbar */}
      <div style={{
        height: 60, background: 'white', borderBottom: '1px solid #E5E7EB',
        padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button
            onClick={() => {
              if (editingSurveyId || projectId) {
                navigate(projectId ? `/surveys?projectId=${projectId}` : '/surveys')
              } else {
                navigate(-1)
              }
            }}
            className="btn btn-ghost btn-sm"
            style={{ gap: 5, padding: '6px 12px', color: '#4B5563' }}
          >
            <ArrowLeft size={14} /> Back
          </button>
          <div style={{ width: 1, height: 18, background: '#E5E7EB' }} />
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            style={{ border: 'none', fontSize: 15, fontWeight: 700, color: '#111827', outline: 'none', background: 'transparent' }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button className="btn btn-outline btn-sm" style={{ gap: 5, borderRadius: 6 }}><Sparkles size={13} /> AI Assistant</button>
          <button
            className="btn btn-outline btn-sm"
            style={{ gap: 5, borderRadius: 6 }}
            onClick={() => setShowThemeModal(true)}
          >
            <Settings size={13} /> Theme
          </button>
          <button className="btn btn-outline btn-sm" style={{ gap: 5, borderRadius: 6 }} onClick={() => setShowPreviewModal(true)}><Eye size={13} /> Preview</button>
          <button
            className="btn btn-outline btn-sm"
            style={{ gap: 5, borderRadius: 6 }}
            onClick={handleSaveTemplate}
            disabled={saving}
          >
            <Save size={13} /> Save
          </button>
          <button
            className="btn btn-primary btn-sm"
            style={{ gap: 5, background: 'var(--primary)', border: 'none', borderRadius: 6, padding: '8px 18px' }}
            onClick={handlePublishClick}
            disabled={saving}
          >
            <Send size={13} /> {saving ? 'Saving...' : 'Publish'}
          </button>
        </div>
      </div>

      {/* Pane Layout */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* PANE 1: LEFT - Question Types sidebar */}
        <div style={{ width: 220, background: 'white', borderRight: '1px solid #E5E7EB', padding: '20px 16px', flexShrink: 0 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 16 }}>
            Question Types
          </div>

          <button
            onClick={() => setShowQTypePicker(true)}
            style={{
              width: '100%', padding: '10px 14px', borderRadius: 8, background: 'white', color: '#374151',
              border: '1.5px solid #D1D5DB', fontSize: 13, fontWeight: 600, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, transition: 'all 0.15s'
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#6366F1'; e.currentTarget.style.color = '#4F46E5' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = '#D1D5DB'; e.currentTarget.style.color = '#374151' }}
          >
            <Plus size={15} /> Add a question
          </button>

          <button
            onClick={() => {
              setImportSearch('')
              setSelectedImportId(null)
              // merge backend templates with mock ones
              api.templates.getAll().then(apiTemplates => {
                const mapped = apiTemplates.map(t => ({
                  id: `api-${t.id}`,
                  name: t.name,
                  description: t.description || '',
                  category: t.category || 'Custom',
                  questionsCount: t.questionsCount || 0,
                  questions: t.questionsJson ? JSON.parse(t.questionsJson) : []
                }))
                setImportTemplates([...MOCK_TEMPLATES, ...mapped])
              }).catch(() => setImportTemplates(MOCK_TEMPLATES))
              setShowImportModal(true)
            }}
            style={{
              width: '100%', padding: '10px 14px', borderRadius: 8, background: 'white', color: '#374151',
              border: '1.5px solid #D1D5DB', fontSize: 13, fontWeight: 600, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.15s'
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#6366F1'; e.currentTarget.style.color = '#4F46E5' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = '#D1D5DB'; e.currentTarget.style.color = '#374151' }}
          >
            <Download size={15} /> Import from library
          </button>
        </div>

        {/* PANE 2: CENTER - Question Type Picker OR Canvas */}
        {showQTypePicker ? (
          <div style={{ flex: 1, overflowY: 'auto', padding: '32px 40px', background: '#F7F8FC' }}>
            <div style={{ maxWidth: 860, margin: '0 auto' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <div style={{ width: 3, height: 16, borderRadius: 2, background: 'var(--primary)' }} />
                <span style={{ fontSize: 11, fontWeight: 700, color: '#64748B', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  Frequently Used
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 36 }}>
                {[
                  { id: 'nps', label: 'Opinion Scale', Icon: Monitor, bg: '#EEF2FF', color: '#4F46E5' },
                  { id: 'mcq', label: 'Multiple Choice', Icon: List, bg: '#F0FDF4', color: '#16A34A' },
                  { id: 'rating', label: 'Rating', Icon: Star, bg: '#FFFBEB', color: '#D97706' },
                  { id: 'text', label: 'Text', Icon: Type, bg: '#F0F9FF', color: '#0284C7' },
                  { id: 'email', label: 'Email', Icon: Mail, bg: '#FDF4FF', color: '#9333EA' },
                  { id: 'contact', label: 'Contact Form', Icon: FileText, bg: '#FFF7ED', color: '#EA580C' },
                  { id: 'phone', label: 'Phone Number', Icon: Phone, bg: '#F0FDFA', color: '#0D9488' },
                ].map(item => (
                  <div
                    key={item.id}
                    onClick={() => { addQ(item.id); setShowQTypePicker(false) }}
                    style={{
                      display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 10,
                      padding: '10px 12px', background: 'white', borderRadius: 10,
                      border: '1.5px solid #E8ECF4', cursor: 'pointer',
                      transition: 'all 0.18s ease', boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.09)';
                      e.currentTarget.style.borderColor = item.color;
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)';
                      e.currentTarget.style.borderColor = '#E8ECF4';
                    }}
                  >
                    <div style={{ width: 30, height: 30, borderRadius: 7, background: item.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <item.Icon size={15} color={item.color} strokeWidth={2} />
                    </div>
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: '#1E293B', lineHeight: 1.3 }}>{item.label}</span>
                  </div>
                ))}
              </div>

              {/* ALL QUESTION TYPES */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <div style={{ width: 3, height: 16, borderRadius: 2, background: '#94A3B8' }} />
                <span style={{ fontSize: 11, fontWeight: 700, color: '#64748B', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  All Question Types
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 36 }}>
                {[
                  { id: 'picture', label: 'Picture Choice', Icon: Image, bg: '#FFF1F2', color: '#E11D48' },
                  { id: 'boolean', label: 'Yes or No', Icon: ToggleLeft, bg: '#F0FDF4', color: '#16A34A' },
                  { id: 'number', label: 'Number', Icon: Hash, bg: '#EFF6FF', color: '#2563EB' },
                  { id: 'message', label: 'Message', Icon: MessageSquare, bg: '#FFFBEB', color: '#B45309' },
                  { id: 'upload', label: 'Upload', Icon: Upload, bg: '#F0F9FF', color: '#0369A1' },
                  { id: 'matrix', label: 'Matrix', Icon: LayoutGrid, bg: '#F5F3FF', color: '#7C3AED' },
                  { id: 'bipolar', label: 'Bipolar Matrix', Icon: Sliders, bg: '#FDF2F8', color: '#C026D3' },
                  { id: 'slider', label: 'Slider', Icon: SlidersHorizontal, bg: '#ECFDF5', color: '#059669' },
                  { id: 'rank', label: 'Rank Order', Icon: ArrowUpDown, bg: '#FFF7ED', color: '#C2410C' },
                  { id: 'group_rank', label: 'Group Rank', Icon: Users, bg: '#EEF2FF', color: '#4338CA' },
                  { id: 'date', label: 'Date', Icon: Calendar, bg: '#F0FDFA', color: '#0F766E' },
                  { id: 'dropdown', label: 'Dropdown', Icon: ChevronDown, bg: '#FAFAF9', color: '#57534E' },
                  { id: 'constant_sum', label: 'Constant Sum', Icon: Calculator, bg: '#FFFBEB', color: '#D97706' },
                  { id: 'payment', label: 'Payment', Icon: CreditCard, bg: '#F0FDF4', color: '#15803D' },
                  { id: 'consent', label: 'Consent/Agreement', Icon: ShieldCheck, bg: '#EFF6FF', color: '#1D4ED8' },
                  { id: 'website', label: 'Website', Icon: Globe, bg: '#F0F9FF', color: '#0284C7' },
                  { id: 'signature', label: 'Signature', Icon: PenLine, bg: '#FDF4FF', color: '#A21CAF' },
                  { id: 'heatmap', label: 'Heatmap', Icon: Layers, bg: '#FFF1F2', color: '#BE123C' },
                  { id: 'photo', label: 'Photo Capture', Icon: Camera, bg: '#F5F3FF', color: '#6D28D9' },
                  { id: 'group_rating', label: 'Group Rating', Icon: Users, bg: '#ECFDF5', color: '#047857' },
                  { id: 'audio', label: 'Record Audio', Icon: Mic, bg: '#FFF7ED', color: '#B45309' },
                ].map(item => (
                  <div
                    key={item.id}
                    onClick={() => { addQ(item.id); setShowQTypePicker(false) }}
                    style={{
                      display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 10,
                      padding: '10px 12px', background: 'white', borderRadius: 10,
                      border: '1.5px solid #E8ECF4', cursor: 'pointer',
                      transition: 'all 0.18s ease', boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.09)';
                      e.currentTarget.style.borderColor = item.color;
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)';
                      e.currentTarget.style.borderColor = '#E8ECF4';
                    }}
                  >
                    <div style={{ width: 30, height: 30, borderRadius: 7, background: item.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <item.Icon size={15} color={item.color} strokeWidth={2} />
                    </div>
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: '#1E293B', lineHeight: 1.3 }}>{item.label}</span>
                  </div>
                ))}
              </div>

              {/* PAGES */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <div style={{ width: 3, height: 16, borderRadius: 2, background: '#F59E0B' }} />
                <span style={{ fontSize: 11, fontWeight: 700, color: '#64748B', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  Pages
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
                {[
                  { id: 'thankyou', label: 'Thank You Page', Icon: CheckCircle, bg: '#F0FDF4', color: '#16A34A' },
                  { id: 'welcome', label: 'Welcome Page', Icon: Sparkles, bg: '#FFF7ED', color: '#D97706' },
                ].map(item => (
                  <div
                    key={item.id}
                    onClick={() => { addQ(item.id); setShowQTypePicker(false) }}
                    style={{
                      display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 10,
                      padding: '10px 12px', background: 'white', borderRadius: 10,
                      border: '1.5px solid #E8ECF4', cursor: 'pointer',
                      transition: 'all 0.18s ease', boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.09)';
                      e.currentTarget.style.borderColor = item.color;
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)';
                      e.currentTarget.style.borderColor = '#E8ECF4';
                    }}
                  >
                    <div style={{ width: 30, height: 30, borderRadius: 7, background: item.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <item.Icon size={15} color={item.color} strokeWidth={2} />
                    </div>
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: '#1E293B', lineHeight: 1.3 }}>{item.label}</span>
                  </div>
                ))}
              </div>

            </div>
          </div>
        ) : (
          /* CANVAS - ACTIVE QUESTION LIST */
          <div style={{ flex: 1, overflowY: 'auto', padding: '32px 48px', background: '#F9FAFB' }}>
            <div style={{ maxWidth: 640, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>

              {qs.map((q, idx) => {
                const isActive = activeQId === q.id
                return (
                  <div
                    key={q.id}
                    onClick={() => setActiveQId(q.id)}
                    style={{
                      background: 'white',
                      border: isActive ? '2px solid var(--primary)' : '1px solid #E5E7EB',
                      borderRadius: 12, padding: 24, cursor: 'pointer',
                      boxShadow: isActive ? '0 4px 14px var(--primary-shadow)' : 'var(--shadow-sm)',
                      transition: 'all 0.15s'
                    }}
                  >
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
                      <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--primary)', background: 'var(--primary-light)', padding: '2px 8px', borderRadius: 99 }}>
                        Q{idx + 1}
                      </span>
                      <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 99, background: '#F3F4F6', color: '#4B5563' }}>
                        {q.type.toUpperCase()}
                      </span>
                      {q.required && (
                        <span style={{ fontSize: 9, fontWeight: 700, padding: '1px 6px', borderRadius: 99, background: '#FEF2F2', color: '#DC2626' }}>
                          Required
                        </span>
                      )}
                    </div>

                    <h3 style={{ fontSize: 15, fontWeight: 700, color: '#111827', lineHeight: 1.5, marginBottom: 14 }}>
                      {q.text}
                    </h3>

                    <div style={{ marginTop: 14 }}>
                      {renderQuestionPreview(q, false)}
                    </div>

                    {/* Action overlays on active state */}
                    {isActive && (
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 18, borderTop: '1px solid #F3F4F6', paddingTop: 14 }}>
                        <button
                          onClick={(e) => duplicateQ(q, e)}
                          className="btn btn-ghost btn-sm"
                          style={{ gap: 4, padding: '6px 10px', fontSize: 12, color: '#4B5563' }}
                        >
                          <Copy size={13} /> Duplicate
                        </button>
                        <button
                          onClick={(e) => deleteQ(q.id, e)}
                          className="btn btn-ghost btn-sm"
                          style={{ gap: 4, padding: '6px 10px', fontSize: 12, color: '#EF4444' }}
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    )}

                  </div>
                )
              })}

            </div>
          </div>
        )}

        {/* PANE 3: RIGHT QUESTION SETTINGS PANEL */}
        <div style={{
          width: 300, background: 'linear-gradient(180deg, #FFFFFF 0%, #FAFBFF 100%)',
          borderLeft: '1px solid #ECEEF5', overflowY: 'auto', padding: '22px 20px', flexShrink: 0,
          boxShadow: '-6px 0 24px rgba(15, 23, 42, 0.03)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 10, flexShrink: 0,
              background: 'linear-gradient(135deg, var(--primary) 0%, #7C3AED 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(124, 58, 237, 0.25)'
            }}>
              <Settings size={16} color="white" strokeWidth={2.2} />
            </div>
            <div>
              <h4 style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', lineHeight: 1.3 }}>Question Settings</h4>
              <p style={{ fontSize: 11, color: '#94A3B8', marginTop: 1 }}>Customize this question</p>
            </div>
          </div>

          {activeQ ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

              {/* Question Title & Description card */}
              <div style={{ background: 'white', border: '1px solid #EEF1F6', borderRadius: 14, padding: 16, display: 'flex', flexDirection: 'column', gap: 14, boxShadow: '0 1px 2px rgba(15,23,42,0.03)' }}>
                <div className="input-group">
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6, display: 'block' }}>Question Title</label>
                  <textarea
                    value={activeQ.text}
                    onChange={e => updateActiveQ('text', e.target.value)}
                    style={{
                      minHeight: 66, resize: 'vertical', padding: '10px 12px', fontSize: 13.5, lineHeight: 1.45,
                      width: '100%', borderRadius: 10, border: '1.5px solid #E5E9F2', background: '#FAFBFC',
                      color: '#1E293B', outline: 'none', transition: 'border-color 0.15s, background 0.15s'
                    }}
                    onFocus={e => { e.target.style.borderColor = 'var(--primary)'; e.target.style.background = 'white' }}
                    onBlur={e => { e.target.style.borderColor = '#E5E9F2'; e.target.style.background = '#FAFBFC' }}
                  />
                </div>

                <div className="input-group">
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6, display: 'block' }}>Description</label>
                  <textarea
                    value={activeQ.description || ''}
                    placeholder="Add helper text..."
                    onChange={e => updateActiveQ('description', e.target.value)}
                    style={{
                      minHeight: 50, resize: 'vertical', padding: '10px 12px', fontSize: 12.5, lineHeight: 1.45,
                      width: '100%', borderRadius: 10, border: '1.5px solid #E5E9F2', background: '#FAFBFC',
                      color: '#1E293B', outline: 'none', transition: 'border-color 0.15s, background 0.15s'
                    }}
                    onFocus={e => { e.target.style.borderColor = 'var(--primary)'; e.target.style.background = 'white' }}
                    onBlur={e => { e.target.style.borderColor = '#E5E9F2'; e.target.style.background = '#FAFBFC' }}
                  />
                </div>

                {/* Required Toggle */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 }}>
                  <span style={{ fontSize: 13, color: '#334155', fontWeight: 600 }}>Required</span>
                  <button
                    type="button"
                    onClick={() => updateActiveQ('required', !activeQ.required)}
                    style={{
                      width: 38, height: 22, borderRadius: 11,
                      background: activeQ.required ? 'linear-gradient(135deg, var(--primary) 0%, #7C3AED 100%)' : '#E2E8F0',
                      position: 'relative', cursor: 'pointer', transition: 'background 0.2s',
                      border: 'none', outline: 'none', flexShrink: 0
                    }}
                  >
                    <div style={{
                      width: 16, height: 16, borderRadius: '50%', background: 'white',
                      position: 'absolute', top: 3, left: activeQ.required ? 19 : 3,
                      transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.25)'
                    }} />
                  </button>
                </div>
              </div>

              {/* NPS/Opinion Scale inputs */}
              {activeQ.type === 'nps' && (
                <SettingsCard title="Scale Configuration">
                  <FieldLabel>Steps</FieldLabel>
                  <SelectDropdown
                    value={activeQ.steps || 10}
                    onChange={e => updateActiveQ('steps', parseInt(e.target.value))}
                    style={{ fontSize: 13, padding: '8px 10px', width: '100%', marginBottom: 12 }}
                  >
                    <option value={10}>10 steps</option>
                    <option value={5}>5 steps</option>
                  </SelectDropdown>

                  <FieldLabel>Left label</FieldLabel>
                  <ModernInput value={activeQ.leftLabel || ''} onChange={e => updateActiveQ('leftLabel', e.target.value)} style={{ marginBottom: 12 }} />

                  <FieldLabel>Middle label</FieldLabel>
                  <ModernInput value={activeQ.middleLabel || ''} onChange={e => updateActiveQ('middleLabel', e.target.value)} style={{ marginBottom: 12 }} />

                  <FieldLabel>Right label</FieldLabel>
                  <ModernInput value={activeQ.rightLabel || ''} onChange={e => updateActiveQ('rightLabel', e.target.value)} />
                </SettingsCard>
              )}

              {/* Rating Scale inputs */}
              {activeQ.type === 'rating' && (
                <SettingsCard title="Scale Configuration">
                  <FieldLabel>Steps</FieldLabel>
                  <ModernInput type="number" value={activeQ.steps || 5} onChange={e => updateActiveQ('steps', parseInt(e.target.value))} style={{ marginBottom: 12 }} />

                  <FieldLabel>Left label</FieldLabel>
                  <ModernInput value={activeQ.leftLabel || ''} onChange={e => updateActiveQ('leftLabel', e.target.value)} style={{ marginBottom: 12 }} />

                  <FieldLabel>Right label</FieldLabel>
                  <ModernInput value={activeQ.rightLabel || ''} onChange={e => updateActiveQ('rightLabel', e.target.value)} />
                </SettingsCard>
              )}

              {/* List-of-choices editable options: MCQ, Dropdown, Rank Order, Constant Sum, Group Rating */}
              {['mcq', 'dropdown', 'rank', 'constant_sum', 'group_rating'].includes(activeQ.type) && (
                <SettingsCard title={activeQ.type === 'constant_sum' ? 'Items to allocate' : activeQ.type === 'group_rating' ? 'Items to rate' : activeQ.type === 'rank' ? 'Items to rank' : 'Choices'}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {(activeQ.options || []).map((opt, idx) => (
                      <div key={idx} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <ModernInput
                          value={opt}
                          onChange={e => {
                            const updated = [...activeQ.options]
                            updated[idx] = e.target.value
                            updateActiveQ('options', updated)
                          }}
                          style={{ flex: 1 }}
                        />
                        <RemoveBtn onClick={() => {
                          const updated = activeQ.options.filter((_, i) => i !== idx)
                          updateActiveQ('options', updated)
                        }} />
                      </div>
                    ))}
                    <AddBtn onClick={() => updateActiveQ('options', [...(activeQ.options || []), `Option ${(activeQ.options?.length || 0) + 1}`])} label="Add option" />
                  </div>
                </SettingsCard>
              )}

              {/* Picture Choice editable pictures */}
              {activeQ.type === 'picture' && (
                <SettingsCard title="Picture options">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {(activeQ.pictures || []).map((pic, idx) => (
                      <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 10, background: '#FAFBFC', border: '1.5px solid #EEF1F6', borderRadius: 10 }}>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <ModernInput
                            placeholder="Label"
                            value={pic.label}
                            onChange={e => {
                              const updated = [...activeQ.pictures]
                              updated[idx] = { ...updated[idx], label: e.target.value }
                              updateActiveQ('pictures', updated)
                            }}
                            style={{ flex: 1 }}
                          />
                          <RemoveBtn onClick={() => {
                            const updated = activeQ.pictures.filter((_, i) => i !== idx)
                            updateActiveQ('pictures', updated)
                          }} />
                        </div>
                        <ModernInput
                          placeholder="Image URL"
                          value={pic.url}
                          onChange={e => {
                            const updated = [...activeQ.pictures]
                            updated[idx] = { ...updated[idx], url: e.target.value }
                            updateActiveQ('pictures', updated)
                          }}
                        />
                      </div>
                    ))}
                    <AddBtn onClick={() => updateActiveQ('pictures', [...(activeQ.pictures || []), { id: `p-${Date.now()}`, label: `Option ${(activeQ.pictures?.length || 0) + 1}`, url: '' }])} label="Add picture" />
                  </div>
                </SettingsCard>
              )}

              {/* Matrix / Bipolar Matrix editable rows & columns */}
              {(activeQ.type === 'matrix' || activeQ.type === 'bipolar') && (
                <>
                  <SettingsCard title="Rows">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {(activeQ.rows || []).map((row, idx) => (
                        <div key={idx} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <ModernInput
                            value={row}
                            onChange={e => {
                              const updated = [...activeQ.rows]
                              updated[idx] = e.target.value
                              updateActiveQ('rows', updated)
                            }}
                            style={{ flex: 1 }}
                          />
                          <RemoveBtn onClick={() => updateActiveQ('rows', activeQ.rows.filter((_, i) => i !== idx))} />
                        </div>
                      ))}
                      <AddBtn onClick={() => updateActiveQ('rows', [...(activeQ.rows || []), `Row ${(activeQ.rows?.length || 0) + 1}`])} label="Add row" />
                    </div>
                  </SettingsCard>

                  <SettingsCard title="Columns">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {(activeQ.columns || []).map((col, idx) => (
                        <div key={idx} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <ModernInput
                            value={col}
                            onChange={e => {
                              const updated = [...activeQ.columns]
                              updated[idx] = e.target.value
                              updateActiveQ('columns', updated)
                            }}
                            style={{ flex: 1 }}
                          />
                          <RemoveBtn onClick={() => updateActiveQ('columns', activeQ.columns.filter((_, i) => i !== idx))} />
                        </div>
                      ))}
                      <AddBtn onClick={() => updateActiveQ('columns', [...(activeQ.columns || []), `Column ${(activeQ.columns?.length || 0) + 1}`])} label="Add column" />
                    </div>
                  </SettingsCard>
                </>
              )}

              {/* Consent / Agreement editable text */}
              {activeQ.type === 'consent' && (
                <SettingsCard title="Agreement text">
                  <textarea
                    value={activeQ.consentText || ''}
                    placeholder="I agree to the Terms of Service and consent to having my feedback processed in accordance with the Privacy Policy."
                    onChange={e => updateActiveQ('consentText', e.target.value)}
                    style={{
                      minHeight: 60, resize: 'vertical', padding: '10px 12px', fontSize: 13, lineHeight: 1.4,
                      width: '100%', borderRadius: 10, border: '1.5px solid #E5E9F2', background: '#FAFBFC',
                      color: '#1E293B', outline: 'none'
                    }}
                    onFocus={e => { e.target.style.borderColor = 'var(--primary)'; e.target.style.background = 'white' }}
                    onBlur={e => { e.target.style.borderColor = '#E5E9F2'; e.target.style.background = '#FAFBFC' }}
                  />
                </SettingsCard>
              )}

              {/* Reverse Scale (NPS/Rating only) */}
              {(activeQ.type === 'nps' || activeQ.type === 'rating') && (
                <div style={{ background: 'white', border: '1px solid #EEF1F6', borderRadius: 14, padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 1px 2px rgba(15,23,42,0.03)' }}>
                  <span style={{ fontSize: 13, color: '#334155', fontWeight: 600 }}>Reverse Scale</span>
                  <button
                    type="button"
                    onClick={() => updateActiveQ('reverseScale', !activeQ.reverseScale)}
                    style={{
                      width: 38, height: 22, borderRadius: 11,
                      background: activeQ.reverseScale ? 'linear-gradient(135deg, var(--primary) 0%, #7C3AED 100%)' : '#E2E8F0',
                      position: 'relative', cursor: 'pointer', transition: 'background 0.2s',
                      border: 'none', outline: 'none', flexShrink: 0
                    }}
                  >
                    <div style={{
                      width: 16, height: 16, borderRadius: '50%', background: 'white',
                      position: 'absolute', top: 3, left: activeQ.reverseScale ? 19 : 3,
                      transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.25)'
                    }} />
                  </button>
                </div>
              )}

            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 12px', color: '#94A3B8' }}>
              <Settings size={26} style={{ opacity: 0.4, marginBottom: 10 }} />
              <p style={{ fontSize: 12.5 }}>Select a question to customize its options.</p>
            </div>
          )}

        </div>

        {/* SAVE TEMPLATE MODAL */}
        {showSaveTemplateModal && (
          <div className="modal-overlay" onClick={() => setShowSaveTemplateModal(false)}>
            <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 460 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                <div>
                  <h3 className="modal-title">Save as Template</h3>
                  <p style={{ fontSize: 12, color: '#6B7280', marginTop: 2 }}>Configure options for this template library entry</p>
                </div>
                <button
                  onClick={() => setShowSaveTemplateModal(false)}
                  style={{ cursor: 'pointer', border: 'none', background: 'none', color: '#9CA3AF' }}
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={submitSaveTemplate} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div className="input-group">
                  <label className="input-label">Template Name</label>
                  <input
                    type="text"
                    className="input"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">Description</label>
                  <textarea
                    className="input"
                    rows={3}
                    value={templateDesc}
                    onChange={e => setTemplateDesc(e.target.value)}
                    style={{ resize: 'none', padding: '10px' }}
                    required
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">Category</label>
                  <SelectDropdown
                    value={templateCategory}
                    onChange={e => setTemplateCategory(e.target.value)}
                  >
                    <option>Customer Feedback</option>
                    <option>Employee</option>
                    <option>Market Research</option>
                    <option>Product</option>
                    <option>Event</option>
                  </SelectDropdown>
                </div>

                <div className="modal-footer" style={{ padding: 0, marginTop: 12, borderTop: 'none' }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setShowSaveTemplateModal(false)}
                    style={{ borderRadius: 8, padding: '9px 18px' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ background: 'var(--primary)', borderRadius: 8, padding: '9px 24px', border: 'none' }}
                    disabled={saving}
                  >
                    {saving ? 'Saving...' : 'Save Template'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* PUBLISH SURVEY MODAL */}
        {showPublishModal && (
          <div className="modal-overlay" onClick={() => setShowPublishModal(false)}>
            <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 460 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                <div>
                  <h3 className="modal-title">Publish Survey</h3>
                  <p style={{ fontSize: 12, color: '#6B7280', marginTop: 2 }}>Please choose a project to associate this survey with</p>
                </div>
                <button
                  onClick={() => setShowPublishModal(false)}
                  style={{ cursor: 'pointer', border: 'none', background: 'none', color: '#9CA3AF' }}
                >
                  <X size={18} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div className="input-group">
                  <label className="input-label">Project</label>
                  <SelectDropdown
                    value={projectId}
                    onChange={e => setProjectId(e.target.value)}
                    style={{ width: '100%' }}
                  >
                    <option value="">-- Select a Project --</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </SelectDropdown>
                </div>

                <div className="modal-footer" style={{ padding: 0, marginTop: 12, borderTop: 'none' }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setShowPublishModal(false)}
                    style={{ borderRadius: 8, padding: '9px 18px' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ background: 'var(--primary)', borderRadius: 8, padding: '9px 24px', border: 'none' }}
                    onClick={() => handlePublish()}
                    disabled={saving || !projectId}
                  >
                    {saving ? 'Publishing...' : 'Publish'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* IMPORT FROM LIBRARY MODAL */}
        {showImportModal && (() => {
          const filtered = importTemplates.filter(t =>
            t.name.toLowerCase().includes(importSearch.toLowerCase()) ||
            (t.description || '').toLowerCase().includes(importSearch.toLowerCase())
          )
          const selectedT = importTemplates.find(t => t.id === selectedImportId)
          return (
            <div className="modal-overlay" onClick={() => setShowImportModal(false)}>
              <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 620, maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16, flexShrink: 0 }}>
                  <div>
                    <h3 className="modal-title" style={{ marginBottom: 4 }}>Import from Library</h3>
                    <p style={{ fontSize: 12, color: '#6B7280' }}>Select a template to import its questions into your survey</p>
                  </div>
                  <button onClick={() => setShowImportModal(false)} style={{ cursor: 'pointer', border: 'none', background: 'none', color: '#9CA3AF' }}>
                    <X size={18} />
                  </button>
                </div>

                {/* Search */}
                <div style={{ position: 'relative', marginBottom: 14, flexShrink: 0 }}>
                  <input
                    type="text"
                    placeholder="Search templates..."
                    value={importSearch}
                    onChange={e => setImportSearch(e.target.value)}
                    autoFocus
                    style={{
                      width: '100%', padding: '9px 14px 9px 36px', borderRadius: 8,
                      border: '1.5px solid #E5E7EB', fontSize: 13, outline: 'none', boxSizing: 'border-box'
                    }}
                  />
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}>
                    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </div>

                {/* Template list */}
                <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {filtered.length === 0 ? (
                    <p style={{ textAlign: 'center', color: '#9CA3AF', fontSize: 13, padding: '32px 0' }}>No templates found</p>
                  ) : filtered.map(t => {
                    const isSelected = selectedImportId === t.id
                    return (
                      <div
                        key={t.id}
                        onClick={() => setSelectedImportId(t.id)}
                        style={{
                          padding: '14px 16px', borderRadius: 10, cursor: 'pointer',
                          border: isSelected ? '2px solid var(--primary)' : '1.5px solid #E5E7EB',
                          background: isSelected ? 'var(--primary-light, #F0F4FF)' : 'white',
                          transition: 'all 0.15s'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                              <h4 style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.name}</h4>
                              {isSelected && (
                                <span style={{ flexShrink: 0, width: 18, height: 18, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                  <Check size={11} color="white" strokeWidth={3} />
                                </span>
                              )}
                            </div>
                            <p style={{ fontSize: 12, color: '#6B7280', margin: '0 0 8px 0', lineHeight: 1.4 }}>{t.description}</p>
                            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                              <span style={{ fontSize: 11, fontWeight: 600, color: '#7C3AED' }}>
                                {t.questionsCount || (t.questions ? t.questions.length : 0)} questions
                              </span>
                              <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 99, background: '#F3F4F6', color: '#6B7280', fontWeight: 500 }}>{t.category}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Footer */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16, paddingTop: 14, borderTop: '1px solid #F3F4F6', flexShrink: 0 }}>
                  <button className="btn btn-outline" onClick={() => setShowImportModal(false)} style={{ borderRadius: 8, padding: '9px 18px' }}>Cancel</button>
                  <button
                    className="btn btn-primary"
                    style={{ background: 'var(--primary)', borderRadius: 8, padding: '9px 24px', border: 'none', opacity: selectedT ? 1 : 0.5, cursor: selectedT ? 'pointer' : 'not-allowed' }}
                    disabled={!selectedT}
                    onClick={() => {
                      if (!selectedT || !selectedT.questions) return
                      const newQs = selectedT.questions.map((q, idx) => ({
                        ...q,
                        id: `q-import-${Date.now()}-${idx}`
                      }))
                      setQs(prev => [...prev, ...newQs])
                      if (newQs.length > 0) setActiveQId(newQs[0].id)
                      setShowImportModal(false)
                      setShowQTypePicker(false)
                    }}
                  >
                    Import {selectedT ? `(${selectedT.questions ? selectedT.questions.length : 0} questions)` : ''}
                  </button>
                </div>
              </div>
            </div>
          )
        })()}

        {/* THEME SELECTION MODAL */}
        {showThemeModal && (
          <div className="modal-overlay" onClick={() => setShowThemeModal(false)}>
            <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 660, maxHeight: '85vh', display: 'flex', flexDirection: 'column' }}>
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18, flexShrink: 0 }}>
                <div>
                  <h3 className="modal-title" style={{ marginBottom: 4 }}>Select Survey Theme</h3>
                  <p style={{ fontSize: 12, color: '#6B7280' }}>Choose a curated theme palette to match your company branding</p>
                </div>
                <button onClick={() => setShowThemeModal(false)} style={{ cursor: 'pointer', border: 'none', background: 'none', color: '#9CA3AF' }}>
                  <X size={18} />
                </button>
              </div>

              {/* Themes list */}
              <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 12, paddingRight: 4 }}>
                {CURATED_THEMES.map(themeItem => {
                  const isSelected = selectedThemeId === themeItem.id
                  return (
                    <div
                      key={themeItem.id}
                      onClick={() => setSelectedThemeId(themeItem.id)}
                      style={{
                        display: 'flex', gap: 16, padding: '16px', borderRadius: 12, cursor: 'pointer',
                        border: isSelected ? `2.5px solid ${themeItem.primary}` : '1.5px solid #E5E7EB',
                        boxShadow: isSelected ? `0 4px 20px ${themeItem.shadow}` : 'none',
                        background: 'white', transition: 'all 0.2s ease'
                      }}
                    >
                      {/* Visual Preset Circle */}
                      <div style={{
                        width: 50, height: 50, borderRadius: '50%', background: themeItem.gradient,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0
                      }}>
                        <Settings size={20} />
                      </div>

                      {/* Text Details */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                          <h4 style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: 0 }}>{themeItem.name}</h4>
                          {isSelected && (
                            <span style={{ fontSize: 10, fontWeight: 700, color: themeItem.primary, background: themeItem.light, padding: '2px 8px', borderRadius: 99 }}>
                              Active
                            </span>
                          )}
                        </div>
                        <p style={{ fontSize: 12, color: '#6B7280', margin: '0 0 10px 0', lineHeight: 1.4 }}>{themeItem.desc}</p>

                        {/* Mini visual color swatch bar */}
                        <div style={{ display: 'flex', gap: 6 }}>
                          <span style={{ width: 14, height: 14, borderRadius: '50%', background: themeItem.primary }} />
                          <span style={{ width: 14, height: 14, borderRadius: '50%', background: themeItem.hover }} />
                          <span style={{ width: 14, height: 14, borderRadius: '50%', background: themeItem.light }} />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Footer */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20, paddingTop: 14, borderTop: '1px solid #F3F4F6', flexShrink: 0 }}>
                <button className="btn btn-outline" onClick={() => setShowThemeModal(false)} style={{ borderRadius: 8, padding: '9px 18px' }}>Cancel</button>
                <button
                  className="btn btn-primary"
                  style={{ background: activeThemeObj.primary, borderRadius: 8, padding: '9px 24px', border: 'none' }}
                  onClick={() => setShowThemeModal(false)}
                >
                  Apply Theme
                </button>
              </div>
            </div>
          </div>
        )}

        {/* INTERACTIVE PREVIEW MODAL */}
        {showPreviewModal && (
          <PreviewModal
            isOpen={showPreviewModal}
            onClose={() => setShowPreviewModal(false)}
            questions={qs}
            surveyTitle={name}
          />
        )}

      </div>
    </div>
  )
}

function PreviewModal({ isOpen, onClose, questions, surveyTitle }) {
  const [device, setDevice] = useState('desktop') // 'desktop' or 'mobile'
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const handleSelectOption = (qid, val) => {
    setAnswers(prev => ({ ...prev, [qid]: val }))
  }

  const handleReset = () => {
    setAnswers({})
    setSubmitted(false)
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(15, 23, 42, 0.65)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 9999,
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px'
    }}>
      {/* Modal Container */}
      <div style={{
        background: '#F8FAFC',
        borderRadius: 20,
        width: '100%',
        maxWidth: device === 'desktop' ? 1000 : 450,
        height: '85vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        border: '1px solid #E2E8F0',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
      }}>
        {/* Header Control Panel */}
        <div style={{
          padding: '16px 24px',
          borderBottom: '1px solid #E2E8F0',
          background: 'white',
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexShrink: 0
        }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', margin: 0 }}>Interactive Preview</h3>
            <p style={{ fontSize: 11, color: '#64748B', margin: '2px 0 0 0' }}>Test your survey components and responsiveness</p>
          </div>

          {/* Device Toggle */}
          <div style={{
            display: 'flex',
            background: '#F1F5F9',
            padding: 4,
            borderRadius: 8,
            gap: 4
          }}>
            <button
              onClick={() => setDevice('desktop')}
              style={{
                border: 'none',
                background: device === 'desktop' ? 'white' : 'transparent',
                color: device === 'desktop' ? 'var(--primary)' : '#64748B',
                padding: '6px 12px',
                borderRadius: 6,
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: device === 'desktop' ? '0 1px 3px rgba(0,0,0,0.05)' : 'none',
                transition: 'all 0.15s'
              }}
            >
              <Monitor size={14} /> Desktop
            </button>
            <button
              onClick={() => setDevice('mobile')}
              style={{
                border: 'none',
                background: device === 'mobile' ? 'white' : 'transparent',
                color: device === 'mobile' ? 'var(--primary)' : '#64748B',
                padding: '6px 12px',
                borderRadius: 6,
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: device === 'mobile' ? '0 1px 3px rgba(0,0,0,0.05)' : 'none',
                transition: 'all 0.15s'
              }}
            >
              <Smartphone size={14} /> Mobile
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              onClick={handleReset}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#64748B',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                padding: '6px 12px'
              }}
            >
              Reset
            </button>
            <button
              onClick={onClose}
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: '#F1F5F9',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#64748B',
                cursor: 'pointer'
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Content/Device Mockup Body */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '24px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
          background: '#F1F5F9'
        }}>
          {device === 'mobile' ? (
            /* PHONE SHELL MOCKUP */
            <div style={{
              width: '100%',
              maxWidth: 360,
              height: 580,
              background: 'white',
              borderRadius: 36,
              border: '12px solid #0F172A',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              position: 'relative'
            }}>
              {/* Speaker & camera notch */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 140,
                height: 18,
                background: '#0F172A',
                borderBottomLeftRadius: 12,
                borderBottomRightRadius: 12,
                zIndex: 99
              }} />

              {/* Scrollable phone content screen */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '24px 20px 24px' }}>
                <SurveyContent
                  questions={questions}
                  surveyTitle={surveyTitle}
                  answers={answers}
                  submitted={submitted}
                  setSubmitted={setSubmitted}
                  onSelect={handleSelectOption}
                />
              </div>
            </div>
          ) : (
            /* BROWSER DESKTOP VIEW */
            <div style={{
              width: '100%',
              background: 'white',
              borderRadius: 12,
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
              padding: '40px'
            }}>
              <SurveyContent
                questions={questions}
                surveyTitle={surveyTitle}
                answers={answers}
                submitted={submitted}
                setSubmitted={setSubmitted}
                onSelect={handleSelectOption}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function SurveyContent({ questions, surveyTitle, answers, submitted, setSubmitted, onSelect }) {
  if (submitted) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '40px 20px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%'
      }}>
        <div style={{
          width: 56,
          height: 56,
          borderRadius: '50%',
          background: '#D1FAE5',
          color: '#10B981',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 16
        }}>
          <CheckCircle size={28} />
        </div>
        <h4 style={{ fontSize: 18, fontWeight: 700, color: '#111827', margin: '0 0 8px 0' }}>Thank you!</h4>
        <p style={{ fontSize: 13, color: '#6B7280', margin: 0, lineHeight: 1.5 }}>
          Your test response has been recorded successfully. In production, this data would compile instantly into your dashboard.
        </p>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: '100%' }}>
      <div>
        <h2 style={{ fontSize: 18, fontWeight: 800, color: '#1E293B', margin: '0 0 4px 0' }}>{surveyTitle}</h2>
        <p style={{ fontSize: 12, color: '#64748B', margin: 0 }}>Please fill out this survey to help us improve.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {questions.length === 0 ? (
          <p style={{ fontSize: 12, color: '#94A3B8', fontStyle: 'italic', textAlign: 'center', padding: '24px 0' }}>
            No questions added yet. Add questions in the builder to see preview.
          </p>
        ) : (
          questions.map((q, idx) => {
            const currentVal = answers[q.id]
            return (
              <div key={q.id} style={{
                borderBottom: '1px solid #E2E8F0',
                paddingBottom: 20
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                  marginBottom: 12
                }}>
                  <span style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: 'var(--primary)',
                    background: 'var(--primary-light)',
                    padding: '2px 8px',
                    borderRadius: 99
                  }}>
                    {idx + 1}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#1E293B', lineHeight: 1.4 }}>
                    {q.text} {q.required && <span style={{ color: '#EF4444' }}>*</span>}
                  </span>
                </div>

                <div style={{ marginTop: 14 }}>
                  {renderQuestionPreview(q, true, currentVal, (qid, val) => onSelect(qid, val))}
                </div>
              </div>
            )
          })
        )}
      </div>

      {questions.length > 0 && (
        <button
          onClick={() => setSubmitted(true)}
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: 8,
            background: 'var(--primary)',
            color: 'white',
            border: 'none',
            fontSize: 13,
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'background 0.2s',
            marginTop: 12
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#2E2194'}
          onMouseLeave={e => e.currentTarget.style.background = 'var(--primary)'}
        >
          Submit Response
        </button>
      )}
    </div>
  )
}
