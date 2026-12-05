# Konik AS – nettside

Ny nettside for Konik AS. Statisk side bygget med [Astro](https://astro.build) og hostet på Cloudflare Pages.
Arkitektur og begrunnelser: [docs/arkitekturforslag.md](docs/arkitekturforslag.md).

## Struktur

| Mappe | Innhold |
|---|---|
| `nettside/` | Selve nettsiden (Astro) |
| `nettside/src/content/` | Alt innhold: konsulenter (YAML), tjenester og nyheter (Markdown) |
| `nettside/public/_headers` | Sikkerhetsheadere (CSP, HSTS m.m.) for Cloudflare |
| `.github/` | CI, CodeQL, Dependabot og automatisk sammenslåing av sikkerhetsoppdateringer |
| `docs/` | Arkitektur og beslutninger |

## Kom i gang

```sh
cd nettside
npm ci
npm run dev      # http://localhost:4321
npm run sjekk    # typesjekk, innholdsvalidering og bygg
```

## Publisere innhold

1. Legg til eller endre en fil i `nettside/src/content/` (f.eks. en ny nyhet i `nyheter/`).
2. Lag en pull request. Den testes automatisk og får en forhåndsvisnings-URL.
3. Når PR-en er godkjent og slått sammen, er endringen i produksjon etter et par minutter.

Konsulenter publiseres bare med registrert samtykke (`samtykke:`-feltet er påkrevd).
