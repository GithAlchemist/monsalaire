import type { APIContext } from 'astro';
import { isEvent } from '../../measure';
import { db } from '../../server/db';
import { clientIp, readBody } from '../../server/http';
import { ipHash } from '../../server/security';

export const prerender = false;

const none = (status = 204) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

/**
 * Light flood guard, kept in the function's memory only (nothing written to the database): at most 120 events an
 * hour from one address per running instance. Enough to stop a script from inflating the counts.
 */
const seen = new Map<string, { n: number; until: number }>();
function flooding(key: string, now = Date.now()): boolean {
  if (seen.size > 5000) seen.clear();
  const s = seen.get(key);
  if (!s || s.until < now) {
    seen.set(key, { n: 1, until: now + 3_600_000 });
    return false;
  }
  s.n += 1;
  return s.n > 120;
}

/**
 * POST /api/event { name, detail } -> 204. Adds 1 to today's row (name, detail) of monsalaire.daily_events; nothing
 * about the person is stored.
 * Production only: previews and local runs answer 204 and store nothing. Silent until docs/db/004 has been run.
 */
export async function POST(ctx: APIContext) {
  const body = await readBody(ctx);
  if (!body || !isEvent(body.name, body.detail)) return none(400);
  // Previews log the event instead (Vercel runtime logs), so the wiring can be checked before production.
  if (process.env.VERCEL_ENV === 'preview') console.info(`[event] ${body.name} ${body.detail}`);
  if (process.env.VERCEL_ENV !== 'production' || !process.env.MONSALAIRE_DATABASE_URL || !process.env.MONSALAIRE_SECRET) return none();
  if (flooding(ipHash(clientIp(ctx)))) return none(429);
  try {
    await db().query(
      'insert into daily_events (day, name, detail, n) values (current_date, $1, $2, 1) on conflict (day, name, detail) do update set n = daily_events.n + 1',
      [body.name, body.detail],
    );
  } catch {
    /* table not created yet, or database unreachable: the page never waits for this */
  }
  return none();
}
