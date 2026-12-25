import React, { useState, useRef, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Play, RotateCcw, Star, Volume2, CheckCircle2, ArrowRight } from 'lucide-react';
import {
  PRINTING_GROUPS,
  LETTER_SPECS,
  LINE_Y,
  NEAT_PRINTING_STRATEGIES,
  PrintingGroupId,
  LetterSpec,
} from '../data/printingLikeAPro';
import { LearnerProfile } from '../engine/adaptive';
import { speakText, playGoalSound, playGentleNudge, playPop } from '../engine/audio';
import { CoachBubble } from './SupaPupMascot';

interface PrintingProStationProps {
  profile: LearnerProfile;
  onAttempt: (skillKey: string, correct: boolean, usedHint: boolean) => void;
  onCompleteSession: () => void;
  onBack: () => void;
}

type DrawnStroke = Array<[number, number]>; // Normalized 0..100 coords

interface AttemptSnapshot {
  strokes: DrawnStroke[];
  feedback: string;
  passedTopToBottom: boolean;
  passedBaseline: boolean;
  passedSize: boolean;
}

// Geometric evaluator tailored specifically to Sunny Hill "Printing Like a Pro!" criteria
function evaluateAttempt(spec: LetterSpec, drawn: DrawnStroke[]): AttemptSnapshot {
  const allPts = drawn.flat();
  if (allPts.length < 4) {
    return {
      strokes: drawn,
      feedback: 'Draw the whole letter slowly! Start at the green dot.',
      passedTopToBottom: false,
      passedBaseline: false,
      passedSize: false,
    };
  }

  const firstStroke = drawn[0];
  const firstPt = firstStroke[0];
  const minY = Math.min(...allPts.map((p) => p[1]));
  const maxY = Math.max(...allPts.map((p) => p[1]));

  // 1. Top-to-bottom check: did first stroke start near expected startTopY (not way down at baseline)?
  const startedFromBottom = firstPt[1] > LINE_Y.BASE - 10 && spec.startTopY < LINE_Y.BASE - 14;
  const passedTopToBottom = !startedFromBottom && Math.abs(firstPt[1] - spec.startTopY) < 26;

  // 2. Baseline / Digger alignment check ("no floaters!")
  let passedBaseline = true;
  if (spec.sizeZone === 'digger') {
    passedBaseline = maxY >= LINE_Y.BASE + 5; // Must dig below baseline!
  } else {
    // Bottom should land near baseline (68..90)
    passedBaseline = maxY >= LINE_Y.BASE - 12 && maxY <= LINE_Y.BASE + 12;
  }

  // 3. Size/height check (Tall vs Small vs Digger)
  let passedSize = true;
  if (spec.sizeZone === 'tall') {
    passedSize = minY <= LINE_Y.TOP + 16; // Tall letters reach up to Top Line!
  } else if (spec.sizeZone === 'small') {
    // Allow i's dot above dotted line
    const bodyPts = spec.dotStrokeIndex !== undefined ? drawn[0] : allPts;
    const bodyMinY = Math.min(...bodyPts.map((p) => p[1]));
    passedSize = bodyMinY >= LINE_Y.DOTTED - 14 && bodyMinY <= LINE_Y.DOTTED + 16;
  } else {
    // Digger body starts near dotted line & digs below base
    passedSize = maxY >= LINE_Y.BASE + 5;
  }

  let feedback = 'Awesome printing! Look how neat and steady that is!';
  if (startedFromBottom) {
    feedback = 'Oops! You started at the bottom — remember to start at the GREEN DOT at the top!';
  } else if (!passedBaseline) {
    feedback =
      spec.sizeZone === 'digger'
        ? `"${spec.char}" is a Digger! Let its tail dig DOWN below the green baseline!`
        : 'Watch out for floaters! Let your letter sit right on the green baseline!';
  } else if (!passedSize) {
    feedback =
      spec.sizeZone === 'tall'
        ? `"${spec.char}" is a TALL letter — stretch it all the way up to the Top Line!`
        : `"${spec.char}" is a SMALL letter — start right at the dotted middle line!`;
  }

  return {
    strokes: drawn,
    feedback,
    passedTopToBottom,
    passedBaseline,
    passedSize,
  };
}

export const PrintingProStation: React.FC<PrintingProStationProps> = ({
  profile,
  onAttempt,
  onCompleteSession,
  onBack,
}) => {
  const [activeGroupId, setActiveGroupId] = useState<PrintingGroupId>(profile.currentPrintingGroup);
  const [letterCase, setLetterCase] = useState<'lower' | 'upper'>('lower');
  const activeGroup = PRINTING_GROUPS.find((g) => g.id === activeGroupId) || PRINTING_GROUPS[0];

  const groupLetters =
    letterCase === 'lower'
      ? activeGroup.lowercaseLetters
      : activeGroup.uppercaseLetters.length
      ? activeGroup.uppercaseLetters
      : ['L', 'T', 'I', 'H', 'F', 'E'];

  const [selectedChar, setSelectedChar] = useState<string>(groupLetters[0]);
  const spec: LetterSpec = LETTER_SPECS[selectedChar] || LETTER_SPECS.l;

  // 3 progressive tries per letter (just like Sunny Hill worksheets: Trace -> Light Cue -> Independent!)
  const [tryIndex, setTryIndex] = useState<0 | 1 | 2>(0);
  const [attempts, setAttempts] = useState<Array<AttemptSnapshot | null>>([null, null, null]);
  const [currentStrokes, setCurrentStrokes] = useState<DrawnStroke[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);

  // Modeling animation state
  const [isModeling, setIsModeling] = useState(false);
  const [modelProgress, setModelProgress] = useState(0); // 0..1 across total strokes

  // Self-evaluation state (Step 4 of Printing Like a Pro!)
  const [bestTryIdx, setBestTryIdx] = useState<number | null>(null);
  const [checkedStrategies, setCheckedStrategies] = useState<Record<string, boolean>>({});
  const [coachMsg, setCoachMsg] = useState<string>('');
  const [lettersCompletedCount, setLettersCompletedCount] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Reset when changing letter
  useEffect(() => {
    setTryIndex(0);
    setAttempts([null, null, null]);
    setCurrentStrokes([]);
    setBestTryIdx(null);
    setCheckedStrategies({});
    setCoachMsg(
      `Say the self-talk out loud as you write "${spec.char}": "${spec.selfTalk}"!`
    );
  }, [selectedChar, spec.char, spec.selfTalk]);

  // Keep selectedChar valid when switching group or case
  useEffect(() => {
    if (!groupLetters.includes(selectedChar)) {
      setSelectedChar(groupLetters[0]);
    }
  }, [activeGroupId, letterCase, groupLetters, selectedChar]);

  // Run animated Modelling Demo (exact Sunny Hill self-talk + animated pencil stroke!)
  const runModelDemo = useCallback(() => {
    setIsModeling(true);
    setModelProgress(0);
    speakText(`${spec.char}. ${spec.selfTalk.replace(/•/g, ',')}`, profile.speechRate * 0.88);

    const start = performance.now();
    const duration = Math.max(1500, spec.strokes.length * 1050);

    let rafId = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setModelProgress(t);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setIsModeling(false), 350);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [spec, profile.speechRate]);

  // Draw Sunny Hill Labelled Lined Paper + Guides + Animation + User Strokes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width));
    const h = Math.max(260, Math.round(rect.height));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    // Paper background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    // Subtle Digger Zone shading below baseline
    const topY = (LINE_Y.TOP / 100) * h;
    const dotY = (LINE_Y.DOTTED / 100) * h;
    const baseY = (LINE_Y.BASE / 100) * h;
    const digY = (LINE_Y.DIGGER / 100) * h;

    ctx.fillStyle = 'rgba(168, 85, 247, 0.08)';
    ctx.fillRect(0, baseY, w, h - baseY);

    // Top Line (Sky Blue / Solid)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(0, topY);
    ctx.lineTo(w, topY);
    ctx.stroke();

    // Dotted Interline (Sunny Hill Midline)
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(0, dotY);
    ctx.lineTo(w, dotY);
    ctx.stroke();

    // Solid Baseline (Grass Green — "No Floaters!")
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.lineTo(w, baseY);
    ctx.stroke();

    // Bottom Digger Line
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(0, digY);
    ctx.lineTo(w, digY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Official Sunny Hill Line Labels on Left Edge
    ctx.font = '800 11px system-ui, sans-serif';
    ctx.fillStyle = '#0284c7';
    ctx.fillText('TOP', 8, topY - 5);
    ctx.fillStyle = '#64748b';
    ctx.fillText('MIDDLE', 8, dotY - 5);
    ctx.fillStyle = '#15803d';
    ctx.fillText('BASELINE', 8, baseY - 5);
    ctx.fillStyle = '#9333ea';
    ctx.fillText('DIGGER', 8, digY - 3);

    // Coordinate mapping: keep letter centered squarely inside canvas
    const square = Math.min(w, h);
    const offsetX = (w - square) / 2;
    const toPx = ([nx, ny]: [number, number]): [number, number] => [
      offsetX + (nx / 100) * square,
      (ny / 100) * h,
    ];

    // Draw Guide Letter (Try 0 = full trace guide + numbered start dots; Try 1 = light ghost; Try 2 = just green start dot!)
    const showFullGuide = tryIndex === 0 || isModeling;
    const showGhostGuide = tryIndex === 1 && !isModeling;

    if (showFullGuide || showGhostGuide) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = showFullGuide ? 'rgba(148, 163, 184, 0.45)' : 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = Math.max(14, square * 0.065);

      spec.strokes.forEach((stroke, sIdx) => {
        if (stroke.length === 0) return;
        if (spec.dotStrokeIndex === sIdx) {
          const [dx, dy] = toPx(stroke[0]);
          ctx.fillStyle = showFullGuide ? 'rgba(148, 163, 184, 0.55)' : 'rgba(148, 163, 184, 0.25)';
          ctx.beginPath();
          ctx.arc(dx, dy, Math.max(7, square * 0.03), 0, Math.PI * 2);
          ctx.fill();
          return;
        }
        ctx.beginPath();
        stroke.forEach((pt, idx) => {
          const [px, py] = toPx(pt);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
      });
      ctx.restore();
    }

    // Green Start Circles + Numbered Stroke Badges (Visual Cues from Printing Like a Pro!)
    spec.strokes.forEach((stroke, sIdx) => {
      if (!stroke.length) return;
      if (tryIndex === 2 && sIdx > 0 && !isModeling) return; // Independent try only gives subtle #1 start cue
      const [sx, sy] = toPx(stroke[0]);

      ctx.save();
      ctx.fillStyle = sIdx === 0 ? '#22c55e' : '#3b82f6';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(sIdx + 1), sx, sy + 0.5);
      ctx.restore();
    });

    // Animated Modelling Pencil Overlay
    if (isModeling) {
      const totalStrokes = spec.strokes.length;
      const scaled = modelProgress * totalStrokes;
      const activeStrokeIdx = Math.min(totalStrokes - 1, Math.floor(scaled));
      const localT = Math.min(1, scaled - activeStrokeIdx);

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = Math.max(10, square * 0.045);

      let penPos: [number, number] | null = null;
      for (let s = 0; s <= activeStrokeIdx; s++) {
        const st = spec.strokes[s];
        const frac = s < activeStrokeIdx ? 1 : localT;
        if (spec.dotStrokeIndex === s) {
          if (frac > 0.4) {
            const [dx, dy] = toPx(st[0]);
            ctx.fillStyle = '#f59e0b';
            ctx.beginPath();
            ctx.arc(dx, dy, 8, 0, Math.PI * 2);
            ctx.fill();
            penPos = [dx, dy];
          }
          continue;
        }
        const maxIdx = Math.max(1, Math.floor((st.length - 1) * frac));
        ctx.beginPath();
        for (let i = 0; i <= maxIdx; i++) {
          const [px, py] = toPx(st[i]);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
          penPos = [px, py];
        }
        ctx.stroke();
      }

      if (penPos) {
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(penPos[0], penPos[1], 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw Iliya's Ink Strokes
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = Math.max(9, square * 0.042);

    currentStrokes.forEach((stroke) => {
      if (stroke.length === 0) return;
      if (stroke.length === 1) {
        const [px, py] = toPx(stroke[0]);
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      ctx.beginPath();
      stroke.forEach((pt, idx) => {
        const [px, py] = toPx(pt);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    });
    ctx.restore();

    ctx.restore();
  }, [spec, tryIndex, currentStrokes, isModeling, modelProgress]);

  // Pointer Event Handlers (works smoothly for finger, Apple Pencil, stylus, mouse!)
  const getNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>): [number, number] => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    const square = Math.min(w, h);
    const offsetX = (w - square) / 2;
    const x = ((e.clientX - rect.left - offsetX) / square) * 100;
    const y = ((e.clientY - rect.top) / h) * 100;
    return [x, y];
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isModeling) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDrawing(true);
    const pt = getNormalizedPoint(e);
    setCurrentStrokes((prev) => [...prev, [pt]]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const pt = getNormalizedPoint(e);
    setCurrentStrokes((prev) => {
      if (!prev.length) return prev;
      const copy = [...prev];
      const last = copy[copy.length - 1];
      const prevPt = last[last.length - 1];
      if (Math.hypot(pt[0] - prevPt[0], pt[1] - prevPt[1]) < 0.8) return prev;
      copy[copy.length - 1] = [...last, pt];
      return copy;
    });
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
  };

  const handleCheckTry = () => {
    if (!currentStrokes.length) {
      speakText(`Trace the letter ${spec.char} first!`, profile.speechRate);
      return;
    }
    const result = evaluateAttempt(spec, currentStrokes);
    const updatedAttempts = [...attempts];
    updatedAttempts[tryIndex] = result;
    setAttempts(updatedAttempts);
    setCoachMsg(result.feedback);

    const passedAll = result.passedTopToBottom && result.passedBaseline && result.passedSize;
    if (passedAll) {
      playGoalSound(profile.soundEnabled);
      confetti({ particleCount: 35, spread: 55, origin: { y: 0.7 } });
      speakText(`Awesome ${spec.char}!`, profile.speechRate);
    } else {
      playGentleNudge(profile.soundEnabled);
      speakText(result.feedback, profile.speechRate);
    }

    if (tryIndex < 2) {
      setTimeout(() => {
        setTryIndex((tryIndex + 1) as 0 | 1 | 2);
        setCurrentStrokes([]);
      }, 950);
    }
  };

  const allThreeDone = attempts.every((a) => a !== null);

  const handleFinishLetter = () => {
    const goodCount = attempts.filter((a) => a && a.passedTopToBottom && a.passedBaseline).length;
    const mastered = goodCount >= 2;
    onAttempt(`print:${spec.char}`, mastered, !mastered);
    playGoalSound(profile.soundEnabled);
    confetti({ particleCount: 65, spread: 75, origin: { y: 0.6 } });

    const nextCompleted = lettersCompletedCount + 1;
    setLettersCompletedCount(nextCompleted);
    if (nextCompleted >= 2) {
      onCompleteSession();
    }

    // Move to next letter in this group automatically!
    const nextIdx = (groupLetters.indexOf(selectedChar) + 1) % groupLetters.length;
    setSelectedChar(groupLetters[nextIdx]);
    speakText(`Great self-evaluation! Let's practice ${groupLetters[nextIdx]} next!`, profile.speechRate);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Sunny Hill Group Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {PRINTING_GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveGroupId(g.id)}
              className={`text-xs font-black px-3 py-1.5 rounded-full border-2 border-slate-900 whitespace-nowrap ${
                activeGroupId === g.id ? 'bg-yellow-300' : 'bg-white'
              }`}
            >
              {g.badge} {g.name.replace(/^Group \d: /, '')}
            </button>
          ))}
        </div>

        <div className="flex rounded-full border-2 border-slate-900 overflow-hidden bg-white text-xs font-black">
          <button
            type="button"
            onClick={() => setLetterCase('lower')}
            className={`px-3 py-1 ${letterCase === 'lower' ? 'bg-emerald-300' : ''}`}
          >
            abc
          </button>
          <button
            type="button"
            onClick={() => setLetterCase('upper')}
            className={`px-3 py-1 ${letterCase === 'upper' ? 'bg-sky-300' : ''}`}
          >
            ABC
          </button>
        </div>
      </div>

      {/* Letter Pills for Active Group */}
      <div className="flex flex-wrap items-center gap-2">
        {groupLetters.map((ch) => {
          const rec = profile.skills[`print:${ch}`];
          const isMastered = (rec?.mastery ?? 0) >= 70;
          return (
            <button
              key={ch}
              type="button"
              onClick={() => {
                playPop(profile.soundEnabled);
                setSelectedChar(ch);
              }}
              className={`comic-btn w-12 h-12 text-2xl font-black literacy-text flex items-center justify-center relative ${
                selectedChar === ch
                  ? 'bg-yellow-300 scale-105'
                  : isMastered
                  ? 'bg-emerald-200'
                  : 'bg-white'
              }`}
            >
              {ch}
              {isMastered && <span className="absolute -top-1.5 -right-1.5 text-xs">⭐</span>}
            </button>
          );
        })}
        <span className="text-xs font-bold text-slate-600 ml-1">
          Words: {activeGroup.carryOverWords.slice(0, 4).join(', ')}
        </span>
      </div>

      {/* Coach Supa Pup + Official Self-Talk Cue */}
      <CoachBubble
        mood={allThreeDone ? 'goal' : 'coach'}
        accessory={profile.equippedAccessory}
        onSpeak={() => speakText(`${spec.char}. ${spec.selfTalk.replace(/•/g, ',')}`, profile.speechRate * 0.88)}
        message={coachMsg}
      />

      {/* Official Verbal Self-Talk Banner */}
      <div className="comic-card p-3.5 bg-gradient-to-r from-amber-100 to-yellow-100 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-black uppercase text-slate-600 block">
            🗣️ Printing Like a Pro! Self-Talk ({spec.sizeZone.toUpperCase()} letter)
          </span>
          <p className="text-lg sm:text-xl font-black text-slate-900">
            <span className="literacy-text text-2xl mr-2 bg-white border-2 border-slate-900 px-2.5 py-0.5 rounded-xl">
              {spec.char}
            </span>
            {spec.selfTalk}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={runModelDemo}
            className="comic-btn bg-sky-300 px-3.5 py-2 text-sm flex items-center gap-1.5"
          >
            <Play className="w-4 h-4 fill-slate-900" /> Watch Model
          </button>
          <button
            type="button"
            onClick={() => speakText(spec.selfTalk.replace(/•/g, ','), profile.speechRate * 0.85)}
            className="comic-btn bg-white px-3 py-2 text-sm flex items-center gap-1"
          >
            <Volume2 className="w-4 h-4" /> Say It
          </button>
        </div>
      </div>

      {/* Interactive Drawing Canvas OR Self-Evaluation Step */}
      {!allThreeDone ? (
        <div className="comic-card p-4 space-y-3">
          {/* 3-Try Progress Indicator (Sunny Hill Fading Cues!) */}
          <div className="flex items-center justify-between text-xs font-black">
            <span className="bg-emerald-100 border-2 border-slate-900 px-3 py-1 rounded-full">
              {tryIndex === 0
                ? 'Try 1 of 3: Trace the Guide'
                : tryIndex === 1
                ? 'Try 2 of 3: Light Ghost Cue'
                : 'Try 3 of 3: Print Like a Pro!'}
            </span>
            <div className="flex gap-1.5">
              {[0, 1, 2].map((n) => (
                <span
                  key={n}
                  className={`w-7 h-7 rounded-full border-2 border-slate-900 flex items-center justify-center ${
                    attempts[n] ? 'bg-emerald-400' : n === tryIndex ? 'bg-yellow-300' : 'bg-white'
                  }`}
                >
                  {attempts[n] ? '✓' : n + 1}
                </span>
              ))}
            </div>
          </div>

          {/* Touch-Friendly Canvas with touch-action: none so iPad never scrolls while writing */}
          <div className="border-[3px] border-slate-900 rounded-2xl overflow-hidden bg-white">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full h-[235px] sm:h-[265px] block cursor-crosshair"
              style={{ touchAction: 'none' }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                playPop(profile.soundEnabled);
                setCurrentStrokes([]);
              }}
              className="comic-btn bg-slate-100 px-3.5 py-2.5 text-sm flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" /> Erase
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playPop(profile.soundEnabled);
                  const nextIdx = (groupLetters.indexOf(selectedChar) + 1) % groupLetters.length;
                  setSelectedChar(groupLetters[nextIdx]);
                }}
                className="comic-btn bg-amber-100 text-slate-800 px-3.5 py-2.5 text-sm"
              >
                Skip Letter ⏭️
              </button>
              <button
                type="button"
                onClick={handleCheckTry}
                className="comic-btn bg-emerald-400 px-5 py-2.5 text-base flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-5 h-5" /> Check!
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Step 4: Official Sunny Hill Self-Evaluation ("Circle Your Best Letter" + Neat Printing Checklist!) */
        <div className="comic-card p-5 space-y-5 animate-pop">
          <div>
            <h3 className="text-xl font-black text-slate-900">
              ⭐ Self-Evaluation: Tap Your BEST &ldquo;{spec.char}&rdquo;!
            </h3>
            <p className="text-sm font-bold text-slate-600">
              Just like Printing Like a Pro! — look closely and circle the neatest one you made!
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {attempts.map((snap, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  playPop(profile.soundEnabled);
                  setBestTryIdx(i);
                }}
                className={`relative border-[3px] rounded-2xl p-2 bg-white transition-transform ${
                  bestTryIdx === i
                    ? 'border-amber-500 ring-4 ring-yellow-300 scale-105'
                    : 'border-slate-900'
                }`}
              >
                {bestTryIdx === i && (
                  <span className="absolute -top-3 -right-2 bg-yellow-300 border-2 border-slate-900 rounded-full p-1">
                    <Star className="w-4 h-4 fill-amber-500 text-slate-900" />
                  </span>
                )}
                <svg viewBox="0 0 100 100" className="w-full h-24">
                  <line x1="0" y1={LINE_Y.TOP} x2="100" y2={LINE_Y.TOP} stroke="#38bdf8" strokeWidth="1.5" />
                  <line x1="0" y1={LINE_Y.DOTTED} x2="100" y2={LINE_Y.DOTTED} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1.5" />
                  <line x1="0" y1={LINE_Y.BASE} x2="100" y2={LINE_Y.BASE} stroke="#16a34a" strokeWidth="2.5" />
                  {snap?.strokes.map((st, sIdx) => (
                    <polyline
                      key={sIdx}
                      fill="none"
                      stroke="#0f172a"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={st.map((p) => `${p[0]},${p[1]}`).join(' ')}
                    />
                  ))}
                </svg>
                <span className="block text-xs font-black text-slate-700 mt-1">
                  Try #{i + 1} {snap?.passedTopToBottom && snap?.passedBaseline ? '✅' : '💪'}
                </span>
              </button>
            ))}
          </div>

          {/* Official Sunny Hill "My Strategies for Neat Printing" Checklist */}
          <div className="bg-amber-50 border-2 border-slate-900 rounded-2xl p-4 space-y-2.5">
            <p className="text-xs font-black uppercase text-slate-600">
              My Strategies for Neat Printing (Check what you did!):
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {NEAT_PRINTING_STRATEGIES.map((st) => {
                const checked = Boolean(checkedStrategies[st.id]);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      playPop(profile.soundEnabled);
                      setCheckedStrategies((prev) => ({ ...prev, [st.id]: !prev[st.id] }));
                    }}
                    className={`text-left px-3 py-2 rounded-xl border-2 border-slate-900 font-extrabold text-sm flex items-center gap-2 ${
                      checked ? 'bg-emerald-300' : 'bg-white'
                    }`}
                  >
                    <span>{checked ? '☑️' : '⬜'}</span>
                    <span>
                      {st.icon} {st.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap justify-between items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setTryIndex(0);
                setAttempts([null, null, null]);
                setCurrentStrokes([]);
                setBestTryIdx(null);
              }}
              className="comic-btn bg-white px-4 py-2.5 text-sm"
            >
              Practice &ldquo;{spec.char}&rdquo; Again
            </button>
            <div className="flex gap-2">
              {lettersCompletedCount >= 1 && (
                <button type="button" onClick={onBack} className="comic-btn bg-yellow-300 px-4 py-2.5 text-sm">
                  Back to HQ 🏟️
                </button>
              )}
              <button
                type="button"
                onClick={handleFinishLetter}
                className="comic-btn bg-emerald-400 text-slate-900 px-6 py-2.5 text-base flex items-center gap-2"
              >
                {bestTryIdx === null ? 'Skip & Next Letter ⏭️' : 'Save & Next Letter!'} <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
