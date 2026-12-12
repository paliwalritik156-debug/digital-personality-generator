const mongoose = require('mongoose');
const Scores = { openness: Number, conscientiousness: Number, extraversion: Number, agreeableness: Number, neuroticism: Number };
const RoomSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  name: { type: String, default: 'Our room' },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  members: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: String, personalityType: String, scores: Scores, at: { type: Date, default: Date.now },
  }],
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 90 },
});
module.exports = mongoose.model('Room', RoomSchema);
