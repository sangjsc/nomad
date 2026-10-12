import { SITE_URL } from './site'

// Shared by server metadata and the client-rendered BlogPosting JSON-LD.
// Keep this module free of filesystem imports.
export function getBlogOgImageUrl(slug: string): string {
  return `${SITE_URL}/og/blog/${encodeURIComponent(slug)}`
}
