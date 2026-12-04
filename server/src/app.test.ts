import { describe, expect, it } from 'vitest';
import { app } from './app';

describe('server', () => {
  it('reports health without requiring a database', async () => {
    const response = await app.request('/api/health');
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ ok: true });
  });

  it('requires a session for the repository list', async () => {
    const response = await app.request('/api/repos');
    expect([401, 503]).toContain(response.status);
  });

  it('requires a session for repository telemetry', async () => {
    const response = await app.request('/api/repos/octo/repo/telemetry');
    expect([401, 503]).toContain(response.status);
  });
});
