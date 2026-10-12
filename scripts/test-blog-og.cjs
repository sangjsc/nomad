// After next build: node scripts/test-blog-og.cjs [http://127.0.0.1:PORT]
// The optional production server checks fetch images only, without analytics/contact events.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const matter = require('gray-matter')

const project = path.resolve(__dirname, '..')
const rendered = path.join(project, '.next/server/app')
const sourceDirectory = path.join(project, 'content/blog')
const redirected = new Set(['gyeonggi-massage-guidebook-2024', 'icheon-bubal-majang-booking-notes'])
const read = (file) => fs.readFileSync(file, 'utf8')
const decode = (value) => value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
const posts = fs.readdirSync(sourceDirectory)
  .filter((file) => /\.(md|mdx)$/.test(file))
  .map((file) => ({ ...matter(read(path.join(sourceDirectory, file))).data, slug: file.replace(/\.(md|mdx)$/, '') }))
  .filter((post) => !post.draft && !redirected.has(post.slug))

function metadata(html, name) {
  const tags = html.match(/<meta\b[^>]*>/g) || []
  const tag = tags.find((candidate) => candidate.includes(`property="${name}"`) || candidate.includes(`name="${name}"`))
  return tag ? decode(tag.match(/content="([^"]*)"/)?.[1] || '') : undefined
}

const imageUrls = new Set()
for (const post of posts) {
  const html = read(path.join(rendered, 'blog', `${post.slug}.html`))
  const canonical = `https://www.nomadthai.kr/blog/${post.slug}`
  const image = `https://www.nomadthai.kr/og/blog/${encodeURIComponent(post.slug)}`
  assert.equal(metadata(html, 'og:image'), image, `${post.slug}: post-specific OG image`)
  assert.equal(metadata(html, 'twitter:image'), image, `${post.slug}: matching Twitter image`)
  assert.equal(metadata(html, 'og:image:type'), 'image/png', `${post.slug}: PNG metadata`)
  assert.equal(metadata(html, 'og:image:width'), '1200', `${post.slug}: image width`)
  assert.equal(metadata(html, 'og:image:height'), '630', `${post.slug}: image height`)
  assert.equal(metadata(html, 'og:title'), post.title, `${post.slug}: title unchanged`)
  assert.equal(metadata(html, 'og:image:alt'), post.title, `${post.slug}: image alt`)
  assert.equal(metadata(html, 'og:url'), canonical, `${post.slug}: article URL unchanged`)
  assert.ok(html.includes(`rel="canonical" href="${canonical}"`), `${post.slug}: canonical unchanged`)
  const nodes = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap((match) => { const value = JSON.parse(match[1]); return value['@graph'] || [value] })
  const article = nodes.find((node) => node['@type'] === 'BlogPosting')
  assert.ok(article, `${post.slug}: BlogPosting exists`)
  assert.equal(article.image, image, `${post.slug}: schema image matches social metadata`)
  assert.equal(article.url, canonical, `${post.slug}: schema article URL unchanged`)
  assert.equal(article.datePublished, new Date(post.date).toISOString(), `${post.slug}: publication date unchanged`)
  assert.equal(article.dateModified, new Date(post.updated || post.date).toISOString(), `${post.slug}: modification date unchanged`)
  assert.ok(html.includes(`src="/blog/covers/${post.slug}"`), `${post.slug}: displayed SVG cover preserved`)
  assert.ok(!imageUrls.has(image), `${post.slug}: image URL is unique`)
  imageUrls.add(image)
}
assert.ok(posts.length > 0, 'Published articles were checked')

// Verify that serverless output tracing includes the local font and article sources.
const traceFile = path.join(rendered, 'og/blog/[slug]/route.js.nft.json')
const tracedFiles = JSON.parse(read(traceFile)).files.map((file) => path.resolve(path.dirname(traceFile), file))
assert.ok(tracedFiles.includes(path.join(project, 'assets/fonts/NanumGothic-Bold.ttf')), 'Korean TTF is traced into the production function')
for (const post of posts) {
  assert.ok(tracedFiles.some((file) => file === path.join(sourceDirectory, `${post.slug}.md`) || file === path.join(sourceDirectory, `${post.slug}.mdx`)), `${post.slug}: source is traced`)
}
const font = fs.readFileSync(path.join(project, 'assets/fonts/NanumGothic-Bold.ttf'))
assert.equal(font.readUInt32BE(0), 0x00010000, 'Font is a real static TrueType file')
const tableCount = font.readUInt16BE(4)
const tables = Array.from({ length: tableCount }, (_, index) => font.toString('ascii', 12 + index * 16, 16 + index * 16))
assert.ok(!tables.includes('fvar'), 'Font is not variable')
assert.match(read(path.join(project, 'assets/fonts/OFL.txt')), /SIL OPEN FONT LICENSE Version 1\.1/, 'Bundled font license retained')

async function checkHttp(baseUrl) {
  const origin = new URL(baseUrl)
  assert.ok(['http:', 'https:'].includes(origin.protocol), 'HTTP(S) base URL required')
  const longest = [...posts].sort((a, b) => b.title.length - a.title.length)[0]
  const samples = [...new Map([
    posts.find((post) => post.category === 'regional'),
    posts.find((post) => post.category === 'official'),
    posts.find((post) => post.category === 'info'),
    longest,
  ].filter(Boolean).map((post) => [post.slug, post])).values()]
  const hashes = new Set()
  for (const post of samples) {
    const response = await fetch(new URL(`/og/blog/${encodeURIComponent(post.slug)}`, origin))
    assert.equal(response.status, 200, `${post.slug}: PNG HTTP 200`)
    assert.match(response.headers.get('content-type') || '', /^image\/png(?:;|$)/i, `${post.slug}: PNG content type`)
    const png = Buffer.from(await response.arrayBuffer())
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `${post.slug}: PNG signature`)
    assert.equal(png.toString('ascii', 12, 16), 'IHDR', `${post.slug}: PNG header`)
    assert.equal(png.readUInt32BE(16), 1200, `${post.slug}: PNG width`)
    assert.equal(png.readUInt32BE(20), 630, `${post.slug}: PNG height`)
    const hash = crypto.createHash('sha256').update(png).digest('hex')
    assert.ok(!hashes.has(hash), `${post.slug}: image pixels differ from the other sampled posts`)
    hashes.add(hash)
  }
  for (const slug of ['does-not-exist-blog-og', ...redirected, ...fs.readdirSync(sourceDirectory)
    .filter((file) => /\.(md|mdx)$/.test(file) && matter(read(path.join(sourceDirectory, file))).data.draft)
    .map((file) => file.replace(/\.(md|mdx)$/, ''))]) {
    const response = await fetch(new URL(`/og/blog/${slug}`, origin), { redirect: 'manual' })
    assert.equal(response.status, 404, `${slug}: missing/draft/redirected image stays unavailable`)
  }
  return samples.map((post) => post.slug)
}

async function main() {
  const httpSamples = process.argv[2] ? await checkHttp(process.argv[2]) : []
  console.log(JSON.stringify({ publishedArticles: posts.length, distinctImageUrls: imageUrls.size, fontTraced: true, articleSourcesTraced: true, httpSamples, status: 'PASS' }, null, 2))
}
main().catch((error) => { console.error(error); process.exitCode = 1 })
