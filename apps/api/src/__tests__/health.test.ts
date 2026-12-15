import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

describe('API Health & Security Baseline', () => {
  const app = createApp();

  it('GET /health returns 200 OK with security headers', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.service).toBe('smart-hrms-api');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  it('GET /unknown-route returns 404 JSON', async () => {
    const res = await request(app).get('/unknown-route');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
