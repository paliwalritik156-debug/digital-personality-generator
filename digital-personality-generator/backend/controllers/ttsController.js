// Optional natural narrator voice for the trailer.
// Needs ELEVENLABS_API_KEY in the Render environment. Without it this route answers 503
// and the site falls back to the browser voice automatically.
const cache = new Map();
const hits = new Map();
const MAX_CACHE = 200;

function allowed(userId) {
  const now = Date.now();
  const arr = (hits.get(userId) || []).filter((t) => now - t < 60 * 60 * 1000);
  if (arr.length >= 40) { hits.set(userId, arr); return false; }
  arr.push(now); hits.set(userId, arr);
  return true;
}

exports.speak = async (req, res) => {
  try {
    const key = process.env.ELEVENLABS_API_KEY;
    if (!key) return res.status(503).json({ success: false, message: 'Voice service is not set up.' });
    const text = String((req.body && req.body.text) || '').trim().slice(0, 420);
    if (text.length < 2) return res.status(400).json({ success: false, message: 'No text.' });
    const voice = process.env.ELEVENLABS_VOICE_ID || 'pNInz6obpgDQGcFmaJgB';
    const ck = voice + '|' + text;
    let audio = cache.get(ck);
    if (!audio) {
      if (!allowed(String(req.user._id))) return res.status(429).json({ success: false, message: 'Too many voice requests. Try again later.' });
      const r = await fetch('https://api.elevenlabs.io/v1/text-to-speech/' + encodeURIComponent(voice) + '?output_format=mp3_44100_64', {
        method: 'POST',
        headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
        body: JSON.stringify({ text, model_id: process.env.ELEVENLABS_MODEL || 'eleven_multilingual_v2', voice_settings: { stability: 0.5, similarity_boost: 0.75, style: 0.35, use_speaker_boost: true } }),
      });
      if (!r.ok) {
        console.error('tts upstream status', r.status);
        return res.status(502).json({ success: false, message: 'Voice service error.' });
      }
      audio = Buffer.from(await r.arrayBuffer());
      if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value);
      cache.set(ck, audio);
    }
    res.set({ 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=86400' }).send(audio);
  } catch (e) {
    console.error('tts:', e.message);
    res.status(500).json({ success: false, message: 'Voice failed.' });
  }
};
