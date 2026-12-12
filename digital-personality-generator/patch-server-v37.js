// Adds the v37 routes to server.js. Safe to run twice. Usage: node patch-server-v37.js .
const fs = require('fs');
const path = require('path');
const f = path.join(process.argv[2] || '.', 'server.js');
let s = fs.readFileSync(f, 'utf8');
const apiLine = "app.use('/api', require('./backend/routes/results'));";
const catchAll = "app.get('*', (req, res) => {";
if (!s.includes(apiLine) || !s.includes(catchAll)) { console.error('Could not find the expected lines in server.js. Nothing changed.'); process.exit(1); }
// The friend-invite and voice routes exist in the repo but were never mounted in server.js. Mount them too.
if (!s.includes('routes/invite')) s = s.replace(apiLine, "app.use('/api/invite', require('./backend/routes/invite'));\n" + apiLine);
if (!s.includes('routes/tts')) s = s.replace(apiLine, "app.use('/api/tts', require('./backend/routes/tts'));\n" + apiLine);
if (!s.includes("'/c/:code'")) s = s.replace(catchAll, `// Friend invite page with a personal link preview
const _invHtml = (() => { let c = null; return () => { if (!c) { try { c = require('fs').readFileSync(path.join(__dirname, 'frontend', 'index.html'), 'utf8'); } catch (e) { c = ''; } } return c; }; })();
app.get('/c/:code', require('./backend/controllers/inviteController').invitePage(_invHtml));

` + catchAll);
if (!s.includes('routes/v37')) s = s.replace(apiLine, "app.use('/api', require('./backend/routes/v37'));\n" + apiLine);
if (!s.includes('utils/seoPages')) {
  const add = `// v37: crawlable archetype pages, sitemap, share images, group room page
require('./utils/seoPages').mount(app);
const _roomHtml = (() => { let c = null; return () => { if (!c) { try { c = require('fs').readFileSync(path.join(__dirname, 'frontend', 'index.html'), 'utf8'); } catch (e) { c = ''; } } return c; }; })();
app.get('/r/:code', require('./backend/controllers/v37Controller').roomPage(_roomHtml));
require('./backend/controllers/v37Controller').startWeeklyTimer();

`;
  s = s.replace(catchAll, add + catchAll);
}
fs.writeFileSync(f, s);
console.log('server.js patched for v37.');
