import { getCollection } from 'astro:content';
import { SITE, absoluteUrl } from '../lib/site';
import { byOrder, contentPath } from '../lib/content';

export async function GET() {
  const sections = await Promise.all(
    (['learn', 'tools', 'playbook'] as const).map(async (collection) => {
      const entries = (await getCollection(collection, ({ data }) => !data.draft)).sort(byOrder);
      return `## ${{ learn: 'Learn', tools: 'Build', playbook: 'Community playbook' }[collection]}\n\n${entries.map((entry) => `- [${entry.data.title}](${absoluteUrl(contentPath(collection, entry.id))}): ${entry.data.description}\n  - [Markdown source](${absoluteUrl(`/content/${collection}/${entry.id}.md`)})`).join('\n')}`;
    }),
  );
  return new Response(
    `# Bridge\n\n> ${SITE.description}\n\nRelease: AI-reviewed pilot v${SITE.version}. Human review and community validation pending.\n\n## Start here\n\n- [Ten-minute exercise](${absoluteUrl('/start-here/')}): Practice with a fictional note, then check every fact.\n- [About and editorial policy](${absoluteUrl('/about/')}): Human review and local pilot validation remain pending.\n- [Privacy](${absoluteUrl('/privacy/')}): No application analytics, submitted forms, hosted prompts, or user profiles. Hosting logs and external services have their own policies.\n- [Host a 15-minute trial](${absoluteUrl('/pilot/')}): Paper or phone exercise with separate learner task, host key and group counts.\n- [Offline materials](${absoluteUrl('/downloads/')}): A complete ZIP that opens without a server, printable kits, slides, and editable templates.\n\n${sections.join('\n\n')}\n\n## Provenance and reuse\n\n- [Recorded prompt checks](${absoluteUrl('/model-checks/')}): Exact synthetic inputs, outputs, failures, and limits; English simplification and Vietnamese translation checked separately, with fluent human review pending.\n\nExamples are fictional. Reference answers are illustrative, not live-model results. Verification dates indicate AI-assisted editorial checks; all initial guides await human review. No completed community pilots, local tool deployments, or measured learner outcomes are claimed.\n\nContent: CC BY-SA 4.0. Code: MIT. Source: ${SITE.repository}. This generated index is optional discovery metadata, not a promise of search visibility.\n`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
}
