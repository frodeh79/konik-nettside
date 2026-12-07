// Enkel innlogging (HTTP Basic Auth) foran demosiden i del 1.
// Kjører hos Cloudflare (Pages Functions) før hver forespørsel. Brukernavn: «konik». Passordet ligger som
// hemmeligheten DEMO_PASSORD i Pages-prosjektet (settes av Publiser-workflowen fra GitHub-hemmeligheten med samme navn).
// Stenger alltid hvis passordet mangler (fail closed), så siden aldri blir åpen ved en feil.
// Del 2: slett denne filen (se del2-sjekklisten i det private repoet).

const BRUKERNAVN = 'konik';
const SIKKERHETSHEADERE = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-Robots-Tag': 'noindex',
};

async function likt(a, b) {
  // Sammenlign i konstant tid (via hash, så lengdene alltid er like) for å hindre timing-angrep.
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(a)), crypto.subtle.digest('SHA-256', enc.encode(b))]);
  return crypto.subtle.timingSafeEqual(ha, hb);
}

export async function onRequest({ request, env, next }) {
  const passord = env.DEMO_PASSORD;
  if (!passord) {
    return new Response('Demosiden er ikke konfigurert (passord mangler).', { status: 503, headers: SIKKERHETSHEADERE });
  }

  const [type, verdi] = (request.headers.get('Authorization') ?? '').split(' ');
  if (type === 'Basic' && verdi) {
    let bruker = '';
    let oppgitt = '';
    try {
      const tekst = new TextDecoder().decode(Uint8Array.from(atob(verdi), (c) => c.charCodeAt(0)));
      const skille = tekst.indexOf(':');
      bruker = tekst.slice(0, skille);
      oppgitt = tekst.slice(skille + 1);
    } catch {
      // ugyldig base64: behandles som feil passord
    }
    const [okBruker, okPassord] = await Promise.all([likt(bruker, BRUKERNAVN), likt(oppgitt, passord)]);
    if (okBruker && okPassord) {
      const svar = await next();
      const kopi = new Response(svar.body, svar);
      kopi.headers.set('Cache-Control', 'private, no-store'); // innhold bak innlogging skal ikke caches av mellomledd
      return kopi;
    }
  }

  return new Response('Innlogging kreves.', {
    status: 401,
    headers: { ...SIKKERHETSHEADERE, 'WWW-Authenticate': 'Basic realm="Konik demo", charset="UTF-8"' },
  });
}
