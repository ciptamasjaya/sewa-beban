export const ogImageSize = { width: 1200, height: 630 };

/** Key for a page path, e.g. "/services/rigger/" becomes "services/rigger". */
export function getOgKey(pathname) {
  return pathname.replace(/^\/+|\/+$/g, '') || 'home';
}

export function getOgImagePath(pathname) {
  return `/images/og/${getOgKey(pathname)}.png`;
}
