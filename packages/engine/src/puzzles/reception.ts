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

/** Keep the normal difficulty for rewards and records. Only the numbers on screen change. */
export function receptionPuzzle(
	rng: Rng,
	step: number,
	kinds: readonly PuzzleKind[] = RECEPTION_KINDS
): Puzzle {
	const difficulty = clampDifficulty(step);
	const kind = receptionKind(rng.pick(kinds));
	const limit = Math.min(10, Math.max(5, difficulty + 2));
	const answer = rng.int(kind === 'sequence' ? 4 : 2, limit);
	let numbers: number[];
	switch (kind) {
		case 'add': {
			const first = rng.int(1, answer - 1);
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
