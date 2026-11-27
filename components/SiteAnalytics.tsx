import Script from "next/script"
import ContactConversionTracker from "@/components/ContactConversionTracker"

export default function SiteAnalytics() {
  return (
    <>
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-KV1DS4S3MR"
        strategy="afterInteractive"
      />
      <Script id="gtag-base" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-KV1DS4S3MR');
        `}
      </Script>
      <ContactConversionTracker />
    </>
  )
}
