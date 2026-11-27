// Run after next build. Checks only generated local files; no requests or analytics.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..', '.next', 'server', 'app')
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8')
const renderedText = (html) => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, ' ')
const sitemap = read('sitemap.xml.body')
const urls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1])
assert.equal(urls.length, 104)
assert.equal(new Set(urls).size, 104)
assert.ok(!urls.some((url) => /image-example|korean-business-trip-massage|icheon-bubal-majang-booking-notes|gyeonggi-massage-guidebook-2024/.test(url)))

const regions = urls.map((url) => new URL(url).pathname)
  .filter((pathname) => /^\/[a-z]+$/.test(pathname) && !['/about', '/contact', '/blog', '/en'].includes(pathname))

for (const region of ['', 'icheon', 'yeoju', 'gwangju']) {
  const koPath = region ? `/${region}` : '/'
  const enPath = region ? `/en/${region}` : '/en'
  const koUrl = region ? `https://www.nomadthai.kr${koPath}` : 'https://www.nomadthai.kr'
  const enUrl = `https://www.nomadthai.kr${enPath}`
  const ko = read(`${region || 'index'}.html`)
  const en = read(`${enPath.slice(1)}.html`)
  assert.ok(urls.includes(enUrl), enPath)
  assert.ok(ko.includes('<html lang="ko"'), koPath)
  assert.ok(en.includes('<html lang="en"'), enPath)
  assert.ok(ko.includes(`rel="canonical" href="${koUrl}"`), koPath)
  assert.ok(en.includes(`rel="canonical" href="${enUrl}"`), enPath)
  for (const variant of [ko, en]) {
    assert.ok(variant.includes(`rel="alternate" hrefLang="ko" href="${koUrl}"`), koPath)
    assert.ok(variant.includes(`rel="alternate" hrefLang="en" href="${enUrl}"`), enPath)
  }
  assert.ok(ko.includes(`href="${enPath}"`), koPath)
  assert.ok(en.includes(`href="${koPath}"`), enPath)
  assert.equal((en.match(/<h1(?:\s|>)/g) || []).length, 1, enPath)
}
assert.equal(regions.length, 22)

const icheon = read('icheon.html')
assert.ok(icheon.includes('이천출장마사지 | 타이·홈타이 7만원부터 후불제'))
assert.ok(renderedText(icheon).includes('이천역·부발역 인근 오피스텔과 외부 방문객 출입이 허용된 숙소'))
const yeoju = read('yeoju.html')
assert.ok(yeoju.includes('여주 출장마사지·홈타이 | 타이 7만원부터, 후불제'))
assert.match(yeoju, /id="services"[\s\S]*?가남읍·점동면도 아래와 같은 요금으로 방문합니다\. 주말 당일 예약[\s\S]*?<table/)
const gwangju = read('gwangju.html')
assert.ok(gwangju.includes('경기도 광주시 출장마사지·홈타이 | 타이 7만원부터, 후불제'))
assert.ok(renderedText(gwangju).includes('경기도 광주시 오포1·2동, 초월읍, 곤지암읍'))

for (const slug of ['icheon-massage-guide', 'icheon-eup-myeon-booking-guide', 'icheon-night-booking-checklist']) {
  const html = read(`blog/${slug}.html`)
  assert.match(html, /<a\b[^>]*href="\/icheon"[^>]*>이천 출장마사지 예약 안내<\/a>/, slug)
}

for (const region of regions) {
  const html = read(region.slice(1) + '.html')
  assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, region)
  assert.ok(html.includes(`rel="canonical" href="https://www.nomadthai.kr${region}"`), region)
  const nav = html.match(/<nav[^>]+aria-label="[^"]*예약 안내 바로가기"[^>]*>([\s\S]*?)<\/nav>/)?.[0]
  assert.ok(nav, region)
  assert.ok(nav.includes('data-cta-location="local_guide_nav"'), region)
  assert.ok(/<a[^>]*href="#services"[^>]*data-analytics-event="price_table_click"/.test(nav), region)
  const priceTables = Array.from(html.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>/g), (match) =>
    Array.from(match[0].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g), (cell) => renderedText(cell[1]).trim()))
  assert.deepEqual(priceTables, [
    ['60분', '70,000원', '90분', '80,000원', '120분', '100,000원'],
    ['60분', '80,000원', '90분', '90,000원', '120분', '110,000원'],
    ['60분', '100,000원', '90분', '130,000원', '120분', '160,000원'],
  ], `${region}: price tables`)
  for (const [, target] of nav.matchAll(/href="#([^"]+)"/g)) {
    assert.equal((html.match(new RegExp(`id="${target}"`, 'g')) || []).length, 1, `${region}#${target}`)
  }
}

const blogCases = {
  'gwangju-massage-guide': 'gwangju',
  'yeoju-massage-guide': 'yeoju',
  'yongin-massage-guide': 'yongin',
  'icheon-night-booking-checklist': 'icheon',
  'ansan-massage-guide': 'ansan',
  'pangyo-after-work-massage-guide': 'seongnam',
}
for (const [slug, region] of Object.entries(blogCases)) {
  const html = read(`blog/${slug}.html`)
  const aside = html.match(/<aside[^>]+aria-label="[^"]*공식 예약 정보"[^>]*>[\s\S]*?<\/aside>/)?.[0]
  assert.ok(aside, slug)
  assert.ok(aside.includes(`href="/${region}#services"`), slug)
  assert.ok(aside.includes(`href="/${region}#local-guide"`), slug)
  assert.ok(aside.includes('출장·주차·야간 추가비 없음'), slug)
  assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, slug)
}

const timeGuide = read('blog/suwon-booking-time-guide.html')
assert.ok(timeGuide.includes('19:00~04:00'))
assert.ok(!timeGuide.includes('**오후 7시'))
assert.ok(!/09:00-12:00|12:00-18:00|18:00-23:00/.test(timeGuide))
const timeGuideSource = fs.readFileSync(path.resolve(__dirname, '../content/blog/suwon-booking-time-guide.md'), 'utf8')
const timeGuideUpdated = timeGuideSource.match(/^updated:\s*["']?(\d{4}-\d{2}-\d{2})/m)?.[1]
assert.ok(timeGuideUpdated && timeGuide.includes(timeGuideUpdated), 'Published modification date matches the actual article source')
const faq = read('blog/suwon-weekend-night-booking-faq.html')
assert.ok(faq.includes('href="/blog/icheon-eup-myeon-booking-guide"'))
assert.ok(!faq.includes('icheon-bubal-majang-booking-notes'))
assert.ok(!/빠른 회복|깊은 근육 이완|문의가 가장 몰리는/.test(faq))
const articleUrls = urls.filter((url) => /^\/blog\/[^/]+$/.test(new URL(url).pathname) && !/\/(official|regional|info)$/.test(url))
for (const url of articleUrls) {
  const html = read(new URL(url).pathname.slice(1) + '.html')
  assert.ok(!renderedText(html).includes('**'), `${url}: visible Markdown delimiter`)
  assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, url)
  assert.ok(html.includes(`rel="canonical" href="${url}"`), url)
}
console.log('PASS rendered SEO: sitemap 104 unique URLs; 4 Korean/English pairs; 22 regional navigations, anchors, H1/canonicals and price tracking; 6 regional article shortcuts; 2 corrected Suwon articles.')
console.log(`PASS copy regression: all 22 regional price tables unchanged; ${articleUrls.length} published articles have one H1, self-canonical and no visible Markdown delimiters.`)
