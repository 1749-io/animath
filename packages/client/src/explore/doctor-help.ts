import { TENT_SEARCH_STEPS } from '@mathgame/engine';

/** Use the same walkable (or sailable) route for the arrow and the assisted trip. */
export const DOCTOR_WAY_STEPS = 2 * TENT_SEARCH_STEPS;
export const DOCTOR_HELP_KEY = 'visit-druid';

/** Give children a chance to follow the arrow. Getting closer starts a fresh wait. */
export class DoctorHelp {
	private best = Infinity;
	private since = 0;
	private seconds = 0;

	update(distance: number | null, steps: number, dt: number): boolean {
		if (distance === null) {
			this.best = Infinity;
			this.seconds = 0;
			return false;
		}
		if (distance < this.best || steps < this.since) {
			this.best = distance;
			this.since = steps;
			this.seconds = 0;
		}
		this.seconds += dt;
		return this.seconds >= 8 || steps - this.since >= 6;
	}
}
