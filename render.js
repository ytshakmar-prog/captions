// מנוע הציור: אותו קוד מצייר את התצוגה המקדימה ואת הסרטון המיוצא

const DEFAULT_STYLE = {
  template: 'classic',
  font: 'Heebo', weight: 800, size: 0.078,
  textColor: '#ffffff', hlColor: '#ffd60a', hlText: '#111111',
  strokeColor: '#000000', stroke: 0.12,
  shadow: 0.35, shadowColor: '#000000',
  bg: 'none', bgColor: '#000000', bgOpacity: 0.55,
  hlMode: 'color', hlScale: 1.08,
  anim: 'pop', wpc: 3, lines: 2, posY: 0.72,
};

// התבניות המוכנות, כמו בלשונית "תבניות"
const TEMPLATES = [
  { id: 'classic', name: 'קלאסי', s: { font: 'Heebo', weight: 900, textColor: '#ffffff', hlColor: '#ffd60a', hlMode: 'color', stroke: 0.14, strokeColor: '#000000', shadow: 0.3, bg: 'none', anim: 'pop', wpc: 3, size: 0.078 } },
  { id: 'box', name: 'בולט', s: { font: 'Rubik', weight: 800, textColor: '#ffffff', hlColor: '#2f7bff', hlText: '#ffffff', hlMode: 'box', stroke: 0.1, strokeColor: '#000000', shadow: 0.2, bg: 'none', anim: 'pop', wpc: 3, size: 0.074 } },
  { id: 'karaoke', name: 'קריוקי', s: { font: 'Secular One', weight: 400, textColor: '#ffffff', hlColor: '#22d3ee', hlMode: 'karaoke', stroke: 0.12, strokeColor: '#000000', shadow: 0.3, bg: 'none', anim: 'fade', wpc: 4, size: 0.074 } },
  { id: 'single', name: 'מילה אחת', s: { font: 'Karantina', weight: 700, textColor: '#ffffff', hlColor: '#ffffff', hlMode: 'none', stroke: 0.1, strokeColor: '#000000', shadow: 0.4, bg: 'none', anim: 'pop', wpc: 1, size: 0.15 } },
  { id: 'yellow', name: 'צהוב', s: { font: 'Suez One', weight: 400, textColor: '#ffd60a', hlColor: '#ffffff', hlMode: 'color', stroke: 0.16, strokeColor: '#000000', shadow: 0.2, bg: 'none', anim: 'bounce', wpc: 2, size: 0.085 } },
  { id: 'neon', name: 'ניאון', s: { font: 'Rubik', weight: 700, textColor: '#b6ff3b', hlColor: '#ffffff', hlMode: 'color', stroke: 0, strokeColor: '#000000', shadow: 0.9, shadowColor: '#7cff00', bg: 'none', anim: 'fade', wpc: 3, size: 0.074 } },
  { id: 'minimal', name: 'מינימלי', s: { font: 'Assistant', weight: 700, textColor: '#ffffff', hlColor: '#ffffff', hlMode: 'none', stroke: 0, shadow: 0, bg: 'line', bgColor: '#000000', bgOpacity: 0.6, anim: 'fade', wpc: 6, size: 0.05, posY: 0.82 } },
  { id: 'cinema', name: 'קולנועי', s: { font: 'Frank Ruhl Libre', weight: 700, textColor: '#fff6e0', hlColor: '#ffcf70', hlMode: 'color', stroke: 0, shadow: 0.7, shadowColor: '#000000', bg: 'none', anim: 'slide', wpc: 4, size: 0.068 } },
  { id: 'pink', name: 'פופ', s: { font: 'Varela Round', weight: 400, textColor: '#ffffff', hlColor: '#ff3d81', hlText: '#ffffff', hlMode: 'box', stroke: 0.08, strokeColor: '#000000', shadow: 0.2, bg: 'none', anim: 'bounce', wpc: 2, size: 0.08 } },
  { id: 'type', name: 'מקלדת', s: { font: 'IBM Plex Sans Hebrew', weight: 700, textColor: '#ffffff', hlColor: '#2f7bff', hlMode: 'color', stroke: 0, shadow: 0, bg: 'line', bgColor: '#111111', bgOpacity: 0.85, anim: 'typewriter', wpc: 5, size: 0.058 } },
  { id: 'hand', name: 'כתב יד', s: { font: 'Playpen Sans Hebrew', weight: 700, textColor: '#ffffff', hlColor: '#ffd60a', hlMode: 'color', stroke: 0.1, strokeColor: '#1b1b1b', shadow: 0.3, bg: 'none', anim: 'pop', wpc: 3, size: 0.07 } },
  { id: 'green', name: 'זית וזהב', s: { font: 'Secular One', weight: 400, textColor: '#ffffff', hlColor: '#d4a72c', hlText: '#ffffff', hlMode: 'box', stroke: 0.1, strokeColor: '#1f2a12', shadow: 0.2, bg: 'none', anim: 'pop', wpc: 3, size: 0.074 } },
];

const ASPECTS = { 'orig': null, '9:16': 9 / 16, '4:5': 4 / 5, '1:1': 1, '16:9': 16 / 9 };

function outSize(project, shortSide) {
  const a = ASPECTS[project.aspect] || (project.width / project.height) || 9 / 16;
  if (a < 1) { const w = shortSide; return { w: even(w), h: even(w / a) }; }
  const h = shortSide; return { w: even(h * a), h: even(h) };
}
function even(n) { return Math.round(n / 2) * 2; }

function drawVideo(ctx, W, H, video, fit) {
  const vw = video.videoWidth, vh = video.videoHeight;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (!vw || !vh) return;
  const cover = Math.max(W / vw, H / vh), contain = Math.min(W / vw, H / vh);
  if (fit === 'blur' && Math.abs(cover - contain) > 0.001) {
    ctx.save();
    try { ctx.filter = 'blur(' + Math.round(Math.min(W, H) / 22) + 'px) brightness(0.6)'; } catch (e) {}
    const s = cover * 1.08;
    ctx.drawImage(video, (W - vw * s) / 2, (H - vh * s) / 2, vw * s, vh * s);
    ctx.restore();
    ctx.filter = 'none';
    ctx.drawImage(video, (W - vw * contain) / 2, (H - vh * contain) / 2, vw * contain, vh * contain);
  } else {
    const s = fit === 'fit' ? contain : cover;
    ctx.drawImage(video, (W - vw * s) / 2, (H - vh * s) / 2, vw * s, vh * s);
  }
}

// מוצא את הכתובית שצריכה להופיע ברגע t
function activeCaption(caps, t) {
  for (let i = 0; i < caps.length; i++) {
    const c = caps[i];
    const next = caps[i + 1];
    const end = Math.min(c.e + 0.35, next ? next.s : c.e + 0.35);
    if (t >= c.s && t < Math.max(end, c.e)) return c;
  }
  return null;
}

function easeOutBack(x) { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

function hexA(hex, a) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, h / 2, w / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCaption(ctx, W, H, cap, st, t, opts = {}) {
  if (!cap || !cap.words || !cap.words.length) return;
  st = Object.assign({}, DEFAULT_STYLE, st);
  // תבנית טקסט שנבחרה לכתובית הזו (ציטוט פסוק וכו')
  const fmt = cap.fmt || null;
  if (fmt && fmt.s) for (const k in fmt.s) if (fmt.s[k] !== null && fmt.s[k] !== undefined && fmt.s[k] !== '' && k !== 'sizeMul') st[k] = fmt.s[k];
  const base = Math.min(W, H);
  const fs = Math.max(8, st.size * base * (fmt && fmt.s && fmt.s.sizeMul ? fmt.s.sizeMul : 1));
  const font = `${st.weight} ${fs}px "${st.font}", "Heebo", sans-serif`;
  ctx.save();
  ctx.font = font;
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;

  const anim = st.anim;
  const nik = opts.nikud;
  let words = cap.words.map(w => ({ ...w, text: String(nik && w.n ? w.n : w.t).trim() })).filter(w => w.text);
  if (fmt && words.length) {
    if (fmt.pre) words[0].text = fmt.pre + words[0].text;
    if (fmt.suf) { const l = words[words.length - 1]; if (!l.text.endsWith(fmt.suf)) l.text = l.text + fmt.suf; }
  }
  if (anim === 'typewriter') words = words.filter(w => w.s <= t + 0.02);
  if (!words.length) { ctx.restore(); return; }

  // שבירת שורות מימין לשמאל
  // הרווח של הגופן לבדו לא מספיק: קו המתאר, ההגדלה והרקע של המילה המודגשת נכנסים לתוכו.
  // לכן מוסיפים את מה שהם תופסים, כך שתמיד נשאר רווח ברור בין מילים
  const grow = st.hlMode !== 'none' && st.hlScale > 1 ? fs * 0.08 : 0; // כמה המילה המודגשת יכולה לגדול לכל צד
  // בגופני קישוט הציור עצמו חורג מרוחב האות, אז מוסיפים גם את החריגה
  let over = 0;
  for (const w of words) {
    const m = ctx.measureText(w.text);
    w.w = m.width;
    over = Math.max(over, Math.max(0, m.actualBoundingBoxRight || 0) + Math.max(0, (m.actualBoundingBoxLeft || 0) - m.width));
  }
  const space = over + Math.max(ctx.measureText(' ').width, fs * 0.25) + Math.max(0, st.stroke) * fs + grow + (st.hlMode === 'box' ? fs * 0.1 : 0);
  const maxW = W * 0.86;
  const lines = [[]]; let lw = 0;
  for (const w of words) {
    const cur = lines[lines.length - 1];
    if (cur.length && lw + space + w.w > maxW) { lines.push([w]); lw = w.w; }
    else { cur.push(w); lw += (cur.length > 1 ? space : 0) + w.w; }
  }
  const lh = fs * (nik ? 1.4 : 1.22);
  const blockH = lh * lines.length;
  const src = fmt && fmt.src ? String(fmt.src).trim() : '';
  let cy = st.posY * H - blockH / 2 + lh / 2;

  // אנימציית כניסה של הכתובית כולה
  const age = t - cap.s;
  let alpha = 1, dy = 0, gScale = 1;
  if (anim === 'fade') alpha = clamp(age / 0.18, 0, 1);
  if (anim === 'slide') { const p = clamp(age / 0.22, 0, 1); alpha = p; dy = (1 - p) * fs * 0.6; }
  if (anim === 'pop') gScale = 0.82 + 0.18 * easeOutBack(clamp(age / 0.2, 0, 1));
  ctx.globalAlpha = alpha;
  if (gScale !== 1) {
    const cx = W / 2, cyy = st.posY * H;
    ctx.translate(cx, cyy); ctx.scale(gScale, gScale); ctx.translate(-cx, -cyy);
  }

  // המילה הפעילה: האחרונה שכבר התחילה
  let activeIdx = -1;
  for (let i = 0; i < words.length; i++) if (words[i].s <= t) activeIdx = i;

  // מסגרת סביב כל הכתובית
  if (st.bg === 'box') {
    let maxLine = 0;
    for (const line of lines) maxLine = Math.max(maxLine, line.reduce((a, w) => a + w.w, 0) + space * (line.length - 1));
    const px = fs * 0.55, py = fs * 0.35;
    const extra = src ? fs * 0.75 : 0;
    ctx.fillStyle = hexA(st.bgColor, st.bgOpacity);
    roundRect(ctx, W / 2 - maxLine / 2 - px, cy - lh / 2 - py + dy, maxLine + px * 2, blockH + py * 2 + extra, fs * 0.3);
    ctx.fill();
  }
  // רקע לשורה
  if (st.bg === 'line') {
    ctx.fillStyle = hexA(st.bgColor, st.bgOpacity);
    let yy = cy;
    for (const line of lines) {
      const tw = line.reduce((a, w) => a + w.w, 0) + space * (line.length - 1);
      const px = fs * 0.38, py = fs * 0.16;
      roundRect(ctx, W / 2 - tw / 2 - px, yy - lh / 2 + py * 0.2 + dy, tw + px * 2, lh - py * 0.4, fs * 0.28);
      ctx.fill();
      yy += lh;
    }
  }

  let idx = 0;
  for (const line of lines) {
    const tw = line.reduce((a, w) => a + w.w, 0) + space * (line.length - 1);
    let x = W / 2 + tw / 2;
    for (const w of line) {
      const i = idx++;
      const isActive = i === activeIdx;
      const isPast = i < activeIdx;
      let color = st.textColor;
      if (st.hlMode === 'color' && isActive) color = st.hlColor;
      if (st.hlMode === 'karaoke' && (isActive || isPast)) color = st.hlColor;
      if (st.hlMode === 'box' && isActive) color = st.hlText || '#fff';

      const cx = x - w.w / 2, y = cy + dy;
      ctx.save();
      let sc = 1, wy = 0;
      if (isActive && st.hlMode !== 'none') sc = Math.min(st.hlScale, 1 + 2 * grow / w.w);
      if (isActive && anim === 'bounce') { const p = clamp((t - w.s) / 0.25, 0, 1); wy = -Math.sin(p * Math.PI) * fs * 0.18; }
      if (isActive && anim === 'pop') { const p = clamp((t - w.s) / 0.15, 0, 1); sc *= 0.9 + 0.1 * easeOutBack(p); }
      ctx.translate(cx, y + wy); ctx.scale(sc, sc); ctx.translate(-cx, -(y + wy));

      if (st.hlMode === 'box' && isActive) {
        ctx.fillStyle = st.hlColor;
        const px = fs * 0.16;
        roundRect(ctx, x - w.w - px, y + wy - fs * 0.62, w.w + px * 2, fs * 1.24, fs * 0.22);
        ctx.fill();
      }
      if (st.shadow > 0) {
        ctx.shadowColor = hexA(st.shadowColor || '#000000', Math.min(1, st.shadow + 0.2));
        ctx.shadowBlur = fs * 0.35 * st.shadow * (st.shadowColor && st.shadowColor !== '#000000' ? 1.6 : 1);
        ctx.shadowOffsetY = st.shadowColor && st.shadowColor !== '#000000' ? 0 : fs * 0.05 * st.shadow;
      }
      if (st.stroke > 0) {
        ctx.lineWidth = st.stroke * fs;
        ctx.strokeStyle = st.strokeColor;
        ctx.strokeText(w.text, x, y + wy);
        ctx.shadowColor = 'transparent';
      }
      ctx.fillStyle = color;
      ctx.fillText(w.text, x, y + wy);
      ctx.restore();
      x -= w.w + space;
    }
    cy += lh;
  }

  // שורת מקור מתחת לכתובית (למשל: שמות ו, ב)
  if (src) {
    const ss = fs * 0.5;
    ctx.save();
    ctx.font = `600 ${ss}px "${st.font}", "Heebo", sans-serif`;
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = ss * 0.4;
    ctx.fillStyle = (fmt.s && fmt.s.srcColor) || '#e8dcc0';
    const txt = /^[(\[]/.test(src) ? src : '(' + src + ')';
    ctx.fillText(txt, W / 2, cy - lh / 2 + ss * 0.9 + dy);
    ctx.restore();
  }
  // אימוג'י מעל הכתובית
  if (cap.emoji) {
    const p = clamp(age / 0.25, 0, 1);
    const es = fs * 1.25 * (0.6 + 0.4 * easeOutBack(p));
    ctx.font = `${es}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    ctx.textAlign = 'center';
    ctx.shadowColor = 'transparent';
    ctx.fillText(cap.emoji, W / 2, st.posY * H - blockH / 2 - es * 0.55 + dy);
  }
  ctx.restore();
}

function drawFrame(ctx, W, H, video, t, project) {
  drawVideo(ctx, W, H, video, project.fit);
  if (project.showCaps !== false) drawCaption(ctx, W, H, activeCaption(project.captions || [], t), project.style, t, { nikud: !!project.nikud });
}

// מילים שנצמדות למה שבא אחריהן, ולכן לא טוב לסיים בהן כתובית
const LEANING = new Set('את של על עם אל כל כי אם אז גם לא אין יש זה זו זאת וזה וזו הוא היא הם הן אני אתה אתם אנחנו אבל או כדי עד בלי מה איך איזה איזו מי שלא ולא רק כמו בין לפני אחרי תחת אצל ואז ואת ועל וגם כבר רבי הרב רב שאני שהוא שהיא שיש ויש'.split(' '));
const bareWord = (t) => String(t).replace(/[\u0591-\u05C7"'״׳.,!?;:()…-]/g, '');

// בונה כתוביות מרשימת מילים מתוזמנות. מחלק כל משפט לקבוצות מאוזנות:
// לא משאיר מילה אחת לבד, מעדיף לעצור בפסיק או בהפסקה, ולא עוצר אחרי מילה כמו "את".
// כדי להציל מילה בודדת מותר לחרוג במילה אחת מהכמות שנבחרה.
function groupWords(words, wpc) {
  const caps = [];
  const push = (ws) => caps.push({ id: uid(), s: ws[0].s, e: ws[ws.length - 1].e, words: ws.map(w => ({ ...w, t: w.t.trim() })) });
  if (wpc <= 1) { words.forEach(w => push([w])); return caps; }
  let run = [];
  const flush = () => { if (run.length) splitRun(run, wpc).forEach(push); run = []; };
  words.forEach((w, i) => {
    const prev = words[i - 1];
    if (prev && (w.s - prev.e > 0.7 || /[.!?…]["'״׳)]*$/.test(prev.t.trim()))) flush();
    run.push(w);
  });
  flush();
  return caps;
}

function splitRun(ws, wpc) {
  const n = ws.length, best = [0], from = [0];
  for (let end = 1; end <= n; end++) {
    best[end] = Infinity;
    for (let len = 1; len <= Math.min(wpc + 1, end); len++) {
      const last = ws[end - 1], next = ws[end];
      let cost = len > wpc ? 2.5 : (wpc - len) * 0.8;
      if (len === 1 && n > 1) cost += 6;
      if (next) {
        if (/[,;:]$/.test(last.t.trim())) cost -= 1.5;
        else if (LEANING.has(bareWord(last.t))) cost += 2;
        if (next.s - last.e > 0.25) cost -= 1.5;
      }
      // פסיק או הפסקה באמצע הכתובית: עדיף לחתוך שם
      for (let k = end - len; k < end - 1; k++) if (/[,;:]$/.test(ws[k].t.trim()) || ws[k + 1].s - ws[k].e > 0.4) cost += 2;
      const total = best[end - len] + cost;
      if (total < best[end]) { best[end] = total; from[end] = end - len; }
    }
  }
  const out = [];
  for (let e = n; e > 0; e = from[e]) out.unshift(ws.slice(from[e], e));
  return out;
}
function flattenWords(caps) {
  return caps.flatMap(c => c.words.map(w => ({ ...w })));
}
function uid() { return Math.random().toString(36).slice(2, 10); }

// תבניות טקסט קבועות: כלי עריכה שמחילים על כתובית לפי בחירה
const TEXT_TEMPLATES = [
  { id: 'verse', name: 'ציטוט פסוק', pre: '"', suf: '"', src: true, s: { font: 'Frank Ruhl Libre', weight: 700, textColor: '#ffe7a3', hlColor: '#ffffff', hlMode: 'color', anim: 'fade' } },
  { id: 'chazal', name: 'מאמר חז״ל', pre: '"', suf: '"', src: true, s: { font: 'David Libre', weight: 700, textColor: '#ffffff', hlColor: '#d4a72c', hlMode: 'karaoke', bg: 'box', bgColor: '#1c1a14', bgOpacity: 0.7, anim: 'fade' } },
  { id: 'strong', name: 'הדגשה חזקה', pre: '', suf: '', s: { textColor: '#ffd60a', hlColor: '#ffffff', hlMode: 'none', sizeMul: 1.3, anim: 'pop' } },
  { id: 'title', name: 'כותרת', pre: '', suf: '', s: { weight: 900, textColor: '#ffffff', hlMode: 'none', sizeMul: 1.35, bg: 'box', bgColor: '#2f7bff', bgOpacity: 1, stroke: 0, posY: 0.2, anim: 'pop' } },
  { id: 'aside', name: 'הערה בסוגריים', pre: '(', suf: ')', s: { weight: 500, textColor: '#d6dbe6', hlMode: 'none', sizeMul: 0.8, anim: 'fade' } },
  { id: 'question', name: 'שאלה', pre: '', suf: '?', s: { textColor: '#22d3ee', hlColor: '#ffffff', anim: 'bounce' } },
  { id: 'exclaim', name: 'קריאה', pre: '', suf: '!', s: { textColor: '#ff7a00', hlColor: '#ffffff', sizeMul: 1.15, anim: 'bounce' } },
  { id: 'army', name: 'רוח הלחימה', pre: '', suf: '', s: { font: 'Secular One', weight: 400, textColor: '#ffffff', hlColor: '#d4a72c', hlMode: 'box', hlText: '#1f2a12', bg: 'box', bgColor: '#4b5a2a', bgOpacity: 0.9, stroke: 0, anim: 'pop' } },
];
