import { NextResponse } from 'next/server'
import { revalidateTag } from 'next/cache'

export async function POST(request) {
  try {
    const body = await request.json()
    const tags = Array.isArray(body?.tags) ? body.tags : []
    for (const tag of tags) {
      if (typeof tag === 'string' && tag.trim()) revalidateTag(tag)
    }
    return NextResponse.json({ revalidated: true, tags })
  } catch (e) {
    return NextResponse.json({ revalidated: false, error: e?.message || 'Invalid request' }, { status: 400 })
  }
}


