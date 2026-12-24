import { describe, it, expect } from 'vitest';
import { revisionDate } from './blog-structured-data';

describe('revisionDate', () => {
  it('returns the update only when it is later than the publish date', () => {
    expect(revisionDate('2026-05-20', '2026-12-24')).toBe('2026-12-24');
    expect(revisionDate('2026-05-20', '2026-05-20')).toBeNull();
    expect(revisionDate('2026-05-20', '2025-01-01')).toBeNull();
    expect(revisionDate('2026-05-20', null)).toBeNull();
  });
});
