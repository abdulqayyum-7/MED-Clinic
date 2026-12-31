import { LoaderCircle } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from './cn';

const variants = {
  primary: 'bg-pine-700 text-white hover:bg-pine-900',
  secondary: 'border border-field bg-white text-ink hover:border-pine-700 hover:text-pine-700',
  danger: 'bg-danger-600 text-white hover:bg-danger-700',
  quiet: 'text-pine-700 underline-offset-4 hover:underline',
  light: 'bg-white text-pine-900 hover:bg-pine-100',
};
const sizes = { md: 'min-h-11 px-5 text-base', sm: 'min-h-10 px-3.5 text-sm' };

interface Look {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  className?: string;
}

/** Shared by buttons and by links that look like buttons. */
export const buttonStyles = ({ variant = 'primary', size = 'md', className }: Look = {}) =>
  cn(
    'inline-flex items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-60',
    variants[variant],
    sizes[size],
    className,
  );

export function Button({
  variant,
  size,
  className,
  isPending = false,
  disabled,
  children,
  type = 'button',
  ...props
}: ComponentProps<'button'> & Look & { isPending?: boolean }) {
  return (
    <button
      type={type}
      disabled={disabled || isPending}
      className={buttonStyles({ variant, size, className })}
      {...props}
    >
      {isPending && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
      {children}
    </button>
  );
}
