/** Return the short service-relative segment for a variant URL. */
export function getVariantRouteSlug(serviceSlug, variantSlug) {
  const prefix = `${serviceSlug}-`;
  return variantSlug.startsWith(prefix) ? variantSlug.slice(prefix.length) : variantSlug;
}

export function getVariantDetailPath(serviceSlug, variantSlug) {
  return `/services/${serviceSlug}/${getVariantRouteSlug(serviceSlug, variantSlug)}/`;
}
