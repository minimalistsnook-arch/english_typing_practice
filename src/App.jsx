import { useMemo, useState } from 'react';
import './App.css';
import { LESSONS, PASS_ACCURACY, getLevels, loadDone, makeRound, saveDone } from './lessons';
import Practice from './components/Practice';

export default function App() {
  const [screen, setScreen] = useState('home'); // home | menu | practice
  const [lang, setLang] = useState('ko');
  const [round, setRound] = useState(null); // { idx, items, id }
  const [sound, setSound] = useState(true);
  const [done, setDone] = useState(() => loadDone('ko'));
  const levels = useMemo(() => getLevels(lang), [lang]);

  // idx번째 단계 시작 (0부터 셈)
  const start = (idx) => {
    const i = Math.max(0, Math.min(idx, levels.length - 1));
    setRound({ idx: i, items: makeRound(levels[i]), id: Date.now() });
    setScreen('practice');
  };

  const complete = (accuracy) => {
    if (accuracy < PASS_ACCURACY) return;
    saveDone(lang, levels[round.idx].id);
    setDone(loadDone(lang));
  };

  return (
    <div className="app">
      <header className="topbar">
        <button className="title" onClick={() => setScreen('home')}>
          ⌨️ 처음 타자 연습
        </button>
        <div className="top-actions">
          {screen === 'practice' && (
            <button className="small-btn" onClick={() => setScreen('menu')}>
              ← 단계 고르기
            </button>
          )}
          {screen !== 'home' && (
            <button className="small-btn" onClick={() => setScreen('home')}>
              🏠 처음으로
            </button>
          )}
          <button className="small-btn" onClick={() => setSound(!sound)}>
            {sound ? '🔊 소리 켜짐' : '🔇 소리 꺼짐'}
          </button>
        </div>
      </header>

      <main>
        {screen === 'home' && (
          <Home
            onPick={(l) => {
              setLang(l);
              setDone(loadDone(l));
              setScreen('menu');
            }}
          />
        )}
        {screen === 'menu' && <Menu lang={lang} levels={levels} done={done} onStart={start} />}
        {screen === 'practice' && round && (
          <Practice
            key={round.id}
            lang={lang}
            level={levels[round.idx]}
            levelNo={round.idx + 1}
            levelCount={levels.length}
            nextTitle={levels[round.idx + 1]?.title}
            items={round.items}
            sound={sound}
            onRestart={() => start(round.idx)}
            onPrev={() => start(round.idx - 1)}
            onNext={() => start(round.idx + 1)}
            onComplete={complete}
            onMenu={() => setScreen('menu')}
          />
        )}
      </main>
    </div>
  );
}

function Home({ onPick }) {
  return (
    <div className="home">
      <h1>어떤 글자를 연습할까요?</h1>
      <p className="lead">아래에서 하나를 눌러 주세요.</p>
      <div className="lang-cards">
        <button className="lang-card ko" onClick={() => onPick('ko')}>
          <span className="lang-sample">가나다</span>
          <span className="lang-name">한글 타자 연습</span>
        </button>
        <button className="lang-card en" onClick={() => onPick('en')}>
          <span className="lang-sample">ABC</span>
          <span className="lang-name">영어 타자 연습</span>
        </button>
      </div>
      <div className="tip">
        💡 <b>알아두세요</b>
        <ul>
          <li>화면의 키보드에서 <b>반짝이는 키</b>를 찾아 누르면 돼요.</li>
          <li>
            <b>한/영 키</b>는 신경 쓰지 않으셔도 돼요. 자판 자리만 맞으면 됩니다.
          </li>
          <li>틀려도 괜찮아요. 지우지 말고 맞는 키를 다시 누르세요.</li>
          <li>
            키보드의 <b>F</b>(ㄹ)와 <b>J</b>(ㅓ)에는 작은 돌기가 있어요. 두 검지를 그 위에 올려놓고 시작하세요.
          </li>
        </ul>
      </div>
    </div>
  );
}

const SECTIONS = [
  { id: 'position', name: '자리 연습', sub: '한 글자씩 천천히' },
  { id: 'words', name: '낱말 연습', sub: '짧은 단어' },
  { id: 'sentences', name: '글 연습', sub: '짧은 문장 → 긴 문장' },
];

// 자리 연습을 묶음(소문자·대문자 등)으로 나눈 언어는 그 묶음으로 보여줌
const sectionsFor = (lang) =>
  SECTIONS.flatMap((sec) => (sec.id === 'position' && LESSONS[lang].groups ? LESSONS[lang].groups : [sec]));

function Menu({ lang, levels, done, onStart }) {
  // 아직 안 끝낸 첫 단계를 '이어서 하기'로 추천
  const nextIdx = levels.findIndex((l) => !done.includes(l.id));
  return (
    <div className="menu">
      <h1>{LESSONS[lang].name} 단계 고르기</h1>
      <p className="lead">
        1단계부터 차례로 올라가요. 정확도 {PASS_ACCURACY}%를 넘으면 ✓ 완료 표시가 붙어요.
      </p>
      {nextIdx >= 0 && (
        <button className="big-btn primary continue" onClick={() => onStart(nextIdx)}>
          ▶ {nextIdx + 1}단계 「{levels[nextIdx].title}」 {nextIdx === 0 ? '시작하기' : '이어서 하기'}
        </button>
      )}

      {sectionsFor(lang).map((sec) => (
        <section key={sec.id}>
          <h2>
            {sec.name} <small>{sec.sub}</small>
          </h2>
          <div className="lesson-grid">
            {levels.map((l, i) =>
              (l.section || l.mode) !== sec.id ? null : (
                <button
                  key={l.id}
                  className={`lesson-btn ${done.includes(l.id) ? 'done' : ''} ${i === nextIdx ? 'next' : ''}`}
                  onClick={() => onStart(i)}
                >
                  <span className="lesson-no">{done.includes(l.id) ? '✓' : i + 1}</span>
                  <span className="lesson-title">
                    {i + 1}단계 · {l.title}
                  </span>
                  <span className="lesson-desc">{l.desc}</span>
                </button>
              )
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
