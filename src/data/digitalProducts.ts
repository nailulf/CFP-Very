import type { translations } from '@/lib/translations';

export interface DigitalProduct {
  /** Title and description live in translations.ts under home.products.items. */
  id: keyof typeof translations.id.home.products.items;
  category: 'Planner' | 'Tracker' | 'Calculator' | 'Guide' | 'Template';
  fileType: 'Excel' | 'PDF' | 'Google Sheets';
  downloadUrl: string;
  isFree: boolean;
  price?: string;
  originalPrice?: string;
}

export const digitalProducts: DigitalProduct[] = [
  {
    id: 'template-budgeting',
    category: 'Template',
    fileType: 'Excel',
    downloadUrl: 'https://clicky.id/en/bertemantumbuh/template-budgeting-temantumbuh',
    isFree: false,
    price: 'IDR 49000',
    originalPrice: 'IDR 99000',
  },
  {
    id: 'thr-budget-2026',
    category: 'Template',
    fileType: 'Excel',
    downloadUrl: '/downloads/THR-Budget-2026.xlsx',
    isFree: true,
  },
  {
    id: 'simulasi-KPR',
    category: 'Planner',
    fileType: 'Excel',
    downloadUrl: 'https://clicky.id/en/redirect/promo-page?product=69b3b0c38629f04f6b098165',
    isFree: false,
    price: 'IDR 25000',
    originalPrice: 'IDR 100000',
  },
  {
    id: 'dana-pensiun',
    category: 'Planner',
    fileType: 'Excel',
    downloadUrl: 'https://clicky.id/en/redirect/promo-page?product=69b3b8568629f04f6b09ac39',
    isFree: false,
    price: 'IDR 25000',
    originalPrice: 'IDR 100000',
  },
  {
    id: 'dana-pendidikan',
    category: 'Planner',
    fileType: 'Excel',
    downloadUrl: 'https://clicky.id/en/redirect/promo-page?product=69b3b9498629f04f6b09b1d1',
    isFree: false,
    price: 'IDR 25000',
    originalPrice: 'IDR 100000',
  },
  {
    id: 'budget-pernikahan',
    category: 'Planner',
    fileType: 'Excel',
    downloadUrl: 'https://clicky.id/en/redirect/promo-page?product=69b3ba558629f04f6b09bbb7',
    isFree: false,
    price: 'IDR 19000',
    originalPrice: 'IDR 75000',
  },
];
