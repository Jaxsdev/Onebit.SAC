/**
 * @param {string | undefined} value
 * @returns {string | undefined}
 */
export function siteOrigin(value = process.env.SITE_URL) {
  if (!value) return undefined;
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash || url.username || url.password) {
    throw new Error('SITE_URL debe ser un origen HTTPS, sin ruta ni credenciales.');
  }
  return url.origin;
}
