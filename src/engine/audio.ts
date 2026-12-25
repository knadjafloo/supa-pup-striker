// Offline-first Web Speech API + Web Audio API phonics & sound effects engine

let audioCtx: AudioContext | null = null;
let preferredVoice: SpeechSynthesisVoice | null = null;

function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function loadPreferredVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  // Prefer crisp natural North American / English voices on iOS, macOS, Android, Chrome
  const priorityNames = ['Samantha', 'Karen', 'Alex', 'Google US English', 'Ava', 'Nicky', 'Aaron'];
  for (const name of priorityNames) {
    const found = voices.find((v) => v.name.includes(name) && v.lang.startsWith('en'));
    if (found) return found;
  }
  return voices.find((v) => v.lang === 'en-US' || v.lang === 'en-CA') || voices.find((v) => v.lang.startsWith('en')) || null;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    preferredVoice = loadPreferredVoice();
  };
}

// Carefully tuned phonetic text so SpeechSynthesis speaks crisp letter SOUNDS (not letter names!)
const PHONEME_SPEECH_MAP: Record<string, string> = {
  a: 'ah',
  e: 'eh',
  i: 'ih',
  o: 'aw',
  u: 'uh',
  b: 'buh',
  c: 'kuh',
  d: 'duh',
  f: 'fff',
  g: 'guh',
  h: 'huh',
  j: 'juh',
  k: 'kuh',
  l: 'lll',
  m: 'mmm',
  n: 'nnn',
  p: 'puh',
  q: 'kwuh',
  r: 'rrr',
  s: 'sss',
  t: 'tuh',
  v: 'vvv',
  w: 'wuh',
  x: 'ks',
  y: 'yuh',
  z: 'zzz',
  sh: 'shhh',
  ch: 'chuh',
  th: 'thhh',
  ck: 'kuh',
  ss: 'sss',
  ll: 'lll',
  ng: 'ng',
  wh: 'wuh',
};

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(text: string, rate = 0.88, pitch = 1.05, onEnd?: () => void): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  const voice = preferredVoice || loadPreferredVoice();
  if (voice) utter.voice = voice;
  utter.lang = 'en-US';
  utter.rate = rate;
  utter.pitch = pitch;
  if (onEnd) utter.onend = onEnd;
  window.speechSynthesis.speak(utter);
}

export function speakPhoneme(phoneme: string, rate = 0.82): void {
  const key = phoneme.toLowerCase();
  const phonetic = PHONEME_SPEECH_MAP[key] || key;
  speakText(phonetic, rate, 1.08);
}

// Sequentially speaks each phoneme with a visual callback, then blends the whole word!
export function speakSegmentedWord(
  phonemes: string[],
  fullWord: string,
  onStep?: (index: number | 'blend' | null) => void,
  rate = 0.85
): () => void {
  let cancelled = false;
  stopSpeaking();

  const timers: number[] = [];
  const stepMs = 680;

  phonemes.forEach((p, idx) => {
    const t = window.setTimeout(() => {
      if (cancelled) return;
      onStep?.(idx);
      speakPhoneme(p, rate * 0.95);
    }, idx * stepMs);
    timers.push(t);
  });

  const blendTimer = window.setTimeout(() => {
    if (cancelled) return;
    onStep?.('blend');
    speakText(fullWord, rate, 1.06, () => {
      if (!cancelled) onStep?.(null);
    });
  }, phonemes.length * stepMs + 220);
  timers.push(blendTimer);

  return () => {
    cancelled = true;
    timers.forEach((id) => window.clearTimeout(id));
    stopSpeaking();
    onStep?.(null);
  };
}

// Synthesized kid-friendly offline sound effects (no MP3 assets needed!)
function tone(freq: number, startOffset: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.14) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playGoalSound(enabled = true): void {
  if (!enabled) return;
  // Joyful ascending stadium fanfare!
  tone(523.25, 0, 0.14, 'triangle', 0.16); // C5
  tone(659.25, 0.11, 0.14, 'triangle', 0.16); // E5
  tone(783.99, 0.22, 0.16, 'triangle', 0.16); // G5
  tone(1046.5, 0.34, 0.32, 'triangle', 0.18); // C6
}

export function playKickSound(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(190, now);
  osc.frequency.exponentialRampToValueAtTime(52, now + 0.13);
  gain.gain.setValueAtTime(0.24, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.15);
}

export function playGentleNudge(enabled = true): void {
  if (!enabled) return;
  // Warm, friendly "boing" (never a harsh error buzzer!)
  tone(330, 0, 0.13, 'sine', 0.11);
  tone(293.66, 0.12, 0.18, 'sine', 0.1);
}

export function playPop(enabled = true): void {
  if (!enabled) return;
  tone(620, 0, 0.07, 'sine', 0.1);
}

export function playWhistle(enabled = true): void {
  if (!enabled) return;
  tone(2400, 0, 0.12, 'sine', 0.07);
  tone(2550, 0.14, 0.2, 'sine', 0.07);
}
