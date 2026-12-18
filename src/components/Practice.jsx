import { useEffect, useMemo, useRef, useState } from 'react';
import { analyzeChar, FINGER_NAMES, KEY_BY_CODE, shiftCodeFor } from '../hangul';
import Keyboard from './Keyboard';
import Hands from './Hands';
import { playCorrect, playWrong, playFinish } from '../sound';

const initial = {
  itemIdx: 0,
  charIdx: 0,
  keyIdx: 0,
  correct: 0,
  errors: 0,
  startTime: null,
  endTime: null,
  wrongCode: null,
  message: '',
  itemDone: false,
  finished: false,
};

export default function Practice({ lang, mode, items, sound, onRestart, onMenu }) {
  const analyzed = useMemo(() => items.map((s) => [...s].map(analyzeChar)), [items]);
  const [st, setSt] = useState(initial);
  const [shiftOn, setShiftOn] = useState(false);
  const ref = useRef(st);
  ref.current = st;

  // 키보드 입력 처리 (한/영 상태와 상관없이 '눌린 자리'로 판단)
  useEffect(() => {
    const onDown = (e) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        setShiftOn(true);
        return;
      }
      if (!KEY_BY_CODE[e.code]) return;
      e.preventDefault();
      const s = ref.current;
      if (e.repeat || s.itemDone || s.finished) return;

      if (e.code === 'Backspace') {
        setSt({ ...s, message: '틀려도 지우지 않아도 돼요. 반짝이는 키만 누르세요.' });
        return;
      }

      const expected = analyzed[s.itemIdx][s.charIdx].keys[s.keyIdx];
      if (e.code === expected.code && e.shiftKey === expected.shift) {
        let { charIdx, keyIdx } = s;
        keyIdx += 1;
        if (keyIdx >= analyzed[s.itemIdx][charIdx].keys.length) {
          charIdx += 1;
          keyIdx = 0;
        }
        const itemDone = charIdx >= analyzed[s.itemIdx].length;
        if (sound && itemDone) playCorrect();
        setSt({
          ...s,
          charIdx,
          keyIdx,
          itemDone,
          correct: s.correct + 1,
          startTime: s.startTime ?? Date.now(),
          wrongCode: null,
          message: itemDone ? '잘하셨어요!' : '',
        });
      } else {
        if (sound) playWrong();
        let message = '괜찮아요! 반짝이는 키를 찾아서 눌러 보세요.';
        if (e.code === expected.code) {
          message = expected.shift
            ? 'Shift 키를 누른 채로 눌러 주세요.'
            : 'Shift 키에서 손을 떼고 눌러 주세요.';
        }
        setSt({ ...s, errors: s.errors + 1, wrongCode: e.code, message });
      }
    };
    const onUp = (e) => {
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') setShiftOn(false);
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [analyzed, sound]);

  // 한 문제를 끝내면 잠시 칭찬을 보여주고 다음 문제로
  useEffect(() => {
    if (!st.itemDone) return;
    const t = setTimeout(() => {
      setSt((s) => {
        if (s.itemIdx + 1 >= items.length) {
          if (sound) playFinish();
          return { ...s, finished: true, itemDone: false, endTime: Date.now() };
        }
        return { ...s, itemIdx: s.itemIdx + 1, charIdx: 0, keyIdx: 0, itemDone: false, message: '' };
      });
    }, mode === 'position' ? 350 : 700);
    return () => clearTimeout(t);
  }, [st.itemDone, items.length, mode, sound]);

  // 틀린 키의 빨간 표시는 잠깐만
  useEffect(() => {
    if (!st.wrongCode) return;
    const t = setTimeout(() => setSt((s) => ({ ...s, wrongCode: null })), 600);
    return () => clearTimeout(t);
  }, [st.wrongCode, st.errors]);

  if (st.finished) {
    return <Result st={st} onRestart={onRestart} onMenu={onMenu} />;
  }

  const chars = analyzed[st.itemIdx];
  const current = st.itemDone ? null : chars[st.charIdx].keys[st.keyIdx];
  const targets = current ? [current.code, ...(current.shift ? [shiftCodeFor(current.code)] : [])] : [];
  const fingers = targets.map((c) => KEY_BY_CODE[c].finger);

  return (
    <div className="practice">
      <div className="progress-row">
        <span>
          {st.itemIdx + 1} / {items.length} 번째
        </span>
        <div className="progress-bar">
          <div style={{ width: `${(st.itemIdx / items.length) * 100}%` }} />
        </div>
      </div>

      <div className={`target-box ${mode} ${st.itemDone ? 'done' : ''}`}>
        <div className="target-line">
          {chars.map((c, i) => {
            const state = i < st.charIdx || st.itemDone ? 'typed' : i === st.charIdx ? 'current' : 'todo';
            return (
              <span key={i} className={`tchar ${state} ${c.ch === ' ' ? 'space' : ''}`}>
                {c.ch === ' ' ? '\u00a0' : c.ch}
              </span>
            );
          })}
        </div>
        {mode !== 'position' && (
          <div className="input-line">
            {chars.slice(0, st.itemDone ? chars.length : st.charIdx).map((c) => c.ch).join('')}
            {!st.itemDone && chars[st.charIdx].preview(st.keyIdx)}
            {!st.itemDone && <span className="cursor" />}
          </div>
        )}
      </div>

      <div className={`guide ${st.message && !st.itemDone ? 'guide-wrong' : ''} ${st.itemDone ? 'guide-good' : ''}`}>
        {st.itemDone ? (
          st.message
        ) : (
          <>
            {st.message && <span className="msg">{st.message}</span>}
            <Instruction current={current} lang={lang} />
          </>
        )}
      </div>

      <div className="board-area">
        <Hands active={fingers} />
        <Keyboard lang={lang} targets={targets} wrongCode={st.wrongCode} shiftOn={shiftOn} />
      </div>
    </div>
  );
}

function Instruction({ current, lang }) {
  const key = KEY_BY_CODE[current.code];
  const name = current.code === 'Space' ? '띄어쓰기' : current.jamo;
  const finger = FINGER_NAMES[key.finger];
  if (current.shift) {
    const shiftFinger = FINGER_NAMES[KEY_BY_CODE[shiftCodeFor(current.code)].finger];
    return (
      <>
        {shiftFinger}으로 <b>Shift</b>를 누른 채, {finger}으로 <b className="kbd">{name}</b> 키를 누르세요
      </>
    );
  }
  const hint = lang === 'ko' && current.code !== 'Space' && key.en ? ` (영어 ${key.en.toUpperCase()} 자리)` : '';
  return (
    <>
      {finger}으로 <b className="kbd">{name}</b> 키를 누르세요{hint}
    </>
  );
}

function Result({ st, onRestart, onMenu }) {
  const total = st.correct + st.errors;
  const accuracy = total ? Math.round((st.correct / total) * 100) : 100;
  const minutes = Math.max((st.endTime - (st.startTime ?? st.endTime)) / 60000, 1 / 60);
  const speed = Math.round(st.correct / minutes);
  const stars = accuracy >= 95 ? 3 : accuracy >= 80 ? 2 : 1;
  const praise = ['한 번 더 하면 더 잘하실 거예요!', '아주 잘하셨어요!', '정말 훌륭해요! 최고예요!'][stars - 1];

  return (
    <div className="result">
      <div className="stars">{'★'.repeat(stars)}<span className="dim">{'★'.repeat(3 - stars)}</span></div>
      <h2>{praise}</h2>
      <div className="stats">
        <div>
          <span>정확도</span>
          <b>{accuracy}%</b>
        </div>
        <div>
          <span>속도</span>
          <b>{speed}타/분</b>
        </div>
        <div>
          <span>틀린 횟수</span>
          <b>{st.errors}번</b>
        </div>
      </div>
      <div className="result-buttons">
        <button className="big-btn primary" onClick={onRestart}>
          다시 하기
        </button>
        <button className="big-btn" onClick={onMenu}>
          다른 연습 고르기
        </button>
      </div>
    </div>
  );
}
