import type { APIContext } from 'astro';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const query = vi.fn(async () => ({ rows: [] }));
vi.mock('./db', () => ({ db: () => ({ query }) }));

const { POST } = await import('../pages/api/event');

const call = (body: unknown, ip = '1.2.3.4') =>
  POST({
    request: new Request('https://monsalaire.aconta.io/api/event', {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: 'https://monsalaire.aconta.io', 'x-forwarded-for': ip },
      body: JSON.stringify(body),
    }),
  } as unknown as APIContext);

describe('/api/event', () => {
  beforeEach(() => {
    query.mockClear();
    vi.stubEnv('MONSALAIRE_DATABASE_URL', 'postgres://x');
    vi.stubEnv('MONSALAIRE_SECRET', 'test-secret-test-secret-test-secret-0123');
    vi.stubEnv('VERCEL_ENV', 'production');
  });
  afterEach(() => vi.unstubAllEnvs());

  it('adds 1 to the day row of a listed event', async () => {
    const r = await call({ name: 'simulation', detail: 'SN' });
    expect(r.status).toBe(204);
    expect(query).toHaveBeenCalledTimes(1);
    expect(query.mock.calls[0]).toContainEqual(['simulation', 'SN']);
  });
  it('refuses anything not on the list, and stores nothing', async () => {
    expect((await call({ name: 'simulation', detail: '250000' })).status).toBe(400);
    expect((await call({ name: 'whatever', detail: '' })).status).toBe(400);
    expect(query).not.toHaveBeenCalled();
  });
  it('stores nothing on previews', async () => {
    vi.stubEnv('VERCEL_ENV', 'preview');
    expect((await call({ name: 'share', detail: 'simulator/whatsapp' })).status).toBe(204);
    expect(query).not.toHaveBeenCalled();
  });
  it('stops one address after 120 events in an hour', async () => {
    let last = 0;
    for (let i = 0; i < 121; i++) last = (await call({ name: 'comparison', detail: '' }, '9.9.9.9')).status;
    expect(last).toBe(429);
    expect(query).toHaveBeenCalledTimes(120);
  });
});
