const T = ['openness', 'conscientiousness', 'extraversion', 'agreeableness', 'neuroticism'];
const LABEL = {
  openness: ['Most curious', 'Most grounded'], conscientiousness: ['Most organised', 'Most spontaneous'],
  extraversion: ['Most social', 'Most reserved'], agreeableness: ['Kindest', 'Most direct'], neuroticism: ['Most sensitive', 'Calmest'],
};
function matchOf(a, b) { let s = 0; T.forEach((t) => { s += Math.abs((a[t] || 0) - (b[t] || 0)); }); return Math.max(0, Math.min(100, Math.round(100 - s / T.length))); }
function insights(members) {
  const m = members.filter((x) => x && x.scores);
  const avg = {}; T.forEach((t) => { avg[t] = m.length ? Math.round(m.reduce((s, x) => s + (x.scores[t] || 0), 0) / m.length) : 0; });
  const supers = [];
  if (m.length >= 2) {
    T.forEach((t) => {
      const sorted = m.slice().sort((a, b) => (b.scores[t] || 0) - (a.scores[t] || 0));
      const hi = sorted[0], lo = sorted[sorted.length - 1];
      if ((hi.scores[t] || 0) - (lo.scores[t] || 0) >= 8) {
        supers.push({ trait: t, label: LABEL[t][0], name: hi.name, value: hi.scores[t] });
        supers.push({ trait: t, label: LABEL[t][1], name: lo.name, value: lo.scores[t], low: true });
      }
    });
  }
  const pairs = [];
  for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) pairs.push({ a: m[i].name, b: m[j].name, match: matchOf(m[i].scores, m[j].scores) });
  pairs.sort((p, q) => q.match - p.match);
  const strongest = T.slice().sort((a, b) => avg[b] - avg[a])[0];
  return {
    average: avg, superlatives: supers, pairs,
    closest: pairs[0] || null, furthest: pairs.length > 1 ? pairs[pairs.length - 1] : null,
    vibe: m.length < 2 ? 'Waiting for friends to join.' : ({
      openness: 'A curious group. Ideas will never run out.', conscientiousness: 'A reliable group. Things actually get done.',
      extraversion: 'A lively group. Quiet moments are rare.', agreeableness: 'A warm group. Everyone feels welcome.',
      neuroticism: 'A sensitive group. Check in on each other often.',
    })[strongest],
  };
}
module.exports = { insights, matchOf, T };
