// 두벌식 자판 정보와 한글 분해/조합 도우미

// 자판 배열: code = 실제 키 위치(KeyboardEvent.code)
// en/enShift = 영어 글자, ko/koShift = 한글 자모, finger = 담당 손가락
export const KEY_ROWS = [
  [
    { code: 'Backquote', en: '`', enShift: '~', finger: 'L5' },
    { code: 'Digit1', en: '1', enShift: '!', finger: 'L5' },
    { code: 'Digit2', en: '2', enShift: '@', finger: 'L4' },
    { code: 'Digit3', en: '3', enShift: '#', finger: 'L3' },
    { code: 'Digit4', en: '4', enShift: '$', finger: 'L2' },
    { code: 'Digit5', en: '5', enShift: '%', finger: 'L2' },
    { code: 'Digit6', en: '6', enShift: '^', finger: 'R2' },
    { code: 'Digit7', en: '7', enShift: '&', finger: 'R2' },
    { code: 'Digit8', en: '8', enShift: '*', finger: 'R3' },
    { code: 'Digit9', en: '9', enShift: '(', finger: 'R4' },
    { code: 'Digit0', en: '0', enShift: ')', finger: 'R5' },
    { code: 'Minus', en: '-', enShift: '_', finger: 'R5' },
    { code: 'Equal', en: '=', enShift: '+', finger: 'R5' },
    { code: 'Backspace', label: '지우기', finger: 'R5', width: 2 },
  ],
  [
    { code: 'Tab', label: 'Tab', finger: 'L5', width: 1.5 },
    { code: 'KeyQ', en: 'q', ko: 'ㅂ', koShift: 'ㅃ', finger: 'L5' },
    { code: 'KeyW', en: 'w', ko: 'ㅈ', koShift: 'ㅉ', finger: 'L4' },
    { code: 'KeyE', en: 'e', ko: 'ㄷ', koShift: 'ㄸ', finger: 'L3' },
    { code: 'KeyR', en: 'r', ko: 'ㄱ', koShift: 'ㄲ', finger: 'L2' },
    { code: 'KeyT', en: 't', ko: 'ㅅ', koShift: 'ㅆ', finger: 'L2' },
    { code: 'KeyY', en: 'y', ko: 'ㅛ', finger: 'R2' },
    { code: 'KeyU', en: 'u', ko: 'ㅕ', finger: 'R2' },
    { code: 'KeyI', en: 'i', ko: 'ㅑ', finger: 'R3' },
    { code: 'KeyO', en: 'o', ko: 'ㅐ', koShift: 'ㅒ', finger: 'R4' },
    { code: 'KeyP', en: 'p', ko: 'ㅔ', koShift: 'ㅖ', finger: 'R5' },
    { code: 'BracketLeft', en: '[', enShift: '{', finger: 'R5' },
    { code: 'BracketRight', en: ']', enShift: '}', finger: 'R5' },
    { code: 'Backslash', en: '\\', enShift: '|', finger: 'R5', width: 1.5 },
  ],
  [
    { code: 'CapsLock', label: 'Caps', finger: 'L5', width: 1.8 },
    { code: 'KeyA', en: 'a', ko: 'ㅁ', finger: 'L5', home: true },
    { code: 'KeyS', en: 's', ko: 'ㄴ', finger: 'L4', home: true },
    { code: 'KeyD', en: 'd', ko: 'ㅇ', finger: 'L3', home: true },
    { code: 'KeyF', en: 'f', ko: 'ㄹ', finger: 'L2', home: true, bump: true },
    { code: 'KeyG', en: 'g', ko: 'ㅎ', finger: 'L2' },
    { code: 'KeyH', en: 'h', ko: 'ㅗ', finger: 'R2' },
    { code: 'KeyJ', en: 'j', ko: 'ㅓ', finger: 'R2', home: true, bump: true },
    { code: 'KeyK', en: 'k', ko: 'ㅏ', finger: 'R3', home: true },
    { code: 'KeyL', en: 'l', ko: 'ㅣ', finger: 'R4', home: true },
    { code: 'Semicolon', en: ';', enShift: ':', finger: 'R5', home: true },
    { code: 'Quote', en: "'", enShift: '"', finger: 'R5' },
    { code: 'Enter', label: 'Enter', finger: 'R5', width: 2.2 },
  ],
  [
    { code: 'ShiftLeft', label: 'Shift', finger: 'L5', width: 2.4 },
    { code: 'KeyZ', en: 'z', ko: 'ㅋ', finger: 'L5' },
    { code: 'KeyX', en: 'x', ko: 'ㅌ', finger: 'L4' },
    { code: 'KeyC', en: 'c', ko: 'ㅊ', finger: 'L3' },
    { code: 'KeyV', en: 'v', ko: 'ㅍ', finger: 'L2' },
    { code: 'KeyB', en: 'b', ko: 'ㅠ', finger: 'L2' },
    { code: 'KeyN', en: 'n', ko: 'ㅜ', finger: 'R2' },
    { code: 'KeyM', en: 'm', ko: 'ㅡ', finger: 'R2' },
    { code: 'Comma', en: ',', enShift: '<', finger: 'R3' },
    { code: 'Period', en: '.', enShift: '>', finger: 'R4' },
    { code: 'Slash', en: '/', enShift: '?', finger: 'R5' },
    { code: 'ShiftRight', label: 'Shift', finger: 'R5', width: 2.6 },
  ],
  [{ code: 'Space', label: '띄어쓰기 (Space)', finger: 'T', width: 8 }],
];

export const FINGER_NAMES = {
  L5: '왼손 새끼손가락',
  L4: '왼손 약손가락',
  L3: '왼손 가운뎃손가락',
  L2: '왼손 검지손가락',
  R2: '오른손 검지손가락',
  R3: '오른손 가운뎃손가락',
  R4: '오른손 약손가락',
  R5: '오른손 새끼손가락',
  T: '엄지손가락',
};

const ALL_KEYS = KEY_ROWS.flat();
export const KEY_BY_CODE = Object.fromEntries(ALL_KEYS.map((k) => [k.code, k]));

// 글자 → 눌러야 할 키 찾기표
const CHAR_TO_KEY = {};
for (const k of ALL_KEYS) {
  if (k.ko) CHAR_TO_KEY[k.ko] = { code: k.code, shift: false };
  if (k.koShift) CHAR_TO_KEY[k.koShift] = { code: k.code, shift: true };
  if (k.en) {
    CHAR_TO_KEY[k.en] = { code: k.code, shift: false };
    if (/[a-z]/.test(k.en)) CHAR_TO_KEY[k.en.toUpperCase()] = { code: k.code, shift: true };
  }
  if (k.enShift) CHAR_TO_KEY[k.enShift] = { code: k.code, shift: true };
}
CHAR_TO_KEY[' '] = { code: 'Space', shift: false };

const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'.split('');
const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'.split('');
const JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'.split('')];

// 겹모음·겹받침은 두 번 나눠서 누름
const SPLIT = {
  ㅘ: 'ㅗㅏ', ㅙ: 'ㅗㅐ', ㅚ: 'ㅗㅣ', ㅝ: 'ㅜㅓ', ㅞ: 'ㅜㅔ', ㅟ: 'ㅜㅣ', ㅢ: 'ㅡㅣ',
  ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ', ㄽ: 'ㄹㅅ',
  ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅀ: 'ㄹㅎ', ㅄ: 'ㅂㅅ',
};
const parts = (jamo) => (jamo ? (SPLIT[jamo] || jamo).split('') : []);

const syllable = (cho, jung, jong = '') =>
  String.fromCharCode(
    0xac00 + (CHO.indexOf(cho) * 21 + JUNG.indexOf(jung)) * 28 + JONG.indexOf(jong)
  );

// 글자 하나를 분석: 눌러야 할 키 목록과, 몇 번 눌렀을 때 화면에 보일 모양
export function analyzeChar(ch) {
  const code = ch.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) {
    const n = code - 0xac00;
    const cho = CHO[Math.floor(n / 588)];
    const jung = JUNG[Math.floor((n % 588) / 28)];
    const jong = JONG[n % 28];
    const jamos = [cho, ...parts(jung), ...parts(jong)];
    const jungN = parts(jung).length;
    const preview = (typed) => {
      if (typed <= 0) return '';
      if (typed === 1) return cho;
      if (typed <= 1 + jungN) return syllable(cho, typed - 1 === jungN ? jung : parts(jung)[0]);
      const j = typed - 1 - jungN;
      return syllable(cho, jung, j === parts(jong).length ? jong : parts(jong)[0]);
    };
    return { ch, keys: jamos.map((j) => ({ ...CHAR_TO_KEY[j], jamo: j })), preview };
  }
  const jamos = parts(ch);
  const keys = jamos.map((j) => ({ ...CHAR_TO_KEY[j], jamo: j }));
  if (keys.some((k) => !k.code)) {
    throw new Error(`자판에서 찾을 수 없는 글자: ${ch}`);
  }
  return { ch, keys, preview: (typed) => (typed >= keys.length ? ch : jamos[0]) };
}

// Shift가 필요할 때: 반대쪽 손의 Shift를 누르는 것이 바른 방법
export function shiftCodeFor(code) {
  const finger = KEY_BY_CODE[code]?.finger || '';
  return finger.startsWith('L') ? 'ShiftRight' : 'ShiftLeft';
}
