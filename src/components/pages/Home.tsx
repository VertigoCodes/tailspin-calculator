/**
 * TailSpin Home Page
 * Landing page with hero section and CTA buttons
 */

import { Link } from 'react-router-dom';
import { Play, Info } from 'lucide-react';

export function Home() {
  return (
    <div className="min-h-screen bg-[#1E1E1E] text-[#FEFEFE] flex flex-col">
      {/* Top Navigation Bar */}
      <nav className="border-b border-[#2E406E]/30 bg-[#1E1E1E]/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2E406E] to-[#FE5B3F] flex items-center justify-center shadow-lg">
                <svg className="w-5 h-5 text-[#FEFEFE]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <path d="M4 4h16v16H4z" />
                  <path d="M8 8h8v8H8z" />
                </svg>
              </div>
              <span className="font-serif text-xl font-bold text-[#FEFEFE] tracking-tight">TailSpin</span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6">
              <Link
                to="/rules"
                className="text-[#FEFEFE]/80 hover:text-[#FE5B3F] transition-colors text-sm font-medium px-4 py-2 rounded-lg hover:bg-[#2E406E]/20"
              >
                How to Play
              </Link>
              <Link
                to="/setup"
                className="bg-[#2E406E] text-[#FEFEFE] hover:bg-[#27365A] transition-colors text-sm font-medium px-5 py-2 rounded-lg font-semibold"
              >
                Start Scoring
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button className="md:hidden p-2 text-[#FEFEFE]/80 hover:text-[#FE5B3F] transition-colors rounded-lg hover:bg-[#2E406E]/20">
              <Info className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="flex-1 relative px-4 sm:px-6 lg:px-8 pt-20 pb-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left Column - Content */}
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2E406E]/20 border border-[#2E406E]/30 text-[#FE5B3F] text-sm font-medium">
                <span className="w-2 h-2 rounded-full bg-[#FE5B3F] animate-pulse" />
                <span>Pass-and-Play Card Game Scorer</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-[#FEFEFE] tracking-tight leading-tight">
                ScoreKeeper for{' '}
                <span className="text-[#FE5B3F]">TailSpin</span>
              </h1>

              <p className="text-lg text-[#FEFEFE]/70 leading-relaxed max-w-xl">
                The ultimate score calculator and game manager for the TailSpin card game.
                Calculate scores based on card points and word length bonuses, manage game
                state for 2-6 players, and validate words against a local dictionary.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/setup"
                  className="flex items-center justify-center gap-2 bg-[#2E406E] text-[#FEFEFE] hover:bg-[#27365A] transition-all px-8 py-4 rounded-xl font-semibold text-lg shadow-[0_4px_14px_rgba(46,64,110,0.4)]"
                >
                  <Play className="w-5 h-5" />
                  Start Scoring
                </Link>
                <Link
                  to="/rules"
                  className="flex items-center justify-center gap-2 bg-transparent text-[#FE5B3F] hover:bg-[#FE5B3F]/10 transition-all border border-[#FE5B3F] px-8 py-4 rounded-xl font-semibold text-lg"
                >
                  <Info className="w-5 h-5" />
                  How to Play
                </Link>
              </div>

              {/* Feature Highlights */}
              <div className="grid grid-cols-3 gap-4 mt-8">
                <div className="p-4 rounded-lg bg-[#2E406E]/10 border border-[#2E406E]/20">
                  <div className="text-[#FE5B3F] text-2xl mb-2">🎴</div>
                  <h3 className="text-sm font-semibold text-[#FEFEFE]">110 Card Deck</h3>
                  <p className="text-xs text-[#FEFEFE]/60">Full deck with digraphs, wildcards, and game changers</p>
                </div>
                <div className="p-4 rounded-lg bg-[#2E406E]/10 border border-[#2E406E]/20">
                  <div className="text-[#FE5B3F] text-2xl mb-2">📊</div>
                  <h3 className="text-sm font-semibold text-[#FEFEFE]">Live Scoring</h3>
                  <p className="text-xs text-[#FEFEFE]/60">Base points + length bonus + modifiers in real time</p>
                </div>
                <div className="p-4 rounded-lg bg-[#2E406E]/10 border border-[#2E406E]/20">
                  <div className="text-[#FE5B3F] text-2xl mb-2">👥</div>
                  <h3 className="text-sm font-semibold text-[#FEFEFE]">2-6 Players</h3>
                  <p className="text-xs text-[#FEFEFE]/60">Pass-and-play multiplayer on a single device</p>
                </div>
              </div>
            </div>

            {/* Right Column - Visual */}
            <div className="relative h-[500px] sm:h-[600px] flex items-center justify-center">
              <div className="relative w-full max-w-md">
                {/* Card 1 - Back */}
                <div className="absolute -top-4 -left-4 w-48 h-64 bg-[#2E406E] border-2 border-[#FE5B3F] rounded-xl shadow-[0_8px_32px_rgba(255,91,63,0.3)] rotate-[-3deg]">
                  <div className="absolute inset-4 flex items-center justify-center">
                    <svg className="w-16 h-16 text-[#FE5B3F]/30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="2" width="20" height="20" rx="2" stroke="currentColor" />
                      <rect x="6" y="6" width="12" height="12" rx="1" stroke="currentColor" />
                    </svg>
                  </div>
                  <div className="absolute bottom-2 right-2 text-[10px] text-[#FEFEFE]/50">TAILSPIN</div>
                </div>

                {/* Card 2 - Face up */}
                <div className="absolute -bottom-4 -right-4 w-48 h-64 bg-[#FEFEFE] border-2 border-[#2E406E] rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.4)] rotate-[3deg] z-10">
                  <div className="absolute inset-4 flex flex-col items-center justify-center text-center">
                    <div className="w-full flex items-center gap-1 mb-4">
                      <span className="text-xl font-serif font-bold text-[#1E1E1E]">Q</span>
                      <span className="text-xs font-bold text-[#FE5B3F] bg-[#2E406E]/20 px-2 py-0.5 rounded">2</span>
                    </div>
                    <div className="text-4xl font-serif font-bold text-[#1E1E1E] mb-2">12</div>
                    <div className="text-[10px] font-medium text-[#2E406E] bg-[#FE5B3F]/20 px-2 py-0.5 rounded">pts</div>
                    <div className="absolute bottom-2 right-2 text-[10px] font-medium text-[#2E406E] bg-[#FE5B3F]/20 px-2 py-0.5 rounded">♠</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}