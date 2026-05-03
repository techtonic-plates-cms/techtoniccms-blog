import type { APIRoute } from 'astro';
import { getLiveCollection } from 'astro:content';

const SITE = 'https://example.com';

export const GET: APIRoute = async () => {
  const { entries, error } = await getLiveCollection('posts');

  if (error) {
    console.error('Error fetching blog posts for RSS:', error);
  }

  const posts = (entries ?? []).sort(
    (a: any, b: any) => new Date(b.data.publishedAt).getTime() - new Date(a.data.publishedAt).getTime()
  );

  const items = posts
    .map(
      (post: any) => `
    <item>
      <title>${escapeXml(post.data.title)}</title>
      <link>${SITE}/blog/${post.data.slug}/</link>
      <guid isPermaLink="true">${SITE}/blog/${post.data.slug}/</guid>
      <pubDate>${new Date(post.data.publishedAt).toUTCString()}</pubDate>
      <description>${escapeXml(post.data.subheading ?? post.data.title)}</description>
    </item>
  `
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Techtonic Blog</title>
    <link>${SITE}/</link>
    <description>Thoughts, stories, and ideas from the Techtonic CMS team.</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
};

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
