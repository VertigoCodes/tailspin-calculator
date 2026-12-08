/**
 * TailSpin Game Over Screen
 * Final results and sharing
 */

import { useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Crown, RefreshCw, Share2, Download, ChevronLeft } from "lucide-react";
import { Button } from "../shared/Button";
import { Modal } from "../shared/Modal";
import { useGameLifecycle } from "../../hooks/useGameState";
import { useScoreTracking } from "../../hooks/useGameState";
import { shareResult, downloadShareImage, calculateGameResult, type GameResult } from "../../utils/share";
import { useGameStore } from "../../stores/gameStore";

export function GameOver() {
  const { resetGame, startGame } = useGameLifecycle();
  const { sortedPlayers, winner, totalWords, highestWord, roundScores } = useScoreTracking();
  const { players, turnNumber, scores, drawPileCount: _drawPileCount, discardPileCount: _discardPileCount } = useGameStore();
  const [showShareModal, setShowShareModal] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  // Calculate game result for sharing
  const gameResult: GameResult = calculateGameResult(
    players,
    scores,
    roundScores,
    Date.now() - (turnNumber * 30000)
  );

  const handleShare = async () => {
    setIsSharing(true);
    try {
      await shareResult(gameResult);
    } finally {
      setIsSharing(false);
    }
  };

  const handleDownload = async () => {
    await downloadShareImage(gameResult);
  };

  const handleNewGame = () => {
    resetGame();
  };

  const handlePlayAgain = () => {
    resetGame();
    startGame(players.map(p => p.name));
  };

  return (
    <motion.div
      className="max-w-2xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Victory Banner */}
      <motion.div
        className="relative p-8 rounded-2xl bg-gradient-to-br from-gold-500/20 to-gold-600/10 border border-gold-500/30 text-center mb-8 overflow-hidden"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", damping: 20, stiffness: 150 }}
      >
        {/* Confetti/Decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                backgroundColor: ["#ffc01a", "#e74c3c", "#3498db", "#2ecc71", "#9b59b6"][Math.floor(Math.random() * 5)],
              }}
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 300, opacity: [1, 0] }}
              transition={{ 
                delay: Math.random() * 2, 
                duration: 2 + Math.random() * 2,
                repeat: Infinity,
                ease: "linear"
              }}
            />
          ))}
        </div>

        <Trophy className="w-16 h-16 mx-auto mb-4 text-gold-400" />
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-gold-400 mb-2">Game Over!</h1>
        <p className="text-wood-200 text-lg">
          {winner?.name} wins with {winner ? scores[winner.id] : 0} points!
        </p>
      </motion.div>

      {/* Final Rankings */}
      <div className="panel p-6 mb-6">
        <h2 className="font-serif text-xl font-bold text-gold-400 mb-4 flex items-center gap-2">
          <Crown className="w-6 h-6" />
          Final Rankings
        </h2>
        <div className="space-y-3" role="list">
          {sortedPlayers.map((player, index) => (
            <motion.div
              key={player.id}
              className={`flex items-center gap-4 p-4 rounded-xl ${index === 0 ? "bg-gold-500/10 border-2 border-gold-500/50" : "bg-wood-800/50 border border-wood-700/50"}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              role="listitem"
            >
              <div className="flex-shrink-0 w-12 text-center">
                {index === 0 ? (
                  <Crown className="w-8 h-8 text-gold-400 mx-auto" />
                ) : (
                  <span className="font-serif text-2xl font-bold text-wood-300 tabular-nums">{index + 1}</span>
                )}
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: player.color }} />
                  <span className="font-medium text-lg text-card-white">{player.name}</span>
                  {index === 0 && <span className="text-xs bg-gold-500 text-wood-950 px-2 py-0.5 rounded-full font-bold">WINNER</span>}
                </div>
              </div>
              
              <div className="text-right">
                <span className="font-serif text-3xl font-bold text-gold-400 tabular-nums">{scores[player.id] ?? 0}</span>
                <div className="text-xs text-wood-400">points</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Game Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <StatCard icon={<Trophy className="w-6 h-6" />} label="Total Words" value={totalWords} color="gold" />
        <StatCard icon={<RefreshCw className="w-6 h-6" />} label="Turns Played" value={turnNumber} color="blue" />
        <StatCard 
          icon={<Crown className="w-6 h-6" />} 
          label="Highest Word" 
          value={highestWord ? `${highestWord.word} (${highestWord.breakdown.total})` : "-"} 
          color="green" 
          multiline
        />
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <Button variant="accent" size="xl" fullWidth onClick={handlePlayAgain} leftIcon={<RefreshCw className="w-5 h-5" />}>
          Play Again (Same Players)
        </Button>
        <Button variant="primary" size="lg" fullWidth onClick={handleNewGame} leftIcon={<ChevronLeft className="w-5 h-5" />}>
          New Game (Different Players)
        </Button>
        
        <div className="flex gap-3">
          <Button variant="secondary" size="lg" onClick={() => setShowShareModal(true)} leftIcon={<Share2 className="w-5 h-5" />} isLoading={isSharing}>
            Share Result
          </Button>
          <Button variant="ghost" size="lg" onClick={handleDownload} leftIcon={<Download className="w-5 h-5" />}>
            Download Image
          </Button>
        </div>
      </div>

      {/* Share Modal */}
      <Modal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        title="Share Game Result"
        size="sm"
      >
        <p className="text-wood-200 mb-4">Share your victory with friends!</p>
        <div className="space-y-3">
          <Button variant="accent" fullWidth onClick={handleShare} isLoading={isSharing} leftIcon={<Share2 className="w-5 h-5" />}>
            Share
          </Button>
          <Button variant="secondary" fullWidth onClick={handleDownload} leftIcon={<Download className="w-5 h-5" />}>
            Download as Image
          </Button>
        </div>
      </Modal>
    </motion.div>
  );
}

function StatCard({ icon: _icon, label, value, color, multiline = false }: { 
  icon: React.ReactNode; 
  label: string; 
  value: string | number; 
  color: "gold" | "blue" | "green";
  multiline?: boolean;
}) {
  const colors = {
    gold: "bg-gold-500/10 border-gold-500/30 text-gold-400",
    blue: "bg-blue-500/10 border-blue-500/30 text-blue-400",
    green: "bg-green-500/10 border-green-500/30 text-green-400",
  };

  return (
    <div className={`panel p-4 text-center ${colors[color]} border`}>
      <div className="text-wood-300 text-xs uppercase tracking-wider mb-1">{label}</div>
      <div className={`font-serif text-2xl sm:text-3xl font-bold ${multiline ? "text-sm sm:text-base leading-snug" : ""}`}>
        {value}
      </div>
    </div>
  );
}
