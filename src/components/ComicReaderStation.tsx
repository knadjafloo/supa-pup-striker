import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, Lightbulb, Heart, BookOpen, ArrowRight, ArrowLeft } from 'lucide-react';
import { DECODABLE_COMICS, DecodableComic } from '../data/comics';
import { PHONICS_WORDS } from '../data/phonics';
import { ALL_SIGHT_WORDS } from '../data/sightWords';
import { LearnerProfile } from '../engine/adaptive';
import { speakText, speakSegmentedWord, playGoalSound, playGentleNudge, playPop } from '../engine/audio';
import { CoachBubble } from './SupaPupMascot';

interface ComicReaderStationProps {
  profile: LearnerProfile;
  onCompleteComic: (comicId: string) => void;
  onBack: () => void;
}

export const ComicReaderStation: React.FC<ComicReaderStationProps> = ({
  profile,
  onCompleteComic,
  onBack,
}) => {
  const [selectedComic, setSelectedComic] = useState<DecodableComic | null>(null);
  const [panelIdx, setPanelIdx] = useState(0);
  const [showPictureClue, setShowPictureClue] = useState(false);
  const [activeWordInfo, setActiveWordInfo] = useState<{
    word: string;
    phonemes?: string[];
    heartNote?: string;
    isSight?: boolean;
  } | null>(null);
  const [highlightStep, setHighlightStep] = useState<number | 'blend' | null>(null);
  const [quizAnswerOk, setQuizAnswerOk] = useState<boolean | null>(null);

  const openComic = (comic: DecodableComic) => {
    playPop(profile.soundEnabled);
    setSelectedComic(comic);
    setPanelIdx(0);
    setShowPictureClue(false);
    setActiveWordInfo(null);
    setQuizAnswerOk(null);
    speakText(comic.title, profile.speechRate);
  };

  const handleTapWord = (rawToken: string) => {
    const clean = rawToken.replace(/[^a-zA-Z']/g, '').toLowerCase();
    if (!clean) return;
    playPop(profile.soundEnabled);

    const phonicsHit = PHONICS_WORDS.find((w) => w.word.toLowerCase() === clean);
    const sightHit = ALL_SIGHT_WORDS.find((w) => w.word.toLowerCase() === clean);

    if (phonicsHit) {
      setActiveWordInfo({ word: clean, phonemes: phonicsHit.phonemes });
      speakSegmentedWord(phonicsHit.phonemes, phonicsHit.word, setHighlightStep, profile.speechRate * 0.9);
    } else if (sightHit) {
      setActiveWordInfo({
        word: sightHit.word,
        isSight: true,
        heartNote: sightHit.heartNote || 'High-frequency sight word!',
      });
      speakText(sightHit.word, profile.speechRate * 0.92);
    } else {
      // Fallback: break simple CVC-like word into letters and speak whole word
      const letters = clean.length <= 4 ? clean.split('') : undefined;
      setActiveWordInfo({ word: clean, phonemes: letters });
      if (letters) {
        speakSegmentedWord(letters, clean, setHighlightStep, profile.speechRate * 0.9);
      } else {
        speakText(clean, profile.speechRate * 0.92);
      }
    }
  };

  if (!selectedComic) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <CoachBubble
          mood="happy"
          accessory={profile.equippedAccessory}
          message="Pick a Supa Pup Mini-Comic to read! Remember: tap ANY tricky word and I will help you sound it out!"
          onSpeak={() =>
            speakText(
              'Pick a Supa Pup Mini-Comic to read! Tap any tricky word and I will help you sound it out!',
              profile.speechRate
            )
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {DECODABLE_COMICS.map((comic) => {
            const isDone = profile.completedComics.includes(comic.id);
            return (
              <button
                key={comic.id}
                type="button"
                onClick={() => openComic(comic)}
                className="comic-card p-5 text-left hover:bg-yellow-50 transition-transform active:scale-[0.99] flex items-center gap-4"
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-200 to-amber-300 border-[3px] border-slate-900 flex items-center justify-center text-4xl shrink-0">
                  {comic.coverEmoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-black bg-sky-200 border border-slate-900 px-2 py-0.5 rounded-full">
                      Book {comic.level}
                    </span>
                    {isDone && (
                      <span className="text-[11px] font-black bg-emerald-300 border border-slate-900 px-2 py-0.5 rounded-full">
                        ✓ Read!
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-black text-slate-900 mt-1">{comic.title}</h3>
                  <p className="text-xs font-bold text-slate-600">{comic.targetFocus}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const isQuizStep = panelIdx >= selectedComic.panels.length;
  const panel = selectedComic.panels[panelIdx];

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setSelectedComic(null)}
          className="comic-btn bg-white px-3 py-1.5 text-sm flex items-center gap-1"
        >
          <ArrowLeft className="w-4 h-4" /> All Comics
        </button>
        <span className="text-sm font-black bg-yellow-200 border-2 border-slate-900 px-3 py-1 rounded-full">
          📖 {selectedComic.title} — {isQuizStep ? 'Story Talk!' : `Panel ${panelIdx + 1}/${selectedComic.panels.length}`}
        </span>
      </div>

      {!isQuizStep && panel ? (
        <div className="comic-card overflow-hidden">
          {/* Comic Panel Artwork */}
          <div
            className={`relative bg-gradient-to-br ${panel.bgClass} p-6 sm:p-8 border-b-[3px] border-slate-900 flex flex-col items-center justify-center min-h-[190px] comic-halftone`}
          >
            {/* Comic SFX Burst */}
            <span className="absolute top-3 right-3 bg-yellow-300 border-[3px] border-slate-900 px-3 py-1 rounded-xl font-black text-sm sm:text-base -rotate-6 shadow-comic-sm">
              {panel.soundEffect}
            </span>
            <div className="text-6xl sm:text-7xl tracking-widest drop-shadow-sm select-none">
              {panel.sceneEmoji}
            </div>
            {showPictureClue && (
              <div className="mt-4 bg-white/95 border-2 border-slate-900 rounded-2xl px-4 py-1.5 text-sm font-extrabold text-slate-800 animate-pop">
                💡 Picture Clue: {panel.pictureClue}
              </div>
            )}
          </div>

          {/* Interactive Decodable Text Strip (Tap ANY word to sound it out!) */}
          <div className="p-5 sm:p-6 bg-white space-y-4">
            <p className="text-xs font-black uppercase text-slate-500">
              👆 Tap any word if you want help sounding it out!
            </p>
            <div className="flex flex-wrap gap-2 sm:gap-2.5 leading-relaxed">
              {panel.text.split(' ').map((token, tIdx) => (
                <button
                  key={tIdx}
                  type="button"
                  onClick={() => handleTapWord(token)}
                  className="text-2xl sm:text-3xl font-black literacy-text px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-yellow-200 border-2 border-slate-900/20 hover:border-slate-900 transition-colors active:scale-95"
                >
                  {token}
                </button>
              ))}
            </div>

            {/* Active Word Sound-Out Helper Bar */}
            {activeWordInfo && (
              <div className="bg-sky-50 border-[3px] border-slate-900 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 animate-pop">
                <div className="flex items-center gap-3">
                  {activeWordInfo.isSight ? (
                    <span className="inline-flex items-center gap-1.5 bg-rose-200 border-2 border-slate-900 px-3 py-1 rounded-xl font-black text-sm">
                      <Heart className="w-4 h-4 fill-rose-500" /> Heart Word
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 bg-emerald-200 border-2 border-slate-900 px-3 py-1 rounded-xl font-black text-sm">
                      ⚽ Sound It Out
                    </span>
                  )}

                  {activeWordInfo.phonemes ? (
                    <div className="flex items-center gap-1.5">
                      {activeWordInfo.phonemes.map((p, i) => (
                        <span
                          key={i}
                          className={`px-2.5 py-1 rounded-xl border-2 border-slate-900 font-black text-2xl literacy-text ${
                            highlightStep === i || highlightStep === 'blend' ? 'bg-yellow-300 scale-110' : 'bg-white'
                          }`}
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-2xl font-black literacy-text">{activeWordInfo.word}</span>
                  )}
                </div>
                {activeWordInfo.heartNote && (
                  <p className="text-sm font-bold text-slate-700">{activeWordInfo.heartNote}</p>
                )}
              </div>
            )}

            {/* Helper Controls + Page Nav */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t-2 border-slate-100">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowPictureClue((v) => !v);
                    speakText(panel.pictureClue, profile.speechRate);
                  }}
                  className="comic-btn bg-amber-200 px-3.5 py-2 text-sm flex items-center gap-1.5"
                >
                  <Lightbulb className="w-4 h-4" /> Picture Clue
                </button>
                <button
                  type="button"
                  onClick={() => speakText(panel.text, profile.speechRate * 0.9)}
                  className="comic-btn bg-sky-300 px-3.5 py-2 text-sm flex items-center gap-1.5"
                >
                  <Volume2 className="w-4 h-4" /> Read With Me
                </button>
              </div>

              <div className="flex items-center gap-2">
                {panelIdx > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setPanelIdx(panelIdx - 1);
                      setShowPictureClue(false);
                      setActiveWordInfo(null);
                    }}
                    className="comic-btn bg-white px-4 py-2.5 text-sm"
                  >
                    ← Back
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    playPop(profile.soundEnabled);
                    setPanelIdx(panelIdx + 1);
                    setShowPictureClue(false);
                    setActiveWordInfo(null);
                  }}
                  className="comic-btn bg-emerald-400 px-5 py-2.5 text-base flex items-center gap-1.5"
                >
                  {panelIdx + 1 >= selectedComic.panels.length ? 'Story Check! 🌟' : 'Next Panel'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Comprehension + BC Grade 1 Connection Circle */
        <div className="space-y-4 animate-pop">
          <div className="comic-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-emerald-600" />
              <h3 className="text-xl font-black text-slate-900">Story Check!</h3>
            </div>
            <p className="text-lg font-extrabold text-slate-800">{selectedComic.comprehension.question}</p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {selectedComic.comprehension.options.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => {
                    if (opt.correct) {
                      playGoalSound(profile.soundEnabled);
                      confetti({ particleCount: 65, spread: 75, origin: { y: 0.6 } });
                      setQuizAnswerOk(true);
                      onCompleteComic(selectedComic.id);
                      speakText('Awesome reading! You understood the story!', profile.speechRate);
                    } else {
                      playGentleNudge(profile.soundEnabled);
                      setQuizAnswerOk(false);
                      speakText('Almost! Think back to the comic panels and try again!', profile.speechRate);
                    }
                  }}
                  className={`comic-btn p-4 flex flex-col items-center gap-1.5 ${
                    quizAnswerOk && opt.correct ? 'bg-emerald-300' : 'bg-amber-50 hover:bg-yellow-200'
                  }`}
                >
                  <span className="text-4xl">{opt.emoji}</span>
                  <span className="text-base font-black text-center">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* BC Grade 1 Speaking & Listening Personal Connection Circle */}
          <div className="comic-card p-5 bg-gradient-to-r from-purple-100 to-sky-100 space-y-2">
            <span className="inline-block text-xs font-black uppercase bg-slate-900 text-yellow-300 px-2.5 py-0.5 rounded-full">
              🗣️ Sharing Circle (Just Like School!)
            </span>
            <p className="text-base sm:text-lg font-extrabold text-slate-900">
              {selectedComic.connectionPrompt}
            </p>
            <button
              type="button"
              onClick={() => speakText(selectedComic.connectionPrompt, profile.speechRate)}
              className="comic-btn bg-white px-3.5 py-1.5 text-xs inline-flex items-center gap-1"
            >
              <Volume2 className="w-3.5 h-3.5" /> Read Prompt Aloud
            </button>
          </div>

          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                if (!quizAnswerOk) onCompleteComic(selectedComic.id);
                setSelectedComic(null);
              }}
              className="comic-btn bg-yellow-300 px-5 py-3 text-base"
            >
              {quizAnswerOk ? 'Read Another Comic 📖' : 'Skip Quiz & Pick Comic ⏭️'}
            </button>
            <button type="button" onClick={onBack} className="comic-btn bg-emerald-400 px-5 py-3 text-base">
              Back to Soccer HQ 🏟️
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
