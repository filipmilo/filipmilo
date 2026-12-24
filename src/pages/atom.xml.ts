import type { APIContext } from 'astro';
import { site } from '../data/site';
import { getPosts, postPath, type Post } from '../lib/content';

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const escapeXml = (text: string) => text.replace(/[&<>"]/g, (character) => entities[character]);

const entry = (origin: URL) => (post: Post) => {
  const url = new URL(postPath(post), origin).href;
  return `<entry>
    <title>${escapeXml(post.data.title)}</title>
    <id>${url}</id>
    <link href="${url}"/>
    <updated>${post.data.date.toISOString()}</updated>
    <summary>${escapeXml(post.data.summary)}</summary>
  </entry>`;
};

export const GET = async ({ site: origin }: APIContext) => {
  const posts = await getPosts();
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(site.title)}</title>
  <id>${origin!.href}</id>
  <link href="${origin!.href}"/>
  <link rel="self" href="${new URL('atom.xml', origin).href}"/>
  <author><name>${escapeXml(site.title)}</name></author>
  <updated>${(posts.at(0)?.data.date ?? new Date(0)).toISOString()}</updated>
  ${posts.map(entry(origin!)).join('\n  ')}
</feed>`;
  return new Response(feed, { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } });
};
