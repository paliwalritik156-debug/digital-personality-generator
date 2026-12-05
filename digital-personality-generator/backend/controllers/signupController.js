const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const PendingSignup = require('../models/PendingSignup');
const { sendMail, mailConfigured, codeEmail } = require('../../utils/mailer');

const TTL_MS = 15 * 60 * 1000;
const RESEND_GAP_MS = 30 * 1000;
const MAX_ATTEMPTS = 5;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const token = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const newCode = () => String(crypto.randomInt(100000, 1000000));
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, totalTests: u.totalTests, createdAt: u.createdAt });

// light per-IP limiter (in memory, resets on restart)
const hits = new Map();
function limited(ip, max = 12, windowMs = 60 * 60 * 1000) {
  const now = Date.now(); const arr = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  arr.push(now); hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > max;
}

async function deliver(email, name, code) {
  return sendMail({
    to: email,
    subject: `${code} is your PersonaIQ verification code`,
    text: `Hi ${name}, your PersonaIQ verification code is ${code}. It expires in 15 minutes.`,
    html: codeEmail(code, 'Verify your email', `Hi ${String(name).replace(/[<>&]/g, '')}, use this code to finish creating your account:`),
  });
}

exports.signupStart = async (req, res) => {
  try {
    if (limited(req.ip)) return res.status(429).json({ success: false, message: 'Too many attempts. Please try again later.' });
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (name.length < 2 || name.length > 50) return res.status(400).json({ success: false, message: 'Name must be 2 to 50 characters.' });
    if (!EMAIL_RE.test(email)) return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    if (password.length < 6) return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    if (!mailConfigured()) return res.status(503).json({ success: false, code: 'MAIL_OFF', message: 'Email verification is not available right now.' });
    if (await User.findOne({ email })) return res.status(409).json({ success: false, message: 'Email already registered.' });

    const existing = await PendingSignup.findOne({ email });
    if (existing && Date.now() - new Date(existing.lastSentAt).getTime() < RESEND_GAP_MS) {
      return res.status(429).json({ success: false, message: 'Please wait a few seconds before asking for another code.' });
    }
    const code = newCode();
    const doc = { email, name, passwordHash: await bcrypt.hash(password, 12), codeHash: sha(code), attempts: 0, lastSentAt: new Date(), expiresAt: new Date(Date.now() + TTL_MS) };
    await PendingSignup.findOneAndUpdate({ email }, doc, { upsert: true, new: true });
    const sent = await deliver(email, name, code);
    if (!sent.ok) {
      await PendingSignup.deleteOne({ email });
      return res.status(502).json({ success: false, message: 'We could not send the email. Please check the address and try again.' });
    }
    res.json({ success: true, message: 'We sent a 6-digit code to your email.' });
  } catch (e) {
    console.error('signupStart error:', e);
    res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
};

exports.signupResend = async (req, res) => {
  try {
    if (limited(req.ip)) return res.status(429).json({ success: false, message: 'Too many attempts. Please try again later.' });
    const email = String(req.body.email || '').trim().toLowerCase();
    const p = await PendingSignup.findOne({ email });
    if (!p) return res.status(400).json({ success: false, message: 'Your signup expired. Please start again.' });
    if (Date.now() - new Date(p.lastSentAt).getTime() < RESEND_GAP_MS) return res.status(429).json({ success: false, message: 'Please wait a few seconds before asking for another code.' });
    const code = newCode();
    p.codeHash = sha(code); p.attempts = 0; p.lastSentAt = new Date(); p.expiresAt = new Date(Date.now() + TTL_MS);
    await p.save();
    const sent = await deliver(email, p.name, code);
    if (!sent.ok) return res.status(502).json({ success: false, message: 'We could not send the email. Please try again.' });
    res.json({ success: true, message: 'A new code is on its way.' });
  } catch (e) {
    console.error('signupResend error:', e);
    res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
};

exports.signupVerify = async (req, res) => {
  try {
    if (limited(req.ip, 60)) return res.status(429).json({ success: false, message: 'Too many attempts. Please try again later.' });
    const email = String(req.body.email || '').trim().toLowerCase();
    const code = String(req.body.code || '').replace(/\D/g, '');
    const p = await PendingSignup.findOne({ email });
    if (!p || new Date(p.expiresAt).getTime() < Date.now()) return res.status(400).json({ success: false, message: 'This code has expired. Please start again.' });
    if (p.attempts >= MAX_ATTEMPTS) { await PendingSignup.deleteOne({ email }); return res.status(429).json({ success: false, message: 'Too many wrong codes. Please start again.' }); }
    const ok = code.length === 6 && crypto.timingSafeEqual(Buffer.from(sha(code)), Buffer.from(p.codeHash));
    if (!ok) { p.attempts += 1; await p.save(); return res.status(400).json({ success: false, message: `That code is not right. ${Math.max(0, MAX_ATTEMPTS - p.attempts)} tries left.` }); }
    if (await User.findOne({ email })) { await PendingSignup.deleteOne({ email }); return res.status(409).json({ success: false, message: 'Email already registered.' }); }
    const user = await User.create({ name: p.name, email: p.email });
    await User.updateOne({ _id: user._id }, { $set: { password: p.passwordHash } }); // already hashed; skip the pre-save hook
    await PendingSignup.deleteOne({ email });
    res.status(201).json({ success: true, message: 'Account created!', token: token(user._id), user: publicUser(user) });
  } catch (e) {
    console.error('signupVerify error:', e);
    res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
};

exports.mailStatus = (req, res) => res.json({ success: true, verification: mailConfigured() });
