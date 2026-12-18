// 부드러운 효과음 (파일 없이 브라우저에서 바로 만듦)
let ctx;
function tone(freq, start, dur, type = 'sine', vol = 0.15) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    const t = ctx.currentTime + start;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur);
  } catch {
    // 소리가 안 되는 환경이면 조용히 넘어감
  }
}

export const playCorrect = () => {
  tone(880, 0, 0.15);
  tone(1320, 0.08, 0.2);
};
export const playWrong = () => tone(200, 0, 0.2, 'triangle', 0.12);
export const playFinish = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3));
