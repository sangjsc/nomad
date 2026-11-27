import type { Metadata } from "next"
import { ENGLISH_AREA_SLUGS, languageAlternates } from "@/lib/languages"

export const ENGLISH_SITE_NAME = "Nomad Mobile Massage"

type EnglishAreaSlug = (typeof ENGLISH_AREA_SLUGS)[number]

type Neighborhood = {
  name: string
  details: string
}

export type EnglishArea = {
  slug: EnglishAreaSlug
  city: string
  intro: string
  description: string
  image: string
  neighborhoods: Neighborhood[]
  bookingQuestion: string
  bookingAnswer: string
}

const areas: Record<EnglishAreaSlug, EnglishArea> = {
  icheon: {
    slug: "icheon",
    city: "Icheon",
    intro: "Book a Thai, aromatherapy or Swedish massage at your home or accommodation in Icheon, Gyeonggi Province. We take bookings near Icheon Station and Bubal Station, as well as in Janghowon and the surrounding townships.",
    description: "Book a mobile massage in Icheon, Gyeonggi Province. Thai massage starts at KRW 70,000 for 60 minutes. Home and hotel visits, with payment after the session.",
    image: "/images/location-7.jpg",
    neighborhoods: [
      { name: "Central Icheon", details: "Home and officetel visits in Jungni-dong, Changjeon-dong, Jeungpo-dong and Gwango-dong." },
      { name: "Bubal and Majang", details: "We take bookings in Bubal-eup and Majang-myeon, including near Bubal Station. Please send the building name and street address." },
      { name: "Janghowon and the surrounding townships", details: "We also take bookings in Janghowon-eup and Daewol, Moga, Seolseong and Yul. Visits depend on the address and schedule." },
    ],
    bookingQuestion: "Can I book near Icheon Station or Bubal Station?",
    bookingAnswer: "Yes. Send your building name, street address and any visitor registration instructions so we can confirm the visit.",
  },
  yeoju: {
    slug: "yeoju",
    city: "Yeoju",
    intro: "Book a Thai, aromatherapy or Swedish massage at your home or accommodation in Yeoju, Gyeonggi Province. We take bookings in central Yeoju, Ganam, Jeomdong and surrounding townships.",
    description: "Book a mobile massage in Yeoju, Gyeonggi Province, including Ganam and Jeomdong. Thai massage starts at KRW 70,000 for 60 minutes, payable after the session.",
    image: "/images/location-2.jpg",
    neighborhoods: [
      { name: "Central Yeoju", details: "Home and officetel visits in Yeoheung-dong, Jungang-dong and Ohak-dong." },
      { name: "Ganam and Jeomdong", details: "Visits to Ganam-eup and Jeomdong-myeon have the same prices. If your building has several entrances, tell us which one to use." },
      { name: "Sejongdaewang and other townships", details: "We take bookings in Sejongdaewang, Heungcheon, Geumsa, Sanbuk, Daesin, Bungnae and Gangcheon. Share an entrance landmark if the address is hard to find." },
    ],
    bookingQuestion: "Can I request a same-day visit on the weekend?",
    bookingAnswer: "Yes. Send your address and preferred time during booking hours. We confirm the visit time based on that day's availability.",
  },
  gwangju: {
    slug: "gwangju",
    city: "Gwangju-si, Gyeonggi Province",
    intro: "Book a Thai, aromatherapy or Swedish massage at your home or accommodation in Gwangju, Gyeonggi Province. We take bookings in Opo, Chowol and Gonjiam.",
    description: "Book a mobile massage in Gwangju, Gyeonggi Province, including Opo, Chowol and Gonjiam. Thai massage starts at KRW 70,000 for 60 minutes.",
    image: "/images/location-5.jpg",
    neighborhoods: [
      { name: "Central Gwangju", details: "Home and officetel visits in Gyeongan-dong, Ssangnyeong-dong, Songjeong-dong and Tanbeol-dong." },
      { name: "Opo, Sinhyeon and Neungpyeong", details: "Coverage includes Opo 1-dong, Opo 2-dong, Sinhyeon-dong and Neungpyeong-dong. Use the street address when nearby buildings have similar names." },
      { name: "Chowol and Gonjiam", details: "We also take bookings in Chowol-eup, Gonjiam-eup and the townships of Docheok, Toechon, Namjong and Namhansanseong." },
    ],
    bookingQuestion: "Which Gwangju do you serve?",
    bookingAnswer: "This service covers Gwangju-si in Gyeonggi Province. Check that your street address includes 경기도 광주시, the Korean name for the city.",
  },
}

export const englishAreas = ENGLISH_AREA_SLUGS.map((slug) => areas[slug])

export function getEnglishArea(slug: string) {
  return englishAreas.find((area) => area.slug === slug)
}

export function englishMetadata(area?: EnglishArea): Metadata {
  const path = area ? `/en/${area.slug}` : "/en"
  const title = `Mobile Massage in ${area?.city ?? "Gyeonggi Province"} | ${ENGLISH_SITE_NAME}`
  const description = area?.description ??
    "Book a mobile Thai, aromatherapy or Swedish massage in Icheon, Yeoju or Gwangju, Gyeonggi Province. View prices and book by phone or KakaoTalk."
  const alternates = languageAlternates(path)

  return {
    title: { absolute: title },
    description,
    alternates,
    openGraph: {
      type: "website",
      title,
      description,
      url: path,
      siteName: ENGLISH_SITE_NAME,
      images: [{ url: area?.image ?? "/images/spa-background.jpg" }],
    },
  }
}
