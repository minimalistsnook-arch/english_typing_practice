import { KEY_ROWS } from '../hangul';

// 화면 자판: 키마다 한글과 영어를 함께 보여줌
export default function Keyboard({ lang, targets = [], wrongCode, shiftOn }) {
  return (
    <div className="keyboard" aria-hidden="true">
      {KEY_ROWS.map((row, i) => (
        <div className="kb-row" key={i}>
          {row.map((k) => {
            const isTarget = targets.includes(k.code);
            const cls = [
              'key',
              `finger-${k.finger}`,
              isTarget && 'target',
              wrongCode === k.code && 'wrong',
              k.bump && 'bump',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <div className={cls} key={k.code} style={{ flexGrow: k.width || 1 }}>
                <KeyFace k={k} lang={lang} shiftOn={shiftOn} />
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function KeyFace({ k, lang, shiftOn }) {
  if (k.label) return <span className="key-label">{k.label}</span>;

  // 글자 키: 한글/영어 둘 다 표시, 지금 연습 중인 언어를 크게
  if (k.ko) {
    const ko = shiftOn && k.koShift ? k.koShift : k.ko;
    const en = k.en.toUpperCase(); // 실제 자판처럼 대문자로 표시
    const main = lang === 'ko' ? ko : en;
    const sub = lang === 'ko' ? en : ko;
    return (
      <>
        {lang === 'ko' && k.koShift && !shiftOn && <span className="key-shift">{k.koShift}</span>}
        <span className="key-main">{main}</span>
        <span className="key-sub">{sub}</span>
      </>
    );
  }

  // 숫자·기호 키
  return (
    <>
      <span className="key-shift">{k.enShift}</span>
      <span className="key-main small">{k.en}</span>
    </>
  );
}
