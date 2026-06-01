/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { PitchMap } from './components/PitchMap';
import { TrajectoryView } from './components/TrajectoryView';
import { FieldRadar } from './components/FieldRadar';
import { ChallengeSystem } from './components/ChallengeSystem';

import { PitchCoordinate, Stance, BowlingType, SpinType, PitchLength, PitchLine, ShotDetails } from './types';
import { PRESET_SPOTS, CRICKET_SHOTS, RETRIEVE_RECOMMENDATIONS } from './data';
import { HelpCircle, ChevronRight, AlertTriangle, Play, BookOpen, ShieldAlert } from 'lucide-react';

export default function App() {
  // 1. Core States
  const [stance, setStance] = useState<Stance>('RHB');
  const [bowlerType, setBowlerType] = useState<BowlingType>(BowlingType.FAST);
  const [spinType, setSpinType] = useState<SpinType>(SpinType.STRAIGHT);
  const [activeMode, setActiveMode] = useState<'explore' | 'challenge'>('explore');

  // Default coordinate set to classic "Corridor of Uncertainty" Good Length Outside Off
  const [coord, setCoord] = useState<PitchCoordinate>({ x: -0.45, y: 5.2 });

  // Currently expanded/selected shot details
  const [selectedShotKey, setSelectedShotKey] = useState<string>('cover_drive');

  // 2. Classify Line & Length
  const getPitchLength = (yVal: number): PitchLength => {
    if (yVal < 1.5) return PitchLength.YORKER;
    if (yVal < 4.2) return PitchLength.FULL;
    if (yVal < 6.8) return PitchLength.GOOD;
    if (yVal < 9.5) return PitchLength.SHORT;
    if (yVal < 15.0) return PitchLength.BOUNCER;
    return PitchLength.FULL_TOSS; // directly to batsman
  };

  const getPitchLine = (xVal: number, batStance: Stance): PitchLine => {
    // For RHB: Left side is off-side, right is leg-side
    if (batStance === 'RHB') {
      if (xVal < -0.9) return PitchLine.WIDE_OFF;
      if (xVal < -0.15) return PitchLine.OUTSIDE_OFF;
      if (xVal <= 0.15) return PitchLine.STUMPS;
      if (xVal <= 0.9) return PitchLine.DOWN_LEG;
      return PitchLine.WIDE_LEG;
    } else {
      // For LHB: Left side is leg-side, right is off-side
      if (xVal < -0.9) return PitchLine.WIDE_LEG;
      if (xVal < -0.15) return PitchLine.DOWN_LEG;
      if (xVal <= 0.15) return PitchLine.STUMPS;
      if (xVal <= 0.9) return PitchLine.OUTSIDE_OFF;
      return PitchLine.WIDE_OFF;
    }
  };

  const pitchLength = getPitchLength(coord.y);
  const pitchLine = getPitchLine(coord.x, stance);

  // 3. Derive recommendations
  const isSpin = bowlerType === BowlingType.SPIN;
  const recs = RETRIEVE_RECOMMENDATIONS(coord.x, pitchLength, pitchLine, isSpin);

  // Auto-switch selected shot details to primary choice on coordinate updates
  useEffect(() => {
    if (recs.primary && recs.primary.length > 0) {
      setSelectedShotKey(recs.primary[0]);
    } else if (recs.alternative && recs.alternative.length > 0) {
      setSelectedShotKey(recs.alternative[0]);
    }
  }, [coord, stance, bowlerType]);

  // Adjust spin type automatically when bowler mode changes to make UX cohesive
  useEffect(() => {
    if (bowlerType === BowlingType.SPIN) {
      setSpinType(SpinType.OFF_BREAK);
    } else {
      setSpinType(SpinType.STRAIGHT);
    }
  }, [bowlerType]);

  // Quick preset loader function
  const loadPreset = (preset: typeof PRESET_SPOTS[0]) => {
    // Mirror off-side values if batter is LHB so they land on equivalent lines!
    let targetX = preset.x;
    if (stance === 'LHB') {
      targetX = -preset.x;
    }
    setCoord({ x: targetX, y: preset.y });
    setBowlerType(preset.bowlerType);
    setSpinType(preset.spinType);
  };

  const activeShot: ShotDetails = CRICKET_SHOTS[selectedShotKey] || CRICKET_SHOTS['defensive_block'];

  const handleResetAll = () => {
    setStance('RHB');
    setBowlerType(BowlingType.FAST);
    setSpinType(SpinType.STRAIGHT);
    setCoord({ x: -0.45, y: 5.2 });
    setSelectedShotKey('cover_drive');
    setActiveMode('explore');
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-250 font-sans flex flex-col">
      {/* 1. Header Navigation Toolbar */}
      <Header
        stance={stance}
        setStance={setStance}
        bowlerType={bowlerType}
        setBowlerType={setBowlerType}
        activeMode={activeMode}
        setActiveMode={setActiveMode}
        onReset={handleResetAll}
      />

      {/* Main Container Layout */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6 w-full flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: INTERACTIVE VISUALIZERS (SPAN 5) */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* A. Pitch Map */}
          <PitchMap
            coord={coord}
            setCoord={setCoord}
            stance={stance}
            bowlerType={bowlerType}
            spinType={spinType}
            selectedShotKey={selectedShotKey}
            setSelectedShotKey={setSelectedShotKey}
          />

          {/* B. Profile Elevation View */}
          <TrajectoryView coord={coord} bowlerType={bowlerType} stance={stance} spinType={spinType} />

          {/* C. Preset quick-shortcuts */}
          <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-4 shadow-md">
            <h4 className="text-[11px] font-mono font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <ChevronRight className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              Tactical Pitching Presets
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {PRESET_SPOTS.map((preset) => (
                <button
                  key={preset.id}
                  id={`preset-btn-${preset.id}`}
                  onClick={() => loadPreset(preset)}
                  className="text-left px-3 py-2 bg-slate-900/60 hover:bg-emerald-950/40 border border-[#334155] hover:border-emerald-800 rounded-sm text-xxs font-semibold transition-all duration-150 flex flex-col justify-between group cursor-pointer"
                >
                  <span className="text-slate-250 group-hover:text-emerald-300 transition-colors font-sans">
                    {preset.name}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono mt-0.5 line-clamp-1">
                    {preset.bowlerType === BowlingType.SPIN ? 'SPIN' : 'PACE'} LINE
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: DECISIONS, ANALYTICS & TRAINING ARENA (SPAN 7) */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          
          {/* TAB 1: INTERACTIVE PITCH SELECTOR AND SHOTS ADVISOR */}
          {activeMode === 'explore' ? (
            <>
              {/* Coordinate HUD Readout Card */}
              <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-4 shadow-md grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-900/50 border border-[#334155] px-3 py-2.5 rounded-sm">
                  <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest leading-none block">
                    Metres Deviation
                  </span>
                  <span className="text-sm font-bold text-white block mt-1 font-mono">
                    {Math.abs(coord.x).toFixed(2)}m {coord.x < 0 ? 'Off' : coord.x > 0 ? 'Leg' : 'Stump'}
                  </span>
                  <span className="text-[10px] font-mono text-emerald-405 mt-0.5 block uppercase font-bold">
                    {pitchLine}
                  </span>
                </div>

                <div className="bg-slate-900/50 border border-[#334155] px-3 py-2.5 rounded-sm">
                  <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest leading-none block">
                    Metres Length
                  </span>
                  <span className="text-sm font-bold text-white block mt-1 font-mono">
                    {coord.y.toFixed(2)}m length
                  </span>
                  <span className="text-[10px] font-mono text-emerald-405 mt-0.5 block uppercase font-bold">
                    {pitchLength}
                  </span>
                </div>

                <div className="bg-slate-900/50 border border-[#334155] px-3 py-2 rounded-sm flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest leading-none block">
                      Bowling Setup
                    </span>
                    <span className="text-xs font-bold text-white block mt-1 leading-normal font-mono">
                      {bowlerType.toUpperCase()}
                    </span>
                  </div>
                  {/* Spin direction control if spin style */}
                  {isSpin ? (
                    <select
                      id="spin-direction-select"
                      value={spinType}
                      onChange={(e) => setSpinType(e.target.value as SpinType)}
                      className="text-[9px] font-mono font-bold bg-slate-950 border border-slate-700 text-slate-250 rounded-sm py-1 px-1.5 focus:outline-hidden mt-1 cursor-pointer"
                    >
                      <option value={SpinType.OFF_BREAK}>Off-Spin (In)</option>
                      <option value={SpinType.LEG_BREAK}>Leg-Spin (Out)</option>
                      <option value={SpinType.GOOGLY}>Googly</option>
                      <option value={SpinType.DOOSRA}>Doosra</option>
                    </select>
                  ) : (
                    <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block mt-1">
                      STRAIGHT SEAM
                    </span>
                  )}
                </div>
              </div>

              {/* Stroke Recommendation Panel */}
              <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-5 shadow-md flex flex-col gap-4">
                <div>
                  <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 block animate-pulse"></span>
                    Batting Advisor Stroke Mapping
                  </h3>
                  <p className="text-[10px] font-mono text-slate-400 uppercase mt-0.5">
                    Stroke matrix for a <strong className="text-slate-250 font-bold">{stance}</strong> facing a <strong className="text-slate-250 font-bold">{bowlerType.toUpperCase()}</strong>.
                  </p>
                </div>

                {/* Substantive Analysis Narrative */}
                <div className="bg-emerald-950/20 border border-emerald-900 text-xs text-emerald-300 p-3 rounded-sm leading-relaxed flex gap-2 font-sans">
                  <HelpCircle className="w-4.5 h-4.5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold uppercase tracking-wider text-[10px] mr-1 text-white block">Match Scenario Report:</span> {recs.description}
                  </div>
                </div>

                {/* Recommended Shots Breakdown */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Primary Choices */}
                  <div>
                    <span className="text-[10px] font-mono font-bold tracking-wider text-emerald-400 uppercase block mb-1.5">
                      ✓ Primary Strokes
                    </span>
                    <div className="flex flex-col gap-1.5">
                      {recs.primary.map((key) => (
                        <button
                          key={key}
                          id={`shot-btn-${key}`}
                          onClick={() => setSelectedShotKey(key)}
                          className={`w-full text-left px-3 py-1.5 rounded-sm border text-xs font-semibold tracking-wide transition-all flex items-center justify-between cursor-pointer ${
                            selectedShotKey === key
                              ? 'bg-emerald-600 border-emerald-750 text-white shadow-inner'
                              : 'bg-slate-900/60 border-slate-750 text-slate-350 hover:border-slate-500'
                          }`}
                        >
                          <span>{CRICKET_SHOTS[key]?.name}</span>
                          <ChevronRight className="w-3 h-3 opacity-60" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Alternative Choices */}
                  <div>
                    <span className="text-[10px] font-mono font-bold tracking-wider text-indigo-400 uppercase block mb-1.5">
                      ✦ Alternatives
                    </span>
                    <div className="flex flex-col gap-1.5">
                      {recs.alternative.map((key) => (
                        <button
                          key={key}
                          id={`shot-btn-${key}`}
                          onClick={() => setSelectedShotKey(key)}
                          className={`w-full text-left px-3 py-1.5 rounded-sm border text-xs font-semibold tracking-wide transition-all flex items-center justify-between cursor-pointer ${
                            selectedShotKey === key
                              ? 'bg-indigo-650 border-indigo-750 text-white shadow-inner'
                              : 'bg-slate-900/60 border-slate-750 text-slate-350 hover:border-slate-500'
                          }`}
                        >
                          <span>{CRICKET_SHOTS[key]?.name}</span>
                          <ChevronRight className="w-3 h-3 opacity-60" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Warning Risky choices */}
                  <div>
                    <span className="text-[10px] font-mono font-bold tracking-wider text-red-400 uppercase block mb-1.5">
                      ⚠ Dangerous / Avoid
                    </span>
                    <div className="flex flex-col gap-1.5">
                      {recs.risky.map((key) => (
                        <button
                          key={key}
                          id={`shot-btn-${key}`}
                          onClick={() => setSelectedShotKey(key)}
                          className={`w-full text-left px-3 py-1.5 rounded-sm border text-xs font-semibold tracking-wide transition-all flex items-center justify-between cursor-pointer ${
                            selectedShotKey === key
                              ? 'bg-red-650 border-red-750 text-white shadow-inner'
                              : 'bg-red-950/45 border-red-900 text-red-300 hover:bg-red-900/40'
                          }`}
                        >
                          <span className="flex items-center gap-1">
                            <ShieldAlert className="w-3 h-3 shrink-0 text-red-405" />
                            {CRICKET_SHOTS[key]?.name}
                          </span>
                          <ChevronRight className="w-3 h-3 opacity-60" />
                        </button>
                      ))}
                      {recs.risky.length === 0 && (
                        <div className="text-[10px] font-mono text-slate-500 italic p-2 border border-dashed border-slate-700 rounded-sm text-center">
                          Safe delivery zone
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Expanded Detailed Playbook Cards & Radar */}
              <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-5 shadow-md flex flex-col md:flex-row gap-5">
                {/* Radar Segment Graphic (Hits angle direction representation) */}
                <div className="shrink-0 flex justify-center md:justify-start items-center">
                  <FieldRadar
                    stance={stance}
                    angle={activeShot.fieldSectorAngle}
                    sweep={activeShot.fieldSectorSweep}
                    shotName={activeShot.name}
                  />
                </div>

                {/* Text explanation breakdown */}
                <div className="flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xxs font-mono uppercase tracking-wider font-bold px-2 py-0.5 bg-slate-900 text-slate-350 rounded-sm border border-slate-755">
                        {activeShot.category} Stroke
                      </span>
                      <span className={`text-xxs font-mono uppercase tracking-wider font-bold px-2 py-0.5 rounded-sm border ${
                        activeShot.risk === 'Low'
                          ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800'
                          : activeShot.risk === 'Medium'
                          ? 'bg-amber-950/40 text-amber-400 border-amber-850'
                          : 'bg-red-950/40 text-red-400 border-red-800'
                      }`}>
                        {activeShot.risk} Risk Rate
                      </span>
                      <span className="text-xxs font-mono text-slate-450 uppercase tracking-widest">
                        Diff: {activeShot.difficulty}
                      </span>
                    </div>

                    <h3 className="text-base font-sans font-bold text-white leading-tight">
                      {activeShot.name} Playbook
                    </h3>

                    <p className="text-xs text-slate-350 mt-1.5 leading-relaxed font-normal">
                      {activeShot.description}
                    </p>
                  </div>

                  {/* Manual details alignment */}
                  <div className="bg-slate-900/50 rounded-sm border border-slate-755 p-3 text-xs">
                    <div className="flex items-start gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <div className="text-slate-350 leading-normal">
                        <strong className="text-white font-mono uppercase tracking-wider text-[10px] mr-1 block">Physical Execution:</strong> {activeShot.execution}
                      </div>
                    </div>
                  </div>

                  {/* Legendary master artists who defined this stroke */}
                  {activeShot.classicPlayers && activeShot.classicPlayers.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 mt-1 border-t border-slate-800 pt-2.5">
                      <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                        Master Exponents:
                      </span>
                      {activeShot.classicPlayers.map((player) => (
                        <span
                          key={player}
                          className="bg-slate-900 border border-slate-750 text-slate-300 text-xxs font-mono px-2 py-0.5 rounded-sm"
                        >
                          {player.toUpperCase()}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            /* TAB 2: TRAINING AND CHALLENGE SYSTEM */
            <ChallengeSystem
              coord={coord}
              pitchLength={pitchLength}
              pitchLine={pitchLine}
              stance={stance}
            />
          )}
        </div>
      </main>
    </div>
  );
}
