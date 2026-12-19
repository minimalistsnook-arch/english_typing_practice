import { useEffect, useMemo, useRef, useState } from 'react';
import { analyzeChar, FINGER_NAMES, KEY_BY_CODE, shiftCodeFor } from '../hangul';
import Keyboard from './Keyboard';
import Hands from './Hands';
import { playCorrect, playWrong, playFinish } from '../sound';
import { PASS_ACCURACY } from '../lessons';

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

export default function Practice(props) {
  const { lang, level, levelNo, levelCount, items, sound, onPrev, onNext, onComplete } = props;
  const mode = level.mode;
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
      // 마우스로 누른 버튼이 Space·Enter에 다시 눌리지 않도록
      if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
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

  const total = st.correct + st.errors;
  const accuracy = total ? Math.round((st.correct / total) * 100) : 100;

  // 끝까지 마치면 결과를 알림 (정확도가 기준 이상이면 '완료' 표시)
  useEffect(() => {
    if (st.finished) onComplete(accuracy);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st.finished]);

  const levelBar = (
    <div className="level-bar">
      <button className="small-btn" onClick={onPrev} disabled={levelNo <= 1}>
        ◀ 이전 단계
      </button>
      <span className="level-name">
        <b>{levelNo}단계</b> / {levelCount} · {level.title}
      </span>
      <button className="small-btn" onClick={onNext} disabled={levelNo >= levelCount}>
        다음 단계 ▶
      </button>
    </div>
  );

  if (st.finished) {
    return (
      <>
        {levelBar}
        <Result st={st} accuracy={accuracy} {...props} />
      </>
    );
  }

  const chars = analyzed[st.itemIdx];
  const current = st.itemDone ? null : chars[st.charIdx].keys[st.keyIdx];
  const targets = current ? [current.code, ...(current.shift ? [shiftCodeFor(current.code)] : [])] : [];
  const fingers = targets.map((c) => KEY_BY_CODE[c].finger);

  return (
    <div className="practice">
      {levelBar}
      <div className="progress-row">
        <span>
          {st.itemIdx + 1} / {items.length} 번째
        </span>
        <div className="progress-bar">
          <div style={{ width: `${(st.itemIdx / items.length) * 100}%` }} />
        </div>
      </div>

      <div className={`target-box ${mode} ${level.long ? 'long' : ''} ${st.itemDone ? 'done' : ''}`}>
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

function Result({ st, accuracy, levelNo, levelCount, nextTitle, onRestart, onMenu, onPrev, onNext }) {
  const minutes = Math.max((st.endTime - (st.startTime ?? st.endTime)) / 60000, 1 / 60);
  const speed = Math.round(st.correct / minutes);
  const stars = accuracy >= 95 ? 3 : accuracy >= PASS_ACCURACY ? 2 : 1;
  const passed = accuracy >= PASS_ACCURACY;
  const isLast = levelNo >= levelCount;
  const goUp = passed && !isLast;

  let praise = ['한 번 더 하면 더 잘하실 거예요!', '아주 잘하셨어요!', '정말 훌륭해요! 최고예요!'][stars - 1];
  let note = `정확도가 ${PASS_ACCURACY}%를 넘으면 다음 단계로 올라가요. 한 번 더 해볼까요?`;
  if (goUp) note = `${levelNo}단계 완료! 이제 ${levelNo + 1}단계 「${nextTitle}」로 올라가요.`;
  if (passed && isLast) {
    praise = '🎉 모든 단계를 마치셨어요!';
    note = '정말 대단해요. 좋아하는 단계를 골라 계속 연습해 보세요.';
  }

  // Enter 키로 가장 큰 버튼을 누를 수 있게
  const primary = goUp ? onNext : onRestart;
  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'Enter') {
        e.preventDefault();
        primary();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [primary]);

  return (
    <div className="result">
      <div className="stars">{'★'.repeat(stars)}<span className="dim">{'★'.repeat(3 - stars)}</span></div>
      <h2>{praise}</h2>
      <p className={`result-note ${goUp ? 'up' : ''}`}>{note}</p>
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
        {goUp ? (
          <>
            <button className="big-btn primary" onClick={onNext}>
              다음 단계로 ▶ <small>(Enter)</small>
            </button>
            <button className="big-btn" onClick={onRestart}>
              다시 하기
            </button>
          </>
        ) : (
          <>
            <button className="big-btn primary" onClick={onRestart}>
              다시 하기 <small>(Enter)</small>
            </button>
            {!isLast && (
              <button className="big-btn" onClick={onNext}>
                다음 단계로 ▶
              </button>
            )}
          </>
        )}
      </div>
      <div className="result-buttons">
        {levelNo > 1 && (
          <button className="big-btn" onClick={onPrev}>
            ◀ 이전 단계로
          </button>
        )}
        <button className="big-btn" onClick={onMenu}>
          단계 고르기
        </button>
      </div>
    </div>
  );
}
