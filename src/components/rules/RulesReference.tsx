/**
 * TailSpin Rules Reference Component
 * Comprehensive rules documentation
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronRight, Search } from 'lucide-react';
import { Button } from '../shared/Button';

interface RuleSection {
  id: string;
  title: string;
  icon: React.ReactNode;
  content: React.ReactNode;
}

const RULE_SECTIONS: RuleSection[] = [
  {
    id: 'quick-start',
    title: 'Quick Start',
    icon: <span className="w-5 h-5">🚀</span>,
    content: (
      <div className="space-y-4">
        <p className="text-wood-200">
          TailSpin is a word-building card game for 2-6+ players. Form words from letter cards to score points!
        </p>
        <div className="bg-wood-800/50 rounded-xl p-4 border border-wood-700">
          <h4 className="font-medium text-gold-400 mb-3">Game Flow</h4>
          <ol className="space-y-2 text-wood-200 list-decimal list-inside">
            <li>Each player starts with <strong>11 cards</strong></li>
            <li>On your turn, choose <strong>one</strong> of four actions</li>
            <li>Form valid English words to score points</li>
            <li>Game ends when the deck is exhausted</li>
            <li>Highest total score wins!</li>
          </ol>
        </div>
      </div>
    ),
  },
  {
    id: 'turn-options',
    title: 'Turn Options',
    icon: <span className="w-5 h-5">🎯</span>,
    content: (
      <div className="space-y-4">
        <p className="text-wood-200">On your turn, choose <strong>exactly one</strong> of these four options:</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <ActionCard 
            number="1" 
            title="Make a Word" 
            description="Form a valid word from cards in your hand. Score points based on card values and word length."
            icon="📝"
          />
          <ActionCard 
            number="2" 
            title="Roll & Draw" 
            description="Roll a die (d6), draw that many cards from the deck, then make a word."
            icon="🎲"
          />
          <ActionCard 
            number="3" 
            title="Roll & Exchange" 
            description="Roll a die (d6), exchange that many cards with the deck. <strong>Cannot make a word this turn.</strong>"
            icon="🔄"
          />
          <ActionCard 
            number="4" 
            title="Skip Turn" 
            description="Pass without taking any action. Sometimes the best move is to wait!"
            icon="⏭️"
          />
        </div>
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
          <h4 className="font-medium text-red-300 mb-2">⚠️ Game Changer Restriction</h4>
          <p className="text-wood-200">
            If you play a Game Changer card at the start of your turn, you <strong>cannot</strong> choose 
            <em>Roll & Draw</em> or <em>Roll & Exchange</em>. You can still <em>Make a Word</em> or <em>Skip</em>.
          </p>
        </div>
      </div>
    ),
  },
  {
    id: 'scoring',
    title: 'Scoring Guide',
    icon: <span className="w-5 h-5">💰</span>,
    content: (
      <div className="space-y-6">
        <div className="bg-wood-800/50 rounded-xl p-4 border border-wood-700">
          <h4 className="font-medium text-gold-400 mb-3">Base Score</h4>
          <p className="text-wood-200 mb-2">
            Sum the point values of all cards used in your word. Wildcards are always worth <strong>1 point</strong>.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-wood-400 border-b border-wood-700">
                  <th className="text-left py-2">Card</th>
                  <th className="text-left py-2">Points</th>
                  <th className="text-left py-2">Letters</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wood-700/50">
                <tr className="text-wood-200"><td>A, E, I, O, U</td><td>2</td><td>1</td></tr>
                <tr className="text-wood-200"><td>L, T</td><td>3</td><td>1</td></tr>
                <tr className="text-wood-200"><td>N</td><td>4</td><td>1</td></tr>
                <tr className="text-wood-200"><td>R, S</td><td>4-5</td><td>1</td></tr>
                <tr className="text-wood-200"><td>C, D, G, H, M</td><td>5-7</td><td>1</td></tr>
                <tr className="text-wood-200"><td>B, F, K</td><td>7</td><td>1</td></tr>
                <tr className="text-wood-200"><td>P</td><td>6</td><td>1</td></tr>
                <tr className="text-wood-200"><td>V, W</td><td>10</td><td>1</td></tr>
                <tr className="text-wood-200"><td>J, X, Z</td><td>12</td><td>1</td></tr>
                <tr className="text-wood-200"><td>Digraphs (CH, SH, TH, etc.)</td><td>8-10</td><td><strong>2</strong></td></tr>
                <tr className="text-wood-200"><td>All Wildcards</td><td>1</td><td>1</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
          <h4 className="font-medium text-green-300 mb-3">Word Length Bonus</h4>
          <p className="text-wood-200 mb-2">Bonus based on total letter count (digraphs count as 2):</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            {[
              { len: '1-4', bonus: '+0' },
              { len: '5', bonus: '+5' },
              { len: '6', bonus: '+8' },
              { len: '7', bonus: '+10' },
              { len: '8+', bonus: '+12' },
            ].map(({ len, bonus }) => (
              <div key={len} className="bg-wood-800/50 p-3 rounded-lg">
                <div className="font-mono text-lg font-bold text-green-400">{bonus}</div>
                <div className="text-xs text-wood-400">{len} letters</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gold-500/10 border border-gold-500/30 rounded-xl p-4">
          <h4 className="font-medium text-gold-300 mb-3">Score Changers</h4>
          <div className="space-y-3">
            <ScoreChangerRow name="DOUBLE IT!" effect="×2 total (base + bonus)" color="amber" />
            <ScoreChangerRow name="TRIPLE IT!" effect="×3 total (base + bonus)" color="yellow" />
            <ScoreChangerRow name="SPLIT IT!" effect="Divide total among all players (stacks!)" color="orange" />
          </div>
          <p className="text-xs text-wood-400 mt-2">
            <strong>Stacking:</strong> Multiple SPLIT IT! cards multiply the divisor. 
            4 players + 2 SPLIT IT! = total ÷ 8 each (rounded).
          </p>
        </div>
      </div>
    ),
  },
  {
    id: 'cards',
    title: 'Card Reference',
    icon: <span className="w-5 h-5">🃏</span>,
    content: (
      <div className="space-y-6">
        <CardCategory title="Letter Cards (92 total)" color="wood" cards={[
          { name: 'A', count: 7, pts: 2, note: 'Vowel' },
          { name: 'B', count: 2, pts: 7 },
          { name: 'C', count: 2, pts: 5 },
          { name: 'CH', count: 1, pts: 10, note: 'Digraph (2 letters)' },
          { name: 'D', count: 3, pts: 5 },
          { name: 'E', count: 9, pts: 2, note: 'Vowel' },
          { name: 'EE', count: 1, pts: 5, note: 'Digraph (2 letters)' },
          { name: 'ER', count: 1, pts: 8, note: 'Digraph (2 letters)' },
          { name: 'F', count: 1, pts: 7 },
          { name: 'G', count: 3, pts: 7 },
          { name: 'H', count: 2, pts: 7 },
          { name: 'I', count: 7, pts: 2, note: 'Vowel' },
          { name: 'IN', count: 1, pts: 8, note: 'Digraph (2 letters)' },
          { name: 'J', count: 1, pts: 12 },
          { name: 'K', count: 1, pts: 7 },
          { name: 'L', count: 3, pts: 3 },
          { name: 'M', count: 2, pts: 7 },
          { name: 'N', count: 3, pts: 4 },
          { name: 'O', count: 7, pts: 2, note: 'Vowel' },
          { name: 'OO', count: 1, pts: 5, note: 'Digraph (2 letters)' },
          { name: 'P', count: 2, pts: 6 },
          { name: 'QU', count: 1, pts: 10, note: 'Digraph (2 letters)' },
          { name: 'R', count: 4, pts: 5 },
          { name: 'S', count: 4, pts: 4 },
          { name: 'SH', count: 1, pts: 10, note: 'Digraph (2 letters)' },
          { name: 'ST', count: 1, pts: 8, note: 'Digraph (2 letters)' },
          { name: 'T', count: 4, pts: 3 },
          { name: 'TH', count: 1, pts: 8, note: 'Digraph (2 letters)' },
          { name: 'U', count: 3, pts: 4, note: 'Vowel' },
          { name: 'V', count: 1, pts: 10 },
          { name: 'W', count: 1, pts: 10 },
          { name: 'X', count: 1, pts: 12 },
          { name: 'Y', count: 2, pts: 5 },
          { name: 'Z', count: 1, pts: 12 },
        ]} />
        
        <CardCategory title="Wildcards (10 total)" color="gold" cards={[
          { name: 'USE A VOWEL', count: 3, pts: 1, note: 'A, E, I, O, U' },
          { name: 'USE A CONSONANT', count: 3, pts: 1, note: 'Any consonant' },
          { name: 'USE A LETTER', count: 4, pts: 1, note: 'Any letter' },
        ]} />
        
        <CardCategory title="Score Changers (7 total)" color="amber" cards={[
          { name: 'DOUBLE IT!', count: 2, pts: 0, note: '×2 (base + bonus)' },
          { name: 'TRIPLE IT!', count: 2, pts: 0, note: '×3 (base + bonus)' },
          { name: 'SPLIT IT!', count: 3, pts: 0, note: '÷ players (stacks)' },
        ]} />
        
        <CardCategory title="Game Changers (8 total)" color="emerald" cards={[
          { name: 'SWITCH IT!', count: 2, pts: 0, note: 'Swap cards with player' },
          { name: 'DITCH IT!', count: 2, pts: 0, note: 'Give away cards' },
          { name: 'NO WAY!', count: 4, pts: 0, note: 'Cancel Game Changer' },
        ]} />
      </div>
    ),
  },
  {
    id: 'word-rules',
    title: 'Word Rules',
    icon: <span className="w-5 h-5">📖</span>,
    content: (
      <div className="space-y-6">
        <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
          <h4 className="font-medium text-green-300 mb-3">✅ Allowed Words</h4>
          <ul className="text-wood-200 space-y-1 list-disc list-inside">
            <li>Standard English dictionary words</li>
            <li>Verb forms (run, runs, running, ran)</li>
            <li>Plurals (cat → cats, box → boxes)</li>
            <li>Comparatives/superlatives (big, bigger, biggest)</li>
            <li>Common contractions (don't → dont, no apostrophe needed)</li>
          </ul>
        </div>

        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
          <h4 className="font-medium text-red-300 mb-3">❌ Disallowed Words</h4>
          <ul className="text-wood-200 space-y-1 list-disc list-inside">
            <li><strong>Proper nouns</strong> — Names, places, brands (John, Paris, Google)</li>
            <li><strong>Abbreviations/acronyms</strong> — NASA, TV, FBI, etc.</li>
            <li><strong>Slang/colloquialisms</strong> — Informal, non-standard words</li>
            <li><strong>Foreign words</strong> — Not naturalized in English</li>
            <li><strong>Hyphenated compounds</strong> — mother-in-law, well-being</li>
            <li><strong>Archaic/obsolete</strong> — Rarely/never used in modern English</li>
            <li><strong>Offensive/profane</strong> — Swear words, slurs</li>
          </ul>
        </div>

        <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
          <h4 className="font-medium text-blue-300 mb-3">🔍 Validation</h4>
          <ul className="text-wood-200 space-y-1 list-disc list-inside">
            <li>Local dictionary checked first (instant)</li>
            <li>Merriam-Webster API fallback for edge cases</li>
            <li>Results cached for 30 days</li>
            <li>Use "Challenge Word" button to re-verify</li>
          </ul>
        </div>
      </div>
    ),
  },
];

function ActionCard({ number, title, description, icon }: { number: string; title: string; description: string; icon: string }) {
  return (
    <div className="bg-wood-800/50 border border-wood-700 rounded-xl p-4">
      <div className="flex items-start gap-3">
        <span className="text-3xl">{icon}</span>
        <div>
          <h4 className="font-medium text-gold-400">{number}. {title}</h4>
          <p className="text-wood-200 text-sm mt-1">{description}</p>
        </div>
      </div>
    </div>
  );
}

function ScoreChangerRow({ name, effect, color }: { name: string; effect: string; color: string }) {
  return (
    <div className="flex items-center justify-between p-3 bg-wood-800/50 rounded-lg">
      <span className="font-medium text-card-white">{name}</span>
      <span className={`text-${color}-300 font-mono`}>{effect}</span>
    </div>
  );
}

function CardCategory({ title, color, cards }: { title: string; color: string; cards: Array<{ name: string; count: number; pts: number; note?: string }> }) {
  const colorStyles = {
    wood: 'bg-wood-500/20 border-wood-500/30 text-wood-300',
    gold: 'bg-gold-500/20 border-gold-500/30 text-gold-300',
    amber: 'bg-amber-500/20 border-amber-500/30 text-amber-300',
    emerald: 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300',
  };

  return (
    <div className={`${colorStyles[color as keyof typeof colorStyles] || colorStyles.wood} rounded-xl p-4`}>
      <h4 className="font-medium mb-3">{title}</h4>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-current/30">
              <th className="text-left py-1">Card</th>
              <th className="text-center py-1 w-16">Count</th>
              <th className="text-center py-1 w-16">Pts</th>
              <th className="text-left py-1">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-current/20">
            {cards.map((card, i) => (
              <tr key={i} className={i % 2 === 0 ? 'bg-white/5' : ''}>
                <td className="py-1 font-mono font-medium">{card.name}</td>
                <td className="py-1 text-center tabular-nums">{card.count}</td>
                <td className="py-1 text-center tabular-nums">{card.pts}</td>
                <td className="py-1 text-wood-400 text-xs">{card.note || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function RulesReference() {
  const [openSection, setOpenSection] = useState<string>('quick-start');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSections = RULE_SECTIONS.filter(section => 
    section.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    section.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-h-[80vh] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-serif text-2xl font-bold text-gold-400">Rules Reference</h2>
        <Button variant="ghost" size="sm" onClick={() => setOpenSection('quick-start')}>
          Reset
        </Button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-wood-400" />
        <input
          type="text"
          placeholder="Search rules..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-wood-800/50 border border-wood-700 rounded-lg text-card-white placeholder:text-wood-400 focus:outline-none focus:ring-2 focus:ring-gold-500/50"
        />
      </div>

      {/* Sections */}
      <div className="flex-1 overflow-y-auto space-y-3">
        {filteredSections.map(section => (
          <motion.div
            key={section.id}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-wood-800/30 border border-wood-700/50 rounded-xl overflow-hidden"
          >
            <button
              onClick={() => setOpenSection(openSection === section.id ? '' : section.id)}
              className="w-full px-4 py-4 flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{section.icon}</span>
                <h3 className="font-medium text-lg text-gold-400">{section.title}</h3>
              </div>
              {openSection === section.id ? (
                <ChevronDown className="w-5 h-5 text-wood-400" />
              ) : (
                <ChevronRight className="w-5 h-5 text-wood-400" />
              )}
            </button>
            {openSection === section.id && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="px-4 pb-6"
              >
                {section.content}
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}