import type { Rng } from '../rng.js';
import { BLOCKS, facePrompt } from './face.js';
import { clampDifficulty } from './registry.js';
import type { Puzzle, PuzzleKind } from './types.js';

/** The three question formats already understood by the game and the match protocol. */
export const RECEPTION_KINDS = ['blocks', 'add', 'sequence'] as const;
type ReceptionKind = (typeof RECEPTION_KINDS)[number];

export function receptionKind(kind: PuzzleKind): ReceptionKind {
	// A chest saved before this curriculum still has its original kind and seed.
	if (kind === 'blocks' || kind === 'sequence') return kind;
	return 'add';
}

/** All starters can count, add and count on, including those with just two attacks. */
export function attackKinds(index: number): readonly ReceptionKind[] {
	if (index === 0) return ['blocks', 'add'];
	if (index === 1) return ['add', 'sequence'];
	return index % 2 === 0 ? ['add'] : ['sequence'];
}

/**
 * Repeated totals give more practice towards one end of a range. Each step
 * still has at least two possible answers, even when counting on from four
 * visible numbers. The same step means the same thing in and out of battle.
 */
const TOTALS: readonly (readonly number[])[] = [
	// Easy
	[2, 3, 4, 5], // Preserve the original sums for trades.
	[2, 3, 4, 4, 5, 5],
	[3, 4, 5],
	[3, 4, 5, 5],
	[4, 5, 5],
	// Medium
	[6, 6, 7],
	[6, 7, 7],
	// Hard
	[8, 8, 8, 9, 9, 10],
	[8, 9, 10],
	[8, 9, 9, 10, 10, 10]
];

export function receptionPuzzle(
	rng: Rng,
	step: number,
	kinds: readonly PuzzleKind[] = RECEPTION_KINDS
): Puzzle {
	const difficulty = clampDifficulty(step);
	const kind = receptionKind(rng.pick(kinds));
	const totals = TOTALS[difficulty - 1]!;
	const answer = rng.pick(kind === 'sequence' ? totals.filter((n) => n >= 4) : totals);
	let numbers: number[];
	switch (kind) {
		case 'add': {
			// A big total alone can still be a single step, e.g. 9 + 1.
			const least = answer <= 5 ? 1 : answer <= 7 ? 2 : 3;
			const first = rng.int(least, answer - least);
			numbers = [first, answer - first];
			break;
		}
		case 'sequence':
			numbers = [answer - 4, answer - 3, answer - 2, answer - 1];
			break;
		case 'blocks':
			// The drawing fits nine across. Show ten as two rows of five, never a hidden layer.
			numbers = answer === 10 ? [BLOCKS.count, 5, 2, 1] : [BLOCKS.count, answer, 1, 1];
			break;
	}
	return { kind, difficulty, prompt: facePrompt({ kind, numbers }), answer };
}
