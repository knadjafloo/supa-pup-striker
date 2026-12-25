import { PHONICS_WORDS, PhonicsWord, ShortVowel, HEGGERTY_DRILLS, HeggertyDrill } from '../data/phonics';
import { ALL_SIGHT_WORDS, SightWordDeck, SightWordItem, buildCustomSightWord } from '../data/sightWords';
import { PRINTING_GROUPS, PrintingGroupId } from '../data/printingLikeAPro';

export interface SkillRecord {
  attempts: number;
  correct: number;
  hinted: number;
  box: number; // Leitner box 0..4
  mastery: number; // 0..100
  lastSeen: number; // epoch ms
  nextDue: number; // epoch ms
  consecutiveMisses: number;
}

export interface DailyMissionState {
  date: string; // YYYY-MM-DD
  heggertyDone: boolean;
  phonicsDone: boolean;
  printingDone: boolean;
  comicDone: boolean;
  minutesToday: number;
}

export interface SavedComicPage {
  id: string;
  createdAt: number;
  sentence: string;
  drawingDataUrl: string;
  stamps: Array<{ emoji: string; x: number; y: number }>;
  checksPassed: number;
}

export interface LearnerProfile {
  name: string;
  stars: number;
  goalsScored: number;
  streakDays: number;
  lastActiveDate: string;
  currentPhonicsLevel: number; // 1..7
  currentSightDeck: SightWordDeck;
  currentPrintingGroup: PrintingGroupId;
  skills: Record<string, SkillRecord>;
  mission: DailyMissionState;
  weeklyMinutes: Record<string, number>; // YYYY-MM-DD -> minutes
  unlockedStickers: string[];
  equippedAccessory: string;
  customWords: string[];
  savedComics: SavedComicPage[];
  completedComics: string[];
  parentLegibilityFlags: Record<string, boolean>;
  soundEnabled: boolean;
  speechRate: number; // 0.75..1.05
}

export const STICKER_REWARDS = [
  { id: 'soccer-star', emoji: '⚽', name: 'Golden Striker Ball', cost: 0 },
  { id: 'red-cape', emoji: '🦸', name: 'Supa Red Cape', cost: 15 },
  { id: 'comic-pow', emoji: '💥', name: 'Comic POW! Badge', cost: 30 },
  { id: 'trophy-cup', emoji: '🏆', name: 'Vacation World Cup', cost: 50 },
  { id: 'robot-pal', emoji: '🤖', name: 'Robo-Goalie Pal', cost: 70 },
  { id: 'jet-flyer', emoji: '✈️', name: 'Supa Vacation Jet', cost: 90 },
  { id: 'dino-kick', emoji: '🦖', name: 'T-Rex Striker', cost: 115 },
  { id: 'crown-pro', emoji: '👑', name: 'Printing Pro Crown', cost: 140 },
  { id: 'rocket-dog', emoji: '🚀', name: 'Rocket Pup', cost: 170 },
  { id: 'rainbow-star', emoji: '🌈', name: 'Rainbow Reader', cost: 200 },
];

const STORAGE_KEY = 'supa_pup_striker_iliya_v1';

export function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDefaultProfile(): LearnerProfile {
  const today = todayISO();
  return {
    name: 'Iliya',
    stars: 10,
    goalsScored: 0,
    streakDays: 1,
    lastActiveDate: today,
    currentPhonicsLevel: 1,
    currentSightDeck: 'dolch-prek',
    currentPrintingGroup: 'downers',
    skills: {},
    mission: {
      date: today,
      heggertyDone: false,
      phonicsDone: false,
      printingDone: false,
      comicDone: false,
      minutesToday: 0,
    },
    weeklyMinutes: { [today]: 0 },
    unlockedStickers: ['soccer-star'],
    equippedAccessory: 'soccer-star',
    customWords: ['Dogman', 'soccer', 'goal'],
    savedComics: [],
    completedComics: [],
    parentLegibilityFlags: {
      spacing: true,
      reversals_bd: false,
      reversals_pq: false,
      case_confusion: true,
      no_floaters: true,
    },
    soundEnabled: true,
    speechRate: 0.88,
  };
}

export function loadProfile(): LearnerProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProfile();
    const parsed = JSON.parse(raw) as Partial<LearnerProfile>;
    const base = createDefaultProfile();
    const merged: LearnerProfile = {
      ...base,
      ...parsed,
      mission: parsed.mission?.date === todayISO() ? parsed.mission : base.mission,
      skills: parsed.skills || {},
      weeklyMinutes: parsed.weeklyMinutes || base.weeklyMinutes,
      unlockedStickers: parsed.unlockedStickers?.length ? parsed.unlockedStickers : base.unlockedStickers,
      customWords: parsed.customWords || base.customWords,
      savedComics: parsed.savedComics || [],
      completedComics: parsed.completedComics || [],
      parentLegibilityFlags: { ...base.parentLegibilityFlags, ...(parsed.parentLegibilityFlags || {}) },
    };

    // Update streak if new day
    const today = todayISO();
    if (merged.lastActiveDate !== today) {
      const prev = new Date(merged.lastActiveDate + 'T00:00:00');
      const cur = new Date(today + 'T00:00:00');
      const diffDays = Math.round((cur.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        merged.streakDays += 1;
      } else if (diffDays > 1) {
        merged.streakDays = 1;
      }
      merged.lastActiveDate = today;
    }
    return merged;
  } catch {
    return createDefaultProfile();
  }
}

export function saveProfile(profile: LearnerProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

// Record an adaptive learning event (updates Leitner box, mastery, vowel diagnostics, auto-leveling)
export function recordSkillAttempt(
  profile: LearnerProfile,
  skillKey: string,
  correct: boolean,
  usedHint: boolean,
  extraTagKey?: string
): LearnerProfile {
  const now = Date.now();
  const nextSkills = { ...profile.skills };

  const updateKey = (key: string, isCorrect: boolean, hinted: boolean) => {
    const prev: SkillRecord = nextSkills[key] || {
      attempts: 0,
      correct: 0,
      hinted: 0,
      box: 0,
      mastery: 35,
      lastSeen: 0,
      nextDue: 0,
      consecutiveMisses: 0,
    };

    const attempts = prev.attempts + 1;
    const correctCount = prev.correct + (isCorrect ? 1 : 0);
    const hintedCount = prev.hinted + (hinted ? 1 : 0);

    let box = prev.box;
    let mastery = prev.mastery;
    let consecutiveMisses = prev.consecutiveMisses;

    if (isCorrect && !hinted) {
      box = Math.min(4, prev.box + 1);
      mastery = Math.min(100, Math.round(prev.mastery + (100 - prev.mastery) * 0.34));
      consecutiveMisses = 0;
    } else if (isCorrect && hinted) {
      // Succeeded with scaffolding: small positive boost, keep in review soon!
      box = Math.max(1, prev.box);
      mastery = Math.min(85, Math.round(prev.mastery + 10));
      consecutiveMisses = 0;
    } else {
      // Missed: drop box to 0 so it returns soon with supportive scaffolding
      box = 0;
      mastery = Math.max(10, Math.round(prev.mastery - 16));
      consecutiveMisses = prev.consecutiveMisses + 1;
    }

    // Spaced repetition intervals (in minutes -> days)
    const intervalsMs = [
      2 * 60 * 1000, // Box 0: 2 min (revisit soon!)
      12 * 60 * 60 * 1000, // Box 1: 12 hours
      2 * 24 * 60 * 60 * 1000, // Box 2: 2 days
      5 * 24 * 60 * 60 * 1000, // Box 3: 5 days
      12 * 24 * 60 * 60 * 1000, // Box 4: 12 days
    ];

    nextSkills[key] = {
      attempts,
      correct: correctCount,
      hinted: hintedCount,
      box,
      mastery,
      lastSeen: now,
      nextDue: now + intervalsMs[box],
      consecutiveMisses,
    };
  };

  updateKey(skillKey, correct, usedHint);
  if (extraTagKey) {
    updateKey(extraTagKey, correct, usedHint);
  }

  // Auto-level check for UFLI Phonics (1..7)
  let currentPhonicsLevel = profile.currentPhonicsLevel;
  const levelWords = PHONICS_WORDS.filter((w) => w.level === currentPhonicsLevel);
  const masteredCount = levelWords.filter((w) => (nextSkills[`phonics:${w.word}`]?.mastery ?? 0) >= 72).length;
  if (levelWords.length > 0 && masteredCount / levelWords.length >= 0.7 && currentPhonicsLevel < 7) {
    currentPhonicsLevel += 1;
  }

  // Auto-advance Printing Like a Pro group when all lowercase letters in group reach mastery >= 70
  let currentPrintingGroup = profile.currentPrintingGroup;
  const groupIdx = PRINTING_GROUPS.findIndex((g) => g.id === currentPrintingGroup);
  if (groupIdx >= 0 && groupIdx < PRINTING_GROUPS.length - 1) {
    const grp = PRINTING_GROUPS[groupIdx];
    const allMastered = grp.lowercaseLetters.every((ch) => (nextSkills[`print:${ch}`]?.mastery ?? 0) >= 70);
    if (allMastered) {
      currentPrintingGroup = PRINTING_GROUPS[groupIdx + 1].id;
    }
  }

  const today = todayISO();
  const prevMinutes = profile.weeklyMinutes[today] || 0;
  const addedMin = 0.5; // Increment active learning time smoothly

  return {
    ...profile,
    stars: profile.stars + (correct ? (usedHint ? 2 : 4) : 1), // Always reward effort!
    goalsScored: profile.goalsScored + (correct ? 1 : 0),
    currentPhonicsLevel,
    currentPrintingGroup,
    skills: nextSkills,
    mission: {
      ...profile.mission,
      date: today,
      minutesToday: Math.round((profile.mission.minutesToday + addedMin) * 10) / 10,
    },
    weeklyMinutes: {
      ...profile.weeklyMinutes,
      [today]: Math.round((prevMinutes + addedMin) * 10) / 10,
    },
  };
}

// Adaptive selector for Phonics Striker: balances tricky review + current UFLI level + confidence builder
export function selectAdaptivePhonicsQueue(
  profile: LearnerProfile,
  count = 6,
  focusLevel?: number
): PhonicsWord[] {
  const now = Date.now();
  const targetLevel = focusLevel ?? profile.currentPhonicsLevel;

  // Pool: current level + prior levels for spaced review
  const eligible = focusLevel
    ? PHONICS_WORDS.filter((w) => w.level === focusLevel)
    : PHONICS_WORDS.filter((w) => w.level <= Math.min(7, targetLevel));

  const scored = eligible.map((word) => {
    const rec = profile.skills[`phonics:${word.word}`];
    const vowelRec = profile.skills[`vowel:${word.vowel}`];
    let priority = 0;

    if (!rec) {
      // Unseen word at current level gets high priority
      priority += word.level === targetLevel ? 60 : 25;
    } else {
      // Struggled or due for review -> highest priority!
      if (rec.consecutiveMisses > 0) priority += 90;
      if (rec.mastery < 60) priority += 55;
      if (rec.nextDue <= now) priority += 40;
      if (rec.mastery >= 85) priority -= 30; // Already mastered
    }

    // Boost words containing a vowel Iliya struggles with!
    if (vowelRec && vowelRec.mastery < 60) {
      priority += 25;
    }

    // Small randomness so sessions stay fresh
    priority += Math.random() * 18;
    return { word, priority };
  });

  scored.sort((a, b) => b.priority - a.priority);
  const picked = scored.slice(0, count).map((s) => s.word);

  // Ensure at least 1 confidence-booster word if we have mastered words
  if (!focusLevel && picked.length >= 4) {
    const easyWord = eligible.find((w) => (profile.skills[`phonics:${w.word}`]?.mastery ?? 0) >= 80);
    if (easyWord && !picked.some((p) => p.id === easyWord.id)) {
      picked[picked.length - 1] = easyWord;
    }
  }
  return picked;
}

export function selectAdaptiveHeggertyQueue(profile: LearnerProfile, count = 4): HeggertyDrill[] {
  const scored = HEGGERTY_DRILLS.map((drill) => {
    const rec = profile.skills[`heggerty:${drill.id}`];
    let priority = !rec ? 55 : rec.mastery < 65 ? 85 : rec.nextDue <= Date.now() ? 45 : 15;
    priority += Math.random() * 20;
    return { drill, priority };
  });
  scored.sort((a, b) => b.priority - a.priority);
  return scored.slice(0, count).map((s) => s.drill);
}

export function getDeckSightWords(profile: LearnerProfile, deck: SightWordDeck): SightWordItem[] {
  if (deck === 'iliya-custom') {
    const list = profile.customWords.length ? profile.customWords : ['Dogman', 'soccer', 'goal'];
    return list.map(buildCustomSightWord);
  }
  return ALL_SIGHT_WORDS.filter((w) => w.deck === deck);
}

export function selectAdaptiveSightQueue(
  profile: LearnerProfile,
  deck: SightWordDeck,
  count = 6
): SightWordItem[] {
  const pool = getDeckSightWords(profile, deck);
  const now = Date.now();
  const scored = pool.map((item) => {
    const rec = profile.skills[`sight:${item.word.toLowerCase()}`];
    let priority = 0;
    if (!rec) priority += 55;
    else {
      if (rec.consecutiveMisses > 0) priority += 95;
      if (rec.mastery < 65) priority += 60;
      if (rec.nextDue <= now) priority += 40;
      if (rec.mastery >= 85) priority -= 30;
    }
    priority += Math.random() * 18;
    return { item, priority };
  });
  scored.sort((a, b) => b.priority - a.priority);
  return scored.slice(0, Math.min(count, pool.length)).map((s) => s.item);
}

// Compute vowel mastery diagnostics for Parent Dashboard & Adaptive Coaching
export function getVowelDiagnostics(profile: LearnerProfile): Array<{ vowel: ShortVowel; label: string; mastery: number; attempts: number }> {
  const vowels: Array<{ vowel: ShortVowel; label: string }> = [
    { vowel: 'a', label: 'Short a (cat)' },
    { vowel: 'i', label: 'Short i (pig)' },
    { vowel: 'o', label: 'Short o (dog)' },
    { vowel: 'u', label: 'Short u (pup)' },
    { vowel: 'e', label: 'Short e (net)' },
    { vowel: 'digraph', label: 'Digraphs (sh/ch/th/ck)' },
  ];

  return vowels.map(({ vowel, label }) => {
    const words = PHONICS_WORDS.filter((w) => w.vowel === vowel);
    const records = words
      .map((w) => profile.skills[`phonics:${w.word}`])
      .filter((r): r is SkillRecord => Boolean(r));
    const attempts = records.reduce((sum, r) => sum + r.attempts, 0);
    const mastery = records.length
      ? Math.round(records.reduce((sum, r) => sum + r.mastery, 0) / records.length)
      : 0;
    return { vowel, label, mastery, attempts };
  });
}

// Surface the top tricky items Iliya needs support on next
export function getTrickyFocusItems(profile: LearnerProfile): {
  phonics: string[];
  sight: string[];
  printing: string[];
} {
  const entries = Object.entries(profile.skills);
  const findWeak = (prefix: string) =>
    entries
      .filter(([k, r]) => k.startsWith(prefix) && r.attempts > 0 && (r.mastery < 65 || r.consecutiveMisses > 0))
      .sort((a, b) => a[1].mastery - b[1].mastery)
      .slice(0, 6)
      .map(([k]) => k.slice(prefix.length));

  return {
    phonics: findWeak('phonics:'),
    sight: findWeak('sight:'),
    printing: findWeak('print:'),
  };
}

// Compact offline backup/transfer code for moving progress between phone & iPad
export function exportProgressCode(profile: LearnerProfile): string {
  // Exclude large drawing data URLs from quick text code so it stays easy to copy/paste
  const slim = {
    ...profile,
    savedComics: profile.savedComics.map((c) => ({ ...c, drawingDataUrl: '' })),
  };
  const json = JSON.stringify(slim);
  return btoa(unescape(encodeURIComponent(json)));
}

export function importProgressCode(code: string): LearnerProfile | null {
  try {
    const json = decodeURIComponent(escape(atob(code.trim())));
    const parsed = JSON.parse(json) as Partial<LearnerProfile>;
    if (!parsed || typeof parsed !== 'object' || !parsed.skills) return null;
    const base = createDefaultProfile();
    return {
      ...base,
      ...parsed,
      mission: parsed.mission?.date === todayISO() ? parsed.mission : base.mission,
    };
  } catch {
    return null;
  }
}
