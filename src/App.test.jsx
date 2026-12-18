import { expect, test } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import App from './App';
import { analyzeChar } from './hangul';
import { LESSONS } from './lessons';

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
    const all = [...lang.words, ...lang.sentences, ...lang.position.map((p) => p.chars)].join('');
    for (const ch of all) expect(() => analyzeChar(ch)).not.toThrow();
  }
});

test('한/영 상태와 상관없이 자판 자리로 연습이 진행된다', () => {
  render(<App />);
  fireEvent.click(screen.getByText('한글 타자 연습'));
  fireEvent.click(screen.getByText('기본자리'));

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
