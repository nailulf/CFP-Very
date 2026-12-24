import type { Node } from '@markdoc/markdoc';
import { PLANNER_ID, ORGANIZATION_ID, SITE_URL } from './structured-data';

function nodeText(node: Node): string {
  if (node.type === 'text' || node.type === 'code') return String(node.attributes.content ?? '');
  if (node.type === 'softbreak' || node.type === 'hardbreak') return ' ';
  return node.children.map(nodeText).join('');
}

/**
 * Reads questions and answers from the article itself: each H3 under an H2
 * that contains "FAQ" is a question, and the text up to the next heading or
 * divider is its answer. The markup therefore always matches the visible text.
 */
export function extractFaq(root: Node): { question: string; answer: string }[] {
  const faq: { question: string; answer: string[] }[] = [];
  let inFaq = false;
  let current: (typeof faq)[number] | null = null;

  for (const node of root.children) {
    if (node.type === 'heading' && node.attributes.level <= 2) {
      inFaq = /\bFAQ\b/i.test(nodeText(node));
      current = null;
    } else if (node.type === 'hr') {
      current = null;
    } else if (inFaq && node.type === 'heading') {
      current = null;
      if (node.attributes.level === 3) {
        current = { question: nodeText(node).trim(), answer: [] };
        faq.push(current);
      }
    } else if (current) {
      current.answer.push(nodeText(node).trim());
    }
  }

  return faq
    .map(({ question, answer }) => ({ question, answer: answer.filter(Boolean).join(' ') }))
    .filter(({ answer }) => answer);
}

/**
 * The "last updated" date to show, or null when it is empty or not later than
 * the publish date. Both are ISO dates, which compare correctly as text.
 */
export function revisionDate(publishedAt: string | null, updatedAt: string | null): string | null {
  return updatedAt && updatedAt > (publishedAt ?? '') ? updatedAt : null;
}

export function blogPostStructuredData({
  slug,
  title,
  description,
  publishedAt,
  updatedAt,
  author,
  image,
  section,
  tags,
  content,
}: {
  slug: string;
  title: string;
  description: string;
  publishedAt: string | null;
  updatedAt: string | null;
  author: string;
  image: string;
  section: string;
  tags: string[];
  content: Node;
}) {
  const url = `${SITE_URL}/blog/${slug}`;
  const faq = extractFaq(content);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        mainEntityOfPage: url,
        headline: title,
        description,
        image: new URL(image, SITE_URL).href,
        ...(publishedAt && { datePublished: publishedAt }),
        ...(updatedAt && { dateModified: updatedAt }),
        inLanguage: 'id-ID',
        articleSection: section,
        ...(tags.length > 0 && { keywords: tags.join(', ') }),
        author:
          author === 'Aditya Very Cleverina'
            ? { '@type': 'Person', '@id': PLANNER_ID, name: author, url: `${SITE_URL}/` }
            : { '@type': 'Person', name: author },
        publisher: { '@type': 'Organization', '@id': ORGANIZATION_ID, name: 'Teman Tumbuh' },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { name: 'Beranda', item: `${SITE_URL}/` },
          { name: 'Blog', item: `${SITE_URL}/blog` },
          { name: title, item: url },
        ].map((crumb, i) => ({ '@type': 'ListItem', position: i + 1, ...crumb })),
      },
      ...(faq.length > 0
        ? [
            {
              '@type': 'FAQPage',
              '@id': `${url}#faq`,
              mainEntity: faq.map(({ question, answer }) => ({
                '@type': 'Question',
                name: question,
                acceptedAnswer: { '@type': 'Answer', text: answer },
              })),
            },
          ]
        : []),
    ],
  };
}
