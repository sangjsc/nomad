import { notFound } from "next/navigation"
import { ENGLISH_AREA_SLUGS } from "@/lib/languages"
import BookingPage from "../BookingPage"
import { englishMetadata, getEnglishArea } from "../content"

type Props = { params: Promise<{ area: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return ENGLISH_AREA_SLUGS.map((area) => ({ area }))
}

export async function generateMetadata({ params }: Props) {
  const { area: slug } = await params
  const area = getEnglishArea(slug)
  if (!area) notFound()
  return englishMetadata(area)
}

export default async function EnglishAreaPage({ params }: Props) {
  const { area: slug } = await params
  const area = getEnglishArea(slug)
  if (!area) notFound()
  return <BookingPage area={area} />
}
