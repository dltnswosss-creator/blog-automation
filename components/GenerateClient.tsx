'use client';

import { useState } from 'react';
import type { Pillar, BlogPost } from '@/lib/types';
import { PILLARS, PILLAR_LABELS, PILLAR_COLORS } from '@/lib/types';
import { savePost } from '@/lib/storage';
import PostPreview from './PostPreview';

const PILLAR_DESCRIPTIONS: Record<Pillar, string> = {
  studio: '이음PT가 어떤 곳인지 — 철학, 공간·시설, 위치',
  trainer: '대표 트레이너 이순재 소개, 트레이너로서의 생각·에피소드',
  pt: '1:1 PT 프로그램 안내 — 대상, 첫 수업, 비용, 혜택, 무료 체험',
  health: '근거 기반 운동·건강 정보 (논문 요약을 메모에 붙여넣기)',
  member: '회원님 변화 스토리 (실제 소재를 메모에 꼭 적어주세요)',
  news: '오픈·이벤트·휴무 등 공지와 소식',
};

const TOPIC_EXAMPLES: Record<Pillar, string[]> = {
  studio: [
    '이음PT는 어떤 곳인가요? 구리 수택동 1:1 PT 스튜디오',
    '이음PT라는 이름에 담은 의미',
    '이음PT 공간과 시설 둘러보기',
  ],
  trainer: [
    '트레이너 7년 차가 1:1 PT샵을 여는 이유',
    '수료증보다 회원님 얼굴을 먼저 보게 된 이야기',
    '첫 수업에서 바로 운동부터 시키지 않는 이유',
  ],
  pt: [
    '구리 1:1 PT 안내 — 헬스장이 부담스러웠던 분께',
    '거북목·굽은 등 체형교정 1:1 PT',
    '어깨·허리 통증이 있어도 운동할 수 있을까요?',
  ],
  health: [
    '거북목, 스트레칭만으로 좋아질까?',
    '스쿼트 하면 무릎 나간다는 말, 사실일까?',
    '단백질 하루 얼마나 먹어야 할까?',
  ],
  member: [
    '거북목이 있던 회원님의 자세 변화',
    '허리 통증 때문에 운동을 포기했던 40대 회원님',
    '운동을 세 번 포기했다가 다시 시작한 이야기',
  ],
  news: [
    '이음PT 12월 14일 오픈 — 선착순 20분 회당 55,000원',
    '1:1 PT 무료 체험 이벤트 안내 (1월 31일까지)',
    '연말연시 운영시간 안내',
  ],
};

const MEMO_LABELS: Record<Pillar, string> = {
  studio: '소개하고 싶은 내용 / 메모',
  trainer: '하고 싶은 이야기 / 에피소드',
  pt: '강조할 프로그램 / 메모',
  health: '논문·연구 요약 / 메모',
  member: '회원 스토리 소재',
  news: '공지 내용 (날짜·조건 등)',
};

const MEMO_PLACEHOLDERS: Record<Pillar, string> = {
  studio: '공간 특징, 이름의 의미, 넣고 싶은 포인트 등을 적어주세요.',
  trainer: '실제 있었던 에피소드나 생각을 자유롭게 적어주세요. 이 내용이 글의 뼈대가 됩니다.',
  pt: '특히 강조하고 싶은 대상·프로그램·혜택을 적어주세요. 가격 정보는 lib/brand.ts 기준으로 자동 반영됩니다.',
  health: '논문이나 연구 내용을 요약해서 붙여넣으세요. 이 내용을 토대로 글을 작성합니다.',
  member: '회원님의 나이대, 처음 고민, 진행한 운동, 기간, 실제 변화(수치) 등을 적어주세요. 없는 내용은 만들지 않습니다.',
  news: '날짜, 대상, 조건, 신청 방법 등 공지할 내용을 정확히 적어주세요.',
};

export default function GenerateClient() {
  const [pillar, setPillar] = useState<Pillar>('health');
  const [topic, setTopic] = useState('');
  const [keywords, setKeywords] = useState('');
  const [memo, setMemo] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BlogPost | null>(null);
  const [error, setError] = useState('');

  async function handleGenerate() {
    if (!topic.trim()) {
      setError('주제를 입력해주세요.');
      return;
    }
    setError('');
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pillar, topic, keywords, memo }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '생성 실패');
      const post = data as BlogPost;
      savePost(post);
      setResult(post);
    } catch (e) {
      setError(e instanceof Error ? e.message : '알 수 없는 오류');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">새 블로그 글 생성</h1>
        <p className="text-sm text-gray-500 mt-1">
          이음PT 블로그(blog.naver.com/eumpt) 카테고리별 맞춤 작성 + 네이버 SEO 최적화
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 입력 폼 */}
        <div className="space-y-5">
          {/* 필라 선택 */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              블로그 카테고리
            </label>
            <div className="space-y-2">
              {PILLARS.map((p) => (
                <button
                  key={p}
                  onClick={() => setPillar(p)}
                  className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${
                    pillar === p
                      ? 'border-sky-500 bg-sky-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${PILLAR_COLORS[p]}`}
                    >
                      {PILLAR_LABELS[p]}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{PILLAR_DESCRIPTIONS[p]}</p>
                </button>
              ))}
            </div>
          </div>

          {/* 주제 */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              주제 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="예: 스쿼트 무릎 아프다는 말이 사실일까?"
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
            />
            <div className="mt-1.5 flex flex-wrap gap-1">
              {TOPIC_EXAMPLES[pillar].map((ex) => (
                <button
                  key={ex}
                  onClick={() => setTopic(ex)}
                  className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-md transition-colors"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>

          {/* 키워드 */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              타깃 키워드{' '}
              <span className="text-xs font-normal text-gray-400">(선택, 쉼표로 구분)</span>
            </label>
            <input
              type="text"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="예: 스쿼트 자세, 무릎 보호, 하체 운동"
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
            />
          </div>

          {/* 메모 */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              {MEMO_LABELS[pillar]}{' '}
              <span className="text-xs font-normal text-gray-400">(선택)</span>
            </label>
            <textarea
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              rows={6}
              placeholder={MEMO_PLACEHOLDERS[pillar]}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 resize-none"
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full py-3 bg-sky-600 hover:bg-sky-700 disabled:bg-sky-300 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                AI 글 작성 중...
              </>
            ) : (
              '블로그 글 생성하기'
            )}
          </button>
        </div>

        {/* 미리보기 */}
        <div>
          {result ? (
            <PostPreview post={result} />
          ) : (
            <div className="h-full min-h-64 border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center">
              <div className="text-center text-gray-400">
                <p className="text-4xl mb-3">✍️</p>
                <p className="text-sm">주제를 입력하고 생성하면</p>
                <p className="text-sm">여기에 블로그 글이 나타납니다</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
