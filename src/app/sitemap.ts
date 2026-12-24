import { MetadataRoute } from 'next'
import { reader } from '@/lib/keystatic'
import { revisionDate } from '@/lib/blog-structured-data'

const BASE_URL = 'https://www.temantumbuh.com'

// Statically generated at build time alongside the blog pages.
export const dynamic = 'force-static'

// Public pages we want found in search. They carry no lastModified: nothing
// records when their content really changed, and a build-time date would claim
// that every page changes on every deploy. priority and changeFrequency are
// left out because Google ignores them.
const STATIC_PATHS = [
  '',
  '/korporat',
  '/konsultasi',
  '/financial-health-check',
  '/privacy-policy',
  '/kebijakan-privasi',
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Published blog posts — drafts (published === false) are excluded.
  const entries = await reader.collections.blog.all()
  const posts = entries
    .filter(({ entry }) => entry.published)
    .map(({ slug, entry }) => ({
      url: `${BASE_URL}/blog/${slug}`,
      lastModified: revisionDate(entry.publishedAt, entry.updatedAt) ?? entry.publishedAt ?? undefined,
    }))

  // ISO dates (YYYY-MM-DD) sort correctly as text.
  const newestPost = posts.flatMap(post => post.lastModified ?? []).sort().at(-1)

  return [
    ...STATIC_PATHS.map(path => ({ url: `${BASE_URL}${path}` })),
    { url: `${BASE_URL}/blog`, lastModified: newestPost },
    ...posts,
  ]
}
