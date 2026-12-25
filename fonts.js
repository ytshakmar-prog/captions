// רשימת הגופנים העבריים (Google Fonts, חינמיים) וטעינה שלהם לפי דרישה
const FONTS = [
  { name: 'Heebo', w: '100..900', tag: 'נקי' },
  { name: 'Rubik', w: '300..900', tag: 'עגול' },
  { name: 'Assistant', w: '200..800', tag: 'נקי' },
  { name: 'Secular One', w: null, tag: 'כבד' },
  { name: 'Suez One', w: null, tag: 'כבד' },
  { name: 'Karantina', w: '300;400;700', tag: 'צר' },
  { name: 'Varela Round', w: null, tag: 'רך' },
  { name: 'Noto Sans Hebrew', w: '100..900', tag: 'נקי' },
  { name: 'IBM Plex Sans Hebrew', w: '100;200;300;400;500;600;700', tag: 'טכני' },
  { name: 'Frank Ruhl Libre', w: '300..900', tag: 'ספרי' },
  { name: 'Noto Serif Hebrew', w: '100..900', tag: 'ספרי' },
  { name: 'David Libre', w: '400;500;700', tag: 'ספרי' },
  { name: 'Miriam Libre', w: '400..700', tag: 'קלאסי' },
  { name: 'Alef', w: '400;700', tag: 'קלאסי' },
  { name: 'Tinos', w: '400;700', tag: 'קלאסי' },
  { name: 'Bellefair', w: null, tag: 'אלגנטי' },
  { name: 'Amatic SC', w: '400;700', tag: 'כתב יד' },
  { name: 'Playpen Sans Hebrew', w: '100..800', tag: 'כתב יד' },
  { name: 'Fredoka', w: '300..700', tag: 'עגול' },
  { name: 'Rubik Dirt', w: null, tag: 'מחוספס' },
  { name: 'Rubik Wet Paint', w: null, tag: 'צבע' },
  { name: 'Rubik Spray Paint', w: null, tag: 'גרפיטי' },
  { name: 'Rubik Bubbles', w: null, tag: 'בועות' },
  { name: 'Rubik Glitch', w: null, tag: 'גליץ\'' },
  { name: 'Rubik Vinyl', w: null, tag: 'רטרו' },
  { name: 'Rubik Moonrocks', w: null, tag: 'רטרו' },
  { name: 'Rubik Marker Hatch', w: null, tag: 'טוש' },
  { name: 'Rubik Doodle Shadow', w: null, tag: 'צל' },
  { name: 'Rubik Scribble', w: null, tag: 'שרבוט' },
  { name: 'Rubik Puddles', w: null, tag: 'נוזלי' },
  { name: 'Rubik Gemstones', w: null, tag: 'יהלום' },
  { name: 'Rubik Burned', w: null, tag: 'שרוף' },
];

const _fontLinks = new Map([['Heebo', Promise.resolve()]]);
function ensureFontCss(name) {
  if (_fontLinks.has(name)) return _fontLinks.get(name);
  const f = FONTS.find(x => x.name === name);
  if (!f) return Promise.resolve(); // גופן שהמשתמש ייבא, כבר רשום
  const fam = name.replace(/ /g, '+') + (f.w ? ':wght@' + f.w : '');
  const p = new Promise(res => {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=' + fam + '&display=swap';
    l.onload = l.onerror = () => res();
    document.head.appendChild(l);
  });
  _fontLinks.set(name, p);
  return p;
}

// מחכה שהגופן ייטען, כדי שהקנבס יצייר אותו נכון
async function loadFont(name, weight) {
  try {
    await ensureFontCss(name);
    await document.fonts.load(`${weight || 400} 48px "${name}"`, 'אבג abc');
  } catch (e) { /* ממשיכים עם גופן חלופי */ }
}
