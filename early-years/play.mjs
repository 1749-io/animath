import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const executablePath = process.env.CHROMIUM;
const url = process.env.GAME_URL || pathToFileURL(resolve('docs/index.html')).href;
const browser = await chromium.launch({ executablePath, args: ['--enable-unsafe-swiftshader'] });
const errors = [];
try {
	const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, hasTouch: true });
	page.on('pageerror', (e) => errors.push(String(e)));
	page.on('request', (r) => {
		if (!r.url().startsWith('data:') && r.url() !== url && !r.url().endsWith('/favicon.ico'))
			errors.push(r.url());
	});
	page.setDefaultTimeout(10000);
	const el = (selector) => page.locator(selector);
	const tap = (selector) => el(selector).first().tap();
	async function shot(name) {
		if (process.env.SHOTS)
			await page.screenshot({ path: resolve(process.env.SHOTS, name + '.png') });
	}
	async function checkFit() {
		const cropped = await page.evaluate(() =>
			Array.from(document.querySelectorAll('dialog[open] button,dialog[open] h2,.puzzle'))
				.filter((n) => {
					const box = n.getBoundingClientRect();
					return box.x < 0 || box.y < 0 || box.bottom > innerHeight || box.right > innerWidth;
				})
				.map((n) => n.className)
		);
		assert.deepEqual(cropped, [], JSON.stringify({ size: page.viewportSize(), cropped }));
	}
	await page.goto(url);
	await el('.pinface').first().waitFor();
	assert.equal(await el('.flat').count(), 0, '3D renderer did not start');
	await tap('#sound');
	await tap('.pin');
	await el('.quiz').waitFor();
	await tap('.apple');
	await tap('.apple');
	assert.equal(await el('.counted').count(), 1);
	const number = await el('.apple').count();
	await tap('.answer:not([data-n="' + number + '"])');
	assert.equal(await el('.filled').count(), 0);
	assert.equal(await el('.answer:disabled').count(), 1);
	await tap('[data-n="' + number + '"]');
	await el('.next').waitFor();
	assert.equal(
		parseInt((await el('#heading').innerText()).match(/\d+/)[0]) + 1,
		await el('.apple').count()
	);
	await checkFit();
	await shot('next');
	await page.reload();
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await tap('.pin');
	await el('.next').waitFor();
	assert.equal(await el('.filled').count(), 1);
	await page.keyboard.press(String(await el('.apple').count()));
	await el('#result').waitFor();
	const groups = await el('.fruit').evaluateAll((items) => items.map((n) => n.children.length));
	const sum = groups[0] + groups[1];
	assert.ok(sum <= 5);
	assert.equal(await el('.part b').innerText(), groups.join(' + ') + ' = ?');
	await shot('sum');
	await tap('[data-n="' + sum + '"]');
	assert.equal(await el('#result').innerText(), String(sum));
	await el('.won').waitFor();
	await shot('won');
	await tap('.go');
	assert.equal(await el('#book b').innerText(), '1/6');
	await tap('#book');
	assert.equal(await el('.selected').count(), 1);
	await tap('.selected');
	await tap('#settings');
	await tap('[data-value="10"]');
	await tap('[data-value="Add"]');
	await shot('parents');
	await tap('.go');
	await page.reload();
	await tap('#settings');
	assert.equal(await el('[data-value="Add"]').getAttribute('aria-pressed'), 'true');
	assert.equal(await el('[data-value="10"]').getAttribute('aria-pressed'), 'true');
	await page.keyboard.press('Escape');
	await tap('#hint');
	await el('#result').waitFor();
	for (const [width, height] of [
		[1024, 768],
		[390, 844],
		[320, 568],
		[844, 390],
		[667, 375],
		[568, 320]
	]) {
		await page.setViewportSize({ width, height });
		await checkFit();
		if (width === 390 || width === 667) await shot('sum' + width);
	}
	await tap('.exit');
	await page.setViewportSize({ width: 1280, height: 720 });
	await tap('#hint');
	await tap('[data-n="' + (await el('.apple').count()) + '"]');
	await tap('.exit');
	await page.waitForTimeout(1660);
	assert.equal(await el('dialog[open]').count(), 0);
	assert.deepEqual(errors, []);
	console.log(
		'Passed walking, touch, keyboard, counting, retry, next, addition, reward, reload, preferences, layout and close during feedback.'
	);
} finally {
	await browser.close();
}
