import React from 'react';

export type PupMood = 'happy' | 'cheer' | 'coach' | 'goal' | 'think';

interface SupaPupMascotProps {
  mood?: PupMood;
  size?: number;
  accessory?: string;
  className?: string;
}

// Original comic-book hero soccer pup inspired by Dog Man's playful hand-drawn comic charm
export const SupaPupMascot: React.FC<SupaPupMascotProps> = ({
  mood = 'happy',
  size = 96,
  accessory = 'soccer-star',
  className = '',
}) => {
  const showCrown = accessory === 'crown-pro';
  const showCape = true;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${mood === 'cheer' || mood === 'goal' ? 'animate-bounce-soft' : ''} ${className}`}
      aria-label="Supa Pup Coach"
    >
      {/* Hero Red Cape behind */}
      {showCape && (
        <path
          d="M28 76 C12 86 10 104 20 112 L52 104 L68 104 L100 112 C110 104 108 86 92 76 Z"
          fill="#ef4444"
          stroke="#0f172a"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      )}

      {/* Soccer Jersey Body (#6 for Iliya!) */}
      <path
        d="M36 74 C36 66 84 66 84 74 L88 106 C88 112 80 114 60 114 C40 114 32 112 32 106 Z"
        fill="#2563eb"
        stroke="#0f172a"
        strokeWidth="3.5"
      />
      {/* Jersey Collar & Number 6 */}
      <path d="M46 72 Q60 80 74 72" stroke="#facc15" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <text x="60" y="102" textAnchor="middle" fill="#fef08a" fontSize="22" fontWeight="900" fontFamily="sans-serif">
        6
      </text>

      {/* Floppy Comic Ears */}
      <path
        d="M28 42 C14 44 10 66 19 72 C27 77 35 66 36 52 Z"
        fill="#d97706"
        stroke="#0f172a"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M92 42 C106 44 110 66 101 72 C93 77 85 66 84 52 Z"
        fill="#d97706"
        stroke="#0f172a"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />

      {/* Head */}
      <ellipse cx="60" cy="50" rx="31" ry="27" fill="#fbbf24" stroke="#0f172a" strokeWidth="3.5" />

      {/* Hero Police / Soccer Cap OR Crown */}
      {showCrown ? (
        <path
          d="M36 28 L42 10 L54 22 L60 8 L66 22 L78 10 L84 28 Z"
          fill="#facc15"
          stroke="#0f172a"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
      ) : (
        <g>
          <path
            d="M31 32 C34 15 86 15 89 32 Z"
            fill="#1d4ed8"
            stroke="#0f172a"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M26 32 Q60 26 96 33 Q78 39 26 32 Z"
            fill="#0f172a"
          />
          {/* Gold Star Badge on Hat */}
          <circle cx="60" cy="23" r="5.5" fill="#facc15" stroke="#0f172a" strokeWidth="2" />
        </g>
      )}

      {/* Snout */}
      <ellipse cx="60" cy="57" rx="16" ry="11" fill="#fef3c7" stroke="#0f172a" strokeWidth="2.5" />
      {/* Big Boopable Nose */}
      <ellipse cx="60" cy="53" rx="6.5" ry="4.5" fill="#0f172a" />
      <circle cx="58" cy="51.5" r="1.5" fill="#ffffff" />

      {/* Eyes based on mood */}
      {mood === 'cheer' || mood === 'goal' ? (
        <>
          <path d="M43 45 Q48 39 53 45" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M67 45 Q72 39 77 45" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <circle cx="48" cy="44" r="4.2" fill="#0f172a" />
          <circle cx="49.3" cy="42.5" r="1.4" fill="#ffffff" />
          <circle cx="72" cy="44" r="4.2" fill="#0f172a" />
          <circle cx="73.3" cy="42.5" r="1.4" fill="#ffffff" />
        </>
      )}

      {/* Mouth / Smile / Tongue */}
      {mood === 'think' ? (
        <path d="M53 63 Q60 61 67 63" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      ) : (
        <g>
          <path d="M51 60 Q60 68 69 60" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          {(mood === 'happy' || mood === 'cheer' || mood === 'goal') && (
            <path d="M56 63 C56 71 64 71 64 63 Z" fill="#fb7185" stroke="#0f172a" strokeWidth="2" />
          )}
        </g>
      )}

      {/* Little Soccer Ball held by paw on goal/cheer */}
      {(mood === 'goal' || mood === 'coach') && (
        <g transform="translate(82, 82)">
          <circle cx="14" cy="14" r="12" fill="#ffffff" stroke="#0f172a" strokeWidth="2.8" />
          <polygon points="14,7 19,11 17,17 11,17 9,11" fill="#0f172a" />
          <line x1="14" y1="7" x2="14" y2="2" stroke="#0f172a" strokeWidth="1.8" />
          <line x1="19" y1="11" x2="25" y2="10" stroke="#0f172a" strokeWidth="1.8" />
          <line x1="9" y1="11" x2="3" y2="10" stroke="#0f172a" strokeWidth="1.8" />
        </g>
      )}
    </svg>
  );
};

interface CoachBubbleProps {
  message: string;
  mood?: PupMood;
  accessory?: string;
  onSpeak?: () => void;
  action?: React.ReactNode;
}

export const CoachBubble: React.FC<CoachBubbleProps> = ({
  message,
  mood = 'coach',
  accessory,
  onSpeak,
  action,
}) => {
  return (
    <div className="flex items-center gap-3 bg-yellow-100 border-[3px] border-slate-900 rounded-3xl p-3 sm:p-4 shadow-comic">
      <button
        type="button"
        onClick={onSpeak}
        className="shrink-0 focus:outline-none active:scale-95 transition-transform"
        title="Tap Supa Pup to hear again!"
      >
        <SupaPupMascot mood={mood} size={68} accessory={accessory} />
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <span className="inline-block text-xs font-black uppercase tracking-wider bg-slate-900 text-yellow-300 px-2 py-0.5 rounded-full">
            Coach Supa Pup
          </span>
          {onSpeak && (
            <button
              type="button"
              onClick={onSpeak}
              className="text-xs font-extrabold bg-white border-2 border-slate-900 rounded-full px-2.5 py-0.5 shadow-comic-sm active:translate-y-0.5"
            >
              🔊 Hear
            </button>
          )}
        </div>
        <p className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">{message}</p>
        {action && <div className="mt-2">{action}</div>}
      </div>
    </div>
  );
};
