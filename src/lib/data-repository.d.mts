import type { CollectionEntry } from 'astro:content';

type ServiceContent = CollectionEntry<'services'>['data'];
type ServiceRecord = ServiceContent & {
  path: string;
  draft: boolean;
  vendorId: string;
  relatedServiceIds: number[];
  relatedServicesHeading?: string;
  equipmentCategories: string[];
  equipmentHeading?: string;
  equipmentDescription?: string;
  pricingRef?: string;
  pricingCategory?: 'los-bak' | 'mobile-crane';
  pricingHeading?: string;
  footerFeatured: boolean;
  footerOrder?: number;
};
type VariantContent = CollectionEntry<'serviceVariants'>['data']['variants'][number];
type VariantRecord = VariantContent & {
  serviceSlug: string;
  vendorId: string;
  offerMode: 'rental' | 'sale';
  capacityKg: number;
  capacityMeaning: 'weight' | 'rated_capacity' | 'nominal_fleet_class';
  pricingRef: string | null;
};
type Vendor = { id: string; name: string };
type Pricing = any;
export const dataRepository: {
  indexes: Record<string, unknown>;
  getServices(contentEntries?: CollectionEntry<'services'>[]): ServiceRecord[];
  getServiceBySlug(slug: string, contentEntries?: CollectionEntry<'services'>[]): ServiceRecord | undefined;
  getVariants(contentEntries?: CollectionEntry<'serviceVariants'>[]): VariantRecord[];
  getVariantsForService(slug: string, contentEntries?: CollectionEntry<'serviceVariants'>[]): VariantRecord[];
  getVendors(): Vendor[];
  getVendorById(id: string): Vendor | undefined;
  getPricing(): Pricing[];
  getPricingById(id: string): Pricing | undefined;
};
