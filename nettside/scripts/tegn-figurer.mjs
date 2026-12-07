// Tegner muntre strekfigurer (fiktive personer) som portretter for demo og eksempler.
//   node scripts/tegn-figurer.mjs <mappe> <id>=<oppskrift> ...
// Oppskrift: kommaseparerte valg, f.eks. «har=bolle,briller,orering,klaer=blazer,vinker».
// Bildene er 800x1000 JPG uten metadata. Brukes bare for fiktive personer.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

sharp.cache(false);

const BLEKK = '#1d2422';
const PAPIR = '#f3efe6';
const HUD = '#fbf8f1';
const HAR = '#cfc6b4';
const MORKT_HAR = '#5b564d';
const s = `stroke="${BLEKK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"`;

const har = {
  kort: {
    topp: `<path d="M128,192 C122,120,172,98,205,106 C244,98,284,128,272,192 C262,160,238,142,200,146 C166,142,140,160,128,192 Z" fill="${MORKT_HAR}" ${s}/>`,
  },
  bustete: {
    topp: `<path d="M128,190 C112,168,118,138,140,132 C136,108,162,94,180,104 C190,84,222,84,230,104 C250,94,276,112,264,134 C284,144,286,172,272,190 C258,158,236,146,214,150 C206,162,188,166,176,156 C160,160,140,172,128,190 Z" fill="${HAR}" ${s}/>`,
  },
  langt: {
    bak: `<path d="M124,205 C108,118,162,96,200,100 C246,96,296,124,278,212 L292,336 C272,346,254,326,260,262 L140,262 C146,326,128,346,108,336 Z" fill="${HAR}" ${s}/>`,
    topp: `<path d="M130,196 C130,132,176,108,214,112 C252,116,276,150,270,196 C250,168,226,150,196,150 C178,170,150,182,130,196 Z" fill="${HAR}" ${s}/>`,
  },
  bolle: {
    bak: `<circle cx="200" cy="96" r="30" fill="${MORKT_HAR}" ${s}/>`,
    topp: `<path d="M128,196 C124,126,170,106,200,108 C236,106,278,128,272,196 C258,158,236,140,200,140 C164,140,142,158,128,196 Z" fill="${MORKT_HAR}" ${s}/>`,
  },
  krollete: {
    topp: `<path d="M130,196 C124,126,172,104,200,106 C232,104,280,126,270,196 C256,160,232,146,200,146 C168,146,146,160,130,196 Z" fill="${MORKT_HAR}" ${s}/>` +
      Array.from({ length: 11 }, (_, i) => {
      const v = Math.PI * (1.02 + (i * 0.96) / 10);
      return `<circle cx="${(200 + 84 * Math.cos(v)).toFixed(1)}" cy="${(178 + 80 * Math.sin(v)).toFixed(1)}" r="24" fill="${MORKT_HAR}" ${s}/>`;
    }).join(''),
  },
  maare: {
    topp: `<path d="M126,210 C120,190,126,176,136,172 L140,214 Z M274,210 C280,190,274,176,264,172 L260,214 Z" fill="${HAR}" ${s}/>`,
  },
  page: {
    bak: `<path d="M120,212 C104,120,164,94,200,98 C240,94,300,120,280,212 L284,270 C268,278,132,278,116,270 Z" fill="${MORKT_HAR}" ${s}/>`,
    topp: `<path d="M128,200 C124,128,172,104,210,108 C252,112,278,146,272,196 C246,186,214,160,196,132 C182,168,156,190,128,200 Z" fill="${MORKT_HAR}" ${s}/>`,
  },
  hestehale: {
    bak: `<path d="M262,150 C320,160,326,250,300,300 C292,250,290,200,262,190 Z" fill="${HAR}" ${s}/>`,
    topp: `<path d="M128,196 C122,128,170,104,204,106 C244,104,282,132,272,196 C258,160,232,140,200,140 C166,140,142,158,128,196 Z" fill="${HAR}" ${s}/>`,
  },
};

const klaer = {
  genser: `<path d="M44,500 C52,384,122,344,178,334 C190,350,210,350,222,334 C278,344,348,384,356,500 Z" fill="#d8cdb6" ${s}/>
    <path d="M178,334 C190,352,210,352,222,334" fill="none" ${s}/>`,
  skjorte: `<path d="M44,500 C52,384,122,344,178,330 L200,368 L222,330 C278,344,348,384,356,500 Z" fill="#e9e2d3" ${s}/>
    <path d="M178,330 L168,352 L196,362 M222,330 L232,352 L204,362 M200,370 L200,500" fill="none" ${s}/>
    <circle cx="200" cy="400" r="3" fill="${BLEKK}"/><circle cx="200" cy="440" r="3" fill="${BLEKK}"/>`,
  blazer: `<path d="M44,500 C52,384,122,344,178,330 L200,380 L222,330 C278,344,348,384,356,500 Z" fill="#4c534f" ${s}/>
    <path d="M182,332 L200,380 L218,332 Z" fill="#f6f2ea" ${s}/>
    <path d="M178,330 L160,400 L196,420 M222,330 L240,400 L204,420" fill="none" ${s}/>`,
  hoyhals: `<path d="M44,500 C52,384,122,344,172,336 L228,336 C278,344,348,384,356,500 Z" fill="#8a8172" ${s}/>
    <path d="M172,312 L172,344 C190,352,210,352,228,344 L228,312" fill="#8a8172" ${s}/>
    <path d="M178,322 L222,322 M178,334 L222,334" fill="none" ${s}/>`,
};

function figur(valg) {
  const v = Object.fromEntries(valg.split(',').map((x) => { const [k, verdi] = x.split('='); return [k, verdi ?? true]; }));
  const h = har[v.har ?? 'kort'];
  const briller = v.briller
    ? `<circle cx="176" cy="204" r="21" fill="none" ${s}/><circle cx="224" cy="204" r="21" fill="none" ${s}/>
       <path d="M197,202 Q200,197,203,202 M155,200 L132,194 M245,200 L268,194" fill="none" ${s}/>`
    : '';
  const oyne = v.briller
    ? `<circle cx="176" cy="205" r="4.5" fill="${BLEKK}"/><circle cx="224" cy="205" r="4.5" fill="${BLEKK}"/>`
    : `<path d="M164,206 Q176,192,188,206 M212,206 Q224,192,236,206" fill="none" ${s}/>`;
  const skjegg = v.skjegg
    ? `<path d="M134,222 C138,300,176,312,200,312 C224,312,262,300,266,222 C252,258,228,266,200,264 C172,266,148,258,134,222 Z" fill="${MORKT_HAR}" ${s}/>`
    : '';
  const munn = `<path d="M172,244 Q200,284,228,244 Z" fill="#fff" ${s}/>`;
  const orering = v.orering ? `<circle cx="131" cy="236" r="6" fill="#c8a96a" ${s}/><circle cx="269" cy="236" r="6" fill="#c8a96a" ${s}/>` : '';
  const vinker = v.vinker
    ? `<path d="M318,430 C330,380,336,330,340,292" fill="none" stroke="${BLEKK}" stroke-width="34" stroke-linecap="round"/>
       <path d="M318,430 C330,380,336,330,340,292" fill="none" stroke="${v.klaer === 'blazer' ? '#4c534f' : '#d8cdb6'}" stroke-width="26" stroke-linecap="round"/>
       <circle cx="342" cy="270" r="24" fill="${HUD}" ${s}/>
       <path d="M330,252 L326,236 M342,248 L342,230 M354,252 L358,236 M366,266 L378,258" fill="none" ${s}/>
       <path d="M370,236 Q380,230,384,220 M376,248 Q388,246,394,238" fill="none" stroke="#c8a96a" stroke-width="3.5" stroke-linecap="round"/>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="800" height="1000">
  <rect width="400" height="500" fill="${PAPIR}"/>
  <circle cx="200" cy="215" r="150" fill="#e8e1d2"/>
  <path d="M70,90 l10 -6 M64,110 l14,0 M330,90 l-10 -6 M336,110 l-14,0" stroke="#c8a96a" stroke-width="3.5" stroke-linecap="round"/>
  ${h.bak ?? ''}
  ${klaer[v.klaer ?? 'genser']}
  <path d="M182,292 L180,336 C192,344,208,344,220,336 L218,292" fill="${HUD}" ${s}/>
  <ellipse cx="132" cy="212" rx="12" ry="18" fill="${HUD}" ${s}/>
  <ellipse cx="268" cy="212" rx="12" ry="18" fill="${HUD}" ${s}/>
  <ellipse cx="200" cy="205" rx="70" ry="88" fill="${HUD}" ${s}/>
  ${skjegg}
  <circle cx="158" cy="236" r="12" fill="#e9c9b8" opacity=".7"/><circle cx="242" cy="236" r="12" fill="#e9c9b8" opacity=".7"/>
  <path d="M158,178 Q172,168,188,174 M212,174 Q228,168,242,178" fill="none" ${s}/>
  ${oyne}
  <path d="M200,210 Q192,226,202,230" fill="none" ${s}/>
  ${munn}
  ${h.topp}
  ${briller}
  ${orering}
  ${vinker}
</svg>`;
}

const [mappe, ...oppskrifter] = process.argv.slice(2);
if (!mappe || oppskrifter.length === 0) {
  console.error('Bruk: node scripts/tegn-figurer.mjs <mappe> <id>=<oppskrift> ...');
  process.exit(2);
}
for (const o of oppskrifter) {
  const i = o.indexOf('=');
  const id = o.slice(0, i);
  const jpg = await sharp(Buffer.from(figur(o.slice(i + 1)))).jpeg({ quality: 88 }).toBuffer();
  writeFileSync(join(mappe, `${id}.jpg`), jpg);
  console.log(`${id}.jpg`);
}
