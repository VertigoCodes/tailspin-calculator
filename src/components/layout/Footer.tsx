/**
 * TailSpin Footer Component
 * Site footer with copyright and links
 */

import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-[#1E1E1E] border-t border-[#2E406E]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          {/* Logo/Brand */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2E406E] to-[#FE5B3F] flex items-center justify-center">
              <svg className="w-5 h-5 text-[#FEFEFE]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M4 4h16v16H4z" />
                <path d="M8 8h8v8H8z" />
              </svg>
            </div>
            <span className="font-serif text-lg font-bold text-[#FEFEFE] tracking-tight">TailSpin</span>
          </div>

          {/* Links */}
          <nav className="flex items-center gap-6">
            <Link
              to="/rules"
              className="text-[#FEFEFE]/70 hover:text-[#FE5B3F] transition-colors text-sm font-medium"
            >
              How to Play
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#FEFEFE]/70 hover:text-[#FE5B3F] transition-colors text-sm font-medium"
            >
              GitHub
            </a>
          </nav>

          {/* Copyright */}
          <p className="text-[#FEFEFE]/50 text-xs">
            © 2026 TailSpin ScoreKeeper. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}