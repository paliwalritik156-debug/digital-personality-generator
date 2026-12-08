const mongoose = require('mongoose');

const TraitScores = {
  openness: Number, conscientiousness: Number, extraversion: Number, agreeableness: Number, neuroticism: Number,
};

const InviteSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  ownerName: { type: String, default: 'A friend' },
  sessionId: { type: String },
  personalityType: { type: String },
  scores: TraitScores,
  joins: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: { type: String },
    personalityType: { type: String },
    scores: TraitScores,
    match: { type: Number },
    at: { type: Date, default: Date.now },
  }],
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 120 },
});

module.exports = mongoose.model('Invite', InviteSchema);
