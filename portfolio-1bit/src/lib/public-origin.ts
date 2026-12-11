import { siteOrigin } from './site-origin.mjs';

export function publicOrigin() {
  return siteOrigin(process.env.SITE_URL || import.meta.env.SITE);
}
