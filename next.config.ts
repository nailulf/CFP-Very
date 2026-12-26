import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  // Include Keystatic content files in every serverless-function bundle so
  // the reader can access them at runtime (belt-and-suspenders alongside
  // static generation — covers ISR and any dynamic fallback routes).
  outputFileTracingIncludes: {
    '/blog': ['./content/**/*'],
    '/blog/[slug]': ['./content/**/*'],
    // Fonts and logo read from disk when rendering a quotation file.
    '/api/admin/quotation/export': [
      './src/assets/fonts/carlito/*.ttf',
      './public/images/quotation-logo.png',
    ],
    // The same for the Financial Health Check report.
    '/api/health-check-lead': [
      './src/assets/fonts/plus-jakarta-sans/*.ttf',
      './src/app/icon1.png',
    ],
  },
  async redirects() {
    return [
      { source: '/generate-invoice', destination: '/admin/invoice', permanent: true },
      { source: '/generate-invoice/login', destination: '/admin/login', permanent: true },
      { source: '/generate-invoice/:path*', destination: '/admin/invoice/:path*', permanent: true },
      // Retired pages. /contact is temporary until a real contact page exists.
      { source: '/services', destination: '/konsultasi', permanent: true },
      { source: '/contact', destination: '/korporat', permanent: false },
    ];
  },
}

export default nextConfig
