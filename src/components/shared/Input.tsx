/**
 * TailSpin Input Component
 * Thematic form input with validation states
 */

import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      fullWidth = true,
      className = '',
      id,
      disabled,
      required,
      ...props
    },
    ref
  ) => {
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
    const errorId = error ? `${inputId}-error` : undefined;
    const helperId = helperText ? `${inputId}-helper` : undefined;
    
    const baseStyles = `
      w-full px-4 py-3 bg-card-white/10 border rounded-lg
      text-card-white placeholder:text-wood-400
      transition-all duration-150
      disabled:opacity-50 disabled:cursor-not-allowed
    `;
    
    const stateStyles = error
      ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20'
      : 'border-wood-700/50 focus:border-gold-500 focus:ring-gold-500/20';
    
    const focusStyles = 'focus:outline-none focus:ring-2';
    
    return (
      <div className={`${fullWidth ? 'w-full' : ''} ${className}`}>
        {label && (
          <label 
            htmlFor={inputId} 
            className="block text-sm font-medium text-felt-100 mb-1.5"
          >
            {label}
            {required && <span className="text-gold-400 ml-1" aria-hidden="true">*</span>}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-wood-400 pointer-events-none">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={`${baseStyles} ${stateStyles} ${focusStyles} ${leftIcon ? 'pl-10' : ''} ${rightIcon ? 'pr-10' : ''}`}
            disabled={disabled}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={`${errorId || ''} ${helperId || ''}`.trim() || undefined}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-wood-400 pointer-events-none">
              {rightIcon}
            </div>
          )}
          {error && (
            <div className="absolute -bottom-5 left-0 text-sm text-red-400" id={errorId} role="alert">
              {error}
            </div>
          )}
        </div>
        {helperText && !error && (
          <p id={helperId} className="mt-1.5 text-sm text-wood-400">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      helperText,
      fullWidth = true,
      className = '',
      id,
      disabled,
      required,
      ...props
    },
    ref
  ) => {
    const textareaId = id || `textarea-${Math.random().toString(36).substr(2, 9)}`;
    const errorId = error ? `${textareaId}-error` : undefined;
    const helperId = helperText ? `${textareaId}-helper` : undefined;
    
    const baseStyles = `
      w-full px-4 py-3 bg-card-white/10 border rounded-lg
      text-card-white placeholder:text-wood-400
      transition-all duration-150
      resize-y min-h-[100px]
      disabled:opacity-50 disabled:cursor-not-allowed
    `;
    
    const stateStyles = error
      ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20'
      : 'border-wood-700/50 focus:border-gold-500 focus:ring-gold-500/20';
    
    const focusStyles = 'focus:outline-none focus:ring-2';
    
    return (
      <div className={`${fullWidth ? 'w-full' : ''} ${className}`}>
        {label && (
          <label 
            htmlFor={textareaId} 
            className="block text-sm font-medium text-felt-100 mb-1.5"
          >
            {label}
            {required && <span className="text-gold-400 ml-1" aria-hidden="true">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          className={`${baseStyles} ${stateStyles} ${focusStyles}`}
          disabled={disabled}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={`${errorId || ''} ${helperId || ''}`.trim() || undefined}
          {...props}
        />
        {error && (
          <p id={errorId} className="mt-1.5 text-sm text-red-400" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={helperId} className="mt-1.5 text-sm text-wood-400">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';