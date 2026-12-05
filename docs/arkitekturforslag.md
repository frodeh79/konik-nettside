# Arkitekturforslag – ny nettside for Konik AS

*v2, 2026-12-05. Hovedvalgene er vedtatt (se 9).*

## 1. Utgangspunkt

**Dagens side (konik.no):** WordPress med et tema fra Elegant Themes. Omtrent 7 sider (Hjem, Tjenester, Konsulenter,
Kundeerfaring, Om Konik, Bærekraft, Kontakt) og noen få nyheter. Det er 18 konsulentprofiler med bilde, telefon,
e-post og LinkedIn, og 17 kundelogoer. Siste nyhet er fra juli 2026.

Funn på dagens side:
- Samme person har ulike telefonnumre eller e-postadresser på ulike sider. Innholdet er duplisert i stedet for hentet fra én kilde.
- Lenkene til Facebook, X og Instagram er døde (`#`).
- WordPress med plugins og tema betyr PHP, en database og et innloggingspanel. Alt dette må patches fortløpende, og det er et vanlig angrepsmål.

**Krav:**

| # | Krav |
|---|---|
| K1 | Enkel å skanne for sårbarheter, og enkel å patche, mest mulig automatisert |
| K2 | Rimelig hosting med god beskyttelse mot angrep (DDoS, bots, kjente angrep) |
| K3 | Kan gjenopprettes raskt hvis den blir kompromittert |
| K4 | Personopplysninger (bilder, e-post, telefon) håndteres forsvarlig (GDPR) |
| K5 | Hovedsakelig statisk innhold, men det må være mulig å publisere nytt innhold. CMS er ikke et krav |

## 2. Anbefaling i korte trekk

> **Statisk nettside bygget med Astro, med kildekode og innhold i GitHub, automatisk bygget og testet med
> GitHub Actions og hostet på Cloudflare Pages.**

Den viktigste beslutningen er *statisk*. Den ferdige siden består bare av HTML, CSS og bilder. Det finnes ingen
server-kode, database eller innloggingspanel i produksjon. Da forsvinner nesten hele angrepsflaten som WordPress har.
Det eneste som må patches, er byggeverktøyene, og det skjer automatisk i GitHub.

```
 Redaktør/utvikler                GitHub                                   Cloudflare
 ─────────────────     ───────────────────────────────────     ──────────────────────────────────
  Markdown/YAML  ──PR──▶  Repo (main er beskyttet)                Pages: globalt CDN, HTTPS
                          │                                       DDoS-beskyttelse, WAF, bot-vern
                          ├─ Bygg (Astro) + tester                 Sikkerhetsheadere (_headers)
                          ├─ Sårbarhetsskanning                    Alle tidligere versjoner lagret
                          ├─ Forhåndsvisning per PR  ─────────────▶ preview-URL
                          └─ Godkjent merge til main ─────────────▶ produksjon: www.konik.no
                          Renovate/Dependabot: automatiske oppdaterings-PR-er
```

## 3. Teknologi

### Rammeverk: Astro (statisk modus)
- Bygger ren HTML og sender ingen JavaScript til nettleseren med mindre vi ber om det. Det gir en streng
  innholdssikkerhetspolicy (CSP) og en svært rask side.
- *Content collections* med skjema: hver konsulent er én fil (`innhold/konsulenter/navn.yaml` + bilde). Sidene
  Tjenester, Konsulenter og Kontakt henter fra samme kilde, så telefonnumrene kan ikke lenger bli ulike.
  Bygget feiler hvis et felt mangler eller har feil format.
- Innebygd bildeoptimalisering: riktig størrelse og WebP/AVIF. Metadata (EXIF, også GPS) fjernes fra bildene.
- Utbredt TypeScript/JavaScript-økosystem, så det er lett for utviklere hos Konik å vedlikeholde.

**Alternativ:** Hugo (én ferdigkompilert fil og nesten ingen avhengigheter, altså enda mindre å patche).
Ulempen er Go-maler, som færre kan. Begge gir statisk HTML i produksjon. Valget handler mest om vedlikehold, ikke sikkerhet.

### Innhold uten CMS
- Sider og nyheter skrives i Markdown, og strukturerte data (konsulenter, tjenester, kunder) ligger i YAML.
- Nytt innhold publiseres som en pull request. Den gir automatisk en forhåndsvisnings-URL, og etter godkjenning
  går den i produksjon på et par minutter. Alt har full historikk, og det er lett å angre.
- Hvis ikke-utviklere skal publisere senere, kan vi legge et git-basert redigeringsgrensesnitt (f.eks. Pages CMS
  eller Decap) oppå *uten* å endre arkitekturen. Det lagres fortsatt bare filer i git, og det trengs ingen database.

### Kontakt og tredjepart
- **Ingen kontaktskjema** i første versjon. Vi bruker lenker for e-post og telefon som i dag. Da samler siden
  ikke inn eller lagrer personopplysninger.
- **Ingen tredjepartsskript:** skriftene hostes selv, og det er ingen sporing. Trengs statistikk, bruker vi
  Cloudflare Web Analytics, som ikke bruker informasjonskapsler. Da **trengs det ikke cookie-banner**.

## 4. Hosting: Cloudflare Pages

| | Cloudflare Pages (anbefalt) | Azure Static Web Apps | GitHub Pages | Netlify |
|---|---|---|---|---|
| Pris | Gratis | Gratis / ca. 9 USD/mnd (Standard) | Gratis | Gratis / betalt |
| DDoS-beskyttelse | Ubegrenset, inkludert | Grunnleggende | Grunnleggende | Grunnleggende |
| WAF / bot-vern | Ja (gratisregler, mer i Pro ca. 25 USD/mnd) | Krever Front Door (dyrt) | Nei | Begrenset |
| Egne sikkerhetsheadere | Ja | Ja | **Nei** | Ja |
| Forhåndsvisning per PR | Ja | Ja | Nei | Ja |
| Rollback til tidligere versjon | Ett klikk | Delvis | Nei | Ett klikk |

Cloudflare gir den beste beskyttelsen per krone. Konik kan også flytte DNS-en til Cloudflare (gratis) og få
DNSSEC og vern mot angrep på domenet. **Azure Static Web Apps** er et godt alternativ hvis Konik vil samle alt i
Microsoft-miljøet. Arkitekturen er den samme, så vi kan bytte senere uten å skrive om siden.

**GDPR/dataoverføring:** Cloudflare er et amerikansk selskap. Det er sertifisert under EU–US Data Privacy
Framework og tilbyr databehandleravtale (DPA). Personopplysningene på siden er offentlige kontaktopplysninger,
men vi bør likevel ha databehandleravtalen på plass.

## 5. Sikkerhet og automatisk patching (K1)

| Lag | Tiltak | Automatisk |
|---|---|---|
| Avhengigheter | Renovate eller Dependabot lager PR for nye versjoner. Sikkerhetsfikser slås sammen automatisk når testene er grønne | Ja |
| Sårbarhetsskanning | `npm audit` / OSV-Scanner på hver PR og hver natt. CodeQL på koden. Bygget stoppes ved kritiske funn | Ja |
| Hemmeligheter | GitHub secret scanning med push-beskyttelse (blokkerer push som inneholder nøkler) | Ja |
| Kjørende side | Ukentlig OWASP ZAP baseline-skanning og kontroll av sikkerhetsheadere mot produksjon | Ja |
| Leverandørkjede | GitHub Actions låst til commit-SHA, låste versjoner (`package-lock.json`), minst mulig rettigheter for tokens | – |
| Headere | Streng CSP (ingen inline-skript), HSTS (preload), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors 'none'` | – |
| Kvalitet | Lenkesjekk, HTML-validering, tilgjengelighet (axe) og Lighthouse på hver PR | Ja |

**Offentlig repo?** Ingen hemmeligheter ligger i koden, så repoet kan være offentlig. Da er CodeQL og secret
scanning gratis, og det viser fagkompetanse utad. Hvis repoet skal være privat, krever disse funksjonene
GitHub Advanced Security (betalt), eller så må vi bruke gratisverktøy i CI i stedet.

## 6. Gjenoppretting (K3)

Hele siden kan bygges på nytt fra git, så det finnes ingen data som bare ligger på serveren.

| Scenario | Forebygging | Gjenoppretting |
|---|---|---|
| Ondsinnet innhold publisert | Beskyttet `main`, krav om godkjenning, signerte commits | Rollback i Cloudflare med ett klikk, deretter revert i git |
| Cloudflare-kontoen kompromittert | MFA med sikkerhetsnøkkel, få administratorer, API-token med minste rettighet | Bytt tokener og publiser på nytt fra en kjent god commit |
| GitHub-repoet kompromittert | Samme tiltak, pluss automatisk speiling av repoet til en annen plass hver natt | Gjenopprett fra speilet |
| Domenet eller DNS kapret | Registrar-lås, DNSSEC, MFA hos registrar | Rutine hos registrar |
| Cloudflare er nede eller må byttes | Ingen innlåsing, statiske filer | Publiser samme bygg til Azure SWA eller Netlify |

Leveres med en **gjenopprettingsrutine** (runbook) som testes ved lansering og deretter én gang i året.
Mål for gjenopprettingstid: under 1 time.

## 7. Personopplysninger (K4)

- Skriftlig samtykke fra hver ansatt til bilde og kontaktinfo på nettsiden.
- Rutine ved avgang: én fil slettes, og siden er oppdatert på få minutter. Gamle versjoner i Cloudflare må også slettes.
- Bilder publiseres uten EXIF-metadata.
- Vurder å vise e-post og telefon på en måte som gjør automatisk innsamling vanskeligere (spam og phishing mot ansatte).
- Personvernerklæring på siden.

## 8. Migrering og lansering

1. Overføre innholdet fra WordPress manuelt. Det er lite innhold, og det blir samtidig ryddet: én kilde per person,
   og de døde lenkene fjernes.
2. Beholde URL-strukturen (`/tjenester/`, `/konsulenter/` ...) og lage 301-videresendinger der noe endres, så søkemotorer
   og eksisterende lenker fungerer.
3. Kjøre parallelt på en test-URL, få godkjenning og så bytte DNS.
4. Etter lansering: slå av WordPress og arkivere en eksport.

## 9. Beslutninger (2026-12-05)

| # | Spørsmål | Beslutning |
|---|---|---|
| 1 | Rammeverk | **Astro** |
| 2 | Hosting | **Cloudflare Pages** |
| 3 | GitHub-repo | **Offentlig** |
| 4 | Redigering | **Bare git i starten.** Redigeringsgrensesnitt kan komme senere (se 10) |
| 5 | Kontaktskjema / statistikk / engelsk | **Nei / ja (Cloudflare Web Analytics, uten informasjonskapsler) / nei** |
| 6 | Design | **Nytt design.** Det finnes ingen profilhåndbok, så vi lager en enkel designprofil (farger, fonter, komponenter) som del av prosjektet |

## 10. Hvis vi senere vil ha et redigeringsgrensesnitt

Vi bygger nå slik at et git-basert redigeringsgrensesnitt kan legges til senere uten å skrive om siden:
- Alt innhold ligger i Astro content collections med skjema: Markdown for tekst, YAML for strukturerte data og bilder i faste mapper.
  Et redigeringsverktøy leser det samme skjemaet og lager skjemaer for redaktøren.
- Redaktører lagrer til en egen gren og en pull request. Samme tester, skanning, forhåndsvisning og godkjenning gjelder.
  Ingen kan publisere direkte, så sikkerhetsmodellen er uendret.

Hva som kommer i tillegg da:

| Tillegg | Konsekvens |
|---|---|
| Verktøy (f.eks. Sveltia/Decap CMS, Keystatic eller Pages CMS) | En statisk `/admin`-side i samme repo, eller en ekstern tjeneste med tilgang til repoet. Velges da |
| Innlogging | Redaktører trenger GitHub-bruker (MFA påkrevd). Decap og Sveltia trenger i tillegg en liten OAuth-tjeneste (Cloudflare Worker) |
| Tilgang | `/admin` skjermes med Cloudflare Access (gratis inntil 50 brukere) |
| CSP | Litt mer åpen CSP bare på `/admin`. Den offentlige siden er uendret |
| Kostnad | 0 kr med verktøyene nevnt over |
| Ingen database | Innholdet ligger fortsatt i git, så gjenopprettingen er den samme |
