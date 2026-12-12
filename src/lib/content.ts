/** Pure helpers; collection fetching belongs in Astro routes. */
export const sectionPaths = { learn: 'learn', tools: 'build', playbook: 'playbook' } as const;
export type CollectionName = keyof typeof sectionPaths;

export function contentPath(collection: CollectionName, id: string) {
  return `/${sectionPaths[collection]}/${id}/`;
}

export function isoDate(value: Date | string) {
  return new Date(value).toISOString().slice(0, 10);
}

export function readableDate(value: Date | string) {
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(value));
}

export function byOrder(
  a: { data: { order?: number; [key: string]: unknown }; id: string },
  b: { data: { order?: number; [key: string]: unknown }; id: string },
) {
  return (a.data.order ?? 99) - (b.data.order ?? 99) || a.id.localeCompare(b.id);
}
