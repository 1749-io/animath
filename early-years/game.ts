export const animals = ['Fox', 'Rabbit', 'Panda', 'Duck', 'Cat', 'Bear'] as const;
export const modes = ['Mix', 'Count', 'Next', 'Add'] as const;
export type Mode = (typeof modes)[number];
export type Limit = 5 | 10;
export type Puzzle = {
	kind: Exclude<Mode, 'Mix'>;
	groups: number[];
	options: number[];
};
export const hearts = 3;
export type Save = {
	progress: number[];
	companion: number | null;
	limit: Limit;
	mode: Mode;
	sound: boolean;
};
export type State = {
	save: Save;
	animal: number | null;
	turn: number;
	seed: number;
	question: Puzzle | null;
	phase: 'map' | 'ask' | 'right' | 'won';
};
export type Intent =
	| { type: 'visit'; animal: number }
	| { type: 'answer'; value: number }
	| { type: 'continue' }
	| { type: 'leave' }
	| { type: 'follow'; animal: number }
	| { type: 'sound' }
	| { type: 'practice'; mode: Mode; limit: Limit };
export type Outcome = 'ask' | 'try' | 'right' | 'won' | 'map' | 'settings' | 'ignore';

function validAnimal(n: number) {
	return Number.isInteger(n) && n >= 0 && n < animals.length;
}

export function start(seed: number, data?: Partial<Save> | null): State {
	const progress = animals.map((_, i) => {
		const n = data?.progress?.[i];
		return typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= hearts ? n : 0;
	});
	const buddy = data?.companion;
	return {
		save: {
			progress,
			companion:
				typeof buddy === 'number' && validAnimal(buddy) && progress[buddy] === hearts
					? buddy
					: null,
			limit: data?.limit === 10 ? 10 : 5,
			mode: data?.mode && modes.includes(data.mode) ? data.mode : 'Mix',
			sound: data?.sound !== false
		},
		seed: seed >>> 0,
		turn: 0,
		animal: null,
		question: null,
		phase: 'map'
	};
}

// All pictures represent individual objects. In Next, the last group is one new object.
export function total(p: Puzzle) {
	return p.groups.reduce((a, b) => a + b, 0);
}

function ask(s: State): Outcome {
	const { mode, limit } = s.save;
	function draw(n: number) {
		s.seed = (Math.imul(1664525, s.seed) + 1013904223) >>> 0;
		return Math.floor((s.seed / 4294967296) * n);
	}
	const kind = mode === 'Mix' ? (modes[s.turn + 1] as Puzzle['kind']) : mode;
	const min = kind === 'Count' ? 1 : 2;
	let answer = min + draw(limit - min + 1);
	if (s.question && answer === total(s.question)) answer = answer === limit ? min : answer + 1;
	const left = kind === 'Add' ? 1 + draw(answer - 1) : answer - 1;
	const groups = kind === 'Count' ? [answer] : [left, answer - left];
	// Pick nearby alternatives without always making the middle number correct.
	const options = [answer];
	const choices = Array.from({ length: limit }, (_, i) => i + 1).filter(
		(n) => n !== answer && Math.abs(n - answer) <= 3
	);
	while (options.length < 3)
		options.splice(draw(options.length + 1), 0, choices.splice(draw(choices.length), 1)[0]!);
	s.question = { kind, groups, options };
	s.phase = 'ask';
	return 'ask';
}

// The browser owns presentation and persistence. Only this local authority changes the game.
export function play(s: State, action: Intent): Outcome {
	const id = s.animal;
	switch (action.type) {
		case 'sound':
			s.save.sound = !s.save.sound;
			return 'settings';
		case 'practice':
			if (s.phase !== 'map' || !modes.includes(action.mode) || ![5, 10].includes(action.limit))
				return 'ignore';
			s.save.mode = action.mode;
			s.save.limit = action.limit;
			return 'settings';
		case 'follow':
			if (
				s.phase !== 'map' ||
				!validAnimal(action.animal) ||
				s.save.progress[action.animal] !== hearts
			)
				return 'ignore';
			s.save.companion = action.animal;
			return 'map';
		case 'visit':
			if (s.phase !== 'map' || !validAnimal(action.animal)) return 'ignore';
			s.animal = action.animal;
			s.turn = s.save.progress[action.animal]! % hearts;
			return ask(s);
		case 'answer':
			if (
				s.phase !== 'ask' ||
				id === null ||
				!s.question ||
				!s.question.options.includes(action.value)
			)
				return 'ignore';
			if (action.value !== total(s.question)) return 'try';
			s.turn++;
			s.save.progress[id] = Math.max(s.turn, s.save.progress[id]!);
			if (s.turn === hearts) {
				s.save.companion = id;
				s.phase = 'won';
				return 'won';
			}
			s.phase = 'right';
			return 'right';
		case 'continue':
			return s.phase === 'right' ? ask(s) : 'ignore';
		case 'leave':
			s.animal = null;
			s.turn = 0;
			s.phase = 'map';
			s.question = null;
			return 'map';
	}
}
