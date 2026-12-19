import { expect, test, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import App from './App';
import { analyzeChar } from './hangul';
import { LESSONS, getLevels } from './lessons';

beforeEach(() => localStorage.clear());

test('한글 글자를 두벌식 키로 나눈다', () => {
  const codes = (ch) => analyzeChar(ch).keys.map((k) => (k.shift ? '⇧' : '') + k.code);
  expect(codes('가')).toEqual(['KeyR', 'KeyK']);
  expect(codes('꽃')).toEqual(['⇧KeyR', 'KeyH', 'KeyC']); // ㄲ ㅗ ㅊ
  expect(codes('과')).toEqual(['KeyR', 'KeyH', 'KeyK']); // 겹모음 ㅘ = ㅗ+ㅏ
  expect(codes('닭')).toEqual(['KeyE', 'KeyK', 'KeyF', 'KeyR']); // 겹받침 ㄺ
  expect(codes('A')).toEqual(['⇧KeyA']);
  expect(codes('?')).toEqual(['⇧Slash']);
});

test('입력 중인 글자 모양을 보여준다', () => {
  const c = analyzeChar('괜');
  expect([0, 1, 2, 3, 4].map(c.preview)).toEqual(['', 'ㄱ', '고', '괘', '괜']);
});

test('모든 연습 글자를 자판에서 칠 수 있다', () => {
  for (const lang of Object.values(LESSONS)) {
    const all = [...lang.words, ...lang.sentences, ...(lang.longSentences || []), ...lang.position.map((p) => p.chars)].join('');
    for (const ch of all) expect(() => analyzeChar(ch)).not.toThrow();
  }
});

test('한/영 상태와 상관없이 자판 자리로 연습이 진행된다', () => {
  render(<App />);
  fireEvent.click(screen.getByText('한글 타자 연습'));
  fireEvent.click(screen.getByText('1단계 · 기본자리'));

  const target = document.querySelector('.tchar.current').textContent;
  const keyFor = { ㅁ: 'KeyA', ㄴ: 'KeyS', ㅇ: 'KeyD', ㄹ: 'KeyF', ㅓ: 'KeyJ', ㅏ: 'KeyK', ㅣ: 'KeyL' };

  // 틀린 키
  act(() => {
    fireEvent.keyDown(window, { code: 'KeyQ', key: 'q' });
  });
  expect(screen.getByText(/반짝이는 키/)).toBeDefined();

  // 맞는 키 (영어 상태에서 눌러도 됨)
  act(() => {
    fireEvent.keyDown(window, { code: keyFor[target], key: 'x' });
  });
  expect(screen.getByText('잘하셨어요!')).toBeDefined();
});

test('단계는 쉬운 것부터 어려운 것 순서', () => {
  const levels = getLevels('ko');
  expect(levels).toHaveLength(10);
  const keys = (s) => [...s].reduce((n, ch) => n + analyzeChar(ch).keys.length, 0);
  const easy = Math.max(...levels[6].pool.map(keys));
  const hard = Math.min(...levels[7].pool.map(keys));
  expect(easy).toBeLessThanOrEqual(hard);
});

test('영어는 소문자·대문자·섞기 자리 연습 뒤 긴 문장이 최상 단계', () => {
  const levels = getLevels('en');
  const titles = levels.map((l) => l.title);
  for (const g of ['소문자', '대문자', '섞기']) {
    for (const row of ['기본자리', '아랫줄', '윗줄', '전체']) expect(titles).toContain(`${g} ${row}`);
  }
  const mixAll = levels.find((l) => l.id === 'pos-mix-all').chars;
  expect(new Set(mixAll).size).toBe(52); // 소문자 26 + 대문자 26
  const last = levels[levels.length - 1];
  expect(last.title).toBe('긴 문장 (최상)');
  expect(last.pool.every((s) => /[A-Z]/.test(s) && /[a-z]/.test(s))).toBe(true);
});

test('영어 메뉴는 소문자·대문자·섞기로 나뉜다', () => {
  render(<App />);
  fireEvent.click(screen.getByText('영어 타자 연습'));
  for (const name of ['소문자 연습', '대문자 연습', '대소문자 섞기']) expect(screen.getByText(name)).toBeDefined();
  expect(screen.getByText(/긴 문장 \(최상\)/)).toBeDefined();
});

test('완료하면 다음 단계로 올라가고, 이전 단계로 돌아갈 수 있다', () => {
  vi.useFakeTimers();
  render(<App />);
  fireEvent.click(screen.getByText('한글 타자 연습'));
  fireEvent.click(screen.getByText('1단계 · 기본자리'));
  const keyFor = { ㅁ: 'KeyA', ㄴ: 'KeyS', ㅇ: 'KeyD', ㄹ: 'KeyF', ㅓ: 'KeyJ', ㅏ: 'KeyK', ㅣ: 'KeyL' };

  for (let i = 0; i < 20; i++) {
    const ch = document.querySelector('.tchar.current').textContent;
    act(() => {
      fireEvent.keyDown(window, { code: keyFor[ch] });
    });
    act(() => {
      vi.advanceTimersByTime(500);
    });
  }
  expect(screen.getByText(/1단계 완료!/)).toBeDefined();

  fireEvent.click(screen.getByText(/다음 단계로/));
  expect(document.querySelector('.level-name').textContent).toContain('2단계');

  fireEvent.click(screen.getByText('◀ 이전 단계'));
  expect(document.querySelector('.level-name').textContent).toContain('1단계');

  // 단계 고르기 화면에 완료 표시가 남음
  fireEvent.click(screen.getByText('← 단계 고르기'));
  expect(document.querySelector('.lesson-btn.done')).not.toBeNull();
  vi.useRealTimers();
});
