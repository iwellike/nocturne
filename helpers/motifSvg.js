// Gerçek ürün fotoğrafımız olmadığı için her ürün/duyuru/galeri kaydına "madalyon
// amblem" tarzında bir SVG görsel üretiyoruz: koyu degrade zemin + ortada kategoriye
// özel bir motif (kuzgun, ay tutulması, gotik pencere, plak, melek kanadı, kitap,
// mum, gül...). Tek düz "kutu + yazı" yerine her kartın kendine özgü bir görseli
// olması, tasarımın (Madde 10) daha emek verilmiş görünmesini sağlıyor.
const GOLD = '#c9a86a';
const FLAME = '#d98f4e';

const PALETTES = {
  'karanlik-sanat': { bgTo: '#0b0710', medallion: '#2a1522' },
  'vinil-ve-muzik': { bgTo: '#0b0710', medallion: '#171a30' },
  'koleksiyon-figurleri': { bgTo: '#0b0710', medallion: '#2a1018' },
  'kitap-ve-grimoire': { bgTo: '#0b0710', medallion: '#10241a' },
  ash: { bgTo: '#0b0710', medallion: '#1c1118' },
};

function escapeXml(text) {
  return String(text).replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));
}

// Beşgen yıldız (pentagram) köşe noktalarını hesaplıyoruz - elle 10 nokta yazmak
// yerine döngüyle üretmek hem daha kısa hem de oranları bozmadan ölçeklenebilir.
function starPoints(outerR, innerR) {
  const points = [];
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (-90 + i * 36) * (Math.PI / 180);
    points.push(`${(r * Math.cos(angle)).toFixed(1)},${(r * Math.sin(angle)).toFixed(1)}`);
  }
  return points.join(' ');
}

function rosePetals() {
  return [0, 60, 120, 180, 240, 300]
    .map((deg) => `<ellipse cx="0" cy="-15" rx="20" ry="32" fill="${GOLD}" opacity="0.8" transform="rotate(${deg} 0 -15)"/>`)
    .join('');
}

const MOTIFS = {
  raven: () => `
    <polygon points="0,-8 -95,28 -20,14 0,26 20,14 95,28" fill="${GOLD}"/>
    <circle cx="0" cy="-18" r="13" fill="${GOLD}"/>`,

  moon: (medallion) => `
    <circle cx="0" cy="0" r="72" fill="${GOLD}"/>
    <circle cx="26" cy="-16" r="72" fill="${medallion}"/>
    <circle cx="-85" cy="-70" r="3" fill="${GOLD}"/>
    <circle cx="90" cy="55" r="2.5" fill="${GOLD}"/>
    <circle cx="60" cy="-95" r="2" fill="${GOLD}"/>`,

  arch: () => `
    <path d="M -65,85 A 130,130 0 0,1 0,-27.6 A 130,130 0 0,1 65,85 Z" fill="none" stroke="${GOLD}" stroke-width="4"/>
    <line x1="-22" y1="-10" x2="-22" y2="85" stroke="${GOLD}" stroke-width="3"/>
    <line x1="22" y1="-10" x2="22" y2="85" stroke="${GOLD}" stroke-width="3"/>
    <circle cx="0" cy="-55" r="10" fill="none" stroke="${GOLD}" stroke-width="2"/>`,

  vinyl: () => `
    <circle cx="0" cy="0" r="100" fill="none" stroke="${GOLD}" stroke-width="5"/>
    <circle cx="0" cy="0" r="65" fill="none" stroke="${GOLD}" stroke-width="2"/>
    <circle cx="0" cy="0" r="28" fill="${GOLD}"/>`,

  wings: (medallion) => {
    const wing = 'M 0,8 Q -55,-15 -105,10 Q -70,28 -42,20 Q -68,46 -88,64 Q -40,56 0,26 Z';
    return `
      <path d="${wing}" fill="${GOLD}"/>
      <path d="${wing}" fill="${GOLD}" transform="scale(-1,1)"/>
      <circle cx="0" cy="-62" r="13" fill="none" stroke="${GOLD}" stroke-width="3"/>`;
  },

  book: () => `
    <polygon points="-75,55 -8,38 -8,-58 -75,-38" fill="${GOLD}" opacity="0.15" stroke="${GOLD}" stroke-width="2"/>
    <polygon points="75,55 8,38 8,-58 75,-38" fill="${GOLD}" opacity="0.15" stroke="${GOLD}" stroke-width="2"/>
    <line x1="0" y1="-60" x2="0" y2="56" stroke="${GOLD}" stroke-width="3"/>
    <polygon points="${starPoints(32, 13)}" transform="translate(0,-6)" fill="${GOLD}" opacity="0.9"/>`,

  candle: () => `
    <rect x="-20" y="-15" width="40" height="120" rx="12" fill="${GOLD}" opacity="0.18" stroke="${GOLD}" stroke-width="2"/>
    <line x1="0" y1="-15" x2="0" y2="-30" stroke="${GOLD}" stroke-width="3"/>
    <path d="M 0,-95 C 22,-65 20,-35 0,-12 C -20,-35 -22,-65 0,-95 Z" fill="${FLAME}"/>`,

  rose: () => `
    ${rosePetals()}
    <circle cx="0" cy="-15" r="9" fill="currentMedallion" stroke="${GOLD}" stroke-width="2"/>
    <line x1="0" y1="20" x2="0" y2="95" stroke="${GOLD}" stroke-width="4"/>
    <polygon points="0,55 10,62 0,68" fill="${GOLD}"/>`,
};

// Piksel-sanatında yuvarlak köşe olmaz: köşeleri merdiven gibi kesen bir çokgen
// döndürüyoruz (CSS tarafındaki .pixel-corners clip-path'inin SVG karşılığı).
function pixelRectPoints(x, y, w, h, cut) {
  return [
    [x + cut, y], [x + w - cut, y], [x + w, y + cut], [x + w, y + h - cut],
    [x + w - cut, y + h], [x + cut, y + h], [x, y + h - cut], [x, y + cut],
  ].map(([px, py]) => `${px},${py}`).join(' ');
}

function buildMotifSvg(title, motif, paletteKey = 'ash') {
  const palette = PALETTES[paletteKey] || PALETTES.ash;
  const motifFn = MOTIFS[motif] || MOTIFS.rose;
  const motifMarkup = motifFn(palette.medallion).replace('currentMedallion', palette.medallion);

  // shape-rendering=crispEdges: anti-aliasing'i kapatıp kavisli şekilleri bile
  // sert/merdivenli kenarlarla çiziyor - "piksel sanatı" görünümünün temeli.
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" shape-rendering="crispEdges">
    <rect width="640" height="480" fill="${palette.bgTo}"/>
    <polygon points="${pixelRectPoints(14, 14, 612, 452, 16)}" fill="none" stroke="${GOLD}" stroke-width="4"/>
    <polygon points="${pixelRectPoints(185, 55, 270, 250, 24)}" fill="${palette.medallion}" stroke="${GOLD}" stroke-width="4"/>
    <g transform="translate(320,180)">${motifMarkup}</g>
    <rect x="14" y="396" width="612" height="70" fill="#07050b"/>
    <text x="320" y="438" fill="${GOLD}" font-family="Courier New, monospace" font-weight="bold" font-size="26" text-anchor="middle">${escapeXml(title)}</text>
  </svg>`;
}

module.exports = buildMotifSvg;
