import * as T from 'three';
import { animals } from './game.ts';
import { explorer, figure } from './figures.ts';
import { incline, island, meadow, narrow } from './island.ts';
import type { Point } from './island.ts';

export const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const badges = ['🦊', '🐰', '🐼', '🐥', '🐱', '🐻'];
const sin = Math.sin(incline),
	cos = Math.cos(incline);

function lamp(scene: T.Scene) {
	const sun = new T.DirectionalLight(0xfff0d0, 2.03);
	sun.position.set(-7, 13, 6);
	sun.castShadow = true;
	sun.shadow.mapSize.set(2048, 2048);
	sun.shadow.bias = -0.00032;
	sun.shadow.normalBias = 0.017;
	scene.add(sun, new T.HemisphereLight(0xfffaff, 0xffdbff, 1.814));
	return sun;
}

function portraits(renderer: T.WebGLRenderer) {
	const scene = new T.Scene();
	const cam = new T.OrthographicCamera(-1.265, 1.265, 1.265, -1.265, 0.1, 25);
	cam.position.set(0, 3.69, 8);
	cam.lookAt(0, 1, 0);
	lamp(scene);
	renderer.setSize(320, 320, false);
	return animals.map((name, i) => {
		const a = figure(i);
		a.rotation.y = -0.204;
		scene.add(a);
		renderer.render(scene, cam);
		const url = renderer.domElement.toDataURL();
		scene.remove(a);
		a.geometry.dispose();
		return '<img draggable="false" alt="' + name + '" src="' + url + '">';
	});
}

export function makeWorld(
	canvas: HTMLCanvasElement,
	pins: HTMLButtonElement[],
	onMeet: (id: number) => void
) {
	let renderer: T.WebGLRenderer | undefined;
	const scene = new T.Scene();
	const lampSun = lamp(scene);
	const cam = new T.OrthographicCamera();
	cam.position.set(0, sin * 50, cos * 50);
	cam.lookAt(0, 0, 0);
	const models = Array.from({ length: animals.length + 2 }, (_, i) => {
		const group = new T.Group();
		const shape = figure(i > explorer ? 0 : i);
		const shade = new T.Mesh(
			new T.CircleGeometry(0.64, 16),
			new T.MeshBasicMaterial({
				color: 0x5c3923,
				opacity: 0.146,
				transparent: true,
				depthWrite: false
			})
		);
		shade.rotation.x = -Math.PI / 2;
		shade.position.y = 0.002;
		group.add(shape, shade);
		scene.add(group);
		return group;
	});
	const hero = models[explorer]!,
		friend = models[explorer + 1]!;
	friend.visible = false;
	friend.scale.setScalar(0.67);
	let pictures = badges;
	try {
		renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
		pictures = portraits(renderer);
		renderer.shadowMap.enabled = true;
		renderer.shadowMap.type = T.PCFShadowMap;
		renderer.setPixelRatio(Math.min(1.8, window.devicePixelRatio));
	} catch {
		renderer = undefined;
		document.body.classList.add('flat');
	}

	let terrain: T.Group | undefined;
	let w = 0,
		h = 0,
		d = 0,
		places = meadow;
	let target: Point = [0.5, 0.552],
		player: Point = [...target],
		destination: number | null = null;
	let buddy: number | null = null;
	let previous = 0,
		dirty = true,
		paused = false;
	function at(g: T.Group, [x, y]: Point) {
		g.position.set((x - 0.5) * w, 0.025, (y - 0.5) * d);
	}
	function resize() {
		const ratio = innerWidth / innerHeight;
		const mobile = ratio < 0.9;
		h = Math.max(12.95, 10.55 / ratio);
		w = h * ratio;
		d = h / sin;
		places = mobile ? narrow : meadow;
		pins.forEach((pin, i) => {
			const [x, y] = places[i]!;
			pin.style.left = x * 100 + '%';
			pin.style.top = y * 100 + '%';
			pin.style.setProperty('--unit', innerHeight / h + 'px');
			const a = models[i]!;
			at(a, [x, y]);
			a.rotation.y = (0.5 - x) * 1.41;
		});
		if (!renderer) return;
		cam.left = -w / 2;
		cam.right = w / 2;
		cam.bottom = -h / 2;
		cam.top = h / 2;
		cam.updateProjectionMatrix();
		const extent = Math.max(w, d) * 0.58;
		Object.assign(lampSun.shadow.camera, {
			left: -extent,
			right: extent,
			top: extent,
			bottom: -extent,
			far: 60
		});
		lampSun.shadow.camera.updateProjectionMatrix();
		renderer.setSize(innerWidth, innerHeight, false);
		if (terrain) {
			scene.remove(terrain);
			terrain.traverse((o) => {
				if (o instanceof T.Mesh) {
					o.geometry.dispose();
					if (o.material.side === T.DoubleSide) o.material.dispose();
				}
			});
		}
		terrain = island(w, d, places);
		scene.add(terrain);
		at(hero, player);
		if (buddy !== null) at(friend, [player[0] - 1.1 / w, player[1] + 0.55 / d]);
		dirty = true;
	}
	resize();
	window.addEventListener('resize', resize);
	function walk(x: number, y: number, id: number | null = null) {
		if (paused) return;
		const scale = Math.max(1, Math.hypot(x - 0.5, y - 0.537) / 0.392);
		target = [0.5 + (x - 0.5) / scale, 0.537 + (y - 0.537) / scale];
		destination = id;
		dirty = true;
	}
	canvas.onclick = (e) => walk(e.clientX / innerWidth, e.clientY / innerHeight);
	function visit(id: number) {
		const [x, y] = places[id]!;
		if (!renderer || reduce.matches) {
			onMeet(id);
			return;
		}
		walk(x + (Math.sign(0.5 - x) * 1.24) / w, y + 0.52 / d, id);
	}
	function follow(index: number | null) {
		if (index === buddy) return;
		buddy = index;
		friend.visible = buddy !== null;
		if (buddy !== null) {
			const old = friend.children[0] as T.Mesh;
			old.geometry.dispose();
			const shape = figure(buddy);
			old.geometry = shape.geometry;
			friend.position.copy(hero.position);
			friend.position.x -= 1.1;
			friend.position.z += 0.55;
		}
		dirty = true;
	}

	function tick(now: number) {
		requestAnimationFrame(tick);
		if (!renderer || paused || document.hidden || now - previous < 30 || (reduce.matches && !dirty))
			return;
		const dt = Math.min(0.1, (now - previous) / 1000);
		previous = now;
		dirty = false;
		const dx = (target[0] - player[0]) * w,
			dz = (target[1] - player[1]) * d;
		const dist = Math.hypot(dx, dz);
		const step = reduce.matches ? dist : Math.max(6, Math.max(w, d) * 0.84) * dt;
		const walking = dist > step;
		if (walking) {
			player = [player[0] + ((dx / dist) * step) / w, player[1] + ((dz / dist) * step) / d];
			hero.rotation.y = Math.atan2(dx, dz);
		} else {
			player = [...target];
			hero.rotation.y = -0.24;
		}
		at(hero, player);
		if (buddy !== null) {
			const to = hero.position.clone();
			to.x -= 1.13;
			to.z += 0.47;
			friend.position.lerp(to, reduce.matches ? 1 : Math.min(1, dt * 6));
			friend.rotation.y = hero.rotation.y;
		}
		models.forEach((model, i) => {
			const body = model.children[0]!;
			const hop = walking && i >= explorer;
			body.position.y = reduce.matches
				? 0
				: hop
					? 0.216 * Math.abs(Math.sin(now * 0.019))
					: 0.027 * (1 + Math.sin(now * 0.0036 + i * 2));
			body.rotation.z = reduce.matches
				? 0
				: hop
					? 0.092 * Math.sin(now * 0.019)
					: 0.032 * Math.sin(now * 0.0023 + i * 1.6);
		});
		renderer.render(scene, cam);
		if (!walking && destination !== null) {
			const id = destination;
			destination = null;
			onMeet(id);
		}
	}
	requestAnimationFrame(tick);
	return {
		pictures,
		visit,
		follow,
		pause(value: boolean) {
			paused = value;
			if (value) {
				target = [...player];
				destination = null;
			}
			dirty = true;
		},
		move(dx: number, dy: number) {
			walk(player[0] + dx / w, player[1] + dy / d);
		}
	};
}
