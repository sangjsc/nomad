import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { getAllPostSlugs, getPostData } from '@/lib/blog'

export const runtime = 'nodejs'

// A literal local path lets Next trace the font into the production function.
// The font is read once per module instance, without a request-time font fetch.
const fontData = readFile(join(process.cwd(), 'assets/fonts/NanumGothic-Bold.ttf'))

function wrapText(value: string, width: number, size: number, maxLines: number): string[] {
  const characters = Array.from(value.replace(/\s+/g, ' ').trim())
  const lines: string[] = []
  const characterWidth = (character: string) => {
    if (character === ' ') return size * 0.35
    if (/[ilI1|.,:;'!]/.test(character)) return size * 0.4
    if (/^[\x00-\x7f]$/.test(character)) return size * 0.8
    return size * 1.05
  }

  while (characters.length && lines.length < maxLines) {
    let usedWidth = 0
    let count = 0
    while (count < characters.length && usedWidth + characterWidth(characters[count]) <= width) {
      usedWidth += characterWidth(characters[count])
      count += 1
    }
    if (count === characters.length) {
      lines.push(characters.join(''))
      break
    }
    if (lines.length === maxLines - 1) {
      while (count > 0 && usedWidth + size > width) {
        count -= 1
        usedWidth -= characterWidth(characters[count])
      }
      lines.push(`${characters.slice(0, count).join('').trimEnd()}…`)
      break
    }
    const lastSpace = characters.slice(0, count).lastIndexOf(' ')
    const breakAt = lastSpace > 0 ? lastSpace : Math.max(1, count)
    lines.push(characters.splice(0, breakAt).join('').trimEnd())
    while (characters[0] === ' ') characters.shift()
  }
  return lines
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params
  // getPostData excludes drafts, but redirects must also stay out of this route.
  if (!getAllPostSlugs().includes(slug)) {
    return new Response('Not found', { status: 404 })
  }
  const post = getPostData(slug)
  if (!post) return new Response('Not found', { status: 404 })

  const category = post.category === 'regional'
    ? 'REGIONAL GUIDE'
    : post.category === 'official' ? 'OFFICIAL UPDATE' : 'BOOKING INFO'
  const titleLines = wrapText(post.title, 1056, 50, 3)
  const excerptLines = wrapText(post.excerpt, 1056, 26, 2)

  return new ImageResponse(
    (
      <div style={{
        width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
        background: 'linear-gradient(135deg, #0f172a, #312e81)', color: '#ffffff',
        fontFamily: 'Nanum Gothic', fontWeight: 700, padding: '58px 72px',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', background: '#fb7185', borderRadius: 24, padding: '12px 20px', fontSize: 20 }}>
            {category}
          </div>
          <div style={{ display: 'flex', fontSize: 24, color: '#c7d2fe' }}>노마드출장마사지</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 45, height: 198 }}>
          {titleLines.map((line, index) => (
            <div key={index} style={{ display: 'flex', fontSize: 50, lineHeight: 1.3 }}>{line}</div>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 18, height: 80, color: '#cbd5e1' }}>
          {excerptLines.map((line, index) => (
            <div key={index} style={{ display: 'flex', fontSize: 26, lineHeight: 1.5 }}>{line}</div>
          ))}
        </div>
        <div style={{ display: 'flex', marginTop: 'auto', paddingTop: 22, borderTop: '1px solid #64748b', fontSize: 23, color: '#c7d2fe' }}>
          nomadthai.kr / BLOG
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [{ name: 'Nanum Gothic', data: await fontData, weight: 700, style: 'normal' }],
      headers: { 'Cache-Control': 'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800' },
    },
  )
}
