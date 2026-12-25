import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, HelpCircle, ArrowRight, Sparkles } from 'lucide-react';
import { PHONICS_WORDS, PhonicsWord, UFLI_LEVELS } from '../data/phonics';
import { LearnerProfile, selectAdaptivePhonicsQueue } from '../engine/adaptive';
import {
  speakText,
  speakPhoneme,
  speakSegmentedWord,
  playGoalSound,
  playGentleNudge,
  playKickSound,
  playPop,
} from '../engine/audio';
import { CoachBubble } from './SupaPupMascot';

interface PhonicsStrikerStationProps {
  profile: LearnerProfile;
  onAttempt: (skillKey: string, correct: boolean, usedHint: boolean, extraTag?: string) => void;
  onCompleteSession: () => void;
  onBack: () => void;
}

type DrillMode = 'decode-match' | 'vowel-spotlight';

export const PhonicsStrikerStation: React.FC<PhonicsStrikerStationProps> = ({
  profile,
  onAttempt,
  onCompleteSession,
  onBack,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null); // null = Adaptive Auto!
  const [sessionSeed, setSessionSeed] = useState(0);

  const queue = useMemo<PhonicsWord[]>(() => {
    return selectAdaptivePhonicsQueue(profile, 6, selectedLevel ?? undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLevel, sessionSeed]);

  const [idx, setIdx] = useState(0);
  const [activePhoneme, setActivePhoneme] = useState<number | 'blend' | null>(null);
  const [showSoundDots, setShowSoundDots] = useState(false);
  const [showClue, setShowClue] = useState(false);
  const [usedHint, setUsedHint] = useState(false);
  const [eliminated, setEliminated] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [done, setDone] = useState(false);

  const current = queue[idx];

  // Alternate: rounds 0,1,3,4 = Read & Match Goal; rounds 2,5 = Vowel Spotlight (fixes a/e/i/o/u confusions!)
  const mode: DrillMode =
    current && current.phonemes.length === 3 && current.vowel !== 'digraph' && (idx === 2 || idx === 5)
      ? 'vowel-spotlight'
      : 'decode-match';

  // Build 3 picture options for decode-match
  const matchOptions = useMemo(() => {
    if (!current) return [];
    const distractorObjs = current.distractors
      .map((dw) => PHONICS_WORDS.find((w) => w.word === dw))
      .filter((w): w is PhonicsWord => Boolean(w));

    const fallbackOthers = PHONICS_WORDS.filter(
      (w) => w.word !== current.word && !distractorObjs.some((d) => d.word === w.word)
    ).sort(() => Math.random() - 0.5);

    const picked = [current, ...distractorObjs, ...fallbackOthers].slice(0, 3);
    return picked.sort(() => Math.random() - 0.5);
  }, [current]);

  useEffect(() => {
    setActivePhoneme(null);
    setShowClue(false);
    setUsedHint(false);
    setEliminated([]);
    setFeedback(null);

    if (!current) return;
    // Auto-enable sound dots if Iliya struggled with this word before! (Anti-frustration scaffolding)
    const prevRec = profile.skills[`phonics:${current.word}`];
    const autoScaffold = Boolean(prevRec && (prevRec.consecutiveMisses > 0 || prevRec.mastery < 45));
    setShowSoundDots(autoScaffold);

    if (mode === 'vowel-spotlight') {
      speakText(`Which middle vowel makes the word ${current.word}?`, profile.speechRate);
    }
    // Only reset state when moving to a new word/index — NOT when profile.skills updates after an attempt!
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, current?.id, mode]);

  const handleTapPhoneme = (pIdx: number) => {
    if (!current) return;
    setActivePhoneme(pIdx);
    setShowSoundDots(true);
    setUsedHint(true);
    playPop(profile.soundEnabled);
    speakPhoneme(current.phonemes[pIdx], profile.speechRate);
  };

  const handleBlendRoll = () => {
    if (!current) return;
    setShowSoundDots(true);
    setUsedHint(true);
    playKickSound(profile.soundEnabled);
    speakSegmentedWord(current.phonemes, current.word, setActivePhoneme, profile.speechRate * 0.92);
  };

  const handleMatchChoice = (choice: PhonicsWord) => {
    if (!current || feedback?.ok) return;
    if (choice.word === current.word) {
      playGoalSound(profile.soundEnabled);
      confetti({ particleCount: 55, spread: 70, origin: { y: 0.65 } });
      setFeedback({
        ok: true,
        msg: `GOOOOAL!! ${current.phonemes.join(' - ')} makes "${current.word}"! ${current.emoji}`,
      });
      speakText(`Goal! ${current.word}!`, profile.speechRate);
      onAttempt(`phonics:${current.word}`, true, usedHint, `vowel:${current.vowel}`);
    } else {
      // Never harsh! Immediately scaffold with Sound Dots + Picture Clue + eliminate wrong tile!
      playGentleNudge(profile.soundEnabled);
      setShowSoundDots(true);
      setShowClue(true);
      setUsedHint(true);
      setEliminated((prev) => [...prev, choice.word]);
      setFeedback({
        ok: false,
        msg: `Good try! That's "${choice.word}" (${choice.emoji}). Tap the soccer dots under "${current.word}" to stretch the sounds — you've got this!`,
      });
      onAttempt(`phonics:${current.word}`, false, true, `vowel:${current.vowel}`);
      speakSegmentedWord(current.phonemes, '', setActivePhoneme, profile.speechRate * 0.85);
    }
  };

  const handleVowelChoice = (v: string) => {
    if (!current || feedback?.ok) return;
    if (v === current.vowel) {
      playGoalSound(profile.soundEnabled);
      confetti({ particleCount: 55, spread: 70, origin: { y: 0.65 } });
      setFeedback({
        ok: true,
        msg: `BOOM! Short "${v}" says /${v}/ → ${current.word}! ${current.emoji}`,
      });
      speakText(`Yes! ${current.word}!`, profile.speechRate);
      onAttempt(`phonics:${current.word}`, true, usedHint, `vowel:${current.vowel}`);
    } else {
      playGentleNudge(profile.soundEnabled);
      setUsedHint(true);
      setEliminated((prev) => [...prev, v]);
      setFeedback({
        ok: false,
        msg: `Almost! "${v}" makes "${current.phonemes[0]}${v}${current.phonemes[2]}". Listen again for "${current.word}"!`,
      });
      onAttempt(`phonics:${current.word}`, false, true, `vowel:${current.vowel}`);
      speakSegmentedWord(current.phonemes, current.word, setActivePhoneme, profile.speechRate * 0.85);
    }
  };

  const handleNext = () => {
    playPop(profile.soundEnabled);
    if (idx + 1 >= queue.length) {
      setDone(true);
      onCompleteSession();
      confetti({ particleCount: 100, spread: 90, origin: { y: 0.6 } });
      speakText('Hat trick! You crushed your phonics practice!', profile.speechRate);
    } else {
      setIdx(idx + 1);
    }
  };

  if (done) {
    return (
      <div className="max-w-xl mx-auto text-center space-y-5 animate-pop">
        <div className="comic-card p-6 bg-gradient-to-b from-emerald-100 to-lime-50">
          <div className="text-6xl mb-2">⚽🥅🏆</div>
          <h2 className="text-3xl font-black text-slate-900">HAT TRICK HERO!</h2>
          <p className="text-lg font-bold text-slate-700 mt-2">
            You decoded 6 tricky words and did NOT give up! Your UFLI Phonics Level is now{' '}
            <span className="bg-yellow-300 px-2 py-0.5 rounded-lg border-2 border-slate-900">
              Level {profile.currentPhonicsLevel}
            </span>
            !
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => {
                setIdx(0);
                setDone(false);
                setSessionSeed((s) => s + 1);
              }}
              className="comic-btn bg-yellow-300 text-slate-900 px-6 py-3.5 text-lg"
            >
              Play 6 More Words! ⚽
            </button>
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
      {/* Level Selector + Progress */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setSelectedLevel(null);
              setIdx(0);
            }}
            className={`text-xs font-black px-3 py-1.5 rounded-full border-2 border-slate-900 whitespace-nowrap ${
              selectedLevel === null ? 'bg-yellow-300' : 'bg-white'
            }`}
          >
            🤖 Smart Mix (Lvl {profile.currentPhonicsLevel})
          </button>
          {UFLI_LEVELS.map((lvl) => (
            <button
              key={lvl.level}
              type="button"
              onClick={() => {
                setSelectedLevel(lvl.level);
                setIdx(0);
              }}
              className={`text-xs font-black px-2.5 py-1.5 rounded-full border-2 border-slate-900 whitespace-nowrap ${
                selectedLevel === lvl.level ? 'bg-emerald-300' : 'bg-white'
              }`}
            >
              {lvl.badge} L{lvl.level}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          {queue.map((_, i) => (
            <span
              key={i}
              className={`w-6 h-6 rounded-full border-2 border-slate-900 flex items-center justify-center text-[11px] font-black ${
                i < idx ? 'bg-emerald-400' : i === idx ? 'bg-yellow-300 scale-110' : 'bg-white'
              }`}
            >
              {i < idx ? '⚽' : i + 1}
            </span>
          ))}
        </div>
      </div>

      {/* Coach Bubble */}
      <CoachBubble
        mood={feedback ? (feedback.ok ? 'goal' : 'think') : 'coach'}
        accessory={profile.equippedAccessory}
        onSpeak={() =>
          mode === 'vowel-spotlight'
            ? speakText(`Which middle vowel makes the word ${current.word}?`, profile.speechRate)
            : handleBlendRoll()
        }
        message={
          feedback
            ? feedback.msg
            : mode === 'decode-match'
            ? 'Read the word out loud! Tap any letter if you want a sound helper, then kick the matching picture!'
            : `Vowel Spotlight! Listen to "${current.word}" (${current.emoji}) and pick the missing middle vowel!`
        }
        action={
          feedback?.ok ? (
            <button
              type="button"
              onClick={handleNext}
              className="comic-btn bg-emerald-400 text-slate-900 px-5 py-2 text-base inline-flex items-center gap-2 animate-pop"
            >
              {idx + 1 >= queue.length ? 'Win the Match! 🏆' : 'Next Kick! ⚽'}
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : undefined
        }
      />

      {/* Main Phonics Pitch Card */}
      <div className="comic-card overflow-hidden">
        {/* Green Soccer Pitch Header with Word Blending Board */}
        <div className="pitch-stripes p-5 sm:p-6 border-b-[3px] border-slate-900 text-center relative">
          <div className="inline-flex items-center gap-2 sm:gap-3 bg-white border-[3px] border-slate-900 rounded-3xl px-6 sm:px-8 py-4 shadow-comic-lg">
            {current.phonemes.map((ph, i) => {
              const isBlankVowel = mode === 'vowel-spotlight' && i === 1 && !feedback?.ok;
              const isHighlighted = activePhoneme === i || activePhoneme === 'blend';
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => !isBlankVowel && handleTapPhoneme(i)}
                  className={`flex flex-col items-center px-2 py-1 rounded-2xl transition-transform ${
                    isHighlighted ? 'bg-yellow-300 scale-110' : 'hover:bg-amber-50'
                  }`}
                >
                  <span
                    className={`text-5xl sm:text-6xl font-black literacy-text leading-none ${
                      isBlankVowel
                        ? 'text-blue-600 border-b-4 border-dashed border-blue-500 px-3'
                        : i === 1 && current.vowel !== 'digraph'
                        ? 'text-rose-600'
                        : 'text-slate-900'
                    }`}
                  >
                    {isBlankVowel ? '_' : ph}
                  </span>
                  {/* UFLI Sound Dot under each grapheme */}
                  {(showSoundDots || mode === 'vowel-spotlight') && (
                    <span
                      className={`mt-2 w-4 h-4 rounded-full border-2 border-slate-900 ${
                        isHighlighted ? 'bg-emerald-400 scale-125' : 'bg-sky-300'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Scaffolding Helper Row — Anti-Frustration Tools! */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {mode === 'decode-match' ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setShowSoundDots(true);
                    setUsedHint(true);
                    speakSegmentedWord(current.phonemes, '', setActivePhoneme, profile.speechRate * 0.88);
                  }}
                  className="comic-btn bg-yellow-300 text-slate-900 px-3.5 py-2 text-sm flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" /> Sound Dots
                </button>
                <button
                  type="button"
                  onClick={handleBlendRoll}
                  className="comic-btn bg-sky-300 text-slate-900 px-3.5 py-2 text-sm flex items-center gap-1.5"
                >
                  <Volume2 className="w-4 h-4" /> Stretch &amp; Blend ⚽→
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowClue(true);
                    setUsedHint(true);
                    speakText(current.clue, profile.speechRate);
                  }}
                  className="comic-btn bg-amber-200 text-slate-900 px-3.5 py-2 text-sm flex items-center gap-1.5"
                >
                  <HelpCircle className="w-4 h-4" /> Clue
                </button>
              </>
            ) : (
              <div className="flex items-center gap-3 bg-white/95 border-2 border-slate-900 rounded-2xl px-4 py-2">
                <span className="text-4xl">{current.emoji}</span>
                <button
                  type="button"
                  onClick={() => speakText(current.word, profile.speechRate)}
                  className="comic-btn bg-sky-300 px-4 py-1.5 text-sm flex items-center gap-1.5"
                >
                  <Volume2 className="w-4 h-4" /> Hear Word
                </button>
              </div>
            )}
          </div>

          {showClue && mode === 'decode-match' && (
            <div className="mt-3 inline-block bg-amber-100 border-2 border-slate-900 rounded-xl px-4 py-1.5 text-sm font-extrabold text-slate-900 animate-pop">
              💡 Clue: {current.clue}
            </div>
          )}
        </div>

        {/* Interactive Choice Area */}
        <div className="p-5 sm:p-6 bg-white space-y-4">
          {mode === 'decode-match' ? (
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              {matchOptions.map((opt) => {
                const isEliminated = eliminated.includes(opt.word);
                const isWinner = feedback?.ok && opt.word === current.word;
                return (
                  <button
                    key={opt.word}
                    type="button"
                    disabled={isEliminated}
                    onClick={() => handleMatchChoice(opt)}
                    className={`comic-btn p-4 flex flex-col items-center justify-center gap-2 min-h-[120px] ${
                      isWinner
                        ? 'bg-emerald-300 scale-105'
                        : isEliminated
                        ? 'bg-slate-100 opacity-40 shadow-none cursor-not-allowed'
                        : 'bg-amber-50 hover:bg-yellow-200'
                    }`}
                  >
                    <span className="text-5xl sm:text-6xl">{opt.emoji}</span>
                    {isWinner && (
                      <span className="text-xl font-black literacy-text text-slate-900">{opt.word}</span>
                    )}
                    {!isWinner && !isEliminated && (
                      <span className="text-xs font-black text-slate-500">KICK! ⚽</span>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            /* Short Vowel Selector (a, e, i, o, u) with keyword anchors! */
            <div className="grid grid-cols-5 gap-2 sm:gap-3">
              {[
                { v: 'a', anchor: '🍎' },
                { v: 'e', anchor: '🥚' },
                { v: 'i', anchor: '🦎' },
                { v: 'o', anchor: '🐙' },
                { v: 'u', anchor: '☂️' },
              ].map(({ v, anchor }) => {
                const isEliminated = eliminated.includes(v);
                const isWinner = feedback?.ok && v === current.vowel;
                return (
                  <button
                    key={v}
                    type="button"
                    disabled={isEliminated}
                    onClick={() => handleVowelChoice(v)}
                    className={`comic-btn py-3 px-2 flex flex-col items-center justify-center gap-1 ${
                      isWinner
                        ? 'bg-emerald-300 scale-105'
                        : isEliminated
                        ? 'bg-slate-100 opacity-35 shadow-none'
                        : 'bg-rose-50 hover:bg-yellow-200'
                    }`}
                  >
                    <span className="text-3xl sm:text-4xl font-black literacy-text text-rose-600">{v}</span>
                    <span className="text-xl">{anchor}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            {!feedback?.ok ? (
              <button
                type="button"
                onClick={handleNext}
                className="comic-btn bg-slate-100 text-slate-700 px-4 py-2 text-sm ml-auto"
              >
                Skip Word ⏭️
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="comic-btn bg-emerald-400 text-slate-900 px-6 py-3 text-lg flex items-center gap-2 animate-pop ml-auto"
              >
                {idx + 1 >= queue.length ? 'Win the Match! 🏆' : 'Next Kick! ⚽'}
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
