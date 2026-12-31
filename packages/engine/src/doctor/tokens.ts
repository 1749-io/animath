import { getAnimal } from '../animals/catalog.js';
import type { AnimalInstance } from '../animals/types.js';
import { receptionPuzzle } from '../puzzles/reception.js';
import { Rng, hashInts } from '../rng.js';
import type { Puzzle } from '../puzzles/types.js';

/**
 * Tokens: what the doctor gives for animals helped home, and what the shop
 * takes ([[PRODUCT]] §4 "Tokens and the druid's shop").
 *
 * The game works out the real balance after the child solves a small addition.
 */

/**
 * What one animal of tier `tier` brings when it goes home: `tier · (tier + 1)`,
 * so 2, 6, 12, 20 and 30 for tiers 1 to 5. A bigger animal is harder to
 * catch and needs a bigger lead to meet, so it earns more, and catching the
 * smallest animals over and over is the slow way to the shop.
 */
export function tokensForTier(tier: number): number {
	if (!Number.isInteger(tier) || tier < 1 || tier > 5) {
		throw new Error(`tokensForTier: tier must be 1..5, got ${tier}`);
	}
	return tier * (tier + 1);
}

/** What these animals bring together when they go home. */
export function homeTokens(animals: readonly AnimalInstance[]): number {
	return animals.reduce((sum, a) => sum + tokensForTier(getAnimal(a.speciesId).tier), 0);
}

/**
 * A repeatable addition to five. Its answer only approves the transaction.
 * The reducer uses the original reward or price for the actual balance.
 */
export function tokenPuzzle(balance: number, change: number): Puzzle {
	if (!Number.isSafeInteger(balance) || balance < 0) {
		throw new Error(`tokenPuzzle: the balance must be a whole number, got ${balance}`);
	}
	if (!Number.isSafeInteger(change) || change === 0 || balance + change < 0) {
		throw new Error(`tokenPuzzle: cannot change ${balance} tokens by ${change}`);
	}
	return receptionPuzzle(new Rng(hashInts(balance, change)), 1, ['add']);
}
