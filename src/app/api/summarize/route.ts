import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenAI } from '@google/genai'

const GEMINI_API_KEY = process.env.GEMINI_API_KEY

export async function POST(request: NextRequest) {
  if (!GEMINI_API_KEY) {
    return NextResponse.json(
      { error: 'GEMINI_API_KEY 환경 변수가 설정되지 않았습니다.' },
      { status: 500 },
    )
  }

  const body = await request.json()
  const { title, content } = body as { title: string; content: string }

  if (!content || content.trim().length === 0) {
    return NextResponse.json(
      { error: '요약할 메모 내용이 비어있습니다.' },
      { status: 400 },
    )
  }

  try {
    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY })

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: `다음 메모를 한국어로 핵심만 간결하게 3줄 이내로 요약해주세요. 요약만 출력하고 다른 설명은 하지 마세요.\n\n제목: ${title}\n내용: ${content}`,
    })

    const summary = response.text ?? ''

    return NextResponse.json({ summary })
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.'
    return NextResponse.json(
      { error: `요약 생성 중 오류가 발생했습니다: ${message}` },
      { status: 500 },
    )
  }
}
