import type { Metadata } from "next"
import { SITE_URL } from "@/lib/site"

export const ENGLISH_AREA_SLUGS = ["icheon", "yeoju", "gwangju"] as const

export function englishAreaPath(slug: string) {
  return ENGLISH_AREA_SLUGS.some((area) => area === slug) ? `/en/${slug}` : undefined
}

export function languageAlternates(path: string): NonNullable<Metadata["alternates"]> {
  const isEnglish = path === "/en" || path.startsWith("/en/")
  const koreanPath = isEnglish ? path.slice(3) || "/" : path
  const koreanUrl = koreanPath === "/" ? SITE_URL : `${SITE_URL}${koreanPath}`
  const englishUrl = koreanPath === "/" ? `${SITE_URL}/en` : `${SITE_URL}/en${koreanPath}`

  return {
    canonical: isEnglish ? englishUrl : koreanUrl,
    languages: { ko: koreanUrl, en: englishUrl },
  }
}
