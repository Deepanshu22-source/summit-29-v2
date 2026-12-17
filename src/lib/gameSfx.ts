'use client';

let audioCtx: AudioContext | null = null;

function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  type: OscillatorType = 'square',
  gainPeak = 0.06
) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime + startOffsetSec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export function isSfxMuted(): boolean {
  if (typeof window === 'undefined') return false;
  return window.localStorage.getItem('summit29.sfx.muted') === '1';
}

export function setSfxMuted(muted: boolean): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem('summit29.sfx.muted', muted ? '1' : '0');
}

export function playClickSfx() {
  if (isSfxMuted()) return;
  playTone(540, 0, 0.045, 'square', 0.035);
}

export function playTravelSfx() {
  if (isSfxMuted()) return;
  playTone(440, 0, 0.06, 'triangle', 0.05);
  playTone(660, 0.05, 0.08, 'triangle', 0.05);
}

export function playQuestClearSfx() {
  if (isSfxMuted()) return;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
  notes.forEach((n, idx) => {
    playTone(n, idx * 0.075, 0.14, 'square', 0.055);
  });
}

export function playBossVictorySfx() {
  if (isSfxMuted()) return;
  const fanfare = [
    { f: 523.25, t: 0, d: 0.11 },
    { f: 523.25, t: 0.12, d: 0.11 },
    { f: 523.25, t: 0.24, d: 0.11 },
    { f: 659.25, t: 0.36, d: 0.18 },
    { f: 783.99, t: 0.56, d: 0.18 },
    { f: 1046.5, t: 0.76, d: 0.35 },
  ];
  fanfare.forEach((n) => playTone(n.f, n.t, n.d, 'square', 0.065));
}

export function playDamageSfx() {
  if (isSfxMuted()) return;
  playTone(185, 0, 0.11, 'sawtooth', 0.05);
  playTone(138, 0.09, 0.16, 'sawtooth', 0.05);
}

export function spawnPixelConfetti() {
  if (typeof document === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.inset = '0';
  container.style.pointerEvents = 'none';
  container.style.zIndex = '9999';
  container.style.overflow = 'hidden';

  const palette = ['#ffcf56', '#0b6b58', '#ff6b6b', '#4ecdc4', '#a6e22e', '#f78fb3'];

  for (let i = 0; i < 44; i++) {
    const p = document.createElement('div');
    const size = 8 + (i % 3) * 3;
    p.style.position = 'absolute';
    p.style.left = `${Math.random() * 100}%`;
    p.style.top = '-16px';
    p.style.width = `${size}px`;
    p.style.height = `${size}px`;
    p.style.backgroundColor = palette[i % palette.length];
    p.style.border = '1.5px solid #142e32';
    const dur = 1.4 + Math.random() * 1.1;
    const delay = Math.random() * 0.35;
    const drift = (Math.random() - 0.5) * 180;
    p.animate(
      [
        { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
        {
          transform: `translate(${drift}px, 102vh) rotate(${360 + Math.round(Math.random() * 360)}deg)`,
          opacity: 0.85,
        },
      ],
      {
        duration: dur * 1000,
        delay: delay * 1000,
        easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
        fill: 'forwards',
      }
    );
    container.appendChild(p);
  }

  document.body.appendChild(container);
  window.setTimeout(() => container.remove(), 3000);
}
