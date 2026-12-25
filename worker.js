// תמלול בתוך הטלפון עצמו. שום דבר לא יוצא מהמכשיר.
import { transcribeHebrew } from './hebrew.js';

/* ---- עברית: מנוע שאומן במיוחד על עברית ---- */
const ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/';
const HEB = 'https://huggingface.co/thewh1teagle/zipformer2-66m-streaming-he/resolve/6c07526ebfdfc71d12ed4ce6aaebe32774a2613a/sherpa-onnx/';
const HEB_FILES = { 'encoder.int8.onnx': 70478964, 'decoder.int8.onnx': 1049105, 'joiner.int8.onnx': 771805, 'tokens.txt': 17086 };

async function hebFiles(onProgress) {
  const store = await caches.open('heb-model-1').catch(() => null);
  const total = Object.values(HEB_FILES).reduce((a, b) => a + b, 0), out = {};
  let done = 0;
  for (const [name, size] of Object.entries(HEB_FILES)) {
    const hit = store && await store.match(HEB + name);
    let buf = hit && await hit.arrayBuffer();
    for (let tries = 0; !buf || buf.byteLength !== size; tries++) {
      try {
        const r = await fetch(HEB + name);
        if (!r.ok) throw new Error('שגיאה ' + r.status);
        const data = new Uint8Array(size), rd = r.body.getReader();
        let n = 0;
        for (;;) {
          const { done: end, value } = await rd.read();
          if (end) break;
          if (n + value.length > size) throw new Error('קובץ לא תקין');
          data.set(value, n); n += value.length;
          onProgress((done + n) / total);
        }
        if (n !== size) throw new Error('ההורדה נקטעה');
        buf = data.buffer;
        if (store) await store.put(HEB + name, new Response(buf)).catch(() => {});
      } catch (e) {
        if (tries >= 2) throw new Error('הורדת המנוע העברי לא הצליחה. בדוק את החיבור לאינטרנט ונסה שוב. (' + e.message + ')');
        await new Promise(x => setTimeout(x, 1500));
      }
    }
    done += size; out[name] = new Uint8Array(buf);
  }
  return out;
}

async function runHebrew({ audio, terms }) {
  const f = await hebFiles(p => self.postMessage({ type: 'download', p }));
  self.postMessage({ type: 'download', p: 1 });
  const ort = await import(ORT + 'ort.wasm.min.mjs');
  ort.env.wasm.wasmPaths = ORT;
  ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
  const load = (n) => ort.InferenceSession.create(f[n + '.int8.onnx'], { executionProviders: ['wasm'] });
  const m = { encoder: await load('encoder'), decoder: await load('decoder'), joiner: await load('joiner'), tokens: new TextDecoder().decode(f['tokens.txt']) };
  return transcribeHebrew(ort, m, audio, { terms, onProgress: p => self.postMessage({ type: 'progress', p }) });
}

/* ---- שאר השפות: Whisper ---- */
let pipeline = null;
async function loadWhisper() {
  if (pipeline) return;
  const t = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.5');
  t.env.allowLocalModels = false;
  t.env.useBrowserCache = true;
  pipeline = t.pipeline;
}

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
  const { audio, sr, size, language, hebrew } = ev.data;
  try {
    if (hebrew) { const words = await runHebrew(ev.data); self.postMessage({ type: 'done', words }); return; }
    await loadWhisper();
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
