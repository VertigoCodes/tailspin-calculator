/**
 * TailSpin Button Component
 * Thematic button with variants and states
 */

import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

// Framer Motion props that conflict with HTML button props
type MotionButtonProps = {
  whileTap?: { scale: number };
  onAnimationStart?: never;
  onAnimationComplete?: never;
  onAnimationCancel?: never;
  onDragStart?: never;
  onDragEnd?: never;
  onDrag?: never;
  onDragEnter?: never;
  onDragLeave?: never;
  onDragOver?: never;
  onDrop?: never;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    const reducedMotion = useReducedMotion();
    
    const baseStyles = `
      inline-flex items-center justify-center font-medium rounded-lg
      transition-all duration-150
      focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-wood-900
      disabled:opacity-50 disabled:cursor-not-allowed
      select-none
    `;
    
    const variantStyles = {
      primary: 'bg-wood-600 text-card-white hover:bg-wood-500 active:bg-wood-700 focus:ring-wood-500 shadow-[0_4px_14px_rgba(0,0,0,0.3)]',
      secondary: 'bg-felt-700 text-card-white hover:bg-felt-600 active:bg-felt-800 focus:ring-felt-500 shadow-[0_4px_14px_rgba(0,0,0,0.3)]',
      accent: 'bg-gold-500 text-wood-950 hover:bg-gold-400 active:bg-gold-600 focus:ring-gold-400 shadow-[0_4px_14px_rgba(255,192,26,0.4)]',
      ghost: 'text-felt-100 hover:text-gold-400 hover:bg-white/5 active:bg-white/10 focus:ring-white/20',
      danger: 'bg-red-600 text-white hover:bg-red-500 active:bg-red-700 focus:ring-red-400 shadow-[0_4px_14px_rgba(239,68,68,0.4)]',
    };
    
    const sizeStyles = {
      sm: 'px-3 py-1.5 text-sm gap-1.5',
      md: 'px-5 py-2.5 text-base gap-2',
      lg: 'px-7 py-3 text-lg gap-2.5',
      xl: 'px-10 py-4 text-xl gap-3',
    };
    
    const widthStyle = fullWidth ? 'w-full' : '';
    
    const combinedClassName = `
      ${baseStyles}
      ${variantStyles[variant]}
      ${sizeStyles[size]}
      ${widthStyle}
      ${className}
    `.trim();
    
    const whileTap = reducedMotion ? undefined : { scale: 0.97 };
    
    // Extract framer-motion props and HTML button props separately
    const { 
      whileTap: _whileTap,
      onAnimationStart,
      onAnimationComplete,
      onAnimationCancel,
      onDragStart,
      onDragEnd,
      onDrag,
      onDragEnter,
      onDragLeave,
      onDragOver,
      onDrop,
      ...restProps 
    } = props as ButtonProps & MotionButtonProps;
    
    return (
      <motion.button
        ref={ref}
        className={combinedClassName}
        disabled={disabled || isLoading}
        whileTap={whileTap}
        {...restProps}
      >
        {isLoading ? (
          <svg
            className="animate-spin h-5 w-5"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        ) : (
          <>
            {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
          </>
        )}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';