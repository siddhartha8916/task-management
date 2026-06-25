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
    <div className="flex flex-col gap-1.5">
      {label != null && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-[var(--color-text-primary)]"
        >
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        className={[
          'h-9 w-full rounded-[var(--radius-md)] border bg-[var(--color-surface)] px-3 text-sm',
          'text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)]',
          'transition-colors duration-[var(--duration-fast)]',
          'focus-ring focus:outline-none',
          hasError
            ? 'border-red-400 focus:border-red-500'
            : 'border-[var(--color-border)] focus:border-[var(--color-brand-400)] hover:border-[var(--color-border-strong)]',
          'disabled:bg-[var(--color-gray-50)] disabled:text-[var(--color-text-disabled)] disabled:cursor-not-allowed',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        aria-invalid={hasError}
        aria-describedby={hasError ? `${inputId}-error` : hint != null ? `${inputId}-hint` : undefined}
        {...props}
      />
      {hasError && (
        <p id={`${inputId}-error`} role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
      {!hasError && hint != null && (
        <p id={`${inputId}-hint`} className="text-xs text-[var(--color-text-secondary)]">
          {hint}
        </p>
      )}
    </div>
  );
});
