/**
 * TailSpin Share Utilities
 * Web Share API + fallback for sharing game results
 */

import type { Player, RoundScore } from '../types/game';

export interface GameResult {
  winner: Player;
  players: Array<{ player: Player; score: number }>;
  highestWord: { word: string; score: number; player: string } | null;
  totalWords: number;
  gameDate: Date;
  duration: number; // milliseconds
}

/**
 * Generate shareable text summary
 */
export function generateShareText(result: GameResult): string {
  const lines = [
    '🎮 TailSpin Game Results',
    '',
    `🏆 Winner: ${result.winner.name} (${result.winner.score} pts)`,
    '',
    '📊 Final Scores:',
  ];

  for (const { player, score } of result.players) {
    lines.push(`  ${player.name}: ${score} pts`);
  }

  if (result.highestWord) {
    lines.push(
      '',
      `🏅 Highest Word: "${result.highestWord.word.toUpperCase()}" (${result.highestWord.score} pts) by ${result.highestWord.player}`
    );
  }

  lines.push(
    '',
    `📝 Total Words: ${result.totalWords}`,
    `⏱️ Duration: ${formatDuration(result.duration)}`,
    '',
    'Play at: tailspin-scorekeeper.app'
  );

  return lines.join('\n');
}

/**
 * Format duration in human readable form
 */
function formatDuration(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

/**
 * Generate shareable image canvas
 */
export async function generateShareImage(result: GameResult): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  
  // High DPI for crisp sharing
  const dpr = window.devicePixelRatio || 1;
  const width = 800;
  const height = 1000;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.scale(dpr, dpr);

  // Background gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#1a1a2e');
  gradient.addColorStop(0.5, '#16213e');
  gradient.addColorStop(1, '#0f3460');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Decorative pattern
  ctx.fillStyle = 'rgba(255,255,255,0.02)';
  for (let x = 0; x < width; x += 40) {
    for (let y = 0; y < height; y += 40) {
      ctx.beginPath();
      ctx.arc(x, y, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Title
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillStyle = '#ffc01a';
  ctx.textAlign = 'center';
  ctx.fillText('TailSpin', width / 2, 80);

  ctx.font = '24px Inter, sans-serif';
  ctx.fillStyle = '#f5f0e8';
  ctx.fillText('Game Results', width / 2, 120);

  // Winner
  ctx.font = 'bold 36px Georgia, serif';
  ctx.fillStyle = '#ffc01a';
  ctx.fillText(`🏆 ${result.winner.name}`, width / 2, 190);
  
  ctx.font = '28px Inter, sans-serif';
  ctx.fillStyle = '#f5f0e8';
  ctx.fillText(`${result.winner.score} points`, width / 2, 235);

  // Scores
  let yPos = 310;
  ctx.font = '20px Inter, sans-serif';
  ctx.fillStyle = '#f5f0e8';
  ctx.textAlign = 'left';
  const leftMargin = 100;

  ctx.fillText('Final Scores:', leftMargin, yPos);
  yPos += 40;

  for (const { player, score } of result.players) {
    const isWinner = player.id === result.winner.id;
    ctx.font = isWinner ? 'bold 22px Inter, sans-serif' : '20px Inter, sans-serif';
    ctx.fillStyle = isWinner ? '#ffc01a' : '#f5f0e8';
    ctx.fillText(`${player.name}: ${score} pts`, leftMargin, yPos);
    yPos += 35;
  }

  // Highest word
  if (result.highestWord) {
    yPos += 20;
    ctx.font = '20px Inter, sans-serif';
    ctx.fillStyle = '#f5f0e8';
    ctx.fillText('Highest Scoring Word:', leftMargin, yPos);
    yPos += 35;
    
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillStyle = '#ffc01a';
    ctx.fillText(`"${result.highestWord.word.toUpperCase()}"`, leftMargin, yPos);
    yPos += 40;
    
    ctx.font = '18px Inter, sans-serif';
    ctx.fillStyle = '#b8c0d0';
    ctx.fillText(`${result.highestWord.score} pts • by ${result.highestWord.player}`, leftMargin, yPos);
  }

  // Footer
  yPos = height - 100;
  ctx.font = '16px Inter, sans-serif';
  ctx.fillStyle = '#8890a0';
  ctx.textAlign = 'center';
  ctx.fillText(`📝 ${result.totalWords} words  •  ⏱️ ${formatDuration(result.duration)}`, width / 2, yPos);
  ctx.fillText('tailspin-scorekeeper.app', width / 2, yPos + 25);

  return canvas;
}

/**
 * Share using Web Share API with fallback
 */
export async function shareResult(result: GameResult): Promise<boolean> {
  const text = generateShareText(result);
  const canvas = await generateShareImage(result);
  
  // Convert canvas to blob
  const blob = await new Promise<Blob | null>(resolve => {
    canvas.toBlob(blob => resolve(blob), 'image/png', 1.0);
  });

  const files = blob ? [new File([blob], 'tailspin-results.png', { type: 'image/png' })] : [];

  // Try Web Share API
  if (navigator.share && navigator.canShare?.({ text, files })) {
    try {
      await navigator.share({ text, files, title: 'TailSpin Game Results' });
      return true;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return false; // User cancelled
      }
      console.warn('Web Share failed:', err);
    }
  }

  // Fallback: copy text to clipboard
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Last resort: show text in alert
    alert('Share text copied to clipboard!\n\n' + text);
    return true;
  }
}

/**
 * Download share image
 */
export async function downloadShareImage(result: GameResult): Promise<void> {
  const canvas = await generateShareImage(result);
  const link = document.createElement('a');
  link.download = `tailspin-results-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

/**
 * Calculate game result from game state
 */
export function calculateGameResult(
  players: Player[],
  scores: Record<string, number>,
  roundScores: RoundScore[],
  gameStartTime: number
): GameResult {
  // Sort players by score descending
  const sortedPlayers = [...players].sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0));
  
  const winner = sortedPlayers[0];
  const playerScores = sortedPlayers.map(p => ({
    player: p,
    score: scores[p.id] || 0,
  }));

  // Find highest scoring word
  let highestWord: GameResult['highestWord'] = null;
  for (const round of roundScores) {
    if (!highestWord || round.breakdown.total > highestWord.score) {
      highestWord = {
        word: round.word,
        score: round.breakdown.total,
        player: round.playerName,
      };
    }
  }

  return {
    winner,
    players: playerScores,
    highestWord,
    totalWords: roundScores.length,
    gameDate: new Date(),
    duration: Date.now() - gameStartTime,
  };
}