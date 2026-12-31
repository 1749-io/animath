import { describe, it, expect } from 'vitest';
import { ANIMALS } from '../src/animals/catalog.js';
import { ATTACK_LEVELS } from '../src/animals/types.js';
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

function verify(p: Puzzle) {
	const n = solve(p);
	if (n < 1 || n > (p.difficulty <= 3 ? 5 : 10) || !checkAnswer(p, n) || checkAnswer(p, n + 1))
		throw new Error(p.prompt);
	const face = puzzleFace(p);
	if (!face || !readPuzzleFace(face)) throw new Error(p.prompt);
	if (p.kind === 'add' && puzzleHint(face)?.form !== 'dots')
		throw new Error('No dot hint for ' + p.prompt);
}

describe('Reception maths', () => {
	it('covers the three topics for every animal without changing the offered attacks', () => {
		const rng = new Rng(72938);
		for (const species of ANIMALS) {
			const seen = new Set<string>();
			for (const [i, attack] of species.attacks.entries()) {
				for (const level of ATTACK_LEVELS) {
					const asked = new Set<string>();
					for (let draw = 0; draw < 32; draw++) {
						const p = attackPuzzle(rng, species, i + 1, level);
						verify(p);
						seen.add(p.kind);
						asked.add(p.kind);
					}
					expect([...asked].sort()).toEqual(puzzleTopics(attack.kinds, 1).sort());
				}
			}
			expect([...seen].sort(), species.id).toEqual(['add', 'blocks', 'sequence']);
			for (const missed of [false, true]) verify(escapePuzzle(rng, species, ANIMALS[0]!, missed));
		}
	});
	it('asks a range of small additions, visible groups and next numbers at every level', () => {
		const rng = new Rng(2412);
		for (let d = 1; d <= 10; d++) {
			const seen = new Set<string>();
			for (let i = 0; i < 500; i++) {
				const p = receptionPuzzle(rng, d);
				verify(p);
				seen.add(p.kind + solve(p));
			}
			for (const kind of ['add', 'blocks', 'sequence']) {
				expect(seen.has(kind + '5')).toBe(true);
				expect(seen.has(kind + '10')).toBe(d >= 8);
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
