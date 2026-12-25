import React, { useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, Save, Trash2, Sparkles, BookOpen } from 'lucide-react';
import { SENTENCE_FRAMES, COMIC_STAMPS } from '../data/comics';
import { LearnerProfile, SavedComicPage } from '../engine/adaptive';
import { speakText, playGoalSound, playPop } from '../engine/audio';
import { CoachBubble } from './SupaPupMascot';

interface ComicWriterStationProps {
  profile: LearnerProfile;
  onSaveComic: (page: SavedComicPage) => void;
  onBack: () => void;
}

const PEN_COLORS = ['#0f172a', '#ef4444', '#2563eb', '#16a34a', '#f59e0b', '#9333ea'];

export const ComicWriterStation: React.FC<ComicWriterStationProps> = ({
  profile,
  onSaveComic,
  onBack,
}) => {
  const [view, setView] = useState<'create' | 'gallery'>('create');
  const [sentence, setSentence] = useState('I like ');
  const [activeFrameId, setActiveFrameId] = useState('f1');
  const [penColor, setPenColor] = useState('#2563eb');
  const [stamps, setStamps] = useState<Array<{ emoji: string; x: number; y: number }>>([
    { emoji: '🐶', x: 30, y: 55 },
    { emoji: '⚽', x: 68, y: 65 },
  ]);
  const [savedNotice, setSavedNotice] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  // Initialize crisp white comic drawing canvas
  useEffect(() => {
    if (view !== 'create') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (canvas.width === 0 || canvas.width === 300) {
      canvas.width = 640;
      canvas.height = 300;
      ctx.fillStyle = '#fefce8';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }, [view]);

  const getCanvasXY = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const ctx = canvas.getContext('2d')!;
    const { x, y } = getCanvasXY(e);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d')!;
    const { x, y } = getCanvasXY(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endDraw = () => {
    drawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fefce8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setStamps([]);
    playPop(profile.soundEnabled);
  };

  const addStamp = (emoji: string) => {
    playPop(profile.soundEnabled);
    setStamps((prev) => [
      ...prev,
      { emoji, x: 18 + Math.random() * 64, y: 24 + Math.random() * 54 },
    ]);
  };

  const appendWord = (word: string) => {
    playPop(profile.soundEnabled);
    speakText(word, profile.speechRate);
    setSentence((prev) => {
      const trimmed = prev.trimEnd();
      if (!trimmed) return word + ' ';
      return `${trimmed} ${word} `;
    });
  };

  // Real-time Grade 1 BC Writing Checklist (directly from Iliya's report card!)
  const trimmed = sentence.trim();
  const words = trimmed ? trimmed.split(/\s+/) : [];
  const startsWithCapital = trimmed.length > 0 && /^[A-Z]/.test(trimmed);
  // Check lowercase throughout (allow capital "I" and proper names like "Dogman", "Supa", "Pup", "Iliya")
  const allowedCaps = new Set(['I', 'Dogman', 'Dog', 'Man', 'Supa', 'Pup', 'Iliya', 'Mom', 'Dad']);
  const lowercaseInsideOk =
    words.length > 0 &&
    words.every((w, i) => {
      const clean = w.replace(/[^a-zA-Z]/g, '');
      if (!clean) return true;
      if (i === 0) return clean.slice(1) === clean.slice(1).toLowerCase();
      if (allowedCaps.has(clean)) return true;
      return clean === clean.toLowerCase();
    });
  const hasFingerSpaces = words.length >= 2 && sentence.includes(' ');
  const hasStoryLength = words.length >= 3;
  const hasPunctuation = /[.!?]$/.test(trimmed);

  const checksPassed = [
    startsWithCapital && lowercaseInsideOk,
    hasFingerSpaces,
    hasStoryLength,
    hasPunctuation,
  ].filter(Boolean).length;

  const activeFrame = SENTENCE_FRAMES.find((f) => f.id === activeFrameId) || SENTENCE_FRAMES[0];

  const handleSave = () => {
    if (!trimmed) return;
    const canvas = canvasRef.current;
    const drawingDataUrl = canvas ? canvas.toDataURL('image/png') : '';
    const page: SavedComicPage = {
      id: `comic-${Date.now()}`,
      createdAt: Date.now(),
      sentence: trimmed,
      drawingDataUrl,
      stamps,
      checksPassed,
    };
    onSaveComic(page);
    playGoalSound(profile.soundEnabled);
    confetti({ particleCount: 80, spread: 80, origin: { y: 0.6 } });
    speakText(`Awesome author Iliya! ${trimmed}`, profile.speechRate);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  if (view === 'gallery') {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black text-slate-900">📚 Iliya&apos;s Comic Book Collection</h2>
          <button
            type="button"
            onClick={() => setView('create')}
            className="comic-btn bg-yellow-300 px-4 py-2 text-sm"
          >
            ✏️ Make New Comic!
          </button>
        </div>

        {profile.savedComics.length === 0 ? (
          <div className="comic-card p-8 text-center space-y-3">
            <div className="text-5xl">🎨📖</div>
            <p className="text-lg font-extrabold text-slate-700">
              No comic pages saved yet! Draw a bright picture and write your first sentence!
            </p>
            <button
              type="button"
              onClick={() => setView('create')}
              className="comic-btn bg-emerald-400 px-5 py-2.5 text-base"
            >
              Start Drawing! ✏️
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {profile.savedComics.map((page) => (
              <div key={page.id} className="comic-card overflow-hidden">
                <div className="relative bg-amber-50 h-40 border-b-[3px] border-slate-900 overflow-hidden">
                  {page.drawingDataUrl && (
                    <img src={page.drawingDataUrl} alt={page.sentence} className="w-full h-full object-cover" />
                  )}
                  {page.stamps.map((s, i) => (
                    <span
                      key={i}
                      style={{ left: `${s.x}%`, top: `${s.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 text-3xl pointer-events-none"
                    >
                      {s.emoji}
                    </span>
                  ))}
                </div>
                <div className="p-4 bg-white flex items-center justify-between gap-2">
                  <p className="text-lg font-black literacy-text text-slate-900">{page.sentence}</p>
                  <button
                    type="button"
                    onClick={() => speakText(page.sentence, profile.speechRate)}
                    className="comic-btn bg-sky-200 p-2 shrink-0"
                    title="Read aloud"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs sm:text-sm font-black bg-purple-200 border-2 border-slate-900 px-3 py-1 rounded-full">
          🎨 Author&apos;s Comic Studio
        </span>
        <button
          type="button"
          onClick={() => setView('gallery')}
          className="comic-btn bg-white px-3.5 py-1.5 text-xs sm:text-sm flex items-center gap-1.5"
        >
          <BookOpen className="w-4 h-4" /> My Comics ({profile.savedComics.length})
        </button>
      </div>

      <CoachBubble
        mood={checksPassed === 4 ? 'goal' : 'happy'}
        accessory={profile.equippedAccessory}
        onSpeak={() =>
          speakText(
            'Draw a bright comic picture, then write a sentence with a capital letter, finger spaces, and a period!',
            profile.speechRate
          )
        }
        message={
          savedNotice
            ? 'POW!! Comic saved to your collection! You are a real Grade 1 Author!'
            : checksPassed === 4
            ? '4 out of 4 Pro Checks!! Tap "Save Comic Page" to add it to your comic book!'
            : '1) Draw & stamp a comic scene! 2) Write your sentence with finger spaces and a period!'
        }
      />

      {/* Step 1: Comic Panel Picture Canvas + Stamps */}
      <div className="comic-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {PEN_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setPenColor(c)}
                style={{ backgroundColor: c }}
                className={`w-7 h-7 rounded-full border-2 border-slate-900 ${
                  penColor === c ? 'scale-125 ring-2 ring-yellow-400' : ''
                }`}
                aria-label={`Color ${c}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={clearCanvas}
            className="comic-btn bg-slate-100 px-3 py-1 text-xs flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear Art
          </button>
        </div>

        <div className="relative border-[3px] border-slate-900 rounded-2xl overflow-hidden bg-amber-50">
          <canvas
            ref={canvasRef}
            onPointerDown={startDraw}
            onPointerMove={moveDraw}
            onPointerUp={endDraw}
            onPointerCancel={endDraw}
            className="w-full h-[180px] sm:h-[210px] block cursor-crosshair"
            style={{ touchAction: 'none' }}
          />
          {stamps.map((s, i) => (
            <span
              key={i}
              style={{ left: `${s.x}%`, top: `${s.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 text-4xl sm:text-5xl pointer-events-none select-none drop-shadow"
            >
              {s.emoji}
            </span>
          ))}
        </div>

        {/* Fun Comic Stamps Row */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <span className="text-[11px] font-black text-slate-500 uppercase shrink-0 mr-1">Stamps:</span>
          {COMIC_STAMPS.map((st) => (
            <button
              key={st.label}
              type="button"
              onClick={() => addStamp(st.emoji)}
              className="comic-btn bg-amber-50 hover:bg-yellow-200 px-2.5 py-1 text-xl shrink-0"
              title={`Add ${st.label}`}
            >
              {st.emoji}
            </button>
          ))}
        </div>
      </div>

      {/* Step 2: Sentence Frames + Finger-Space Visual Editor */}
      <div className="comic-card p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <span className="text-[11px] font-black text-slate-500 uppercase shrink-0">Sentence Frame:</span>
          {SENTENCE_FRAMES.map((frame) => (
            <button
              key={frame.id}
              type="button"
              onClick={() => {
                setActiveFrameId(frame.id);
                setSentence(frame.starter ? frame.starter + ' ' : '');
                playPop(profile.soundEnabled);
              }}
              className={`text-xs font-black px-3 py-1.5 rounded-full border-2 border-slate-900 whitespace-nowrap ${
                activeFrameId === frame.id ? 'bg-yellow-300' : 'bg-white'
              }`}
            >
              {frame.label}
            </button>
          ))}
        </div>

        {/* Visual Finger-Space Preview Strip! */}
        <div className="bg-sky-50 border-2 border-slate-900 rounded-2xl p-3 flex flex-wrap items-center gap-1 min-h-[54px]">
          {words.length === 0 ? (
            <span className="text-sm font-bold text-slate-400">Your sentence will show finger spaces here!</span>
          ) : (
            words.map((w, i) => (
              <React.Fragment key={i}>
                <span className="text-xl sm:text-2xl font-black literacy-text bg-white border-2 border-slate-900 px-2.5 py-0.5 rounded-xl">
                  {w}
                </span>
                {i < words.length - 1 && (
                  <span className="text-base px-0.5 select-none" title="Finger Space!">
                    👆
                  </span>
                )}
              </React.Fragment>
            ))
          )}
        </div>

        {/* Text Input + Giant Finger Space & Punctuation Buttons */}
        <div className="space-y-2.5">
          <input
            type="text"
            value={sentence}
            onChange={(e) => setSentence(e.target.value)}
            placeholder="Write your comic sentence here..."
            className="w-full text-xl sm:text-2xl font-black literacy-text px-4 py-3 rounded-2xl border-[3px] border-slate-900 bg-white focus:outline-none focus:ring-4 focus:ring-yellow-300"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                playPop(profile.soundEnabled);
                setSentence((prev) => (prev.endsWith(' ') ? prev : prev + ' '));
              }}
              className="comic-btn bg-amber-300 px-4 py-2 text-sm flex items-center gap-1"
            >
              👆 Finger Space
            </button>
            <button
              type="button"
              onClick={() => {
                playPop(profile.soundEnabled);
                setSentence((prev) => prev.trimEnd().replace(/[.!?]+$/, '') + '.');
              }}
              className="comic-btn bg-rose-200 px-3.5 py-2 text-sm"
            >
              . Period
            </button>
            <button
              type="button"
              onClick={() => {
                playPop(profile.soundEnabled);
                setSentence((prev) => prev.trimEnd().replace(/[.!?]+$/, '') + '!');
              }}
              className="comic-btn bg-yellow-300 px-3.5 py-2 text-sm"
            >
              ! Wow!
            </button>
            <button
              type="button"
              onClick={() => speakText(sentence || 'Write your sentence first!', profile.speechRate)}
              className="comic-btn bg-sky-300 px-3.5 py-2 text-sm flex items-center gap-1"
            >
              <Volume2 className="w-4 h-4" /> Read Aloud
            </button>
          </div>
        </div>

        {/* Helpful Word Bank (Familiar words like Dogman, soccer, CVC words!) */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-black uppercase text-slate-500 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Tap a Word Helper (or stretch your own sounds!):
          </span>
          <div className="flex flex-wrap gap-1.5">
            {Array.from(new Set([...activeFrame.suggestions, ...profile.customWords])).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => appendWord(w)}
                className="text-sm font-black literacy-text bg-amber-50 hover:bg-yellow-200 border-2 border-slate-900 rounded-xl px-3 py-1"
              >
                {w}
              </button>
            ))}
          </div>
        </div>

        {/* Grade 1 Writer's Pro Checklist (Exact Report Card Goals!) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          {[
            { ok: startsWithCapital && lowercaseInsideOk, label: 'Capital first + lowercase' },
            { ok: hasFingerSpaces, label: '👆 Finger spaces' },
            { ok: hasStoryLength, label: '🗣️ 3+ words' },
            { ok: hasPunctuation, label: '🛑 . or ! at end' },
          ].map((item) => (
            <div
              key={item.label}
              className={`px-2.5 py-2 rounded-xl border-2 border-slate-900 text-xs font-black flex items-center gap-1.5 ${
                item.ok ? 'bg-emerald-300' : 'bg-slate-100 text-slate-500'
              }`}
            >
              <span>{item.ok ? '⭐' : '○'}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap justify-between items-center gap-3 pt-1">
          <button type="button" onClick={onBack} className="comic-btn bg-white px-4 py-2.5 text-sm">
            Back to HQ 🏟️
          </button>
          <button
            type="button"
            disabled={!trimmed}
            onClick={handleSave}
            className={`comic-btn px-6 py-3 text-base flex items-center gap-2 ${
              !trimmed ? 'bg-slate-200 text-slate-500' : 'bg-emerald-400 text-slate-900'
            }`}
          >
            <Save className="w-5 h-5" /> Save Comic Page! 💥
          </button>
        </div>
      </div>
    </div>
  );
};
