import { analyzeChar } from './hangul';

// 연습 내용. 단어나 문장을 자유롭게 추가·수정해도 됩니다.

export const LESSONS = {
  ko: {
    name: '한글',
    position: [
      { id: 'home1', title: '기본자리', desc: 'ㅁ ㄴ ㅇ ㄹ  ㅓ ㅏ ㅣ', chars: 'ㅁㄴㅇㄹㅓㅏㅣ' },
      { id: 'home2', title: '기본자리 + 검지', desc: 'ㅎ ㅗ 추가', chars: 'ㅁㄴㅇㄹㅎㅗㅓㅏㅣ' },
      { id: 'top', title: '윗줄', desc: 'ㅂ ㅈ ㄷ ㄱ ㅅ  ㅛ ㅕ ㅑ ㅐ ㅔ', chars: 'ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ' },
      { id: 'bottom', title: '아랫줄', desc: 'ㅋ ㅌ ㅊ ㅍ  ㅠ ㅜ ㅡ', chars: 'ㅋㅌㅊㅍㅠㅜㅡ' },
      { id: 'shift', title: '쌍자음 (Shift)', desc: 'ㅃ ㅉ ㄸ ㄲ ㅆ ㅒ ㅖ', chars: 'ㅃㅉㄸㄲㅆㅒㅖ' },
      { id: 'all', title: '전체 복습', desc: '모든 자리를 골고루', chars: 'ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔㅁㄴㅇㄹㅎㅗㅓㅏㅣㅋㅌㅊㅍㅠㅜㅡ' },
    ],
    words: [
      '나무', '하늘', '바다', '사과', '우유', '가방', '학교', '친구', '엄마', '아빠',
      '할머니', '할아버지', '사랑', '행복', '건강', '시장', '병원', '전화', '버스', '꽃',
      '김치', '밥', '물', '감사', '손주', '날씨', '아침', '저녁', '우체국', '컴퓨터',
    ],
    sentences: [
      '안녕하세요.', '감사합니다.', '오늘 날씨가 좋아요.', '사랑합니다.', '건강하세요.',
      '밥 먹었어요?', '내일 만나요.', '컴퓨터는 재미있어요.', '천천히 해도 괜찮아요.',
      '우리 가족 모두 행복해요.', '생일 축하합니다!', '좋은 하루 보내세요.',
    ],
  },
  en: {
    name: '영어',
    // 자리 연습: 소문자 → 대문자 → 대소문자 섞기 (각각 기본자리 → 아랫줄 → 윗줄 → 전체)
    position: [
      { id: 'home1', group: 'lower', title: '소문자 기본자리', desc: 'a s d f  j k l', chars: 'asdfjkl' },
      { id: 'home2', group: 'lower', title: '소문자 기본자리 + 검지', desc: 'g h 추가', chars: 'asdfghjkl' },
      { id: 'bottom', group: 'lower', title: '소문자 아랫줄', desc: 'z x c v b  n m', chars: 'zxcvbnm' },
      { id: 'top', group: 'lower', title: '소문자 윗줄', desc: 'q w e r t  y u i o p', chars: 'qwertyuiop' },
      { id: 'all', group: 'lower', title: '소문자 전체', desc: 'a ~ z 모든 소문자', chars: 'qwertyuiopasdfghjklzxcvbnm' },
      { id: 'up-home', group: 'upper', title: '대문자 기본자리', desc: 'A S D F G  H J K L', chars: 'ASDFGHJKL' },
      { id: 'up-bottom', group: 'upper', title: '대문자 아랫줄', desc: 'Z X C V B  N M', chars: 'ZXCVBNM' },
      { id: 'up-top', group: 'upper', title: '대문자 윗줄', desc: 'Q W E R T  Y U I O P', chars: 'QWERTYUIOP' },
      { id: 'up-all', group: 'upper', title: '대문자 전체', desc: 'A ~ Z 모든 대문자', chars: 'QWERTYUIOPASDFGHJKLZXCVBNM' },
      { id: 'mix-home', group: 'mixed', title: '섞기 기본자리', desc: 'a A s S d D …', chars: 'asdfghjklASDFGHJKL' },
      { id: 'mix-bottom', group: 'mixed', title: '섞기 아랫줄', desc: 'z Z x X c C …', chars: 'zxcvbnmZXCVBNM' },
      { id: 'mix-top', group: 'mixed', title: '섞기 윗줄', desc: 'q Q w W e E …', chars: 'qwertyuiopQWERTYUIOP' },
      {
        id: 'mix-all',
        group: 'mixed',
        title: '섞기 전체',
        desc: '모든 소문자와 대문자',
        chars: 'qwertyuiopasdfghjklzxcvbnmQWERTYUIOPASDFGHJKLZXCVBNM',
      },
    ],
    // 자리 연습을 나눠 보여줄 묶음
    groups: [
      { id: 'lower', name: '소문자 연습', sub: 'a b c' },
      { id: 'upper', name: '대문자 연습', sub: 'Shift + A B C' },
      { id: 'mixed', name: '대소문자 섞기', sub: 'a A b B' },
    ],
    words: [
      'cat', 'dog', 'sun', 'book', 'milk', 'home', 'tree', 'love', 'hand', 'apple',
      'water', 'happy', 'family', 'friend', 'school', 'phone', 'bus', 'rice', 'tea', 'good',
    ],
    sentences: [
      'Hello.', 'Thank you.', 'Good morning.', 'I love you.', 'See you tomorrow.',
      'How are you?', 'Nice to meet you.', 'Have a nice day.', 'I am happy.',
    ],
    // 최상 단계: 대문자·소문자·문장부호가 섞인 긴 문장
    longSentences: [
      'Today is a beautiful day.',
      'My family lives in Seoul, Korea.',
      'I drink a cup of tea every morning.',
      'Please call me when you get home.',
      'Learning something new is always fun.',
      'Thank you for helping me, my friend.',
      'We are going to the park on Sunday.',
      "Don't worry, you are doing very well.",
      'The quick brown fox jumps over the lazy dog.',
      'Happy birthday, Grandma! I love you so much.',
    ],
  },
};

export const ROUND_SIZE = { position: 20, words: 10, sentences: 5, long: 4 };
export const PASS_ACCURACY = 80; // 이 정확도 이상이면 '완료'로 보고 다음 단계를 권함

const keyCount = (s) => [...s].reduce((n, ch) => n + analyzeChar(ch).keys.length, 0);
const byLength = (arr) => [...arr].sort((a, b) => keyCount(a) - keyCount(b));
const halves = (arr) => [arr.slice(0, Math.ceil(arr.length / 2)), arr.slice(Math.ceil(arr.length / 2))];

// 쉬운 것부터 어려운 것까지 한 줄로 세운 단계 목록
// 자리 연습 → 낱말(짧은 것 → 긴 것) → 짧은 글(짧은 것 → 긴 것)
export function getLevels(lang) {
  const d = LESSONS[lang];
  const [w1, w2] = halves(byLength(d.words));
  const [s1, s2] = halves(byLength(d.sentences));
  const sample = (pool, sep) => pool.slice(0, sep === ', ' ? 4 : 2).join(sep) + ' …';
  return [
    ...d.position.map((p) => ({
      id: `pos-${p.id}`,
      mode: 'position',
      section: p.group || 'position',
      title: p.title,
      desc: p.desc,
      chars: p.chars,
    })),
    { id: 'words-1', mode: 'words', title: '낱말 (쉬움)', desc: sample(w1, ', '), pool: w1 },
    { id: 'words-2', mode: 'words', title: '낱말 (어려움)', desc: sample(w2, ', '), pool: w2 },
    { id: 'sent-1', mode: 'sentences', title: '짧은 글 (쉬움)', desc: sample(s1, '  '), pool: s1 },
    { id: 'sent-2', mode: 'sentences', title: '짧은 글 (어려움)', desc: sample(s2, '  '), pool: s2 },
    ...(d.longSentences
      ? [
          {
            id: 'sent-3',
            mode: 'sentences',
            title: '긴 문장 (최상)',
            desc: '대문자·소문자가 섞인 문장',
            pool: d.longSentences,
            size: ROUND_SIZE.long,
            long: true,
          },
        ]
      : []),
  ];
}

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// 한 번 연습할 문제 목록 만들기
export function makeRound(level) {
  if (level.mode === 'position') {
    const chars = level.chars.split('');
    const items = [];
    while (items.length < ROUND_SIZE.position) {
      const c = chars[Math.floor(Math.random() * chars.length)];
      if (c !== items[items.length - 1]) items.push(c); // 같은 글자 연속 방지
    }
    return items;
  }
  return shuffle(level.pool).slice(0, level.size ?? ROUND_SIZE[level.mode]);
}

// 끝낸 단계 기억하기 (이 컴퓨터의 브라우저에 저장)
const storeKey = (lang) => `typing-done-${lang}`;
export function loadDone(lang) {
  try {
    return JSON.parse(localStorage.getItem(storeKey(lang))) || [];
  } catch {
    return [];
  }
}
export function saveDone(lang, id) {
  const done = loadDone(lang);
  if (!done.includes(id)) {
    try {
      localStorage.setItem(storeKey(lang), JSON.stringify([...done, id]));
    } catch {
      // 저장이 안 되는 환경이면 넘어감
    }
  }
}
