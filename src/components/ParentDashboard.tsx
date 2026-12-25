import React, { useState } from 'react';
import { Copy, Upload, Plus, X, Volume2, RotateCcw, CheckCircle2, Plane } from 'lucide-react';
import { prefetchAllVoicesForOffline, speakText } from '../engine/audio';
import {
  LearnerProfile,
  getVowelDiagnostics,
  getTrickyFocusItems,
  exportProgressCode,
  importProgressCode,
  createDefaultProfile,
} from '../engine/adaptive';
import { PRINTING_GROUPS, PARENT_LEGIBILITY_ITEMS } from '../data/printingLikeAPro';
import { UFLI_LEVELS } from '../data/phonics';
import { ALL_SIGHT_WORDS } from '../data/sightWords';

interface ParentDashboardProps {
  profile: LearnerProfile;
  onUpdateProfile: (updater: (prev: LearnerProfile) => LearnerProfile) => void;
  onBack: () => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  profile,
  onUpdateProfile,
  onBack,
}) => {
  const [newWord, setNewWord] = useState('');
  const [transferCode, setTransferCode] = useState('');
  const [importInput, setImportInput] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [offlineVoiceProgress, setOfflineVoiceProgress] = useState<{ loaded: number; total: number } | null>(null);

  const vowelStats = getVowelDiagnostics(profile);
  const tricky = getTrickyFocusItems(profile);

  // Sight words mastery count
  const masteredSightCount = ALL_SIGHT_WORDS.filter(
    (w) => (profile.skills[`sight:${w.word.toLowerCase()}`]?.mastery ?? 0) >= 70
  ).length;

  // Last 7 days practice log (matches Sunny Hill Home Practice Chart: 15-20 min, 3-5x/wk!)
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    return { iso, label, minutes: Math.round(profile.weeklyMinutes[iso] || 0) };
  });

  const handleAddCustomWord = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newWord.trim();
    if (!clean) return;
    onUpdateProfile((prev) => ({
      ...prev,
      customWords: Array.from(new Set([...prev.customWords, clean])),
    }));
    setNewWord('');
  };

  const handleExport = () => {
    const code = exportProgressCode(profile);
    setTransferCode(code);
    navigator.clipboard?.writeText(code).catch(() => {});
    setStatusMsg('Transfer code generated & copied! Paste this on your other phone or iPad.');
  };

  const handleImport = () => {
    const loaded = importProgressCode(importInput);
    if (!loaded) {
      setStatusMsg('Could not read that code — please make sure the full transfer code was pasted.');
      return;
    }
    onUpdateProfile(() => loaded);
    setImportInput('');
    setStatusMsg('Progress restored successfully!');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black text-slate-900">👨‍👩‍👦 Parent Coach Dashboard</h2>
          <p className="text-sm font-bold text-slate-600">
            Aligned with BC Grade 1 Proficiency, Heggerty, UFLI, Dolch/Fry &amp; Sunny Hill Printing Like a Pro!
          </p>
        </div>
        <button type="button" onClick={onBack} className="comic-btn bg-yellow-300 px-4 py-2 text-sm">
          Back to Iliya&apos;s App ⚽
        </button>
      </div>

      {/* Top KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="comic-card p-4 bg-emerald-50">
          <p className="text-xs font-black uppercase text-slate-500">Adaptive UFLI Level</p>
          <p className="text-2xl font-black text-slate-900 mt-1">Level {profile.currentPhonicsLevel} / 7</p>
          <p className="text-xs font-bold text-emerald-700">
            {UFLI_LEVELS.find((l) => l.level === profile.currentPhonicsLevel)?.title}
          </p>
        </div>
        <div className="comic-card p-4 bg-rose-50">
          <p className="text-xs font-black uppercase text-slate-500">Sight Words Mastered</p>
          <p className="text-2xl font-black text-slate-900 mt-1">
            {masteredSightCount} / {ALL_SIGHT_WORDS.length}
          </p>
          <p className="text-xs font-bold text-rose-700">Dolch + Fry 100</p>
        </div>
        <div className="comic-card p-4 bg-sky-50">
          <p className="text-xs font-black uppercase text-slate-500">Printing Group</p>
          <p className="text-xl font-black text-slate-900 mt-1 capitalize">{profile.currentPrintingGroup}</p>
          <p className="text-xs font-bold text-sky-700">Sunny Hill Order</p>
        </div>
        <div className="comic-card p-4 bg-amber-50">
          <p className="text-xs font-black uppercase text-slate-500">Minutes Today</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{Math.round(profile.mission.minutesToday)} min</p>
          <p className="text-xs font-bold text-amber-700">Goal: 15–20 min/day</p>
        </div>
      </div>

      {/* Adaptive "Focus Next" Diagnostics */}
      <div className="comic-card p-5 space-y-4">
        <h3 className="text-lg font-black text-slate-900">🎯 Adaptive Engine: Vowel &amp; Tricky Word Diagnostics</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {vowelStats.map((v) => (
            <div key={v.vowel} className="bg-slate-50 border-2 border-slate-900 rounded-2xl p-3">
              <div className="flex justify-between text-xs font-black mb-1">
                <span>{v.label}</span>
                <span>{v.attempts > 0 ? `${v.mastery}% (${v.attempts} tries)` : 'Not tested yet'}</span>
              </div>
              <div className="w-full h-3 bg-white border-2 border-slate-900 rounded-full overflow-hidden">
                <div
                  className={`h-full ${
                    v.mastery >= 75 ? 'bg-emerald-400' : v.mastery >= 45 ? 'bg-yellow-400' : 'bg-rose-400'
                  }`}
                  style={{ width: `${Math.max(v.attempts ? 8 : 0, v.mastery)}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="bg-amber-50 border-2 border-slate-900 rounded-2xl p-3">
            <p className="text-xs font-black uppercase text-slate-600 mb-1.5">Tricky CVC Words (Auto-Queued)</p>
            <div className="flex flex-wrap gap-1.5">
              {tricky.phonics.length ? (
                tricky.phonics.map((w) => (
                  <span key={w} className="text-sm font-black bg-white border border-slate-900 px-2 py-0.5 rounded-lg">
                    {w}
                  </span>
                ))
              ) : (
                <span className="text-xs font-bold text-slate-500">None flagged yet — keep playing!</span>
              )}
            </div>
          </div>

          <div className="bg-rose-50 border-2 border-slate-900 rounded-2xl p-3">
            <p className="text-xs font-black uppercase text-slate-600 mb-1.5">Tricky Sight Words</p>
            <div className="flex flex-wrap gap-1.5">
              {tricky.sight.length ? (
                tricky.sight.map((w) => (
                  <span key={w} className="text-sm font-black bg-white border border-slate-900 px-2 py-0.5 rounded-lg">
                    {w}
                  </span>
                ))
              ) : (
                <span className="text-xs font-bold text-slate-500">None flagged yet!</span>
              )}
            </div>
          </div>

          <div className="bg-purple-50 border-2 border-slate-900 rounded-2xl p-3">
            <p className="text-xs font-black uppercase text-slate-600 mb-1.5">Letters Needing Extra Reps</p>
            <div className="flex flex-wrap gap-1.5">
              {tricky.printing.length ? (
                tricky.printing.map((ch) => (
                  <span key={ch} className="text-sm font-black bg-white border border-slate-900 px-2.5 py-0.5 rounded-lg">
                    {ch}
                  </span>
                ))
              ) : (
                <span className="text-xs font-bold text-slate-500">Looking great so far!</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sunny Hill Home Practice Chart & Legibility Checklist */}
      <div className="comic-card p-5 space-y-4">
        <h3 className="text-lg font-black text-slate-900">✍️ Sunny Hill Printing Like a Pro! Tracker</h3>

        {/* 7-Day Minutes Bar */}
        <div className="grid grid-cols-7 gap-2 text-center">
          {last7Days.map((day) => (
            <div key={day.iso} className="bg-slate-50 border-2 border-slate-900 rounded-xl p-2">
              <p className="text-[11px] font-black text-slate-500">{day.label}</p>
              <p className="text-sm font-black text-slate-900 mt-1">{day.minutes}m</p>
              <span className="text-xs">{day.minutes >= 10 ? '🌟' : day.minutes > 0 ? '⚽' : '·'}</span>
            </div>
          ))}
        </div>

        {/* 5 Lowercase Groups Mastery */}
        <div className="space-y-2">
          {PRINTING_GROUPS.map((g) => {
            const mastered = g.lowercaseLetters.filter((ch) => (profile.skills[`print:${ch}`]?.mastery ?? 0) >= 70).length;
            return (
              <div key={g.id} className="flex items-center justify-between gap-3 text-sm font-bold bg-slate-50 border-2 border-slate-900 rounded-xl px-3 py-2">
                <span>
                  {g.badge} <strong>{g.name}</strong> ({g.lowercaseLetters.join(', ')})
                </span>
                <span className="font-black text-emerald-700">
                  {mastered}/{g.lowercaseLetters.length} mastered
                </span>
              </div>
            );
          })}
        </div>

        {/* Parent Legibility Component Checklist (Page 2 of Home Practice Chart PDF) */}
        <div className="space-y-2 pt-1">
          <p className="text-xs font-black uppercase text-slate-500">
            Parent Observation Checklist (check items to remind Iliya during paper practice):
          </p>
          <div className="space-y-1.5">
            {PARENT_LEGIBILITY_ITEMS.map((item) => {
              const checked = Boolean(profile.parentLegibilityFlags[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onUpdateProfile((prev) => ({
                      ...prev,
                      parentLegibilityFlags: {
                        ...prev.parentLegibilityFlags,
                        [item.id]: !checked,
                      },
                    }))
                  }
                  className={`w-full text-left px-3 py-2 rounded-xl border-2 border-slate-900 text-sm font-bold flex items-center gap-2 ${
                    checked ? 'bg-amber-100' : 'bg-white'
                  }`}
                >
                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${checked ? 'text-amber-600' : 'text-slate-300'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Custom Words & Audio Settings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="comic-card p-5 space-y-3">
          <h3 className="text-base font-black text-slate-900">⭐ Custom Words (From Ms. Smith / Vacation)</h3>
          <form onSubmit={handleAddCustomWord} className="flex gap-2">
            <input
              type="text"
              value={newWord}
              onChange={(e) => setNewWord(e.target.value)}
              placeholder="Add word (e.g. beach, goalie)"
              className="flex-1 px-3 py-2 rounded-xl border-2 border-slate-900 text-sm font-bold"
            />
            <button type="submit" className="comic-btn bg-emerald-400 px-3 py-2 text-sm flex items-center gap-1">
              <Plus className="w-4 h-4" /> Add
            </button>
          </form>
          <div className="flex flex-wrap gap-1.5">
            {profile.customWords.map((w) => (
              <span
                key={w}
                className="inline-flex items-center gap-1 bg-yellow-100 border-2 border-slate-900 px-2.5 py-1 rounded-xl text-sm font-black"
              >
                {w}
                <button
                  type="button"
                  onClick={() =>
                    onUpdateProfile((prev) => ({
                      ...prev,
                      customWords: prev.customWords.filter((item) => item !== w),
                    }))
                  }
                  aria-label={`Remove ${w}`}
                >
                  <X className="w-3.5 h-3.5 text-rose-600" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="comic-card p-5 space-y-3">
          <h3 className="text-base font-black text-slate-900 flex items-center gap-1.5">
            <Volume2 className="w-4 h-4" /> Voice &amp; Level Controls
          </h3>
          <label className="block text-xs font-black text-slate-600">
            Coach Speech Speed: {profile.speechRate.toFixed(2)}x
            <input
              type="range"
              min={0.72}
              max={1.05}
              step={0.03}
              value={profile.speechRate}
              onChange={(e) =>
                onUpdateProfile((prev) => ({ ...prev, speechRate: parseFloat(e.target.value) }))
              }
              className="w-full mt-1"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                speakText(
                  "Hey Iliya! Ready for today's Supa Pup soccer reading and printing mission? Let's score some goals!",
                  profile.speechRate
                )
              }
              className="comic-btn bg-sky-200 px-3 py-1.5 text-xs"
            >
              🔊 Test Studio Voice
            </button>
            <button
              type="button"
              onClick={() => {
                setOfflineVoiceProgress({ loaded: 0, total: 614 });
                prefetchAllVoicesForOffline((loaded, total) => {
                  setOfflineVoiceProgress({ loaded, total });
                });
              }}
              className="comic-btn bg-emerald-200 px-3 py-1.5 text-xs inline-flex items-center gap-1"
            >
              <Plane className="w-3.5 h-3.5" />
              {offlineVoiceProgress
                ? offlineVoiceProgress.loaded >= offlineVoiceProgress.total
                  ? '✓ All Voices Ready Offline!'
                  : `Saving ${offlineVoiceProgress.loaded}/${offlineVoiceProgress.total}...`
                : 'Save Voices for Flight ✈️'}
            </button>
          </div>
          <label className="block text-xs font-black text-slate-600">
            Manual UFLI Level Override (currently Level {profile.currentPhonicsLevel}):
            <select
              value={profile.currentPhonicsLevel}
              onChange={(e) =>
                onUpdateProfile((prev) => ({ ...prev, currentPhonicsLevel: Number(e.target.value) }))
              }
              className="w-full mt-1 px-3 py-2 rounded-xl border-2 border-slate-900 bg-white font-bold text-sm"
            >
              {UFLI_LEVELS.map((l) => (
                <option key={l.level} value={l.level}>
                  Level {l.level}: {l.title} ({l.desc})
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Offline Backup / Transfer Between Phone & iPad */}
      <div className="comic-card p-5 space-y-3 bg-sky-50">
        <h3 className="text-base font-black text-slate-900">📱↔️📲 Offline Phone / iPad Progress Transfer</h3>
        <p className="text-xs font-bold text-slate-600">
          All progress saves automatically offline on this device. Use a transfer code anytime to copy Iliya&apos;s mastery and stickers between your phone and iPad (even on an airplane!).
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="comic-btn bg-yellow-300 px-4 py-2 text-sm flex items-center gap-1.5"
          >
            <Copy className="w-4 h-4" /> Export &amp; Copy Code
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset all of Iliya’s progress on this device?')) {
                onUpdateProfile(() => createDefaultProfile());
                setStatusMsg('Progress reset.');
              }
            }}
            className="comic-btn bg-white text-rose-600 px-4 py-2 text-sm flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" /> Reset Device
          </button>
        </div>

        {transferCode && (
          <textarea
            readOnly
            value={transferCode}
            rows={2}
            className="w-full p-2 text-xs font-mono bg-white border-2 border-slate-900 rounded-xl"
          />
        )}

        <div className="flex gap-2">
          <input
            type="text"
            value={importInput}
            onChange={(e) => setImportInput(e.target.value)}
            placeholder="Paste transfer code from other device..."
            className="flex-1 px-3 py-2 text-xs font-mono bg-white border-2 border-slate-900 rounded-xl"
          />
          <button
            type="button"
            onClick={handleImport}
            className="comic-btn bg-emerald-400 px-4 py-2 text-sm flex items-center gap-1.5"
          >
            <Upload className="w-4 h-4" /> Import
          </button>
        </div>

        {statusMsg && (
          <p className="text-xs font-black text-emerald-800 bg-emerald-100 border border-slate-900 rounded-xl px-3 py-2">
            {statusMsg}
          </p>
        )}
      </div>
    </div>
  );
};
