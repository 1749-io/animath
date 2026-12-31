import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Each static model becomes one draw call. Bake flat face normals and vertex colours
// before joining so eyes, tufts and other small details cost no extra materials.
const material = new T.MeshStandardMaterial({
	vertexColors: true,
	roughness: 1,
	flatShading: true
});
const shapes = {
	round: new T.IcosahedronGeometry(1, 2),
	rock: new T.DodecahedronGeometry(1, 0),
	leaf: new T.IcosahedronGeometry(1, 1),
	cone: new T.ConeGeometry(1, 2, 8),
	box: new T.BoxGeometry(2, 2, 2),
	pole: new T.CylinderGeometry(1, 1, 2, 9),
	rim: new T.CylinderGeometry(0.72, 1, 2, 10)
};
type Shape = keyof typeof shapes;
export class Model {
	parts: T.BufferGeometry[] = [];
	add(
		shape: Shape,
		c: string,
		x: number,
		y: number,
		z: number,
		w: number,
		h = w,
		d = w,
		tilt = 0,
		pitch = 0,
		yaw = 0
	) {
		const src = shapes[shape];
		const g = src.index ? src.toNonIndexed() : src.clone();
		g.deleteAttribute('uv');
		g.scale(w, h, d).rotateZ(tilt).rotateX(pitch).rotateY(yaw).translate(x, y, z);
		const color = new T.Color(c);
		const colors = new Float32Array(g.attributes.position!.count * 3);
		for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i);
		g.setAttribute('color', new T.BufferAttribute(colors, 3));
		this.parts.push(g);
	}
	finish() {
		const model = new T.Mesh(mergeGeometries(this.parts), material);
		this.parts = [];
		model.castShadow = true;
		model.receiveShadow = true;
		return model;
	}
}

const dark = '#342637',
	cream = '#fff4d9',
	pink = '#ffa5a8';
const coats = ['#f57a30', '#fffaf3', '#fff7e9', '#ffca1c', '#9f91ca', '#a96036', '#ffb811'];
export const explorer = coats.length - 1;

export function figure(id: number) {
	const m = new Model();
	const ball = m.add.bind(m, 'round');
	const c = coats[id]!;
	const [fox, bunny, panda, duck, cat, bear, kid] = coats.map((_, i) => i === id);
	const feet = kid ? '#354165' : panda ? dark : duck ? '#fd7b19' : fox ? '#562e27' : c;
	const head = 1.06;
	const face = kid ? '#f1a370' : c;
	ball(c, 0, 0.54, 0, 0.49, 0.5, 0.42);
	ball(c, 0, head, 0, 0.69, 0.62, 0.59);
	if (!kid) ball(cream, 0, 0.49, 0.27, 0.34, 0.37, 0.18);
	if (kid) {
		// Sou'wester, raincoat, rucksack and fringe.
		ball('#008d90', 0, 0.65, -0.39, 0.46, 0.51, 0.24);
		ball(face, 0, 1.02, 0.265, 0.546, 0.48, 0.38);
		m.add('pole', '#ffb315', 0, 1.39, 0.065, 0.814, 0.06, 0.76, -0.055);
		m.add('rim', '#ffca20', 0, 1.59, 0.015, 0.617, 0.204, 0.57, -0.055);
		m.add('pole', '#e57221', 0, 1.48, 0.015, 0.602, 0.054, 0.536, -0.055);
		for (let i = -2; i <= 2; i++)
			ball('#673824', i * 0.172, 1.294, 0.54 - i * i * 0.026, 0.132, 0.13, 0.117, 0.4);
		ball('#078f95', 0, 0.657, 0.321, 0.48, 0.121, 0.149);
		ball('#00adb0', 0.22, 0.46, 0.42, 0.105, 0.214, 0.051, 0.29);
	}
	if (fox) {
		ball(c, -0.52, 0.585, -0.4, 0.275, 0.535, 0.21, 0.92);
		ball(cream, -0.93, 0.9, -0.41, 0.217, 0.313, 0.182, 0.92);
	}
	if (cat) {
		ball(c, 0.522, 0.61, -0.4, 0.12, 0.56, 0.13, -0.6);
		ball('#665283', 0.788, 1.03, -0.4, 0.14, 0.2, 0.15, -0.4);
		for (let i = -1; i <= 1; i++)
			ball('#65548e', i * 0.14, 1.54, 0.337, 0.047, 0.151, 0.052, -i * 0.2, 0.69);
	}
	if (duck) {
		ball(c, 0, 0.54, -0.42, 0.326, 0.308, 0.421, 0, 0.28);
		ball(c, -0.072, 1.634, 0, 0.107, 0.24, 0.097, 0.563);
		ball(c, 0.074, 1.635, 0, 0.075, 0.2, 0.09, -0.368);
	}
	for (const side of [-1, 1]) {
		ball(feet, side * 0.244, 0.152, 0.108, 0.193, 0.155, duck ? 0.32 : 0.221);
		ball(panda ? dark : c, side * 0.431, 0.53, 0.044, 0.148, 0.281, 0.196, side * 0.421);
		if (fox || cat) {
			const ear = fox ? '#bc4716' : '#8076b6';
			m.add('cone', ear, side * 0.465, 1.594, -0.041, 0.296, 0.445, 0.25, -side * 0.337);
			m.add('cone', pink, side * 0.485, 1.604, 0.08, 0.172, 0.266, 0.15, -side * 0.337);
			ball(cream, side * 0.328, 0.954, 0.365, 0.344, 0.236, 0.175, side * 0.27);
		}
		if (bunny) {
			ball(c, side * 0.319, 1.741, -0.081, 0.21, 0.556, 0.168, -side * 0.24);
			ball(pink, side * 0.324, 1.776, 0.012, 0.125, 0.427, 0.11, -side * 0.24);
		}
		if (bear || panda) {
			ball(panda ? dark : c, side * 0.472, 1.523, -0.086, 0.259, 0.26, 0.179);
			if (bear) ball('#763c28', side * 0.478, 1.532, 0.013, 0.154, 0.156, 0.093);
			if (panda) ball(dark, side * 0.295, 1.179, 0.485, 0.207, 0.24, 0.079, -side * 0.36);
		}
		if (!panda)
			ball(kid ? '#f78264' : pink, side * 0.402, 1.037, kid ? 0.518 : 0.47, 0.095, 0.055, 0.051);
		const eyeZ = kid ? 0.611 : panda ? 0.567 : 0.553;
		ball('#251f30', side * 0.246, 1.19, eyeZ, 0.074, 0.096, 0.052);
		ball('#ffffff', side * 0.246 - 0.017, 1.227, eyeZ + 0.045, 0.023);
	}
	if (duck) {
		ball('#f27b1e', 0, 1, 0.614, 0.254, 0.103, 0.184);
		ball('#ff9626', 0, 1.036, 0.627, 0.255, 0.082, 0.193);
	} else if (kid) {
		ball('#994533', 0, 1.038, 0.645, 0.064, 0.046, 0.016);
	} else {
		const shade = bunny || cat ? pink : dark;
		ball(cream, 0, 0.996, 0.529, 0.263, 0.185, 0.122);
		ball(shade, 0, 1.074, 0.647, 0.104, 0.068, 0.058);
		for (const side of [-1, 1])
			ball(dark, side * 0.043, 0.992, 0.653, 0.059, 0.016, 0.013, side * 0.4);
	}
	const model = m.finish();
	model.rotation.x = -0.17;
	return model;
}
