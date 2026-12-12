const mongoose = require('mongoose');
// One document per user. Only filled when the user switches on sync, weekly email or referral.
const UserDataSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  data: { type: mongoose.Schema.Types.Mixed, default: {} },
  syncedAt: { type: Date, default: null },
  weekly: { on: { type: Boolean, default: false }, last: { type: Date, default: null } },
  refCode: { type: String, index: true, sparse: true },
  refBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
}, { timestamps: true });
module.exports = mongoose.model('UserData', UserDataSchema);
