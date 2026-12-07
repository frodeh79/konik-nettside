// Innholdsmodell for nettsiden. Innhold ligger som filer og valideres mot skjemaene under.
// Bygget feiler hvis et felt mangler eller har feil format, så feil når aldri produksjon.
// De samme skjemaene kan senere brukes av et git-basert redigeringsgrensesnitt.
//
// Delt løsning (personvern og opphavsrett):
// - Offentlig innhold (tjenester, nyheter) ligger i src/content/ i dette repoet.
// - Personopplysninger og rettighetsbeskyttede bilder (konsulenter) ligger i det PRIVATE repoet
//   frodeh79/konik-innhold, som sjekkes ut til nettside/innhold/ (ignorert av git).
// - Uten privat innhold brukes fiktive eksempler fra eksempelinnhold/ (f.eks. i PR-er fra Dependabot).
// - KONIK_INNHOLD kan peke til en annen mappe. Produksjonsbygget setter KREV_PRIVAT_INNHOLD=1.
import { existsSync, readdirSync } from 'node:fs';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const produksjon = process.env.KREV_PRIVAT_INNHOLD === '1';
if (produksjon && !existsSync('./innhold/konsulenter')) {
  throw new Error('Produksjonsbygg uten privat innhold: nettside/innhold/ mangler. Avbryter, så eksempeldata aldri publiseres.');
}
// Lokalt og i PR-er: bruk privat innhold hvis det finnes konsulenter der, ellers eksemplene.
const harPrivatInnhold = existsSync('./innhold/konsulenter') && readdirSync('./innhold/konsulenter').some((f) => f.endsWith('.yaml'));
const innholdsrot = process.env.KONIK_INNHOLD ?? (produksjon || harPrivatInnhold ? './innhold' : './eksempelinnhold');
console.info(`[innhold] Konsulenter hentes fra ${innholdsrot}/konsulenter`);

const telefon = z.string().regex(/^\+47 \d{3} \d{2} \d{3}$/, 'Telefon skrives som «+47 000 00 000» (3-2-3 siffer)');

/** Én fil per konsulent: <innholdsrot>/konsulenter/<id>.yaml (+ bilde). Eneste kilde til kontaktinfo om personen. */
const konsulenter = defineCollection({
  loader: glob({ pattern: '*.yaml', base: `${innholdsrot}/konsulenter` }),
  schema: ({ image }) =>
    z.object({
      navn: z.string(),
      rolle: z.string(),
      sted: z.enum(['Oslo', 'Trondheim']),
      bilde: image(),
      bildetekst: z.string().describe('Alternativ tekst for bildet'),
      epost: z.email(),
      telefon,
      linkedin: z.url().optional(),
      fagomrader: z.array(z.enum(['radgivning', 'prosjektledelse', 'arkitektur', 'utvikling'])).default([]),
      bio: z.string(),
      sertifiseringer: z.array(z.string()).default([]),
      /** Rekkefølge på siden (lavest først). */
      sortering: z.number().default(100),
      /** Dato for skriftlig samtykke til publisering. Påkrevd: ingen samtykke, ingen publisering. */
      samtykke: z.coerce.date(),
    }),
});

/** Tjenesteområder: src/content/tjenester/<id>.md */
const tjenester = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/tjenester' }),
  schema: z.object({
    tittel: z.string(),
    ingress: z.string(),
    sortering: z.number(),
  }),
});

/** Nyheter: src/content/nyheter/<åååå-mm-dd>-<tittel>.md */
const nyheter = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/nyheter' }),
  schema: ({ image }) =>
    z.object({
      tittel: z.string(),
      dato: z.coerce.date(),
      ingress: z.string(),
      bilde: image().optional(),
      bildetekst: z.string().optional(),
      utkast: z.boolean().default(false),
    }),
});

/** Kunder: <innholdsrot>/kunder/<id>.yaml + logo. Logoene er andres varemerker og ligger derfor i det private repoet. */
const kunder = defineCollection({
  loader: glob({ pattern: '*.yaml', base: `${innholdsrot}/kunder` }),
  schema: ({ image }) =>
    z.object({
      navn: z.string(),
      sektor: z.enum(['Helse', 'Transport', 'Energi', 'Andre']),
      logo: image(),
      sortering: z.number().default(100),
    }),
});

export const collections = { konsulenter, tjenester, nyheter, kunder };
