import test from 'node:test';
import assert from 'node:assert/strict';
import { animals, modes, play, start } from './game.ts';

function solve(p) {
	if (p.kind === 'Count') {
		assert.equal(p.groups.length, 1);
		return p.groups[0];
	}
	assert.equal(p.groups.length, 2);
	if (p.kind === 'Next') {
		assert.equal(p.groups[1], 1);
		return p.groups[0] + 1;
	}
	assert.equal(p.kind, 'Add');
	return p.groups[0] + p.groups[1];
}

for (const limit of [5, 10]) {
	for (const mode of modes) {
		test(mode + ' within ' + limit + ' over 256 seeds and every animal', () => {
			const kinds = new Set();
			const values = new Set();
			for (let seed = 0; seed < 256; seed++) {
				const s = start(seed * 8221, { limit, mode });
				for (let id = 0; id < animals.length; id++) {
					assert.equal(play(s, { type: 'visit', animal: id }), 'ask');
					let previous;
					for (let i = 0; i < 3; i++) {
						const q = s.question;
						assert.equal(q.kind, mode === 'Mix' ? ['Count', 'Next', 'Add'][i] : mode);
						kinds.add(q.kind);
						const answer = solve(q);
						values.add(answer);
						assert.notEqual(answer, previous);
						previous = answer;
						assert.ok(
							[...q.groups, answer, ...q.options].every(
								(n) => Number.isInteger(n) && n > 0 && n <= limit
							)
						);
						assert.equal(q.options.length, 3);
						assert.equal(new Set(q.options).size, 3);
						assert.ok(q.options.includes(answer));
						const wrong = q.options.find((n) => n !== answer);
						assert.equal(play(s, { type: 'answer', value: wrong }), 'try');
						assert.equal(s.question, q);
						assert.equal(s.save.progress[id], i);
						const action = { type: 'answer', value: answer };
						assert.equal(play(s, action), i === 2 ? 'won' : 'right');
						assert.equal(play(s, action), 'ignore');
						assert.equal(s.save.progress[id], i + 1);
						if (i < 2) assert.equal(play(s, { type: 'continue' }), 'ask');
					}
					assert.equal(s.save.companion, id);
					play(s, { type: 'leave' });
				}
			}
			assert.equal(kinds.size, mode === 'Mix' ? 3 : 1);
			assert.equal(values.size, mode === 'Count' || mode === 'Mix' ? limit : limit - 1);
		});
	}
}
test('reload recovers earned hearts and friends, replay never costs a heart', () => {
	const s = start(71);
	assert.equal(s.save.limit, 5);
	assert.equal(s.save.mode, 'Mix');
	assert.equal(play(s, { type: 'follow', animal: 2 }), 'ignore');
	play(s, { type: 'visit', animal: 2 });
	play(s, { type: 'answer', value: solve(s.question) });
	const restored = start(51, JSON.parse(JSON.stringify(s.save)));
	play(restored, { type: 'visit', animal: 2 });
	assert.equal(restored.question.kind, 'Next');
	play(restored, { type: 'answer', value: solve(restored.question) });
	play(restored, { type: 'continue' });
	play(restored, { type: 'answer', value: solve(restored.question) });
	play(restored, { type: 'leave' });
	play(restored, { type: 'visit', animal: 2 });
	assert.equal(restored.question.kind, 'Count');
	play(restored, { type: 'answer', value: solve(restored.question) });
	assert.equal(restored.save.progress[2], 3);
	assert.equal(restored.save.companion, 2);
});
test('invalid saved data and out-of-order events cannot award friends', () => {
	const s = start(1, { limit: 99, mode: 'Divide', progress: [-1, '3', 0.1, 44], companion: 0 });
	assert.deepEqual(s, start(1));
	for (const action of [
		{ type: 'answer', value: 2 },
		{ type: 'visit', animal: -1 },
		{ type: 'follow', animal: 9 },
		{ type: 'continue' }
	]) {
		assert.equal(play(s, action), 'ignore');
	}
	play(s, { type: 'visit', animal: 0 });
	assert.equal(play(s, { type: 'answer', value: 19 }), 'ignore');
	play(s, { type: 'leave' });
	assert.equal(play(s, { type: 'continue' }), 'ignore');
	assert.deepEqual(s.save, start(1).save);
});
