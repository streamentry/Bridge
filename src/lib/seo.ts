import { SITE } from './site';

export function pageTitle(title: string) {
  return title === SITE.title ? title : `${title} | ${SITE.name}`;
}

/** Prevent authored JSON-LD values from terminating the script element. */
export function serializeSchema(value: unknown) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}
