import { start, play, animals, modes, hearts, total } from './game.ts';
import type { Intent, Mode, Limit } from './game.ts';
import { makeWorld, reduce } from './world.ts';
import { icon } from './icons.ts';

const $ = <E extends HTMLElement = HTMLElement>(selector: string) =>
	document.querySelector<E>(selector)!;
const key = 'pebble-bay-v1';
function load() {
	try {
		return JSON.parse(localStorage.getItem(key) || 'null');
	} catch {
		return null;
	}
}
const state = start(crypto.getRandomValues(new Uint32Array(1))[0]!, load());
const save = state.save;
function send(a: Intent) {
	const result = play(state, a);
	try {
		localStorage.setItem(key, JSON.stringify(save));
	} catch {
		/* Private windows can play in memory. */
	}
	return result;
}
const sheet = $('#sheet');
const modal = $<HTMLDialogElement>('dialog');
let nextTimer: number | undefined;
let audio: AudioContext | undefined;
function stopSpeech() {
	window.speechSynthesis?.cancel();
}
function speak(words: string) {
	$('#status').textContent = words;
	if (!save.sound || !window.speechSynthesis) return;
	stopSpeech();
	const msg = new SpeechSynthesisUtterance(words);
	msg.lang = 'en-GB';
	msg.rate = 0.85;
	const voices = speechSynthesis.getVoices();
	const uk = voices.find((v) => v.localService && v.lang.replace('_', '-') === 'en-GB');
	if (uk) msg.voice = uk;
	speechSynthesis.speak(msg);
}
function pop(high = false) {
	if (!save.sound || !window.AudioContext) return;
	try {
		audio ??= new AudioContext();
		if (audio.state === 'suspended') void audio.resume();
		const osc = audio.createOscillator(),
			gain = audio.createGain();
		const now = audio.currentTime;
		osc.frequency.setValueAtTime(high ? 484 : 280, now);
		osc.frequency.exponentialRampToValueAtTime(high ? 1030 : 450, now + 0.121);
		gain.gain.setValueAtTime(0.085, now);
		gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.165);
		osc.connect(gain).connect(audio.destination);
		osc.start();
		osc.stop(now + 0.18);
	} catch {
		/* Silent play on devices without audio. */
	}
}
const pins = animals.map((name, i) => {
	const pin = document.createElement('button');
	pin.className = 'pin';
	pin.onclick = () => {
		pop();
		pins.forEach((el) => el.classList.toggle('picked', el === pin));
		world.visit(i);
	};
	$('#pins').append(pin);
	return pin;
});
const world = makeWorld($('canvas'), pins, visit);
$('canvas').addEventListener('click', () => pins.forEach((p) => p.classList.remove('picked')));
const picture = (i: number) => '<span class="portrait">' + world.pictures[i] + '</span>';
const friends = () => save.progress.filter((n) => n === hearts).length;
function drawMap() {
	pins.forEach((pin, i) => {
		const n = save.progress[i]!;
		const won = n === hearts;
		pin.classList.remove('picked');
		pin.classList.toggle('friend', won);
		pin.setAttribute(
			'aria-label',
			'Play with ' + animals[i] + ', ' + n + ' of ' + hearts + ' hearts'
		);
		pin.innerHTML =
			'<span class="pinface">' +
			(won ? icon('heart') : n ? '★' : '?') +
			'</span>' +
			(document.body.classList.contains('flat') ? picture(i) : '');
	});
	$('#book').innerHTML =
		icon('book') + '<span>Friends</span><b>' + friends() + '/' + animals.length + '</b>';
	$('#hint').innerHTML = icon('hand') + 'Tap an animal';
	$('#sound').innerHTML = icon(save.sound ? 'sound' : 'mute');
	$('#sound').setAttribute('aria-label', save.sound ? 'Turn sound off' : 'Turn sound on');
	world.follow(save.companion);
}
$('#paw').innerHTML = icon('paw');
$('#settings').innerHTML = icon('gear');
$('#hint').onclick = () => {
	const id = save.progress.findIndex((n) => n < hearts);
	pins[id < 0 ? 0 : id]!.click();
};
$('#sound').onclick = () => {
	send({ type: 'sound' });
	if (!save.sound) stopSpeech();
	else speak('Tap an animal to play.');
	drawMap();
};

function close() {
	clearTimeout(nextTimer);
	stopSpeech();
	send({ type: 'leave' });
	modal.close();
	sheet.replaceChildren();
	drawMap();
	world.pause(false);
}
modal.oncancel = (e) => {
	e.preventDefault();
	close();
};
modal.onclick = (e) => {
	if (e.target === modal && state.phase === 'map') close();
};
function show(view: string, content: string) {
	world.pause(true);
	modal.className = view;
	sheet.innerHTML =
		'<button class="round exit" aria-label="Back to the island">' +
		icon('close') +
		'</button>' +
		content;
	$('.exit').onclick = close;
	if (!modal.open) modal.showModal();
	$('#heading').tabIndex = -1;
	$('#heading').focus({ preventScroll: true });
}
function go(label: string) {
	return '<button class="go">' + label + icon('go') + '</button>';
}
function heartRow(n: number) {
	return (
		'<div id="hearts" aria-label="' +
		n +
		' out of ' +
		hearts +
		' hearts">' +
		Array.from(
			{ length: hearts },
			(_, i) => '<i class="' + (i < n ? 'filled' : '') + '">' + icon('heart') + '</i>'
		).join('') +
		'</div>'
	);
}

$('#book').onclick = () => {
	show(
		'album',
		'<h2 id="heading">My friends</h2><div class="cards">' +
			animals
				.map((name, i) => {
					const n = save.progress[i]!;
					const done = n === hearts;
					return (
						'<button data-id="' +
						i +
						'" class="' +
						(save.companion === i ? 'selected' : '') +
						'">' +
						picture(i) +
						name +
						'<small>' +
						(done
							? save.companion === i
								? 'With you'
								: 'Bring along'
							: n + ' / ' + hearts + ' hearts') +
						'</small></button>'
					);
				})
				.join('') +
			'</div><p>Pick a friend to walk with you, or meet a new one.</p>'
	);
	sheet.querySelectorAll<HTMLButtonElement>('[data-id]').forEach(
		(b) =>
			(b.onclick = () => {
				const i = Number(b.dataset.id);
				if (save.progress[i] === hearts) {
					send({ type: 'follow', animal: i });
					close();
				} else {
					close();
					world.visit(i);
				}
			})
	);
};
$('#settings').onclick = () => {
	const pick = (label: string, values: readonly (string | number)[], value: string | number) =>
		'<fieldset><legend>' +
		label +
		'</legend>' +
		values
			.map(
				(n) =>
					'<button data-value="' +
					n +
					'" aria-pressed="' +
					(n === value) +
					'">' +
					(typeof n === 'number' ? 'Up to ' + n : n) +
					'</button>'
			)
			.join('') +
		'</fieldset>';
	show(
		'settings',
		'<h2 id="heading">Grown-ups</h2><p>Age 4+ · Tap each apple to count it aloud. Three hearts make a friend.</p>' +
			pick('Numbers', [5, 10], save.limit) +
			pick('Practice', modes, save.mode) +
			'<p>Mix gives one of each. Next asks for one more. Progress stays in this browser when storage is available.</p>' +
			go('Play')
	);
	sheet.querySelectorAll<HTMLButtonElement>('fieldset button').forEach(
		(b) =>
			(b.onclick = () => {
				const value = b.dataset.value!;
				if (modes.includes(value as Mode))
					send({ type: 'practice', mode: value as Mode, limit: save.limit });
				else send({ type: 'practice', mode: save.mode, limit: Number(value) as Limit });
				b.parentElement!.querySelectorAll('button').forEach((s) =>
					s.setAttribute('aria-pressed', String(s === b))
				);
			})
	);
	$('.go').onclick = close;
};

function visit(id: number) {
	if (modal.open || send({ type: 'visit', animal: id }) !== 'ask') return;
	question();
}
function dots(n: number) {
	return (
		'<span aria-hidden="true" class="dots" style="--columns:' +
		Math.min(5, n) +
		'">' +
		'<i></i>'.repeat(n) +
		'</span>'
	);
}
function question() {
	const q = state.question!;
	const id = state.animal!;
	const [a, b] = q.groups;
	const next = q.kind === 'Next',
		sum = q.kind === 'Add';
	const prompt = next
		? 'What comes after ' + a + '?'
		: sum
			? 'How many altogether?'
			: 'How many apples?';
	const words = next ? prompt : sum ? a + ' plus ' + b + '. ' + prompt : prompt;
	const columns = (n: number) => Math.min(n, sum && total(q) > 5 ? 3 : 5);
	const fruit = (n: number) => {
		return (
			'<div class="fruit" style="--columns:' +
			columns(n) +
			'">' +
			Array.from(
				{ length: n },
				() => '<button class="apple" aria-label="Count this apple">' + icon('apple') + '</button>'
			).join('') +
			'</div>'
		);
	};
	const sequence = (a! > 1 ? a! - 1 + ' &nbsp; ' : '') + a + ' &nbsp; → &nbsp; ?';
	const pair = sum
		? '<div class="part"><div class="groups">' +
			fruit(a!) +
			'<strong>+</strong>' +
			fruit(b!) +
			'</div>' +
			'<b>' +
			a +
			' + ' +
			b +
			' = <span id="result">?</span></b></div>'
		: next
			? '<div class="part next">' + fruit(total(q)) + '<b>' + sequence + '</b></div>'
			: fruit(a!);
	const width = sum ? columns(a!) + columns(b!) + 0.9 : columns(total(q));
	show(
		'quiz',
		'<div class="badge">' +
			picture(id) +
			heartRow(state.turn) +
			'</div>' +
			'<button class="round listen" aria-label="Hear the question">' +
			icon('sound') +
			'</button>' +
			'<h2 id="heading">' +
			prompt +
			'</h2><div class="puzzle" style="--space:' +
			width +
			'">' +
			pair +
			'</div>' +
			'<div id="feedback">Tap the apples to count</div><div class="answers">' +
			q.options
				.map(
					(n) =>
						'<button class="answer" aria-label="' +
						n +
						'" data-n="' +
						n +
						'">' +
						n +
						dots(n) +
						'</button>'
				)
				.join('') +
			'</div>'
	);
	$('.listen').onclick = () => {
		if (!save.sound) send({ type: 'sound' });
		speak(words);
	};
	let touched = 0;
	sheet.querySelectorAll<HTMLButtonElement>('.apple').forEach(
		(btn) =>
			(btn.onclick = () => {
				if (state.phase !== 'ask') return;
				if (!btn.classList.contains('counted')) {
					touched++;
					btn.classList.add('counted');
					btn.insertAdjacentHTML('beforeend', '<span>' + touched + '</span>');
					btn.setAttribute('aria-label', String(touched));
				}
				const n = btn.textContent!;
				speak(n);
				$('#feedback').textContent =
					touched === total(q) ? touched + (touched === 1 ? ' apple' : ' apples') : 'Keep counting';
			})
	);
	sheet.querySelectorAll<HTMLButtonElement>('.answer').forEach(
		(btn) =>
			(btn.onclick = () => {
				const n = Number(btn.dataset.n);
				const event = send({ type: 'answer', value: n });
				if (event === 'ignore') return;
				if (event === 'try') {
					btn.disabled = true;
					$('#feedback').textContent = 'Try again';
					speak('Try again. Tap the apples to count.');
					if (!reduce.matches)
						btn.animate(
							[
								{ transform: 'rotate(-4deg)' },
								{ transform: 'rotate(4deg)' },
								{ transform: 'none' }
							],
							{ duration: 280 }
						);
					return;
				}
				$('#hearts').outerHTML = heartRow(state.turn);
				if (sum) $('#result').textContent = String(n);
				btn.classList.add('correct');
				$('#feedback').textContent = 'Yes! ' + n + '!';
				pop(true);
				speak('Yes! ' + n + '!');
				nextTimer = window.setTimeout(() => {
					if (event === 'won') celebrate(id);
					else if (send({ type: 'continue' }) === 'ask') question();
				}, 1480);
			})
	);
	speak(words);
}

function celebrate(id: number) {
	const all = friends() === animals.length;
	const message = animals[id] + ' is your friend!';
	const confetti = Array.from(
		{ length: 26 },
		(_, i) =>
			'<i style="left:' +
			((i * 37) % 100) +
			'%;animation-delay:' +
			-i * 0.074 +
			's;background:hsl(' +
			i * 71 +
			',85%,63%)"></i>'
	).join('');
	show(
		'won',
		'<div class="confetti">' +
			confetti +
			'</div>' +
			picture(id) +
			heartRow(hearts) +
			'<h2 id="heading">' +
			message +
			'</h2><p>' +
			(all ? 'You found all six friends!' : 'Now you can explore together.') +
			'</p>' +
			go('Explore')
	);
	$('.go').onclick = close;
	speak(message + (all ? ' You found all six friends!' : ''));
}
window.addEventListener('keydown', (event) => {
	if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
	if (modal.open) {
		if (state.phase === 'ask' && /^[0-9]$/.test(event.key))
			sheet
				.querySelector<HTMLButtonElement>('[data-n="' + (Number(event.key) || 10) + '"]')
				?.click();
		return;
	}
	const arrows: Record<string, [number, number]> = {
		ArrowUp: [0, -1],
		ArrowDown: [0, 1],
		ArrowLeft: [-1, 0],
		ArrowRight: [1, 0]
	};
	const delta = arrows[event.key];
	if (delta) {
		event.preventDefault();
		world.move(...delta);
	}
});
drawMap();
