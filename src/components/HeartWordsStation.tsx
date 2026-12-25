import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, Heart, ArrowRight, RotateCcw } from 'lucide-react';
import { SIGHT_WORD_DECKS, SightWordDeck, SightWordItem } from '../data/sightWords';
import { LearnerProfile, getDeckSightWords, selectAdaptiveSightQueue } from '../engine/adaptive';
import { speakText, playGoalSound, playGentleNudge, playPop, playKickSound } from '../engine/audio';
import { CoachBubble } from './SupaPupMascot';

interface HeartWordsStationProps {
  profile: LearnerProfile;
  onChangeDeck: (deck: SightWordDeck) => void;
  onAttempt: (skillKey: string, correct: boolean, usedHint: boolean) => void;
  onCompleteSession: () => void;
  onBack: () => void;
}

export const HeartWordsStation: React.FC<HeartWordsStationProps> = ({
  profile,
  onChangeDeck,
  onAttempt,
  onCompleteSession,
  onBack,
}) => {
  const [deck, setDeck] = useState<SightWordDeck>(profile.currentSightDeck);
  const [phase, setPhase] = useState<'learn' | 'goalie'>('learn');
  const [sessionSeed, setSessionSeed] = useState(0);

  const queue = useMemo<SightWordItem[]>(() => {
    return selectAdaptiveSightQueue(profile, deck, 5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck, sessionSeed]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const deckPool = useMemo(() => getDeckSightWords(profile, deck), [profile.customWords, deck]);

  const [idx, setIdx] = useState(0);
  const [builtParts, setBuiltParts] = useState<string[]>([]);
  const [shuffledParts, setShuffledParts] = useState<Array<{ text: string; heart?: boolean; id: number }>>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [usedHint, setUsedHint] = useState(false);
  const [done, setDone] = useState(false);

  const current = queue[idx];

  // Goalie save options (target + 3 deck distractors)
  const goalieChoices = useMemo(() => {
    if (!current) return [];
    const others = deckPool
      .filter((w) => w.word !== current.word)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    return [current, ...others].sort(() => Math.random() - 0.5);
  }, [current, deckPool]);

  useEffect(() => {
    setFeedback(null);
    setUsedHint(false);
    setBuiltParts([]);
    if (!current) return;

    if (phase === 'learn') {
      const chunks = current.parts.map((p, i) => ({ text: p.text, heart: p.heart, id: i }));
      setShuffledParts([...chunks].sort(() => Math.random() - 0.5));
      speakText(`${current.word}. ${current.sentence}`, profile.speechRate);
    } else {
      speakText(`Block the ball with the word: ${current.word}!`, profile.speechRate);
    }
  }, [idx, phase, current, profile.speechRate]);

  const handleSelectDeck = (d: SightWordDeck) => {
    setDeck(d);
    onChangeDeck(d);
    setIdx(0);
    setPhase('learn');
    setDone(false);
  };

  // Stage 1: Orthographic Heart-Word Builder
  const handleTapPart = (partText: string) => {
    if (!current || feedback?.ok) return;
    playKickSound(profile.soundEnabled);
    const next = [...builtParts, partText];
    setBuiltParts(next);

    if (next.length === current.parts.length) {
      if (next.join('') === current.word) {
        playGoalSound(profile.soundEnabled);
        confetti({ particleCount: 35, spread: 55, origin: { y: 0.7 } });
        setFeedback({ ok: true, msg: `Awesome mapping! You built "${current.word}"!` });
        speakText(`Great! ${current.word}!`, profile.speechRate);
        onAttempt(`sight:${current.word.toLowerCase()}`, true, usedHint);
      } else {
        playGentleNudge(profile.soundEnabled);
        setUsedHint(true);
        setFeedback({ ok: false, msg: `Oops, look at the Heart Word card above and try building "${current.word}" again!` });
        window.setTimeout(() => setBuiltParts([]), 900);
      }
    }
  };

  // Stage 2: Goalie Save Speed-Read
  const handleGoalieSave = (choice: SightWordItem) => {
    if (!current || feedback?.ok) return;
    if (choice.word === current.word) {
      playGoalSound(profile.soundEnabled);
      confetti({ particleCount: 55, spread: 70, origin: { y: 0.65 } });
      setFeedback({ ok: true, msg: `SUPER SAVE!! 🧤 You spotted "${current.word}" right away!` });
      speakText(`Super save! ${current.word}!`, profile.speechRate);
      onAttempt(`sight:${current.word.toLowerCase()}`, true, usedHint);
    } else {
      playGentleNudge(profile.soundEnabled);
      setUsedHint(true);
      setFeedback({
        ok: false,
        msg: `That ball says "${choice.word}". Look for "${current.word}"${current.heartNote ? ` — ${current.heartNote}` : ''}!`,
      });
      speakText(`That is ${choice.word}. Find ${current.word}.`, profile.speechRate);
      onAttempt(`sight:${current.word.toLowerCase()}`, false, true);
    }
  };

  const handleNext = () => {
    playPop(profile.soundEnabled);
    if (phase === 'learn') {
      if (idx + 1 >= Math.min(3, queue.length)) {
        // After mapping 3 Heart Words, jump into Goalie Save speed round for all 5!
        setPhase('goalie');
        setIdx(0);
      } else {
        setIdx(idx + 1);
      }
    } else {
      if (idx + 1 >= queue.length) {
        setDone(true);
        onCompleteSession();
        confetti({ particleCount: 95, spread: 85, origin: { y: 0.6 } });
        speakText('Clean sheet! You saved every sight word goal!', profile.speechRate);
      } else {
        setIdx(idx + 1);
      }
    }
  };

  if (done) {
    return (
      <div className="max-w-xl mx-auto text-center space-y-5 animate-pop">
        <div className="comic-card p-6 bg-gradient-to-b from-rose-100 to-amber-50">
          <div className="text-6xl mb-2">🧤❤️🏆</div>
          <h2 className="text-3xl font-black text-slate-900">SUPER HEART WORD GOALIE!</h2>
          <p className="text-lg font-bold text-slate-700 mt-2">
            You mapped the tricky heart parts and saved every shot!
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => {
                setIdx(0);
                setPhase('learn');
                setDone(false);
                setSessionSeed((s) => s + 1);
              }}
              className="comic-btn bg-yellow-300 text-slate-900 px-6 py-3.5 text-lg"
            >
              5 More Sight Words! ❤️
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
      {/* Official sightwords.com Deck Picker */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {SIGHT_WORD_DECKS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => handleSelectDeck(d.id)}
            className={`text-xs font-black px-3 py-1.5 rounded-full border-2 border-slate-900 whitespace-nowrap ${
              deck === d.id ? 'bg-rose-300' : 'bg-white'
            }`}
          >
            {d.badge} {d.label}
          </button>
        ))}
      </div>

      {/* Mode Switcher + Progress */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setPhase('learn');
              setIdx(0);
            }}
            className={`text-xs font-black px-3 py-1 rounded-full border-2 border-slate-900 ${
              phase === 'learn' ? 'bg-rose-300' : 'bg-white'
            }`}
          >
            ❤️ Learn Words
          </button>
          <button
            type="button"
            onClick={() => {
              setPhase('goalie');
              setIdx(0);
            }}
            className={`text-xs font-black px-3 py-1 rounded-full border-2 border-slate-900 ${
              phase === 'goalie' ? 'bg-emerald-300' : 'bg-white'
            }`}
          >
            🧤 Goalie Game
          </button>
        </div>
        <div className="flex items-center gap-1">
          {Array.from({ length: phase === 'learn' ? Math.min(3, queue.length) : queue.length }).map((_, i) => (
            <span
              key={i}
              className={`w-6 h-6 rounded-full border-2 border-slate-900 flex items-center justify-center text-[11px] font-black ${
                i < idx ? 'bg-emerald-400' : i === idx ? 'bg-yellow-300' : 'bg-white'
              }`}
            >
              {i < idx ? '❤️' : i + 1}
            </span>
          ))}
        </div>
      </div>

      <CoachBubble
        mood={feedback ? (feedback.ok ? 'goal' : 'think') : 'coach'}
        accessory={profile.equippedAccessory}
        onSpeak={() => speakText(`${current.word}. ${current.sentence}`, profile.speechRate)}
        message={
          feedback
            ? feedback.msg
            : phase === 'learn'
            ? current.heartNote
              ? `Look at "${current.word}": ${current.heartNote} Now tap the chunks to build it!`
              : `"${current.word}" plays fair — every letter makes its regular sound! Tap the chunks to build it!`
            : `Goalie Gloves Ready! Tap the soccer ball with the word I say!`
        }
      />

      {current && phase === 'learn' ? (
        <div className="comic-card p-5 sm:p-6 space-y-5 text-center">
          {/* UFLI Heart Word Map Card */}
          <div className="inline-flex items-end gap-2 bg-amber-50 border-[3px] border-slate-900 rounded-3xl px-7 py-5 shadow-comic">
            {current.parts.map((part, pIdx) => (
              <div key={pIdx} className="flex flex-col items-center">
                <div className="h-7 flex items-center justify-center">
                  {part.heart ? (
                    <Heart className="w-6 h-6 fill-rose-500 text-slate-900 animate-bounce-soft" />
                  ) : (
                    <span className="w-3 h-3 rounded-full bg-emerald-400 border-2 border-slate-900" />
                  )}
                </div>
                <span
                  className={`text-5xl sm:text-6xl font-black literacy-text px-1 ${
                    part.heart ? 'text-rose-600' : 'text-slate-900'
                  }`}
                >
                  {part.text}
                </span>
              </div>
            ))}
          </div>

          <p className="text-base sm:text-lg font-extrabold text-slate-800 bg-sky-50 border-2 border-slate-900 rounded-2xl px-4 py-2 inline-block">
            {current.emoji} &ldquo;{current.sentence}&rdquo;
          </p>

          <div>
            <button
              type="button"
              onClick={() => speakText(`${current.word}. ${current.sentence}`, profile.speechRate)}
              className="comic-btn bg-sky-300 px-4 py-2 text-sm inline-flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" /> Hear Word &amp; Sentence
            </button>
          </div>

          {/* Interactive Word Mapping Slots */}
          <div className="flex items-center justify-center gap-2 pt-2">
            {current.parts.map((_, sIdx) => (
              <div
                key={sIdx}
                className={`min-w-[56px] h-16 px-3 rounded-2xl border-[3px] border-slate-900 flex items-center justify-center text-3xl font-black literacy-text ${
                  builtParts[sIdx] ? 'bg-emerald-200 shadow-comic-sm' : 'bg-slate-50 border-dashed'
                }`}
              >
                {builtParts[sIdx] || ''}
              </div>
            ))}
          </div>

          {/* Chunk Tiles */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {shuffledParts.map((chunk) => (
              <button
                key={chunk.id}
                type="button"
                onClick={() => handleTapPart(chunk.text)}
                className={`comic-btn min-w-[60px] h-14 px-4 text-2xl font-black literacy-text ${
                  chunk.heart ? 'bg-rose-100 hover:bg-rose-200 text-rose-700' : 'bg-white hover:bg-yellow-100'
                }`}
              >
                {chunk.text}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setBuiltParts([])}
              className="comic-btn bg-slate-200 px-3 h-14 text-sm font-black flex items-center gap-1"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <div className="flex justify-end pt-2">
            {!feedback?.ok ? (
              <button
                type="button"
                onClick={handleNext}
                className="comic-btn bg-slate-100 text-slate-700 px-4 py-2 text-sm"
              >
                Skip Word ⏭️
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="comic-btn bg-emerald-400 text-slate-900 px-6 py-3 text-lg flex items-center gap-2 animate-pop"
              >
                {idx + 1 >= Math.min(3, queue.length) ? 'Start Goalie Saves! 🧤' : 'Next Heart Word!'}
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Stage 2: Goalie Save Speed-Read */
        <div className="comic-card overflow-hidden">
          <div className="pitch-stripes p-5 border-b-[3px] border-slate-900 text-center space-y-3">
            <div className="text-5xl">🥅🧤</div>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => speakText(current.word, profile.speechRate)}
                className="comic-btn bg-yellow-300 text-slate-900 px-5 py-2.5 text-base flex items-center gap-2"
              >
                <Volume2 className="w-5 h-5" /> Hear Target Word
              </button>
              <button
                type="button"
                onClick={() => {
                  setUsedHint(true);
                  speakText(current.sentence, profile.speechRate);
                }}
                className="comic-btn bg-sky-200 text-slate-900 px-4 py-2.5 text-sm"
              >
                💡 Sentence Clue
              </button>
            </div>
          </div>

          <div className="p-5 sm:p-6 bg-white space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {goalieChoices.map((choice) => {
                const isWinner = feedback?.ok && choice.word === current.word;
                return (
                  <button
                    key={choice.word}
                    type="button"
                    onClick={() => handleGoalieSave(choice)}
                    className={`comic-btn py-5 px-4 flex items-center justify-center gap-3 text-3xl sm:text-4xl font-black literacy-text ${
                      isWinner ? 'bg-emerald-300 scale-105' : 'bg-white hover:bg-yellow-100'
                    }`}
                  >
                    <span className="text-2xl">⚽</span>
                    <span>{choice.word}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end pt-2">
              {!feedback?.ok ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="comic-btn bg-slate-100 text-slate-700 px-4 py-2 text-sm"
                >
                  Skip Word ⏭️
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="comic-btn bg-emerald-400 text-slate-900 px-6 py-3 text-lg flex items-center gap-2 animate-pop"
                >
                  {idx + 1 >= queue.length ? 'Finish Saves! 🏆' : 'Next Shot! 🧤'}
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
