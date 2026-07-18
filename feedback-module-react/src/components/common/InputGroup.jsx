import React from 'react';

export default function InputGroup({
  label,
  error,
  icon: Icon = null,
  type = 'text',
  id,
  style = {},
  ...props
}) {
  return (
    <div className="input-group" style={{ ...style, display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && (
        <label htmlFor={id} className="input-label" style={{ fontSize: 13, fontWeight: 500, color: 'var(--gray-700)' }}>
          {label}
        </label>
      )}
      <div style={{ position: 'relative' }}>
        {Icon && (
          <Icon
            size={14}
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--gray-400)',
              pointerEvents: 'none'
            }}
          />
        )}
        {type === 'textarea' ? (
          <textarea
            id={id}
            className={`input ${error ? 'input-error' : ''}`}
            style={{
              width: '100%',
              padding: Icon ? '10px 12px 10px 34px' : '10px 12px',
              borderRadius: 'var(--radius)',
              border: error ? '1px solid var(--red-500)' : '1px solid var(--gray-300)',
              fontSize: 14,
              outline: 'none',
              background: 'white',
              fontFamily: 'inherit',
              resize: 'vertical'
            }}
            {...props}
          />
        ) : (
          <input
            id={id}
            type={type}
            className={`input ${error ? 'input-error' : ''}`}
            style={{
              width: '100%',
              padding: Icon ? '10px 12px 10px 34px' : '10px 12px',
              borderRadius: 'var(--radius)',
              border: error ? '1px solid var(--red-500)' : '1px solid var(--gray-300)',
              fontSize: 14,
              outline: 'none',
              background: 'white',
              transition: 'border-color var(--t-fast)'
            }}
            {...props}
          />
        )}
      </div>
      {error && (
        <span className="t-cap c-danger" style={{ fontSize: 12, marginTop: 2 }}>
          {error}
        </span>
      )}
    </div>
  );
}
