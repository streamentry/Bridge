import { SITE, absoluteUrl } from './site';

export type Schema = Record<string, unknown>;
export type Breadcrumb = { name: string; path: string };

export function breadcrumb(items: Breadcrumb[]): Schema {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function webPage(
  title: string,
  description: string,
  path: string,
  type = 'WebPage',
): Schema {
  return {
    '@type': type,
    '@id': `${absoluteUrl(path)}#${type.toLowerCase()}`,
    url: absoluteUrl(path),
    name: title,
    description,
    inLanguage: SITE.locale,
    isPartOf: { '@id': `${SITE.url}#website` },
  };
}

export function learningResource(opts: {
  title: string;
  description: string;
  path: string;
  lastVerified: string;
  published: string;
  duration: number;
  author: string;
  locale: string;
  objectives: string[];
}): Schema {
  return {
    ...webPage(opts.title, opts.description, opts.path, 'LearningResource'),
    learningResourceType: 'Lesson',
    educationalLevel: 'Beginner',
    timeRequired: `PT${opts.duration}M`,
    dateModified: opts.lastVerified,
    datePublished: opts.published,
    inLanguage: opts.locale,
    teaches: opts.objectives,
    isAccessibleForFree: true,
    license: 'https://creativecommons.org/licenses/by-sa/4.0/',
    author: { '@type': 'Organization', name: opts.author },
    provider: { '@id': `${SITE.url}#organization` },
  };
}

export function howTo(
  title: string,
  description: string,
  path: string,
  steps: { name: string; text: string }[],
  duration: number,
): Schema {
  return {
    ...webPage(title, description, path, 'HowTo'),
    totalTime: `PT${duration}M`,
    step: steps.map((step) => ({ '@type': 'HowToStep', name: step.name, text: step.text })),
    isAccessibleForFree: true,
  };
}
