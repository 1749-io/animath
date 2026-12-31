import * as T from 'three';
import { Model } from './figures.ts';

export const incline = 0.87;
export type Point = [number, number];
export const meadow: Point[] = [
	[0.213, 0.42],
	[0.43, 0.309],
	[0.728, 0.362],
	[0.793, 0.69],
	[0.557, 0.766],
	[0.292, 0.712]
];
export const narrow: Point[] = [
	[0.266, 0.286],
	[0.693, 0.289],
	[0.773, 0.508],
	[0.697, 0.764],
	[0.27, 0.738],
	[0.198, 0.515]
];

function surface(vertices: number[], shades: string[]) {
	const g = new T.BufferGeometry();
	g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
	g.setAttribute(
		'color',
		new T.Float32BufferAttribute(
			shades.flatMap((c) => new T.Color(c).toArray()),
			3
		)
	);
	g.computeVertexNormals();
	const obj = new T.Mesh(
		g,
		new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, flatShading: true })
	);
	obj.receiveShadow = true;
	return obj;
}

// Screen fractions map to horizontal ground coordinates under the fixed camera.
export function island(w: number, d: number, places: Point[]) {
	const scene = new T.Group();
	const m = new Model();
	let seed = 781;
	function rand() {
		seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
		return seed / 4294967296;
	}
	function pick(list: string[]) {
		return list[Math.floor(rand() * list.length)]!;
	}
	const green = '#a2d958',
		sand = '#ffda8b';
	const edge = (t: number, r: number, y: number) => {
		const f = 1 + 0.033 * Math.sin(t * 7) + 0.028 * Math.sin(t * 11) + 0.017 * Math.sin(t * 17);
		return [Math.cos(t) * w * 0.457 * f * r, y, Math.sin(t) * d * 0.455 * f * r + d * 0.037];
	};
	const rings: [number, number, string[]][] = [
		[1, 0, [green]],
		[1.006, -0.13, ['#73bd4a', '#78c049']],
		[1.033, -0.22, [sand]],
		[1.065, -0.31, ['#ffc477', '#ffcb81']],
		[1.072, -0.43, ['#fefed3']],
		[1.11, -0.44, ['#83eee0']],
		[1.2, -0.46, ['#48ded6']],
		[3, -0.48, ['#26c8d0']]
	];
	const verts: number[] = [],
		tones: string[] = [];
	for (let i = 0; i < 80; i++) {
		const a = (i * Math.PI) / 40,
			b = ((i + 1) * Math.PI) / 40;
		let lastR = 0,
			lastY = 0;
		for (const [r, y, colours] of rings) {
			const c = pick(colours);
			verts.push(...edge(a, lastR, lastY), ...edge(b, r, y), ...edge(a, r, y));
			tones.push(c, c, c);
			if (lastR) {
				verts.push(...edge(a, lastR, lastY), ...edge(b, lastR, lastY), ...edge(b, r, y));
				tones.push(c, c, c);
			}
			lastR = r;
			lastY = y;
		}
	}
	scene.add(surface(verts, tones));

	// A meandering loop of pale sand connects the six clearings.
	const points = places.map(([x, y]) => new T.Vector3((x - 0.5) * w, 0, (y - 0.5) * d));
	const path = new T.CatmullRomCurve3(points, true);
	const trail: number[] = [];
	const sides = (t: number) => {
		const v = path.getTangent(t);
		const p = path.getPoint(t);
		const width = 0.41 + 0.09 * Math.sin(t * 38);
		return [
			p.x - v.z * width,
			0.014,
			p.z + v.x * width,
			p.x + v.z * width,
			0.014,
			p.z - v.x * width
		];
	};
	for (let j = 0; j < 96; j++) {
		const a = sides(j / 96),
			b = sides((j + 1) / 96);
		trail.push(...a, ...b.slice(0, 3), ...a.slice(3), ...b.slice(3), ...b.slice(0, 3));
		if (j % 3 === 0) m.add('pole', '#f1d985', a[0]!, 0.015, a[2]!, 0.083, 0.006, 0.057);
	}
	scene.add(surface(trail, Array(trail.length / 3).fill('#f6df8f')));
	for (const p of points) m.add('pole', '#f6df8f', p.x, 0, p.z, 1.03, 0.019, 0.925);
	// Pier at the water's edge.
	for (let j = 0; j < 8; j++) {
		const z = d * 0.43 + j * 0.36;
		m.add('box', j % 2 ? '#da8845' : '#ed9c56', 0.01, 0.05, z, 0.98, 0.07, 0.167);
		if (j % 3 === 0)
			for (const i of [-1, 1]) {
				m.add('pole', '#93562f', i * 0.92, -0.066, z, 0.13, 0.37, 0.13);
				m.add('pole', '#ffbc78', i * 0.92, 0.315, z, 0.117, 0.018, 0.117);
			}
	}
	function pine(x: number, z: number, h: number) {
		m.add('pole', '#8c5034', x, h * 0.23, z, h * 0.09, h * 0.24, h * 0.09);
		const crown = pick(['#169c6f', '#259f64', '#078677']);
		m.add('cone', crown, x, h * 0.614, z, h * 0.356, h * 0.403, h * 0.356);
		m.add(
			'cone',
			pick(['#2cbc77', '#4ebe5e', '#25b670']),
			x,
			h * 0.878,
			z,
			h * 0.289,
			h * 0.37,
			h * 0.289
		);
	}
	function broadleaf(x: number, z: number, h: number) {
		const hue = pick(['#f8ae26', '#85bf32', '#5cc64b', '#f88b46']);
		m.add('pole', '#945031', x, h * 0.35, z, h * 0.093, h * 0.34, h * 0.093);
		m.add('leaf', hue, x, h * 0.82, z, h * 0.46, h * 0.48, h * 0.47);
		m.add('leaf', hue, x + h * 0.27, h * 0.68, z + h * 0.05, h * 0.28, h * 0.29, h * 0.28);
		m.add('leaf', hue, x - h * 0.24, h * 0.63, z, h * 0.315, h * 0.32, h * 0.32);
	}
	for (let i = 0; i < 54; i++) {
		const t = (i * Math.PI) / 27;
		const [x, , z] = edge(t, 0.916 + rand() * 0.056, 0) as [number, number, number];
		const front = Math.sin(t) > 0.38;
		if (
			(front && Math.abs(x) < 1.75) ||
			points.some((p) => Math.hypot(p.x - x, p.z - z + 0.56) < 1.97)
		)
			continue;
		if (i % 4 === 2 || (front && i % 3 !== 1)) {
			m.add('rock', pick(['#97aaa3', '#b2ae97', '#c0b69c']), x, 0.124, z, 0.39, 0.42, 0.48, 0.54);
			m.add('rock', '#d3cca7', x + 0.319, 0.095, z + 0.216, 0.24, 0.244, 0.225);
		} else if (i % 4 === 0) broadleaf(x, z, front ? 1.12 : 1.7 + rand() * 1.19);
		else pine(x, z, front ? 1.43 : 1.65 + rand() * 1.237);
	}
	for (let j = 0; j < w * d * 0.67; j++) {
		const x = (rand() - 0.5) * w,
			z = (rand() - 0.463) * d;
		const r = Math.hypot(x / w, z / d - 0.037);
		if (r > 0.512) {
			m.add(
				'pole',
				pick(['#76f3e1', '#b4f5e2', '#47dfe0']),
				x,
				-0.399,
				z,
				0.14 + rand() * 0.33,
				0.009,
				0.032 + rand() * 0.042
			);
			continue;
		}
		if (r > 0.403) continue;
		let onTrail = false;
		for (let i = 0; i < 40; i++) {
			const p = path.getPoint(i / 40);
			if (Math.hypot(x - p.x, z - p.z) < 0.685) {
				onTrail = true;
				break;
			}
		}
		if (onTrail || Math.hypot(x, z) < 1.24) continue;
		if (j % 3 === 0) {
			for (let i = 0; i < 3; i++)
				m.add(
					'cone',
					'#65b745',
					x + (i - 1) * 0.091,
					0.077,
					z,
					0.044,
					0.119,
					0.044,
					(1 - i) * 0.47
				);
		} else if (j % 3 === 1) {
			const petal = pick(['#fff9e3', '#ff8551', '#ff9ec3', '#fffdf4', '#ffd338']);
			for (let i = 0; i < 5; i++)
				m.add(
					'leaf',
					petal,
					x + 0.079 * Math.sin(i * 1.257),
					0.111,
					z + 0.079 * Math.cos(i * 1.257),
					0.073,
					0.058,
					0.073
				);
			m.add('leaf', '#ffa312', x, 0.149, z, 0.069);
		} else {
			m.add(
				'pole',
				pick(['#a8df57', '#94d34e', '#b1df63']),
				x,
				0,
				z,
				0.28,
				0.006,
				0.138,
				0,
				0,
				rand() * 3
			);
		}
	}
	scene.add(m.finish());
	return scene;
}
