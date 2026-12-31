import servicesData from '../data/services.json';
import variantsData from '../data/variants.json';
import vendorsData from '../data/vendors.json';
import pricingData from '../data/pricing.json';
import indexes from '../data/indexes.json';

/**
 * Repository boundary for structured records. A database adapter can implement
 * the same methods while YAML remains the source for authored service copy.
 */
export const dataRepository = Object.freeze({
  indexes,
  getServices(contentEntries = []) {
    const contentBySlug = new Map(contentEntries.map(({ data }) => [data.slug, data]));
    return servicesData.services.map((record) => ({ ...record, ...contentBySlug.get(record.slug) })).filter((record) => record.title);
  },
  getServiceBySlug(slug, contentEntries = []) {
    return this.getServices(contentEntries).find((record) => record.slug === slug);
  },
  getVariants(contentEntries = []) {
    const contentBySku = new Map((contentEntries[0]?.data.variants ?? []).map((record) => [record.sku, record]));
    return variantsData.variants.map((record) => ({ ...record, ...contentBySku.get(record.sku) })).filter((record) => record.name);
  },
  getVariantsForService(slug, contentEntries = []) {
    return (indexes.variantsByService[slug] ?? []).map((sku) => this.getVariants(contentEntries).find((variant) => variant.sku === sku)).filter(Boolean);
  },
  getVendors() { return vendorsData.vendors; },
  getVendorById(id) { return vendorsData.vendors.find((vendor) => vendor.id === id); },
  getPricing() { return pricingData.pricing; },
  getPricingById(id) { return pricingData.pricing.find((entry) => entry.id === id); },
});
