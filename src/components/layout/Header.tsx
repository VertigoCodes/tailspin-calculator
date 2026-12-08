/**
 * TailSpin Header Component
 * Game title and navigation
 */

import { Menu, X, Info, Settings } from 'lucide-react';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../shared';
import { useRulesModal } from '../../hooks/useGameState';
import { useSettings } from '../../hooks/useGameState';
import { Modal } from '../shared';

export function Header() {
  const { showRules: _showRules, toggleRules } = useRulesModal();
  const { reducedMotion, highContrast } = useSettings();
  const [showSettings, setShowSettings] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  return (
    <header className="relative z-20 px-4 py-4 sm:px-6 sm:py-5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Logo/Title */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-gradient-to-br from-gold-500 to-gold-600 flex items-center justify-center shadow-lg">
            <svg className="w-6 h-6 sm:w-7 sm:h-7 text-wood-950" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <path d="M4 4h16v16H4z" />
              <path d="M8 8h8v8H8z" />
            </svg>
          </div>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-gold-400 tracking-tight">TailSpin</h1>
            <p className="text-xs text-wood-300">ScoreKeeper</p>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-2" aria-label="Main navigation">
          <Button variant="ghost" size="sm" onClick={toggleRules} leftIcon={<Info className="w-4 h-4" />}>
            Rules
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setShowSettings(true)} leftIcon={<Settings className="w-4 h-4" />}>
            Settings
          </Button>
        </nav>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2 rounded-lg text-wood-300 hover:text-gold-400 hover:bg-white/5 transition-colors"
          onClick={() => setShowMobileMenu(!showMobileMenu)}
          aria-expanded={showMobileMenu}
          aria-controls="mobile-menu"
          aria-label={showMobileMenu ? 'Close menu' : 'Open menu'}
        >
          {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {showMobileMenu && (
        <motion.div
          id="mobile-menu"
          className="md:hidden mt-4 px-4 pb-4 border-t border-wood-700/50"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
        >
          <div className="flex flex-col gap-2">
            <Button variant="ghost" size="sm" className="justify-start" onClick={() => { toggleRules(); setShowMobileMenu(false); }} leftIcon={<Info className="w-4 h-4" />}>
              Rules
            </Button>
            <Button variant="ghost" size="sm" className="justify-start" onClick={() => { setShowSettings(true); setShowMobileMenu(false); }} leftIcon={<Settings className="w-4 h-4" />}>
              Settings
            </Button>
          </div>
        </motion.div>
      )}

      {/* Settings Modal */}
      <Modal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        title="Settings"
        size="sm"
      >
        <div className="space-y-6">
          <div>
            <h3 className="font-medium text-gold-400 mb-4">Display</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={reducedMotion}
                  onChange={e => console.log('reducedMotion', e.target.checked)}
                  className="w-4 h-4 rounded border-wood-600 text-gold-500 focus:ring-gold-500"
                />
                <span className="text-wood-200">Reduced Motion</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={highContrast}
                  onChange={e => console.log('highContrast', e.target.checked)}
                  className="w-4 h-4 rounded border-wood-600 text-gold-500 focus:ring-gold-500"
                />
                <span className="text-wood-200">High Contrast</span>
              </label>
            </div>
          </div>
        </div>
      </Modal>
    </header>
  );
}