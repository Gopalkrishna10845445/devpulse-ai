'use client';

import React, { useEffect, useRef } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, Loader2, X } from 'lucide-react';

/* -------------------------------------------------------------------------- */
/* Button                                                                     */
/* -------------------------------------------------------------------------- */

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  children,
  disabled,
  type = 'button',
  ...props
}) => {
  const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-primary text-primary-foreground hover:bg-primary-hover border border-transparent',
    secondary:
      'bg-surface-secondary text-foreground hover:bg-surface-hover border border-border',
    outline:
      'bg-surface text-foreground hover:bg-surface-secondary border border-input hover:border-foreground/50',
    ghost:
      'bg-transparent text-text-secondary hover:text-foreground hover:bg-surface-secondary border border-transparent',
    danger:
      'bg-danger text-primary-foreground hover:opacity-90 border border-transparent',
  };

  const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'h-8 px-2.5 text-caption gap-1.5',
    md: 'h-9 px-3.5 text-body-sm gap-2',
    lg: 'h-10 px-4 text-body-sm gap-2',
  };

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center font-medium rounded-md transition-[colors,transform] duration-150 active:scale-[0.985] disabled:opacity-45 disabled:cursor-not-allowed disabled:active:scale-100 whitespace-nowrap cursor-pointer ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {isLoading ? <Loader2 size={14} className="animate-spin flex-shrink-0" /> : leftIcon}
      {children}
      {!isLoading && rightIcon}
    </button>
  );
};

/* -------------------------------------------------------------------------- */
/* Badge                                                                      */
/* -------------------------------------------------------------------------- */

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
  mono?: boolean;
}

const badgeToneMap: Record<BadgeTone, string> = {
  neutral: 'bg-surface-secondary text-text-secondary border-border',
  primary: 'bg-primary-soft text-primary-ink border-primary-border',
  success: 'bg-success-soft text-success-text border-success-border',
  warning: 'bg-warning-soft text-warning-text border-warning-border',
  danger: 'bg-danger-soft text-danger-text border-danger-border',
  info: 'bg-info-soft text-info-text border-info-border',
};

export const Badge: React.FC<BadgeProps> = ({
  tone = 'neutral',
  children,
  className = '',
  mono = true,
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] leading-tight whitespace-nowrap ${
        mono ? 'font-mono font-medium' : 'font-medium'
      } ${badgeToneMap[tone]} ${className}`}
    >
      {children}
    </span>
  );
};

/* -------------------------------------------------------------------------- */
/* InlineAlert                                                                */
/* -------------------------------------------------------------------------- */

interface InlineAlertProps {
  tone?: 'error' | 'warning' | 'success' | 'info';
  title?: string;
  message: string;
  onDismiss?: () => void;
  action?: React.ReactNode;
  className?: string;
}

export const InlineAlert: React.FC<InlineAlertProps> = ({
  tone = 'error',
  title,
  message,
  onDismiss,
  action,
  className = '',
}) => {
  const toneStyles = {
    error: 'bg-danger-soft border-danger-border text-danger-text',
    warning: 'bg-warning-soft border-warning-border text-warning-text',
    success: 'bg-success-soft border-success-border text-success-text',
    info: 'bg-info-soft border-info-border text-info-text',
  }[tone];

  const Icon = {
    error: AlertCircle,
    warning: AlertTriangle,
    success: CheckCircle2,
    info: Info,
  }[tone];

  return (
    <div
      role={tone === 'error' || tone === 'warning' ? 'alert' : 'status'}
      className={`p-3.5 rounded-lg border text-body-sm flex items-start justify-between gap-3 ${toneStyles} ${className}`}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <Icon size={16} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
        <div className="min-w-0 space-y-0.5">
          {title && <p className="font-semibold text-caption">{title}</p>}
          <p className="text-body-sm leading-snug break-words">{message}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {action}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notice"
            className="p-1 rounded hover:bg-black/5 transition-colors"
          >
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Skeleton Loaders                                                           */
/* -------------------------------------------------------------------------- */

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`bg-surface-alt rounded animate-pulse ${className}`} aria-hidden="true" />
);

export const TelemetrySkeletonGrid: React.FC<{ rows?: number }> = ({ rows = 3 }) => (
  <div className="space-y-4" aria-busy="true" aria-label="Loading telemetry">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="p-4 rounded-lg bg-surface border border-border space-y-3">
          <SkeletonBlock className="h-3 w-24" />
          <SkeletonBlock className="h-7 w-16" />
          <SkeletonBlock className="h-2.5 w-32" />
        </div>
      ))}
    </div>
    <div className="p-5 rounded-lg bg-surface border border-border space-y-3">
      <SkeletonBlock className="h-4 w-44" />
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonBlock key={i} className="h-10 w-full" />
      ))}
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/* Accessible Dialog                                                          */
/* -------------------------------------------------------------------------- */

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  titleId: string;
  maxWidthClass?: string;
  children: React.ReactNode;
  animate?: boolean;
}

export const Dialog: React.FC<DialogProps> = ({
  isOpen,
  onClose,
  titleId,
  maxWidthClass = 'max-w-2xl',
  children,
  animate = true,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevFocus = document.activeElement as HTMLElement | null;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      window.removeEventListener('keydown', handleKey);
      if (prevFocus && typeof prevFocus.focus === 'function') {
        prevFocus.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 command-overlay"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidthClass} bg-surface rounded-xl border border-border-strong shadow-modal overflow-hidden flex flex-col max-h-[90vh] ${
          animate ? 'modal-enter' : ''
        }`}
      >
        {children}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Brand Mark SVG                                                             */
/* -------------------------------------------------------------------------- */

export const DevPulseLogo: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="flex-shrink-0"
  >
    <rect width="28" height="28" rx="6" style={{ fill: 'var(--foreground)' }} />
    <path
      d="M5.5 14.5H9.5L12 8.5L15.5 19.5L18.5 12.5L20 14.5H22.5"
      style={{ stroke: 'var(--primary-foreground)' }}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
