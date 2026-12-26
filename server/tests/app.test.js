import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { connectDatabase, redact } from '../src/config/database.js';
import { loadEnv } from '../src/config/env.js';

const app = createApp(loadEnv({ JWT_SECRET: 'x'.repeat(32) }));

describe('API foundation', () => {
  it('reports honestly that no database is configured', async () => {
    expect(await connectDatabase('')).toBe(false);
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(503);
    expect(res.body).toMatchObject({ status: 'degraded', database: 'not_configured', ai: { mode: 'demo' } });
  });

  it('returns JSON for unknown routes', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.message).toMatch(/Adresse nicht gefunden/);
  });

  it('returns 400 for malformed JSON', async () => {
    const res = await request(app).post('/api/health').set('Content-Type', 'application/json').send('{bad');
    expect(res.status).toBe(400);
  });

  it('blames the request, not the server, for unreadable input', async () => {
    const send = (type, value) => request(app).post('/api/health').set('Content-Type', 'application/json').set(type, value).send('{}');
    const responses = await Promise.all([
      send('Content-Type', 'application/json; charset=foo'),
      send('Content-Encoding', 'foo'),
      send('Content-Encoding', 'gzip'),
    ]);
    expect(responses.map((r) => r.status)).toEqual([415, 415, 400]);
    expect(responses[0].body.error.message).toBe('Die Anfrage ist ungültig');
  });

  it('forbids storing API answers', async () => {
    expect((await request(app).get('/api/health')).headers['cache-control']).toBe('no-store');
  });

  it('allows only the configured origin', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'http://evil.example');
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });

  it('removes credentials from connection errors', () => {
    expect(redact('failed mongodb+srv://bob:p@ss@c.mongodb.net/db')).toBe('failed mongodb+srv://***@c.mongodb.net/db');
  });
});
