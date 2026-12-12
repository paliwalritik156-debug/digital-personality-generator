const crypto = require('crypto');
const UserData = require('../models/UserData');
const Room = require('../models/Room');
const Result = require('../models/Result');
const User = require('../models/User');
const { merge, clean } = require('../../utils/syncMerge');
const { insights } = require('../../utils/roomInsights');
const mail = require('../../utils/mailer');
const weekly = require('../../utils/weeklyMail');

const TRAITS = ['openness', 'conscientiousness', 'extraversion', 'agreeableness', 'neuroticism'];
const fail = (res, code, message) => res.status(code).json({ success: false, message });
const first = (u) => (String((u && u.name) || '').trim().split(/\s+/)[0] || 'A friend').slice(0, 30).replace(/[<>]/g, '');
const pick = (s) => { const o = {}; TRAITS.forEach((t) => { o[t] = Math.round(Number(s && s[t]) || 0); }); return o; };
const latest = (userId) => Result.findOne({ userId }).sort({ completedAt: -1 });

/* ---------------- sync ---------------- */
exports.getSync = async (req, res) => {
  try {
    const d = await UserData.findOne({ userId: req.user._id });
    res.json({ success: true, data: clean(d && d.data), weekly: !!(d && d.weekly && d.weekly.on), syncedAt: d && d.syncedAt });
  } catch (e) { fail(res, 500, 'Could not load your synced data.'); }
};
exports.putSync = async (req, res) => {
  try {
    const body = req.body || {};
    const d = (await UserData.findOne({ userId: req.user._id })) || new UserData({ userId: req.user._id });
    d.data = merge(d.data, body.data, body.replace);
    d.syncedAt = new Date();
    d.markModified('data');
    await d.save();
    res.json({ success: true, data: d.data, syncedAt: d.syncedAt });
  } catch (e) { console.error('putSync:', e.message); fail(res, 500, 'Could not save right now.'); }
};
exports.deleteSync = async (req, res) => {
  try {
    await UserData.updateOne({ userId: req.user._id }, { $set: { data: {}, syncedAt: null, 'weekly.on': false } });
    res.json({ success: true });
  } catch (e) { fail(res, 500, 'Could not delete right now.'); }
};
exports.setWeekly = async (req, res) => {
  try {
    const on = !!(req.body && req.body.on);
    if (on && !mail.mailConfigured()) return fail(res, 503, 'Email is not set up on the server yet.');
    await UserData.updateOne({ userId: req.user._id }, { $set: { 'weekly.on': on } }, { upsert: true });
    res.json({ success: true, on });
  } catch (e) { fail(res, 500, 'Could not update the setting.'); }
};

/* ---------------- weekly email run ---------------- */
let running = false;
async function runWeekly() {
  if (running) return { sent: 0, skipped: 'busy' };
  if (!mail.mailConfigured()) return { sent: 0, skipped: 'mail_not_configured' };
  running = true;
  let sent = 0, failed = 0;
  try {
    const cutoff = new Date(Date.now() - 6.5 * 86400000);
    const due = await UserData.find({ 'weekly.on': true, $or: [{ 'weekly.last': null }, { 'weekly.last': { $lt: cutoff } }] }).limit(150);
    for (const d of due) {
      // claim first so two servers never send the same mail twice
      const claimed = await UserData.findOneAndUpdate({ _id: d._id, $or: [{ 'weekly.last': null }, { 'weekly.last': { $lt: cutoff } }] }, { $set: { 'weekly.last': new Date() } });
      if (!claimed) continue;
      const user = await User.findById(d.userId).select('name email');
      if (!user || !user.email) continue;
      const result = await latest(d.userId);
      const m = weekly.build({ user, result, ci: d.data && d.data.pq_ci });
      const r = await mail.sendMail({ to: user.email, subject: m.subject, html: m.html, text: m.text });
      if (r.ok) sent++; else { failed++; await UserData.updateOne({ _id: d._id }, { $set: { 'weekly.last': d.weekly.last || null } }); }
    }
  } catch (e) { console.error('runWeekly:', e.message); } finally { running = false; }
  return { sent, failed };
}
exports.runWeekly = runWeekly;
exports.cronRun = async (req, res) => {
  const want = process.env.CRON_SECRET || '';
  const got = String(req.query.key || req.headers['x-cron-key'] || '');
  const a = Buffer.from(want), b = Buffer.from(got);
  if (!want || a.length !== b.length || !crypto.timingSafeEqual(a, b)) return fail(res, 403, 'Forbidden');
  res.json(Object.assign({ success: true }, await runWeekly()));
};
exports.unsub = async (req, res) => {
  const page = (t) => res.type('html').send(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:Arial,sans-serif;background:#07050f;color:#e9e6ff;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center"><div><h2>${t}</h2><p><a style="color:#a78bfa" href="/">Back to PersonaIQ</a></p></div></body>`);
  try {
    const u = String(req.query.u || '');
    if (!/^[a-f0-9]{24}$/.test(u) || !weekly.tokenOk(u, req.query.t)) return page('This link is not valid.');
    await UserData.updateOne({ userId: u }, { $set: { 'weekly.on': false } });
    page('You are unsubscribed from the weekly email.');
  } catch (e) { page('Something went wrong. Please try again.'); }
};
exports.startWeeklyTimer = () => {
  if (global.__pqWeeklyTimer) return;
  global.__pqWeeklyTimer = setInterval(() => { runWeekly().catch(() => {}); }, 3 * 3600 * 1000);
  if (global.__pqWeeklyTimer.unref) global.__pqWeeklyTimer.unref();
};

/* ---------------- referral ---------------- */
const refCodeFor = async (userId) => {
  let d = await UserData.findOne({ userId });
  if (d && d.refCode) return d.refCode;
  for (let i = 0; i < 5; i++) {
    const code = crypto.randomBytes(4).toString('hex');
    try {
      d = await UserData.findOneAndUpdate({ userId }, { $setOnInsert: { userId }, $set: { refCode: code } }, { upsert: true, new: true });
      return d.refCode;
    } catch (e) { /* duplicate code, retry */ }
  }
  return null;
};
exports.refMe = async (req, res) => {
  try {
    const code = await refCodeFor(req.user._id);
    const n = await UserData.countDocuments({ refBy: req.user._id });
    res.json({ success: true, code, count: n, path: '/?ref=' + code });
  } catch (e) { fail(res, 500, 'Could not load your referral link.'); }
};
exports.refClaim = async (req, res) => {
  try {
    const code = String((req.body && req.body.code) || '').toLowerCase();
    if (!/^[a-f0-9]{8}$/.test(code)) return fail(res, 400, 'Invalid code.');
    const owner = await UserData.findOne({ refCode: code });
    if (!owner) return fail(res, 404, 'Referral link not found.');
    if (String(owner.userId) === String(req.user._id)) return fail(res, 400, 'This is your own link.');
    const mine = await UserData.findOne({ userId: req.user._id });
    if (mine && mine.refBy) return res.json({ success: true, status: 'already' });
    const hasTest = await Result.exists({ userId: req.user._id });
    if (!hasTest) return res.json({ success: true, status: 'pending' }); // counts once they finish a test
    const created = req.user.createdAt ? new Date(req.user.createdAt).getTime() : Date.now();
    if (Date.now() - created > 14 * 86400000) return res.json({ success: true, status: 'too_old' });
    await UserData.updateOne({ userId: req.user._id }, { $set: { refBy: owner.userId } }, { upsert: true });
    res.json({ success: true, status: 'counted' });
  } catch (e) { console.error('refClaim:', e.message); fail(res, 500, 'Could not apply the referral.'); }
};

/* ---------------- group rooms ---------------- */
const validRoom = (c) => /^[A-HJ-KM-NP-Z2-9]{6}$/.test(String(c || ''));
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from(crypto.randomBytes(6)).map((b) => ALPHA[b % ALPHA.length]).join('');
const entry = (user, r) => ({ userId: user._id, name: first(user), personalityType: String(r.personalityType || '').replace(/[^\x00-\x7F]/g, '').trim().slice(0, 60), scores: pick(r.scores), at: new Date() });
const memberOf = (room, uid) => room.members.findIndex((m) => String(m.userId) === String(uid));
const view = (room, uid) => {
  const members = room.members.map((m) => ({ name: m.name, type: m.personalityType, scores: pick(m.scores), you: String(m.userId) === String(uid) }));
  return { code: room.code, name: room.name, owner: String(room.ownerId) === String(uid), max: 6, members, insights: insights(members) };
};
exports.createRoom = async (req, res) => {
  try {
    const r = await latest(req.user._id);
    if (!r) return fail(res, 404, 'Complete a test first, then start a room.');
    if ((await Room.countDocuments({ ownerId: req.user._id })) >= 5) return fail(res, 400, 'You already have 5 rooms. Use one of those.');
    const name = String((req.body && req.body.name) || '').replace(/[<>]/g, '').trim().slice(0, 40) || first(req.user) + "'s room";
    let room = null;
    for (let i = 0; i < 5 && !room; i++) {
      try { room = await Room.create({ code: newCode(), name, ownerId: req.user._id, members: [entry(req.user, r)] }); } catch (e) { if (!/duplicate|E11000/i.test(e.message)) throw e; }
    }
    if (!room) return fail(res, 500, 'Could not create the room. Try again.');
    res.json({ success: true, code: room.code, path: '/r/' + room.code, room: view(room, req.user._id) });
  } catch (e) { console.error('createRoom:', e.message); fail(res, 500, 'Could not create the room.'); }
};
exports.roomPublic = async (req, res) => {
  try {
    if (!validRoom(req.params.code)) return fail(res, 404, 'Room not found.');
    const room = await Room.findOne({ code: req.params.code }).select('name members.name');
    if (!room) return fail(res, 404, 'Room not found.');
    res.json({ success: true, name: room.name, count: room.members.length, max: 6, host: room.members[0] && room.members[0].name });
  } catch (e) { fail(res, 500, 'Could not load the room.'); }
};
exports.joinRoom = async (req, res) => {
  try {
    if (!validRoom(req.params.code)) return fail(res, 404, 'Room not found.');
    const room = await Room.findOne({ code: req.params.code });
    if (!room) return fail(res, 404, 'Room not found.');
    const r = await latest(req.user._id);
    if (!r) return fail(res, 404, 'Finish the test first, then join.');
    const i = memberOf(room, req.user._id);
    if (i < 0 && room.members.length >= 6) return fail(res, 400, 'This room is full (6 people).');
    if (i >= 0) room.members[i] = entry(req.user, r); else room.members.push(entry(req.user, r));
    await room.save();
    res.json({ success: true, room: view(room, req.user._id) });
  } catch (e) { console.error('joinRoom:', e.message); fail(res, 500, 'Could not join the room.'); }
};
exports.getRoom = async (req, res) => {
  try {
    if (!validRoom(req.params.code)) return fail(res, 404, 'Room not found.');
    const room = await Room.findOne({ code: req.params.code });
    if (!room) return fail(res, 404, 'Room not found.');
    if (memberOf(room, req.user._id) < 0) return fail(res, 403, 'Join the room first.');
    res.json({ success: true, room: view(room, req.user._id) });
  } catch (e) { fail(res, 500, 'Could not load the room.'); }
};
exports.leaveRoom = async (req, res) => {
  try {
    if (!validRoom(req.params.code)) return fail(res, 404, 'Room not found.');
    const room = await Room.findOne({ code: req.params.code });
    if (!room) return fail(res, 404, 'Room not found.');
    if (String(room.ownerId) === String(req.user._id)) { await Room.deleteOne({ _id: room._id }); return res.json({ success: true, deleted: true }); }
    room.members = room.members.filter((m) => String(m.userId) !== String(req.user._id));
    await room.save();
    res.json({ success: true });
  } catch (e) { fail(res, 500, 'Could not leave the room.'); }
};
exports.myRooms = async (req, res) => {
  try {
    const rooms = await Room.find({ 'members.userId': req.user._id }).sort({ createdAt: -1 }).limit(10).select('code name members.name');
    res.json({ success: true, rooms: rooms.map((r) => ({ code: r.code, name: r.name, count: r.members.length })) });
  } catch (e) { fail(res, 500, 'Could not load your rooms.'); }
};
// /r/:code with a personal link preview
exports.roomPage = (indexHtml) => async (req, res, next) => {
  try {
    let html = indexHtml();
    if (!html) return next();
    let room = null;
    if (validRoom(req.params.code)) room = await Room.findOne({ code: req.params.code }).select('name members.name');
    if (room) {
      const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
      const host = room.members[0] ? room.members[0].name : 'A friend';
      const title = esc(host) + ' invited you to a personality room: ' + esc(room.name);
      const desc = 'Take the free 25-question Big Five test, join the room and see who is the calmest, the most curious and which two of you are most alike.';
      html = html.replace(/(<meta property="og:title" content=")[^"]*(")/, '$1' + title + '$2')
        .replace(/(<meta property="og:description" content=")[^"]*(")/, '$1' + desc + '$2')
        .replace(/(<meta property="og:url" content=")[^"]*(")/, '$1https://digital-personality-generator.onrender.com/r/' + req.params.code + '$2')
        .replace(/<title>[^<]*<\/title>/, '<title>' + title + '</title>');
    }
    res.set('Cache-Control', 'no-store').type('html').send(html);
  } catch (e) { next(); }
};
