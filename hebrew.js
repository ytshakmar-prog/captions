// מנוע תמלול עברי שרץ בתוך הדפדפן, גם בטלפון.
// המודל: zipformer2-66m-streaming-he מאת thewh1teagle, אומן על ההקלטות של ivrit.ai (רישיון CC BY 4.0).

/* ---- הפיכת הקול לתמונת תדרים, באותה שיטה שבה המודל אומן (Kaldi fbank) ---- */
const N_FFT = 512, WIN = 400, HOP = 160, MELS = 80;
const melOf = (f) => 1127 * Math.log(1 + f / 700);
const POVEY = Float64Array.from({ length: WIN }, (_, i) => Math.pow(0.5 - 0.5 * Math.cos(2 * Math.PI * i / (WIN - 1)), 0.85));
const BANKS = (() => {
  const lo = melOf(20), hi = melOf(7600), d = (hi - lo) / (MELS + 1), out = [];
  for (let m = 0; m < MELS; m++) {
    const l = lo + m * d, c = l + d, r = c + d, w = [];
    let first = -1;
    for (let k = 0; k < N_FFT / 2; k++) {
      const x = melOf(k * 16000 / N_FFT);
      if (x > l && x < r) { if (first < 0) first = k; w.push(x <= c ? (x - l) / d : (r - x) / d); }
    }
    out.push({ first, w });
  }
  return out;
})();
const COS = Float64Array.from({ length: N_FFT / 2 }, (_, i) => Math.cos(2 * Math.PI * i / N_FFT));
const SIN = Float64Array.from({ length: N_FFT / 2 }, (_, i) => -Math.sin(2 * Math.PI * i / N_FFT));

function fft(re, im) {
  const n = N_FFT;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { const t = re[i]; re[i] = re[j]; re[j] = t; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1, step = n / len;
    for (let i = 0; i < n; i += len) for (let k = 0; k < half; k++) {
      const a = i + k, b = a + half, c = COS[k * step], s = SIN[k * step];
      const xr = re[b] * c - im[b] * s, xi = re[b] * s + im[b] * c;
      re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
    }
  }
}

const frameCount = (samples) => Math.floor((samples + HOP / 2) / HOP);

// ממלא את out בפריימים from..from+count מתוך השמע
function fbank(audio, from, count, out) {
  const n = audio.length, re = new Float64Array(N_FFT), im = new Float64Array(N_FFT);
  for (let f = 0; f < count; f++) {
    const start = (from + f) * HOP + HOP / 2 - WIN / 2;
    re.fill(0); im.fill(0);
    let mean = 0;
    for (let i = 0; i < WIN; i++) {
      let p = start + i;
      while (p < 0 || p >= n) p = p < 0 ? -p - 1 : 2 * n - 1 - p;
      re[i] = audio[p]; mean += re[i];
    }
    mean /= WIN;
    for (let i = 0; i < WIN; i++) re[i] -= mean;
    for (let i = WIN - 1; i > 0; i--) re[i] -= 0.97 * re[i - 1];
    re[0] -= 0.97 * re[0];
    for (let i = 0; i < WIN; i++) re[i] *= POVEY[i];
    fft(re, im);
    for (let m = 0; m < MELS; m++) {
      const { first, w } = BANKS[m];
      let e = 0;
      for (let k = 0; k < w.length; k++) { const b = first + k; e += w[k] * (re[b] * re[b] + im[b] * im[b]); }
      out[f * MELS + m] = Math.log(Math.max(e, 1.1920929e-7));
    }
  }
}

/* ---- התמלול עצמו ---- */
const T_IN = 141, T_SHIFT = 128, FRAME_SEC = 0.04;
const DELAY = 0.3; // המודל מחליט על מילה קצת אחרי שהיא נאמרת. נמדד מול תזמון של מנוע אחר
const BOOST = 0.8; // כמה לעזור, לכל אות, למילים שהמשתמש ביקש
const BOOST_TORAH = 0.4; // חיזוק עדין יותר לאוצר המילים הקבוע
// מושגים מעולם התורה שמנוע כללי נוטה לפספס. רק מילים שלא מתבלבלות עם מילים יומיומיות
export const TORAH = `יתברך השם הקדוש ברוך תפילין מזוזה ציצית מדרש המדרש גמרא הגמרא משנה תורה התורה הלכה הלכות פסוק הפסוק פרשת פרשה הפרשה
רש"י רמב"ם הרמב"ם רמב"ן הרמב"ן חז"ל חזל תנ"ך זוהר הזוהר תהילים תהלים מסכת ברכות סנהדרין מצווה מצוות המצוות תשובה תפילה תפילות צדיק צדיקים רשעים יצר הרע הטוב
קלני מראשי מזרועי צרתם אבינו שבשמיים ריבונו ריבונו-של-עולם אלוקים אלוקינו אלוקיך שכינה השכינה גאולה הגאולה משיח המשיח מקדש המקדש המשכן כהנים לויים
בראשית שמות ויקרא במדבר דברים נח וירא תולדות ויצא וישלח וישב מקץ ויגש ויחי וארא בשלח יתרו משפטים תרומה תצווה ויקהל פקודי שמיני תזריע מצורע קדושים אמור בהר בחוקותי נשא בהעלותך קורח חוקת בלק פינחס פנחס מטות מסעי ואתחנן עקב ראה שופטים נצבים וילך האזינו
אברהם יצחק יעקב משה אהרן יהושע עמלק פרעה בלעם שבת חנוכה פורים פסח שבועות סוכות אלול תשרי ניסן סיוון תמוז טבת חשוון הושענא רבה שמחת כיפור סליחות שופר
אמונה האמונה ביטחון קדושה הקדושה טהורה טהרה נשמה ישראל סגולה חסד גבורה תפארת הודיה הלל קידוש הבדלה ברכת המזון שמע מודה אני בעזרת ה' נחמן ברסלב חסידות חסידים רבנו רבינו הבעל שם-טוב ליקוטי מוהר"ן שולחן ערוך השולחן`.split(/\s+/);
const letters = (t) => t.replace(/[^א-תA-Za-z0-9]/g, '');
const LAYERS = [2, 2, 3, 4, 3, 2], DIMS = [192, 256, 384, 512, 384, 256], KERNELS = [31, 31, 15, 15, 15, 31];
const LEFT = [256, 128, 64, 32, 64, 128], HEADS = [4, 4, 4, 8, 4, 4];

function firstStates(ort) {
  const st = {}, z = (dims) => new ort.Tensor('float32', new Float32Array(dims.reduce((a, b) => a * b, 1)), dims);
  let i = 0;
  LAYERS.forEach((n, s) => {
    for (let k = 0; k < n; k++, i++) {
      st['cached_key_' + i] = z([LEFT[s], 1, 32 * HEADS[s]]);
      st['cached_nonlin_attn_' + i] = z([1, 1, LEFT[s], DIMS[s] * 3 / 4]);
      st['cached_val1_' + i] = z([LEFT[s], 1, 12 * HEADS[s]]);
      st['cached_val2_' + i] = z([LEFT[s], 1, 12 * HEADS[s]]);
      st['cached_conv1_' + i] = z([1, DIMS[s], KERNELS[s] >> 1]);
      st['cached_conv2_' + i] = z([1, DIMS[s], KERNELS[s] >> 1]);
    }
  });
  st.embed_states = z([1, 128, 3, 19]);
  st.processed_lens = new ort.Tensor('int64', new BigInt64Array(1), [1]);
  return st;
}

// audio: ‏16kHz מונו. מחזיר [{t, s, e}]. שומר כמה אפשרויות במקביל (beam) ובוחר את הסבירה ביותר.
export async function transcribeHebrew(ort, { encoder, decoder, joiner, tokens }, audio, { beam = 4, terms = [], torah = true, onProgress } = {}) {
  // מילים שהמשתמש ביקש: כל עוד המילה הנכתבת מתאימה להתחלה של אחת מהן היא מקבלת חיזוק, ואם בסוף היא אחרת החיזוק מתבטל
  const wanted = new Set(terms.flatMap(t => t.split(/\s+/)).map(letters).filter(t => t.length > 2));
  const mine = new Set(wanted), prefixes = new Map(); // התחלת מילה ← עוצמת החיזוק
  if (torah) TORAH.map(letters).filter(t => t.length > 3).forEach(t => wanted.add(t));
  wanted.forEach(t => { for (let i = 2; i <= t.length; i++) { const k = t.slice(0, i); prefixes.set(k, Math.max(prefixes.get(k) || 0, mine.has(t) ? BOOST : BOOST_TORAH)); } });
  const table = [];
  tokens.split('\n').forEach(l => { const m = l.trimEnd().match(/^(.*)\s(\d+)$/); if (m) table[+m[2]] = m[1]; });
  const pad = new Float32Array(audio.length + 16000 * 2); // שקט בסוף, כדי שהמילה האחרונה לא תיחתך
  pad.set(audio);
  const frames = frameCount(pad.length);
  let states = firstStates(ort);
  let hyps = [{ ys: [], ts: [], lp: 0, cur: '', kept: 0, trial: 0 }];
  const cache = new Map();

  const decode = async (list) => {
    const need = [...new Set(list.map(h => ctx(h)))].filter(k => !cache.has(k));
    if (need.length) {
      const y = new BigInt64Array(need.length * 2);
      need.forEach((k, i) => { const [a, b] = k.split(','); y[i * 2] = BigInt(a); y[i * 2 + 1] = BigInt(b); });
      const o = (await decoder.run({ y: new ort.Tensor('int64', y, [need.length, 2]) })).decoder_out;
      need.forEach((k, i) => cache.set(k, o.data.slice(i * 512, (i + 1) * 512)));
    }
  };
  const ctx = (h) => { const n = h.ys.length; return `${n > 1 ? h.ys[n - 2] : 0},${n ? h.ys[n - 1] : 0}`; };

  for (let off = 0, chunk = 0; off + 13 < frames; off += T_SHIFT, chunk++) {
    const x = new Float32Array(T_IN * MELS).fill(Math.log(1.1920929e-7));
    fbank(pad, off, Math.min(T_IN, frames - off), x);
    const res = await encoder.run({ x: new ort.Tensor('float32', x, [1, T_IN, MELS]), ...states });
    const next = {};
    for (const k in states) next[k] = res['new_' + k];
    states = next;
    const enc = res.encoder_out, T = enc.dims[1], D = enc.dims[2];
    for (let t = 0; t < T; t++) {
      await decode(hyps);
      const n = hyps.length, e = new Float32Array(n * D), d = new Float32Array(n * D), row = enc.data.subarray(t * D, (t + 1) * D);
      hyps.forEach((h, i) => { e.set(row, i * D); d.set(cache.get(ctx(h)), i * D); });
      const logit = (await joiner.run({ encoder_out: new ort.Tensor('float32', e, [n, D]), decoder_out: new ort.Tensor('float32', d, [n, D]) })).logit;
      const V = logit.dims[1], cand = [];
      hyps.forEach((h, i) => {
        const L = logit.data.subarray(i * V, (i + 1) * V);
        let max = -Infinity; for (let v = 0; v < V; v++) if (L[v] > max) max = L[v];
        let sum = 0; for (let v = 0; v < V; v++) sum += Math.exp(L[v] - max);
        const norm = max + Math.log(sum);
        for (let v = 0; v < V; v++) if (L[v] > max - 12) {
          const c = { h, v, lp: h.lp + L[v] - norm, cur: h.cur, kept: h.kept, trial: h.trial };
          if (wanted.size && v !== 0 && v !== 2) {
            const p = table[v] || '', fresh = p.startsWith('▁');
            if (fresh && wanted.has(h.cur)) c.kept += h.trial;
            c.cur = letters((fresh ? '' : h.cur) + p);
            c.trial = (prefixes.get(c.cur) || 0) * c.cur.length;
          }
          c.score = c.lp + c.kept + c.trial;
          cand.push(c);
        }
      });
      cand.sort((a, b) => b.score - a.score);
      const merged = new Map();
      for (const c of cand.slice(0, beam)) {
        const blank = c.v === 0 || c.v === 2;
        const ys = blank ? c.h.ys : [...c.h.ys, c.v], ts = blank ? c.h.ts : [...c.h.ts, chunk * T + t];
        const key = ys.slice(-40).join(',') + '|' + ys.length, old = merged.get(key);
        if (old) old.lp = Math.max(old.lp, c.lp) + Math.log1p(Math.exp(-Math.abs(old.lp - c.lp)));
        else merged.set(key, { ys, ts, lp: c.lp, cur: c.cur, kept: c.kept, trial: c.trial });
      }
      hyps = [...merged.values()];
    }
    onProgress && onProgress(Math.min(1, (off + T_SHIFT) / frames));
  }
  const total = (h) => h.lp + h.kept + (wanted.has(h.cur) ? h.trial : 0);
  const best = hyps.reduce((a, b) => (total(b) > total(a) ? b : a));
  return toWords(best, table, audio.length / 16000);
}

function toWords(h, table, dur) {
  const words = [];
  h.ys.forEach((y, i) => {
    let p = table[y] || '';
    const at = Math.max(0, h.ts[i] * FRAME_SEC - DELAY), starts = p.startsWith('▁');
    p = p.replace(/▁/g, '');
    if (starts || !words.length) words.push({ t: p, s: at, last: at });
    else { const w = words[words.length - 1]; w.t += p; w.last = at; }
  });
  const out = words.filter(w => w.t);
  return out.map((w, i) => {
    const next = out[i + 1];
    const e = Math.min(w.last + 0.32, next ? next.s : dur, dur);
    return { t: w.t, s: Math.min(w.s, dur - 0.05), e: Math.max(e, w.s + 0.08) };
  });
}
