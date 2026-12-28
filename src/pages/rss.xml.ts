import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { site } from '../site.config';
import { getPosts, url } from '../lib/content';

export async function GET(context: APIContext) {
  return rss({
    title: site.name,
    description: site.description,
    site: context.site!,
    items: (await getPosts()).map((p) => ({ title: p.data.title, description: p.data.summary, pubDate: p.data.date, link: url(`/blog/${p.id}/`) })),
  });
}
