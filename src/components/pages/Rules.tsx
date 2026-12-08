/**
 * TailSpin Rules Page
 * Standalone rules reference using SPEC.md content
 */

import { Link } from 'react-router-dom';
import { BookOpen, ArrowLeft } from 'lucide-react';

export function Rules() {
  return (
    <div className="min-h-screen bg-[#1E1E1E] text-[#FEFEFE] flex flex-col">
      {/* Top Navigation Bar */}
      <nav className="border-b border-[#2E406E]/30 bg-[#1E1E1E]/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link
              to="/"
              className="flex items-center gap-2 text-[#FEFEFE]/80 hover:text-[#FE5B3F] transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Home</span>
            </Link>

            <div className="flex items-center gap-4">
              <Link
                to="/setup"
                className="bg-[#2E406E] text-[#FEFEFE] hover:bg-[#27365A] transition-colors text-sm font-medium px-5 py-2 rounded-lg font-semibold"
              >
                Start Scoring
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Rules Content */}
      <section className="flex-1 px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <BookOpen className="w-6 h-6 text-[#FE5B3F]" />
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#FEFEFE]">How to Play TailSpin</h1>
          </div>

          {/* Deck Composition */}
          <div className="mb-10">
            <h2 className="text-xl font-serif font-bold text-[#FEFEFE] mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#2E406E] flex items-center justify-center text-[10px] font-bold">1</span>
              Deck Composition (110 Cards)
            </h2>
            <div className="bg-[#2E406E]/20 border border-[#2E406E]/30 rounded-xl p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-[#2E406E]/10 rounded-lg p-3">
                  <h3 className="text-sm font-semibold text-[#FE5B3F] mb-1">Letter & Digraph Cards</h3>
                  <p className="text-xs text-[#FEFEFE]/70">92 cards</p>
                  <p className="text-xs text-[#FEFEFE]/50 mt-1">A, B, C, CH, D, E, EE, ER, F, G, H, I, IN, J, K, L, M, N, O, OO, P, QU, R, S, SH, ST, T, TH, U, V, W, X, Y, Z</p>
                </div>
                <div className="bg-[#2E406E]/10 rounded-lg p-3">
                  <h3 className="text-sm font-semibold text-[#FE5B3F] mb-1">Wildcard Cards</h3>
                  <p className="text-xs text-[#FEFEFE]/70">10 cards</p>
                  <p className="text-xs text-[#FEFEFE]/50 mt-1">Use a Vowel (3), Use a Consonant (3), Use a Letter (4)</p>
                </div>
                <div className="bg-[#2E406E]/10 rounded-lg p-3">
                  <h3 className="text-sm font-semibold text-[#FE5B3F] mb-1">Score Changers</h3>
                  <p className="text-xs text-[#FEFEFE]/70">7 cards</p>
                  <p className="text-xs text-[#FEFEFE]/50 mt-1">DOUBLE IT! (2), TRIPLE IT! (2), SPLIT IT! (3)</p>
                </div>
                <div className="bg-[#2E406E]/10 rounded-lg p-3">
                  <h3 className="text-sm font-semibold text-[#FE5B3F] mb-1">Game Changers</h3>
                  <p className="text-xs text-[#FEFEFE]/70">8 cards</p>
                  <p className="text-xs text-[#FEFEFE]/50 mt-1">SWITCH IT! (2), DITCH IT! (2), NO WAY! (4)</p>
                </div>
              </div>
            </div>
          </div>

          {/* Game Setup */}
          <div className="mb-10">
            <h2 className="text-xl font-serif font-bold text-[#FEFEFE] mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#2E406E] flex items-center justify-center text-[10px] font-bold">2</span>
              Game Setup
            </h2>
            <div className="bg-[#2E406E]/20 border border-[#2E406E]/30 rounded-xl p-4">
              <ul className="space-y-3 text-[#FEFEFE]/80 text-sm">
                <li className="flex gap-3">
                  <span className="text-[#FE5B3F] font-bold">•</span>
                  <span>Players: 2-6+</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-[#FE5B3F] font-bold">•</span>
                  <span>Starting Hand: 11 cards per player</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-[#FE5B3F] font-bold">•</span>
                  <span>Deck: Remaining cards form draw pile; discard pile starts empty</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-[#FE5B3F] font-bold">•</span>
                  <span>Game End: Deck exhaustion (when draw pile empty and no valid plays)</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Turn Structure */}
          <div className="mb-10">
            <h2 className="text-xl font-serif font-bold text-[#FEFEFE] mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#2E406E] flex items-center justify-center text-[10px] font-bold">3</span>
              Turn Structure
            </h2>
            <p className="text-[#FEFEFE]/80 text-sm mb-4">
              On their turn, a player chooses one of four options:
            </p>
            <div className="space-y-4">
              {[
                { num: '1', title: 'Make a Word', desc: 'Form a valid word from cards in hand' },
                { num: '2', title: 'Roll & Draw', desc: 'Roll die, draw that many cards, then make a word' },
                { num: '3', title: 'Roll & Exchange', desc: 'Roll die, exchange that many cards with deck, cannot make a word this turn' },
                { num: '4', title: 'Skip Turn', desc: 'Pass without action' },
              ].map((item, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-[#2E406E] flex items-center justify-center text-xs font-bold text-[#FEFEFE] shrink-0">
                    {item.num}
                  </div>
                  <div>
                    <h4 className="font-semibold text-[#FEFEFE]">{item.title}</h4>
                    <p className="text-xs text-[#FEFEFE]/60 mt-1">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Scoring System */}
          <div className="mb-10">
            <h2 className="text-xl font-serif font-bold text-[#FEFEFE] mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#2E406E] flex items-center justify-center text-[10px] font-bold">4</span>
              Scoring System
            </h2>
            <div className="bg-[#2E406E]/20 border border-[#2E406E]/30 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-[#FE5B3F] mb-3">Base Score</h3>
              <p className="text-sm text-[#FEFEFE]/80 mb-3">
                Sum of point values of all cards used in the word (including wildcards at 1 point each).
              </p>
              <h3 className="text-sm font-semibold text-[#FE5B3F] mb-3">Length Bonus</h3>
              <ul className="space-y-2 text-sm text-[#FEFEFE]/80 mb-4">
                <li className="flex gap-4"><span className="text-[#FE5B3F]">•</span><span>5 letters: +5 pts</span></li>
                <li className="flex gap-4"><span className="text-[#FE5B3F]">•</span><span>6 letters: +8 pts</span></li>
                <li className="flex gap-4"><span className="text-[#FE5B3F]">•</span><span>7 letters: +10 pts</span></li>
                <li className="flex gap-4"><span className="text-[#FE5B3F]">•</span><span>8+ letters: +12 pts</span></li>
              </ul>
              <h3 className="text-sm font-semibold text-[#FE5B3F] mb-3">Modifiers</h3>
              <ul className="space-y-2 text-sm text-[#FEFEFE]/80">
                <li className="flex gap-4"><span className="text-[#FE5B3F]">•</span><span>DOUBLE IT!: ×2 total word score</span></li>
                <li className="flex gap-4"><span className="text-[#FE5B3F]">•</span><span>TRIPLE IT!: ×3 total word score</span></li>
                <li className="flex gap-4"><span className="text-[#FE5B3F]">•</span><span>SPLIT IT!: Split total score among all players (stacks multiplicatively)</span></li>
              </ul>
            </div>
          </div>

          {/* Game Changers */}
          <div className="mb-10">
            <h2 className="text-xl font-serif font-bold text-[#FEFEFE] mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#2E406E] flex items-center justify-center text-[10px] font-bold">5</span>
              Game Changer Cards
            </h2>
            <div className="bg-[#2E406E]/20 border border-[#2E406E]/30 rounded-xl p-4">
              <ul className="space-y-3 text-sm text-[#FEFEFE]/80">
                <li className="flex gap-3">
                  <span className="text-[#FE5B3F] font-bold">•</span>
                  <span><span className="font-semibold">SWITCH IT!</span> Roll die, exchange that many cards with any player</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-[#FE5B3F] font-bold">•</span>
                  <span><span className="font-semibold">DITCH IT!</span> Roll die, give away that many cards to any player</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-[#FE5B3F] font-bold">•</span>
                  <span><span className="font-semibold">NO WAY!</span> Cancels the effect of a Game Changer played immediately before</span>
                </li>
              </ul>
              <p className="mt-4 text-sm text-[#FEFEFE]/60 italic">
                Game Changers are played at start of turn. NO WAY! can be played by any player immediately after a Game Changer to cancel it.
              </p>
            </div>
          </div>

          {/* Back Button */}
          <div className="mt-12">
            <Link
              to="/setup"
              className="inline-flex items-center gap-2 bg-[#2E406E] text-[#FEFEFE] hover:bg-[#27365A] transition-all px-8 py-3 rounded-xl font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              Start a New Game
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}