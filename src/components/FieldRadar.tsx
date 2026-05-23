/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Stance } from '../types';

interface FieldRadarProps {
  stance: Stance;
  angle: number; // Angle from straight (0 is straight up, negative is off-side, positive is leg-side for RHB)
  sweep: number; // width of the hit zone in degrees
  shotName: string;
}

export const FieldRadar: React.FC<FieldRadarProps> = ({ stance, angle, sweep, shotName }) => {
  const cx = 80;
  const cy = 80;
  const maxR = 68;
  const innerR = 38;

  // Polar helper to calculate coordinates
  // 0 degrees represents straight up (down-the-ground, past the bowler)
  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    // Subtract 90 to make 0 degrees point straight UP on the circle coordinate system
    const angleInRadians = (angleInDegrees - 90) * (Math.PI / 180.0);
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    };
  };

  // Adjust angle according to stance:
  // For RHB: negative angle is off-side, positive is leg-side.
  // For LHB: the sides are mirrored! So off-side is positive angle, leg-side is negative.
  const adjustedAngle = stance === 'RHB' ? angle : -angle;

  const getSectorPath = (r: number) => {
    if (sweep === 0) return '';
    // Start of slice
    const startA = adjustedAngle - sweep / 2;
    const endA = adjustedAngle + sweep / 2;

    const start = polarToCartesian(cx, cy, r, startA);
    const end = polarToCartesian(cx, cy, r, endA);

    const largeArcFlag = sweep <= 180 ? '0' : '1';

    return [
      'M', cx, cy,
      'L', start.x, start.y,
      'A', r, r, 0, largeArcFlag, 1, end.x, end.y,
      'Z',
    ].join(' ');
  };

  const sectorD = getSectorPath(maxR);
  const innerSectorD = getSectorPath(innerR);

  // Dynamic label positions relative to stance:
  // For RHB, Off side is left (x < cx), Leg side is right (x > cx).
  // For LHB, Off side is right (x > cx), Leg side is left (x < cx).
  const isOffLeft = stance === 'RHB';

  return (
    <div className="flex flex-col items-center bg-[#1e293b]/50 border border-slate-750 rounded-xl p-3 w-44 shadow-sm">
      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1 leading-none">
        HECTOR HOT-ZONE
      </span>
 
      <div className="relative select-none w-[160px] h-[160px] flex items-center justify-center">
        <svg id="field-radar-svg" width="160" height="160" className="bg-slate-950/50 rounded-full border border-slate-800">
          {/* Compass grid lines */}
          <line x1={cx} y1="12" x2={cx} y2="148" stroke="#334155" strokeWidth="0.5" strokeDasharray="2,3" />
          <line x1="12" y1={cy} x2="148" y2={cy} stroke="#334155" strokeWidth="0.5" strokeDasharray="2,3" />
 
          {/* Outer Boundary ring */}
          <circle cx={cx} cy={cy} r={maxR} fill="none" stroke="#10b981" strokeWidth="1.5" />
          
          {/* Inner 30-yard circle ring */}
          <circle cx={cx} cy={cy} r={innerR} fill="none" stroke="#15803d" strokeWidth="1" strokeDasharray="3,3" opacity="0.8" />
 
          {/* Tiny center Pitch visualization (rotated vertically) */}
          <rect x={cx - 3} y={cy - 12} width="6" height="24" fill="#44403c" stroke="#292524" strokeWidth="0.5" />
 
          {/* Highlighted sector hit zone (Outer boundary fill) */}
          {sweep > 0 && (
            <path
              d={sectorD}
              fill="rgba(239, 68, 68, 0.25)"
              stroke="#ef4444"
              strokeWidth="1"
              strokeLinejoin="round"
              className="animate-pulse"
              style={{ animationDuration: '3s' }}
            />
          )}
 
          {/* Inner circle darker shade hit zone focus */}
          {sweep > 0 && (
            <path
              d={innerSectorD}
              fill="rgba(239, 68, 68, 0.3)"
              stroke="none"
            />
          )}
 
          {/* Stance labels */}
          <text
            x={isOffLeft ? "16" : "144"}
            y={cy + 3}
            fontSize="8"
            fontWeight="bold"
            className="fill-slate-500 font-mono tracking-tight"
            textAnchor={isOffLeft ? 'start' : 'end'}
          >
            OFF
          </text>
          <text
            x={isOffLeft ? "144" : "16"}
            y={cy + 3}
            fontSize="8"
            fontWeight="bold"
            className="fill-slate-500 font-mono tracking-tight"
            textAnchor={isOffLeft ? 'end' : 'start'}
          >
            LEG
          </text>
 
          {/* Batsman facing direction arrow */}
          {/* Points towards bowler (up) */}
          <line x1={cx} y1={cy + 16} x2={cx} y2={cy - 16} stroke="#e2e8f0" strokeWidth="0.75" />
          <polygon points={`${cx},${cy - 16} ${cx - 3.5},${cy - 9} ${cx + 3.5},${cy - 9}`} fill="#e2e8f0" />
 
          {/* Direct trajectory path line */}
          {sweep > 0 && (
            <>
              {/* Ball fly direction vector */}
              {(() => {
                const vecPoint = polarToCartesian(cx, cy, maxR - 4, adjustedAngle);
                return (
                  <line
                    x1={cx}
                    y1={cy}
                    x2={vecPoint.x}
                    y2={vecPoint.y}
                    stroke="#ef4444"
                    strokeWidth="1.5"
                    strokeDasharray="1,1.5"
                  />
                );
              })()}
            </>
          )}
        </svg>
 
        {/* Floating sector text */}
        <div className="absolute bottom-1 bg-slate-900 text-slate-300 text-[8px] border border-slate-700 rounded-full py-0.5 px-2.5 font-bold shadow-md max-w-[130px] text-center truncate">
          {shotName} ZONE
        </div>
      </div>
    </div>
  );
};
