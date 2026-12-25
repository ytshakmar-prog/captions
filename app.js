// כתוביות – אפליקציה ליצירת כתוביות אוטומטיות לסרטונים
'use strict';

/* ================= אייקונים ================= */
const I = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC = {
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  x: I('<path d="M18 6 6 18M6 6l12 12"/>'),
  gear: I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
  search: I('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'),
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/></svg>',
  undo: I('<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'),
  redo: I('<path d="m15 14 5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>'),
  style: I('<path d="M4 7V5h16v2M9 19h6M12 5v14"/>'),
  text: I('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 15h4M13 15h4M7 11h10"/>'),
  addCap: I('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M12 9v6M9 12h6"/>'),
  trim: I('<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12"/>'),
  ratio: I('<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M3 8v8M21 8v8"/>'),
  mic: I('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
  trash: I('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>'),
  share: I('<path d="M4 12v8h16v-8M16 6l-4-4-4 4M12 2v14"/>'),
  download: I('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>'),
  eye: I('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  back: I('<path d="m9 18 6-6-6-6"/>'),
  quote: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 7H6a2 2 0 0 0-2 2v4h4v4l3-4V8a1 1 0 0 0-1-1zm10 0h-4a2 2 0 0 0-2 2v4h4v4l3-4V8a1 1 0 0 0-1-1z"/></svg>',
  nikud: I('<path d="M6 6h11v8"/><path d="M5 18h1M9 18h1M14 18h1"/><circle cx="18" cy="18" r=".6"/>'),
  spell: I('<path d="m4 17 4-10 4 10M5.5 13.5h5"/><path d="m14 15 2.5 2.5L21 12"/>'),
  book: I('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>'),
  join: I('<path d="M12 3v6M9 6.5l3 3 3-3M12 21v-6M9 17.5l3-3 3 3M4 12h16"/>'),
  edit: I('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
};

/* ================= שמירה מקומית (IndexedDB) ================= */
const DB = {
  db: null,
  open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('captions-app', 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        d.createObjectStore('projects', { keyPath: 'id' });
        d.createObjectStore('videos');
        d.createObjectStore('fonts', { keyPath: 'name' });
      };
      r.onsuccess = () => { DB.db = r.result; res(); };
      r.onerror = () => rej(r.error);
    });
  },
  tx(store, mode, fn) {
    return new Promise((res, rej) => {
      const t = DB.db.transaction(store, mode);
      const s = t.objectStore(store);
      const out = fn(s);
      t.oncomplete = () => res(out && out.result !== undefined ? out.result : out);
      t.onerror = () => rej(t.error);
    });
  },
  all(store) { return DB.tx(store, 'readonly', s => s.getAll()); },
  get(store, k) { return DB.tx(store, 'readonly', s => s.get(k)); },
  put(store, v, k) { return DB.tx(store, 'readwrite', s => k !== undefined ? s.put(v, k) : s.put(v)); },
  del(store, k) { return DB.tx(store, 'readwrite', s => s.delete(k)); },
};

/* ================= חיבור למחשב ================= */
// כשהאפליקציה נפתחת מהמחשב, יש לה מנוע תמלול מקצועי ושמירה קבועה בקובץ. באינטרנט או בטלפון זה פשוט לא קיים.
const PC = {
  on: false, engine: false,
  async init() {
    try {
      const r = await fetch('api/ping', { cache: 'no-store' });
      const j = r.ok ? await r.json() : null;
      if (!j || j.app !== 'captions') return;
      PC.on = true; PC.engine = !!j.engine;
      const d = await (await fetch('api/data', { cache: 'no-store' })).json();
      if (d.error) { PC.on = false; return; }
      const push = {};
      for (const k of ['cap-dict', 'cap-tpls', 'cap-styles']) {
        if (Array.isArray(d[k])) localStorage.setItem(k, JSON.stringify(d[k]));
        else if (localStorage.getItem(k)) push[k] = JSON.parse(localStorage.getItem(k));
      }
      if (typeof d['cap-terms'] === 'string') Settings.set({ terms: d['cap-terms'] });
      if (Object.keys(push).length) PC.save(push);
      // בפעם הראשונה עוברים לבד למנוע המדויק
      if (PC.engine && !Settings.get().pcSeen) Settings.set({ engine: 'pc', pcSeen: true });
    } catch (e) { /* אין שרת: עובדים כרגיל */ }
  },
  async save(obj) {
    if (!PC.on) return;
    try { const r = await fetch('api/data', { method: 'POST', body: JSON.stringify(obj) }); if (!r.ok) throw 0; }
    catch (e) { toast('השמירה בקובץ שבמחשב לא הצליחה'); }
  },
};
function storeList(key, list) { localStorage.setItem(key, JSON.stringify(list)); PC.save({ [key]: list }); }

/* ================= הגדרות ================= */
const Settings = {
  get() {
    try { return Object.assign({ engine: 'heb', model: 'small', lang: 'he', groqKey: '', quality: 1080, aspect: '9:16', proof: true, terms: '', nikudGenre: 'rabbinic' }, JSON.parse(localStorage.getItem('cap-settings') || '{}')); }
    catch (e) { return { engine: 'heb', model: 'small', lang: 'he', groqKey: '', quality: 1080, aspect: '9:16' }; }
  },
  set(p) { localStorage.setItem('cap-settings', JSON.stringify(Object.assign(Settings.get(), p))); },
};

const LANGS = [['he', 'עברית'], ['en', 'English'], ['ar', 'العربية'], ['ru', 'Русский'], ['yi', 'ייִדיש'], ['auto', 'זיהוי אוטומטי']];
const WHISPER_LANG = { he: 'hebrew', en: 'english', ar: 'arabic', ru: 'russian', yi: 'yiddish' };

/* ================= עזרים ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const video = $('#srcVideo');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (t) => { t = Math.max(0, t || 0); const m = Math.floor(t / 60), s = Math.floor(t % 60); return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); };
const fmtLong = (t) => { const m = Math.floor(t / 60), s = Math.round(t % 60); return m ? `${m} דק׳ ${s} שנ׳` : `${s} שנ׳`; };
function relDate(ts) {
  const d = new Date(ts), now = new Date();
  const day = 864e5, diff = Math.floor((new Date(now.toDateString()) - new Date(d.toDateString())) / day);
  if (diff === 0) return 'היום';
  if (diff === 1) return 'אתמול';
  return d.toLocaleDateString('he-IL', { day: 'numeric', month: 'short' });
}
let toastTimer;
function toast(msg, action, fn, ms = 3500) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>` + (action ? `<button>${esc(action)}</button>` : '');
  if (action) t.querySelector('button').onclick = () => { t.classList.remove('show'); fn(); };
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), ms);
}

/* ================= מצב ================= */
const S = {
  view: 'home',
  projects: [],
  query: '',
  p: null,         // הפרויקט הפתוח
  url: null,       // כתובת הסרטון הפתוח
  thumbs: [],
  hist: [], fut: [],
  panel: null,     // style | text | trim | ratio | null
  tab: 'templates',
  job: null,       // מצב תמלול
  pps: 90,         // פיקסלים לשנייה בציר הזמן
};

/* ================= מסך הבית ================= */
async function showHome() {
  stopEditor();
  S.view = 'home';
  S.projects = (await DB.all('projects')).sort((a, b) => b.updated - a.updated);
  renderHome();
}

function renderHome() {
  const q = S.query.trim();
  const list = S.projects.filter(p => !q || p.name.includes(q) || (p.captions || []).some(c => c.words.some(w => w.t.includes(q))));
  app.innerHTML = `
    <header class="top">
      <div class="brand"><img src="icon.svg" alt=""><h1>הסרטונים שלי</h1></div>
      <button class="icon-btn" id="goSettings" aria-label="הגדרות">${IC.gear}</button>
    </header>
    ${S.projects.length ? `<div class="search">${IC.search}<input id="q" type="search" placeholder="חיפוש לפי שם או מילה מהכתוביות" value="${esc(S.query)}"></div>` : ''}
    <main class="scroll">
      ${!S.projects.length ? `
        <div class="empty">
          <div class="art">
            <span style="bottom:44px;background:#fff;right:26px;left:26px"></span>
            <span style="bottom:24px;background:var(--gold);right:38px;left:38px"></span>
          </div>
          <h2>כתוביות לסרטון בדקה</h2>
          <p>בוחרים סרטון מהגלריה, והאפליקציה כותבת כתוביות לפי מה שנאמר בו. אחר כך מעצבים ומייצאים.</p>
          <button class="btn btn-primary" id="pick2">${IC.plus} בחר סרטון</button>
        </div>` :
        list.length ? `<div class="grid">${list.map(p => `
          <div class="card" data-id="${p.id}" role="button" tabindex="0">
            <div class="thumb" style="background-image:url('${p.thumb || ''}')">
              ${p.exported ? '<span class="badge">יוצא</span>' : ''}
              <span class="dur ltr">${fmt((p.trimOut ?? p.duration) - (p.trimIn || 0))}</span>
            </div>
            <div class="meta"><div class="name">${esc(p.name)}</div><div class="sub">${relDate(p.updated)} · ${(p.captions || []).length} כתוביות</div></div>
            <button class="more" data-more="${p.id}" aria-label="אפשרויות">${IC.more}</button>
          </div>`).join('')}</div>` :
        `<div class="empty"><h2>לא נמצא</h2><p>אין סרטון עם "${esc(q)}". נסה מילה אחרת.</p></div>`}
    </main>
    ${S.projects.length ? `<button class="btn btn-primary fab" id="pick">${IC.plus} סרטון חדש</button>` : ''}
  `;
  $('#goSettings').onclick = showSettings;
  const pick = () => $('#filePick').click();
  $('#pick') && ($('#pick').onclick = pick);
  $('#pick2') && ($('#pick2').onclick = pick);
  const qi = $('#q');
  if (qi) qi.oninput = () => { S.query = qi.value; const pos = qi.selectionStart; renderHome(); const n = $('#q'); n.focus(); n.setSelectionRange(pos, pos); };
  $$('.card').forEach(c => c.onclick = (e) => { if (e.target.closest('.more')) return; openProject(c.dataset.id); });
  $$('[data-more]').forEach(b => b.onclick = (e) => { e.stopPropagation(); projectMenu(b.dataset.more, b); });
}

function projectMenu(id, anchor) {
  closeMenus();
  const p = S.projects.find(x => x.id === id);
  const r = anchor.getBoundingClientRect(), ar = app.getBoundingClientRect();
  const m = document.createElement('div');
  m.className = 'menu';
  m.style.top = (r.bottom - ar.top + 4) + 'px';
  m.style.left = Math.max(8, r.left - ar.left) + 'px';
  m.innerHTML = `<button data-a="open">פתח</button><button data-a="rename">שנה שם</button><button data-a="dup">שכפל</button><button data-a="del" style="color:var(--danger)">מחק</button>`;
  app.appendChild(m);
  setTimeout(() => document.addEventListener('click', closeMenus, { once: true }), 0);
  m.onclick = async (e) => {
    const a = e.target.dataset.a; closeMenus();
    if (a === 'open') openProject(id);
    if (a === 'rename') {
      const n = prompt('שם חדש לסרטון', p.name);
      if (n && n.trim()) { p.name = n.trim(); await DB.put('projects', p); renderHome(); }
    }
    if (a === 'dup') {
      const blob = await DB.get('videos', id);
      const np = JSON.parse(JSON.stringify(p)); np.id = uid(); np.name = p.name + ' (עותק)'; np.updated = Date.now(); np.created = Date.now(); np.exported = false;
      await DB.put('videos', blob, np.id); await DB.put('projects', np); showHome();
    }
    if (a === 'del') {
      const blob = await DB.get('videos', id);
      await DB.del('projects', id); await DB.del('videos', id);
      S.projects = S.projects.filter(x => x.id !== id); renderHome();
      toast('הסרטון נמחק', 'ביטול', async () => { await DB.put('videos', blob, id); await DB.put('projects', p); showHome(); }, 6000);
    }
  };
}
function closeMenus() { $$('.menu').forEach(m => m.remove()); }

/* ================= סרטון חדש ================= */
$('#filePick').onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (f) newProjectSheet(f);
};

function probeVideo(blob) {
  return new Promise((res, rej) => {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    const url = URL.createObjectURL(blob);
    v.src = url;
    v.onloadeddata = async () => {
      v.currentTime = Math.min(1, (v.duration || 2) / 3);
      await new Promise(r => v.onseeked = r);
      const c = document.createElement('canvas');
      const s = 360 / Math.max(v.videoWidth, v.videoHeight);
      c.width = Math.round(v.videoWidth * s); c.height = Math.round(v.videoHeight * s);
      c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
      const out = { duration: v.duration, width: v.videoWidth, height: v.videoHeight, thumb: c.toDataURL('image/jpeg', 0.75) };
      URL.revokeObjectURL(url);
      res(out);
    };
    v.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad video')); };
  });
}

async function newProjectSheet(file) {
  let info;
  try { info = await probeVideo(file); }
  catch (e) { toast('לא הצלחתי לפתוח את הסרטון. נסה קובץ MP4 או MOV.'); return; }
  const st = Settings.get();
  let lang = st.lang, caps = true;
  const portrait = info.height >= info.width;
  let aspect = portrait ? '9:16' : 'orig';
  const name = file.name.replace(/\.[^.]+$/, '');
  const sheet = openSheet(`
    <h3>סרטון חדש</h3>
    <div class="clip"><div class="ct" style="background-image:url('${info.thumb}')"></div><div><b>${esc(name)}</b><span>${fmtLong(info.duration)} · <span class="ltr">${info.width}×${info.height}</span></span></div></div>
    <div class="box">
      <div class="row"><div><b>הוסף כתוביות</b><small>תמלול אוטומטי של הדיבור</small></div><button class="toggle on" id="capT" aria-label="הוסף כתוביות"></button></div>
      <div id="langWrap"><div class="label">שפת הדיבור</div><div class="chips" id="langs">${LANGS.map(([k, v]) => `<button class="chip ${k === lang ? 'on' : ''}" data-k="${k}">${v}</button>`).join('')}</div></div>
    </div>
    <div class="box">
      <div class="label" style="margin-top:0">גודל הסרטון</div>
      <div class="chips" id="asp">${[['9:16', 'סטורי 9:16'], ['4:5', 'פיד 4:5'], ['1:1', 'ריבוע'], ['16:9', 'יוטיוב 16:9'], ['orig', 'מקורי']].map(([k, v]) => `<button class="chip ${k === aspect ? 'on' : ''}" data-k="${k}">${v}</button>`).join('')}</div>
    </div>
    <button class="btn btn-primary btn-block" id="create">צור פרויקט</button>
  `);
  $('#capT', sheet).onclick = (e) => { caps = !caps; e.currentTarget.classList.toggle('on', caps); $('#langWrap', sheet).style.display = caps ? '' : 'none'; };
  $('#langs', sheet).onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; lang = b.dataset.k; $$('#langs .chip', sheet).forEach(x => x.classList.toggle('on', x === b)); };
  $('#asp', sheet).onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; aspect = b.dataset.k; $$('#asp .chip', sheet).forEach(x => x.classList.toggle('on', x === b)); };
  $('#create', sheet).onclick = async () => {
    Settings.set({ lang });
    const p = {
      id: uid(), name, created: Date.now(), updated: Date.now(),
      duration: info.duration, width: info.width, height: info.height, thumb: info.thumb,
      lang, aspect, fit: 'cover', trimIn: 0, trimOut: info.duration,
      captions: [], style: { ...DEFAULT_STYLE }, exported: false,
    };
    await DB.put('videos', file, p.id);
    await DB.put('projects', p);
    closeSheet();
    await openProject(p.id, caps);
  };
}

/* ================= גיליון תחתון ================= */
function openSheet(html, onClose) {
  closeSheet();
  const scrim = document.createElement('div'); scrim.className = 'scrim';
  const sh = document.createElement('div'); sh.className = 'sheet'; sh.innerHTML = '<div class="grab"></div>' + html;
  scrim.onclick = () => { closeSheet(); onClose && onClose(); };
  app.append(scrim, sh);
  return sh;
}
function closeSheet() { $$('.scrim, .sheet').forEach(x => x.remove()); }

/* ================= העורך ================= */
let cv, ctx, raf = 0, dirty = true, userScroll = false, scrollTimer = 0, saveTimer = 0;

async function openProject(id, autoTranscribe) {
  const p = await DB.get('projects', id);
  const blob = await DB.get('videos', id);
  if (!p || !blob) { toast('הסרטון לא נמצא'); return showHome(); }
  S.p = p; S.view = 'editor'; S.panel = null; S.hist = []; S.fut = []; S.thumbs = [];
  if (S.url) URL.revokeObjectURL(S.url);
  S.url = URL.createObjectURL(blob);
  video.src = S.url;
  video.muted = false;
  await new Promise(r => { video.onloadeddata = r; video.onerror = r; });
  video.currentTime = p.trimIn || 0;
  loadFont(p.style.font, p.style.weight).then(() => dirty = true);
  renderEditor();
  makeThumbs();
  if (autoTranscribe) transcribe();
}

function stopEditor() {
  cancelAnimationFrame(raf); raf = 0;
  if (!video.paused) video.pause();
  if (S.p) saveNow();
}

function renderEditor() {
  const p = S.p;
  app.innerHTML = `
    <header class="ed-top">
      <button class="icon-btn" id="close" aria-label="סגור">${IC.x}</button>
      <button class="pill" id="export">ייצוא</button>
    </header>
    <section class="stage" id="stage"><canvas id="cv"></canvas><div id="status"></div></section>
    <div id="bottom"></div>
  `;
  cv = $('#cv'); ctx = cv.getContext('2d');
  $('#close').onclick = showHome;
  $('#export').onclick = exportSheet;
  cv.onclick = () => togglePlay();
  renderBottom();
  renderStatus();
  sizeCanvas();
  // כל שינוי במקום הפנוי (סרגל כלים, לוח סגנון, סיבוב הטלפון) מחשב מחדש, כדי שהתמונה לא תימתח
  stageWatch && stageWatch.disconnect();
  if (window.ResizeObserver) { stageWatch = new ResizeObserver(() => { if (S.view === 'editor') sizeCanvas(); }); stageWatch.observe($('#stage')); }
  dirty = true;
  if (!raf) loop();
}

let stageWatch = null;
function sizeCanvas() {
  const stage = $('#stage');
  if (!cv || !stage) return;
  const { w, h } = outSize(S.p, 1000);
  const aw = stage.clientWidth - 28, ah = stage.clientHeight - 8;
  const s = Math.min(aw / w, ah / h);
  const cw = Math.max(40, Math.floor(w * s)), ch = Math.max(40, Math.floor(h * s));
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  dirty = true;
}
window.addEventListener('resize', () => { if (S.view === 'editor') sizeCanvas(); });

function loop() {
  raf = requestAnimationFrame(loop);
  const p = S.p;
  if (!p || !cv) return;
  const t = video.currentTime;
  if (!video.paused && t >= (p.trimOut ?? p.duration) - 0.03) { video.pause(); video.currentTime = p.trimIn || 0; updatePlayBtn(); }
  if (!video.paused || dirty) {
    drawFrame(ctx, cv.width, cv.height, video, t, p);
    dirty = false;
    syncTimeline(t);
  }
}

function togglePlay() {
  if (video.paused) {
    const p = S.p;
    if (video.currentTime < (p.trimIn || 0) || video.currentTime >= (p.trimOut ?? p.duration) - 0.05) video.currentTime = p.trimIn || 0;
    video.play().catch(() => {});
  } else video.pause();
  updatePlayBtn();
}
video.onpause = video.onplay = () => updatePlayBtn();
video.onseeked = () => { dirty = true; };
function updatePlayBtn() { const b = $('#playBtn'); if (b) b.innerHTML = video.paused ? IC.play : IC.pause; }

/* ---------- החלק התחתון: ציר זמן וכלים, או לוח ---------- */
function renderBottom() {
  const b = $('#bottom');
  if (!b) return;
  if (S.panel === 'style') return renderStylePanel(b);
  const p = S.p;
  const total = p.duration;
  b.innerHTML = `
    <div class="panel">
      <div class="ctrl">
        <div class="grp">
          <button class="icon-btn" id="undo" aria-label="בטל" ${S.hist.length ? '' : 'disabled style="opacity:.35"'}>${IC.undo}</button>
          <button class="icon-btn" id="redo" aria-label="בצע שוב" ${S.fut.length ? '' : 'disabled style="opacity:.35"'}>${IC.redo}</button>
        </div>
        <div class="time ltr" id="time">${fmt(video.currentTime)} / ${fmt(total)}</div>
        <button class="play" id="playBtn" aria-label="נגן">${video.paused ? IC.play : IC.pause}</button>
      </div>
      <div class="tl-wrap">
        <div class="tl" id="tl"><div class="tl-inner" id="tlIn"></div></div>
        <div class="playhead"></div>
      </div>
      <nav class="tools">
        <button class="tool" data-t="style">${IC.style}סגנון</button>
        <button class="tool" data-t="text">${IC.text}עריכת טקסט</button>
        <button class="tool" data-t="tpl">${IC.quote}תבניות טקסט</button>
        <button class="tool" data-t="nikud">${IC.nikud}ניקוד</button>
        <button class="tool" data-t="spell">${IC.spell}תיקון כתיב</button>
        <button class="tool" data-t="add">${IC.addCap}הוסף כתובית</button>
        <button class="tool" data-t="trim">${IC.trim}חיתוך</button>
        <button class="tool" data-t="ratio">${IC.ratio}גודל</button>
        <button class="tool" data-t="redo">${IC.mic}תמלול מחדש</button>
      </nav>
    </div>`;
  $('#playBtn').onclick = togglePlay;
  $('#undo').onclick = undo; $('#redo').onclick = redo;
  $$('.tool', b).forEach(t => t.onclick = () => toolClick(t.dataset.t));
  buildTimeline();
}

function buildTimeline() {
  const tl = $('#tl'), inn = $('#tlIn');
  if (!tl) return;
  const p = S.p, pps = S.pps;
  const half = tl.clientWidth / 2;
  const W = p.duration * pps;
  inn.style.width = (W + half * 2) + 'px';
  const capsHtml = (p.captions || []).map((c, i) =>
    `<button class="tl-cap" data-i="${i}" style="left:${half + c.s * pps + 2}px;width:${Math.max(16, (c.e - c.s) * pps - 4)}px">${esc(capText(c, true))}</button>`).join('');
  const n = S.thumbs.length || Math.ceil(p.duration);
  const tw = W / n;
  const th = S.thumbs.length ? S.thumbs.map(u => `<div style="width:${tw}px;background-image:url('${u}')"></div>`).join('') : '';
  const tin = (p.trimIn || 0) * pps, tout = (p.trimOut ?? p.duration) * pps;
  inn.innerHTML = `<div class="tl-caps">${capsHtml}</div>
    <div class="tl-thumbs" style="left:${half}px;width:${W}px">${th}</div>
    ${tin > 0 ? `<div class="tl-trim" style="left:${half}px;width:${tin}px"></div>` : ''}
    ${tout < W - 1 ? `<div class="tl-trim" style="left:${half + tout}px;width:${W - tout}px"></div>` : ''}`;
  tl.scrollLeft = video.currentTime * pps;
  $$('.tl-cap', inn).forEach(el => el.onclick = (e) => { e.stopPropagation(); const i = +el.dataset.i; video.pause(); video.currentTime = p.captions[i].s + 0.01; openCapEditor(i); });
  const markUser = () => { userScroll = true; clearTimeout(scrollTimer); scrollTimer = setTimeout(() => userScroll = false, 180); };
  tl.addEventListener('touchstart', markUser, { passive: true });
  tl.addEventListener('wheel', markUser, { passive: true });
  tl.addEventListener('pointerdown', markUser);
  tl.onscroll = () => {
    if (!userScroll) return;
    markUser();
    if (!video.paused) video.pause();
    const t = Math.min(p.duration, Math.max(0, tl.scrollLeft / pps));
    video.currentTime = t;
    $('#time') && ($('#time').textContent = `${fmt(t)} / ${fmt(p.duration)}`);
  };
}

let lastActive = -1;
function syncTimeline(t) {
  const tl = $('#tl');
  if (tl && !userScroll) tl.scrollLeft = t * S.pps;
  const tm = $('#time'); if (tm) tm.textContent = `${fmt(t)} / ${fmt(S.p.duration)}`;
  const caps = S.p.captions || [];
  const ac = activeCaption(caps, t);
  const ai = ac ? caps.indexOf(ac) : -1;
  if (ai !== lastActive) {
    $$('.tl-cap.on').forEach(x => x.classList.remove('on'));
    const el = $(`.tl-cap[data-i="${ai}"]`); el && el.classList.add('on');
    $$('.cap-row.on').forEach(x => x.classList.remove('on'));
    const r = $(`.cap-row[data-i="${ai}"]`); r && r.classList.add('on');
    lastActive = ai;
  }
}

async function makeThumbs() {
  const p = S.p, id = p.id;
  const n = Math.min(40, Math.max(6, Math.ceil(p.duration / 2)));
  const v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.src = S.url; v.preload = 'auto';
  await new Promise(r => { v.onloadeddata = r; v.onerror = r; });
  const c = document.createElement('canvas'); c.height = 96; c.width = Math.round(96 * (v.videoWidth / v.videoHeight || 0.56));
  const g = c.getContext('2d');
  const out = [];
  for (let i = 0; i < n; i++) {
    if (S.p?.id !== id) return;
    v.currentTime = (i + 0.5) * p.duration / n;
    await new Promise(r => { v.onseeked = r; setTimeout(r, 1500); });
    g.drawImage(v, 0, 0, c.width, c.height);
    out.push(c.toDataURL('image/jpeg', 0.6));
  }
  if (S.p?.id !== id) return;
  S.thumbs = out;
  if (!S.panel || S.panel !== 'style') buildTimeline();
}

/* ---------- היסטוריה ושמירה ---------- */
function snapshot() { const p = S.p; return JSON.stringify({ captions: p.captions, style: p.style, aspect: p.aspect, fit: p.fit, trimIn: p.trimIn, trimOut: p.trimOut, nikud: !!p.nikud, nikudGenre: p.nikudGenre, showCaps: p.showCaps }); }
function commit(fn, opts = {}) {
  S.hist.push(snapshot()); if (S.hist.length > 60) S.hist.shift();
  S.fut = [];
  fn();
  changed(opts);
}
function changed(opts = {}) {
  dirty = true;
  S.p.updated = Date.now();
  clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 400);
  if (opts.resize) sizeCanvas();
  if (!opts.keepBottom) renderBottom();
  else { const u = $('#undo'); if (u) { u.disabled = false; u.style.opacity = ''; } }
}
function restore(json) { Object.assign(S.p, JSON.parse(json)); loadFont(S.p.style.font, S.p.style.weight).then(() => dirty = true); changed({ resize: true }); }
function undo() { if (!S.hist.length) return; S.fut.push(snapshot()); restore(S.hist.pop()); }
function redo() { if (!S.fut.length) return; S.hist.push(snapshot()); restore(S.fut.pop()); }
async function saveNow() { clearTimeout(saveTimer); if (S.p) await DB.put('projects', S.p); }

/* ---------- כלים ---------- */
function toolClick(t) {
  video.pause();
  if (t === 'style') { S.panel = 'style'; renderBottom(); sizeCanvas(); }
  if (t === 'text') textSheet();
  if (t === 'add') addCaption();
  if (t === 'trim') trimSheet();
  if (t === 'tpl') tplSheet();
  if (t === 'nikud') nikudSheet();
  if (t === 'spell') spellSheet();
  if (t === 'ratio') ratioSheet();
  if (t === 'redo') {
    if (S.job) return toast('התמלול כבר רץ');
    if (S.p.captions.length && !confirm('לתמלל מחדש? הכתוביות הנוכחיות יוחלפו (אפשר לבטל אחר כך).')) return;
    langSheet();
  }
}

function langSheet() {
  let lang = S.p.lang || Settings.get().lang;
  const sh = openSheet(`<h3>תמלול מחדש</h3><p class="hint">באיזו שפה מדברים בסרטון?</p>
    <div class="chips" id="langs" style="margin-bottom:16px">${LANGS.map(([k, v]) => `<button class="chip ${k === lang ? 'on' : ''}" data-k="${k}">${v}</button>`).join('')}</div>
    <button class="btn btn-primary btn-block" id="go">תמלל</button>`);
  $('#langs', sh).onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; lang = b.dataset.k; $$('#langs .chip', sh).forEach(x => x.classList.toggle('on', x === b)); };
  $('#go', sh).onclick = () => { S.p.lang = lang; closeSheet(); transcribe(); };
}

function addCaption() {
  const t = video.currentTime;
  const caps = S.p.captions;
  const next = caps.find(c => c.s > t);
  const e = Math.min(t + 1.5, next ? next.s : S.p.duration);
  if (e - t < 0.3) return toast('אין כאן מקום לכתובית חדשה. הזז את הסמן קצת.');
  const text = prompt('מה לכתוב בכתובית?');
  if (!text || !text.trim()) return;
  commit(() => {
    caps.push(makeCap(text.trim(), t, e));
    caps.sort((a, b) => a.s - b.s);
  });
}
function makeCap(text, s, e, emoji) {
  const parts = text.split(/\s+/).filter(Boolean);
  const d = (e - s) / parts.length;
  return { id: uid(), s, e, emoji: emoji || '', words: parts.map((t, i) => ({ t, s: s + i * d, e: s + (i + 1) * d })) };
}
function setCapText(i, text, noOffer) {
  const c = S.p.captions[i];
  const parts = text.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return;
  const before = c.words.map(w => w.t);
  if (parts.length === c.words.length) parts.forEach((t, k) => { if (c.words[k].t !== t) { c.words[k].t = t; delete c.words[k].n; } });
  else { const n = makeCap(text, c.s, c.e, c.emoji); c.words = n.words; }
  if (S.p.nikud) setTimeout(() => ensureNikud(S.p), 50);
  if (!noOffer) setTimeout(() => offerRule(before, parts), 60);
}
// מחבר את הכתובית i עם זו שאחריה. התזמון של כל מילה נשמר
function joinCaps(i) {
  const caps = S.p.captions, a = caps[i], b = caps[i + 1];
  if (!a || !b) return;
  const m = { ...a, s: Math.min(a.s, b.s), e: Math.max(a.e, b.e), emoji: a.emoji || b.emoji || '', words: [...a.words, ...b.words] };
  if (!m.fmt && b.fmt) m.fmt = b.fmt;
  else if (a.fmt && b.fmt && a.fmt.id === b.fmt.id) m.fmt = { ...a.fmt, suf: b.fmt.suf || a.fmt.suf, src: b.fmt.src || a.fmt.src };
  caps.splice(i, 2, m);
}
// מפצל את הכתובית i, כך שהמילה מספר k פותחת כתובית חדשה
function splitCap(i, k) {
  const caps = S.p.captions, c = caps[i];
  if (!c || k < 1 || k >= c.words.length) return false;
  const w1 = c.words.slice(0, k), w2 = c.words.slice(k), at = Math.max(w2[0].s, c.s + 0.05);
  const a = { ...c, e: Math.max(c.s + 0.05, Math.min(w1[k - 1].e, at)), words: w1 };
  const b = { ...c, id: uid(), s: at, e: Math.max(c.e, at + 0.1), emoji: '', words: w2 };
  // בציטוט: הגרשיים נפתחים בראשונה ונסגרים בשנייה, וגם המקור מופיע רק בסוף
  if (c.fmt) { a.fmt = { ...c.fmt, suf: '', src: '' }; b.fmt = { ...c.fmt, pre: '' }; }
  caps.splice(i, 1, a, b);
  return true;
}
function deleteCap(i) {
  const c = S.p.captions[i];
  commit(() => S.p.captions.splice(i, 1));
  toast('הכתובית נמחקה', 'ביטול', undo, 5000);
  return c;
}

const EMOJIS = ['', '🔥', '❤️', '😂', '🙏', '💪', '👏', '✨', '🎉', '😍', '🤯', '👀', '💯', '✅', '❗', '🎵', '📖', '🕯️', '⭐', '😊', '🤝'];

function openCapEditor(i) {
  const c = S.p.captions[i];
  if (!c) return;
  let emoji = c.emoji || '';
  const sh = openSheet(`<h3>עריכת כתובית</h3><p class="hint ltr" style="text-align:right">${fmt(c.s)} – ${fmt(c.e)}</p>
    <input class="field" id="ct" value="${esc(c.words.map(w => w.t).join(' '))}" style="font-size:19px;font-weight:700;margin-bottom:14px">
    ${S.p.nikud ? `<div class="label" style="margin-top:0">הניקוד (אפשר לתקן)</div><input class="field" id="cn" value="${esc(c.words.map(w => w.n || w.t).join(' '))}" style="font-size:21px;font-weight:600;margin-bottom:14px;line-height:1.6">` : ''}
    <div class="label" style="margin-top:0">אימוג׳י מעל הכתובית</div>
    <div class="emoji-grid" id="eg" style="margin-bottom:16px">${EMOJIS.map(e => `<button class="${e === emoji ? 'on' : ''}" data-e="${e}">${e || '<span style="font-size:14px;color:var(--muted)">בלי</span>'}</button>`).join('')}</div>
    <div id="splitBox"></div>
    ${S.p.captions.length > 1 ? `<div class="label" style="margin-top:0">חיבור לכתובית אחת</div>
    <div class="join-two">
      ${i > 0 ? `<button class="btn btn-ghost" data-join="${i - 1}"><b>חבר לקודמת</b><small>${esc(capText(S.p.captions[i - 1]))}</small></button>` : ''}
      ${i < S.p.captions.length - 1 ? `<button class="btn btn-ghost" data-join="${i}"><b>חבר לבאה</b><small>${esc(capText(S.p.captions[i + 1]))}</small></button>` : ''}
    </div>` : ''}
    <div class="row" style="gap:10px">
      <button class="btn btn-ghost" id="del" style="color:var(--danger)">${IC.trash} מחק</button>
      <button class="btn btn-primary" id="ok" style="flex:1">שמור</button>
    </div>`);
  $('#eg', sh).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; emoji = b.dataset.e; $$('#eg button', sh).forEach(x => x.classList.toggle('on', x === b)); };
  const save = (noOffer, after) => {
    const v = $('#ct', sh).value, nEl = $('#cn', sh), nv = nEl ? nEl.value : null;
    const oldN = c.words.map(w => w.n || w.t).join(' ');
    closeSheet();
    commit(() => {
      setCapText(i, v, noOffer); c.emoji = emoji;
      if (nv !== null && nv.trim() !== oldN) { const np = nv.trim().split(/\s+/); if (np.length === c.words.length) np.forEach((x, k) => c.words[k].n = x); }
      after && after();
    });
  };
  $('#ok', sh).onclick = () => save();
  // פיצול: לוחצים על המילה שתפתח את הכתובית השנייה. הרשימה מתעדכנת תוך כדי הקלדה
  const drawSplit = () => {
    const ws = $('#ct', sh).value.trim().split(/\s+/).filter(Boolean);
    $('#splitBox', sh).innerHTML = ws.length < 2 ? '' : `<div class="label" style="margin-top:0">פיצול לשתיים: לחץ על המילה שתתחיל כתובית חדשה</div>
      <div class="split-words"><span>${esc(ws[0])}</span>${ws.slice(1).map((w, k) => `<button data-split="${k + 1}">${esc(w)}</button>`).join('')}</div>`;
  };
  drawSplit();
  $('#ct', sh).oninput = drawSplit;
  $('#splitBox', sh).onclick = (e) => {
    const b = e.target.closest('[data-split]'); if (!b) return;
    let ok = false;
    save(true, () => { ok = splitCap(i, +b.dataset.split); });
    if (ok) toast('הכתובית פוצלה לשתיים', 'ביטול', undo, 6000);
  };
  // קודם נשמר מה שהוקלד, ואז מחברים. החלון נפתח שוב על הכתובית המאוחדת, כדי שאפשר יהיה לחבר עוד
  $$('[data-join]', sh).forEach(b => b.onclick = () => {
    const at = +b.dataset.join;
    save(true, () => joinCaps(at));
    video.currentTime = S.p.captions[at].s + 0.01;
    openCapEditor(at);
    toast('הכתוביות חוברו', 'ביטול', () => { closeSheet(); undo(); }, 6000);
  });
  $('#del', sh).onclick = () => { closeSheet(); deleteCap(i); };
}

function textSheet(scroll = 0) {
  const caps = S.p.captions;
  const sh = openSheet(`<div class="row"><h3>עריכת טקסט</h3><button class="pill" id="done">סיום</button></div>
    <p class="hint">מתקנים מילה ישר בשורה. לחיצה על הזמן קופצת לרגע הזה. "חבר" הופך שתי שורות לכתובית אחת.</p>
    ${caps.length ? `<div class="cap-list">${caps.map((c, i) => `
      <div class="cap-row" data-i="${i}">
        <button class="tm ltr" data-seek="${i}">${fmt(c.s)}</button>
        <input value="${esc(c.words.map(w => w.t).join(' '))}" data-i="${i}">
        <button class="em" data-em="${i}" aria-label="אימוג׳י">${c.emoji || '<span style="color:var(--muted);font-size:13px">+😊</span>'}</button>
        <button class="del" data-del="${i}" aria-label="מחק">${IC.trash}</button>
      </div>${i < caps.length - 1 ? `<button class="join" data-join="${i}" aria-label="חבר את השורה הזו לשורה הבאה">${IC.join} חבר</button>` : ''}`).join('')}</div>` : `<div class="empty" style="padding:24px 0"><h2>אין עדיין כתוביות</h2><p>לחץ "תמלול מחדש" בסרגל הכלים, או הוסף כתובית ידנית.</p></div>`}`);
  sh.style.maxHeight = '70dvh';
  sh.scrollTop = scroll;
  $('#done', sh).onclick = closeSheet;
  $$('[data-join]', sh).forEach(b => b.onclick = () => {
    const y = sh.scrollTop;
    commit(() => joinCaps(+b.dataset.join));
    textSheet(y);
    toast('הכתוביות חוברו', 'ביטול', () => {
      const list = $('.cap-list'), top = list ? list.closest('.sheet').scrollTop : 0;
      undo();
      if (list) textSheet(top);
    }, 6000);
  });
  $$('input[data-i]', sh).forEach(inp => inp.onchange = () => commit(() => setCapText(+inp.dataset.i, inp.value), { keepBottom: false }));
  $$('[data-seek]', sh).forEach(b => b.onclick = () => { video.currentTime = caps[+b.dataset.seek].s + 0.01; dirty = true; });
  $$('[data-del]', sh).forEach(b => b.onclick = () => { closeSheet(); deleteCap(+b.dataset.del); textSheet(); });
  $$('[data-em]', sh).forEach(b => b.onclick = () => { closeSheet(); openCapEditor(+b.dataset.em); });
}

function trimSheet() {
  const p = S.p;
  let a = p.trimIn || 0, b = p.trimOut ?? p.duration;
  const sh = openSheet(`<h3>חיתוך</h3><p class="hint">בוחרים מאיפה הסרטון מתחיל ואיפה הוא נגמר.</p>
    <div class="sl-row"><div class="row"><b>התחלה</b><span class="ltr" id="av">${fmt(a)}</span></div><input type="range" class="slider" id="a" min="0" max="${p.duration}" step="0.1" value="${a}"></div>
    <div class="sl-row"><div class="row"><b>סוף</b><span class="ltr" id="bv">${fmt(b)}</span></div><input type="range" class="slider" id="b" min="0" max="${p.duration}" step="0.1" value="${b}"></div>
    <div class="row" style="gap:10px;margin-top:10px"><button class="btn btn-ghost" id="reset">בלי חיתוך</button><button class="btn btn-primary" id="ok" style="flex:1">שמור</button></div>`);
  const A = $('#a', sh), B = $('#b', sh);
  A.oninput = () => { a = Math.min(+A.value, b - 0.5); A.value = a; $('#av', sh).textContent = fmt(a); video.currentTime = a; dirty = true; };
  B.oninput = () => { b = Math.max(+B.value, a + 0.5); B.value = b; $('#bv', sh).textContent = fmt(b); video.currentTime = b; dirty = true; };
  $('#reset', sh).onclick = () => { closeSheet(); commit(() => { p.trimIn = 0; p.trimOut = p.duration; }); };
  $('#ok', sh).onclick = () => { closeSheet(); commit(() => { p.trimIn = a; p.trimOut = b; }); video.currentTime = a; };
}

function ratioSheet() {
  const p = S.p;
  const sh = openSheet(`<h3>גודל ומילוי</h3>
    <div class="label">יחס</div>
    <div class="chips" id="asp">${[['9:16', 'סטורי 9:16'], ['4:5', 'פיד 4:5'], ['1:1', 'ריבוע'], ['16:9', 'יוטיוב 16:9'], ['orig', 'מקורי']].map(([k, v]) => `<button class="chip ${k === p.aspect ? 'on' : ''}" data-k="${k}">${v}</button>`).join('')}</div>
    <div class="label">איך למלא את המסגרת</div>
    <div class="chips" id="fit">${[['cover', 'למלא (חיתוך שוליים)'], ['blur', 'רקע מטושטש'], ['fit', 'פסים שחורים']].map(([k, v]) => `<button class="chip ${k === p.fit ? 'on' : ''}" data-k="${k}">${v}</button>`).join('')}</div>
    <button class="btn btn-primary btn-block" id="ok" style="margin-top:18px">סיום</button>`);
  $('#asp', sh).onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; $$('#asp .chip', sh).forEach(x => x.classList.toggle('on', x === b)); commit(() => p.aspect = b.dataset.k, { resize: true }); };
  $('#fit', sh).onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; $$('#fit .chip', sh).forEach(x => x.classList.toggle('on', x === b)); commit(() => p.fit = b.dataset.k); };
  $('#ok', sh).onclick = closeSheet;
}

/* ---------- לוח הסגנון ---------- */
const TABS = [['templates', 'תבניות'], ['font', 'גופן'], ['color', 'צבע'], ['hl', 'הדגשה'], ['anim', 'אנימציה'], ['layout', 'מיקום וגודל']];
const COLORS = ['#ffffff', '#000000', '#ffd60a', '#ff3d81', '#2f7bff', '#22d3ee', '#b6ff3b', '#ff7a00', '#d4a72c', '#6b7f3a', '#e11d48', '#a855f7'];

function renderStylePanel(b) {
  b.innerHTML = `<div class="stylepanel">
    <div class="sp-head"><button class="pill" id="spDone">סיום</button><h3>סגנון</h3></div>
    <div class="tabs" id="tabs">${TABS.map(([k, v]) => `<button class="tab ${k === S.tab ? 'on' : ''}" data-k="${k}">${v}</button>`).join('')}</div>
    <div class="sp-body" id="spBody"></div></div>`;
  $('#spDone').onclick = () => { S.panel = null; renderBottom(); sizeCanvas(); };
  $('#tabs').onclick = (e) => { const t = e.target.closest('.tab'); if (!t) return; S.tab = t.dataset.k; $$('#tabs .tab').forEach(x => x.classList.toggle('on', x === t)); renderTab(); };
  renderTab();
}

function setStyle(patch) {
  commit(() => Object.assign(S.p.style, patch), { keepBottom: true });
  if (patch.font || patch.weight) loadFont(S.p.style.font, S.p.style.weight).then(() => dirty = true);
}

function previewCaption() {
  const t0 = video.currentTime;
  return activeCaption(S.p.captions, t0) || { s: 0, e: 2, words: [{ t: 'בעל', s: 0, e: .4 }, { t: 'עסק', s: .4, e: .9 }, { t: 'כמוך', s: .9, e: 1.5 }] };
}

// תבניות עיצוב אישיות: שומרים את כל העיצוב הנוכחי בשם, ומשתמשים בו בכל סרטון
const MyStyles = {
  get() { try { return JSON.parse(localStorage.getItem('cap-styles') || '[]'); } catch (e) { return []; } },
  set(l) { storeList('cap-styles', l); },
};
function currentStyle() { const s = Object.assign({}, DEFAULT_STYLE, S.p.style); delete s.template; return s; }

function styleSheet(t) {
  const sh = openSheet(`<h3>${t ? 'עריכת התבנית' : 'שמירת תבנית חדשה'}</h3>
    <p class="hint">${t ? 'אפשר לשנות שם, לעדכן את התבנית לעיצוב שעל המסך עכשיו, או למחוק.' : 'נשמרים הגופן, הצבעים, ההדגשה, האנימציה, הגודל והמיקום שעל המסך עכשיו.'}</p>
    <div class="label" style="margin-top:0">שם התבנית</div>
    <input class="field" id="stN" maxlength="30" value="${esc(t ? t.name : '')}" placeholder="למשל: פרשת השבוע">
    <div class="stack" style="margin-top:16px">
      <button class="btn btn-primary btn-block" id="stS">${t ? 'שמור שם' : 'שמור תבנית'}</button>
      ${t ? `<button class="btn btn-ghost btn-block" id="stU">עדכן לעיצוב שעל המסך</button>
      <button class="btn btn-ghost btn-block" id="stD" style="color:var(--danger)">${IC.trash} מחק תבנית</button>` : ''}
    </div>`);
  const name = () => $('#stN', sh).value.trim();
  const save = (withStyle) => {
    if (!name()) return toast('צריך לתת שם לתבנית');
    const l = MyStyles.get();
    if (t) { const x = l.find(y => y.id === t.id); x.name = name(); if (withStyle) x.s = currentStyle(); }
    else { t = { id: 'style-' + uid(), name: name(), s: currentStyle() }; l.unshift(t); withStyle = true; }
    MyStyles.set(l);
    if (withStyle) { S.p.style.template = t.id; saveNow(); }
    closeSheet(); renderTab(); toast(`התבנית "${t.name}" נשמרה`);
  };
  $('#stS', sh).onclick = () => save(false);
  if (t) {
    $('#stU', sh).onclick = () => save(true);
    $('#stD', sh).onclick = () => {
      const old = MyStyles.get();
      MyStyles.set(old.filter(x => x.id !== t.id)); closeSheet(); renderTab();
      toast('התבנית נמחקה', 'ביטול', () => { MyStyles.set(old); if (S.panel === 'style') renderTab(); }, 6000);
    };
  }
}

function renderTab() {
  const body = $('#spBody');
  const st = S.p.style;
  const tab = S.tab;
  if (tab === 'templates') {
    const mine = MyStyles.get(), all = [...mine, ...TEMPLATES];
    const card = (t, my) => `<div class="tpl ${st.template === t.id ? 'on' : ''}" data-id="${esc(t.id)}" role="button" tabindex="0"><canvas width="320" height="160"></canvas><span>${esc(t.name)}</span>${my ? `<button class="tpl-edit" data-se="${esc(t.id)}" aria-label="עריכת ${esc(t.name)}">${IC.edit}</button>` : ''}</div>`;
    body.innerHTML = `<button class="import" id="stNew">+ שמור את העיצוב הנוכחי כתבנית שלי</button>
      ${mine.length ? `<div class="label" style="margin-top:0">התבניות שלי</div><div class="tpl-grid">${mine.map(t => card(t, true)).join('')}</div><div class="label">תבניות מוכנות</div>`
        : '<p class="hint">רוצה תבנית משלך? בחר גופן, צבע, הדגשה ומיקום בלשוניות למעלה, חזור לכאן ושמור.</p>'}
      <div class="tpl-grid">${TEMPLATES.map(t => card(t)).join('')}</div>`;
    const bg = new Image(); bg.src = S.p.thumb;
    const sample = { s: 0, e: 2, words: [{ t: 'בעל', s: 0, e: .4 }, { t: 'עסק', s: .4, e: .9 }, { t: 'כמוך', s: .9, e: 1.5 }] };
    const paint = () => $$('.tpl', body).forEach(el => {
      const t = all.find(x => x.id === el.dataset.id);
      if (!t) return; // הרשימה כבר התחלפה
      const c = el.querySelector('canvas'), g = c.getContext('2d');
      g.fillStyle = '#222'; g.fillRect(0, 0, 320, 160);
      if (bg.complete && bg.naturalWidth) { const s = Math.max(320 / bg.naturalWidth, 160 / bg.naturalHeight); g.globalAlpha = .35; g.drawImage(bg, (320 - bg.naturalWidth * s) / 2, (160 - bg.naturalHeight * s) / 2, bg.naturalWidth * s, bg.naturalHeight * s); g.globalAlpha = 1; }
      const s2 = Object.assign({}, DEFAULT_STYLE, t.s, { posY: 0.5, size: Math.min(0.32, t.s.size * 2.9) });
      const cap = t.s.wpc === 1 ? { s: 0, e: 1, words: [sample.words[1]] } : sample;
      drawCaption(g, 320, 160, cap, s2, 0.6);
    });
    paint();
    bg.onload = paint;
    Promise.all(all.map(t => loadFont(t.s.font, t.s.weight))).then(() => { if (S.tab === 'templates') paint(); });
    body.onclick = (e) => {
      if (S.tab !== 'templates') return;
      if (e.target.closest('#stNew')) return styleSheet(null);
      const ed = e.target.closest('[data-se]');
      if (ed) return styleSheet(mine.find(x => x.id === ed.dataset.se));
      const b = e.target.closest('.tpl'); if (!b) return;
      const t = all.find(x => x.id === b.dataset.id);
      const wpcChanged = t.s.wpc !== st.wpc;
      setStyle(Object.assign({ template: t.id, posY: st.posY, shadowColor: '#000000', hlText: '#ffffff', bgOpacity: 0.55, bg: 'none', hlScale: 1.08 }, t.s, { posY: t.s.posY || st.posY }));
      if (wpcChanged) regroup(t.s.wpc, true);
      $$('.tpl', body).forEach(x => x.classList.toggle('on', x === b));
    };
  }
  if (tab === 'font') {
    const custom = (window._customFonts || []).map(n => ({ name: n, tag: 'שלי' }));
    const all = [...custom, ...FONTS];
    body.innerHTML = `
      <div class="label" style="margin-top:0">עובי</div>
      <div class="chips" id="wt" style="margin-bottom:14px">${[[300, 'דק'], [400, 'רגיל'], [600, 'בינוני'], [700, 'עבה'], [900, 'עבה מאוד']].map(([k, v]) => `<button class="chip ${+st.weight === k ? 'on' : ''}" data-k="${k}">${v}</button>`).join('')}</div>
      <button class="import" id="imp">+ ייבוא גופן משלך (TTF / OTF / WOFF)</button>
      <div class="label">גופנים (${all.length})</div>
      <div class="font-list" id="fl">${all.map(f => `<button class="font-item ${st.font === f.name ? 'on' : ''}" data-f="${esc(f.name)}"><span class="sample" style="font-family:'${esc(f.name)}';font-weight:${st.weight}">אבג עסק</span><small>${esc(f.tag)}</small></button>`).join('')}</div>`;
    // טוען את הגופנים רק כשהם נגללים לתצוגה
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { ensureFontCss(en.target.dataset.f); io.unobserve(en.target); } }), { root: body });
    $$('.font-item', body).forEach(el => io.observe(el));
    $('#wt', body).onclick = (e) => { const c = e.target.closest('.chip'); if (!c) return; $$('#wt .chip', body).forEach(x => x.classList.toggle('on', x === c)); setStyle({ weight: +c.dataset.k }); $$('.sample', body).forEach(s => s.style.fontWeight = c.dataset.k); };
    $('#fl', body).onclick = (e) => { const c = e.target.closest('.font-item'); if (!c) return; $$('.font-item', body).forEach(x => x.classList.toggle('on', x === c)); setStyle({ font: c.dataset.f }); };
    $('#imp', body).onclick = () => $('#fontPick').click();
  }
  if (tab === 'color') {
    body.innerHTML = colorRow('צבע הטקסט', 'textColor') + colorRow('צבע המסגרת', 'strokeColor') +
      slider('עובי מסגרת', 'stroke', 0, 0.3, 0.01, v => Math.round(v * 100)) +
      slider('צל וזוהר', 'shadow', 0, 1, 0.05, v => Math.round(v * 100) + '%') +
      colorRow('צבע הצל', 'shadowColor') +
      `<div class="label">רקע מאחורי הטקסט</div><div class="chips" data-opt="bg">${[['none', 'בלי'], ['line', 'פס מאחורי השורה']].map(([k, v]) => `<button class="chip ${st.bg === k ? 'on' : ''}" data-k="${k}">${v}</button>`).join('')}</div>` +
      colorRow('צבע הרקע', 'bgColor') + slider('שקיפות הרקע', 'bgOpacity', 0, 1, 0.05, v => Math.round(v * 100) + '%');
    bindStyleControls(body);
  }
  if (tab === 'hl') {
    body.innerHTML = `<div class="label" style="margin-top:0">איך להדגיש את המילה שנאמרת עכשיו</div>
      <div class="chips" data-opt="hlMode">${[['color', 'צבע'], ['box', 'תיבה'], ['karaoke', 'קריוקי'], ['none', 'בלי הדגשה']].map(([k, v]) => `<button class="chip ${st.hlMode === k ? 'on' : ''}" data-k="${k}">${v}</button>`).join('')}</div>` +
      colorRow('צבע ההדגשה', 'hlColor') + colorRow('צבע הטקסט בתוך התיבה', 'hlText') +
      slider('הגדלת המילה', 'hlScale', 1, 1.4, 0.02, v => Math.round((v - 1) * 100) + '%');
    bindStyleControls(body);
  }
  if (tab === 'anim') {
    body.innerHTML = `<div class="label" style="margin-top:0">כניסת הכתובית</div>
      <div class="chips" data-opt="anim">${[['none', 'בלי'], ['pop', 'קפיצה'], ['fade', 'דהייה'], ['slide', 'החלקה'], ['bounce', 'ניתור'], ['typewriter', 'מילה אחרי מילה']].map(([k, v]) => `<button class="chip ${st.anim === k ? 'on' : ''}" data-k="${k}">${v}</button>`).join('')}</div>
      <div class="label">כמה מילים בכל כתובית</div>
      <div class="chips" id="wpc">${[1, 2, 3, 4, 5, 6].map(n => `<button class="chip ${+st.wpc === n ? 'on' : ''}" data-k="${n}">${n}</button>`).join('')}</div>
      <p class="hint" style="margin:10px 0">האפליקציה עוצרת בפסיקים ובהפסקות, ולא משאירה מילה לבד. לפעמים היא תוסיף מילה אחת כדי להשלים משפט.</p>
      <button class="btn btn-ghost btn-block" id="reflow">סדר מחדש את החלוקה בסרטון הזה</button>`;
    bindStyleControls(body);
    $('#reflow', body).onclick = () => { if (!S.p.captions.length) return toast('אין עדיין כתוביות'); regroup(+S.p.style.wpc || 3); toast('הכתוביות סודרו מחדש', 'ביטול', undo, 6000); };
    $('#wpc', body).onclick = (e) => { const c = e.target.closest('.chip'); if (!c) return; $$('#wpc .chip', body).forEach(x => x.classList.toggle('on', x === c)); regroup(+c.dataset.k); };
  }
  if (tab === 'layout') {
    body.innerHTML = slider('מיקום (למעלה ← למטה)', 'posY', 0.12, 0.92, 0.01, v => Math.round(v * 100) + '%') +
      slider('גודל הטקסט', 'size', 0.035, 0.18, 0.002, v => Math.round(v * 1000)) +
      `<div class="chips" style="margin-top:8px">${[['למעלה', 0.2], ['באמצע', 0.5], ['למטה', 0.75]].map(([n, v]) => `<button class="chip" data-pos="${v}">${n}</button>`).join('')}</div>
       <div class="row box" style="margin-top:16px"><div><b>הצג כתוביות</b><small>כיבוי מסתיר אותן גם בייצוא</small></div><button class="toggle ${S.p.showCaps !== false ? 'on' : ''}" id="sc"></button></div>`;
    bindStyleControls(body);
    $$('[data-pos]', body).forEach(b => b.onclick = () => { setStyle({ posY: +b.dataset.pos }); renderTab(); });
    $('#sc', body).onclick = (e) => { const on = S.p.showCaps === false; commit(() => S.p.showCaps = on, { keepBottom: true }); e.currentTarget.classList.toggle('on', on); };
  }
}

function colorRow(label, key) {
  const v = S.p.style[key] || '#000000';
  return `<div class="label">${label}</div><div class="swatches" data-color="${key}">${COLORS.map(c => `<button class="sw ${c.toLowerCase() === v.toLowerCase() ? 'on' : ''}" style="background:${c}" data-c="${c}" aria-label="${c}"></button>`).join('')}<label class="sw custom" aria-label="צבע אחר"><input type="color" value="${v}"></label></div>`;
}
function slider(label, key, min, max, step, show) {
  const v = S.p.style[key] ?? DEFAULT_STYLE[key];
  return `<div class="sl-row"><div class="row label"><span style="color:var(--ink)">${label}</span><span class="ltr" data-show="${key}">${show(v)}</span></div><input class="slider" type="range" min="${min}" max="${max}" step="${step}" value="${v}" data-sl="${key}"></div>`;
}
function bindStyleControls(body) {
  $$('[data-color]', body).forEach(row => {
    const key = row.dataset.color;
    row.onclick = (e) => { const b = e.target.closest('[data-c]'); if (!b) return; $$('.sw', row).forEach(x => x.classList.toggle('on', x === b)); setStyle({ [key]: b.dataset.c }); };
    $('input', row).oninput = (e) => { $$('.sw', row).forEach(x => x.classList.remove('on')); Object.assign(S.p.style, { [key]: e.target.value }); dirty = true; };
    $('input', row).onchange = (e) => setStyle({ [key]: e.target.value });
  });
  $$('[data-opt]', body).forEach(row => {
    const key = row.dataset.opt;
    row.onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; $$('.chip', row).forEach(x => x.classList.toggle('on', x === b)); setStyle({ [key]: b.dataset.k }); };
  });
  $$('[data-sl]', body).forEach(sl => {
    const key = sl.dataset.sl;
    let started = false;
    sl.oninput = () => {
      if (!started) { S.hist.push(snapshot()); S.fut = []; started = true; }
      S.p.style[key] = +sl.value; dirty = true;
      const sh = $(`[data-show="${key}"]`, body);
      const def = { stroke: v => Math.round(v * 100), shadow: v => Math.round(v * 100) + '%', bgOpacity: v => Math.round(v * 100) + '%', hlScale: v => Math.round((v - 1) * 100) + '%', posY: v => Math.round(v * 100) + '%', size: v => Math.round(v * 1000) };
      if (sh && def[key]) sh.textContent = def[key](+sl.value);
    };
    sl.onchange = () => { started = false; changed({ keepBottom: true }); };
  });
}

function regroup(wpc, silent) {
  // כתוביות עם תבנית טקסט נשארות שלמות, השאר מתחלקות מחדש
  const apply = () => {
    S.p.style.wpc = wpc;
    const out = []; let buf = [];
    const flush = () => { if (buf.length) out.push(...groupWords(flattenWords(buf), wpc)); buf = []; };
    for (const c of S.p.captions) { if (c.fmt) { flush(); out.push(c); } else buf.push(c); }
    flush();
    for (const c of S.p.captions) {
      if (!c.emoji || c.fmt) continue;
      const g = out.find(x => !x.fmt && x.s <= c.s + 0.01 && x.e > c.s);
      if (g && !g.emoji) g.emoji = c.emoji;
    }
    S.p.captions = out;
  };
  if (silent) { apply(); changed({ keepBottom: true }); }
  else commit(apply, { keepBottom: true });
}

// ייבוא גופן משלך
$('#fontPick').onchange = async (e) => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  const name = f.name.replace(/\.[^.]+$/, '').replace(/[^\p{L}\p{N} _-]/gu, '').slice(0, 40) || 'הגופן שלי';
  try {
    const buf = await f.arrayBuffer();
    const ff = new FontFace(name, buf); await ff.load(); document.fonts.add(ff);
    await DB.put('fonts', { name, buf });
    window._customFonts = [...new Set([name, ...(window._customFonts || [])])];
    if (S.p) { setStyle({ font: name }); if (S.tab === 'font') renderTab(); }
    toast('הגופן נוסף');
  } catch (err) { toast('הקובץ הזה לא נפתח כגופן'); }
};
async function loadCustomFonts() {
  const fs = await DB.all('fonts');
  window._customFonts = [];
  for (const f of fs) { try { const ff = new FontFace(f.name, f.buf); await ff.load(); document.fonts.add(ff); window._customFonts.push(f.name); } catch (e) {} }
}

/* ================= תמלול ================= */
function renderStatus() {
  const el = $('#status');
  if (!el) return;
  const j = S.job;
  if (!j || j.pid !== S.p?.id) { el.innerHTML = ''; return; }
  el.innerHTML = `<div class="status"><div>${esc(j.label)}</div><div class="bar"><i style="width:${Math.round((j.p || 0) * 100)}%"></i></div>${j.error ? `<button id="retry">נסה שוב</button>` : ''}</div>`;
  const r = $('#retry'); if (r) r.onclick = () => { S.job = null; transcribe(); };
}
function setJob(patch) { S.job = Object.assign(S.job || {}, patch); renderStatus(); }

// מחלץ את השמע מהסרטון, מונו 16kHz
async function extractAudio(blob) {
  const buf = await blob.arrayBuffer();
  const AC = window.AudioContext || window.webkitAudioContext;
  const ac = new AC();
  const decoded = await new Promise((res, rej) => ac.decodeAudioData(buf, res, rej));
  ac.close && ac.close();
  const sr = 16000;
  const len = Math.ceil(decoded.duration * sr);
  const off = new OfflineAudioContext(1, len, sr);
  const src = off.createBufferSource(); src.buffer = decoded; src.connect(off.destination); src.start();
  const r = await off.startRendering();
  return { audio: r.getChannelData(0), sr };
}

function wavBlob(samples, sr) {
  const b = new ArrayBuffer(44 + samples.length * 2), v = new DataView(b);
  const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + samples.length * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true);
  v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) { const s = Math.max(-1, Math.min(1, samples[i])); v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true); }
  return new Blob([b], { type: 'audio/wav' });
}

// רשימת המילים מגיעה לפעמים בלי פיסוק. לוקחים אותו מהטקסט המלא, כי החלוקה לכתוביות נשענת עליו
function withPunctuation(list, text) {
  const toks = String(text || '').trim().split(/\s+/).filter(Boolean);
  let j = 0;
  return list.map(w => {
    const t = String(w.word).trim(), c = core(t);
    for (let k = j; k < Math.min(toks.length, j + 6); k++) {
      if (c && core(toks[k]) === c) { j = k + 1; return { t: toks[k], w }; }
    }
    return { t, w };
  });
}

async function transcribeGroq(audio, sr, lang, key) {
  const chunk = 600 * sr; // עשר דקות בכל שליחה
  const words = [];
  for (let off = 0; off < audio.length; off += chunk) {
    setJob({ label: 'מתמלל… ' + Math.round(off / audio.length * 100) + '%', p: off / audio.length });
    const fd = new FormData();
    fd.append('file', wavBlob(audio.subarray(off, off + chunk), sr), 'audio.wav');
    fd.append('model', 'whisper-large-v3');
    fd.append('response_format', 'verbose_json');
    fd.append('timestamp_granularities[]', 'word');
    fd.append('timestamp_granularities[]', 'segment');
    fd.append('temperature', '0');
    const hint = whisperHint(lang);
    if (hint) fd.append('prompt', hint);
    if (lang !== 'auto') fd.append('language', lang);
    const r = await groqFetch('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + key }, body: fd });
    if (!r.ok) {
      const msg = r.status === 401 ? 'המפתח של Groq לא תקין. בדוק אותו בהגדרות.' : r.status === 429 ? 'הגעת למכסה החינמית של Groq לשעה הזו. נסה שוב עוד מעט.' : 'שירות התמלול לא ענה (' + r.status + ')';
      throw new Error(msg);
    }
    const j = await r.json();
    const t0 = off / sr;
    withPunctuation((j.words || []).filter(w => String(w.word || '').trim()), j.text).forEach(({ t, w }) =>
      words.push({ t, s: w.start + t0, e: Math.max(w.end, w.start + 0.1) + t0 }));
  }
  return words;
}

// מילים ושמות שהמשתמש ביקש: מההגדרות ומהמילון
function myTerms() {
  return [...new Set([...(Settings.get().terms || '').split(/[,\n]/), ...Dict.get().map(r => r.to)].map(x => x.trim()).filter(Boolean))];
}

function transcribeDevice(audio, sr, lang, size, hebrew) {
  return new Promise((res, rej) => {
    const wk = new Worker('worker.js', { type: 'module' });
    wk.onmessage = (e) => {
      const d = e.data;
      if (d.type === 'download') setJob(d.p >= 0.999 ? { label: 'מכין את מנוע התמלול…', p: 1 } : { label: `מוריד את מנוע התמלול (פעם אחת) ${Math.round(d.p * 100)}%`, p: d.p });
      if (d.type === 'progress') setJob({ label: 'מתמלל… ' + Math.round(d.p * 100) + '%', p: d.p });
      if (d.type === 'done') { wk.terminate(); res(d.words); }
      if (d.type === 'error') { wk.terminate(); rej(new Error('התמלול נכשל: ' + d.message)); }
    };
    wk.onerror = (e) => { wk.terminate(); rej(new Error('מנוע התמלול לא נטען. בדוק חיבור לאינטרנט.')); };
    const copy = new Float32Array(audio);
    wk.postMessage({ audio: copy, sr, size, hebrew, terms: hebrew ? myTerms() : [], language: lang === 'auto' ? null : WHISPER_LANG[lang] }, [copy.buffer]);
  });
}

// תמלול במנוע המקצועי שבמחשב
async function transcribePC(audio, sr, lang) {
  const terms = [...new Set([...(Settings.get().terms || '').split(/[,\n]/), ...Dict.get().map(r => r.to)].map(x => x.trim()).filter(Boolean))].join(', ').slice(0, 300);
  const r = await fetch(`api/transcribe?lang=${lang}&hint=${encodeURIComponent(terms)}`, { method: 'POST', body: wavBlob(audio, sr) });
  const { id, error } = await r.json();
  if (!id) throw new Error('המנוע במחשב לא התחיל: ' + (error || r.status));
  let fails = 0;
  for (;;) {
    await new Promise(x => setTimeout(x, 2000));
    let j;
    try { j = await (await fetch('api/job?id=' + id, { cache: 'no-store' })).json(); fails = 0; }
    catch (e) { if (++fails > 10) throw new Error('אבד הקשר עם המנוע במחשב'); continue; }
    if (j.state === 'done') return j.words;
    if (j.state === 'error') throw new Error('התמלול במחשב נכשל: ' + j.error);
    if (j.state === 'queued') setJob({ label: 'ממתין לתמלול הקודם…', p: 0.02 });
    if (j.state === 'loading') setJob({ label: 'מכין את המנוע המדויק…', p: 0.03 });
    if (j.state === 'running') setJob({ label: j.p ? 'מתמלל בדיוק גבוה… ' + Math.round(j.p * 100) + '%' : 'מתמלל בדיוק גבוה, זה לוקח כמה דקות…', p: Math.max(0.05, j.p) });
  }
}

async function transcribe() {
  const p = S.p;
  if (!p || S.job) return;
  const st = Settings.get();
  const lang = p.lang || st.lang;
  S.job = { pid: p.id, label: 'מכין את הקול…', p: 0.02 };
  renderStatus();
  try {
    const blob = await DB.get('videos', p.id);
    const { audio, sr } = await extractAudio(blob);
    setJob({ label: 'מתמלל… 0%', p: 0.05 });
    if (st.engine === 'groq' && !st.groqKey) throw new Error('חסר מפתח של Groq. מוסיפים אותו בהגדרות.');
    const useGroq = st.engine === 'groq';
    const usePC = st.engine === 'pc' && PC.engine && lang === 'he';
    const words = useGroq ? await transcribeGroq(audio, sr, lang, st.groqKey)
      : usePC ? await transcribePC(audio, sr, lang)
      : await transcribeDevice(audio, sr, lang, st.model, lang === 'he');
    const engineName = useGroq ? 'Groq' : usePC ? 'מנוע המחשב' : lang === 'he' ? 'מנוע עברי מדויק' : 'מנוע כללי';
    const clean = words.filter(w => !/^[\[(].*[\])]$/.test(w.t));
    let caps = groupWords(clean, p.style.wpc || 3);
    let fixed = applyDict(caps);
    // הגהה חכמה: מתקנת שגיאות כתיב ובלבולים בין אותיות
    if (useGroq && st.proof && lang !== 'en' && caps.length) {
      setJob({ label: 'מגיה את הטקסט…', p: 0.96 });
      try { fixed += await proofread(caps, st.groqKey); fixed += applyDict(caps); }
      catch (e) { console.warn(e); toast('ההגהה החכמה לא עבדה הפעם: ' + e.message); }
    }
    if (p.nikud) { setJob({ label: 'מנקד…', p: 0.98 }); try { await nikudCaps(caps, p.nikudGenre || st.nikudGenre); } catch (e) { console.warn(e); } }
    if (S.p?.id === p.id) {
      commit(() => { p.captions = caps; });
    } else {
      p.captions = caps; await DB.put('projects', p);
    }
    S.job = null; renderStatus();
    toast(clean.length ? `התמלול הסתיים (${engineName}): ${clean.length} מילים` + (fixed ? ` · ${fixed} תיקונים` : '') : 'לא נמצא דיבור בסרטון');
  } catch (e) {
    console.error(e);
    S.job = { pid: p.id, label: e.message || 'התמלול נכשל', p: 0, error: true };
    renderStatus();
    S.job = null; // מאפשר לנסות שוב
    const el = $('#retry'); if (el) el.onclick = () => transcribe();
  }
}

/* ================= ייצוא ================= */
function pickMime() {
  const opts = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  return opts.find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
}

function exportSheet() {
  video.pause();
  const st = Settings.get();
  let q = st.quality;
  const sh = openSheet(`<h3>ייצוא הסרטון</h3><p class="hint">הסרטון ייווצר עם הכתוביות צרובות בתוכו, מוכן לוואטסאפ, אינסטגרם, טיקטוק ויוטיוב.</p>
    <div class="label">איכות</div>
    <div class="chips" id="qq">${[[720, '720p · קובץ קטן'], [1080, '1080p · חד']].map(([k, v]) => `<button class="chip ${k === q ? 'on' : ''}" data-k="${k}">${v}</button>`).join('')}</div>
    <div class="stack" style="margin-top:18px">
      <button class="btn btn-primary btn-block" id="go">ייצא סרטון</button>
      <button class="btn btn-ghost btn-block" id="srt">${IC.download} קובץ כתוביות בלבד (SRT)</button>
    </div>`);
  $('#qq', sh).onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; q = +b.dataset.k; Settings.set({ quality: q }); $$('#qq .chip', sh).forEach(x => x.classList.toggle('on', x === b)); };
  $('#srt', sh).onclick = () => downloadBlob(new Blob(['﻿' + toSrt(S.p)], { type: 'text/plain;charset=utf-8' }), S.p.name + '.srt');
  $('#go', sh).onclick = () => runExport(q);
}

function toSrt(p) {
  const ts = (t) => { const ms = Math.round(t * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
  const a = p.trimIn || 0, b = p.trimOut ?? p.duration;
  return p.captions.filter(c => c.e > a && c.s < b).map((c, i) => `${i + 1}\n${ts(Math.max(0, c.s - a))} --> ${ts(Math.min(b, c.e) - a)}\n${(c.emoji ? c.emoji + ' ' : '') + capText(c, true, p.nikud)}${c.fmt && c.fmt.src ? ' (' + c.fmt.src + ')' : ''}\n`).join('\n');
}

function downloadBlob(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

let exporting = null;
async function runExport(q) {
  const p = S.p;
  const mime = pickMime();
  if (!mime) { toast('הדפדפן הזה לא יודע לייצא וידאו. נסה בכרום.'); return; }
  const sh = openSheet(`<h3>מייצא…</h3><p class="hint">השאר את המסך פתוח עד הסוף. הייצוא לוקח בערך את אורך הסרטון.</p>
    <div class="big-progress"><i id="xp"></i></div><div class="row"><span id="xt" class="ltr">0%</span><button class="btn btn-ghost" id="cancel">ביטול</button></div>`, () => cancelExport());
  const { w, h } = outSize(p, q);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const v = document.createElement('video');
  v.src = S.url; v.playsInline = true; v.preload = 'auto';
  await new Promise(r => { v.onloadeddata = r; v.onerror = r; });
  await loadFont(p.style.font, p.style.weight);

  const AC = window.AudioContext || window.webkitAudioContext;
  const ac = new AC();
  await ac.resume();
  const srcNode = ac.createMediaElementSource(v);
  const dest = ac.createMediaStreamDestination();
  srcNode.connect(dest);

  const stream = c.captureStream(30);
  dest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: q >= 1080 ? 9e6 : 5e6, audioBitsPerSecond: 160000 });
  const chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);

  const a = p.trimIn || 0, b = p.trimOut ?? p.duration;
  v.currentTime = a;
  await new Promise(r => v.onseeked = r);
  drawFrame(g, w, h, v, a, p);

  let stopped = false, cancelled = false;
  const finish = () => {
    if (stopped) return; stopped = true;
    v.pause();
    if (rec.state !== 'inactive') rec.stop();
  };
  exporting = { cancel: () => { cancelled = true; finish(); } };
  const draw = () => {
    if (stopped) return;
    const t = v.currentTime;
    drawFrame(g, w, h, v, t, p);
    const pr = Math.min(1, (t - a) / (b - a));
    const xp = $('#xp'), xt = $('#xt');
    if (xp) xp.style.width = (pr * 100) + '%';
    if (xt) xt.textContent = Math.round(pr * 100) + '%';
    if (t >= b - 0.02 || v.ended) return finish();
    if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(draw); else requestAnimationFrame(draw);
  };
  // גיבוי: מצייר גם כשאין פריים חדש, כדי שהכתוביות יזוזו בזמן
  const iv = setInterval(() => { if (!stopped) drawFrame(g, w, h, v, v.currentTime, p); }, 1000 / 30);
  v.onended = finish;

  rec.onstop = async () => {
    clearInterval(iv);
    ac.close && ac.close();
    exporting = null;
    if (cancelled) { closeSheet(); toast('הייצוא בוטל'); return; }
    const type = mime.split(';')[0];
    const ext = type.includes('mp4') ? 'mp4' : 'webm';
    const out = new Blob(chunks, { type });
    p.exported = true; await saveNow();
    showResult(out, `${p.name}-כתוביות.${ext}`);
  };

  rec.start(500);
  try { await v.play(); } catch (e) { finish(); toast('הייצוא לא הצליח להתחיל'); return; }
  if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(draw); else requestAnimationFrame(draw);
  $('#cancel', sh).onclick = () => cancelExport();
}
function cancelExport() { if (exporting) exporting.cancel(); }

function showResult(blob, name) {
  const url = URL.createObjectURL(blob);
  const file = new File([blob], name, { type: blob.type });
  const canShare = navigator.canShare && navigator.canShare({ files: [file] });
  const sh = openSheet(`<div class="result"><h3>הסרטון מוכן</h3><p class="hint">${(blob.size / 1048576).toFixed(1)} מ״ב · ${name.endsWith('mp4') ? 'MP4' : 'WebM'}</p>
    <video src="${url}" controls playsinline></video>
    <div class="stack">
      ${canShare ? `<button class="btn btn-primary btn-block" id="share">${IC.share} שתף לוואטסאפ, אינסטגרם…</button>` : ''}
      <button class="btn ${canShare ? 'btn-ghost' : 'btn-primary'} btn-block" id="dl">${IC.download} שמור במכשיר</button>
      <button class="btn btn-ghost btn-block" id="srt">קובץ כתוביות (SRT)</button>
    </div></div>`);
  if (canShare) $('#share', sh).onclick = () => navigator.share({ files: [file], title: S.p.name }).catch(() => {});
  $('#dl', sh).onclick = () => downloadBlob(blob, name);
  $('#srt', sh).onclick = () => downloadBlob(new Blob(['﻿' + toSrt(S.p)], { type: 'text/plain;charset=utf-8' }), S.p.name + '.srt');
}

/* ================= הגדרות ================= */
async function showSettings() {
  S.view = 'settings';
  const st = Settings.get();
  let usage = '';
  try { const e = await navigator.storage.estimate(); usage = `${(e.usage / 1048576).toFixed(0)} מ״ב בשימוש`; } catch (e) {}
  app.innerHTML = `
    <header class="top"><div class="brand"><button class="icon-btn" id="back" aria-label="חזרה">${IC.back}</button><h1>הגדרות</h1></div></header>
    <main class="scroll settings">
      <div class="box">
        <h4>איפה לתמלל</h4>
        <p>מומלץ: המנוע העברי. הוא אומן במיוחד על עברית, חינמי, והקול לא יוצא מהמכשיר. אין מנוע בלי טעויות בכלל, אז כדאי לעבור על הטקסט לפני הייצוא.</p>
        <div class="chips" id="eng">${[['heb', 'עברי מדויק'], ...(PC.engine ? [['pc', 'מנוע המחשב (איטי)']] : []), ['groq', 'Groq (באינטרנט)']].map(([k, v]) => `<button class="chip ${st.engine === k ? 'on' : ''}" data-k="${k}">${v}</button>`).join('')}</div>
        <div id="pcBox" style="${st.engine === 'pc' ? '' : 'display:none'}"><p style="margin-top:10px">מנוע גדול של ivrit.ai. לפעמים מדויק מעט יותר, אבל לוקח כמה דקות לכל דקה של סרטון. אפשר להשאיר אותו לעבוד ברקע.</p></div>
        <div id="hebBox" style="${st.engine === 'heb' ? '' : 'display:none'}">
          <p style="margin-top:10px">בפעם הראשונה הוא יורד למכשיר (כ-85 מ״ב), כדאי ברשת אלחוטית. אחר כך הוא שמור.</p>
          <div class="label">לסרטונים בשפות אחרות</div>
          <div class="chips" id="mdl">${[['base', 'מהיר (80 מ״ב)'], ['small', 'מדויק (250 מ״ב)']].map(([k, v]) => `<button class="chip ${st.model === k ? 'on' : ''}" data-k="${k}">${v}</button>`).join('')}</div>
          <p class="hint" style="margin-top:14px">המנוע: zipformer2-66m-streaming-he מאת thewh1teagle, על בסיס ההקלטות של ivrit.ai (רישיון CC BY 4.0).</p>
        </div>
        <div id="groqBox" style="${st.engine === 'groq' ? '' : 'display:none'}">
          <div class="label">איך מקבלים מפתח חינמי</div>
          <ol class="steps">
            <li>נכנסים ל-<a href="https://console.groq.com/keys" target="_blank" rel="noopener">console.groq.com/keys</a></li>
            <li>מתחברים עם חשבון גוגל</li>
            <li>לוחצים Create API Key, ומעתיקים</li>
            <li>מדביקים כאן למטה</li>
          </ol>
          <input class="field ltr" id="key" type="password" placeholder="gsk_..." value="${esc(st.groqKey)}" autocomplete="off">
          <button class="btn btn-primary btn-block" id="keyT" style="margin-top:10px">בדוק את המפתח ושמור</button>
          <p id="keyR" role="status" style="margin-top:8px;font-weight:600"></p>
          <p style="margin-top:8px">המפתח נשמר רק במכשיר הזה. השמע של הסרטון נשלח ל-Groq לתמלול.</p>
        </div>
      </div>
      <div class="box">
        <h4>דיוק בעברית</h4>
        <p>הגהה חכמה עוברת על הטקסט אחרי התמלול, ומתקנת שגיאות כתיב ובלבול בין אותיות כמו ח/כ, ב/פ, ט/ת, א/ע. פועלת רק כשמתמללים ב-Groq.</p>
        <div class="row" style="margin-bottom:12px"><b>הגהה חכמה אחרי כל תמלול</b><button class="toggle ${st.proof ? 'on' : ''}" id="proofT" aria-label="הגהה חכמה"></button></div>
        <div class="label">מילים ושמות שחוזרים אצלך (עוזר לתמלול לכתוב אותם נכון)</div>
        <textarea class="field" id="terms" rows="3" style="padding:10px 14px;min-height:80px" placeholder="למשל: בונים רוח, גדוד 603, הקדוש ברוך הוא, פרשת השבוע">${esc(st.terms)}</textarea>
        <button class="btn btn-ghost btn-block" id="openDict" style="margin-top:12px">${IC.book} מילון התיקונים שלי (${Dict.get().length})</button>
      </div>
      <div class="box">
        <h4>שפת ברירת מחדל</h4>
        <div class="chips" id="lng" style="margin-top:8px">${LANGS.map(([k, v]) => `<button class="chip ${st.lang === k ? 'on' : ''}" data-k="${k}">${v}</button>`).join('')}</div>
      </div>
      <div class="box">
        <h4>הוספה למסך הבית</h4>
        <p>באנדרואיד: בתפריט של כרום (שלוש הנקודות) ← "הוספה למסך הבית".<br>באייפון: בספארי, כפתור השיתוף ← "הוסף למסך הבית".</p>
      </div>
      <div class="box">
        <h4>אחסון</h4>
        <p>כל הסרטונים נשמרים רק במכשיר הזה. ${usage}</p>
        <button class="btn btn-ghost" id="wipe" style="color:var(--danger)">${IC.trash} מחק את כל הסרטונים</button>
      </div>
    </main>`;
  $('#back').onclick = showHome;
  const chipGroup = (id, fn) => $(id).onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; $$(id + ' .chip').forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.k); };
  chipGroup('#eng', k => { Settings.set({ engine: k }); $('#pcBox').style.display = k === 'pc' ? '' : 'none'; $('#hebBox').style.display = k === 'heb' ? '' : 'none'; $('#groqBox').style.display = k === 'groq' ? '' : 'none'; });
  chipGroup('#mdl', k => Settings.set({ model: k }));
  $('#proofT').onclick = (e) => { const on = !Settings.get().proof; Settings.set({ proof: on }); e.currentTarget.classList.toggle('on', on); };
  $('#terms').onchange = (e) => { Settings.set({ terms: e.target.value }); PC.save({ 'cap-terms': e.target.value }); toast('נשמר'); };
  $('#openDict').onclick = () => dictSheet(() => showSettings());
  chipGroup('#lng', k => Settings.set({ lang: k }));
  $('#keyT').onclick = async (e) => {
    const b = e.currentTarget, out = $('#keyR'), key = $('#key').value.trim();
    if (!key) { out.textContent = 'צריך להדביק כאן את המפתח קודם.'; return; }
    b.disabled = true; out.textContent = 'בודק…';
    try { await testGroqKey(key); Settings.set({ groqKey: key, engine: 'groq' }); out.textContent = 'המפתח עובד ונשמר. מעכשיו התמלול נעשה ב-Groq.'; }
    catch (err) { out.textContent = err.message; }
    b.disabled = false;
  };
  $('#wipe').onclick = async () => {
    if (!confirm('למחוק את כל הסרטונים מהאפליקציה? אי אפשר לשחזר.')) return;
    for (const p of await DB.all('projects')) { await DB.del('projects', p.id); await DB.del('videos', p.id); }
    toast('הכל נמחק'); showHome();
  };
}

/* ================= טקסט של כתובית ================= */
function capText(c, withFmt, nikud) {
  let t = c.words.map(w => (nikud && w.n) ? w.n : w.t).join(' ');
  if (withFmt && c.fmt) { t = (c.fmt.pre || '') + t; if (c.fmt.suf && !t.endsWith(c.fmt.suf)) t += c.fmt.suf; }
  return t;
}
const NIQQUD = /[֑-ׇ]/g;
const PUNCT_EDGE = /^[\s"'״׳“”„.,!?;:()\[\]{}\-–—]+|[\s"'״׳“”„.,!?;:()\[\]{}\-–—]+$/g;
function core(w) { return String(w || '').replace(NIQQUD, '').replace(PUNCT_EDGE, ''); }
function splitEdges(w) {
  const m = String(w).match(/^([\s"'״׳“”„(\[{\-–—]*)(.*?)([\s"'״׳“”„.,!?;:)\]}\-–—]*)$/);
  return m ? [m[1], m[2], m[3]] : ['', w, ''];
}

/* ================= מילון התיקונים הקבוע ================= */
const Dict = {
  get() { try { return JSON.parse(localStorage.getItem('cap-dict') || '[]'); } catch (e) { return []; } },
  set(list) { storeList('cap-dict', list); },
  add(from, to) {
    from = from.trim(); to = to.trim();
    if (!from || !to || from === to) return false;
    const list = Dict.get().filter(r => r.from !== from);
    list.unshift({ from, to });
    Dict.set(list);
    return true;
  },
};

// מחיל את המילון על כל הכתוביות. מחזיר כמה תיקונים נעשו
function applyDict(caps) {
  const rules = Dict.get().map(r => ({ from: r.from.split(/\s+/).map(core).filter(Boolean), to: r.to.split(/\s+/).filter(Boolean) })).filter(r => r.from.length && r.to.length);
  if (!rules.length) return 0;
  let n = 0;
  for (const c of caps) {
    for (const r of rules) {
      for (let i = 0; i + r.from.length <= c.words.length; i++) {
        let ok = true, letters = '';
        for (let k = 0; k < r.from.length; k++) {
          const w = core(c.words[i + k].t);
          if (w === r.from[k]) continue;
          // אותיות שימוש לפני המילה (ו, ה, ב, כ, ל, מ, ש), למשל "בקלוטקוד"
          if (k === 0 && r.from[0].length >= 3 && w.endsWith(r.from[0]) && /^[ובכלמשה]{1,3}$/.test(w.slice(0, w.length - r.from[0].length))) { letters = w.slice(0, w.length - r.from[0].length); continue; }
          ok = false; break;
        }
        if (!ok) continue;
        const seg = c.words.slice(i, i + r.from.length);
        const pre = splitEdges(seg[0].t)[0] + letters, post = splitEdges(seg[seg.length - 1].t)[2];
        const s = seg[0].s, e = seg[seg.length - 1].e, d = (e - s) / r.to.length;
        const nw = r.to.map((t, k) => ({ t: (k === 0 ? pre : '') + t + (k === r.to.length - 1 ? post : ''), s: s + k * d, e: s + (k + 1) * d }));
        if (r.from.length === r.to.length) nw.forEach((w, k) => { w.s = seg[k].s; w.e = seg[k].e; });
        c.words.splice(i, r.from.length, ...nw);
        i += nw.length - 1;
        n++;
      }
    }
  }
  return n;
}

// אחרי תיקון ידני: מציע לשמור אותו כתיקון קבוע
function offerRule(beforeArr, afterArr) {
  let a = 0;
  while (a < beforeArr.length && a < afterArr.length && core(beforeArr[a]) === core(afterArr[a])) a++;
  let b1 = beforeArr.length - 1, b2 = afterArr.length - 1;
  while (b1 >= a && b2 >= a && core(beforeArr[b1]) === core(afterArr[b2])) { b1--; b2--; }
  let from = beforeArr.slice(a, b1 + 1).map(core).filter(Boolean).join(' ');
  let to = afterArr.slice(a, b2 + 1).map(w => splitEdges(w)[1]).filter(Boolean).join(' ');
  // מוריד אותיות שימוש משותפות (ב, ו, ה...) כדי שהתיקון יעבוד בכל צורה של המילה
  let k = 0;
  while (k < 3 && from[k] && from[k] === to[k] && /[ובכלמשה]/.test(from[k]) && from.slice(k + 1).split(' ')[0].length >= 3) k++;
  if (k) { from = from.slice(k); to = to.slice(k); }
  if (!from || !to || from === to || from.split(' ').length > 4 || to.split(' ').length > 5) return;
  toast(`לתקן תמיד "${from}" ← "${to}"?`, 'שמור תמיד', () => {
    Dict.add(from, to);
    let n = 0;
    commit(() => { n = applyDict(S.p.captions); if (S.p.nikud) setTimeout(() => ensureNikud(S.p), 50); });
    toast(n ? `נשמר במילון, ותוקן עוד ${n} פעמים בסרטון` : 'נשמר במילון. מעכשיו זה יתוקן לבד');
  }, 8000);
}

function dictSheet(onBack) {
  const list = Dict.get();
  const sh = openSheet(`<div class="row"><h3>מילון התיקונים שלי</h3><button class="pill" id="done">סיום</button></div>
    <p class="hint">כל תיקון כאן מוחל לבד על כל תמלול חדש. אפשר גם כמה מילים, למשל "קלוט קוד" ← "קלוד קוד".</p>
    <div class="box" style="padding:12px">
      <div class="row" style="gap:8px">
        <input class="field" id="dFrom" placeholder="מה התמלול כותב" style="flex:1;min-width:0">
        <span style="color:var(--muted)">←</span>
        <input class="field" id="dTo" placeholder="איך צריך להיות" style="flex:1;min-width:0">
      </div>
      <button class="btn btn-primary btn-block" id="dAdd" style="margin-top:10px">${IC.plus} הוסף תיקון</button>
    </div>
    ${list.length ? `<div class="cap-list">${list.map((r, i) => `
      <div class="cap-row"><span style="flex:1;padding:10px 6px;font-weight:600"><span style="color:var(--muted);text-decoration:line-through">${esc(r.from)}</span> ← ${esc(r.to)}</span>
      <button class="del" data-d="${i}" aria-label="מחק">${IC.trash}</button></div>`).join('')}</div>`
      : `<p class="hint" style="text-align:center;padding:16px 0">עוד אין תיקונים. כשתתקן מילה בעריכת טקסט, האפליקציה תציע לשמור אותה כאן.</p>`}
    ${S.view === 'editor' && list.length ? `<button class="btn btn-ghost btn-block" id="dApply" style="margin-top:14px">${IC.spell} החל את המילון על הסרטון הזה</button>` : ''}`);
  sh.style.maxHeight = '80dvh';
  $('#done', sh).onclick = () => { closeSheet(); onBack && onBack(); };
  $('#dAdd', sh).onclick = () => {
    const f = $('#dFrom', sh).value, t = $('#dTo', sh).value;
    if (!f.trim() || !t.trim()) return toast('צריך למלא את שני הצדדים');
    Dict.add(core(f) === f.trim() ? f : f.split(/\s+/).map(core).join(' '), t);
    if (S.view === 'editor' && S.p) { let n = 0; commit(() => { n = applyDict(S.p.captions); }); if (n) toast(`תוקן ${n} פעמים בסרטון`); }
    dictSheet(onBack);
  };
  $$('[data-d]', sh).forEach(b => b.onclick = () => {
    const l = Dict.get(); const [r] = l.splice(+b.dataset.d, 1); Dict.set(l); dictSheet(onBack);
    toast('התיקון נמחק', 'ביטול', () => { Dict.set([r, ...Dict.get()]); dictSheet(onBack); }, 5000);
  });
  const ap = $('#dApply', sh);
  if (ap) ap.onclick = () => { let n = 0; commit(() => { n = applyDict(S.p.captions); if (S.p.nikud) setTimeout(() => ensureNikud(S.p), 50); }); toast(n ? `תוקנו ${n} מקומות` : 'לא נמצא מה לתקן'); };
}

/* ================= הגהה חכמה (Groq) ================= */
function whisperHint(lang) {
  if (lang !== 'he' && lang !== 'yi' && lang !== 'auto') return '';
  const st = Settings.get();
  const words = [...new Set([...(st.terms || '').split(/[,\n]/), ...Dict.get().map(r => r.to)].map(x => x.trim()).filter(Boolean))];
  let h = 'תמלול מדויק בעברית תקנית, בכתיב מלא ונכון, עם סימני פיסוק.';
  if (words.length) h += ' מילים שמופיעות: ' + words.join(', ') + '.';
  return h.slice(0, 600);
}

// פונה ל-Groq. אם הגענו למגבלה הרגעית של החשבון החינמי, מחכה ומנסה שוב
async function groqFetch(url, opts) {
  for (let i = 0; ; i++) {
    let r;
    try { r = await fetch(url, opts); } catch (e) { throw new Error('אין חיבור ל-Groq. בדוק את האינטרנט, או אם סינון האינטרנט חוסם אותו.'); }
    const wait = +(r.headers.get('retry-after') || 20);
    if (r.status !== 429 || i >= 2 || wait > 60) return r;
    await new Promise(x => setTimeout(x, (wait + 1) * 1000));
  }
}

// בודק שהמפתח עובד, בלי לשלוח שום סרטון
async function testGroqKey(key) {
  const r = await groqFetch('https://api.groq.com/openai/v1/models', { headers: { Authorization: 'Bearer ' + key } });
  if (r.status === 401) throw new Error('המפתח לא תקין. העתק אותו שוב, מההתחלה ועד הסוף.');
  if (!r.ok) throw new Error('Groq לא ענה (' + r.status + ')');
  const ids = ((await r.json()).data || []).map(m => m.id);
  if (!ids.includes('whisper-large-v3')) throw new Error('המפתח תקין, אבל התמלול חסום בחשבון הזה');
}

async function groqChat(key, messages) {
  const models = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'];
  let last = '';
  for (const model of models) {
    const body = { model, messages, temperature: 0.1, response_format: { type: 'json_object' }, ...(model.startsWith('openai/') ? { reasoning_effort: 'low' } : {}) };
    const r = await groqFetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (r.status === 401) throw new Error('המפתח של Groq לא תקין');
    if (!r.ok) { last = r.status; continue; }
    const j = await r.json();
    const txt = j.choices?.[0]?.message?.content || '';
    try { return JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1)); } catch (e) { last = 'json'; continue; }
  }
  throw new Error('שירות ההגהה לא ענה (' + last + ')');
}

// עובר על הכתוביות ומתקן כתיב. מחזיר כמה כתוביות השתנו
async function proofread(caps, key) {
  const st = Settings.get();
  const terms = [...new Set([...(st.terms || '').split(/[,\n]/), ...Dict.get().map(r => r.to)].map(x => x.trim()).filter(Boolean))];
  const sys = `אתה מגיה מקצועי של עברית. תקבל שורות של כתוביות שנוצרו בתמלול אוטומטי של דיבור.
המשימה: לתקן שגיאות כתיב בלבד, כך שכל מילה תיכתב בכתיב העברי התקני והנכון.
שים לב במיוחד לבלבול בין אותיות שנשמעות אותו דבר: ח/כ, כ/ק, ב/ו, פ/ב, ט/ת, א/ע, ס/ש/שׂ, צ/ס, ה/א, ובין כתיב מלא לחסר.
תקן גם מילים שנחתכו או חוברו לא נכון, ושמות וביטויים מוכרים (למשל ביטויים מהמקורות ומהתפילה, שמות פרשות וחגים).
אל תשנה ניסוח, אל תחליף מילה במילה נרדפת, אל תוסיף ואל תשמיט תוכן, אל תוסיף ניקוד.
אם שורה נכונה, החזר אותה בדיוק כמו שהיא. חובה להחזיר בדיוק אותו מספר שורות, באותו סדר.
${terms.length ? 'מילים ושמות שהדובר משתמש בהם, בכתיב הנכון: ' + terms.join(', ') + '.' : ''}
החזר JSON בלבד בצורה: {"lines": ["...", "..."]}`;
  let changed = 0;
  const B = 50;
  for (let i = 0; i < caps.length; i += B) {
    const part = caps.slice(i, i + B);
    const lines = part.map(c => c.words.map(w => w.t).join(' '));
    setJob({ label: 'מגיה את הטקסט… ' + Math.round(i / caps.length * 100) + '%', p: 0.96 });
    const out = await groqChat(key, [{ role: 'system', content: sys }, { role: 'user', content: JSON.stringify({ lines }) }]);
    const res = Array.isArray(out.lines) ? out.lines : null;
    if (!res || res.length !== lines.length) continue;
    res.forEach((txt, k) => {
      txt = String(txt || '').replace(NIQQUD, '').trim();
      if (!txt || txt === lines[k]) return;
      const c = part[k];
      const parts = txt.split(/\s+/);
      // לא מקבלים שינוי גדול מדי: זו הגהה, לא שכתוב
      if (Math.abs(parts.length - c.words.length) > 2) return;
      if (parts.length === c.words.length) parts.forEach((t, j) => { if (c.words[j].t !== t) { c.words[j].t = t; delete c.words[j].n; } });
      else { const n = makeCap(txt, c.s, c.e, c.emoji); c.words = n.words; }
      changed++;
    });
  }
  return changed;
}

/* ================= ניקוד (Dicta Nakdan) ================= */
async function nakdan(text, genre) {
  const r = await fetch('https://nakdan-u1-0.loadbalancer.dicta.org.il/api', {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify({ task: 'nakdan', data: text, genre: genre || 'modern', addmorph: false, keepqq: false, nodageshdefmem: false, patachma: false, keepmetagim: false }),
  });
  if (!r.ok) throw new Error('שירות הניקוד לא ענה (' + r.status + ')');
  return r.json();
}

// מנקד את כל המילים שעוד אין להן ניקוד
async function nikudCaps(caps, genre, onProgress) {
  const words = [];
  for (const c of caps) for (const w of c.words) if (!w.n && /[א-ת]/.test(w.t)) words.push(w);
  const B = 250;
  for (let i = 0; i < words.length; i += B) {
    const part = words.slice(i, i + B);
    onProgress && onProgress(i / words.length);
    const cores = part.map(w => splitEdges(w.t)[1].replace(NIQQUD, ''));
    const res = await nakdan(cores.join(' '), genre);
    const toks = (Array.isArray(res) ? res : res.data || []).filter(t => !t.sep);
    let j = 0;
    part.forEach((w, k) => {
      const want = cores[k];
      // מחפש את המילה המתאימה בתשובה, גם אם הניקוד פיצל אותה אחרת
      for (let look = j; look < Math.min(toks.length, j + 4); look++) {
        if (String(toks[look].word).replace(NIQQUD, '') === want) {
          const opt = (toks[look].options && toks[look].options[0]) || toks[look].word;
          const [pre, , post] = splitEdges(w.t);
          w.n = pre + String(opt).replace(/[|ֽ]/g, '') + post;
          j = look + 1;
          return;
        }
      }
    });
  }
  onProgress && onProgress(1);
}

let nikudBusy = false;
async function ensureNikud(p) {
  if (nikudBusy || !p.nikud) return;
  nikudBusy = true;
  try { await nikudCaps(p.captions, p.nikudGenre || Settings.get().nikudGenre); dirty = true; saveNow(); if (S.view === 'editor') buildTimeline(); }
  catch (e) { toast('הניקוד לא הצליח: ' + e.message); }
  finally { nikudBusy = false; }
}

function nikudSheet() {
  const p = S.p;
  let genre = p.nikudGenre || Settings.get().nikudGenre;
  const sh = openSheet(`<h3>ניקוד</h3><p class="hint">הניקוד נעשה אוטומטית במנוע הניקוד של דיקטה (חינמי). אפשר לתקן ניקוד של כל כתובית בלחיצה עליה בציר הזמן.</p>
    <div class="box"><div class="row"><div><b>הצג כתוביות מנוקדות</b><small>אפשר לכבות ולהדליק בכל רגע</small></div><button class="toggle ${p.nikud ? 'on' : ''}" id="nk"></button></div>
    <div class="label">סוג הטקסט</div>
    <div class="chips" id="gen">${[['rabbinic', 'תורני (לשון חז״ל ומקורות)'], ['modern', 'עברית מדוברת'], ['poetry', 'שירה ופיוט']].map(([k, v]) => `<button class="chip ${k === genre ? 'on' : ''}" data-k="${k}">${v}</button>`).join('')}</div></div>
    <div class="big-progress" id="nkp" style="display:none"><i></i></div>
    <button class="btn btn-primary btn-block" id="go">${p.captions.some(c => c.words.some(w => w.n)) ? 'נקד מחדש את כל הסרטון' : 'נקד עכשיו'}</button>`);
  const run = async (fresh) => {
    if (!p.captions.length) return toast('אין עדיין כתוביות לנקד');
    const bar = $('#nkp', sh); bar.style.display = ''; const i = bar.querySelector('i');
    const go = $('#go', sh); go.disabled = true; go.textContent = 'מנקד…';
    try {
      S.hist.push(snapshot()); S.fut = [];
      if (fresh) p.captions.forEach(c => c.words.forEach(w => delete w.n));
      await nikudCaps(p.captions, genre, x => i.style.width = (x * 100) + '%');
      p.nikud = true; p.nikudGenre = genre; Settings.set({ nikudGenre: genre });
      $('#nk', sh)?.classList.add('on');
      changed(); closeSheet(); toast('הכתוביות נוקדו');
    } catch (e) { toast('הניקוד לא הצליח: ' + e.message); go.disabled = false; go.textContent = 'נסה שוב'; }
  };
  $('#gen', sh).onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; genre = b.dataset.k; $$('#gen .chip', sh).forEach(x => x.classList.toggle('on', x === b)); };
  $('#nk', sh).onclick = (e) => {
    const on = !p.nikud;
    if (on && !p.captions.some(c => c.words.some(w => w.n))) return run(false);
    commit(() => { p.nikud = on; }, { keepBottom: true });
    e.currentTarget.classList.toggle('on', on);
  };
  $('#go', sh).onclick = () => run(true);
}

/* ================= תיקון כתיב ================= */
function spellSheet() {
  const st = Settings.get();
  const sh = openSheet(`<h3>תיקון כתיב</h3><p class="hint">שלוש דרכים לדייק את הטקסט.</p>
    <div class="stack">
      <button class="btn btn-primary btn-block" id="smart">${IC.spell} הגהה חכמה לכל הסרטון</button>
      ${st.groqKey ? '' : '<p class="hint" style="margin:0">ההגהה החכמה צריכה מפתח חינמי של Groq. מגדירים אותו פעם אחת בהגדרות.</p>'}
      <button class="btn btn-ghost btn-block" id="dict">${IC.book} מילון התיקונים שלי (${Dict.get().length})</button>
      <button class="btn btn-ghost btn-block" id="txt">${IC.text} תיקון ידני, שורה אחרי שורה</button>
    </div>`);
  $('#dict', sh).onclick = () => dictSheet();
  $('#txt', sh).onclick = () => { closeSheet(); textSheet(); };
  $('#smart', sh).onclick = async () => {
    if (!st.groqKey) { closeSheet(); return showSettingsFromEditor(); }
    if (!S.p.captions.length) return toast('אין עדיין כתוביות');
    closeSheet();
    const p = S.p;
    const copy = JSON.parse(JSON.stringify(p.captions));
    S.job = { pid: p.id, label: 'מגיה את הטקסט…', p: 0.5 }; renderStatus();
    try {
      let n = await proofread(copy, st.groqKey); n += applyDict(copy);
      if (p.nikud) await nikudCaps(copy, p.nikudGenre);
      S.job = null; renderStatus();
      if (!n) return toast('לא נמצאו שגיאות');
      commit(() => { p.captions = copy; });
      toast(`תוקנו ${n} כתוביות`, 'ביטול', undo, 7000);
    } catch (e) { S.job = null; renderStatus(); toast('ההגהה לא הצליחה: ' + e.message); }
  };
}
function showSettingsFromEditor() {
  saveNow();
  const id = S.p.id;
  showSettings().then(() => { $('#back').onclick = () => openProject(id); });
  toast('הדבק כאן את המפתח של Groq, וחזור לסרטון');
}

/* ================= תבניות טקסט ================= */
const MyTpl = {
  get() { try { return JSON.parse(localStorage.getItem('cap-tpls') || '[]'); } catch (e) { return []; } },
  set(l) { storeList('cap-tpls', l); },
};
function allTextTemplates() { return [...MyTpl.get(), ...TEXT_TEMPLATES]; }

function tplSheet(preselect) {
  const p = S.p, caps = p.captions;
  if (!caps.length) return toast('אין עדיין כתוביות');
  const cur = activeCaption(caps, video.currentTime);
  const sel = new Set(preselect || [cur ? caps.indexOf(cur) : caps.findIndex(c => c.s >= video.currentTime)].filter(i => i >= 0));
  if (!sel.size) sel.add(0);
  let chosen = null, merge = true;
  const sh = openSheet(`<div class="row"><h3>תבניות טקסט</h3><button class="pill" id="done">סגור</button></div>
    <p class="hint">בוחרים כתובית אחת או יותר (למשל כל הפסוק), ואז תבנית.</p>
    <div class="cap-list" id="cl" style="max-height:26dvh;overflow-y:auto;margin-bottom:12px">${caps.map((c, i) => `
      <button class="cap-row ${sel.has(i) ? 'on' : ''}" data-i="${i}" style="text-align:right;width:100%">
        <span class="tm ltr" style="display:grid;place-items:center">${fmt(c.s)}</span>
        <span style="flex:1;font-weight:600;padding:8px 0">${esc(capText(c, true))}</span>
        ${c.fmt ? `<span class="chip on" style="min-height:28px;padding:0 8px;font-size:12px">${esc(c.fmt.name)}</span>` : ''}
      </button>`).join('')}</div>
    <div class="row box" id="mergeRow" style="padding:10px 14px;display:none"><div><b>חבר לכתובית אחת</b><small>כל הפסוק יופיע יחד</small></div><button class="toggle on" id="mg"></button></div>
    <div class="tpl-grid" id="tg">${allTextTemplates().map(t => `
      <div class="tpl" data-id="${esc(t.id)}" role="button" tabindex="0" style="position:relative"><canvas width="320" height="150"></canvas><span>${esc(t.name)}</span>
      ${t.mine ? `<button class="more" data-edit="${esc(t.id)}" style="top:4px;left:4px;width:34px;height:34px" aria-label="ערוך">${IC.edit}</button>` : ''}</div>`).join('')}
      <button class="tpl" id="newTpl" style="display:grid;place-items:center;min-height:120px;border:1.5px dashed var(--line)"><span style="color:#9cc0ff;font-size:16px">+ תבנית חדשה משלך</span></button>
    </div>
    <div id="srcWrap" style="display:none;margin-top:12px"><div class="label">מקור (לא חובה)</div><input class="field" id="src" placeholder="למשל: שמות ו, ב"></div>
    <div class="row" style="gap:10px;margin-top:14px">
      <button class="btn btn-ghost" id="clear">הסר תבנית</button>
      <button class="btn btn-primary" id="apply" style="flex:1" disabled>החל</button>
    </div>`);
  sh.style.maxHeight = '90dvh';
  const firstSel = caps[[...sel][0]];
  if (firstSel && firstSel.fmt && firstSel.fmt.src) $('#src', sh).value = firstSel.fmt.src;

  const sample = { s: 0, e: 2, words: [{ t: 'ויאמר', s: 0, e: .3 }, { t: 'השם', s: .3, e: .6 }, { t: 'אל', s: .6, e: .8 }, { t: 'משה', s: .8, e: 1.1 }] };
  const paint = () => $$('#tg .tpl[data-id]', sh).forEach(el => {
    const t = allTextTemplates().find(x => x.id === el.dataset.id); if (!t) return;
    const c = el.querySelector('canvas'), g = c.getContext('2d');
    g.fillStyle = '#20242e'; g.fillRect(0, 0, 320, 150);
    const st = Object.assign({}, p.style, { posY: t.src ? 0.42 : 0.5, size: 0.2 });
    drawCaption(g, 320, 150, Object.assign({}, sample, { fmt: Object.assign({}, t, { src: t.src ? 'שמות ו' : '', s: Object.assign({}, t.s, { posY: null }) }) }), st, 0.7, { nikud: false });
  });
  paint();
  Promise.all(allTextTemplates().map(t => t.s.font ? loadFont(t.s.font, t.s.weight) : null)).then(paint);

  const refresh = () => {
    $$('#cl .cap-row', sh).forEach(r => r.classList.toggle('on', sel.has(+r.dataset.i)));
    $('#mergeRow', sh).style.display = sel.size > 1 ? '' : 'none';
    $('#apply', sh).disabled = !chosen || !sel.size;
    $('#srcWrap', sh).style.display = chosen && chosen.src ? '' : 'none';
  };
  $('#cl', sh).onclick = (e) => {
    const r = e.target.closest('.cap-row'); if (!r) return;
    const i = +r.dataset.i;
    if (sel.has(i)) sel.delete(i); else sel.add(i);
    video.currentTime = caps[i].s + 0.01; dirty = true;
    refresh();
  };
  $('#mg', sh).onclick = (e) => { merge = !merge; e.currentTarget.classList.toggle('on', merge); };
  $('#tg', sh).onclick = (e) => {
    const ed = e.target.closest('[data-edit]');
    if (ed) { e.stopPropagation(); return tplBuilder(MyTpl.get().find(t => t.id === ed.dataset.edit), [...sel]); }
    if (e.target.closest('#newTpl')) return tplBuilder(null, [...sel]);
    const el = e.target.closest('.tpl[data-id]'); if (!el) return;
    chosen = allTextTemplates().find(x => x.id === el.dataset.id);
    $$('#tg .tpl', sh).forEach(x => x.classList.toggle('on', x === el));
    refresh();
  };
  $('#done', sh).onclick = closeSheet;
  $('#clear', sh).onclick = () => {
    if (!sel.size) return;
    commit(() => [...sel].forEach(i => { delete caps[i].fmt; }));
    closeSheet(); toast('התבנית הוסרה');
  };
  $('#apply', sh).onclick = () => {
    const idx = [...sel].sort((a, b) => a - b);
    const src = $('#src', sh).value.trim();
    const f = { id: chosen.id, name: chosen.name, pre: chosen.pre || '', suf: chosen.suf || '', src: chosen.src ? src : '', s: Object.assign({}, chosen.s) };
    commit(() => {
      if (merge && idx.length > 1) {
        const group = idx.map(i => caps[i]);
        const m = { id: uid(), s: Math.min(...group.map(c => c.s)), e: Math.max(...group.map(c => c.e)), emoji: group.find(c => c.emoji)?.emoji || '', words: group.flatMap(c => c.words), fmt: f };
        for (let k = idx.length - 1; k >= 0; k--) caps.splice(idx[k], 1);
        caps.splice(idx[0], 0, m);
        caps.sort((a, b) => a.s - b.s);
      } else idx.forEach(i => { caps[i].fmt = JSON.parse(JSON.stringify(f)); });
    });
    if (f.s.font) loadFont(f.s.font, f.s.weight).then(() => dirty = true);
    closeSheet();
    toast(`הוחלה התבנית "${chosen.name}"`, 'ביטול', undo, 5000);
  };
  refresh();
}

// בונה תבניות: יוצרים תבנית משלך, והיא נשמרת לתמיד
function tplBuilder(t, selBack) {
  const isNew = !t;
  t = t ? JSON.parse(JSON.stringify(t)) : { id: 'my-' + uid(), mine: true, name: '', pre: '"', suf: '"', src: false, s: { textColor: '#ffe7a3', sizeMul: 1, font: '', bg: '', posY: null, hlMode: '' } };
  const fonts = ['', 'Frank Ruhl Libre', 'David Libre', 'Secular One', 'Suez One', 'Heebo', 'Rubik', 'Karantina', 'Noto Serif Hebrew', 'Amatic SC', 'Playpen Sans Hebrew'];
  const sh = openSheet(`<h3>${isNew ? 'תבנית חדשה' : 'עריכת תבנית'}</h3>
    <div class="label" style="margin-top:0">שם התבנית</div><input class="field" id="nm" value="${esc(t.name)}" placeholder="למשל: ציטוט מהגמרא">
    <div class="row" style="gap:10px">
      <div style="flex:1"><div class="label">לפני הטקסט</div><input class="field" id="pre" value="${esc(t.pre)}" placeholder='"'></div>
      <div style="flex:1"><div class="label">אחרי הטקסט</div><input class="field" id="suf" value="${esc(t.suf)}" placeholder='"'></div>
    </div>
    <div class="label">גופן</div>
    <div class="chips" id="fn">${fonts.map(f => `<button class="chip ${(t.s.font || '') === f ? 'on' : ''}" data-k="${f}" style="${f ? `font-family:'${f}'` : ''}">${f ? 'אבג' : 'כמו הסגנון'}</button>`).join('')}</div>
    <div class="label">צבע</div>
    <div class="swatches" id="cl">${['', ...COLORS].map(c => `<button class="sw ${(t.s.textColor || '') === c ? 'on' : ''}" style="background:${c || 'linear-gradient(135deg,#fff 50%,#666 50%)'}" data-c="${c}"></button>`).join('')}</div>
    <div class="label">גודל</div>
    <div class="chips" id="sz">${[[0.8, 'קטן'], [1, 'רגיל'], [1.2, 'גדול'], [1.4, 'גדול מאוד']].map(([k, v]) => `<button class="chip ${(t.s.sizeMul || 1) === k ? 'on' : ''}" data-k="${k}">${v}</button>`).join('')}</div>
    <div class="label">רקע</div>
    <div class="chips" id="bgc">${[['', 'כמו הסגנון'], ['none', 'בלי'], ['line', 'פס'], ['box', 'מסגרת']].map(([k, v]) => `<button class="chip ${(t.s.bg || '') === k ? 'on' : ''}" data-k="${k}">${v}</button>`).join('')}</div>
    <div class="label">מיקום</div>
    <div class="chips" id="ps">${[['', 'כמו הסגנון'], ['0.2', 'למעלה'], ['0.5', 'באמצע'], ['0.78', 'למטה']].map(([k, v]) => `<button class="chip ${String(t.s.posY ?? '') === k ? 'on' : ''}" data-k="${k}">${v}</button>`).join('')}</div>
    <div class="label">הדגשת המילה שנאמרת</div>
    <div class="chips" id="hm">${[['', 'כמו הסגנון'], ['none', 'בלי'], ['color', 'צבע'], ['karaoke', 'קריוקי']].map(([k, v]) => `<button class="chip ${(t.s.hlMode || '') === k ? 'on' : ''}" data-k="${k}">${v}</button>`).join('')}</div>
    <div class="row box" style="margin-top:14px;padding:10px 14px"><div><b>שורת מקור מתחת</b><small>למשל (שמות ו, ב)</small></div><button class="toggle ${t.src ? 'on' : ''}" id="sr"></button></div>
    <div class="row" style="gap:10px">
      ${isNew ? '' : `<button class="btn btn-ghost" id="del" style="color:var(--danger)">${IC.trash} מחק</button>`}
      <button class="btn btn-primary" id="save" style="flex:1">שמור תבנית</button>
    </div>`);
  sh.style.maxHeight = '90dvh';
  fonts.forEach(f => f && ensureFontCss(f));
  const chip = (id, fn) => $('#' + id, sh).onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; $$('#' + id + ' .chip', sh).forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.k); };
  chip('fn', k => t.s.font = k);
  chip('sz', k => t.s.sizeMul = +k);
  chip('bgc', k => { t.s.bg = k; if (k === 'box' || k === 'line') { t.s.bgColor = t.s.bgColor || '#000000'; t.s.bgOpacity = t.s.bgOpacity ?? 0.6; } });
  chip('ps', k => t.s.posY = k ? +k : null);
  chip('hm', k => t.s.hlMode = k);
  $('#cl', sh).onclick = (e) => { const b = e.target.closest('.sw'); if (!b) return; $$('#cl .sw', sh).forEach(x => x.classList.toggle('on', x === b)); t.s.textColor = b.dataset.c; };
  $('#sr', sh).onclick = (e) => { t.src = !t.src; e.currentTarget.classList.toggle('on', t.src); };
  $('#save', sh).onclick = () => {
    t.name = $('#nm', sh).value.trim() || 'התבנית שלי';
    t.pre = $('#pre', sh).value; t.suf = $('#suf', sh).value;
    if (t.s.font) t.s.weight = 700;
    const l = MyTpl.get().filter(x => x.id !== t.id); l.unshift(t); MyTpl.set(l);
    toast('התבנית נשמרה');
    tplSheet(selBack);
  };
  const d = $('#del', sh);
  if (d) d.onclick = () => { MyTpl.set(MyTpl.get().filter(x => x.id !== t.id)); toast('התבנית נמחקה'); tplSheet(selBack); };
}

/* ================= התחלה ================= */
(async function init() {
  await DB.open();
  await PC.init();
  // פעם אחת: עוברים למנוע העברי החדש, שטועה הרבה פחות מהמנוע הישן ומ-Groq
  { const st = Settings.get(); if (!st.hebSeen) Settings.set({ hebSeen: true, engine: st.engine === 'pc' ? 'pc' : 'heb' }); }
  await loadCustomFonts();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  // במחשב הקבצים מגיעים ישר מהשרת המקומי. עבודה בלי רשת נחוצה רק בטלפון
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    if (PC.on) navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {});
    else navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  showHome();
})();

// לבדיקות
window.__cap = { S, openProject, transcribe, DB, newProjectSheet, runExport, showSettings, applyDict, Dict, nikudCaps, tplSheet, proofread, withPunctuation, transcribeGroq, PC, MyStyles, MyTpl };
