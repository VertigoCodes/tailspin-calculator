/**
 * TailSpin Dice Utilities
 * Fair d6 die rolling with animation support
 */

/**
 * Roll a standard 6-sided die (d6)
 * Returns a value between 1 and 6 inclusive
 */
export function rollD6(): number {
  return Math.floor(Math.random() * 6) + 1;
}

/**
 * Roll multiple d6 dice and return individual results
 */
export function rollD6Multiple(count: number): number[] {
  return Array.from({ length: count }, () => rollD6());
}

/**
 * Roll d6 with a seed (for testing/replay)
 * Not cryptographically secure, but deterministic
 */
export function rollD6Seeded(seed: number): { value: number; nextSeed: number } {
  // Simple LCG (Linear Congruential Generator)
  const nextSeed = (seed * 1664525 + 1013904223) % 4294967296;
  const value = (nextSeed % 6) + 1;
  return { value, nextSeed };
}

/**
 * Generate a random seed
 */
export function generateSeed(): number {
  return Math.floor(Math.random() * 4294967296);
}

/**
 * Die face representations for UI
 */
export const DIE_FACES = [
  '⚀', // 1
  '⚁', // 2
  '⚂', // 3
  '⚃', // 4
  '⚄', // 5
  '⚅', // 6
] as const;

export function getDieFace(value: number): string {
  if (value >= 1 && value <= 6) {
    return DIE_FACES[value - 1];
  }
  return '⚀';
}

/**
 * Animation keyframes for die roll
 */
export const DIE_ROLL_ANIMATION = {
  duration: 800, // ms
  frames: 20,
  easing: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
} as const;