import { z } from 'astro/zod';

const filled = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const anchor = z.string().regex(/^[a-z][a-z0-9-]*$/);
const rootPath = z.string().regex(/^\/(?:[a-z0-9-]+\/)*$/);
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export function isSafeHref(value) {
  if (typeof value !== 'string' || /[\s\\]/.test(value)) return false;
  if (/^\/(?!\/)(?:[a-z0-9-]+\/)*(?:#[a-z][a-z0-9-]*)?$/.test(value)) return true;
  if (/^#[a-z][a-z0-9-]*$/.test(value)) return true;
  if (/^mailto:[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) return true;
  if (/^tel:\+[1-9][0-9]{7,14}$/.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

export const imageSchema = z.strictObject({
  src: z.string().regex(/^\/images\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.(?:webp|png|jpe?g|svg)$/),
  alt: z.string(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  placeholder: z.boolean(),
}).superRefine((image, ctx) => {
  if (image.placeholder !== image.src.startsWith('/images/placeholders/')) {
    ctx.addIssue({ code: 'custom', message: 'Flag placeholder harus cocok dengan path gambar.' });
  }
});

/** Decorative schematic used when no real photo exists. */
const artSchema = z.enum(['counterweight', 'water-bag', 'load-cell', 'los-bak', 'mobile-crane', 'uji-beban', 'rigger', 'laporan-sertifikasi', 'overhead-crane', 'tower-crane', 'forklift', 'gantry-crane', 'hoist-crane', 'jib-crane', 'crawler-crane', 'container-crane']);

const actionSchema = z.strictObject({
  label: filled,
  href: z.string().refine(isSafeHref, 'Tautan tidak aman.'),
});

const siteSummaryBlock = z.strictObject({
  type: z.literal('site-summary'),
  id: anchor,
});

const textBlock = z.strictObject({
  type: z.literal('text'),
  id: anchor,
  heading: filled,
  paragraphs: z.array(filled).min(1),
  image: imageSchema.optional(),
  action: actionSchema.optional(),
});

const heroSlidesBlock = z.strictObject({
  type: z.literal('hero-slides'),
  id: anchor,
  autoplay: z.boolean(),
  intervalMs: z.number().int().min(6000).max(20000).default(8000),
  image: imageSchema.optional(),
  mobileImage: imageSchema.optional(),
  slides: z.array(z.strictObject({
    title: filled.max(80),
    emphasis: filled.max(80).optional(),
    description: filled.max(220),
    art: artSchema.optional(),
  }).superRefine((slide, ctx) => {
    if (!slide.emphasis) return;
    const first = slide.title.indexOf(slide.emphasis);
    if (first < 0 || slide.title.indexOf(slide.emphasis, first + slide.emphasis.length) >= 0) {
      ctx.addIssue({ code: 'custom', path: ['emphasis'], message: 'Teks emphasis harus muncul tepat sekali dalam judul slide.' });
    }
  })).min(2).max(8),
});

const panoramaBlock = z.strictObject({
  type: z.literal('panorama'),
  id: anchor,
  image: imageSchema,
});

const bentoGridBlock = z.strictObject({
  type: z.literal('bento-grid'),
  id: anchor,
  heading: filled,
  source: z.literal('hero-slides'),
});

const servicesBentoBlock = z.strictObject({
  type: z.literal('services-bento'),
  id: anchor,
  heading: filled,
  description: filled.optional(),
  layout: z.enum(['zigzag', 'mosaic']).default('zigzag'),
  serviceIds: z.array(z.number().int().positive()).min(2).refine((ids) => new Set(ids).size === ids.length, 'ID layanan pada bento harus unik.'),
});

export const blockSchema = z.discriminatedUnion('type', [siteSummaryBlock, textBlock, heroSlidesBlock, panoramaBlock, bentoGridBlock, servicesBentoBlock]);

const blocksSchema = z.array(blockSchema).superRefine((blocks, ctx) => {
  const seen = new Set();
  for (const [index, block] of blocks.entries()) {
    if (seen.has(block.id)) ctx.addIssue({ code: 'custom', path: [index, 'id'], message: 'ID block duplikat.' });
    seen.add(block.id);
    if (block.type === 'bento-grid' && !blocks.slice(0, index).some((item) => item.type === 'hero-slides')) {
      ctx.addIssue({ code: 'custom', path: [index], message: 'Bento grid memerlukan hero slides sebelumnya.' });
    }
  }
});

const seoSchema = z.strictObject({ title: filled, description: filled });

export const navigationSchema = z.strictObject({
  brandLabel: filled,
  quoteLabel: filled,
  ariaLabel: filled,
  items: z.array(z.strictObject({
    label: filled,
    mobileLabel: filled,
    href: rootPath,
    icon: z.enum(['package', 'wrench', 'factory', 'book', 'info', 'phone']),
  })).length(5),
  vendorLabel: filled,
  rentalLabel: filled,
  saleLabel: filled,
  quoteMessageTemplate: filled,
  serviceQuoteMessageTemplate: filled,
  serviceDetailLabel: filled,
  serviceOffersHeading: filled,
}).superRefine((navigation, ctx) => {
  const hrefs = navigation.items.map((item) => item.href);
  if (hrefs.includes('/') || new Set(hrefs).size !== hrefs.length) {
    ctx.addIssue({ code: 'custom', path: ['items'], message: 'Path navigasi harus unik dan tidak memuat beranda.' });
  }
});

export const siteSchema = z.strictObject({
  schemaVersion: z.literal(1),
  legalName: filled,
  timeZone: filled.refine((zone) => { try { new Intl.DateTimeFormat('id', { timeZone: zone }); return true; } catch { return false; } }, 'Zona waktu tidak dikenal.'),
  language: z.literal('id'),
  address: filled,
  contact: z.strictObject({
    phone: z.string().regex(/^\+[0-9][0-9\s-]{7,}$/),
    email: z.email(),
  }),
  areaServed: filled,
  ui: z.strictObject({
    skipToContent: filled,
    homeLabel: filled,
    addressLabel: filled,
    phoneLabel: filled,
    emailLabel: filled,
    areaServedLabel: filled,
    placeholderMessage: filled,
    publishedLabel: filled,
    breadcrumbLabel: filled,
    articlesHeading: filled,
    articlesIntro: filled,
    applicationsHeading: filled,
    applicationsIntro: filled,
    industriesHeading: filled,
    industriesIntro: filled,
    footer: z.strictObject({
      navigationLabel: filled,
      servicesLabel: filled,
      contactLabel: filled,
      backToTopLabel: filled,
    }),
    carousel: z.strictObject({
      roleDescription: filled,
      slideRoleDescription: filled,
      previousLabel: filled,
      nextLabel: filled,
      pauseLabel: filled,
      playLabel: filled,
      slideLabel: filled,
      ofLabel: filled,
    }),
  }),
});

/** Publication time in UTC, to the second. Written by `npm run stamp`. */
export const utcSecond = z.iso.datetime({ precision: 0, message: 'Waktu harus UTC sampai detik, misalnya 2026-12-31T05:08:36Z.' });

/** Heading, intro and bento cards; shared by articles, equipment, industries and pages. */
const sectionSchema = z.strictObject({
  id: anchor,
  heading: filled,
  paragraph: filled,
  layout: z.enum(['zigzag', 'mosaic']).default('zigzag'),
  cards: z.array(z.strictObject({ heading: filled, text: filled, art: artSchema.optional(), action: actionSchema.optional() })).min(2),
});
const sectionsSchema = z.array(sectionSchema);
/** On pages a section may be a heading and paragraph only. */
const pageSectionsSchema = z.array(sectionSchema.extend({ cards: sectionSchema.shape.cards.optional() }));
/** @param {{ id: string }[]} sections */
const hasUniqueIds = (sections) => new Set(sections.map((section) => section.id)).size === sections.length;

export const pageSchema = z.strictObject({
  schemaVersion: z.literal(1),
  publishedAt: utcSecond,
  updatedAt: utcSecond,
  id: z.number().int().positive(),
  slug,
  path: rootPath,
  draft: z.boolean(),
  placeholder: z.boolean().default(false),
  seo: seoSchema.optional(),
  hero: z.strictObject({ title: filled, description: filled.optional(), image: imageSchema, imageBackdrop: z.boolean().default(false), art: artSchema.optional() }).optional(),
  relatedServiceIds: z.array(z.number().int().positive()).default([]),
  blocks: blocksSchema,
  sections: pageSectionsSchema.min(1).refine(hasUniqueIds, 'ID bagian halaman harus unik.').optional(),
}).superRefine((page, ctx) => {
  if (page.placeholder && (page.path === '/' || page.blocks.length > 0 || page.sections)) ctx.addIssue({ code: 'custom', path: ['placeholder'], message: 'Placeholder hanya untuk halaman kosong selain beranda.' });
  if (!page.placeholder && page.blocks.length === 0 && !page.hero) ctx.addIssue({ code: 'custom', path: ['blocks'], message: 'Halaman terbit memerlukan hero atau block konten.' });
  if (page.path !== '/' && !page.seo) ctx.addIssue({ code: 'custom', path: ['seo'], message: 'SEO wajib untuk halaman selain beranda.' });
  if (page.path !== '/' && page.blocks.some((block) => block.type === 'site-summary')) {
    ctx.addIssue({ code: 'custom', path: ['blocks'], message: 'Site summary hanya untuk beranda.' });
  }
  const hero = page.blocks.find((block) => block.type === 'hero-slides');
  if (page.path === '/' && hero) {
    if (page.blocks[0] !== hero) ctx.addIssue({ code: 'custom', path: ['blocks'], message: 'Hero beranda harus menjadi block pertama.' });
    if (hero.slides.length !== 5) ctx.addIssue({ code: 'custom', path: ['blocks'], message: 'Hero beranda memerlukan tepat lima slide.' });
    if (page.blocks.some((block) => block.type === 'site-summary')) ctx.addIssue({ code: 'custom', path: ['blocks'], message: 'Hero dan site summary tidak boleh menghasilkan dua H1.' });
  }
});

export const serviceSchema = z.strictObject({
  schemaVersion: z.literal(1),
  publishedAt: utcSecond,
  updatedAt: utcSecond,
  id: z.number().int().positive(),
  slug,
  title: filled,
  summary: filled,
  image: imageSchema.optional(),
  seo: seoSchema,
  faq: z.strictObject({
    heading: filled,
    items: z.array(z.strictObject({ question: filled, answer: filled })).min(1),
  }).optional(),
  process: z.strictObject({
    heading: filled,
    steps: z.array(z.strictObject({ name: filled, text: filled })).min(2),
  }).optional(),
  glossary: z.strictObject({
    heading: filled,
    term: z.strictObject({ name: filled, description: filled }),
  }).optional(),
  blocks: blocksSchema,
}).superRefine((service, ctx) => {
  if (service.blocks.length === 0) ctx.addIssue({ code: 'custom', path: ['blocks'], message: 'Layanan memerlukan block konten.' });
  if (service.blocks.some((block) => block.type === 'site-summary')) {
    ctx.addIssue({ code: 'custom', path: ['blocks'], message: 'Site summary hanya untuk beranda.' });
  }
});

export const themeSchema = z.strictObject({
  colors: z.strictObject({
    primary: hex,
    secondary: hex,
    tertiary: hex,
    accent: hex,
    background: hex,
  }),
});

/** Every section renders as one h2, one paragraph and one bento grid of h3 cards. */
const articleShape = {
  schemaVersion: z.literal(1),
  id: z.number().int().positive(),
  slug,
  draft: z.boolean(),
  publishedAt: utcSecond,
  updatedAt: utcSecond,
  title: filled.max(80),
  lead: filled,
  seo: seoSchema,
  image: imageSchema,
  sections: sectionsSchema.min(8, 'Artikel memerlukan sedikitnya delapan bagian.').refine(hasUniqueIds, 'ID bagian artikel harus unik.'),
};
export const articleSchema = z.strictObject(articleShape);

/** Equipment and industry pages share the article structure and add two key facts for the hero. */
export const applicationSchema = z.strictObject({ ...articleShape, facts: z.array(z.strictObject({ label: filled, value: filled })).length(2) });
