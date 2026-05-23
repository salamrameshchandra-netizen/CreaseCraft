/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PitchCoordinate, BowlingType } from '../types';

interface TrajectoryViewProps {
  coord: PitchCoordinate;
  bowlerType: BowlingType;
}

export const TrajectoryView: React.FC<TrajectoryViewProps> = ({ coord, bowlerType }) => {
  // SVG size: width 380px, height 180px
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

  // Generate SVG path for the ball's flight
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
  const pitchX = mToPxX(coord.y);
  const pitchY = hToPxY(getBallHeightAt(coord.y));

  return (
    <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-4 flex flex-col w-full shadow-md">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 block animate-pulse"></span>
            Profile Elevation (bounce height)
          </h3>
          <p className="text-[10px] text-slate-400 font-mono uppercase mt-0.5">
            Ball flight vector, landing bounce & collision height.
          </p>
        </div>
        <div className={`text-[10px] font-mono uppercase px-2.5 py-1 border rounded-sm shadow-inner ${badgeInfo.color}`}>
          Y-Arrival: {creaseHeight.toFixed(2)}m
        </div>
      </div>

      <div className="bg-slate-900/60 rounded-sm border border-slate-700 p-2 relative overflow-hidden">
        {/* Sky / Air gradient */}
        <div className="absolute inset-0 bg-linear-to-b from-slate-950/20 via-transparent to-transparent pointer-events-none" />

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
              <ellipse cx={pitchX} cy={pitchY} rx="5" ry="2" fill="none" stroke="#f43f5e" strokeWidth="1" className="animate-ping" style={{ animationDuration: '1.5s' }} />
              <circle cx={pitchX} cy={pitchY} r="3" fill="#f43f5e" />
              <text x={pitchX} y={pitchY - 6} fontSize="7" fontWeight="bold" fill="#f43f5e" textAnchor="middle" className="font-mono">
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
    </div>
  );
};
