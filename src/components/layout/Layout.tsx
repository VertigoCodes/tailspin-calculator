/**
 * TailSpin Layout Component
 * Main page layout wrapper
 */

import type { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { ToastContainer } from '../shared/Toast';
import { useToasts } from '../../hooks/useGameState';

interface LayoutProps {
  children: ReactNode;
  className?: string;
}

export function Layout({ children, className = '' }: LayoutProps) {
  const { toasts, removeToast } = useToasts();

  return (
    <div className={`min-h-screen bg-gradient-to-br from-wood-950 via-wood-900 to-felt-900 ${className}`}>
      <Header />
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
      <Footer />
      <ToastContainer toasts={toasts} onClose={removeToast} />
    </div>
  );
}

/**
 * Page Layout with centered content
 */
interface PageLayoutProps {
  children: ReactNode;
  className?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
}

export function PageLayout({ children, className = '', maxWidth = '2xl' }: PageLayoutProps) {
  const widthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    full: 'max-w-full',
  };

  return (
    <div className={`${widthClasses[maxWidth]} mx-auto ${className}`}>
      {children}
    </div>
  );
}

/**
 * Game Screen Layout
 */
interface GameLayoutProps {
  children: ReactNode;
  sidebar?: ReactNode;
}

export function GameLayout({ children, sidebar }: GameLayoutProps) {
  return (
    <div className="h-[calc(100vh-140px)] sm:h-[calc(100vh-160px)] flex flex-col sm:flex-row gap-4 overflow-hidden">
      {/* Main Game Area */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        {children}
      </div>
      
      {/* Sidebar (Rules, History, etc.) */}
      {sidebar && (
        <aside className="w-72 sm:w-80 flex-shrink-0 hidden lg:block">
          {sidebar}
        </aside>
      )}
    </div>
  );
}