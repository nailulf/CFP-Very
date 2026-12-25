import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowLeft, Calendar, RefreshCw, User, Share2, Tag } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { reader, CATEGORY_LABELS, formatDate } from '@/lib/keystatic'
import { renderMarkdoc } from '@/lib/markdoc-render'
import { DEFAULT_SHARE_IMAGE } from '@/lib/page-metadata'
import { SITE_NAME } from '@/lib/structured-data'
import { JsonLd } from '@/components/JsonLd'
import { blogPostStructuredData, revisionDate } from '@/lib/blog-structured-data'

// Pre-render all published posts at build time.
// Slugs not in generateStaticParams return 404 immediately (no dynamic fallback).
export const dynamicParams = false

export async function generateStaticParams() {
  const posts = await reader.collections.blog.all()
  return posts.filter(p => p.entry.published).map(post => ({ slug: post.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const post = await reader.collections.blog.read(slug)
  if (!post || !post.published) return {}
  const url = `/blog/${slug}`
  // Use the post's coverImage when present; otherwise fall back to the
  // site-wide default card, src/app/opengraph-image.jpg.
  // (Defining openGraph here suppresses the auto-inherited default, so we
  // reference it explicitly.)
  const images = post.coverImage
    ? [{ url: post.coverImage }]
    : [DEFAULT_SHARE_IMAGE]
  return {
    title: post.title,
    description: post.excerpt,
    keywords: post.tags?.join(', '),
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url,
      type: 'article',
      siteName: SITE_NAME,
      locale: 'id_ID',
      publishedTime: post.publishedAt ?? undefined,
      modifiedTime: revisionDate(post.publishedAt, post.updatedAt) ?? undefined,
      authors: [post.author],
      images,
      tags: post.tags ? [...post.tags] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      images,
    },
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [post, authorData] = await Promise.all([
    reader.collections.blog.read(slug),
    reader.singletons.author.read(),
  ])
  if (!post) notFound()

  const { node } = await post.content()
  const content = renderMarkdoc(node)
  const categoryLabel = CATEGORY_LABELS[post.category] ?? post.category
  const tags: string[] = post.tags ? [...post.tags] : []

  const author = {
    name: authorData?.name ?? post.author,
    credential: authorData?.credential ?? 'Perencana Keuangan Tersertifikasi (CFP®)',
    bio: authorData?.bio ?? '',
    photo: authorData?.photo ? `/images/${authorData.photo}` : '/images/hero.png',
  }

  const updatedAt = revisionDate(post.publishedAt, post.updatedAt)

  const structuredData = blogPostStructuredData({
    slug,
    title: post.title,
    description: post.excerpt,
    publishedAt: post.publishedAt,
    updatedAt,
    author: post.author,
    image: post.coverImage ?? DEFAULT_SHARE_IMAGE.url,
    section: categoryLabel,
    tags,
    content: node,
  })

  return (
    <div className="pt-32 pb-20" style={{ background: '#F0F7FA' }}>
      <JsonLd data={structuredData} />
      <Container className="max-w-4xl">
        <Link
          href="/blog"
          className="inline-flex items-center text-[#666666] hover:text-[#205781] mb-10 transition-colors text-sm font-medium"
        >
          <ArrowLeft size={18} className="mr-2" /> Kembali ke Blog
        </Link>

        <article className="bg-white rounded-2xl border border-[#E0EBF5] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
          {post.coverImage && (
            <div className="h-72 md:h-96 overflow-hidden">
              <img
                src={post.coverImage}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-8 md:p-12">
            {/* Category + tags */}
            <div className="flex flex-wrap items-center gap-2 mb-6">
              <span className="bg-[#E0EBF5] text-[#205781] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                {categoryLabel}
              </span>
              {tags.map(tag => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 bg-[#F0F7FA] text-[#4F9DA6] text-xs font-medium px-2.5 py-1 rounded-full border border-[#E0EBF5]"
                >
                  <Tag size={10} />
                  {tag}
                </span>
              ))}
            </div>

            <h1 className="text-3xl md:text-4xl font-extrabold text-[#153A56] mb-6 leading-tight tracking-tight">
              {post.title}
            </h1>

            <div className="flex items-center justify-between border-b border-[#E0EBF5] pb-8 mb-8 flex-wrap gap-4">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#9BAFC0] font-mono">
                <div className="flex items-center gap-1.5">
                  <Calendar size={15} />
                  {post.publishedAt && (
                    <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                  )}
                </div>
                {updatedAt && (
                  <div className="flex items-center gap-1.5">
                    <RefreshCw size={15} />
                    <span>
                      Diperbarui <time dateTime={updatedAt}>{formatDate(updatedAt)}</time>
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <User size={15} />
                  {post.author}
                </div>
              </div>
              <div className="flex gap-3">
                <button className="text-[#9BAFC0] hover:text-[#666666] transition-colors">
                  <Share2 size={18} />
                </button>
              </div>
            </div>

            <div className="[&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[#153A56] [&_h2]:mt-10 [&_h2]:mb-4 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-[#153A56] [&_h3]:mt-8 [&_h3]:mb-3 [&_p]:mb-5 [&_p]:text-[#3A5A70] [&_p]:leading-relaxed [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mb-2 [&_li]:text-[#3A5A70] [&_a]:text-[#205781] [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-[#4F9DA6] [&_blockquote]:pl-6 [&_blockquote]:italic [&_blockquote]:text-[#666666] [&_blockquote]:my-6 [&_hr]:border-[#E0EBF5] [&_hr]:my-8 [&_strong]:font-semibold [&_strong]:text-[#153A56] [&_img]:rounded-xl [&_img]:my-6 [&_img]:border [&_img]:border-[#E0EBF5] [&_table]:w-full [&_table]:mb-6 [&_table]:text-[15px] [&_table]:text-[#3A5A70] [&_th]:bg-[#E0EBF5] [&_th]:text-[#153A56] [&_th]:font-semibold [&_th]:px-4 [&_th]:py-3 [&_th:not([align])]:text-left [&_td]:px-4 [&_td]:py-3 [&_td]:align-top [&_td]:border-b [&_td]:border-[#E0EBF5]">
              {content}
            </div>
          </div>
        </article>

        {/* Author bio — driven by the Author singleton in Keystatic */}
        <div className="mt-8 bg-white rounded-2xl border border-[#E0EBF5] p-7 flex items-center gap-6">
          <div className="w-16 h-16 rounded-full bg-[#E0EBF5] overflow-hidden shrink-0">
            <Image
              src={author.photo}
              alt={author.name}
              width={128}
              height={128}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#153A56]">{author.name}</h3>
            <p className="text-[#4F9DA6] text-sm mb-1">{author.credential}</p>
            {author.bio && (
              <p className="text-[#666666] text-sm">{author.bio}</p>
            )}
          </div>
        </div>
      </Container>
    </div>
  )
}