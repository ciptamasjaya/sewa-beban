import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
const href = z.string().regex(/^\/(?:[a-z0-9-]+\/)*$/);
const link = z.object({ label: z.string().min(1), href });
const navigation = defineCollection({
 loader: glob({pattern:'navigation.yml',base:'./src/content'}),
 schema: z.object({brand:link,cta:link,aria:z.object({primary:z.string(),mobile:z.string()}),items:z.array(link.extend({id:z.string(),mobileLabel:z.string().min(1),icon:z.enum(['package','wrench','factory','book-open','info','phone'])})).length(6)}).superRefine((data,ctx)=>{
  if(data.brand.href !== '/' || data.items.some(i=>i.href === '/') || new Set(data.items.map(i=>i.id)).size !== 6 || new Set(data.items.map(i=>i.href)).size !== 6) ctx.addIssue({code:'custom',message:'Invalid navigation structure'});
 })
});
const site = defineCollection({loader:glob({pattern:'site.yml',base:'./src/content'}),schema:z.object({schemaVersion:z.literal(1),legalName:z.string(),address:z.string(),contact:z.object({phone:z.string(),email:z.string().email()}),areaServed:z.string()})});
const pages = defineCollection({loader:glob({pattern:'**/*.yml',base:'./src/content/pages'}),schema:z.object({slug:href,title:z.string().min(1),heading:z.string().min(1),body:z.string(),showContact:z.boolean().optional()})});
export const collections={navigation,site,pages};
