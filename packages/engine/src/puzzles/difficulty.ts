import { clampDifficulty } from './registry.js';

/**
 * Each column is a level the child can choose. A stronger animal or a later
 * attack can move down the column, never into another level's questions.
 * The first attack uses the animal's own tier, including when escaping.
 */
const ATTACK_STEPS = [
	// Easy, medium, hard
	[1, 6, 8],
	[2, 6, 8],
	[3, 6, 9],
	[4, 7, 9],
	[5, 7, 10]
] as const;

export function puzzleDifficulty(tier: number, attackIndex: number, level: number): number {
	const rank = Math.round(tier) + Math.floor(attackIndex / 2);
	const row = ATTACK_STEPS[Math.min(Math.max(rank, 1), ATTACK_STEPS.length) - 1]!;
	return row[Math.min(Math.max(Math.round(level), 1), row.length) - 1]!;
}

const TIER_BASE = [1, 2, 4, 5, 7] as const;

/** Healing puzzles at the doctor: scale with the animal's tier only. */
export function healingDifficulty(tier: number): number {
	const base = TIER_BASE[Math.min(Math.max(tier, 1), TIER_BASE.length) - 1] as number;
	return clampDifficulty(base + 1);
}
