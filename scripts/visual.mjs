import {readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';

const stylesheet = new URL('../site/visual-t22.css', import.meta.url);
const existingStyle = /<style\b[^>]*\sid=["']visual-t22["'][^>]*>[\s\S]*?<\/style>/gi;

export async function applyVisual(dist, routes) {
  const source = await readFile(stylesheet, 'utf8');
  const css = source.replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;>])\s*/g, '$1')
    .trim();
  const style = `<style id="visual-t22">${css}</style>`;

  for (const route of routes) {
    const file = path.join(dist, route === '/' ? 'index.html' : route.slice(1) + '.html');
    const html = await readFile(file, 'utf8');
    if (!html.includes('</head>')) throw new Error(`Missing </head> in ${file}`);
    const updated = html.replace(existingStyle, '').replace('</head>', () => style + '</head>');
    if (updated !== html) await writeFile(file, updated);
  }
}
