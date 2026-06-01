/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { PitchCoordinate, BowlingType, Stance, SpinType } from '../types';

interface TrajectoryViewProps {
  coord: PitchCoordinate;
  bowlerType: BowlingType;
  stance?: Stance;
  spinType?: SpinType;
}

export const TrajectoryView: React.FC<TrajectoryViewProps> = ({
  coord,
  bowlerType,
  stance = 'RHB',
  spinType = SpinType.STRAIGHT,
}) => {
  const [is3D, setIs3D] = useState(false);

  // 3D rotation angles
  const [rotateX, setRotateX] = useState(-20);
  const [rotateY, setRotateY] = useState(-35);

  // State to track drag operations
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, rotX: 0, rotY: 0 });

  // 2D SVG dimensions: width 380px, height 180px
  // Length scale (pitch length y):
  // Batting stumps is at y = 0m, mapped to SVG x = 40px
  // Bowler release point is at y = 20.12m, mapped to SVG x = 340px
  // 1m = (340 - 40) / 20.12 = 14.91 pixels
  const mToPxX = (yVal: number) => 40 + (yVal / 20.12) * 300;

  // Height scale:
  // Ground level is mapped to SVG y = 145px
  // Max height (3.0m) is mapped to SVG y = 15px
  // 1m = (145 - 15) / 3 = 43.33 pixels
  const hToPxY = (hVal: number) => 145 - hVal * 43.33;

  // Calculate trajectory height at any point y (distance from batting stumps)
  const getBallHeightAt = (yPos: number): number => {
    const yPitch = coord.y;

    // Full toss or extremely full logic
    if (yPitch <= 1.2) {
      // Direct pass, no bounce
      // Release is 2.25m, arriving at y = 0 around 0.3m
      const releaseHeight = 2.25;
      const t = (20.12 - yPos) / 20.12; // 0 at release, 1 at batsman
      const initialDip = 0.5 * 9.8 * Math.pow(t * 0.4, 2); // approximate gravity dip
      return Math.max(0.1, releaseHeight - (releaseHeight - 0.2) * t - initialDip);
    }

    if (yPos >= yPitch) {
      // Pre-bounce: straight-ish line from bowler release (20.12m, 2.25m) to pitch spot (yPitch, 0m)
      const releaseHeight = 2.25;
      const dTotal = 20.12 - yPitch;
      const dCurrent = 20.12 - yPos;
      const ratio = dCurrent / dTotal;
      // Slight arc upwards then down
      const arc = 0.4 * Math.sin(ratio * Math.PI);
      return Math.max(0.01, releaseHeight - (releaseHeight - 0.05) * ratio + arc);
    } else {
      // Post-bounce:
      // Starts at (yPitch, 0m). Travels to the left (yPos decreases).
      const dBounce = yPitch - yPos; // distance traveled since bouncing
      
      // Determine physical parameters based on bowler type
      let slope = 0.28;
      let grav = 0.012;

      switch (bowlerType) {
        case BowlingType.FAST:
          slope = 0.29;
          grav = 0.011;
          break;
        case BowlingType.MEDIUM:
          slope = 0.22;
          grav = 0.009;
          break;
        case BowlingType.SPIN:
          slope = 0.17;
          grav = 0.007;
          break;
      }

      // Height formula post-bounce: h = S * d - K * d^2
      const calcHeight = slope * dBounce - grav * Math.pow(dBounce, 2);
      return Math.max(0.01, calcHeight);
    }
  };

  // Post-bounce lateral spin deviation calculation for secondary visual trace
  const getSpinDeviation = () => {
    if (bowlerType !== BowlingType.SPIN) return 0;
    // Magnitude of break
    const mag = 0.45; 
    let dev = 0;

    switch (spinType) {
      case SpinType.OFF_BREAK:
        dev = mag;
        break;
      case SpinType.LEG_BREAK:
        dev = -mag;
        break;
      case SpinType.GOOGLY:
        dev = mag; // spins like off-break for base case RHB
        break;
      case SpinType.DOOSRA:
        dev = -mag; // spins like leg-break for base case RHB
        break;
      default:
        dev = 0;
    }
    if (stance === 'LHB') {
      dev = -dev;
    }
    return dev;
  };

  const getBallXAt = (yPos: number): number => {
    const yPitch = coord.y;
    if (yPos >= yPitch) {
      // Pre-bounce: straight line from 0 (at release 20.12) to coord.x (at pitching coord.y)
      const dPre = 20.12 - yPitch;
      if (dPre <= 0.05) return coord.x;
      const dCurrent = 20.12 - yPos;
      return coord.x * (dCurrent / dPre);
    } else {
      // Post-bounce: from coord.x (at yPitch) to post-bounce X (at 0)
      if (yPitch <= 0.05) return coord.x;
      const dPost = yPitch - yPos;
      const spinDev = getSpinDeviation();
      return coord.x + spinDev * (dPost / yPitch);
    }
  };

  // Generate SVG path for the 2D ball's flight
  const generateFlightPath = (): string => {
    const yPitch = coord.y;
    const points: string[] = [];

    // Pre-bounce path points
    const stepCount = 30;
    const releaseY = 20.12;

    if (yPitch <= 1.2) {
      // Smooth single arc for full toss
      for (let i = 0; i <= stepCount; i++) {
        const yVal = releaseY - (i / stepCount) * releaseY;
        const hVal = getBallHeightAt(yVal);
        points.push(`${mToPxX(yVal)},${hToPxY(hVal)}`);
      }
    } else {
      // Part 1: Release to Pitching Spot
      const dPre = releaseY - yPitch;
      for (let i = 0; i <= stepCount; i++) {
        const yVal = releaseY - (i / stepCount) * dPre;
        const hVal = getBallHeightAt(yVal);
        points.push(`${mToPxX(yVal)},${hToPxY(hVal)}`);
      }

      // Part 2: Pitching Spot to Batting Stalk (y = 0)
      const dPost = yPitch;
      for (let i = 0; i <= stepCount; i++) {
        const yVal = yPitch - (i / stepCount) * dPost;
        const hVal = getBallHeightAt(yVal);
        points.push(`${mToPxX(yVal)},${hToPxY(hVal)}`);
      }
    }

    return `M ${points.join(' L ')}`;
  };

  // Height at batting crease (y = 1.22m)
  const creaseHeight = getBallHeightAt(1.22);

  // Height level labels for visual aid
  const getCreaseHeightLabel = (h: number): { text: string; color: string } => {
    if (h >= 1.6) return { text: 'Head Height (Dangerous / Bouncer)', color: 'text-red-400 bg-red-950/40 border-red-800' };
    if (h >= 1.1) return { text: 'Chest Height (Short Pitch)', color: 'text-amber-400 bg-amber-950/40 border-amber-800' };
    if (h >= 0.7) return { text: 'Waist Height (Good Length)', color: 'text-emerald-400 bg-emerald-950/40 border-emerald-800' };
    if (h >= 0.25) return { text: 'Knee Height (Driving Length)', color: 'text-sky-400 bg-sky-950/40 border-sky-800' };
    return { text: 'Toe Crusher / Yorker', color: 'text-blue-400 bg-blue-950/40 border-blue-800' };
  };

  const badgeInfo = getCreaseHeightLabel(creaseHeight);
  const pathD = generateFlightPath();
  const pitchX2D = mToPxX(coord.y);
  const pitchY2D = hToPxY(getBallHeightAt(coord.y));

  // --- 3D Orbital Mouse Interaction Handlers ---
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      rotX: rotateX,
      rotY: rotateY,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStart.current.x;
    const deltaY = e.clientY - dragStart.current.y;
    // Speed modifiers
    setRotateY(dragStart.current.rotY + deltaX * 0.6);
    setRotateX(Math.max(-85, Math.min(0, dragStart.current.rotX - deltaY * 0.6)));
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  // Touch handlers for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    setIsDragging(true);
    dragStart.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      rotX: rotateX,
      rotY: rotateY,
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    const deltaX = e.touches[0].clientX - dragStart.current.x;
    const deltaY = e.touches[0].clientY - dragStart.current.y;
    setRotateY(dragStart.current.rotY + deltaX * 0.6);
    setRotateX(Math.max(-85, Math.min(0, dragStart.current.rotX - deltaY * 0.6)));
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Generate 25 points for 3D trajectory visualization
  const get3DPointsList = () => {
    const list = [];
    const count = 26;
    for (let i = 0; i <= count; i++) {
      const yVal = 20.12 - (i / count) * 20.12;
      const hVal = getBallHeightAt(yVal);
      const xVal = getBallXAt(yVal);
      list.push({ y: yVal, h: hVal, x: xVal });
    }
    return list;
  };

  const points3D = get3DPointsList();

  return (
    <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-4 flex flex-col w-full shadow-md">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
        <div>
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 block animate-pulse"></span>
            Profile Elevation (bounce height)
          </h3>
          <p className="text-[10px] text-slate-400 font-mono uppercase mt-0.5">
            {is3D ? 'CSS 3D Projection - drag or use sliders to rotate' : '2D flight trace, landing point & vertical collision.'}
          </p>
        </div>

        {/* 2D / 3D Mode Toggle Controls */}
        <div className="flex items-center bg-slate-950 p-1 border border-slate-800 rounded-sm">
          <button
            onClick={() => setIs3D(false)}
            className={`px-2.5 py-1 text-[9.5px] font-mono leading-none rounded-xs select-none transition-all cursor-pointer ${
              !is3D
                ? 'bg-emerald-950 border border-emerald-800 text-emerald-400 font-bold shadow-md'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            2D PROFILE
          </button>
          <button
            onClick={() => setIs3D(true)}
            className={`px-2.5 py-1 text-[9.5px] font-mono leading-none rounded-xs select-none transition-all cursor-pointer ${
              is3D
                ? 'bg-emerald-950 border border-emerald-800 text-emerald-400 font-bold shadow-md'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            3D PROJECT
          </button>
        </div>
      </div>

      {!is3D ? (
        /* ======================== 2D VIEW ======================== */
        <div className="bg-slate-900/60 rounded-sm border border-slate-700 p-2 relative overflow-hidden">
          {/* Sky / Air gradient */}
          <div className="absolute inset-0 bg-linear-to-b from-slate-950/20 via-transparent to-transparent pointer-events-none" />

          {/* Crease Height display */}
          <div className="absolute top-1.5 right-1.5 pointer-events-none z-10">
            <div className={`text-[9px] font-mono uppercase px-2 py-0.5 border rounded-xs shadow-inner ${badgeInfo.color}`}>
              Y-Arrival: {creaseHeight.toFixed(2)}m
            </div>
          </div>

          <svg id="trajectory-side-view-svg" width="100%" height="150" viewBox="0 0 380 150" className="overflow-visible">
            {/* Ground surface */}
            <line x1="10" y1="145" x2="370" y2="145" stroke="#475569" strokeWidth="2" />
            
            {/* Grass representation dots underneath */}
            <line x1="40" y1="146" x2="340" y2="146" stroke="#22c55e" strokeWidth="1" strokeDasharray="1,2" />

            {/* Stumps at Batter's end (x = 40px) */}
            <g transform={`translate(${mToPxX(0)}, 0)`}>
              {/* Wicket stumps height: 28 inches = 0.71 meters -> 30.7 px height */}
              <line x1="-3" y1="145" x2="-3" y2="114.3" stroke="#fbbf24" strokeWidth="1.5" />
              <line x1="0" y1="145" x2="0" y2="114.3" stroke="#fbbf24" strokeWidth="1.5" />
              <line x1="3" y1="145" x2="3" y2="114.3" stroke="#fbbf24" strokeWidth="1.5" />
              {/* Bail */}
              <line x1="-4" y1="114.3" x2="4" y2="114.3" stroke="#fbbf24" strokeWidth="2" />
            </g>

            {/* Batting Crease indicator (x = mToPxX(1.22)) */}
            <line
              x1={mToPxX(1.22)}
              y1="145"
              x2={mToPxX(1.22)}
              y2="40"
              stroke="#475569"
              strokeWidth="0.75"
              strokeDasharray="2,3"
              opacity="0.6"
            />

            {/* Height Level markers at batsman crease */}
            <g transform={`translate(${mToPxX(1.22)}, 0)`}>
              {/* Head Level (1.75m) */}
              <line x1="-5" y1={hToPxY(1.75)} x2="5" y2={hToPxY(1.75)} stroke="#f87171" strokeWidth="0.5" strokeDasharray="3,1" />
              <text x="8" y={hToPxY(1.75) + 3} fontSize="6" fontWeight="bold" fill="#f87171" className="font-mono">HEAD (1.75m)</text>

              {/* Chest Level (1.3m) */}
              <line x1="-5" y1={hToPxY(1.3)} x2="5" y2={hToPxY(1.3)} stroke="#fbbf24" strokeWidth="0.5" strokeDasharray="3,1" />
              <text x="8" y={hToPxY(1.3) + 3} fontSize="6" fontWeight="bold" fill="#fbbf24" className="font-mono">CHEST (1.30m)</text>

              {/* Waist Level (0.95m) */}
              <line x1="-5" y1={hToPxY(0.95)} x2="5" y2={hToPxY(0.95)} stroke="#34d399" strokeWidth="0.5" strokeDasharray="3,1" />
              <text x="8" y={hToPxY(0.95) + 3} fontSize="6" fontWeight="bold" fill="#34d399" className="font-mono">WAIST (0.95m)</text>

              {/* Knee/Stumps Top Level (0.71m) */}
              <line x1="-5" y1={hToPxY(0.71)} x2="5" y2={hToPxY(0.71)} stroke="#60a5fa" strokeWidth="0.5" strokeDasharray="3,1" />
              <text x="8" y={hToPxY(0.71) + 3} fontSize="6" fontWeight="bold" fill="#60a5fa" className="font-mono">KNEE (0.71m)</text>
            </g>

            {/* Bowler Release point indicator (x = 340px) */}
            <circle cx={mToPxX(20.12)} cy={hToPxY(2.25)} r="3" fill="#94a3b8" />
            <line x1={mToPxX(20.12)} y1="145" x2={mToPxX(20.12)} y2={hToPxY(2.25)} stroke="#cbd5e1" strokeWidth="0.5" strokeDasharray="2,2" />
            <text x={mToPxX(20.12) - 30} y={hToPxY(2.25) - 4} fontSize="6.5" fontWeight="bold" fill="#cbd5e1" textAnchor="start" className="font-mono">
              Release (2.25m)
            </text>

            {/* Render Trajectory Path */}
            <path
              d={pathD}
              fill="none"
              stroke="#22d3ee"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="drop-shadow-xs"
            />

            {/* Pitching/Bouncing Pulse in Profile */}
            {coord.y > 1.2 && (
              <g>
                <ellipse cx={pitchX2D} cy={pitchY2D} rx="5" ry="2" fill="none" stroke="#f43f5e" strokeWidth="1" className="animate-ping" style={{ animationDuration: '1.5s' }} />
                <circle cx={pitchX2D} cy={pitchY2D} r="3" fill="#f43f5e" />
                <text x={pitchX2D} y={pitchY2D - 6} fontSize="7" fontWeight="bold" fill="#f43f5e" textAnchor="middle" className="font-mono">
                  Bounce
                </text>
              </g>
            )}

            {/* Intersection with Batting crease ball illustration */}
            <circle
              cx={mToPxX(1.22)}
              cy={hToPxY(creaseHeight)}
              r="4.5"
              fill="#f43f5e"
              stroke="#ffffff"
              strokeWidth="1.5"
              className="animate-pulse"
            />
            <text
              x={mToPxX(1.22) - 10}
              y={hToPxY(creaseHeight) - 6}
              fontSize="7"
              fontWeight="black"
              fill="#f43f5e"
              textAnchor="end"
              className="font-mono"
            >
              Arrival
            </text>
          </svg>

          {/* Backdrop scale explanation details */}
          <div className="absolute bottom-1 right-2 text-[8px] text-slate-500 font-mono flex gap-4">
            <div>Bowler end ➔</div>
            <div>Left is Batsman (22 yards)</div>
          </div>
        </div>
      ) : (
        /* ======================== 3D PROJECTION VIEW ======================== */
        <div className="flex flex-col gap-3">
          {/* 3D Render Window */}
          <div
            className={`bg-slate-950 border border-slate-800 rounded-sm relative overflow-hidden select-none cursor-grab active:cursor-grabbing`}
            style={{
              height: '180px',
              width: '100%',
              perspective: '800px',
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUpOrLeave}
            onMouseLeave={handleMouseUpOrLeave}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {/* Grid coordinate overlay info */}
            <div className="absolute top-2 left-2 z-10 flex flex-col gap-0.5 bg-slate-900/90 border border-slate-800 rounded-xs p-1.5 font-mono text-[8px] text-slate-400 pointer-events-none">
              <span className="font-bold text-white text-[8.5px] uppercase">3D Perspective</span>
              <span>Orbit Pitch: <strong className="text-emerald-400">{rotateX.toFixed(0)}°</strong></span>
              <span>Orbit Yaw: <strong className="text-emerald-400">{rotateY.toFixed(0)}°</strong></span>
            </div>

            {/* Quick Reset camera button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setRotateX(-20);
                setRotateY(-35);
              }}
              className="absolute top-2 right-2 z-10 px-1.5 py-0.5 bg-slate-900 border border-slate-700 text-slate-300 rounded-xs hover:border-emerald-500 hover:text-emerald-400 text-[8px] font-mono cursor-pointer transition-colors"
            >
              RESET ORIENTATION
            </button>

            {/* Instructions Overlay */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 pointer-events-none text-[8px] font-mono uppercase bg-slate-900/40 px-2 py-0.5 rounded-sm text-slate-500 tracking-widest leading-none">
              Drag outer window box to rotate perspective
            </div>

            {/* 3D World Space Layer */}
            <div
              style={{
                width: '100%',
                height: '100%',
                position: 'relative',
                transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
                transformStyle: 'preserve-3d',
                transition: isDragging ? 'none' : 'transform 0.15s cubic-bezier(0.1, 0.8, 0.25, 1)',
              }}
            >
              {/* Ground Plane (Velvet Green turf) */}
              <div
                style={{
                  position: 'absolute',
                  left: 'calc(50% - 68px)',
                  top: 'calc(55% - 120px)',
                  width: '136px',
                  height: '241px',
                  transform: 'rotateX(90deg)',
                  transformStyle: 'preserve-3d',
                  transformOrigin: '50% 50% 0px',
                }}
              >
                <svg width="100%" height="100%" viewBox="0 0 136 241" className="bg-[#14532d] border border-emerald-800 shadow-2xl">
                  {/* Outer boundaries */}
                  {/* Popping Crease (at y = 14.6px representing batsman, Z = -120px) */}
                  <line x1="0" y1="14.6" x2="136" y2="14.6" stroke="#ffffff" strokeWidth="1.5" opacity="0.95" />
                  
                  {/* Batsman stumps marking line */}
                  <line x1="20" y1="0.5" x2="116" y2="0.5" stroke="#ffffff" strokeWidth="0.75" opacity="0.4" strokeDasharray="2,2" />

                  {/* Bowling Crease (at y = 226.4px representing bowler, Z = 120px) */}
                  <line x1="0" y1="226.4" x2="136" y2="226.4" stroke="#ffffff" strokeWidth="1.5" opacity="0.8" />
                  
                  {/* Center/lengths indicators */}
                  <line x1="0" y1="120.5" x2="136" y2="120.5" stroke="#ffffff" strokeWidth="0.5" opacity="0.2" strokeDasharray="3,3" />

                  {/* Ground direction indicator */}
                  <text x="68" y="115" fontSize="7" fill="#15803d" textAnchor="middle" fontWeight="bold" className="font-mono tracking-widest uppercase select-none opacity-60">
                    22 Yards Pitched
                  </text>
                </svg>
              </div>

              {/* 3D Stumps (at Batting End: Z = -120.5px) */}
              {/* Each stump is standard div translated vertically. Height of stump: 24.5px */}
              {[-5.4, 0, 5.4].map((xStump, index) => (
                <div
                  key={`stump-${index}`}
                  style={{
                    position: 'absolute',
                    width: '1.8px',
                    height: '24.5px',
                    backgroundColor: '#eab308',
                    border: '0.5px solid #ca8a04',
                    top: 'calc(55% - 24.5px)', // bottom is on ground
                    left: '50%',
                    transform: `translate3d(${xStump}px, 0px, -120.5px)`, // centered X, standing vertically
                    transformStyle: 'preserve-3d',
                  }}
                />
              ))}
              {/* Stump Bails (top plate resting on three stumps) */}
              <div
                style={{
                  position: 'absolute',
                  width: '13.5px',
                  height: '1.5px',
                  backgroundColor: '#d97706',
                  top: 'calc(55% - 25.5px)',
                  left: 'calc(50% - 6.75px)',
                  transform: 'translate3d(0px, 0px, -120.5px)',
                }}
              />

              {/* 3D Trajectory Ball Flight path dots */}
              {points3D.map((pt, index) => {
                const ptX = pt.x * 45;
                const ptY = - (pt.h * 32); // Negative Y is upwards height
                const ptZ = (pt.y - 10.06) * 12; // Z-axis pitch depth
                const isPostBounce = coord.y > 1.2 && pt.y < coord.y;
                return (
                  <div
                    key={`point3d-${index}`}
                    style={{
                      position: 'absolute',
                      width: '4px',
                      height: '4px',
                      borderRadius: '50%',
                      backgroundColor: isPostBounce ? '#f43f5e' : '#22d3ee',
                      top: '55%',
                      left: '50%',
                      transform: `translate3d(${ptX}px, ${ptY}px, ${ptZ}px)`,
                      boxShadow: isPostBounce ? '0 0 6px #f43f5e' : '0 0 6px #22d3ee',
                      opacity: 0.85,
                      pointerEvents: 'none',
                    }}
                  />
                );
              })}

              {/* Pitch Landing spot Flat ring overlay inside 3D space */}
              {coord.y > 1.2 && (
                <div
                  style={{
                    position: 'absolute',
                    width: '11px',
                    height: '11px',
                    borderRadius: '50%',
                    border: '1.5px solid #f43f5e',
                    top: '55%',
                    left: '50%',
                    transform: `translate3d(${coord.x * 45}px, 0px, ${(coord.y - 10.06) * 12}px) rotateX(90deg) translate(-50%, -50%)`,
                    transformStyle: 'preserve-3d',
                    boxShadow: '0 0 8px #f43f5e',
                  }}
                />
              )}

              {/* Arrival active ball cursor inside 3D space at popping crease (y = 1.22m) */}
              <div
                style={{
                  position: 'absolute',
                  width: '7.5px',
                  height: '7.5px',
                  borderRadius: '50%',
                  backgroundColor: '#f43f5e',
                  border: '1px solid #ffffff',
                  top: '55%',
                  left: '50%',
                  transform: `translate3d(${getBallXAt(1.22) * 45}px, ${- (creaseHeight * 32)}px, ${(1.22 - 10.06) * 12}px) translate(-50%, -50%)`,
                  boxShadow: '0 0 12px 1px #f43f5e',
                  animation: 'pulse 1.5s infinite',
                }}
              />
            </div>
          </div>

          {/* Quick Sliders Panel */}
          <div className="grid grid-cols-2 gap-3 bg-slate-900/40 border border-slate-800 p-2.5 rounded-sm font-mono text-[9px]">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-slate-400">
                <span>ORBIT PITCH_ANGLE (TILT):</span>
                <span className="text-emerald-400 font-bold">{rotateX.toFixed(0)}°</span>
              </div>
              <input
                type="range"
                min="-85"
                max="0"
                value={rotateX}
                onChange={(e) => setRotateX(Number(e.target.value))}
                className="w-full accent-emerald-500 h-1 bg-slate-800 rounded-sm outline-hidden cursor-pointer"
              />
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-slate-400">
                <span>ORBIT YAW_ANGLE (ROTATION):</span>
                <span className="text-emerald-400 font-bold">{rotateY.toFixed(0)}°</span>
              </div>
              <input
                type="range"
                min="-180"
                max="180"
                value={rotateY}
                onChange={(e) => setRotateY(Number(e.target.value))}
                className="w-full accent-emerald-500 h-1 bg-slate-800 rounded-sm outline-hidden cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
