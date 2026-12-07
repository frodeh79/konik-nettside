// Personvernsjekk for det OFFENTLIGE repoet: stopper personopplysninger, private mapper og bilder
// som ikke hører hjemme her. Brukes som pre-commit-hook (før noe blir offentlig) og i CI (sikkerhetsnett).
//   node .githooks/personvernsjekk.mjs           -> sjekker filer som er lagt til for commit (staged)
//   node .githooks/personvernsjekk.mjs --alle    -> sjekker alle filer i repoet (CI)
// Personopplysninger og portretter hører hjemme i det private repoet konik-innhold (nettside/innhold/).
import { execFileSync } from 'node:child_process';

const alle = process.argv.includes('--alle');
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

const filer = (alle ? git('ls-files') : git('diff', '--cached', '--name-only', '--diff-filter=ACMR'))
  .split('\n').filter(Boolean);
const les = (f) => {
  try { return alle ? git('show', `HEAD:${f}`) : git('show', `:${f}`); } catch { return ''; }
};

const FORBUDTE_STIER = [
  [/^nettside\/innhold\//, 'privat innhold (konik-innhold) skal aldri inn i det offentlige repoet'],
  [/^dokumentasjon\//, 'prosjektdokumentasjonen er privat'],
  [/^CLAUDE\.local\.md$|^\.claude\/settings\.local\.json$/, 'lokale, private innstillinger'],
  [/^nettside\/src\/content\/konsulenter\//, 'konsulenter hører hjemme i det private repoet'],
  [/(^|\/)\.env(\.|$)/, 'miljøfiler kan inneholde hemmeligheter'],
];
const BILDE = /\.(jpe?g|png|webp|avif|heic|heif|tiff?|gif|bmp)$/i;
const TILLATTE_BILDEMAPPER = [/^nettside\/eksempelinnhold\//, /^nettside\/src\/assets\/grafikk\//];
// Konik sin felles adresse (ikke en person) er tillatt. Personlige @konik.no-adresser stoppes fortsatt.
const TILLATTE_EPOSTDOMENER = /@(example\.(com|org|net)|users\.noreply\.github\.com|anthropic\.com)\b|^git@github\.com$/i;
const TILLATTE_FELLESADRESSER = /^post@konik\.no$/i;
const EPOST = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
// Norske nr. med +47 eller vanlig skrivemåte «123 45 678» (ikke fiktive «000 00 00x»). Sammenhengende tall
// (f.eks. cache-tider i _headers) ignoreres for å unngå falske alarmer.
const TELEFON = /\+47[\s-]?(?!0{3})\d{3}[\s-]?\d{2}[\s-]?\d{3}|(?<!\d)[2-9]\d{2} \d{2} \d{3}(?!\d)/g;
const HOPP_OVER_INNHOLD = /(^|\/)package-lock\.json$|\.(svg|woff2?|ico)$/i;

const funn = [];
for (const f of filer) {
  for (const [re, grunn] of FORBUDTE_STIER) if (re.test(f)) funn.push(`${f}: ${grunn}`);
  if (BILDE.test(f) && !TILLATTE_BILDEMAPPER.some((re) => re.test(f))) {
    funn.push(`${f}: bilder er bare tillatt i eksempelinnhold/ (fiktive) og src/assets/grafikk/ (ikke personer). Portretter hører hjemme i det private repoet`);
  }
  if (BILDE.test(f) || HOPP_OVER_INNHOLD.test(f)) continue;
  const tekst = les(f);
  for (const m of tekst.match(EPOST) ?? []) if (!TILLATTE_EPOSTDOMENER.test(m) && !TILLATTE_FELLESADRESSER.test(m)) funn.push(`${f}: e-postadresse (${m.replace(/^[^@]{0,2}[^@]*/, (x) => x.slice(0, 2) + '…')})`);
  for (const m of tekst.match(TELEFON) ?? []) funn.push(`${f}: mulig telefonnummer (${m.trim().slice(0, 6)}…)`);
}

if (funn.length) {
  console.error('\n✗ Personvernsjekk: dette ser ut til å høre hjemme i det private repoet, ikke i det offentlige:\n');
  for (const x of [...new Set(funn)]) console.error(`  - ${x}`);
  console.error('\nFlytt personopplysninger og portretter til konik-innhold (nettside/innhold/).');
  console.error('Er det en falsk alarm, juster reglene i .githooks/personvernsjekk.mjs i en egen PR.\n');
  process.exit(1);
}
console.log(`✓ Personvernsjekk: ${filer.length} filer kontrollert, ingen funn.`);
