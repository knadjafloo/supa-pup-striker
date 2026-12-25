import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Volume2,
  VolumeX,
  Trophy,
  Settings,
  Home,
  BookOpen,
  PenTool,
  Flame,
  Play,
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
  | 'comics'
  | 'printing'
  | 'writer'
  | 'locker'
  | 'parent';

const READING_TABS: Array<{ route: Route; emoji: string; label: string; short: string }> = [
  { route: 'heggerty', emoji: '🎧', label: '1. Sounds (Heggerty)', short: '1. Sounds' },
  { route: 'phonics', emoji: '⚽', label: '2. CVC Words (UFLI)', short: '2. CVC Words' },
  { route: 'sight', emoji: '❤️', label: '3. Sight Words', short: '3. Sight Words' },
  { route: 'comics', emoji: '📖', label: '4. Read Comics', short: '4. Comics' },
];

const WRITING_TABS: Array<{ route: Route; emoji: string; label: string; short: string }> = [
  { route: 'printing', emoji: '✍️', label: '1. Print Letters (Printing Like a Pro!)', short: '1. Print Letters' },
  { route: 'writer', emoji: '🎨', label: '2. Write Comic Story (Sentences)', short: '2. Write Story' },
];

export function App() {
  const [profile, setProfile] = useState<LearnerProfile>(() => loadProfile());
  const [route, setRoute] = useState<Route>('home');
  const [lastReadingRoute, setLastReadingRoute] = useState<Route>('phonics');
  const [lastWritingRoute, setLastWritingRoute] = useState<Route>('printing');
  const [parentGateOpen, setParentGateOpen] = useState(false);
  const [gateInput, setGateInput] = useState('');

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  const isReadingRoute = ['heggerty', 'phonics', 'sight', 'comics'].includes(route);
  const isWritingRoute = ['printing', 'writer'].includes(route);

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
    if (['heggerty', 'phonics', 'sight', 'comics'].includes(next)) {
      setLastReadingRoute(next);
    } else if (['printing', 'writer'].includes(next)) {
      setLastWritingRoute(next);
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const missionSteps = [
    {
      key: 'heggertyDone' as const,
      route: 'heggerty' as Route,
      num: 1,
      title: 'Sounds',
      emoji: '🎧',
      done: profile.mission.heggertyDone,
    },
    {
      key: 'phonicsDone' as const,
      route: 'phonics' as Route,
      num: 2,
      title: 'CVC Words',
      emoji: '⚽',
      done: profile.mission.phonicsDone,
    },
    {
      key: 'printingDone' as const,
      route: 'printing' as Route,
      num: 3,
      title: 'Print Letters',
      emoji: '✍️',
      done: profile.mission.printingDone,
    },
    {
      key: 'comicDone' as const,
      route: 'comics' as Route,
      num: 4,
      title: 'Comic Story',
      emoji: '📖',
      done: profile.mission.comicDone,
    },
  ];

  const completedMissionCount = missionSteps.filter((s) => s.done).length;
  const nextMissionStep = missionSteps.find((s) => !s.done);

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
            <button
              type="button"
              onClick={() => navigate('locker')}
              className="bg-yellow-300 border-2 border-slate-900 rounded-full px-2.5 py-1 text-xs sm:text-sm font-black shadow-comic-sm flex items-center gap-1"
              title="Open Iliya's Rewards Locker"
            >
              ⭐ {profile.stars}
            </button>

            <div className="hidden sm:flex bg-orange-200 border-2 border-slate-900 rounded-full px-2.5 py-1 text-xs font-black items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-orange-600 fill-orange-500" /> {profile.streakDays}d
            </div>

            <button
              type="button"
              onClick={() => setProfile((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
              className="bg-white border-2 border-slate-900 rounded-full p-1.5 shadow-comic-sm"
              aria-label="Toggle sound"
            >
              {profile.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>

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

        {/* Crystal-Clear Sub-Navigation Bar when inside Reading or Writing */}
        {isReadingRoute && (
          <div className="bg-sky-100 border-t-2 border-slate-900">
            <div className="max-w-4xl mx-auto px-3 py-2 flex items-center gap-2 overflow-x-auto">
              <span className="text-xs font-black uppercase text-sky-900 shrink-0 mr-1">📖 READING:</span>
              {READING_TABS.map((t) => (
                <button
                  key={t.route}
                  type="button"
                  onClick={() => navigate(t.route)}
                  className={`text-xs sm:text-sm font-black px-3 py-1 rounded-full border-2 border-slate-900 whitespace-nowrap transition-transform ${
                    route === t.route ? 'bg-yellow-300 shadow-comic-sm scale-105' : 'bg-white hover:bg-sky-50'
                  }`}
                >
                  {t.emoji} {t.short}
                </button>
              ))}
            </div>
          </div>
        )}

        {isWritingRoute && (
          <div className="bg-amber-100 border-t-2 border-slate-900">
            <div className="max-w-4xl mx-auto px-3 py-2 flex items-center gap-2 overflow-x-auto">
              <span className="text-xs font-black uppercase text-amber-900 shrink-0 mr-1">✍️ WRITING:</span>
              {WRITING_TABS.map((t) => (
                <button
                  key={t.route}
                  type="button"
                  onClick={() => navigate(t.route)}
                  className={`text-xs sm:text-sm font-black px-3 py-1 rounded-full border-2 border-slate-900 whitespace-nowrap transition-transform ${
                    route === t.route ? 'bg-yellow-300 shadow-comic-sm scale-105' : 'bg-white hover:bg-amber-50'
                  }`}
                >
                  {t.emoji} {t.short}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-3 sm:px-5 py-4 sm:py-5 pb-24">
        {route === 'home' && (
          <div className="space-y-5">
            {/* Compact Today's Guided Plan Strip (1 tap to start next recommended step, or skip!) */}
            <section className="comic-card overflow-hidden">
              <div className="pitch-stripes p-4 border-b-[3px] border-slate-900 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        "Hey Iliya! Ready for today's Supa Pup soccer reading and printing mission? Let's score some goals!",
                        profile.speechRate
                      )
                    }
                    className="bg-yellow-200 border-2 border-slate-900 rounded-2xl p-1 shrink-0"
                    title="Tap to hear Coach Supa Pup"
                  >
                    <SupaPupMascot
                      mood={completedMissionCount === 4 ? 'goal' : 'happy'}
                      size={56}
                      accessory={profile.equippedAccessory}
                    />
                  </button>
                  <div>
                    <span className="inline-block bg-yellow-300 border-2 border-slate-900 px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase">
                      Today&apos;s 15-Min Plan • {completedMissionCount}/4 Done 🏆
                    </span>
                    <h2 className="text-lg sm:text-xl font-black text-white drop-shadow-[1.5px_1.5px_0_#0f172a] mt-0.5">
                      {nextMissionStep
                        ? `Up Next: ${nextMissionStep.emoji} ${nextMissionStep.title}`
                        : `World Cup Champion ${profile.name}! Pick any activity below!`}
                    </h2>
                  </div>
                </div>

                {nextMissionStep && (
                  <button
                    type="button"
                    onClick={() => navigate(nextMissionStep.route)}
                    className="comic-btn bg-yellow-300 text-slate-900 px-4 py-2.5 text-sm sm:text-base flex items-center gap-1.5"
                  >
                    <Play className="w-4 h-4 fill-slate-900" /> Start {nextMissionStep.title}
                  </button>
                )}
              </div>

              {/* Slim 4-Step Progress Pills (click to jump or skip) */}
              <div className="p-3 bg-white grid grid-cols-2 sm:grid-cols-4 gap-2">
                {missionSteps.map((step) => (
                  <div
                    key={step.key}
                    className={`rounded-xl border-2 border-slate-900 px-2.5 py-2 flex items-center justify-between gap-1 ${
                      step.done ? 'bg-emerald-200' : 'bg-slate-50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => navigate(step.route)}
                      className="text-left flex items-center gap-1.5 min-w-0 flex-1"
                    >
                      <span className="text-lg">{step.done ? '✅' : step.emoji}</span>
                      <span className="text-xs font-black text-slate-900 truncate">
                        {step.num}. {step.title}
                      </span>
                    </button>
                    {!step.done && (
                      <button
                        type="button"
                        onClick={() => markMissionStep(step.key)}
                        className="text-[10px] font-black text-slate-500 hover:text-slate-900 underline shrink-0"
                        title="Skip this step today"
                      >
                        Skip
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* TWO CRYSTAL-CLEAR SECTIONS: READING vs WRITING */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* SECTION A: READING */}
              <section className="comic-card overflow-hidden flex flex-col">
                <div className="bg-sky-400 border-b-[3px] border-slate-900 px-4 py-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                      📖 READING
                    </h3>
                    <p className="text-xs font-extrabold text-sky-950">
                      Sounds, CVC words, Sight Words &amp; Comics
                    </p>
                  </div>
                  <span className="text-xs font-black bg-white border-2 border-slate-900 px-2.5 py-1 rounded-full">
                    Level {profile.currentPhonicsLevel}
                  </span>
                </div>

                <div className="p-3.5 space-y-2.5 bg-sky-50/50 flex-1">
                  {[
                    {
                      route: 'heggerty' as Route,
                      emoji: '🎧',
                      title: '1. Sound Ears (Heggerty)',
                      desc: 'Blend & stretch 3 sounds in Elkonin boxes',
                      badge: 'Warm-Up',
                      bg: 'bg-white hover:bg-sky-100',
                    },
                    {
                      route: 'phonics' as Route,
                      emoji: '⚽',
                      title: '2. CVC Words Soccer (UFLI)',
                      desc: 'Read short-vowel words with sound dots & score!',
                      badge: `Lvl ${profile.currentPhonicsLevel}`,
                      bg: 'bg-white hover:bg-emerald-100',
                    },
                    {
                      route: 'sight' as Route,
                      emoji: '❤️',
                      title: '3. Sight Words (Dolch & Fry)',
                      desc: 'Learn tricky Heart Words & block goalie shots',
                      badge: 'Goalie',
                      bg: 'bg-white hover:bg-rose-100',
                    },
                    {
                      route: 'comics' as Route,
                      emoji: '📖',
                      title: '4. Read Mini-Comics',
                      desc: '5 Supa Pup stories — tap any word for help!',
                      badge: `${profile.completedComics.length}/5`,
                      bg: 'bg-white hover:bg-blue-100',
                    },
                  ].map((item) => (
                    <button
                      key={item.route}
                      type="button"
                      onClick={() => navigate(item.route)}
                      className={`w-full comic-btn p-3 text-left flex items-center gap-3 ${item.bg}`}
                    >
                      <span className="w-12 h-12 rounded-2xl bg-sky-100 border-2 border-slate-900 flex items-center justify-center text-2xl shrink-0">
                        {item.emoji}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-base font-black text-slate-900 leading-tight">{item.title}</p>
                        <p className="text-xs font-bold text-slate-600 mt-0.5">{item.desc}</p>
                      </div>
                      <span className="text-[11px] font-black bg-yellow-200 border-2 border-slate-900 px-2 py-0.5 rounded-full shrink-0">
                        {item.badge}
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              {/* SECTION B: WRITING */}
              <section className="comic-card overflow-hidden flex flex-col">
                <div className="bg-amber-400 border-b-[3px] border-slate-900 px-4 py-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                      ✍️ WRITING
                    </h3>
                    <p className="text-xs font-extrabold text-amber-950">
                      Neat letters (Printing Like a Pro!) &amp; Sentences
                    </p>
                  </div>
                  <span className="text-xs font-black bg-white border-2 border-slate-900 px-2.5 py-1 rounded-full capitalize">
                    {profile.currentPrintingGroup}
                  </span>
                </div>

                <div className="p-3.5 space-y-3 bg-amber-50/50 flex-1 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => navigate('printing')}
                      className="w-full comic-btn p-4 text-left flex items-center gap-3.5 bg-white hover:bg-amber-100"
                    >
                      <span className="w-14 h-14 rounded-2xl bg-amber-100 border-2 border-slate-900 flex items-center justify-center text-3xl shrink-0">
                        ✍️
                      </span>
                      <div className="flex-1 min-w-0">
                        <span className="inline-block text-[10px] font-black uppercase bg-amber-200 border border-slate-900 px-2 py-0.5 rounded-full mb-1">
                          Sunny Hill Method
                        </span>
                        <p className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                          1. Print Letters (Printing Like a Pro!)
                        </p>
                        <p className="text-xs font-bold text-slate-600 mt-0.5">
                          Watch strokes, say self-talk, trace on lines &amp; circle your best letter!
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate('writer')}
                      className="w-full comic-btn p-4 text-left flex items-center gap-3.5 bg-white hover:bg-purple-100"
                    >
                      <span className="w-14 h-14 rounded-2xl bg-purple-100 border-2 border-slate-900 flex items-center justify-center text-3xl shrink-0">
                        🎨
                      </span>
                      <div className="flex-1 min-w-0">
                        <span className="inline-block text-[10px] font-black uppercase bg-purple-200 border border-slate-900 px-2 py-0.5 rounded-full mb-1">
                          Capitals + Finger Spaces
                        </span>
                        <p className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                          2. Write a Comic Story
                        </p>
                        <p className="text-xs font-bold text-slate-600 mt-0.5">
                          Draw &amp; stamp a comic panel, then write a real sentence!
                        </p>
                      </div>
                    </button>
                  </div>

                  {/* Quick Coach Tip & Rewards Shortcut */}
                  <div className="pt-1">
                    <CoachBubble
                      mood="coach"
                      accessory={profile.equippedAccessory}
                      message="Tip: Tap 📖 Read or ✍️ Write at the bottom anytime to switch activities in 1 tap!"
                    />
                  </div>
                </div>
              </section>
            </div>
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

      {/* Super Clear 4-Tab Bottom Bar: Home | Read | Write | Rewards */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white border-t-[3px] border-slate-900 pb-safe">
        <div className="max-w-4xl mx-auto grid grid-cols-4 gap-2 px-3 pt-1.5">
          {[
            {
              key: 'home',
              label: 'Home',
              icon: Home,
              active: route === 'home',
              onClick: () => navigate('home'),
              activeBg: 'bg-emerald-300',
            },
            {
              key: 'read',
              label: 'Read',
              icon: BookOpen,
              active: isReadingRoute,
              onClick: () => navigate(lastReadingRoute),
              activeBg: 'bg-sky-300',
            },
            {
              key: 'write',
              label: 'Write',
              icon: PenTool,
              active: isWritingRoute,
              onClick: () => navigate(lastWritingRoute),
              activeBg: 'bg-amber-300',
            },
            {
              key: 'locker',
              label: 'Rewards',
              icon: Trophy,
              active: route === 'locker',
              onClick: () => navigate('locker'),
              activeBg: 'bg-yellow-300',
            },
          ].map(({ key, label, icon: Icon, active, onClick, activeBg }) => (
            <button
              key={key}
              type="button"
              onClick={onClick}
              className={`flex flex-col items-center py-1.5 rounded-2xl transition-all ${
                active ? `${activeBg} border-2 border-slate-900 -mt-1.5 shadow-comic-sm` : 'text-slate-600'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-black mt-0.5">{label}</span>
            </button>
          ))}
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
