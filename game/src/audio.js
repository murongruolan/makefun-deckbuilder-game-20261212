export function ringChime(k) {
  if (!enabled) return;
  try {
    context ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)();
    if (context.state === 'suspended') context.resume();
    const notes = { card: [440, 660], shield: [220, 330, 880], hit: [90, 55], gear: [180, 240, 160],
      syzygy: [261.63, 329.63, 392, 523.25], victory: [392, 493.88, 587.33, 783.99], forge: [330, 660, 990], relic: [523, 784], deny: [110] }[k] || [330];
    notes.forEach((f, i) => {
      const o = context.createOscillator();
      const g = context.createGain();
      const t = context.currentTime + i * (k === 'syzygy' ? .035 : .045);
      o.type = ['hit', 'gear'].includes(k) ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * .75, t + .22);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.055 / notes.length, t + .008);
      g.gain.exponentialRampToValueAtTime(.0001, t + (k === 'syzygy' ? 1.15 : .28));
      o.connect(g); g.connect(context.destination); o.start(t); o.stop(t + 1.2);
    });
  } catch { enabled = false; }
}

let context;
let enabled = true;

export function toggleAudio() {
  enabled = !enabled;
  if (enabled) ringChime('card');
  return enabled;
}
