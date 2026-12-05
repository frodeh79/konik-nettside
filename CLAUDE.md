# Konik AS – nettside

Statisk nettside for Konik AS, bygget med Astro og hostet på Cloudflare Pages.
Arkitektur og beslutninger: `nettside/innhold/docs/arkitekturforslag.md` (privat repo). Svar på norsk.

## Arbeidsmåte
- Koden ligger i `nettside/`. Kjør `npm run sjekk` (typesjekk, innholdsvalidering og bygg) før commit.
- Utviklingsserver: `npx astro dev --background` (stopp med `npx astro dev stop`).
- Innhold ligger i `nettside/src/content/` og valideres av `src/content.config.ts`. Endre skjemaet heller enn å omgå det.
- **Offentlig repo, privat innhold:** personopplysninger, portretter, kundelogoer og interne dokumenter hører hjemme i
  det private repoet `frodeh79/konik-innhold` (lokalt: `nettside/innhold/`, ignorert av git), aldri i dette repoet.
  Eksempler bruker bare fiktive personer i `nettside/eksempelinnhold/`. Sjekk `git status` før commit.
- Pre-commit-hooken `.githooks/personvernsjekk.mjs` må aldri omgås (`--no-verify`). Ved falsk alarm: juster reglene i egen PR.
- Actions-logger er offentlige: workflows som bruker privat innhold skal ikke skrive ut filnavn eller innhold.
- Bilder renses for metadata med `npm run vask-bilder`; CI stopper bilder med EXIF/GPS eller for stor størrelse.
- Ingen inline-skript eller -stiler og ingen tredjepartsressurser: CSP i `nettside/public/_headers` blokkerer dem.
  Trengs et unntak, oppdater CSP-en bevisst og begrunn det i PR-en.
- GitHub Actions låses til commit-SHA med versjon i kommentar.
- Repoet er offentlig: aldri commit hemmeligheter, e-poster eller interne opplysninger.
