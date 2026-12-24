import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { site } from '../data/site';
import { getPosts, postPath } from '../lib/content';

export const GET = async ({ site: origin }: APIContext) =>
  rss({
    title: site.title,
    description: site.description,
    site: origin!,
    items: (await getPosts()).map((post) => ({
      title: post.data.title,
      description: post.data.summary,
      pubDate: post.data.date,
      link: postPath(post),
      categories: post.data.tags,
    })),
  });
