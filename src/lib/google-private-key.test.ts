import crypto from 'crypto';
import { describe, expect, it } from 'vitest';
import { normalizePrivateKey } from './google-private-key';

const pem = crypto
  .generateKeyPairSync('rsa', { modulusLength: 2048 })
  .privateKey.export({ type: 'pkcs8', format: 'pem' }) as string;
const escaped = pem.replace(/\n/g, '\\n');

describe('normalizePrivateKey', () => {
  it.each([
    ['a plain key', pem],
    ['written-out line breaks', escaped],
    ['double-escaped line breaks', pem.replace(/\n/g, '\\\\n')],
    ['surrounding quotes', `"${escaped}"`],
    ['a trailing comma from the JSON line', `"private_key": "${escaped}",`],
    ['the whole JSON file', JSON.stringify({ type: 'service_account', private_key: pem })],
    ['line breaks turned into spaces', pem.replace(/\n/g, ' ')],
    ['line breaks lost', pem.replace(/\n/g, '')],
    ['Windows line endings', pem.replace(/\n/g, '\r\n')],
  ])('accepts %s', (_name, raw) => {
    expect(normalizePrivateKey(raw)).toBe(pem);
  });

  it.each([
    ['an empty value', ' ', /empty/],
    ['the key id', 'a'.repeat(40), /private_key_id/],
    ['a cut-off key', pem.slice(0, 400), /cut off/],
    ['a key without its first line', pem.split('\n').slice(1).join('\n'), /BEGIN PRIVATE KEY line is missing/],
    ['a key without either line', pem.split('\n').slice(1, -2).join('\n'), /BEGIN and END/],
    ['a key with a line missing', pem.split('\n').filter((_, i) => i !== 5).join('\n'), /damaged/],
  ])('explains %s without printing it', (_name, raw, message) => {
    let error = '';
    try {
      normalizePrivateKey(raw);
    } catch (e) {
      error = String(e);
    }
    expect(error).toMatch(message);
    expect(error).not.toContain(pem.split('\n')[1].slice(0, 20));
  });
});
