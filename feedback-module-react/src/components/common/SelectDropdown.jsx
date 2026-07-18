import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export default function SelectDropdown({
  label,
  options: propsOptions,
  value,
  onChange,
  placeholder = 'Select an option',
  style = {},
  className = '',
  children,
  name,
  disabled,
  ...props
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggle = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
    }
  };

  const handleSelect = (val) => {
    if (value === undefined) {
      setInternalValue(val);
    }
    if (onChange) {
      // Create a mock event so standard e.target.value works out-of-the-box
      onChange({
        target: {
          value: val,
          name: name
        }
      });
    }
    setIsOpen(false);
  };

  // Parse children into options if no options prop is provided
  let options = propsOptions || [];
  if (!propsOptions && children) {
    options = React.Children.toArray(children)
      .filter(child => child && child.type === 'option')
      .map(child => {
        const val = child.props.value !== undefined ? child.props.value : child.props.children;
        return {
          value: val,
          label: child.props.children
        };
      });
  }

  // Normalize options to objects { value, label }
  const normalizedOptions = options.map(opt => {
    if (typeof opt === 'object' && opt !== null) {
      return opt;
    }
    return { value: opt, label: opt };
  });

  // Default value state for uncontrolled components
  const [internalValue, setInternalValue] = useState(() => {
    if (value !== undefined) return value;
    if (normalizedOptions.length > 0) return normalizedOptions[0].value;
    return '';
  });

  // Keep internal state in sync with prop if it changes
  useEffect(() => {
    if (value !== undefined) {
      setInternalValue(value);
    }
  }, [value]);

  const activeValue = value !== undefined ? value : internalValue;

  // Find selected option
  const selectedOption = normalizedOptions.find(opt => String(opt.value) === String(activeValue));
  
  let displayLabel = placeholder;
  if (selectedOption) {
    displayLabel = selectedOption.label;
  } else if (activeValue !== undefined && activeValue !== null && activeValue !== '') {
    displayLabel = activeValue;
  } else {
    // If activeValue is empty, try to find an option with empty value (like "-- Select a Project --")
    const emptyValueOption = normalizedOptions.find(opt => opt.value === '' || opt.value === undefined);
    if (emptyValueOption) {
      displayLabel = emptyValueOption.label;
    }
  }

  // Standard select CSS styling, overlaying custom UI
  const triggerStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    padding: '9px 12px',
    border: isOpen ? '1px solid var(--primary)' : '1px solid var(--gray-300)',
    borderRadius: 'var(--radius)',
    fontSize: '14px',
    background: disabled ? 'var(--gray-50)' : 'white',
    cursor: disabled ? 'not-allowed' : 'pointer',
    textAlign: 'left',
    color: activeValue !== undefined && activeValue !== '' ? 'var(--gray-900)' : 'var(--gray-400)',
    boxShadow: isOpen ? '0 0 0 3px var(--primary-shadow)' : 'none',
    transition: 'border-color var(--t-fast), box-shadow var(--t-fast)',
    opacity: disabled ? 0.7 : 1,
    outline: 'none',
    ...style
  };

  return (
    <div ref={dropdownRef} style={{ position: 'relative', width: '100%' }} className={className}>
      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        className="select-custom-trigger"
        style={triggerStyle}
        {...props}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {displayLabel}
        </span>
        <ChevronDown
          size={16}
          style={{
            color: 'var(--gray-500)',
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform var(--t-fast)',
            marginLeft: 8,
            flexShrink: 0
          }}
        />
      </button>

      {isOpen && (
        <div
          className="select-custom-dropdown animate-fadeIn"
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            marginTop: 4,
            background: 'white',
            border: '1px solid var(--gray-200)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-lg)',
            zIndex: 9999,
            maxHeight: 200,
            overflowY: 'auto',
            padding: 4
          }}
        >
          {normalizedOptions.length === 0 ? (
            <div style={{ padding: '8px 12px', fontSize: 13, color: 'var(--gray-400)' }}>No options</div>
          ) : (
            normalizedOptions.map((opt, idx) => {
              const isSelected = String(opt.value) === String(activeValue);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelect(opt.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    fontSize: 13,
                    textAlign: 'left',
                    background: isSelected ? 'var(--primary-light, rgba(99, 102, 241, 0.08))' : 'transparent',
                    color: isSelected ? 'var(--primary)' : 'var(--gray-700)',
                    border: 'none',
                    borderRadius: 'var(--radius)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'background var(--t-fast), color var(--t-fast)',
                    fontWeight: isSelected ? 500 : 400
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = 'var(--gray-50)';
                      e.currentTarget.style.color = 'var(--gray-900)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = 'var(--gray-700)';
                    }
                  }}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {opt.label}
                  </span>
                  {isSelected && <Check size={14} style={{ color: 'var(--primary)', flexShrink: 0, marginLeft: 8 }} />}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
