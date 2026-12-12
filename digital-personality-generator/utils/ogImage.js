// Share-preview images (PNG) for archetype pages. @resvg/resvg-js is optional: if it is not installed
// the route answers 404 and the site keeps working with the static og.jpg.
const path = require('path');
const { ARCHETYPES, bySlug } = require('./archetypes');
let Resvg = null;
try { Resvg = require('@resvg/resvg-js').Resvg; } catch (e) { Resvg = null; }
const FONTS = [path.join(__dirname, 'fonts', 'sg-500.ttf'), path.join(__dirname, 'fonts', 'sg-700.ttf')];
const cache = new Map();
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function wrap(text, max) {
  const out = []; let line = '';
  String(text).split(/\s+/).forEach((w) => {
    if ((line + ' ' + w).trim().length > max) { out.push(line); line = w; } else line = (line + ' ' + w).trim();
  });
  if (line) out.push(line);
  return out.slice(0, 3);
}
function radar(v, cx, cy, R) {
  const pt = (i, val) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return [cx + Math.cos(a) * R * val / 100, cy + Math.sin(a) * R * val / 100]; };
  const ring = (g) => v.map((_, i) => pt(i, g).map((n) => n.toFixed(1)).join(',')).join(' ');
  const shape = v.map((x, i) => pt(i, x).map((n) => n.toFixed(1)).join(',')).join(' ');
  const spokes = v.map((_, i) => { const p = pt(i, 100); return `<line x1="${cx}" y1="${cy}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}" stroke="rgba(255,255,255,.12)"/>`; }).join('');
  return [25, 50, 75, 100].map((g) => `<polygon points="${ring(g)}" fill="none" stroke="rgba(255,255,255,.14)"/>`).join('') + spokes +
    `<polygon points="${shape}" fill="url(#rg)" fill-opacity=".45" stroke="#a78bfa" stroke-width="3" stroke-linejoin="round"/>` +
    v.map((x, i) => { const p = pt(i, x); return `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="6" fill="#22d3ee"/>`; }).join('');
}
function svgFor(a) {
  const lines = wrap(a ? a.tag : 'Take a free 3-minute Big Five test and meet your archetype.', 34);
  const title = a ? a.name : 'Find your personality archetype';
  const tsize = title.length > 24 ? 62 : 72;
  const v = a ? a.v : [80, 60, 70, 65, 40];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" font-family="Space Grotesk">
<defs><radialGradient id="bg" cx="25%" cy="20%" r="95%"><stop offset="0" stop-color="#2a1d62"/><stop offset=".55" stop-color="#110c2c"/><stop offset="1" stop-color="#06050f"/></radialGradient>
<linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#22d3ee"/></linearGradient>
<linearGradient id="tx" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c4b5fd"/><stop offset="1" stop-color="#67e8f9"/></linearGradient>
<radialGradient id="gl" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#8b5cf6" stop-opacity=".45"/><stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/></radialGradient></defs>
<rect width="1200" height="630" fill="url(#bg)"/>
<circle cx="900" cy="315" r="300" fill="url(#gl)"/>
${radar(v, 900, 315, 190)}
<text x="70" y="96" font-size="26" font-weight="700" fill="#a78bfa" letter-spacing="6">PERSONAIQ</text>
<text x="70" y="250" font-size="${tsize}" font-weight="700" fill="url(#tx)">${esc(title)}</text>
${lines.map((l, i) => `<text x="70" y="${322 + i * 46}" font-size="34" font-weight="500" fill="#e5e1ff">${esc(l)}</text>`).join('')}
<rect x="70" y="500" width="360" height="62" rx="31" fill="url(#rg)"/>
<text x="250" y="541" font-size="26" font-weight="700" fill="#fff" text-anchor="middle">Find your type, free</text>
<text x="70" y="598" font-size="22" fill="#8f87c9">digital-personality-generator.onrender.com</text>
</svg>`;
}
function render(slug) {
  if (!Resvg) return null;
  const key = slug || 'default';
  if (cache.has(key)) return cache.get(key);
  const a = slug && slug !== 'default' ? bySlug(slug) : null;
  if (slug && slug !== 'default' && !a) return null;
  const png = new Resvg(svgFor(a), { font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: 'Space Grotesk' }, fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  cache.set(key, png);
  return png;
}
module.exports = { render, available: () => !!Resvg, slugs: () => ARCHETYPES.map((a) => a.slug) };
