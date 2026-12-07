# Konik AS – nettside

Ny nettside for Konik AS. Statisk side bygget med [Astro](https://astro.build) og hostet på Cloudflare Pages.
Lisens: koden er MIT, innholdet er © Konik AS (se [LICENSE](LICENSE)).

## Offentlig kode, privat innhold

Repoet er offentlig, men **personopplysninger og rettighetsbeskyttede bilder ligger aldri her**:

| Hva | Hvor |
|---|---|
| Kode, design, tjenestetekster, nyheter | Dette repoet |
| Konsulenter (kontaktinfo, bilder), kundelogoer, interne dokumenter | Privat repo `konik-innhold`, sjekkes ut til `nettside/innhold/` (ignorert av git) |
| Fiktive eksempelpersoner for utvikling og PR-er | `nettside/eksempelinnhold/` |

**Personvernsjekk:** `.githooks/pre-commit` stopper commits med e-postadresser, telefonnumre, portretter eller private
mapper *før* de blir offentlige (aktiveres automatisk av `npm install` i `nettside/`, ellers:
`git config core.hooksPath .githooks`). Den samme sjekken kjøres i CI. Loggene i GitHub Actions er offentlige, så
publiseringen skriver ikke ut filnavn eller innhold, og loggene slettes etter 7 dager.

**Del 1 (demo):** siden publiseres til `konik-nettside-demo.pages.dev` med bare fiktive personer, og søkemotorer bes
om ikke å indeksere den (`noindex`). I del 2 settes Actions-variabelen `INDEKSER=1`, og `PAGES_PROSJEKT` kan pekes
til et nytt prosjekt. Workflowen *Rydd gamle publiseringer* sletter gamle versjoner hver natt.

Workflowen *Publiser* henter det private innholdet med en skrivebeskyttet deploy key, kontrollerer bildene
(ingen metadata, ikke for store), bygger og publiserer til Cloudflare Pages.

## Struktur

| Mappe | Innhold |
|---|---|
| `nettside/` | Selve nettsiden (Astro) |
| `nettside/src/content/` | Offentlig innhold: tjenester og nyheter (Markdown) |
| `nettside/eksempelinnhold/` | Fiktive konsulenter, brukes når privat innhold mangler |
| `nettside/scripts/bilder.mjs` | Kontroll og rensing av bilder (`npm run sjekk-bilder` / `npm run vask-bilder`) |
| `nettside/public/_headers` | Sikkerhetsheadere (CSP, HSTS m.m.) for Cloudflare |
| `.github/` | CI, CodeQL, publisering, Dependabot og automatisk sammenslåing av sikkerhetsoppdateringer |

## Kom i gang

```sh
cd nettside
npm ci
git clone git@github.com:frodeh79/konik-innhold.git innhold   # valgfritt, krever tilgang
npm run dev      # http://localhost:4321
npm run sjekk    # bildekontroll, typesjekk, innholdsvalidering og bygg
```

## Publisere innhold

1. Legg til eller endre en fil i `nettside/src/content/` (f.eks. en ny nyhet i `nyheter/`).
2. Lag en pull request. Den testes automatisk og får en forhåndsvisnings-URL.
3. Når PR-en er godkjent og slått sammen, er endringen i produksjon etter et par minutter.

Konsulenter legges inn i det private repoet `konik-innhold` (se README der) og publiseres bare med registrert samtykke.
