import { forwardRef, type InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, className = '', id, ...props },
  ref,
) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
  const hasError = error != null && error.length > 0;

  return (
    <div className="form-group">
      {label != null && (
        <label
          htmlFor={inputId}
          className="form-label"
        >
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        className={`form-input ${className}`}
        style={hasError ? { borderColor: 'var(--color-error)' } : undefined}
        aria-invalid={hasError}
        aria-describedby={hasError ? `${inputId}-error` : hint != null ? `${inputId}-hint` : undefined}
        {...props}
      />
      {hasError && (
        <p id={`${inputId}-error`} role="alert" style={{ fontSize: '12px', color: 'var(--color-error)', marginTop: '4px' }}>
          {error}
        </p>
      )}
      {!hasError && hint != null && (
        <p id={`${inputId}-hint`} style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
          {hint}
        </p>
      )}
    </div>
  );
});
