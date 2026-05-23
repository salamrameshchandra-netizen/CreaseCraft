/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Target, HelpCircle, CheckCircle2, PlayCircle, ShieldAlert } from 'lucide-react';
import { Challenge, PitchCoordinate, PitchLength, PitchLine } from '../types';
import { MATCH_CHALLENGES, CRICKET_SHOTS } from '../data';

interface ChallengeSystemProps {
  coord: PitchCoordinate;
  pitchLength: PitchLength;
  pitchLine: PitchLine;
  stance: string;
}

export const ChallengeSystem: React.FC<ChallengeSystemProps> = ({
  coord,
  pitchLength,
  pitchLine,
  stance
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [success, setSuccess] = useState<boolean | null>(null);
  const [battingChoice, setBattingChoice] = useState<string | null>(null);
  const [commentary, setCommentary] = useState<string>('');

  const activeChallenge = MATCH_CHALLENGES[activeIdx];

  const handleNextChallenge = () => {
    setSuccess(null);
    setBattingChoice(null);
    setCommentary('');
    setActiveIdx((prev) => (prev + 1) % MATCH_CHALLENGES.length);
  };

  // Evaluate user's bowling pitch click coordinate
  const verifyBowlingAttempt = () => {
    const targetLength = activeChallenge.targetLength;
    const targetLine = activeChallenge.targetLine;

    const matchesLength = pitchLength === targetLength;
    const matchesLine = pitchLine === targetLine;

    if (matchesLength && matchesLine) {
      setSuccess(true);
      setCommentary('Sensational delivery! Absolute perfection! You hit the target zone precisely. Legendary bowling.');
    } else {
      setSuccess(false);
      let errorDesc = '';
      if (!matchesLength) {
        errorDesc += `Your length was too ${pitchLength.split('/')[0].trim().toLowerCase()} (expected ${targetLength.split('/')[0].trim().toLowerCase()}). `;
      }
      if (!matchesLine) {
        errorDesc += `Line was ${pitchLine.toLowerCase()} (expected ${targetLine.toLowerCase()}).`;
      }
      setCommentary(`${errorDesc} Please click on the pitch to recalculate your release target!`);
    }
  };

  // Evaluate user's batting multiple choice click
  const verifyBattingAttempt = (shotKey: string) => {
    setBattingChoice(shotKey);
    const correctVal = activeChallenge.correctShot;

    if (shotKey === correctVal) {
      setSuccess(true);
      const shotName = CRICKET_SHOTS[correctVal]?.name || 'the text-book shot';
      setCommentary(`YES! High-scoring textbook execution! Selecting ${shotName} is mathematically the safest, highest-yielding shot for this ball.`);
    } else {
      setSuccess(false);
      const chosenName = CRICKET_SHOTS[shotKey]?.name || 'this shot';
      const hints = activeChallenge.hints;
      setCommentary(`Oh no! Playing ${chosenName} to this delivery carries high risk of a leading edge, LBW, or clean-bowled. Hint: ${hints}`);
    }
  };

  // Selected batting options for multiple choice
  const battingOptions = [
    { key: 'cover_drive', name: 'Cover Drive' },
    { key: 'hook_shot', name: 'Hook Shot' },
    { key: 'pull_shot', name: 'Pull Shot' },
    { key: 'defensive_block', name: 'Defensive Block' },
    { key: 'helicopter_shot', name: 'Helicopter Shot' },
  ];

  return (
    <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-5 shadow-md flex flex-col h-full">
      <div className="flex items-center justify-between mb-4 border-b border-slate-700 pb-3">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-emerald-400" />
          <h3 className="font-sans font-bold text-white text-xs uppercase tracking-wider">
            Practice Arena Matrix
          </h3>
        </div>
        <span className="text-[10px] font-mono bg-emerald-950/50 border border-emerald-800 text-emerald-400 font-bold px-2 py-0.5 rounded-sm">
          SCENARIO {activeIdx + 1} OF {MATCH_CHALLENGES.length}
        </span>
      </div>

      {/* Challenge Card Content */}
      <div className="bg-slate-900/40 rounded-sm border border-slate-800 p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Challenge type description badges */}
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-[10px] font-mono font-bold tracking-wide px-2 py-0.5 rounded-sm uppercase ${
              activeChallenge.taskType === 'Bowl'
                ? 'bg-blue-950/40 text-blue-400 border border-blue-800'
                : 'bg-indigo-950/40 text-indigo-400 border border-indigo-800'
            }`}>
              {activeChallenge.taskType.toUpperCase()} Scenario
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Stance: {stance}
            </span>
          </div>

          <h4 className="font-sans font-bold text-white text-sm leading-snug">
            {activeChallenge.scenario}
          </h4>

          {/* Goal Specifications */}
          <div className="mt-3 bg-slate-950/70 border border-slate-800 rounded-sm p-3 text-xs text-slate-300 font-normal">
            <div className="font-bold font-mono text-[10px] uppercase tracking-widest mb-1 shadow-2xs flex items-center gap-1 text-slate-400">
              <PlayCircle className="w-3.5 h-3.5 text-slate-450" /> Objective
            </div>
            {activeChallenge.taskType === 'Bowl' ? (
              <p className="leading-relaxed">
                Deliver a ball pitching exactly on{' '}
                <span className="font-bold text-emerald-400">{activeChallenge.targetLength}</span> line, directed on the{' '}
                <span className="font-bold text-emerald-400">{activeChallenge.targetLine}</span>.
              </p>
            ) : (
              <p className="leading-relaxed">
                Analyse the bowler's spot and click the correct stroke below to score and survive.
              </p>
            )}
          </div>
        </div>

        {/* Action Panel */}
        <div className="mt-4 border-t border-slate-800 pt-4">
          {activeChallenge.taskType === 'Bowl' ? (
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center bg-slate-950 p-2 rounded-sm border border-slate-800 mb-1">
                <div className="text-[10px] font-mono uppercase text-slate-500">Current release spot:</div>
                <div className="text-[10px] font-mono font-bold text-white">
                  {pitchLength.toUpperCase()} | {pitchLine.toUpperCase()}
                </div>
              </div>
              <button
                id="challenge-bowl-submit-btn"
                onClick={verifyBowlingAttempt}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-mono uppercase tracking-wider text-xs py-2 px-4 rounded-sm transform transition-all active:scale-[0.98] cursor-pointer"
              >
                Release Delivery
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="text-[10px] font-mono uppercase text-slate-400 tracking-wide mb-1">
                Choose the correct stroke:
              </div>
              <div className="grid grid-cols-2 gap-2">
                {battingOptions.map((opt) => {
                  const isChosen = battingChoice === opt.key;
                  const isCorrect = opt.key === activeChallenge.correctShot;
                  return (
                    <button
                      key={opt.key}
                      onClick={() => verifyBattingAttempt(opt.key)}
                      disabled={success === true}
                      className={`text-left px-3 py-1.5 rounded-sm border text-xs font-semibold transition-all truncate leading-normal cursor-pointer ${
                        isChosen
                          ? isCorrect
                            ? 'bg-emerald-600 border-emerald-750 text-white'
                            : 'bg-red-650 border-red-750 text-white'
                          : 'bg-slate-900 border-[#334155] hover:border-slate-500 text-slate-350 hover:bg-slate-800'
                      }`}
                    >
                      {opt.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Result Commentary */}
      {success !== null && (
        <div className={`mt-3 p-3 rounded-sm border flex gap-2.5 animate-fadeIn ${
          success
            ? 'bg-emerald-950/50 border-emerald-800 text-emerald-300'
            : 'bg-red-950/50 border-rose-800 text-rose-350'
        }`}>
          {success ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          )}
          <div className="text-xs">
            <div className="font-bold text-white font-mono uppercase tracking-wider">{success ? 'Succeeded!' : 'Deflector Risk!'}</div>
            <p className="mt-0.5 font-sans leading-relaxed text-slate-205">{commentary}</p>
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex gap-4 justify-between items-center mt-4 border-t border-slate-800 pt-3">
        <button
          onClick={handleNextChallenge}
          className="text-[11px] font-mono uppercase tracking-wider transition-colors duration-150 text-slate-400 hover:text-white"
        >
          Skip Challenge
        </button>
        <button
          id="next-challenge-btn"
          onClick={handleNextChallenge}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold font-mono uppercase tracking-wide px-4 py-1.5 rounded-sm shadow-xs cursor-pointer transform active:scale-95 duration-150"
        >
          Next Scenario ➔
        </button>
      </div>

      {/* Hints and helper Accordion */}
      <div className="mt-3 text-[10px] text-slate-450 font-mono flex items-start gap-1.5 border-t border-slate-800/60 pt-2">
        <HelpCircle className="w-3.5 h-3.5 shrink-0 text-amber-500" />
        <p className="leading-relaxed italic">
          Scout hint: {activeChallenge.hints}
        </p>
      </div>
    </div>
  );
};
