import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { buildPrompt, isValidPillar } from '@/lib/prompts';
import type { GenerateRequest, BlogPost } from '@/lib/types';
import { randomUUID } from 'crypto';

const MODEL = 'gpt-4o-mini';
const MIN_CHARS = 1500;
const SYSTEM =
  '당신은 구리 수택동 1:1 PT 스튜디오 "이음PT"의 네이버 블로그 글을 쓰는 작가입니다. 제공된 이음PT 정보 밖의 사실은 지어내지 말고, 충분히 길고 상세한 글을 JSON 형식으로만 출력하세요. JSON 외 다른 텍스트는 절대 출력하지 마세요.';

type Parsed = { title: string; content: string; naverTags: string[] };

function parseJson(raw: string): Parsed {
  const jsonStr = raw.replace(/^```json?\s*/m, '').replace(/\s*```$/m, '').trim();
  return JSON.parse(jsonStr) as Parsed;
}

export async function POST(req: NextRequest) {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const body = (await req.json()) as GenerateRequest;
  const { pillar, topic, keywords = '', memo = '' } = body;

  if (!isValidPillar(pillar) || !topic) {
    return NextResponse.json({ error: '카테고리와 주제는 필수입니다.' }, { status: 400 });
  }

  const prompt = buildPrompt(pillar, topic, keywords, memo);

  const completion = await client.chat.completions.create({
    model: MODEL,
    max_tokens: 8192,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: prompt },
    ],
  });

  const finishReason = completion.choices[0].finish_reason;
  const raw = completion.choices[0].message.content?.trim() ?? '';

  if (!raw) {
    return NextResponse.json(
      { error: `AI 응답이 비어있습니다 (finish_reason: ${finishReason})` },
      { status: 500 }
    );
  }

  let parsed: Parsed;
  try {
    parsed = parseJson(raw);
  } catch {
    return NextResponse.json({ error: 'AI 응답 파싱 실패', raw: raw.slice(0, 300) }, { status: 500 });
  }

  if (!parsed.title || !parsed.content) {
    return NextResponse.json({ error: 'title 또는 content 필드 누락', parsed }, { status: 500 });
  }

  // 분량이 부족하면 한 번 보강 요청 (실패해도 원래 글은 유지)
  if (String(parsed.content).length < MIN_CHARS) {
    try {
      const retry = await client.chat.completions.create({
        model: MODEL,
        max_tokens: 8192,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM },
          { role: 'user', content: prompt },
          { role: 'assistant', content: raw },
          {
            role: 'user',
            content: `본문이 ${String(parsed.content).length}자로 너무 짧습니다. 같은 JSON 형식으로 다시 출력하되, 본문을 1,700자 이상으로 늘려주세요. 각 소제목 아래에 구체적인 예시·이유·실천 방법을 더해서 내용을 깊게 만들고, 문장을 늘리기 위한 반복이나 위에 없는 사실(수치·연구·링크)을 지어내지는 마세요.`,
          },
        ],
      });
      const longer = parseJson(retry.choices[0].message.content?.trim() ?? '');
      if (longer.title && longer.content && String(longer.content).length > String(parsed.content).length) {
        parsed = longer;
      }
    } catch {
      // 보강 실패 시 처음 글 그대로 반환
    }
  }

  // 줄 앞뒤 공백 제거, 빈 줄 3개 이상은 하나로
  const content = String(parsed.content)
    .split('\n')
    .map((l) => l.trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const post: BlogPost = {
    id: randomUUID(),
    pillar,
    topic,
    keywords,
    title: parsed.title,
    content,
    naverTags: Array.isArray(parsed.naverTags)
      ? parsed.naverTags.map((t) => String(t).replace(/^#/, '').trim()).filter(Boolean)
      : [],
    charCount: content.length,
    createdAt: new Date().toISOString(),
  };

  return NextResponse.json(post);
}
