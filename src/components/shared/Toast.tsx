/**
 * TailSpin Toast Component
 * Animated toast notifications
 */

import { Fragment, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import type { ToastMessage } from '../../types/game';

interface ToastProps {
  message: string;
  type: ToastMessage['type'];
  onClose: () => void;
  duration?: number;
}

const ICONS = {
  info: Info,
  success: CheckCircle,
  warning: AlertCircle,
  error: AlertCircle,
};

const COLORS = {
  info: 'bg-blue-600/90 border-blue-500',
  success: 'bg-green-600/90 border-green-500',
  warning: 'bg-yellow-600/90 border-yellow-500',
  error: 'bg-red-600/90 border-red-500',
};

const ICON_COLORS = {
  info: 'text-blue-300',
  success: 'text-green-300',
  warning: 'text-yellow-300',
  error: 'text-red-300',
};

export function Toast({ message, type, onClose, duration = 3000 }: ToastProps) {
  const reducedMotion = useReducedMotion();
  const Icon = ICONS[type];

  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return (
    <AnimatePresence>
      <motion.div
        className={`
          toast flex items-start gap-3 px-4 py-3
          ${COLORS[type]} border
          shadow-[0_10px_40px_rgba(0,0,0,0.4)]
        `}
        initial={{ opacity: 0, x: 300, scale: 0.95 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: 300, scale: 0.95 }}
        transition={{ 
          duration: reducedMotion ? 0 : 0.3,
          type: 'spring',
          damping: 30,
          stiffness: 200,
        }}
        role="alert"
        aria-live="polite"
      >
        <div className={`flex-shrink-0 w-5 h-5 ${ICON_COLORS[type]}`}>
          <Icon aria-hidden="true" />
        </div>
        <p className="text-sm text-white flex-1">{message}</p>
        <button
          onClick={onClose}
          className="flex-shrink-0 p-1 text-white/70 hover:text-white transition-colors rounded"
          aria-label="Dismiss"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}

/**
 * Toast Container - renders all toasts
 */
interface ToastContainerProps {
  toasts: ToastMessage[];
  onClose: (id: string) => void;
}

export function ToastContainer({ toasts, onClose }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <Fragment>
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-full px-4">
        <AnimatePresence>
          {toasts.map(toast => (
            <Toast
              key={toast.id}
              message={toast.message}
              type={toast.type}
              onClose={() => onClose(toast.id)}
              duration={toast.duration}
            />
          ))}
        </AnimatePresence>
      </div>
    </Fragment>
  );
}