-- Memos 테이블 생성
-- 기존 Memo 인터페이스와 1:1 매핑
CREATE TABLE IF NOT EXISTS memos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'personal',
  tags TEXT[] DEFAULT '{}',
  summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- updated_at 자동 갱신 트리거
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON memos
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 카테고리 인덱스 (필터링 성능)
CREATE INDEX idx_memos_category ON memos(category);

-- 전문 검색 인덱스
CREATE INDEX idx_memos_search ON memos USING gin(
  to_tsvector('simple', title || ' ' || content)
);

-- created_at 인덱스 (정렬 성능)
CREATE INDEX idx_memos_created_at ON memos(created_at DESC);

-- RLS 정책 (공개 접근 허용 - 인증 없는 앱)
ALTER TABLE memos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read" ON memos
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert" ON memos
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update" ON memos
  FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Allow public delete" ON memos
  FOR DELETE USING (true);
