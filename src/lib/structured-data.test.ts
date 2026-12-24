import { describe, it, expect } from 'vitest';
import { DEFAULT_PRICING } from './settings-config';
import { consultationStructuredData } from './structured-data';

describe('consultationStructuredData', () => {
  it('lists every package at the price a customer pays', () => {
    const pricing = { ...DEFAULT_PRICING, starter: { price: 600_000, salePrice: 450_000 } };
    const { offers } = consultationStructuredData('x', pricing);
    expect(offers?.map((o) => [o.name, o.price])).toEqual([
      ['Paket Starter', 450_000],
      ['Paket Family', 1_000_000],
      ['Paket Comprehensive', 2_000_000],
    ]);
  });

  it('leaves the offers out when prices are unknown', () => {
    expect(consultationStructuredData('x', null)).not.toHaveProperty('offers');
  });
});
