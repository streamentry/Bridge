import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE, absoluteUrl } from '../../lib/site';
import { contentPath, isoDate } from '../../lib/content';

export async function getStaticPaths() {
  const groups = await Promise.all(
    (['learn', 'tools', 'playbook'] as const).map(async (collection) => {
      const entries = await getCollection(collection, ({ data }) => !data.draft);
      return entries.map((entry) => ({
        params: { slug: `${collection}/${entry.id}` },
        props: { entry },
      }));
    }),
  );
  return groups.flat();
}

export const GET: APIRoute = ({ props }) => {
  const { entry } = props;
  const canonical = absoluteUrl(contentPath(entry.collection, entry.id));
  // Resolve authored relative page links against the reading page, not this export path.
  const body = (entry.body ?? '').replace(/\]\(([^\s)]+)\)/g, (match: string, target: string) => {
    if (/^(https?:|mailto:)/.test(target)) return match;
    return `](${new URL(target, canonical).href})`;
  });
  const provenance =
    entry.data.reviewStatus === 'human-reviewed'
      ? `Human reviewer: ${entry.data.reviewer}. Evidence: ${entry.data.reviewEvidence}.`
      : 'AI-assisted editorial check. Human review pending.';
  return new Response(
    `# ${entry.data.title}\n\n${entry.data.description}\n\nRelease: AI-reviewed pilot v${SITE.version}. Human review and community validation pending.\nCanonical: ${canonical}\nAuthor: ${entry.data.author}\nVersion: ${entry.data.version}\nLast verified: ${isoDate(entry.data.lastVerified)}\n${provenance}\nLicense: CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/)\n\n---\n\n${body}\n`,
    { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } },
  );
};
