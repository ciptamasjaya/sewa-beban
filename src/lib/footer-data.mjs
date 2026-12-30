/** @typedef {import('astro:content').CollectionEntry<'services'>} ServiceEntry */

/**
 * Select published services from content data, without coupling selection to footer markup.
 * @param {ServiceEntry[]} entries
 * @param {{ currentServiceId?: number | null, relatedServiceIds?: number[], limit?: number }} options
 */
export function selectFooterServices(entries, { currentServiceId = null, relatedServiceIds = [], limit = 6 } = {}) {
  if (!Number.isInteger(limit) || limit < 1) return [];

  const published = entries.filter(({ data }) =>
    data.draft === false
    && Number.isSafeInteger(data.id)
    && data.id > 0
    && typeof data.title === 'string'
    && data.title.trim()
    && typeof data.path === 'string'
    && /^\/services\/[a-z0-9-]+\/$/.test(data.path)
  );
  const byId = new Map(published.map((entry) => [entry.data.id, entry]));
  const priority = (a, b) =>
    (a.data.footerOrder ?? Number.MAX_SAFE_INTEGER) - (b.data.footerOrder ?? Number.MAX_SAFE_INTEGER)
    || a.data.title.localeCompare(b.data.title, 'id');
  const related = [currentServiceId, ...relatedServiceIds].map((id) => byId.get(id)).filter(Boolean);
  const featured = published.filter(({ data }) => data.footerFeatured === true).sort(priority);
  const fallback = [...published].sort(priority);
  const seen = new Set();
  const selected = [];

  for (const entry of [...related, ...featured, ...fallback]) {
    if (seen.has(entry.data.id)) continue;
    selected.push(entry);
    seen.add(entry.data.id);
    if (selected.length === limit) break;
  }
  return selected;
}

/**
 * @param {{ site: import('astro:content').CollectionEntry<'site'>['data'], serviceEntries: ServiceEntry[], currentServiceId?: number | null, relatedServiceIds?: number[] }} options
 */
export function prepareFooterData({ site, serviceEntries, currentServiceId = null, relatedServiceIds = [] }) {
  return {
    companyName: site.legalName,
    address: site.address,
    areaServed: site.areaServed,
    contact: site.contact,
    services: selectFooterServices(serviceEntries, { currentServiceId, relatedServiceIds })
      .map(({ data }) => ({ id: data.id, title: data.title, href: data.path })),
  };
}
