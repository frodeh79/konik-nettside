// Innholdsmodell for nettsiden. Alt innhold ligger som filer i src/content/ og valideres mot skjemaene under.
// Bygget feiler hvis et felt mangler eller har feil format, så feil når aldri produksjon.
// De samme skjemaene kan senere brukes av et git-basert redigeringsgrensesnitt (se docs/arkitekturforslag.md).
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const telefon = z.string().regex(/^\+47 \d{3} \d{2} \d{3}$/, 'Telefon skrives som «+47 123 45 678»');

/** Én fil per konsulent: src/content/konsulenter/<id>.yaml. Eneste kilde til kontaktinfo om personen. */
const konsulenter = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/konsulenter' }),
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

export const collections = { konsulenter, tjenester, nyheter };
