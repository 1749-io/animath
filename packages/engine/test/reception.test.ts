import { describe, it, expect } from 'vitest';
import { ANIMALS } from '../src/animals/catalog.js';
import { ATTACK_LEVELS, type AttackLevel } from '../src/animals/types.js';
import { attackPuzzle, escapePuzzle } from '../src/battle/attack.js';
import { chestPuzzle, drawChestPuzzle } from '../src/chests/puzzle.js';
import { farePuzzle, LANDS } from '../src/lands/lands.js';
import { puzzleFace, readPuzzleFace } from '../src/puzzles/face.js';
import { puzzleHint } from '../src/puzzles/hint.js';
import { checkAnswer, puzzleTopics } from '../src/puzzles/registry.js';
import { receptionPuzzle } from '../src/puzzles/reception.js';
import { ALL_PUZZLE_KINDS, type Puzzle } from '../src/puzzles/types.js';
import { Rng } from '../src/rng.js';

// Solve what a child sees, without using the generator's arithmetic or the hidden answer.
function solve(p: Puzzle) {
	if (p.kind === 'add') {
		const parts = /^([1-9]) \+ ([1-9]) = \?$/.exec(p.prompt);
		if (!parts) throw new Error(p.prompt);
		return Number(parts[1]) + Number(parts[2]);
	}
	if (p.kind === 'sequence') {
		const parts = /^(\d), (\d), (\d), (\d), \?$/.exec(p.prompt);
		if (!parts) throw new Error(p.prompt);
		const [a, b, c, d] = parts.slice(1).map(Number);
		if (b !== a! + 1 || c !== b + 1 || d !== c + 1) throw new Error(p.prompt);
		return d + 1;
	}
	if (p.kind === 'blocks') {
		const parts = /^blocks\(0, (\d), ([12]), 1\)$/.exec(p.prompt);
		if (!parts) throw new Error(p.prompt);
		return Number(parts[1]) * Number(parts[2]);
	}
	throw new Error('Unexpected classroom topic ' + p.kind);
}

const ranges = { 1: [2, 5], 2: [6, 7], 3: [8, 10] } as const;

function verify(p: Puzzle, level: AttackLevel = p.difficulty <= 5 ? 1 : p.difficulty <= 7 ? 2 : 3) {
	const n = solve(p);
	const [min, max] = ranges[level];
	if (n < min || n > max || !checkAnswer(p, n) || checkAnswer(p, n + 1))
		throw new Error(`Level ${level}: ${p.prompt} gives ${n}`);
	const face = puzzleFace(p);
	if (!face || !readPuzzleFace(face)) throw new Error(p.prompt);
	if (p.kind === 'add') {
		if (puzzleHint(face)?.form !== 'dots') throw new Error('No dot hint for ' + p.prompt);
		if (Math.min(...face.numbers) < level) throw new Error(`Level ${level}: ${p.prompt}`);
	}
	return n;
}

describe('Reception maths', () => {
	it('keeps every animal and attack in the chosen level, with all three topics available', () => {
		const rng = new Rng(72938);
		for (const species of ANIMALS) {
			const seen = new Set<string>();
			for (const [i, attack] of species.attacks.entries()) {
				for (const level of ATTACK_LEVELS) {
					const asked = new Set<string>();
					for (let draw = 0; draw < 32; draw++) {
						const p = attackPuzzle(rng, species, i + 1, level);
						verify(p, level);
						seen.add(p.kind);
						asked.add(p.kind);
					}
					expect([...asked].sort()).toEqual(puzzleTopics(attack.kinds, 1).sort());
				}
			}
			expect([...seen].sort(), species.id).toEqual(['add', 'blocks', 'sequence']);
			for (const missed of [false, true])
				verify(escapePuzzle(rng, species, ANIMALS[0]!, missed), 1);
		}
	});
	it('varies the answer at every step and never moves backwards for the same draw', () => {
		for (const kind of ['add', 'blocks', 'sequence'] as const) {
			let previous: number[] = [];
			for (let d = 1; d <= 10; d++) {
				const rng = new Rng(2412);
				const answers = Array.from({ length: 128 }, () => verify(receptionPuzzle(rng, d, [kind])));
				expect(new Set(answers).size, `${kind} step ${d}`).toBeGreaterThan(1);
				expect(
					previous.every((n, i) => answers[i]! >= n),
					`${kind} step ${d}`
				).toBe(true);
				previous = answers;
			}
		}
	});
	it('keeps fares, chests and old chest seeds in range on both lands', () => {
		for (const land of LANDS) {
			for (let seed = 1; seed <= 100; seed++) {
				verify(farePuzzle(new Rng(seed), land.id));
				const mark = drawChestPuzzle(seed, {}, land.id);
				expect(chestPuzzle(mark).kind).toBe(mark.kind);
				verify(chestPuzzle(mark));
				for (const kind of ALL_PUZZLE_KINDS) {
					const old = { kind, difficulty: 10, seed };
					verify(chestPuzzle(old));
					expect(chestPuzzle(old)).toEqual(chestPuzzle(old));
				}
			}
		}
	});
});
