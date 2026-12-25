// תמלול בתוך הטלפון עצמו (Whisper דרך Transformers.js). שום דבר לא יוצא מהמכשיר.
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.5';

env.allowLocalModels = false;
env.useBrowserCache = true;

let asr = null, asrKey = '';

async function getAsr(size, onProgress) {
  const model = `onnx-community/whisper-${size === 'base' ? 'base' : 'small'}_timestamped`;
  const dtype = { encoder_model: 'q8', decoder_model_merged: 'q8' };
  if (asr && asrKey === model) return asr;
  if (asr) { try { await asr.dispose(); } catch (e) {} asr = null; }
  const files = {};
  const progress_callback = (p) => {
    if (p.status === 'progress' && p.total) {
      files[p.file] = [p.loaded, p.total];
      let l = 0, t = 0;
      for (const k in files) { l += files[k][0]; t += files[k][1]; }
      onProgress(l / t, t);
    }
  };
  // גרסה דחוסה: קטנה מספיק לטלפון, ועובדת בכל דפדפן
  asr = await pipeline('automatic-speech-recognition', model, { device: 'wasm', dtype, progress_callback });
  asrKey = model;
  return asr;
}

// חותך את השמע לקטעים של כ-25 שניות, בנקודה הכי שקטה
function splitAudio(audio, sr) {
  const target = 25 * sr, win = 3 * sr, frame = Math.round(0.05 * sr);
  const parts = [];
  let start = 0;
  while (start < audio.length) {
    let end = Math.min(audio.length, start + target);
    if (end < audio.length) {
      let best = end, bestE = Infinity;
      for (let p = end - win; p < Math.min(audio.length - frame, end + win); p += frame) {
        let e = 0; for (let i = p; i < p + frame; i++) e += audio[i] * audio[i];
        if (e < bestE) { bestE = e; best = p + frame / 2; }
      }
      end = Math.round(best);
    }
    parts.push([start, end]);
    start = end;
  }
  return parts;
}

self.onmessage = async (ev) => {
  const { audio, sr, size, language } = ev.data;
  try {
    const model = await getAsr(size, (p, total) => self.postMessage({ type: 'download', p, total }));
    const parts = splitAudio(audio, sr);
    const words = [];
    for (let i = 0; i < parts.length; i++) {
      const [a, b] = parts[i];
      self.postMessage({ type: 'progress', p: i / parts.length });
      const seg = audio.subarray(a, b);
      const opts = { return_timestamps: 'word', task: 'transcribe' };
      if (language && language !== 'auto') opts.language = language;
      const out = await model(seg, opts);
      const off = a / sr;
      for (const c of (out.chunks || [])) {
        const t = (c.text || '').trim();
        if (!t) continue;
        const s = (c.timestamp[0] ?? 0) + off;
        let e = (c.timestamp[1] ?? (c.timestamp[0] + 0.3)) + off;
        if (e <= s) e = s + 0.2;
        words.push({ t, s, e });
      }
    }
    self.postMessage({ type: 'done', words });
  } catch (e) {
    self.postMessage({ type: 'error', message: String(e && e.message || e) });
  }
};
