// Studio Neural Voice MP3 player (en-US-JennyNeural) + Upgraded Natural Web Speech fallback + Web Audio SFX
import { AUDIO_MANIFEST } from '../data/audioManifest';

let audioCtx: AudioContext | null = null;
let preferredVoice: SpeechSynthesisVoice | null = null;
let activeAudioEl: HTMLAudioElement | null = null;
let playbackToken = 0;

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

const ROBOTIC_VOICE_BLOCKLIST = [
  'albert', 'bad news', 'bahh', 'bells', 'boing', 'bubbles', 'cellos', 'eddy',
  'flo', 'fred', 'good news', 'grandma', 'grandpa', 'jester', 'junior', 'kathy',
  'organ', 'ralph', 'reed', 'rocko', 'superstar', 'trinoids', 'whisper', 'wobble',
  'zarvox', 'espeak', 'compact',
];

function scoreVoice(v: SpeechSynthesisVoice): number {
  if (!v.lang.toLowerCase().startsWith('en')) return -100;
  const name = v.name.toLowerCase();
  if (ROBOTIC_VOICE_BLOCKLIST.some((b) => name.includes(b))) return -50;
  let score = 0;
  if (name.includes('natural') || name.includes('neural')) score += 50;
  if (name.includes('online')) score += 25;
  if (name.includes('premium') || name.includes('enhanced') || name.includes('siri')) score += 45;
  if (name.includes('google us english') || name.includes('aria') || name.includes('jenny') || name.includes('ana')) score += 40;
  if (name.includes('zoe') || name.includes('ava') || name.includes('nicky')) score += 30;
  if (v.lang === 'en-US' || v.lang === 'en-CA') score += 10;
  return score;
}

function loadPreferredVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const sorted = [...voices].sort((a, b) => scoreVoice(b) - scoreVoice(a));
  return scoreVoice(sorted[0]) > -20 ? sorted[0] : null;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    preferredVoice = loadPreferredVoice();
  };
}

const PHONEME_SPEECH_MAP: Record<string, string> = {
  a: 'ah', e: 'eh', i: 'ih', o: 'aw', u: 'uh',
  b: 'buh', c: 'kuh', d: 'duh', f: 'fff', g: 'guh', h: 'huh', j: 'juh',
  k: 'kuh', l: 'lll', m: 'mmm', n: 'nnn', p: 'puh', q: 'kwuh', r: 'rrr',
  s: 'sss', t: 'tuh', v: 'vvv', w: 'wuh', x: 'ks', y: 'yuh', z: 'zzz',
  sh: 'shhh', ch: 'chuh', th: 'thhh', ck: 'kuh', ss: 'sss', ll: 'lll', ng: 'ng', wh: 'wuh',
};

function normText(t: string): string {
  return t.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function stopSpeaking(): void {
  playbackToken += 1;
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl.onended = null;
    activeAudioEl.onerror = null;
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

// Resolve text into a sequence of studio neural MP3 filenames if available!
function resolveNeuralClips(rawText: string): string[] | null {
  const n = normText(rawText);
  if (!n) return [];

  // 1. Exact direct match in manifest (covers all words, sentences, printing cues, comics, heggerty!)
  const exact = AUDIO_MANIFEST[`t:${n}`];
  if (exact) return [exact];

  // 2. Strip trailing punctuation and re-check
  const stripped = n.replace(/[.!?]+$/, '').trim();
  const strippedHit = AUDIO_MANIFEST[`t:${stripped}`];
  if (strippedHit) return [strippedHit];

  // 3. Compound patterns like "Goal! cat!", "Yes! dog!", "Super save! the!", "Awesome! pup!"
  const cheerPrefixes = ['goal!', 'yes!', 'great!', 'awesome!', 'super save!'];
  for (const prefix of cheerPrefixes) {
    if (n.startsWith(prefix + ' ')) {
      const rest = n.slice(prefix.length).replace(/[.!?]+$/, '').trim();
      const c1 = AUDIO_MANIFEST[`t:${prefix}`];
      const c2 = AUDIO_MANIFEST[`t:${rest}`];
      if (c1 && c2) return [c1, c2];
    }
  }

  // 4. "<word>. <sentence>" (used in Heart Words learn mode)
  const dotIdx = n.indexOf('. ');
  if (dotIdx > 0) {
    const first = n.slice(0, dotIdx).trim();
    const rest = n.slice(dotIdx + 2).trim();
    const c1 = AUDIO_MANIFEST[`t:${first}`];
    const c2 = AUDIO_MANIFEST[`t:${rest}`];
    if (c1 && c2) return [c1, c2];
  }

  // 5. Dynamic drill prompts -> stitch crisp neural intro + neural target word!
  const vowelMatch = n.match(/^which middle vowel makes the word ([a-z]+)\??$/);
  if (vowelMatch) {
    const c1 = AUDIO_MANIFEST['t:which middle vowel makes the word'];
    const c2 = AUDIO_MANIFEST[`t:${vowelMatch[1]}`];
    if (c1 && c2) return [c1, c2];
  }

  const stretchMatch = n.match(/^stretch the word ([a-z]+)!/);
  if (stretchMatch) {
    const c1 = AUDIO_MANIFEST['t:stretch the word'];
    const c2 = AUDIO_MANIFEST[`t:${stretchMatch[1]}`];
    if (c1 && c2) return [c1, c2];
  }

  const blockMatch = n.match(/^block the ball with the word:\s*([a-z']+)[!.]?$/);
  if (blockMatch) {
    const c1 = AUDIO_MANIFEST['t:block the ball with the word'];
    const c2 = AUDIO_MANIFEST[`t:${blockMatch[1]}`];
    if (c1 && c2) return [c1, c2];
  }

  const thatFindMatch = n.match(/^that is ([a-z']+)\.\s*find ([a-z']+)\.?$/);
  if (thatFindMatch) {
    const clips = [
      AUDIO_MANIFEST['t:that is'],
      AUDIO_MANIFEST[`t:${thatFindMatch[1]}`],
      AUDIO_MANIFEST['t:find'],
      AUDIO_MANIFEST[`t:${thatFindMatch[2]}`],
    ];
    if (clips.every(Boolean)) return clips;
  }

  return null;
}

function playClipSequence(files: string[], playbackRate: number, onEnd?: () => void, fallbackText?: string): void {
  const token = ++playbackToken;
  let i = 0;

  const playNext = () => {
    if (token !== playbackToken) return;
    if (i >= files.length) {
      activeAudioEl = null;
      onEnd?.();
      return;
    }
    const url = `./audio/${files[i]}`;
    i += 1;
    const audio = new Audio(url);
    audio.playbackRate = Math.min(1.22, Math.max(0.78, playbackRate));
    activeAudioEl = audio;
    audio.onended = () => {
      if (token === playbackToken) playNext();
    };
    audio.onerror = () => {
      if (token !== playbackToken) return;
      if (fallbackText) speakWithWebSpeech(fallbackText, 0.92, onEnd);
      else onEnd?.();
    };
    audio.play().catch(() => {
      if (token === playbackToken && fallbackText) {
        speakWithWebSpeech(fallbackText, 0.92, onEnd);
      }
    });
  };

  playNext();
}

function speakWithWebSpeech(text: string, rate = 0.92, onEnd?: () => void): void {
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
  // Keep pitch strictly natural (1.0) — raising pitch makes browser TTS sound robotic!
  utter.pitch = 1.0;
  if (onEnd) utter.onend = onEnd;
  window.speechSynthesis.speak(utter);
}

export function speakText(text: string, rate = 0.88, _pitch = 1.0, onEnd?: () => void): void {
  if (!text.trim()) {
    onEnd?.();
    return;
  }
  stopSpeaking();

  const clips = resolveNeuralClips(text);
  if (clips && clips.length > 0) {
    // Convert slider rate (0.72..1.05, default 0.88) into subtle playbackRate around 1.0
    const speed = rate / 0.88;
    playClipSequence(clips, speed, onEnd, text);
    return;
  }

  speakWithWebSpeech(text, Math.max(0.84, rate), onEnd);
}

export function speakPhoneme(phoneme: string, rate = 0.88): void {
  const key = phoneme.toLowerCase();
  const file = AUDIO_MANIFEST[`ph:${key}`];
  stopSpeaking();
  if (file) {
    playClipSequence([file], rate / 0.88, undefined, PHONEME_SPEECH_MAP[key] || key);
    return;
  }
  speakWithWebSpeech(PHONEME_SPEECH_MAP[key] || key, 0.85);
}

// Sequentially plays each crisp neural phoneme with visual highlight, then blends the whole word!
export function speakSegmentedWord(
  phonemes: string[],
  fullWord: string,
  onStep?: (index: number | 'blend' | null) => void,
  rate = 0.88
): () => void {
  let cancelled = false;
  stopSpeaking();

  const timers: number[] = [];
  const stepMs = 660;

  phonemes.forEach((p, idx) => {
    const t = window.setTimeout(() => {
      if (cancelled) return;
      onStep?.(idx);
      speakPhoneme(p, rate);
    }, idx * stepMs);
    timers.push(t);
  });

  if (fullWord) {
    const blendTimer = window.setTimeout(() => {
      if (cancelled) return;
      onStep?.('blend');
      speakText(fullWord, rate, 1.0, () => {
        if (!cancelled) onStep?.(null);
      });
    }, phonemes.length * stepMs + 220);
    timers.push(blendTimer);
  } else {
    const doneTimer = window.setTimeout(() => {
      if (!cancelled) onStep?.(null);
    }, phonemes.length * stepMs + 180);
    timers.push(doneTimer);
  }

  return () => {
    cancelled = true;
    timers.forEach((id) => window.clearTimeout(id));
    stopSpeaking();
    onStep?.(null);
  };
}

// Prefetch all studio neural voice MP3s into the browser's offline cache (for airplane mode!)
export async function prefetchAllVoicesForOffline(
  onProgress?: (loaded: number, total: number) => void
): Promise<number> {
  const files = Array.from(new Set(Object.values(AUDIO_MANIFEST)));
  let done = 0;
  const batchSize = 12;
  for (let i = 0; i < files.length; i += batchSize) {
    const slice = files.slice(i, i + batchSize);
    await Promise.all(
      slice.map((fn) =>
        fetch(`./audio/${fn}`)
          .then(() => {
            done += 1;
            onProgress?.(done, files.length);
          })
          .catch(() => {
            done += 1;
            onProgress?.(done, files.length);
          })
      )
    );
  }
  return done;
}

// Synthesized kid-friendly offline sound effects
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
  tone(523.25, 0, 0.14, 'triangle', 0.16);
  tone(659.25, 0.11, 0.14, 'triangle', 0.16);
  tone(783.99, 0.22, 0.16, 'triangle', 0.16);
  tone(1046.5, 0.34, 0.32, 'triangle', 0.18);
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
