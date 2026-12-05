// Kontroll og rensing av bilder i innholdsmappene (personvern og ytelse).
//   node scripts/bilder.mjs sjekk   -> feiler hvis et bilde har metadata (EXIF/GPS/XMP/IPTC) eller er for stort
//   node scripts/bilder.mjs vask    -> fjerner metadata og skalerer ned for store bilder (overskriver filene)
// ANONYM_LOGG=1 skjuler filnavn i utskriften (brukes i offentlige Actions-logger).
// Mapper som sjekkes: eksempelinnhold/, innhold/ (privat), src/content/, src/assets/, public/
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import sharp from 'sharp';

sharp.cache(false); // ellers holder sharp filene åpne, og Windows nekter overskriving

const MAPPER = ['eksempelinnhold', 'innhold', 'src/content', 'src/assets', 'public'];
const TYPER = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.tif', '.tiff']);
const MAKS_PIKSLER = 2400; // lengste side
const MAKS_BYTE = 1.5 * 1024 * 1024;

const modus = process.argv[2];
if (!['sjekk', 'vask'].includes(modus)) {
  console.error('Bruk: node scripts/bilder.mjs sjekk|vask');
  process.exit(2);
}

function finnBilder(mappe) {
  let ut = [];
  let filer;
  try { filer = readdirSync(mappe); } catch { return ut; }
  for (const navn of filer) {
    if (navn === 'node_modules' || navn === '.git') continue;
    const sti = join(mappe, navn);
    if (statSync(sti).isDirectory()) ut = ut.concat(finnBilder(sti));
    else if (TYPER.has(extname(navn).toLowerCase())) ut.push(sti);
  }
  return ut;
}

let feil = 0;
let vasket = 0;
const bilder = MAPPER.flatMap(finnBilder);
for (const fil of bilder) {
  const meta = await sharp(fil).metadata();
  const problemer = [];
  if (meta.exif) problemer.push('EXIF-metadata');
  if (meta.xmp) problemer.push('XMP-metadata');
  if (meta.iptc) problemer.push('IPTC-metadata');
  const lengste = Math.max(meta.width ?? 0, meta.height ?? 0);
  if (lengste > MAKS_PIKSLER) problemer.push(`${meta.width}x${meta.height} px (maks ${MAKS_PIKSLER})`);
  const byte = statSync(fil).size;
  if (byte > MAKS_BYTE) problemer.push(`${(byte / 1048576).toFixed(1)} MB (maks ${MAKS_BYTE / 1048576} MB)`);
  if (!problemer.length) continue;

  if (modus === 'sjekk') {
    feil++;
    // I offentlige logger (ANONYM_LOGG=1) vises ikke filnavn, som ofte er personnavn.
    console.error(process.env.ANONYM_LOGG === '1' ? `✗ bilde nr. ${feil}: ${problemer.join(', ')}` : `✗ ${fil}: ${problemer.join(', ')}`);
  } else {
    // Roter etter EXIF-orientering før metadata fjernes, skaler ned og lagre uten metadata.
    let bilde = sharp(readFileSync(fil)).rotate().resize({ width: MAKS_PIKSLER, height: MAKS_PIKSLER, fit: 'inside', withoutEnlargement: true });
    const ext = extname(fil).toLowerCase();
    bilde = ext === '.png' ? bilde.png() : ext === '.webp' ? bilde.webp({ quality: 85 }) : bilde.jpeg({ quality: 85, mozjpeg: true });
    writeFileSync(fil, await bilde.toBuffer());
    vasket++;
    console.log(`✓ vasket ${fil} (${problemer.join(', ')})`);
  }
}

if (modus === 'sjekk') {
  console.log(`${bilder.length} bilder kontrollert, ${feil} med problemer.`);
  if (feil) {
    console.error('Kjør «npm run vask-bilder» for å fjerne metadata og skalere ned.');
    process.exit(1);
  }
} else {
  console.log(`${bilder.length} bilder kontrollert, ${vasket} vasket.`);
}
