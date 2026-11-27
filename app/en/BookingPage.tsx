import Image from "next/image"
import Link from "next/link"
import { KAKAO_CHAT_URL, PHONE_DISPLAY, SERVICE_COURSES, SITE_URL } from "@/lib/site"
import { ENGLISH_SITE_NAME, englishAreas, type EnglishArea } from "./content"

const courseLabels = {
  타이: "Thai massage",
  아로마: "Aromatherapy massage",
  스웨디시: "Swedish massage",
} satisfies Record<(typeof SERVICE_COURSES)[number]["name"], string>

const koreanCurrency = new Intl.NumberFormat("en", {
  style: "currency",
  currency: "KRW",
  currencyDisplay: "code",
})

const bookingHours = "7:00 PM to 4:00 AM the next day (KST)"
const internationalPhone = PHONE_DISPLAY.replace(/^0/, "+82 ")
const internationalTel = `tel:${internationalPhone.replace(/[\s-]/g, "")}`
const startingPrice = SERVICE_COURSES[0].prices[0]

function BookingLinks() {
  return (
    <div className="flex flex-wrap gap-3">
      <a href={internationalTel} className="rounded-full bg-rose-700 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-800">
        Call {internationalPhone}
      </a>
      <a href={KAKAO_CHAT_URL} className="rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-100">
        Message on KakaoTalk
      </a>
    </div>
  )
}

export default function BookingPage({ area }: { area?: EnglishArea }) {
  const title = area ? `Mobile Massage in ${area.city}` : "Mobile Massage in Gyeonggi Province"
  const image = area?.image ?? "/images/spa-background.jpg"
  const intro = area?.intro ??
    "We visit homes, officetels and accommodation across Gyeonggi Province. Find booking details for Icheon, Yeoju and Gwangju."
  const url = `${SITE_URL}/en${area ? "/" + area.slug : ""}`
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: title,
    description: intro,
    serviceType: "Mobile massage",
    url,
    provider: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: ENGLISH_SITE_NAME,
      url: SITE_URL,
    },
    areaServed: (area ? [area] : englishAreas).map(({ city }) => ({
      "@type": "City",
      name: city,
      containedInPlace: { "@type": "AdministrativeArea", name: "Gyeonggi Province, South Korea" },
    })),
  }

  return (
    <main className="bg-white text-slate-950">
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(serviceSchema).replace(/</g, "\\u003c"),
      }} />
      <section className="bg-slate-950 text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-14 lg:py-16">
          <div>
            <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">{title}</h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-200">{intro}</p>
            <p className="mt-5 max-w-xl leading-7 text-white">
              <strong>Thai massage from {koreanCurrency.format(startingPrice.price)} for {startingPrice.minutes} minutes.</strong>{" "}
              Pay after your session. No travel, parking or late-night fees.
            </p>
            <p className="mb-5 mt-3 text-sm text-slate-200">Booking inquiries: {bookingHours}</p>
            <BookingLinks />
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-rose-100">
              <a className="underline underline-offset-4" href="#services" data-analytics-event="price_table_click">View prices</a>
              <Link className="underline underline-offset-4" href={area ? `/${area.slug}` : "/"} lang="ko" hrefLang="ko">한국어</Link>
            </div>
          </div>
          <div className="relative aspect-[5/3] overflow-hidden rounded-2xl bg-slate-800 lg:aspect-[6/5]">
            <Image src={image} alt="" fill preload sizes="(max-width: 1023px) 100vw, 44vw" className="object-cover" />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-12 px-5 py-12 sm:px-8 lg:space-y-16 lg:py-16">
        {area && (
          <section>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Where we visit</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {area.neighborhoods.map((neighborhood) => (
                <article key={neighborhood.name} className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                  <h3 className="font-bold">{neighborhood.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-700">{neighborhood.details}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {!area && <AreaLinks />}

        <section id="services" className="scroll-mt-20">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Massage prices</h2>
          <p className="mt-2 text-slate-700">Prices are in Korean won. Pay after the massage, with no deposit.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {SERVICE_COURSES.map((course) => (
              <article key={course.name} className="rounded-xl border border-slate-200 p-5">
                <h3 className="text-lg font-bold">{courseLabels[course.name]}</h3>
                <dl className="mt-3 divide-y divide-slate-200">
                  {course.prices.map(({ minutes, price }) => (
                    <div key={minutes} className="flex justify-between gap-2 py-2 text-sm">
                      <dt>{minutes} minutes</dt>
                      <dd className="font-semibold tabular-nums">{koreanCurrency.format(price)}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
        </section>

        <section id="booking" className="grid gap-7 rounded-2xl bg-rose-50 p-5 sm:p-8 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">How to book a visit</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 leading-7 text-slate-800">
              <li>Send your city, street address, building or hotel name, and any entry instructions.</li>
              <li>Tell us your preferred date, time, massage type and session length.</li>
              <li>Confirm the visit time and price during booking. Pay at the end of the session.</li>
            </ol>
            <p className="mt-3 text-sm leading-6 text-slate-700">Booking inquiries: {bookingHours}.</p>
            <div className="mt-4"><BookingLinks /></div>
          </div>
          <div className="self-start rounded-xl border border-rose-100 bg-white p-5">
            <h3 className="font-bold">Korean message for KakaoTalk</h3>
            <p className="mt-2 text-sm leading-6 text-slate-700">Fill in your address, preferred time and course, then send the message.</p>
            <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-900" lang="ko">
              안녕하세요. [지역·도로명 주소·건물명]으로 [날짜·희망 시간]에 [코스·이용 시간] 출장마사지 예약 가능한가요?
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Booking questions</h2>
          <dl className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
            {area && (
              <div className="py-4">
                <dt className="font-bold">{area.bookingQuestion}</dt>
                <dd className="mt-1 leading-7 text-slate-700">{area.bookingAnswer}</dd>
              </div>
            )}
            <div className="py-4">
              <dt className="font-bold">Can I book a massage at my hotel?</dt>
              <dd className="mt-1 leading-7 text-slate-700">Yes, if the hotel allows outside visitors in guest rooms. Check with the front desk before booking.</dd>
            </div>
            <div className="py-4">
              <dt className="font-bold">Do I pay a deposit?</dt>
              <dd className="mt-1 leading-7 text-slate-700">You pay the agreed price after your session. There is no deposit or extra charge for travel, parking or late-night visits.</dd>
            </div>
          </dl>
        </section>

        {area && <AreaLinks exclude={area.slug} />}
      </div>
    </main>
  )
}

function AreaLinks({ exclude }: { exclude?: EnglishArea["slug"] }) {
  return (
    <section>
      <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{exclude ? "Other areas with English booking guides" : "Choose your service area"}</h2>
      <ul className="mt-4 flex flex-wrap gap-3">
        {englishAreas.filter(({ slug }) => slug !== exclude).map(({ slug, city }) => (
          <li key={slug}>
            <Link href={`/en/${slug}`} className="block rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-rose-800 hover:bg-rose-50">
              Mobile massage in {city}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
