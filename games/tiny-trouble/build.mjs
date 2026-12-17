import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';

const standalone = process.argv.includes('--standalone');
const scripts = [
  'base', 'audio', 'art', 'scenery', 'decor', 'special', 'actions', 'special-art',
  'challenges', 'world', 'buddy', 'buddy-art', 'play', 'draw', 'network', standalone ? 'relay' : 'rooms',
  'menu', 'dialog', 'events',
];
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const source = scripts.map(name => read(`src/${name}.js`)).join('\n;\n');
new Function("'use strict';\n" + source); // Syntax check before replacing a playable build.
const social = standalone ? '' : `<link rel="canonical" href="https://ryanhughes.me/games/tiny-trouble/">
<meta property="og:title" content="Tiny Trouble">
<meta property="og:type" content="website">
<meta property="og:url" content="https://ryanhughes.me/games/tiny-trouble/">
<meta property="og:image" content="https://ryanhughes.me/images/games/tiny-trouble.png">
<meta property="og:image:alt" content="Eight tiny pets in a snowy village under the Tiny Trouble title.">
<meta name="twitter:card" content="summary_large_image">`;
const html = read('shell.html').replace('<!--social-->', social).replace('/*game*/', () => source);
if (standalone) mkdirSync(new URL('dist/', import.meta.url), { recursive: true });
writeFileSync(new URL(standalone ? 'dist/index.html' : 'index.html', import.meta.url), html);
