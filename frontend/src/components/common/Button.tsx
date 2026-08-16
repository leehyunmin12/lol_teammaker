import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
}

export function Button({ variant = 'primary', type = 'button', className, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'rounded-field px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        variant === 'primary' &&
          'bg-team-blue text-text hover:enabled:bg-team-blue/90',
        variant === 'secondary' &&
          'border border-card-border bg-transparent text-text hover:enabled:bg-card',
        className,
      )}
      {...props}
    />
  );
}
