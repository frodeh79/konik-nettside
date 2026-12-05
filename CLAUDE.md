# Konik AS – nettside

Statisk nettside for Konik AS, bygget med Astro og hostet på Cloudflare Pages.
Arkitektur og beslutninger: `docs/arkitekturforslag.md`. Svar på norsk.

## Arbeidsmåte
- Koden ligger i `nettside/`. Kjør `npm run sjekk` (typesjekk, innholdsvalidering og bygg) før commit.
- Utviklingsserver: `npx astro dev --background` (stopp med `npx astro dev stop`).
- Innhold ligger i `nettside/src/content/` og valideres av `src/content.config.ts`. Endre skjemaet heller enn å omgå det.
- Konsulenter publiseres bare med registrert samtykke (`samtykke:`). Bruk aldri ekte persondata i eksempler eller tester.
- Ingen inline-skript eller -stiler og ingen tredjepartsressurser: CSP i `nettside/public/_headers` blokkerer dem.
  Trengs et unntak, oppdater CSP-en bevisst og begrunn det i PR-en.
- GitHub Actions låses til commit-SHA med versjon i kommentar.
- Repoet er offentlig: aldri commit hemmeligheter, e-poster eller interne opplysninger.
