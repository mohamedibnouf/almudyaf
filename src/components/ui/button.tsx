import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'dark' | 'ghost' | 'danger' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variantClass: Record<ButtonVariant, string> = {
  primary: 'bg-gold text-charcoal hover:bg-gold-light',
  secondary: 'bg-transparent border border-gold text-gold-dark hover:bg-gold/10',
  outline: 'bg-transparent border border-gold text-gold-dark hover:bg-gold/10',
  dark: 'bg-charcoal text-off-white hover:bg-charcoal/90',
  ghost: 'bg-transparent text-foreground hover:bg-gold/10 hover:text-gold-dark',
  danger: 'bg-error text-off-white hover:opacity-90',
};

const sizeClass: Record<ButtonSize, string> = {
  sm: 'h-10 min-h-10 px-4 text-sm',
  md: 'h-11 min-h-11 px-6 text-sm',
  lg: 'h-[3.25rem] min-h-[3.25rem] px-8 text-base',
};

export function buttonVariants({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-xl font-medium ds-button',
    'transition-[background-color,color,border-color,opacity] duration-200',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    variantClass[variant],
    sizeClass[size],
    className
  );
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={buttonVariants({ variant, size, className })}
        {...props}
      >
        {loading && (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
export { Button };
