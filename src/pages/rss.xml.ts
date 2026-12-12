import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { SITE, absoluteUrl } from '../lib/site';
import { contentPath } from '../lib/content';

export async function GET() {
  const entries = [
    ...(await getCollection('learn', ({ data }) => !data.draft)),
    ...(await getCollection('tools', ({ data }) => !data.draft)),
    ...(await getCollection('playbook', ({ data }) => !data.draft)),
  ].sort(
    (a, b) => b.data.published.getTime() - a.data.published.getTime() || a.id.localeCompare(b.id),
  );
  return rss({
    title: SITE.title,
    description: SITE.description,
    site: SITE.url,
    customData: '<language>en</language>',
    items: entries.map((entry) => ({
      title: entry.data.title,
      description: entry.data.description,
      link: absoluteUrl(contentPath(entry.collection, entry.id)),
      pubDate: entry.data.published,
    })),
  });
}
