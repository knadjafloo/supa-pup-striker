import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Volume2,
  VolumeX,
  Trophy,
  Settings,
  Home,
  Headphones,
  BookOpen,
  PenTool,
  Heart,
  Sparkles,
  Flame,
} from 'lucide-react';
import {
  LearnerProfile,
  loadProfile,
  saveProfile,
  recordSkillAttempt,
  SavedComicPage,
} from './engine/adaptive';
import { SightWordDeck } from './data/sightWords';
import { playGoalSound, playPop, speakText } from './engine/audio';
import { SupaPupMascot, CoachBubble } from './components/SupaPupMascot';
import { SoundEarsStation } from './components/SoundEarsStation';
import { PhonicsStrikerStation } from './components/PhonicsStrikerStation';
import { HeartWordsStation } from './components/HeartWordsStation';
import { PrintingProStation } from './components/PrintingProStation';
import { ComicReaderStation } from './components/ComicReaderStation';
import { ComicWriterStation } from './components/ComicWriterStation';
import { TrophyLocker } from './components/TrophyLocker';
import { ParentDashboard } from './components/ParentDashboard';

type Route =
  | 'home'
  | 'heggerty'
  | 'phonics'
  | 'sight'
  | 'printing'
  | 'comics'
  | 'writer'
  | 'locker'
  | 'parent';

export function App() {
  const [profile, setProfile] = useState<LearnerProfile>(() => loadProfile());
  const [route, setRoute] = useState<Route>('home');
  const [parentGateOpen, setParentGateOpen] = useState(false);
  const [gateInput, setGateInput] = useState('');

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  const handleAttempt = (skillKey: string, correct: boolean, usedHint: boolean, extraTag?: string) => {
    setProfile((prev) => recordSkillAttempt(prev, skillKey, correct, usedHint, extraTag));
  };

  const markMissionStep = (step: 'heggertyDone' | 'phonicsDone' | 'printingDone' | 'comicDone') => {
    setProfile((prev) => {
      const nextMission = { ...prev.mission, [step]: true };
      const allFourNow =
        nextMission.heggertyDone &&
        nextMission.phonicsDone &&
        nextMission.printingDone &&
        nextMission.comicDone;
      const wasAllFour =
        prev.mission.heggertyDone &&
        prev.mission.phonicsDone &&
        prev.mission.printingDone &&
        prev.mission.comicDone;

      if (allFourNow && !wasAllFour) {
        confetti({ particleCount: 140, spread: 100, origin: { y: 0.55 } });
        playGoalSound(prev.soundEnabled);
      }

      return {
        ...prev,
        stars: prev.stars + (allFourNow && !wasAllFour ? 25 : 10),
        mission: nextMission,
      };
    });
  };

  const handleSaveComic = (page: SavedComicPage) => {
    setProfile((prev) => ({
      ...prev,
      stars: prev.stars + 12,
      savedComics: [page, ...prev.savedComics].slice(0, 20),
      mission: { ...prev.mission, comicDone: true },
    }));
  };

  const handleCompleteComicBook = (comicId: string) => {
    setProfile((prev) => ({
      ...prev,
      stars: prev.stars + 10,
      completedComics: Array.from(new Set([...prev.completedComics, comicId])),
      mission: { ...prev.mission, comicDone: true },
    }));
  };

  const navigate = (next: Route) => {
    playPop(profile.soundEnabled);
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const missionSteps = [
    {
      key: 'heggertyDone' as const,
      route: 'heggerty' as Route,
      num: 1,
      title: 'Sound Ears',
      sub: 'Heggerty Warm-Up',
      emoji: '🎧',
      done: profile.mission.heggertyDone,
    },
    {
      key: 'phonicsDone' as const,
      route: 'phonics' as Route,
      num: 2,
      title: 'Phonics Kick',
      sub: 'UFLI CVC Words',
      emoji: '⚽',
      done: profile.mission.phonicsDone,
    },
    {
      key: 'printingDone' as const,
      route: 'printing' as Route,
      num: 3,
      title: 'Print Pro',
      sub: 'Sunny Hill Letters',
      emoji: '✍️',
      done: profile.mission.printingDone,
    },
    {
      key: 'comicDone' as const,
      route: 'comics' as Route,
      num: 4,
      title: 'Comic Match',
      sub: 'Read or Write!',
      emoji: '📖',
      done: profile.mission.comicDone,
    },
  ];

  const completedMissionCount = missionSteps.filter((s) => s.done).length;

  return (
    <div className="min-h-screen flex flex-col bg-amber-50 comic-halftone">
      {/* Top Comic Header HUD */}
      <header className="sticky top-0 z-30 bg-emerald-500 border-b-[3px] border-slate-900 pt-safe">
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2 text-left focus:outline-none active:scale-95 transition-transform"
          >
            <div className="w-10 h-10 rounded-2xl bg-yellow-300 border-[2.5px] border-slate-900 flex items-center justify-center shadow-comic-sm overflow-hidden">
              <SupaPupMascot mood="happy" size={40} accessory={profile.equippedAccessory} />
            </div>
            <div className="leading-tight">
              <span className="block text-base sm:text-lg font-black text-white drop-shadow-[1.5px_1.5px_0_#0f172a]">
                SUPA PUP STRIKER
              </span>
              <span className="block text-[11px] font-black text-yellow-200">
                {profile.name}&apos;s Reading &amp; Writing Club
              </span>
            </div>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Stars Counter */}
            <button
              type="button"
              onClick={() => navigate('locker')}
              className="bg-yellow-300 border-2 border-slate-900 rounded-full px-2.5 py-1 text-xs sm:text-sm font-black shadow-comic-sm flex items-center gap-1"
              title="Open Iliya's Trophy Locker"
            >
              ⭐ {profile.stars}
            </button>

            {/* Streak */}
            <div className="hidden sm:flex bg-orange-200 border-2 border-slate-900 rounded-full px-2.5 py-1 text-xs font-black items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-orange-600 fill-orange-500" /> {profile.streakDays}d
            </div>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={() => setProfile((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
              className="bg-white border-2 border-slate-900 rounded-full p-1.5 shadow-comic-sm"
              aria-label="Toggle sound"
            >
              {profile.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>

            {/* Parent Coach Zone Button */}
            <button
              type="button"
              onClick={() => {
                if (route === 'parent') navigate('home');
                else setParentGateOpen(true);
              }}
              className="bg-white border-2 border-slate-900 rounded-full p-1.5 shadow-comic-sm"
              title="Parent Coach Dashboard"
              aria-label="Parent Coach Dashboard"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-3 sm:px-5 py-4 sm:py-6 pb-24">
        {route === 'home' && (
          <div className="space-y-5">
            {/* Welcome Coach Banner */}
            <CoachBubble
              mood={completedMissionCount === 4 ? 'goal' : 'happy'}
              accessory={profile.equippedAccessory}
              onSpeak={() =>
                speakText(
                  `Hey ${profile.name}! Ready for today's Supa Pup soccer reading and printing mission? Let's score some goals!`,
                  profile.speechRate
                )
              }
              message={
                completedMissionCount === 4
                  ? `WORLD CUP CHAMPION ${profile.name.toUpperCase()}!! You finished today's whole mission! Play any extra game or unlock a sticker!`
                  : `Hey ${profile.name}! Ready to score some reading & writing goals today? Tap cone #${
                      missionSteps.find((s) => !s.done)?.num ?? 1
                    } to start!`
              }
            />

            {/* Today's 15-Minute Vacation Mission Path (Reading Eggs-inspired motivating journey!) */}
            <section className="comic-card overflow-hidden">
              <div className="pitch-stripes p-4 sm:p-5 border-b-[3px] border-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <span className="inline-block bg-yellow-300 border-2 border-slate-900 px-3 py-0.5 rounded-full text-xs font-black uppercase">
                      ☀️ Daily Vacation Mission (~15 min)
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-white drop-shadow-[2px_2px_0_#0f172a] mt-1">
                      Score 4 Cones to Win Today&apos;s Cup!
                    </h2>
                  </div>
                  <span className="bg-white border-2 border-slate-900 rounded-2xl px-3 py-1.5 text-sm font-black shadow-comic-sm">
                    {completedMissionCount} / 4 Done 🏆
                  </span>
                </div>

                {/* 4 Soccer Cones Stepper */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {missionSteps.map((step) => (
                    <div
                      key={step.key}
                      className={`comic-btn p-3.5 text-left flex flex-col justify-between min-h-[118px] ${
                        step.done ? 'bg-emerald-200' : 'bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => navigate(step.route)}
                        className="text-left flex-1 flex flex-col justify-between w-full focus:outline-none"
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="text-2xl">{step.emoji}</span>
                          <span
                            className={`text-xs font-black px-2 py-0.5 rounded-full border-2 border-slate-900 ${
                              step.done ? 'bg-emerald-400' : 'bg-yellow-300'
                            }`}
                          >
                            {step.done ? '✓ GOAL!' : `Step ${step.num}`}
                          </span>
                        </div>
                        <div className="mt-2">
                          <p className="text-base font-black text-slate-900 leading-tight">{step.title}</p>
                          <p className="text-xs font-bold text-slate-600">{step.sub}</p>
                        </div>
                      </button>
                      {!step.done && (
                        <button
                          type="button"
                          onClick={() => markMissionStep(step.key)}
                          className="mt-2 self-end text-[11px] font-black text-slate-500 hover:text-slate-900 underline"
                        >
                          Skip step ⏭️
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* All 6 Training Stations — Real Reading & Writing Skill Builders */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-5 h-5 text-amber-500" /> Training Pitch — Pick Any Station!
                </h3>
                <button
                  type="button"
                  onClick={() => navigate('locker')}
                  className="text-xs font-black bg-yellow-200 border-2 border-slate-900 px-3 py-1 rounded-full"
                >
                  🏆 Sticker Locker
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {[
                  {
                    route: 'heggerty' as Route,
                    title: 'Sound Ears Warm-Up',
                    tag: 'Heggerty + Elkonin',
                    desc: 'Blend, isolate & stretch words into 3 sound boxes!',
                    emoji: '🎧',
                    bg: 'from-sky-100 to-cyan-100',
                  },
                  {
                    route: 'phonics' as Route,
                    title: 'Phonics Striker',
                    tag: `UFLI Level ${profile.currentPhonicsLevel}`,
                    desc: 'Sound dots, CVC blending & vowel spotlight goals!',
                    emoji: '⚽',
                    bg: 'from-emerald-100 to-lime-100',
                  },
                  {
                    route: 'sight' as Route,
                    title: 'Heart Word Goalie',
                    tag: 'Dolch & Fry PDFs',
                    desc: 'Learn tricky ❤️ heart parts and block goalie shots!',
                    emoji: '🧤',
                    bg: 'from-rose-100 to-pink-100',
                  },
                  {
                    route: 'printing' as Route,
                    title: 'Printing Like a Pro!',
                    tag: 'Sunny Hill Method',
                    desc: 'Self-talk, top-to-bottom cues & circle your best letter!',
                    emoji: '✍️',
                    bg: 'from-amber-100 to-yellow-100',
                  },
                  {
                    route: 'comics' as Route,
                    title: 'Supa Pup Comics',
                    tag: 'Decodable Readers',
                    desc: 'Tap any word for help + picture clues & story talk!',
                    emoji: '📖',
                    bg: 'from-blue-100 to-indigo-100',
                  },
                  {
                    route: 'writer' as Route,
                    title: 'Comic Story Studio',
                    tag: 'Draw + Sentences',
                    desc: 'Draw, stamp & write with capitals & finger spaces!',
                    emoji: '🎨',
                    bg: 'from-purple-100 to-fuchsia-100',
                  },
                ].map((card) => (
                  <button
                    key={card.route}
                    type="button"
                    onClick={() => navigate(card.route)}
                    className={`comic-card p-4 text-left bg-gradient-to-br ${card.bg} hover:scale-[1.01] active:scale-[0.99] transition-transform flex items-start gap-3.5`}
                  >
                    <div className="w-14 h-14 rounded-2xl bg-white border-[3px] border-slate-900 shadow-comic-sm flex items-center justify-center text-3xl shrink-0">
                      {card.emoji}
                    </div>
                    <div className="min-w-0">
                      <span className="inline-block text-[10px] font-black uppercase bg-white border border-slate-900 px-2 py-0.5 rounded-full">
                        {card.tag}
                      </span>
                      <h4 className="text-lg font-black text-slate-900 leading-tight mt-1">{card.title}</h4>
                      <p className="text-xs font-bold text-slate-700 mt-0.5 leading-snug">{card.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {route === 'heggerty' && (
          <SoundEarsStation
            profile={profile}
            onAttempt={handleAttempt}
            onCompleteSession={() => markMissionStep('heggertyDone')}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'phonics' && (
          <PhonicsStrikerStation
            profile={profile}
            onAttempt={handleAttempt}
            onCompleteSession={() => markMissionStep('phonicsDone')}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'sight' && (
          <HeartWordsStation
            profile={profile}
            onChangeDeck={(deck: SightWordDeck) => setProfile((p) => ({ ...p, currentSightDeck: deck }))}
            onAttempt={handleAttempt}
            onCompleteSession={() => markMissionStep('phonicsDone')}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'printing' && (
          <PrintingProStation
            profile={profile}
            onAttempt={handleAttempt}
            onCompleteSession={() => markMissionStep('printingDone')}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'comics' && (
          <ComicReaderStation
            profile={profile}
            onCompleteComic={handleCompleteComicBook}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'writer' && (
          <ComicWriterStation
            profile={profile}
            onSaveComic={handleSaveComic}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'locker' && (
          <TrophyLocker
            profile={profile}
            onUnlockSticker={(id, cost) =>
              setProfile((p) => ({
                ...p,
                stars: Math.max(0, p.stars - cost),
                unlockedStickers: Array.from(new Set([...p.unlockedStickers, id])),
                equippedAccessory: id,
              }))
            }
            onEquipSticker={(id) => setProfile((p) => ({ ...p, equippedAccessory: id }))}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'parent' && (
          <ParentDashboard
            profile={profile}
            onUpdateProfile={(updater) => setProfile(updater)}
            onBack={() => navigate('home')}
          />
        )}
      </main>

      {/* Mobile & Tablet Friendly Bottom Navigation Bar */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white border-t-[3px] border-slate-900 pb-safe">
        <div className="max-w-4xl mx-auto grid grid-cols-6 gap-1 px-2 pt-1.5">
          {[
            { route: 'home' as Route, label: 'HQ', icon: Home },
            { route: 'heggerty' as Route, label: 'Sounds', icon: Headphones },
            { route: 'phonics' as Route, label: 'CVC', icon: Sparkles },
            { route: 'sight' as Route, label: 'Hearts', icon: Heart },
            { route: 'printing' as Route, label: 'Print', icon: PenTool },
            { route: 'comics' as Route, label: 'Comics', icon: BookOpen },
          ].map(({ route: r, label, icon: Icon }) => {
            const active = route === r || (r === 'comics' && route === 'writer');
            return (
              <button
                key={r}
                type="button"
                onClick={() => navigate(r)}
                className={`flex flex-col items-center py-1.5 rounded-xl transition-colors ${
                  active ? 'bg-yellow-300 border-2 border-slate-900 -mt-1 shadow-comic-sm' : 'text-slate-600'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-black mt-0.5">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Quick Grown-Up Gate Modal for Parent Dashboard */}
      {parentGateOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="comic-card p-6 max-w-sm w-full space-y-4 animate-pop">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-900">👨‍👩‍👦 Grown-Up Check</h3>
              <button
                type="button"
                onClick={() => {
                  setParentGateOpen(false);
                  setGateInput('');
                }}
                className="text-sm font-black text-slate-500"
              >
                ✕
              </button>
            </div>
            <p className="text-sm font-bold text-slate-700">
              Quick parent check so Iliya stays in kid mode: What is <strong>7 + 5</strong>?
            </p>
            <input
              type="number"
              inputMode="numeric"
              value={gateInput}
              onChange={(e) => setGateInput(e.target.value)}
              placeholder="Answer..."
              className="w-full px-4 py-2.5 text-lg font-black border-2 border-slate-900 rounded-xl"
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setParentGateOpen(false);
                  setGateInput('');
                }}
                className="comic-btn bg-slate-100 px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (gateInput.trim() === '12') {
                    setParentGateOpen(false);
                    setGateInput('');
                    navigate('parent');
                  }
                }}
                className="comic-btn bg-emerald-400 px-5 py-2 text-sm flex items-center gap-1"
              >
                <Trophy className="w-4 h-4" /> Open Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
