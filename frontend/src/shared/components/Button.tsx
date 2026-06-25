import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  className = '',
  disabled,
  children,
  ...props
}: ButtonProps): React.ReactElement {

  const getVariantStyles = (): React.CSSProperties => {
    switch (variant) {
      case 'primary':
        return {
          background: 'var(--color-primary)',
          color: 'white',
          border: 'none',
        };
      case 'secondary':
        return {
          background: 'var(--color-surface)',
          color: 'var(--color-text)',
          border: '1px solid var(--color-border)',
        };
      case 'ghost':
        return {
          background: 'transparent',
          color: 'var(--color-text-muted)',
          border: '1px solid transparent',
        };
      case 'danger':
        return {
          background: 'var(--color-error)',
          color: 'white',
          border: 'none',
        };
      default:
        return {};
    }
  };

  const getSizeStyles = (): React.CSSProperties => {
    switch (size) {
      case 'sm':
        return { padding: '4px 12px', fontSize: '12px', height: '28px' };
      case 'md':
        return { padding: '8px 16px', fontSize: '14px', height: '36px' };
      case 'lg':
        return { padding: '12px 20px', fontSize: '16px', height: '40px' };
      default:
        return {};
    }
  };

  return (
    <button
      className={`focus-ring ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        fontWeight: '600',
        borderRadius: 'var(--radius-md)',
        transition: 'all var(--transition)',
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled || loading ? 0.6 : 1,
        width: fullWidth ? '100%' : 'auto',
        ...getVariantStyles(),
        ...getSizeStyles(),
      }}
      disabled={disabled ?? loading}
      {...props}
    >
      {loading && (
        <svg
          className="animate-spin"
          style={{ width: '16px', height: '16px', flexShrink: 0 }}
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      )}
      {children}
    </button>
  );
}
