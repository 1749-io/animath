const shapes = {
	paw: '<g fill="currentColor" stroke="none"><ellipse cx="6.5" cy="13.5" rx="3.25" ry="4.4" transform="rotate(-27 6 13)"/><ellipse cx="13.4" cy="8.3" rx="3.35" ry="4.7"/><ellipse cx="21.3" cy="8.4" rx="3.3" ry="4.8"/><ellipse cx="28" cy="13.6" rx="3.25" ry="4.4" transform="rotate(27 28 13)"/><path d="M17 15C12 15 6 23 6 27Q6 33 14 30Q17 29 20 30Q29 33 29 27C29 23 23 15 17 15"/></g>',
	sound:
		'<path d="M4 13h5l8-7v22l-8-7H4Z" fill="currentColor"/><path d="M22 12q5 5 0 10m4-15q10 10 0 20"/>',
	mute: '<path d="M4 13h5l8-7v22l-8-7H4Z" fill="currentColor"/><path d="m23 13 8 8m0-8-8 8"/>',
	gear: '<path d="m14 3-1 4-4 2-4-1-3 6 4 3v2l-3 3 3 5 5-1 3 2 1 4h6l1-5 3-2 4 1 3-6-4-3v-2l3-3-3-5-5 1-3-2-1-4z" fill="currentColor" stroke-width=".7"/><circle cx="17" cy="17" r="5" fill="white" stroke="none"/>',
	book: '<path d="M3 6q7-2 14 2q7-4 14-2v22q-7-2-14 2q-7-4-14-2Z" fill="#94e5df"/><path d="M17 8v21M8 13l4 1m10 0 4-1M8 18l4 1m10 0 4-1"/>',
	heart:
		'<path d="M17 30C14 27 2 19 2 11A8 8 0 0 1 17 8A8 8 0 0 1 32 11C32 19 20 27 17 30" fill="currentColor" stroke="none"/><path d="M6 11q1-4 5-4" stroke="white" stroke-width="2"/>',
	close: '<path d="m8 8 18 18m0-18L8 26"/>',
	go: '<path d="M4 17h25m-9-10 10 10-10 10"/>',
	hand: '<path d="M12 18V6a3 3 0 0 1 6 0v8c1-3 5-2 5 0 2-2 5-1 5 2 3-1 4 2 3 7l-3 8H14L4 20q-2-6 4-4l4 4Z" fill="white" stroke-width="2.5"/>',
	apple:
		'<path d="M17 10Q17 3 13 2" stroke="#784220"/><path d="M17 9Q17 0 27 2Q27 8 17 9" stroke="none" fill="#67b92d"/><path d="M17 10C1 1-1 22 9 31Q12 34 17 32Q22 34 25 31C35 22 33 1 17 10" fill="#e7423c" stroke="none"/><path d="M17 10C4 3 1 16 7 24C15 32 29 25 30 15Q28 5 17 10" fill="#ff6450" stroke="none"/><path d="M8 17q0-4 4-4" stroke="white"/>'
};
export function icon(name: keyof typeof shapes) {
	return (
		'<svg viewBox="0 0 34 34" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">' +
		shapes[name] +
		'</svg>'
	);
}
