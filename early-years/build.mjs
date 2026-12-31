import { fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildSync } from '../packages/server/node_modules/esbuild/lib/main.js';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read = (p) => readFileSync(p, 'utf8').replaceAll('\r\n', '\n');
const libs = '../packages/client/node_modules';
const font = libs + '/@fontsource/nunito';
const face = readFileSync(font + '/files/nunito-latin-900-normal.woff2').toString('base64');
const licence = [libs + '/three/LICENSE', font + '/LICENSE'].map(read).join('\n');
const bundle = buildSync({
	absWorkingDir: process.cwd(),
	entryPoints: ['./app.ts'],
	nodePaths: [resolve(libs)],
	target: 'safari15',
	// Keep multi-line shader strings escaped in the generated HTML.
	supported: { 'template-literal': false },
	tsconfigRaw: {},
	format: 'iife',
	bundle: true,
	minify: true,
	write: false,
	legalComments: 'none'
}).outputFiles[0].text;
const styles = read('ui.css').replace('FONT_DATA', face);
const html = read('page.html')
	.replace('/* styles */', () => styles)
	.replace('/* game */', () => bundle);
mkdirSync('../docs', { recursive: true });
writeFileSync(
	'../docs/index.html',
	html + '\n<!-- Third-party notices\n' + licence.replaceAll('--', '- -') + '\n-->\n'
);
