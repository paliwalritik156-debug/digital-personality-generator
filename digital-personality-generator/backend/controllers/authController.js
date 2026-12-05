const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const { sendMail, codeEmail } = require('../../utils/mailer');

const generateToken = (userId) => jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

// In-memory OTP store (simple, no DB needed)
const otpStore = {};

const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  const { name, email, password } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(409).json({ success: false, message: 'Email already registered.' });
    const user = await User.create({ name, email, password });
    const token = generateToken(user._id);
    res.status(201).json({ success: true, message: 'Account created!', token, user: { id: user._id, name: user.name, email: user.email, totalTests: user.totalTests, createdAt: user.createdAt } });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
};

const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email }).select('+password');
    if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    const token = generateToken(user._id);
    res.json({ success: true, message: 'Login successful!', token, user: { id: user._id, name: user.name, email: user.email, totalTests: user.totalTests, createdAt: user.createdAt } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
};

const getMe = async (req, res) => {
  try {
    res.json({ success: true, user: { id: req.user._id, name: req.user.name, email: req.user.email, totalTests: req.user.totalTests, createdAt: req.user.createdAt, currentStreak: req.user.currentStreak || 0, longestStreak: req.user.longestStreak || 0 } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const forgotPassword = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ success: false, message: 'Email required.' });
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ success: false, message: 'No account found with this email.' });
    if (user.authProvider === 'google') return res.status(400).json({ success: false, message: 'This account uses Google login. No password to reset.' });

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore[email] = { otp, expires: Date.now() + 10 * 60 * 1000 }; // 10 min expiry

    // Send OTP (Brevo if configured, otherwise Resend)
    const sent = await sendMail({
      to: email,
      subject: '🔐 Your PersonaIQ Password Reset OTP',
      text: `Your PersonaIQ password reset code is ${otp}. It expires in 10 minutes.`,
      html: codeEmail(otp, 'Password reset', 'Use this code to reset your password:').replace('15 minutes', '10 minutes'),
    });
    if (!sent.ok) return res.status(502).json({ success: false, message: 'We could not send the email right now. Please try again later.' });

    res.json({ success: true, message: 'OTP sent to your email.' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ success: false, message: 'Failed to send OTP. Try again.' });
  }
};

const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;
  if (!email || !otp || !newPassword) return res.status(400).json({ success: false, message: 'All fields required.' });
  if (newPassword.length < 6) return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });

  const stored = otpStore[email];
  if (!stored) return res.status(400).json({ success: false, message: 'No OTP found. Request a new one.' });
  if (Date.now() > stored.expires) {
    delete otpStore[email];
    return res.status(400).json({ success: false, message: 'OTP expired. Request a new one.' });
  }
  if (stored.otp !== otp) return res.status(400).json({ success: false, message: 'Invalid OTP.' });

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    user.password = newPassword;
    await user.save();
    delete otpStore[email];
    res.json({ success: true, message: 'Password reset successfully! Please login.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ success: false, message: 'Failed to reset password.' });
  }
};

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) return res.status(400).json({ success: false, message: 'All fields required.' });
  if (newPassword.length < 6) return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!user.password) return res.status(400).json({ success: false, message: 'Google account — no password to change.' });
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password changed successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to change password.' });
  }
};

// Permanently delete the signed-in account and everything stored for it.
const deleteAccount = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!user) return res.status(404).json({ success: false, message: 'Account not found.' });
    if (user.password) {
      const { password } = req.body || {};
      if (!password) return res.status(400).json({ success: false, message: 'Enter your password to confirm.' });
      if (!(await user.comparePassword(password))) return res.status(401).json({ success: false, message: 'Password is incorrect.' });
    }
    const Result = require('../models/Result');
    const Answer = require('../models/Answer');
    await Promise.all([Result.deleteMany({ userId: user._id }), Answer.deleteMany({ userId: user._id })]);
    await User.deleteOne({ _id: user._id });
    res.json({ success: true, message: 'Your account and all your data were deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Could not delete the account. Please try again.' });
  }
};

// Public, anonymous counters for the landing page (no personal data).
const publicStats = async (req, res) => {
  try {
    const Result = require('../models/Result');
    const tests = await Result.estimatedDocumentCount();
    res.set('Cache-Control', 'public, max-age=300');
    res.json({ success: true, tests });
  } catch (e) { res.json({ success: false }); }
};

module.exports = { register, login, getMe, forgotPassword, resetPassword, changePassword, deleteAccount, publicStats };
