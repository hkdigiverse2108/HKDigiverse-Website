export function Input({
  label,
  helper,
  error,
  maxLength,
  showCount = false,
  value = '',
  className = '',
  id,
  ...props
}) {
  const inputId = id || (label ? `adm-in-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}` : undefined);
  return (
    <div className="adm-field">
      {(label || showCount) && (
        <div className="adm-field-head">
          {label && <label className="adm-label" htmlFor={inputId}>{label}</label>}
          {showCount && (
            <span className="adm-char-count">
              {String(value || '').length}{maxLength ? ` / ${maxLength}` : ''}
            </span>
          )}
        </div>
      )}
      <input
        id={inputId}
        value={value}
        maxLength={maxLength}
        className={`adm-input ${error ? 'has-error' : ''} ${className}`.trim()}
        {...props}
      />
      {error ? <span className="adm-field-error">{error}</span> : helper ? <span className="adm-helper">{helper}</span> : null}
    </div>
  );
}

export function Textarea({
  label,
  helper,
  error,
  maxLength,
  showCount = false,
  value = '',
  rows = 3,
  className = '',
  id,
  ...props
}) {
  const inputId = id || (label ? `adm-ta-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}` : undefined);
  return (
    <div className="adm-field">
      {(label || showCount) && (
        <div className="adm-field-head">
          {label && <label className="adm-label" htmlFor={inputId}>{label}</label>}
          {showCount && (
            <span className="adm-char-count">
              {String(value || '').length}{maxLength ? ` / ${maxLength}` : ''}
            </span>
          )}
        </div>
      )}
      <textarea
        id={inputId}
        rows={rows}
        value={value}
        maxLength={maxLength}
        className={`adm-textarea ${error ? 'has-error' : ''} ${className}`.trim()}
        {...props}
      />
      {error ? <span className="adm-field-error">{error}</span> : helper ? <span className="adm-helper">{helper}</span> : null}
    </div>
  );
}

export function Select({ label, helper, error, options = [], children, className = '', id, ...props }) {
  const inputId = id || (label ? `adm-sel-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}` : undefined);
  return (
    <div className="adm-field">
      {label && <label className="adm-label" htmlFor={inputId}>{label}</label>}
      <select
        id={inputId}
        className={`adm-select ${error ? 'has-error' : ''} ${className}`.trim()}
        {...props}
      >
        {options.length
          ? options.map((opt) =>
              typeof opt === 'string'
                ? <option key={opt} value={opt}>{opt}</option>
                : <option key={opt.value} value={opt.value}>{opt.label}</option>
            )
          : children}
      </select>
      {error ? <span className="adm-field-error">{error}</span> : helper ? <span className="adm-helper">{helper}</span> : null}
    </div>
  );
}

export function Switch({ checked, onChange, label }) {
  return (
    <label className="adm-switch-row">
      <button
        type="button"
        role="switch"
        aria-checked={!!checked}
        className={`adm-switch ${checked ? 'on' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span className="adm-switch-thumb" />
      </button>
      {label && <span>{label}</span>}
    </label>
  );
}
