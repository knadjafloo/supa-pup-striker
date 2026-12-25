import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, Sparkles, ArrowRight, RotateCcw } from 'lucide-react';
import { HeggertyDrill, PHONICS_WORDS, PhonicsWord } from '../data/phonics';
import { LearnerProfile, selectAdaptiveHeggertyQueue, selectAdaptivePhonicsQueue } from '../engine/adaptive';
import {
  speakText,
  speakPhoneme,
  speakSegmentedWord,
  playGoalSound,
  playGentleNudge,
  playPop,
  playKickSound,
} from '../engine/audio';
import { CoachBubble } from './SupaPupMascot';

interface SoundEarsStationProps {
  profile: LearnerProfile;
  onAttempt: (skillKey: string, correct: boolean, usedHint: boolean, extraTag?: string) => void;
  onCompleteSession: () => void;
  onBack: () => void;
}

type RoundItem =
  | { kind: 'heggerty'; drill: HeggertyDrill }
  | { kind: 'elkonin'; word: PhonicsWord };

export const SoundEarsStation: React.FC<SoundEarsStationProps> = ({
  profile,
  onAttempt,
  onCompleteSession,
  onBack,
}) => {
  // Build a balanced 5-round Heggerty + Elkonin sound-stretching workout
  const rounds = useMemo<RoundItem[]>(() => {
    const drills = selectAdaptiveHeggertyQueue(profile, 3);
    const words = selectAdaptivePhonicsQueue(profile, 2).filter((w) => w.phonemes.length === 3);
    const list: RoundItem[] = [
      { kind: 'heggerty', drill: drills[0] },
      ...(words[0] ? [{ kind: 'elkonin' as const, word: words[0] }] : []),
      ...(drills[1] ? [{ kind: 'heggerty' as const, drill: drills[1] }] : []),
      ...(words[1] ? [{ kind: 'elkonin' as const, word: words[1] }] : []),
      ...(drills[2] ? [{ kind: 'heggerty' as const, drill: drills[2] }] : []),
    ];
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [idx, setIdx] = useState(0);
  const [activeSoundIdx, setActiveSoundIdx] = useState<number | 'blend' | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [usedHint, setUsedHint] = useState(false);
  const [done, setDone] = useState(false);

  // Elkonin box state
  const [elkoninSlots, setElkoninSlots] = useState<Array<string | null>>([null, null, null]);
  const [elkoninTiles, setElkoninTiles] = useState<string[]>([]);

  const current = rounds[idx];

  useEffect(() => {
    setFeedback(null);
    setUsedHint(false);
    setActiveSoundIdx(null);

    if (!current) return;
    if (current.kind === 'heggerty') {
      const d = current.drill;
      if (d.type === 'blend' && d.phonemes) {
        const stop = speakSegmentedWord(d.phonemes, '', (step) => {
          if (step !== 'blend') setActiveSoundIdx(step);
        }, profile.speechRate);
        return stop;
      } else {
        speakText(d.spokenPrompt, profile.speechRate);
      }
    } else {
      // Prepare Elkonin sound boxes + 3 distractor letters
      const w = current.word;
      setElkoninSlots(Array(w.phonemes.length).fill(null));
      const extraPool = ['a', 'e', 'i', 'o', 'u', 'm', 's', 't', 'p', 'b', 'd', 'n', 'r', 'g', 'h'];
      const extras = extraPool
        .filter((ch) => !w.phonemes.includes(ch))
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      setElkoninTiles([...w.phonemes, ...extras].sort(() => Math.random() - 0.5));
      speakText(`Stretch the word ${w.word}! Put each sound in a soccer box.`, profile.speechRate);
    }
  }, [idx, current, profile.speechRate]);

  const handlePlayAudio = () => {
    if (!current) return;
    playPop(profile.soundEnabled);
    if (current.kind === 'heggerty') {
      const d = current.drill;
      if (d.type === 'blend' && d.phonemes) {
        speakSegmentedWord(d.phonemes, '', (s) => {
          if (s !== 'blend') setActiveSoundIdx(s);
        }, profile.speechRate);
      } else {
        speakText(d.spokenPrompt, profile.speechRate);
      }
    } else {
      speakSegmentedWord(current.word.phonemes, current.word.word, setActiveSoundIdx, profile.speechRate);
      setUsedHint(true);
    }
  };

  const handleHeggertyChoice = (choice: string) => {
    if (!current || current.kind !== 'heggerty' || feedback?.ok) return;
    const d = current.drill;
    const isCorrect = choice.toLowerCase() === d.answer.toLowerCase();

    if (isCorrect) {
      playGoalSound(profile.soundEnabled);
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
      setFeedback({ ok: true, msg: `SUPER EARS! ${d.teachingTip}` });
      speakText(`Yes! ${d.answer}!`, profile.speechRate);
      onAttempt(`heggerty:${d.id}`, true, usedHint);
    } else {
      playGentleNudge(profile.soundEnabled);
      setUsedHint(true);
      setFeedback({ ok: false, msg: `Almost! Listen close: ${d.teachingTip}` });
      onAttempt(`heggerty:${d.id}`, false, true);
      if (d.phonemes) {
        speakSegmentedWord(d.phonemes, d.answer, setActiveSoundIdx, profile.speechRate * 0.9);
      } else {
        speakText(d.teachingTip, profile.speechRate);
      }
    }
  };

  const handleElkoninTileTap = (letter: string) => {
    if (!current || current.kind !== 'elkonin' || feedback?.ok) return;
    const nextSlot = elkoninSlots.findIndex((s) => s === null);
    if (nextSlot === -1) return;

    playKickSound(profile.soundEnabled);
    speakPhoneme(letter, profile.speechRate);
    const updated = [...elkoninSlots];
    updated[nextSlot] = letter;
    setElkoninSlots(updated);

    // Check once all boxes are filled!
    if (updated.every((s) => s !== null)) {
      const built = updated.join('');
      const target = current.word.phonemes.join('');
      if (built === target) {
        playGoalSound(profile.soundEnabled);
        confetti({ particleCount: 45, spread: 65, origin: { y: 0.7 } });
        setFeedback({
          ok: true,
          msg: `GOAL! You stretched "${current.word.word}" into ${current.word.phonemes.map((p) => `/${p}/`).join(' • ')}!`,
        });
        speakText(`Awesome! ${current.word.word}!`, profile.speechRate);
        onAttempt(`phonics:${current.word.word}`, true, usedHint, `vowel:${current.word.vowel}`);
      } else {
        playGentleNudge(profile.soundEnabled);
        setUsedHint(true);
        setFeedback({
          ok: false,
          msg: `Good try! Let's tap the boxes and stretch "${current.word.word}" slowly together!`,
        });
        onAttempt(`phonics:${current.word.word}`, false, true, `vowel:${current.word.vowel}`);
        speakSegmentedWord(current.word.phonemes, current.word.word, setActiveSoundIdx, profile.speechRate * 0.88);
        window.setTimeout(() => {
          setElkoninSlots(Array(current.word.phonemes.length).fill(null));
        }, 1200);
      }
    }
  };

  const handleClearSlot = (slotIdx: number) => {
    if (feedback?.ok) return;
    playPop(profile.soundEnabled);
    const updated = [...elkoninSlots];
    updated[slotIdx] = null;
    setElkoninSlots(updated);
  };

  const handleNext = () => {
    playPop(profile.soundEnabled);
    if (idx + 1 >= rounds.length) {
      setDone(true);
      onCompleteSession();
      confetti({ particleCount: 90, spread: 85, origin: { y: 0.6 } });
      speakText('Warm-up complete! Your sound ears are ready to score goals!', profile.speechRate);
    } else {
      setIdx(idx + 1);
    }
  };

  if (done) {
    return (
      <div className="max-w-xl mx-auto text-center space-y-5 animate-pop">
        <div className="comic-card p-6 bg-gradient-to-b from-yellow-100 to-amber-50">
          <div className="text-6xl mb-2">🎧⚽🏆</div>
          <h2 className="text-3xl font-black text-slate-900">SUPER SOUND EARS!</h2>
          <p className="text-lg font-bold text-slate-700 mt-2">
            You blended and stretched sounds just like in Ms. Smith&apos;s reading club!
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={onBack} className="comic-btn bg-emerald-400 text-slate-900 px-6 py-3.5 text-lg">
              Back to Soccer HQ 🏟️
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Progress Dots */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-black bg-sky-200 border-2 border-slate-900 px-3 py-1 rounded-full">
          🎧 Heggerty Sound Warm-Up
        </span>
        <div className="flex items-center gap-1.5">
          {rounds.map((_, i) => (
            <div
              key={i}
              className={`w-7 h-7 rounded-full border-2 border-slate-900 flex items-center justify-center text-xs font-black ${
                i < idx ? 'bg-emerald-400' : i === idx ? 'bg-yellow-300 scale-110' : 'bg-white'
              }`}
            >
              {i < idx ? '⚽' : i + 1}
            </div>
          ))}
        </div>
      </div>

      {/* Coach Bubble */}
      <CoachBubble
        mood={feedback ? (feedback.ok ? 'goal' : 'think') : 'coach'}
        accessory={profile.equippedAccessory}
        onSpeak={handlePlayAudio}
        message={
          feedback
            ? feedback.msg
            : current.kind === 'heggerty'
            ? current.drill.prompt
            : `Stretch "${current.word.word}" like rubber band! Tap the sounds into the 3 boxes!`
        }
      />

      {/* Active Drill Card */}
      <div className="comic-card p-5 sm:p-6 space-y-5">
        {current.kind === 'heggerty' ? (
          <>
            {/* Audio Play + Visual Sound Balls */}
            <div className="flex flex-col items-center gap-4">
              {current.drill.type === 'blend' && current.drill.phonemes ? (
                <div className="flex items-center gap-3 sm:gap-5">
                  {current.drill.phonemes.map((p, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setActiveSoundIdx(i);
                        speakPhoneme(p, profile.speechRate);
                      }}
                      className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full border-[3px] border-slate-900 shadow-comic flex flex-col items-center justify-center transition-transform ${
                        activeSoundIdx === i ? 'bg-yellow-300 scale-110' : 'bg-sky-100 hover:bg-sky-200'
                      }`}
                    >
                      <span className="text-2xl">⚽</span>
                      <span className="text-xs font-black text-slate-700">Sound {i + 1}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-6xl sm:text-7xl bg-amber-100 border-[3px] border-slate-900 rounded-3xl px-8 py-4 shadow-comic-sm">
                  {current.drill.answerEmoji}
                </div>
              )}

              <button
                type="button"
                onClick={handlePlayAudio}
                className="comic-btn bg-sky-400 text-slate-900 px-5 py-2.5 flex items-center gap-2 text-base"
              >
                <Volume2 className="w-5 h-5" />
                Hear Sounds Again
              </button>
            </div>

            {/* Answer Options */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              {current.drill.options.map((opt) => {
                const isAnswer = opt.label === current.drill.answer;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => handleHeggertyChoice(opt.label)}
                    className={`comic-btn p-4 flex flex-col items-center justify-center gap-1.5 min-h-[104px] ${
                      feedback?.ok && isAnswer
                        ? 'bg-emerald-300 scale-105'
                        : 'bg-white hover:bg-yellow-50'
                    }`}
                  >
                    {opt.emoji && <span className="text-4xl">{opt.emoji}</span>}
                    <span className="text-2xl sm:text-3xl font-black literacy-text text-slate-900">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          /* ELKONIN SOUND BOXES (Stretching words for writing!) */
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <div className="text-6xl bg-yellow-100 border-[3px] border-slate-900 rounded-3xl px-6 py-3 shadow-comic-sm">
                {current.word.emoji}
              </div>
              <div className="text-center sm:text-left space-y-2">
                <p className="text-sm font-black text-slate-600 uppercase">Picture Clue</p>
                <p className="text-base font-bold text-slate-800">{current.word.clue}</p>
                <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                  <button
                    type="button"
                    onClick={() => speakText(current.word.word, profile.speechRate)}
                    className="comic-btn bg-sky-300 px-4 py-1.5 text-sm flex items-center gap-1.5"
                  >
                    <Volume2 className="w-4 h-4" /> Say Word
                  </button>
                  <button
                    type="button"
                    onClick={handlePlayAudio}
                    className="comic-btn bg-amber-300 px-4 py-1.5 text-sm flex items-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" /> Stretch Sounds
                  </button>
                </div>
              </div>
            </div>

            {/* 3 Elkonin Sound Boxes */}
            <div className="flex items-center justify-center gap-3 sm:gap-4">
              {elkoninSlots.map((val, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => (val ? handleClearSlot(i) : speakPhoneme(current.word.phonemes[i], profile.speechRate))}
                  className={`w-20 h-24 sm:w-24 sm:h-28 rounded-2xl border-[3px] border-slate-900 flex flex-col items-center justify-center transition-all ${
                    activeSoundIdx === i
                      ? 'bg-yellow-300 scale-105 shadow-comic'
                      : val
                      ? 'bg-emerald-200 shadow-comic'
                      : 'bg-slate-50 border-dashed'
                  }`}
                >
                  <span className="text-4xl sm:text-5xl font-black literacy-text text-slate-900">
                    {val || '?'}
                  </span>
                  <span className="text-[11px] font-black text-slate-500 mt-1">
                    {i === 0 ? 'First' : i === 1 ? 'Middle' : 'Last'}
                  </span>
                </button>
              ))}
            </div>

            {/* Letter Sound Tiles */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              {elkoninTiles.map((tile, tIdx) => (
                <button
                  key={`${tile}-${tIdx}`}
                  type="button"
                  onClick={() => handleElkoninTileTap(tile)}
                  className="comic-btn bg-white hover:bg-yellow-200 w-16 h-16 sm:w-18 sm:h-18 text-3xl font-black literacy-text flex items-center justify-center"
                >
                  {tile}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setElkoninSlots(Array(current.word.phonemes.length).fill(null))}
                className="comic-btn bg-slate-200 px-3 h-16 flex items-center gap-1 text-sm font-black"
                title="Clear boxes"
              >
                <RotateCcw className="w-4 h-4" /> Clear
              </button>
            </div>
          </div>
        )}

        {/* Skip or Next Controls (always allow bypassing so Iliya never gets stuck!) */}
        <div className="pt-2 flex items-center justify-between gap-2">
          {!feedback?.ok ? (
            <button
              type="button"
              onClick={handleNext}
              className="comic-btn bg-slate-100 text-slate-700 px-4 py-2 text-sm ml-auto"
            >
              Skip This One ⏭️
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="comic-btn bg-emerald-400 text-slate-900 px-6 py-3 text-lg flex items-center gap-2 animate-pop ml-auto"
            >
              {idx + 1 >= rounds.length ? 'Finish Warm-Up! 🏆' : 'Next Sound!'}
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
