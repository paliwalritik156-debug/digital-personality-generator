const crypto = require('crypto');
const Invite = require('../models/Invite');
const Result = require('../models/Result');

const TRAITS = ['openness', 'conscientiousness', 'extraversion', 'agreeableness', 'neuroticism'];

function firstName(u) {
  const n = String((u && u.name) || '').trim().split(/\s+/)[0] || 'A friend';
  return n.slice(0, 30).replace(/[<>]/g, '');
}
function pick(scores) {
  const o = {};
  TRAITS.forEach((t) => { o[t] = Math.round(Number(scores && scores[t]) || 0); });
  return o;
}
function matchOf(a, b) {
  const per = {};
  let sum = 0;
  TRAITS.forEach((t) => { const d = Math.abs(a[t] - b[t]); per[t] = 100 - d; sum += d; });
  return { match: Math.max(0, Math.min(100, Math.round(100 - sum / TRAITS.length))), per };
}
async function resultFor(userId, sessionId) {
  if (sessionId) {
    const r = await Result.findOne({ sessionId: String(sessionId), userId });
    if (r) return r;
  }
  return Result.findOne({ userId }).sort({ completedAt: -1 });
}
function validCode(c) { return /^[a-f0-9]{8}$/.test(String(c || '')); }

exports.createInvite = async (req, res) => {
  try {
    const result = await resultFor(req.user._id, req.body && req.body.sessionId);
    if (!result) return res.status(404).json({ success: false, message: 'Complete a test first, then invite a friend.' });
    let inv = await Invite.findOne({ ownerId: req.user._id, sessionId: result.sessionId });
    if (!inv) {
      inv = await Invite.create({
        code: crypto.randomBytes(4).toString('hex'),
        ownerId: req.user._id,
        ownerName: firstName(req.user),
        sessionId: result.sessionId,
        personalityType: result.personalityType,
        scores: pick(result.scores),
      });
    }
    res.json({ success: true, code: inv.code, path: '/c/' + inv.code });
  } catch (e) {
    console.error('createInvite:', e.message);
    res.status(500).json({ success: false, message: 'Could not create invite.' });
  }
};

// Public: only the name and type, never the scores, until the friend finishes.
exports.getInvite = async (req, res) => {
  try {
    if (!validCode(req.params.code)) return res.status(404).json({ success: false, message: 'Invite not found.' });
    const inv = await Invite.findOne({ code: req.params.code }).select('ownerName personalityType');
    if (!inv) return res.status(404).json({ success: false, message: 'Invite not found.' });
    res.json({ success: true, ownerName: inv.ownerName });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Could not load invite.' });
  }
};

exports.joinInvite = async (req, res) => {
  try {
    if (!validCode(req.params.code)) return res.status(404).json({ success: false, message: 'Invite not found.' });
    const inv = await Invite.findOne({ code: req.params.code });
    if (!inv) return res.status(404).json({ success: false, message: 'Invite not found.' });
    if (String(inv.ownerId) === String(req.user._id)) return res.status(400).json({ success: false, message: 'This is your own invite link. Send it to a friend.' });
    const result = await resultFor(req.user._id, req.body && req.body.sessionId);
    if (!result) return res.status(404).json({ success: false, message: 'Complete the test first.' });
    const mine = pick(result.scores), theirs = pick(inv.scores);
    const { match, per } = matchOf(theirs, mine);
    const entry = { userId: req.user._id, name: firstName(req.user), personalityType: result.personalityType, scores: mine, match, at: new Date() };
    const i = inv.joins.findIndex((j) => String(j.userId) === String(req.user._id));
    if (i >= 0) inv.joins[i] = entry; else inv.joins.push(entry);
    if (inv.joins.length > 50) inv.joins = inv.joins.slice(-50);
    await inv.save();
    res.json({ success: true, match, perTrait: per, owner: { name: inv.ownerName, type: inv.personalityType, scores: theirs }, friend: { name: entry.name, type: entry.personalityType, scores: mine } });
  } catch (e) {
    console.error('joinInvite:', e.message);
    res.status(500).json({ success: false, message: 'Could not compare right now.' });
  }
};

exports.myInvites = async (req, res) => {
  try {
    const invs = await Invite.find({ ownerId: req.user._id }).sort({ createdAt: -1 }).limit(20);
    const list = [];
    invs.forEach((inv) => {
      const mine = pick(inv.scores);
      (inv.joins || []).forEach((j) => {
        const { per } = matchOf(mine, pick(j.scores));
        list.push({ code: inv.code, name: j.name, type: j.personalityType, match: j.match, perTrait: per, owner: { name: inv.ownerName, type: inv.personalityType, scores: mine }, friend: { name: j.name, type: j.personalityType, scores: pick(j.scores) }, at: j.at });
      });
    });
    list.sort((a, b) => new Date(b.at) - new Date(a.at));
    res.json({ success: true, compares: list.slice(0, 30), invites: invs.map((i) => ({ code: i.code, joins: (i.joins || []).length })) });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Could not load friend matches.' });
  }
};

// HTML for /c/:code with a personal link preview (name in title). Falls back to the plain page.
exports.invitePage = (indexHtml) => async (req, res, next) => {
  try {
    let html = indexHtml();
    if (!html) return next();
    let name = null;
    if (validCode(req.params.code)) {
      const inv = await Invite.findOne({ code: req.params.code }).select('ownerName');
      if (inv) name = inv.ownerName;
    }
    if (name) {
      const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
      const title = esc(name) + ' invited you to compare personalities';
      const desc = 'Take the 25-question Big Five test on PersonaIQ and see how your personality matches ' + esc(name) + '. Free and takes about 3 minutes.';
      html = html
        .replace(/(<meta property="og:title" content=")[^"]*(")/, '$1' + title + '$2')
        .replace(/(<meta property="og:description" content=")[^"]*(")/, '$1' + desc + '$2')
        .replace(/(<meta property="og:url" content=")[^"]*(")/, '$1https://digital-personality-generator.onrender.com/c/' + req.params.code + '$2')
        .replace(/<title>[^<]*<\/title>/, '<title>' + title + '</title>');
    }
    res.set('Cache-Control', 'no-store').type('html').send(html);
  } catch (e) { next(); }
};
