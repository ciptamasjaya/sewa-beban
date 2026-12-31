/** @typedef {{id:number, slug:string, path:string, draft:boolean, title:string, footerFeatured?:boolean, footerOrder?:number}} ServiceRecord */

/** @param {ServiceRecord[]} services @param {{currentServiceId?:number|null, relatedServiceIds?:number[], limit?:number}} options */
export function selectFooterServices(services, { currentServiceId = null, relatedServiceIds = [], limit = 6 } = {}) {
  if (!Number.isInteger(limit) || limit < 1) return [];
  const published = services.filter((service) => service.draft === false && Number.isSafeInteger(service.id) && service.id > 0 && service.title?.trim() && /^\/services\/[a-z0-9-]+\/$/.test(service.path));
  const byId = new Map(published.map((service) => [service.id, service]));
  const priority = (a, b) => (a.footerOrder ?? Number.MAX_SAFE_INTEGER) - (b.footerOrder ?? Number.MAX_SAFE_INTEGER) || a.title.localeCompare(b.title, 'id');
  const related = [currentServiceId, ...relatedServiceIds].map((id) => byId.get(id)).filter(Boolean);
  const featured = published.filter((service) => service.footerFeatured === true).sort(priority);
  const fallback = [...published].sort(priority);
  const selected = [];
  const seen = new Set();
  for (const service of [...related, ...featured, ...fallback]) {
    if (seen.has(service.id)) continue;
    selected.push(service);
    seen.add(service.id);
    if (selected.length === limit) break;
  }
  return selected;
}

/** @param {{site: {legalName:string,address:string,areaServed?:string,contact:{phone:string,email:string}}, services:ServiceRecord[], currentServiceId?:number|null, relatedServiceIds?:number[]}} options */
export function prepareFooterData({ site, services, currentServiceId = null, relatedServiceIds = [] }) {
  return {
    companyName: site.legalName,
    address: site.address,
    areaServed: site.areaServed,
    contact: site.contact,
    services: selectFooterServices(services, { currentServiceId, relatedServiceIds }).map(({ id, title, path }) => ({ id, title, href: path })),
  };
}
