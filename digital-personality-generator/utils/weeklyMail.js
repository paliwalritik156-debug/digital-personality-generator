const crypto = require('crypto');
const SITE = () => (process.env.SITE_URL || 'https://digital-personality-generator.onrender.com').replace(/\/$/, '');
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const EMO = ['', '😞', '🙁', '😐', '🙂', '🤩'];
const DAYN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function token(userId) { return crypto.createHmac('sha256', process.env.JWT_SECRET || 'dev').update(String(userId)).digest('hex').slice(0, 24); }
function tokenOk(userId, t) { try { const a = Buffer.from(token(userId)), b = Buffer.from(String(t || '')); return a.length === b.length && crypto.timingSafeEqual(a, b); } catch (e) { return false; } }
function key(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

function weekOf(ci, now) {
  const days = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(now.getTime() - i * 86400000); const m = (ci || {})[key(d)] || 0; days.push({ d, m, n: DAYN[d.getDay()] }); }
  const logged = days.filter((x) => x.m);
  const avg = logged.length ? logged.reduce((s, x) => s + x.m, 0) / logged.length : 0;
  const best = logged.slice().sort((a, b) => b.m - a.m)[0] || null;
  let wx = 'No check-ins yet';
  if (logged.length) wx = avg >= 4.2 ? 'Sunny' : avg >= 3.4 ? 'Mostly clear' : avg >= 2.6 ? 'Partly cloudy' : avg >= 1.8 ? 'Overcast' : 'Stormy';
  return { days, logged: logged.length, avg, best, wx };
}
const TIP = {
  openness: 'Try one thing this week you have never done before, even something small.',
  conscientiousness: 'Pick your single most important task tomorrow and do it first.',
  extraversion: 'Reach out to one person you have been meaning to talk to.',
  agreeableness: 'Do one quiet favour for someone and do not mention it.',
  neuroticism: 'Take ten minutes for a walk or slow breathing on your busiest day.',
};
function dominant(scores) { let b = 'openness', v = -1; Object.keys(TIP).forEach((t) => { const x = Number(scores && scores[t]) || 0; if (x > v) { v = x; b = t; } }); return b; }

function build({ user, result, ci, now }) {
  now = now || new Date();
  const first = String((user && user.name) || 'there').trim().split(/\s+/)[0].slice(0, 30);
  const w = weekOf(ci, now);
  const tip = TIP[dominant(result && result.scores)];
  const unsub = `${SITE()}/api/weekly/unsub?u=${user._id}&t=${token(user._id)}`;
  const dots = w.days.map((x) => `<td style="text-align:center;padding:4px"><div style="font-size:22px">${x.m ? EMO[x.m] : '·'}</div><div style="font-size:11px;color:#888">${x.n}</div></td>`).join('');
  const line = w.logged
    ? `You checked in ${w.logged} of 7 days. Average mood ${w.avg.toFixed(1)} out of 5${w.best ? ', best day ' + DAYN[w.best.d.getDay()] : ''}.`
    : 'You have not checked in this week. One tap a day builds your personal constellation.';
  const subject = w.logged ? `Your week: ${w.wx.toLowerCase()}, ${first}` : `A small nudge for your week, ${first}`;
  const html = `<div style="max-width:520px;margin:20px auto;font-family:Arial,sans-serif;background:#fff;border:1px solid #eee;border-radius:16px;overflow:hidden">
<div style="background:linear-gradient(135deg,#1a1a2e,#2d2b55);padding:26px;text-align:center"><div style="color:#a5b4fc;font-size:12px;letter-spacing:.2em">PERSONAIQ WEEKLY</div><h1 style="color:#fff;font-size:22px;margin:8px 0 0">Your week: ${esc(w.wx)}</h1></div>
<div style="padding:24px"><p style="color:#333;font-size:15px;margin:0 0 14px">Hi ${esc(first)}, ${esc(line)}</p>
<table style="width:100%;border-collapse:collapse;margin:8px 0 18px"><tr>${dots}</tr></table>
${result && result.personalityType ? `<p style="color:#555;font-size:14px;margin:0 0 6px">Your type: <strong>${esc(String(result.personalityType).replace(/[^\x00-\x7F]/g, '').trim())}</strong></p>` : ''}
<div style="background:#f8f8fc;border-left:3px solid #8B5CF6;border-radius:8px;padding:14px;color:#333;font-size:14px;margin:12px 0 20px"><strong>One idea for this week:</strong><br>${esc(tip)}</div>
<div style="text-align:center"><a href="${SITE()}" style="background:#8B5CF6;color:#fff;text-decoration:none;padding:12px 26px;border-radius:24px;font-weight:bold;font-size:14px;display:inline-block">Open PersonaIQ</a></div></div>
<div style="padding:14px 24px;background:#fafafa;color:#999;font-size:12px;text-align:center">You get this because you turned on the weekly email. <a href="${unsub}" style="color:#8B5CF6">Unsubscribe</a></div></div>`;
  const text = `Your week: ${w.wx}\n${line}\nIdea for this week: ${tip}\nOpen PersonaIQ: ${SITE()}\nUnsubscribe: ${unsub}`;
  return { subject, html, text };
}
module.exports = { build, token, tokenOk, weekOf };
