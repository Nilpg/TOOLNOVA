import { ButtonHTMLAttributes, AnchorHTMLAttributes, forwardRef, ElementType } from 'react';
import './Button.css';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  fullWidth?: boolean;
  loading?: boolean;
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      loading = false,
      disabled,
      className = '',
      asChild = false,
      ...props
    },
    ref
  ) => {
    const classNames = [
      'btn',
      `btn--${variant}`,
      `btn--${size}`,
      fullWidth && 'btn--full',
      loading && 'btn--loading',
      disabled && 'btn--disabled',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const Comp = asChild ? (props.as as ElementType) || 'button' : 'button';
    const isAnchor = Comp === 'a' || (typeof Comp === 'string' && Comp === 'a');

    const buttonProps = isAnchor
      ? { ...props, role: 'button', tabIndex: 0 } as AnchorHTMLAttributes<HTMLAnchorElement>
      : { ...props, disabled: disabled || loading, ariaBusy: loading } as ButtonHTMLAttributes<HTMLButtonElement>;

    return (
      <Comp
        ref={ref as any}
        className={classNames}
        {...buttonProps}
      >
        {loading && (
          <span className="btn__spinner" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
              <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round">
                <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="1s" repeatCount="indefinite" />
              </path>
            </svg>
          </span>
        )}
        <span className={loading ? 'btn__text--hidden' : 'btn__text'}>{children}</span>
      </Comp>
    );
  }
);

Button.displayName = 'Button';