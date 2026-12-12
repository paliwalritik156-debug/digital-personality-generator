// Validation and merging for the opt-in "sync my check-ins and journal" feature.
// Keys mirror the browser's localStorage: pq_ci, pq_jr, pq_dc, pq_dcn, pq_hist.
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const KEYS = ['pq_ci', 'pq_jr', 'pq_dc', 'pq_dcn', 'pq_hist'];
const str = (v, n) => String(v == null ? '' : v).slice(0, n);

function cleanCi(o) {
  const out = {};
  if (!o || typeof o !== 'object' || Array.isArray(o)) return out;
  Object.keys(o).forEach((k) => { const v = Math.round(Number(o[k])); if (DAY.test(k) && v >= 1 && v <= 5) out[k] = v; });
  const keys = Object.keys(out).sort();
  if (keys.length > 800) keys.slice(0, keys.length - 800).forEach((k) => delete out[k]);
  return out;
}
function cleanJr(a) {
  if (!Array.isArray(a)) return [];
  return a.map((e) => ({ t: Math.round(Number(e && e.t)) || 0, x: str(e && e.x, 2000), r: str(e && e.r, 800) }))
    .filter((e) => e.t > 0 && e.x).sort((p, q) => p.t - q.t).slice(-300);
}
function cleanHist(a) {
  if (!Array.isArray(a)) return [];
  return a.map((e) => ({ k: str(e && e.k, 80), t: Math.round(Number(e && e.t)) || 0, s: Array.isArray(e && e.s) ? e.s.slice(0, 5).map((n) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)))) : [], type: str(e && e.type, 60) }))
    .filter((e) => e.k && e.t > 0 && e.s.length === 5).sort((p, q) => p.t - q.t).slice(-20);
}
function clean(d) {
  d = d || {};
  return {
    pq_ci: cleanCi(d.pq_ci),
    pq_jr: cleanJr(d.pq_jr),
    pq_dc: DAY.test(String(d.pq_dc || '')) ? String(d.pq_dc) : '',
    pq_dcn: Math.max(0, Math.min(100000, Math.round(Number(d.pq_dcn)) || 0)),
    pq_hist: cleanHist(d.pq_hist),
  };
}
// base = what is stored, inc = what the device sent. `replace` lists keys where the device's copy wins
// (used when the user deleted something on purpose).
function merge(base, inc, replace) {
  const b = clean(base), i = clean(inc), rep = new Set(Array.isArray(replace) ? replace : []);
  const out = {};
  out.pq_ci = rep.has('pq_ci') ? i.pq_ci : Object.assign({}, b.pq_ci, i.pq_ci);
  if (rep.has('pq_jr')) out.pq_jr = i.pq_jr;
  else { const m = new Map(); b.pq_jr.concat(i.pq_jr).forEach((e) => m.set(e.t + '|' + e.x.slice(0, 40), e)); out.pq_jr = Array.from(m.values()).sort((p, q) => p.t - q.t).slice(-300); }
  out.pq_dc = rep.has('pq_dc') ? i.pq_dc : (b.pq_dc > i.pq_dc ? b.pq_dc : i.pq_dc);
  out.pq_dcn = rep.has('pq_dcn') ? i.pq_dcn : Math.max(b.pq_dcn, i.pq_dcn);
  if (rep.has('pq_hist')) out.pq_hist = i.pq_hist;
  else { const m = new Map(); b.pq_hist.concat(i.pq_hist).forEach((e) => m.set(e.k, e)); out.pq_hist = Array.from(m.values()).sort((p, q) => p.t - q.t).slice(-20); }
  return clean(out);
}
module.exports = { KEYS, clean, merge };
