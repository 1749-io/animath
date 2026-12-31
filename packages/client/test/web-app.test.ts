import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import { runsAsWebApp } from '../src/account/web-app';

afterEach(() => vi.unstubAllGlobals());

it('launches inside the Pages project even when saved from a preview link', () => {
	const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
	expect(html).toContain('rel="manifest" href="/animath.webmanifest"');
	expect(html).toContain('name="apple-mobile-web-app-capable" content="yes"');
	const manifest = JSON.parse(
		readFileSync(new URL('../public/animath.webmanifest', import.meta.url), 'utf8')
	);
	const root = 'https://1749-io.github.io/animath/';
	const url = new URL('animath.webmanifest', root);
	for (const field of ['start_url', 'scope', 'id']) {
		expect(new URL(manifest[field], url).href).toBe(root);
	}
	expect(new URL(manifest.icons[0].src, url).href).toBe(root + 'apple-touch-icon.png');
	expect(manifest.display).toBe('fullscreen');
});

it('only offers Home Screen instructions in a browser tab', () => {
	vi.stubGlobal('navigator', { standalone: true });
	expect(runsAsWebApp()).toBe(true);
	vi.stubGlobal('navigator', { standalone: false });
	for (const mode of ['browser', 'standalone', 'fullscreen']) {
		vi.stubGlobal('window', {
			matchMedia: (query: string) => ({ matches: query.includes(`(display-mode: ${mode})`) })
		});
		expect(runsAsWebApp()).toBe(mode !== 'browser');
	}
});
