import { useState } from 'react';
import './App.css';
import { LESSONS, makeRound } from './lessons';
import Practice from './components/Practice';

export default function App() {
  const [screen, setScreen] = useState('home'); // home | menu | practice
  const [lang, setLang] = useState('ko');
  const [round, setRound] = useState(null); // { mode, lessonId, items, id }
  const [sound, setSound] = useState(true);

  const start = (mode, lessonId) => {
    setRound({ mode, lessonId, items: makeRound(lang, mode, lessonId), id: Date.now() });
    setScreen('practice');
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
              ← 연습 고르기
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
              setScreen('menu');
            }}
          />
        )}
        {screen === 'menu' && <Menu lang={lang} onStart={start} />}
        {screen === 'practice' && round && (
          <Practice
            key={round.id}
            lang={lang}
            mode={round.mode}
            items={round.items}
            sound={sound}
            onRestart={() => start(round.mode, round.lessonId)}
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

function Menu({ lang, onStart }) {
  const data = LESSONS[lang];
  return (
    <div className="menu">
      <h1>{data.name} 연습 고르기</h1>

      <section>
        <h2>
          <span className="step">1단계</span> 자리 연습 <small>한 글자씩 천천히</small>
        </h2>
        <div className="lesson-grid">
          {data.position.map((l, i) => (
            <button key={l.id} className="lesson-btn" onClick={() => onStart('position', l.id)}>
              <span className="lesson-no">{i + 1}</span>
              <span className="lesson-title">{l.title}</span>
              <span className="lesson-desc">{l.desc}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>
          <span className="step">2단계</span> 낱말 연습 <small>짧은 단어</small>
        </h2>
        <button className="lesson-btn wide" onClick={() => onStart('words')}>
          <span className="lesson-title">낱말 연습 시작</span>
          <span className="lesson-desc">예: {data.words.slice(0, 4).join(', ')} …</span>
        </button>
      </section>

      <section>
        <h2>
          <span className="step">3단계</span> 짧은 글 연습 <small>짧은 문장</small>
        </h2>
        <button className="lesson-btn wide" onClick={() => onStart('sentences')}>
          <span className="lesson-title">짧은 글 연습 시작</span>
          <span className="lesson-desc">예: {data.sentences.slice(0, 2).join('  ')} …</span>
        </button>
      </section>
    </div>
  );
}
