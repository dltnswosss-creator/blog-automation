// 네이버 블로그(blog.naver.com/eumpt) 카테고리와 1:1 대응
export type Pillar = 'news' | 'studio' | 'trainer' | 'pt' | 'health' | 'member';

export interface GenerateRequest {
  pillar: Pillar;
  topic: string;
  keywords?: string;
  memo?: string;
}

export interface BlogPost {
  id: string;
  pillar: Pillar;
  topic: string;
  keywords: string;
  title: string;
  content: string;
  naverTags: string[];
  charCount: number;
  createdAt: string;
}

// 블로그 카테고리 노출 순서와 동일
export const PILLARS: Pillar[] = ['studio', 'trainer', 'pt', 'health', 'member', 'news'];

export const PILLAR_LABELS: Record<Pillar, string> = {
  studio: '이음PT 소개',
  trainer: '강사 소개합니다',
  pt: '1:1 PT',
  health: '운동·건강 지식',
  member: '회원님들의 스토리',
  news: '소식이 왔어요!',
};

// 네이버 블로그 categoryNo (발행 시 카테고리 선택 참고용)
export const PILLAR_CATEGORY_NO: Record<Pillar, number> = {
  news: 1,
  trainer: 2,
  member: 3,
  health: 4,
  studio: 5,
  pt: 6,
};

export const PILLAR_COLORS: Record<Pillar, string> = {
  studio: 'bg-violet-100 text-violet-700',
  trainer: 'bg-amber-100 text-amber-700',
  pt: 'bg-rose-100 text-rose-700',
  health: 'bg-sky-100 text-sky-700',
  member: 'bg-emerald-100 text-emerald-700',
  news: 'bg-orange-100 text-orange-700',
};

// 예전 버전(트레이너 일상 등)으로 저장된 글도 깨지지 않게
export function pillarLabel(p: string): string {
  return PILLAR_LABELS[p as Pillar] ?? (p === 'daily' ? '트레이너 일상(이전)' : p);
}

export function pillarColor(p: string): string {
  return PILLAR_COLORS[p as Pillar] ?? 'bg-gray-100 text-gray-600';
}
