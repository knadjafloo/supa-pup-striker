import React from 'react';
import confetti from 'canvas-confetti';
import { Award, Lock, Check } from 'lucide-react';
import { LearnerProfile, STICKER_REWARDS } from '../engine/adaptive';
import { playGoalSound, playPop, speakText } from '../engine/audio';
import { SupaPupMascot } from './SupaPupMascot';

interface TrophyLockerProps {
  profile: LearnerProfile;
  onUnlockSticker: (stickerId: string, cost: number) => void;
  onEquipSticker: (stickerId: string) => void;
  onBack: () => void;
}

export const TrophyLocker: React.FC<TrophyLockerProps> = ({
  profile,
  onUnlockSticker,
  onEquipSticker,
  onBack,
}) => {
  const masteredTotal = Object.values(profile.skills).filter((r) => r.mastery >= 70).length;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="comic-card p-5 bg-gradient-to-r from-yellow-200 via-amber-100 to-emerald-100 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <SupaPupMascot mood="cheer" size={84} accessory={profile.equippedAccessory} />
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">🏆 Iliya&apos;s Locker!</h2>
            <p className="text-sm sm:text-base font-extrabold text-slate-700">
              ⭐ {profile.stars} Stars • ⚽ {profile.goalsScored} Goals • 🔥 {profile.streakDays} Day Streak
            </p>
          </div>
        </div>
        <button type="button" onClick={onBack} className="comic-btn bg-white px-4 py-2 text-sm">
          Back to HQ 🏟️
        </button>
      </div>

      {/* Unlockable Stickers & Badges */}
      <div className="comic-card p-5 space-y-3">
        <h3 className="text-lg font-black text-slate-900">Comic Stickers &amp; Hero Gear</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {STICKER_REWARDS.map((item) => {
            const unlocked = profile.unlockedStickers.includes(item.id);
            const equipped = profile.equippedAccessory === item.id;
            const canBuy = profile.stars >= item.cost;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (unlocked) {
                    playPop(profile.soundEnabled);
                    onEquipSticker(item.id);
                    speakText(`Equipped ${item.name}!`, profile.speechRate);
                  } else if (canBuy) {
                    playGoalSound(profile.soundEnabled);
                    confetti({ particleCount: 70, spread: 75, origin: { y: 0.6 } });
                    onUnlockSticker(item.id, item.cost);
                    speakText(`Woohoo! You unlocked ${item.name}!`, profile.speechRate);
                  } else {
                    playPop(profile.soundEnabled);
                    speakText(`Keep practicing to earn ${item.cost - profile.stars} more stars!`, profile.speechRate);
                  }
                }}
                className={`comic-btn p-3.5 flex flex-col items-center gap-1.5 text-center ${
                  equipped
                    ? 'bg-emerald-300'
                    : unlocked
                    ? 'bg-yellow-100 hover:bg-yellow-200'
                    : canBuy
                    ? 'bg-sky-100 hover:bg-sky-200'
                    : 'bg-slate-100 opacity-70'
                }`}
              >
                <span className="text-4xl">{item.emoji}</span>
                <span className="text-xs sm:text-sm font-black text-slate-900 leading-tight">{item.name}</span>
                {equipped ? (
                  <span className="text-[11px] font-black bg-slate-900 text-yellow-300 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                    <Check className="w-3 h-3" /> Equipped
                  </span>
                ) : unlocked ? (
                  <span className="text-[11px] font-black text-emerald-800">Tap to Equip</span>
                ) : (
                  <span className="text-[11px] font-black inline-flex items-center gap-1 bg-white border border-slate-900 px-2 py-0.5 rounded-full">
                    {!canBuy && <Lock className="w-3 h-3" />} ⭐ {item.cost}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Official Certificate of Achievement (inspired by Sunny Hill Printing Like a Pro!) */}
      <div className="comic-card p-6 bg-gradient-to-br from-amber-50 via-yellow-50 to-white border-4 border-amber-500 text-center space-y-2">
        <div className="inline-flex items-center gap-2 bg-amber-300 border-2 border-slate-900 px-4 py-1 rounded-full text-xs font-black uppercase">
          <Award className="w-4 h-4" /> Certificate of Achievement
        </div>
        <h3 className="text-2xl sm:text-3xl font-black text-slate-900 pt-1">
          Presented to {profile.name}!
        </h3>
        <p className="text-sm sm:text-base font-bold text-slate-700 max-w-md mx-auto">
          For awesome effort in Reading, Phonics, Heart Words, and Printing Like a Pro!
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2 text-xs font-black">
          <span className="bg-emerald-200 border-2 border-slate-900 px-3 py-1 rounded-xl">
            🌟 {masteredTotal} Skills Mastered
          </span>
          <span className="bg-sky-200 border-2 border-slate-900 px-3 py-1 rounded-xl">
            📖 {profile.completedComics.length} Comics Read
          </span>
          <span className="bg-purple-200 border-2 border-slate-900 px-3 py-1 rounded-xl">
            ✍️ {profile.savedComics.length} Comics Written
          </span>
        </div>
      </div>
    </div>
  );
};
