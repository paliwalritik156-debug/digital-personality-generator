// Server-rendered, crawlable pages: /types, /type/:slug, /sitemap.xml, /robots.txt, /og/:slug.png
const { ARCHETYPES, TRAITS, band, similar, bySlug } = require('./archetypes');
const og = require('./ogImage');
const SITE = () => (process.env.SITE_URL || 'https://digital-personality-generator.onrender.com').replace(/\/$/, '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const CSS = `*{box-sizing:border-box}body{margin:0;font-family:'Space Grotesk',system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#07050f;color:#e9e6ff;line-height:1.65}
a{color:#a78bfa}.w{max-width:820px;margin:0 auto;padding:28px 20px 80px}.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:34px}
.logo{font-weight:700;letter-spacing:.14em;color:#a78bfa;text-decoration:none}.cta{background:linear-gradient(135deg,#8b5cf6,#06b6d4);color:#fff!important;text-decoration:none;padding:11px 22px;border-radius:30px;font-weight:600;display:inline-block}
h1{font-size:clamp(2rem,6vw,3.2rem);line-height:1.1;margin:.1em 0 .2em;background:linear-gradient(90deg,#c4b5fd,#67e8f9);-webkit-background-clip:text;background-clip:text;color:transparent}
.tag{font-size:1.2rem;color:#cfc8ff;margin:0 0 22px}h2{font-size:1.25rem;margin:34px 0 10px;color:#fff}
.card{background:rgba(255,255,255,.04);border:1px solid rgba(167,139,250,.22);border-radius:16px;padding:18px 20px;margin:12px 0}
ul{padding-left:20px;margin:6px 0}li{margin:5px 0}.bars{display:grid;gap:10px}.b{display:grid;grid-template-columns:150px 1fr 90px;gap:12px;align-items:center;font-size:.92rem}
.b div{height:8px;border-radius:8px;background:rgba(255,255,255,.1);overflow:hidden}.b i{display:block;height:100%;background:linear-gradient(90deg,#8b5cf6,#22d3ee)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}.grid a{display:block;text-decoration:none;color:inherit}.grid .card h3{margin:0 0 6px;color:#fff;font-size:1.05rem}.grid .card p{margin:0;font-size:.9rem;color:#bdb6ee}
.note{font-size:.85rem;color:#8f87c9;margin-top:34px}footer{margin-top:46px;font-size:.85rem;color:#8f87c9}
@media(max-width:560px){.b{grid-template-columns:110px 1fr 70px;font-size:.84rem}}`;

function shell({ title, desc, path, image, body, ld }) {
  const url = SITE() + path;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}">
<meta property="og:type" content="article"><meta property="og:site_name" content="PersonaIQ"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${image}">
<meta name="theme-color" content="#07050f"><link rel="icon" href="/icons/icon-192.png">
${ld ? '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>' : ''}
<style>${CSS}</style></head><body><div class="w"><div class="top"><a class="logo" href="/">PERSONAIQ</a><a class="cta" href="/">Take the free test</a></div>${body}
<footer>PersonaIQ is a free Big Five personality test. Archetypes are a playful lens on your scores, not a medical or clinical diagnosis. <a href="/types">All 12 archetypes</a> · <a href="/">Home</a></footer></div></body></html>`;
}

function typePage(a) {
  const ogImg = og.available() ? `${SITE()}/og/${a.slug}.png` : `${SITE()}/og.jpg?v=1`;
  const bars = a.v.map((x, i) => `<div class="b"><span>${TRAITS[i]}</span><div><i style="width:${x}%"></i></div><span>${band(x)}</span></div>`).join('');
  const sim = similar(a, 3).map((s) => `<a href="/type/${s.slug}"><div class="card"><h3>${esc(s.name)}</h3><p>${esc(s.tag)}</p></div></a>`).join('');
  const li = (arr) => '<ul>' + arr.map((x) => `<li>${esc(x)}</li>`).join('') + '</ul>';
  const title = `${a.name}: personality archetype, strengths and growth | PersonaIQ`;
  const desc = `${a.tag} Learn the strengths, blind spots, best-fit work and growth tips of ${a.name}, then take the free 3-minute Big Five test to see if it is you.`;
  const body = `<p style="margin:0;color:#a78bfa;letter-spacing:.2em;font-size:.8rem">PERSONALITY ARCHETYPE</p><h1>${esc(a.name)}</h1><p class="tag">${esc(a.tag)}</p>
<div class="card"><p style="margin:0">${esc(a.intro)}</p></div>
<h2>Typical Big Five profile</h2><div class="card bars">${bars}</div>
<h2>Strengths</h2><div class="card">${li(a.strengths)}</div>
<h2>Blind spots</h2><div class="card">${li(a.blind)}</div>
<h2>At work</h2><div class="card"><p style="margin:0">${esc(a.work)}</p></div>
<h2>In relationships</h2><div class="card"><p style="margin:0">${esc(a.love)}</p></div>
<h2>How to grow</h2><div class="card">${li(a.grow)}</div>
<h2>Is this you?</h2><div class="card"><p style="margin:0 0 14px">Your real result comes from your own answers. PersonaIQ asks 25 questions, shows your five trait scores and tells you which of the 12 archetypes you are closest to.</p><a class="cta" href="/">Find my archetype</a></div>
<h2>Similar archetypes</h2><div class="grid">${sim}</div>
<p class="note">Based on the Big Five (OCEAN) model. Typical profile values are illustrative, and most people are a blend of several archetypes.</p>`;
  const ld = { '@context': 'https://schema.org', '@type': 'Article', headline: a.name + ': personality archetype', description: desc, image: ogImg, mainEntityOfPage: SITE() + '/type/' + a.slug, author: { '@type': 'Organization', name: 'PersonaIQ' }, publisher: { '@type': 'Organization', name: 'PersonaIQ' } };
  return shell({ title, desc, path: '/type/' + a.slug, image: ogImg, body, ld });
}
function indexPage() {
  const cards = ARCHETYPES.map((a) => `<a href="/type/${a.slug}"><div class="card"><h3>${esc(a.name)}</h3><p>${esc(a.tag)}</p></div></a>`).join('');
  const body = `<p style="margin:0;color:#a78bfa;letter-spacing:.2em;font-size:.8rem">PERSONAIQ GUIDE</p><h1>The 12 personality archetypes</h1><p class="tag">Twelve plain-English portraits built on the Big Five. Find the one that sounds like you, then confirm it with the free test.</p><div class="grid">${cards}</div>`;
  return shell({ title: 'The 12 personality archetypes (Big Five) | PersonaIQ', desc: 'Explore 12 personality archetypes based on the Big Five: strengths, blind spots, work and relationships. Then take the free 3-minute test.', path: '/types', image: og.available() ? SITE() + '/og/default.png' : SITE() + '/og.jpg?v=1', body });
}
function sitemap() {
  const urls = ['/', '/types'].concat(ARCHETYPES.map((a) => '/type/' + a.slug));
  return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls.map((u) => `<url><loc>${SITE()}${u}</loc></url>`).join('') + '</urlset>';
}

function mount(app) {
  app.get('/types', (req, res) => res.set('Cache-Control', 'public, max-age=3600').type('html').send(indexPage()));
  app.get('/type/:slug', (req, res, next) => {
    const a = bySlug(req.params.slug);
    if (!a) return next();
    res.set('Cache-Control', 'public, max-age=3600').type('html').send(typePage(a));
  });
  app.get('/sitemap.xml', (req, res) => res.set('Cache-Control', 'public, max-age=3600').type('application/xml').send(sitemap()));
  app.get('/robots.txt', (req, res) => res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${SITE()}/sitemap.xml\n`));
  app.get('/og/:name.png', (req, res, next) => {
    let png = null;
    try { png = og.render(req.params.name); } catch (e) { console.error('og render:', e.message); }
    if (!png) return next();
    res.set('Cache-Control', 'public, max-age=86400').type('png').send(png);
  });
}
module.exports = { mount, typePage, indexPage, sitemap };
