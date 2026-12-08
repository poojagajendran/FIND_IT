import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('resolveApiUrl', () => {
  it('resolves backend file paths against the configured API URL', async () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test/api/');
    const { resolveApiUrl } = await import('./axios.js');

    expect(resolveApiUrl('/api/files/items/photo.png')).toBe(
      'https://api.example.test/api/files/items/photo.png'
    );
  });

  it('keeps API paths same-origin when no backend URL is configured', async () => {
    vi.stubEnv('VITE_API_BASE_URL', '');
    const { resolveApiUrl } = await import('./axios.js');

    expect(resolveApiUrl('/api/files/items/photo.png')).toBe('/api/files/items/photo.png');
  });
});
