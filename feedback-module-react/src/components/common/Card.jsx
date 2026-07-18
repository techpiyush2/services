import React from 'react';

export default function Card({ children, title, subtitle, style = {}, onClick = null, headerAction = null, ...props }) {
  const isClickable = typeof onClick === 'function';

  return (
    <div
      onClick={onClick}
      className={`card ${isClickable ? 'clickable' : ''}`}
      style={{
        ...style,
        cursor: isClickable ? 'pointer' : 'default',
        transition: 'all var(--t-base)',
      }}
      {...props}
    >
      {(title || subtitle || headerAction) && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, borderBottom: '1px solid var(--gray-100)', paddingBottom: 12 }}>
          <div>
            {title && <h3 className="t-sec c-heading">{title}</h3>}
            {subtitle && <p className="t-cap c-muted" style={{ marginTop: 2 }}>{subtitle}</p>}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}
      <div>{children}</div>
    </div>
  );
}
