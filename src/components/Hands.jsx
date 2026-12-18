// 손 그림: 지금 써야 할 손가락이 반짝임
const LEFT = [
  { id: 'L5', h: 62 },
  { id: 'L4', h: 84 },
  { id: 'L3', h: 94 },
  { id: 'L2', h: 84 },
  { id: 'T', h: 46, thumb: true },
];
const RIGHT = [
  { id: 'T', h: 46, thumb: true },
  { id: 'R2', h: 84 },
  { id: 'R3', h: 94 },
  { id: 'R4', h: 84 },
  { id: 'R5', h: 62 },
];

function Hand({ fingers, active, side }) {
  return (
    <div className={`hand hand-${side}`}>
      <div className="fingers">
        {fingers.map((f, i) => (
          <div
            key={i}
            className={`finger finger-${f.id} ${f.thumb ? 'thumb' : ''} ${
              active.includes(f.id) ? 'active' : ''
            }`}
            style={{ height: f.h }}
          />
        ))}
      </div>
      <div className="palm">{side === 'left' ? '왼손' : '오른손'}</div>
    </div>
  );
}

export default function Hands({ active = [] }) {
  return (
    <div className="hands" aria-hidden="true">
      <Hand fingers={LEFT} active={active} side="left" />
      <Hand fingers={RIGHT} active={active} side="right" />
    </div>
  );
}
