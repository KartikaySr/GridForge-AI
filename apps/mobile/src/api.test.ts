import { expect, it } from 'vitest';
import { apiOrigin } from './api';
it('requires an HTTPS origin (or loopback 127.0.0.1 over USB) without credentials or routing fragments', () => {
  expect(apiOrigin('https://demo.example')).toBe('https://demo.example');
  expect(apiOrigin('http://127.0.0.1:8082')).toBe('http://127.0.0.1:8082');
  for (const url of [
    'http://demo.example',
    'http://192.168.1.10:8082',
    'https://user:password@demo.example',
    'https://demo.example/api',
    'https://demo.example?token=x',
    'https://demo.example#x',
  ])
    expect(() => apiOrigin(url)).toThrow();
});
