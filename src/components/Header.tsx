/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Target, Activity, Award, RefreshCw } from 'lucide-react';
import { Stance, BowlingType } from '../types';

interface HeaderProps {
  stance: Stance;
  setStance: (s: Stance) => void;
  bowlerType: BowlingType;
  setBowlerType: (b: BowlingType) => void;
  activeMode: 'explore' | 'challenge';
  setActiveMode: (mode: 'explore' | 'challenge') => void;
  onReset: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  stance,
  setStance,
  bowlerType,
  setBowlerType,
  activeMode,
  setActiveMode,
  onReset,
}) => {
  return (
    <header className="bg-[#1e293b] border-b border-slate-700 py-3 px-6 sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-emerald-500/20 border border-emerald-500/50 rounded-sm">
              <Target className="w-4 h-4 text-emerald-400 animate-pulse" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight uppercase text-white font-sans leading-none">
                CreaseCraft <span className="text-emerald-400 font-semibold font-mono">Hawkeye v4.2</span>
              </h1>
              <p className="text-[10px] text-slate-405 font-mono uppercase tracking-widest mt-0.5">
                Targeting & Stroke Advisory Core Matrix
              </p>
            </div>
          </div>
        </div>

        {/* Global Toolbar Controllers */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Practice/Analyze mode toggles */}
          <div className="bg-slate-900/60 p-0.5 rounded-sm flex items-center border border-slate-700">
            <button
              id="mode-explore-btn"
              onClick={() => setActiveMode('explore')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-sm text-[11px] font-mono uppercase tracking-wider transition-all duration-150 ${
                activeMode === 'explore'
                  ? 'bg-slate-800 text-emerald-400 border border-slate-700/80 shadow-inner'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Activity className="w-3 h-3" />
              Analyze
            </button>
            <button
              id="mode-challenge-btn"
              onClick={() => setActiveMode('challenge')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-sm text-[11px] font-mono uppercase tracking-wider transition-all duration-150 ${
                activeMode === 'challenge'
                  ? 'bg-slate-800 text-emerald-400 border border-slate-700/80 shadow-inner'
                  : 'text-slate-400 hover:text-emerald-400'
              }`}
            >
              <Award className="w-3 h-3" />
              CHALLENGES
            </button>
          </div>

          {/* Stance Toggle (RHB / LHB) */}
          <div className="flex items-center gap-1 bg-slate-900/60 p-0.5 rounded-sm border border-slate-700">
            <button
              id="stance-rhb-btn"
              onClick={() => setStance('RHB')}
              className={`px-3 py-1 rounded-sm text-[11px] font-mono transition-all duration-150 ${
                stance === 'RHB'
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              RHB
            </button>
            <button
              id="stance-lhb-btn"
              onClick={() => setStance('LHB')}
              className={`px-3 py-1 rounded-sm text-[11px] font-mono transition-all duration-150 ${
                stance === 'LHB'
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              LHB
            </button>
          </div>

          {/* Style selector */}
          <select
            id="bowler-style-select"
            value={bowlerType}
            onChange={(e) => setBowlerType(e.target.value as BowlingType)}
            className="bg-slate-900 border border-slate-700 rounded-sm text-[11px] font-mono text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 py-1 px-2.5 shadow-md cursor-pointer"
          >
            {Object.values(BowlingType).map((type) => (
              <option key={type} value={type}>
                {type.toUpperCase()}
              </option>
            ))}
          </select>

          {/* Reset button */}
          <button
            id="reset-analyst-btn"
            onClick={onReset}
            className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-100 rounded-sm border border-slate-700 transition-colors duration-150 flex items-center justify-center cursor-pointer"
            title="Reset calibration"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
