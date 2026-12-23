import crypto from 'crypto';

const PEM = /-----BEGIN ((?:RSA )?PRIVATE KEY)-----([\s\S]*?)-----END \1-----/;

/**
 * Turn whatever was pasted into GOOGLE_PRIVATE_KEY into a usable PEM key.
 *
 * Accepts the usual paste variations: surrounding quotes, `\n` written out,
 * line breaks lost or turned into spaces, or the whole service-account JSON.
 * Errors say what is wrong with the value but never include any of it.
 */
export function normalizePrivateKey(raw: string): string {
  const text = raw.replace(/\\+r/g, '').replace(/\\+n/g, '\n');
  const match = PEM.exec(text);
  if (!match) {
    throw new Error(`GOOGLE_PRIVATE_KEY is not a private key: ${describe(text)}`);
  }

  const [, label, inner] = match;
  const body = inner.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(body)) {
    throw new Error('GOOGLE_PRIVATE_KEY contains characters that do not belong in a key.');
  }
  const lines = body.match(/.{1,64}/g) ?? [];
  const pem = `-----BEGIN ${label}-----\n${lines.join('\n')}\n-----END ${label}-----\n`;

  try {
    crypto.createPrivateKey(pem);
  } catch {
    throw new Error(
      `GOOGLE_PRIVATE_KEY is damaged or incomplete (${body.length} characters between BEGIN and END).`,
    );
  }
  return pem;
}

function describe(text: string): string {
  const value = text.trim();
  if (!value) return 'it is empty.';
  const begin = /-----BEGIN (?:RSA )?PRIVATE KEY-----/.test(value);
  const end = /-----END (?:RSA )?PRIVATE KEY-----/.test(value);
  if (begin) return 'the END PRIVATE KEY line is missing, so it was cut off.';
  if (end) return 'the BEGIN PRIVATE KEY line is missing.';
  if (/^["']?[0-9a-f]{40}["']?$/.test(value)) return 'it looks like private_key_id, not private_key.';
  return `the BEGIN and END PRIVATE KEY lines are missing (${value.length} characters).`;
}
