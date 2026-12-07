// robots.txt genereres ved bygging.
// Del 1 (demo med fiktive personer): søkemotorer skal ikke indeksere siden.
// Del 2 (produksjon på konik.no): bygg med INDEKSER=1 (se del2-sjekklisten i det private repoet).
import type { APIRoute } from 'astro';

export const GET: APIRoute = () => {
  const indekser = process.env.INDEKSER === '1';
  const tekst = indekser
    ? 'User-agent: *\nAllow: /\n' // del 2: legg til Sitemap-linje når @astrojs/sitemap er installert
    : 'User-agent: *\nDisallow: /\n';
  return new Response(tekst, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
