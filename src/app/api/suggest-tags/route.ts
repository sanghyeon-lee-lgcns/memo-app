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
      { error: '태그를 추천할 메모 내용이 비어있습니다.' },
      { status: 400 },
    )
  }

  try {
    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY })

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: `다음 메모 내용을 분석하여 관련 태그를 5개 추천해주세요.
규칙:
- 한국어 태그를 우선으로 하되, 고유명사나 기술 용어는 원어 그대로 사용
- 각 태그는 1~3단어, 공백 없이 작성
- JSON 배열 형식으로만 출력 (예: ["태그1", "태그2"])
- 배열 외 다른 텍스트는 절대 출력하지 마세요

제목: ${title}
내용: ${content}`,
    })

    const raw = response.text?.trim() ?? '[]'
    const jsonMatch = raw.match(/\[[\s\S]*\]/)
    const tags: string[] = jsonMatch ? JSON.parse(jsonMatch[0]) : []

    return NextResponse.json({ tags })
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.'
    return NextResponse.json(
      { error: `태그 추천 중 오류가 발생했습니다: ${message}` },
      { status: 500 },
    )
  }
}
