/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { PitchCoordinate, Stance, BowlingType, SpinType, PitchLength, PitchLine } from '../types';

interface PitchMapProps {
  coord: PitchCoordinate;
  setCoord: (c: PitchCoordinate) => void;
  stance: Stance;
  bowlerType: BowlingType;
  spinType: SpinType;
}

export const PitchMap: React.FC<PitchMapProps> = ({
  coord,
  setCoord,
  stance,
  bowlerType,
  spinType,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // SVG coordinate system mapping:
  // Width: 0 to 320 (represents -1.7m to +1.7m side to side). Center x = 0 is SVG x = 160.
  // Height: 0 to 560 (represents 20.12m to -1.0m lengthwise).
  // Bowler end is top (y = 20.12m mapped to SVG y = 40)
  // Batsman stumps is bottom (y = 0.0m mapped to SVG y = 500)
  // Therefore, 1m = (500 - 40) / 20.12 = 22.86 pixels
  const mToPxY = (y: number) => 500 - y * 22.86;
  const pxToMY = (py: number) => {
    const val = (500 - py) / 22.86;
    return Math.max(-0.5, Math.min(20.5, parseFloat(val.toFixed(2))));
  };

  // Lateral mapping: Pitch width is 3.05m (-1.525m to +1.525m). Buffer to 1.7m.
  // Center (0) is 160px.
  // 1.7m = 130px boundary. 1m = 130/1.7 = 76.47 pixels.
  const mToPxX = (x: number) => 160 + x * 76.47;
  const pxToMX = (px: number) => {
    const val = (px - 160) / 76.47;
    return Math.max(-1.7, Math.min(1.7, parseFloat(val.toFixed(2))));
  };

  const updateCoordinateFromEvent = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    const x = pxToMX(px);
    const y = pxToMY(py);

    setCoord({ x, y });
  };

  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    setIsDragging(true);
    updateCoordinateFromEvent(e);
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isDragging) {
      updateCoordinateFromEvent(e);
    }
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  // Touch handlers for mobile
  const handleTouchUpdate = (e: React.TouchEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const touch = e.touches[0];
    const px = touch.clientX - rect.left;
    const py = touch.clientY - rect.top;

    const x = pxToMX(px);
    const y = pxToMY(py);

    setCoord({ x, y });
  };

  // Helper properties to display boundaries
  const lengthZones = [
    { label: 'Yorker Zone', min: 0, max: 1.5, fill: 'rgba(239, 68, 68, 0.12)', stroke: '#f87171' },
    { label: 'Full Length', min: 1.5, max: 4.2, fill: 'rgba(16, 185, 129, 0.12)', stroke: '#34d399' },
    { label: 'Good Length', min: 4.2, max: 6.8, fill: 'rgba(245, 158, 11, 0.12)', stroke: '#fbbf24' },
    { label: 'Back of a Length', min: 6.8, max: 9.5, fill: 'rgba(99, 102, 241, 0.12)', stroke: '#818cf8' },
    { label: 'Bouncer Zone', min: 9.5, max: 14.0, fill: 'rgba(107, 114, 128, 0.12)', stroke: '#9ca3af' },
  ];

  // Post-bounce lateral spin deviation calculation for secondary visual trace
  const getSpinDeviation = () => {
    if (bowlerType !== BowlingType.SPIN) return 0;
    // Magnitude of break
    const mag = 0.45; 
    let dev = 0;

    switch (spinType) {
      case SpinType.OFF_BREAK:
        // Spun inward to RHB (left-to-right from bowler's view) -> increases x positive
        dev = mag;
        break;
      case SpinType.LEG_BREAK:
        // Spun away from RHB (right-to-left bowler's view) -> increases x negative
        dev = -mag;
        break;
      case SpinType.GOOGLY:
        // opposite spins
        dev = stance === 'RHB' ? -mag : mag;
        break;
      case SpinType.DOOSRA:
        dev = stance === 'RHB' ? mag : -mag;
        break;
      default:
        dev = 0;
    }
    // Swap direction if LHB
    if (stance === 'LHB') {
      dev = -dev;
    }
    return dev;
  };

  const spinDev = getSpinDeviation();
  const pitchX = mToPxX(coord.x);
  const pitchY = mToPxY(coord.y);
  
  // End of trajectory visual (where ball reaches batsman crease, y = 1.22m)
  const isTooFull = coord.y <= 1.22;
  const postBounceX = isTooFull ? pitchX : mToPxX(coord.x + spinDev);
  const postBounceY = mToPxY(1.22);

  return (
    <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-4 flex flex-col items-center shadow-md">
      <div className="flex justify-between items-center w-full mb-3">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 block animate-pulse"></span>
          22-Yard Pitch Radar telemetry
        </h3>
        <span className="text-[10px] font-mono uppercase bg-slate-900 border border-slate-700 text-slate-400 px-2 py-0.5 rounded-sm">
          DRAG SECTOR SPOT
        </span>
      </div>

      <div className="relative select-none touch-none w-full flex justify-center">
        <svg
          id="pitch-aerial-svg"
          ref={svgRef}
          width="320"
          height="540"
          className="bg-[#14532d] rounded-sm outline-hidden border border-slate-800 shadow-xl cursor-crosshair"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          onTouchStart={(e) => {
            setIsDragging(true);
            handleTouchUpdate(e);
          }}
          onTouchMove={handleTouchUpdate}
          onTouchEnd={handleMouseUpOrLeave}
        >
          {/* Pitch Outer Turf Side grass (visual aesthetics) */}
          <rect x="0" y="0" width="32" height="540" fill="#166534" opacity="0.3" />
          <rect x="288" y="0" width="32" height="540" fill="#166534" opacity="0.3" />

          {/* Main Pitch Outline (3.05m width is -1.525m to 1.525m) */}
          <rect
            x={mToPxX(-1.525)}
            y={mToPxY(21.0)}
            width={76.47 * 3.05}
            height={22.86 * 21.5}
            fill="#166534"
            stroke="#15803d"
            strokeWidth="1.5"
          />

          {/* Crease markings on Bowler end */}
          <line
            x1={mToPxX(-1.525)}
            y1={mToPxY(20.12)}
            x2={mToPxX(1.525)}
            y2={mToPxY(20.12)}
            stroke="#ffffff"
            strokeWidth="3"
            opacity="0.8"
          />

          {/* Bowling Crease (Bowler End stumps line) */}
          <line
            x1={mToPxX(-1.3)}
            y1={mToPxY(18.9)}
            x2={mToPxX(1.3)}
            y2={mToPxY(18.9)}
            stroke="#ffffff"
            strokeWidth="2"
            opacity="0.8"
          />

          {/* Popping Crease on Batter end (y = 1.22m) */}
          <line
            x1={mToPxX(-1.525)}
            y1={mToPxY(1.22)}
            x2={mToPxX(1.525)}
            y2={mToPxY(1.22)}
            stroke="#ffffff"
            strokeWidth="3"
            opacity="0.95"
          />

          {/* Bowling Crease on Batter end (y = 0m, with stumps) */}
          <line
            x1={mToPxX(-1.2)}
            y1={mToPxY(0)}
            x2={mToPxX(1.2)}
            y2={mToPxY(0)}
            stroke="#ffffff"
            strokeWidth="1.5"
            strokeDasharray="4 2"
            opacity="0.75"
          />

          {/* Lengths Zones shading */}
          {lengthZones.map((zone) => (
            <rect
              key={zone.label}
              x={mToPxX(-1.525)}
              y={mToPxY(zone.max)}
              width={76.47 * 3.05}
              height={(zone.max - zone.min) * 22.86}
              fill={zone.fill.replace('0.12', '0.06')}
              stroke={zone.stroke}
              strokeWidth="0.5"
              strokeDasharray="4 4"
              pointerEvents="none"
              opacity="0.6"
            />
          ))}

          {/* Draw lines channels relative to batsman stance */}
          {/* Center Line Stumps channel */}
          <line
            x1={mToPxX(-0.15)}
            y1={mToPxY(0)}
            x2={mToPxX(-0.15)}
            y2={mToPxY(14)}
            stroke="#94a3b8"
            strokeWidth="1"
            strokeDasharray="4,4"
            opacity="0.35"
          />
          <line
            x1={mToPxX(0.15)}
            y1={mToPxY(0)}
            x2={mToPxX(0.15)}
            y2={mToPxY(14)}
            stroke="#94a3b8"
            strokeWidth="1"
            strokeDasharray="4,4"
            opacity="0.35"
          />

          {/* Outside Off Corridor Line (relative to stance) */}
          {/* For RHB: left is Off, right is Leg. x is negative on left, positive on right */}
          <line
            x1={mToPxX(stance === 'RHB' ? -0.9 : 0.15)}
            y1={mToPxY(0)}
            x2={mToPxX(stance === 'RHB' ? -0.9 : 0.15)}
            y2={mToPxY(14)}
            stroke="#f59e0b"
            strokeWidth="1.5"
            strokeDasharray="2,2"
            opacity="0.75"
          />
          <line
            x1={mToPxX(stance === 'RHB' ? -0.15 : 0.9)}
            y1={mToPxY(0)}
            x2={mToPxX(stance === 'RHB' ? -0.15 : 0.9)}
            y2={mToPxY(14)}
            stroke="#f59e0b"
            strokeWidth="1.5"
            strokeDasharray="2,2"
            opacity="0.75"
          />

          {/* Stumps Mark at Batter End (y = 0m) */}
          {/* 3 black circles representing stumps pins */}
          <circle cx={mToPxX(-0.114)} cy={mToPxY(0)} r="2.5" fill="#f8fafc" />
          <circle cx={mToPxX(0)} cy={mToPxY(0)} r="2.5" fill="#f8fafc" />
          <circle cx={mToPxX(0.114)} cy={mToPxY(0)} r="2.5" fill="#f8fafc" />

          {/* Stumps Mark at Bowler End (y = 20.12m) */}
          <circle cx={mToPxX(-0.114)} cy={mToPxY(20.12)} r="2" fill="#cbd5e1" />
          <circle cx={mToPxX(0)} cy={mToPxY(20.12)} r="2" fill="#cbd5e1" />
          <circle cx={mToPxX(0.114)} cy={mToPxY(20.12)} r="2" fill="#cbd5e1" />

          {/* Stance Indicator (Simulated Batsman stance position) */}
          {/* If RHB, stands to the right side of stumps (x > 0) */}
          {/* If LHB, stands to the left side of stumps (x < 0) */}
          <g transform={`translate(${mToPxX(stance === 'RHB' ? 0.35 : -0.35)}, ${mToPxY(1.22)})`}>
            {/* Base shadow */}
            <ellipse cx="0" cy="5" rx="10" ry="4" fill="rgba(15, 23, 42, 0.4)" />
            {/* Feet */}
            <circle cx="-5" cy="0" r="3.5" fill="#e2e8f0" />
            <circle cx="5" cy="0" r="3.5" fill="#e2e8f0" />
            {/* Body alignment representation indicator */}
            <path
              d={stance === 'RHB' ? "M -3,0 L -5,-15 L 5,-12 Z" : "M 3,0 L 5,-15 L -5,-12 Z"}
              fill="#94a3b8"
            />
            {/* Bat shadow representation */}
            <line
              x1={stance === 'RHB' ? -6 : 6}
              y1="-2"
              x2={stance === 'RHB' ? -18 : 18}
              y2="10"
              stroke="#fbbf24"
              strokeWidth="2.5"
            />
            {/* Caption Text */}
            <text
              x="0"
              y="-18"
              fontSize="7"
              fontWeight="bold"
              textAnchor="middle"
              className="fill-slate-300 font-mono tracking-wide"
            >
              {stance}
            </text>
          </g>

          {/* Spin/Deviation Flight Vector trace */}
          {bowlerType === BowlingType.SPIN && coord.y > 1.22 && (
            <>
              {/* Ball shadow trajectory after bounce */}
              <line
                x1={pitchX}
                y1={pitchY}
                x2={postBounceX}
                y2={postBounceY}
                stroke="#fbbf24"
                strokeWidth="2"
                strokeDasharray="2,3"
                opacity="0.9"
              />
              {/* Arrowhead showing turn direction */}
              <polygon
                points={`${postBounceX},${postBounceY} ${postBounceX - (spinDev > 0 ? 4 : -4)},${postBounceY + 7} ${postBounceX + (spinDev > 0 ? -1 : 1)},${postBounceY + 5}`}
                fill="#fbbf24"
              />
            </>
          )}

          {/* Normal Flight Path line from bowler to pitching point */}
          <line
            x1={mToPxX(0)}
            y1={mToPxY(20.12)}
            x2={pitchX}
            y2={pitchY}
            stroke="#34d399"
            strokeWidth="1.5"
            opacity="0.65"
          />

          {/* Bouncing Pitch Spot Circle */}
          <circle
            cx={pitchX}
            cy={pitchY}
            r="12"
            fill="none"
            stroke="#34d399"
            strokeWidth="1.5"
            className="animate-ping"
            style={{ animationDuration: '2s' }}
          />
          <circle cx={pitchX} cy={pitchY} r="6.5" fill="#10b981" stroke="#ffffff" strokeWidth="2" />

          {/* Display coordinates on-pitch as overlay HUD */}
          <g transform={`translate(${pitchX > 160 ? pitchX - 82 : pitchX + 12}, ${pitchY > 270 ? pitchY - 20 : pitchY + 20})`}>
            <rect x="0" y="0" width="70" height="24" rx="2" fill="rgba(15, 23, 42, 0.9)" border="1px solid #334155" />
            <text x="6" y="10" fontSize="7" fill="#34d399" fontWeight="bold">
              L: {coord.y.toFixed(1)}m
            </text>
            <text x="6" y="19" fontSize="7" fill="#fbbf24" fontWeight="bold">
              W: {coord.x.toFixed(2)}m
            </text>
          </g>

          {/* Grid Side Markers (Lengths Legends) */}
          <g transform="translate(4, 20)">
            <text x="5" y={mToPxY(11.75)} fontSize="8" fontWeight="bold" fill="#94a3b8">Bouncer (9.5-14m)</text>
            <text x="5" y={mToPxY(8.15)} fontSize="8" fontWeight="bold" fill="#818cf8">Short (6.8-9.5m)</text>
            <text x="5" y={mToPxY(5.5)} fontSize="8" fontWeight="bold" fill="#fbbf24">Good Length (4.2-6.8m)</text>
            <text x="5" y={mToPxY(2.85)} fontSize="8" fontWeight="bold" fill="#34d399">Full Length (1.5-4.2m)</text>
            <text x="5" y={mToPxY(0.75)} fontSize="8" fontWeight="bold" fill="#fca5a5">Yorker (0-1.5m)</text>
          </g>

          {/* Left/Right Sidebar Labels for Offside & Legside */}
          <text
            x={mToPxX(-1.525) + 12}
            y="528"
            fontSize="9"
            fontWeight="black"
            className="fill-slate-350 font-mono"
            textAnchor="start"
          >
            {stance === 'RHB' ? 'OFF SIDE ⟪' : 'LEG SIDE ⟪'}
          </text>
          <text
            x={mToPxX(1.525) - 12}
            y="528"
            fontSize="9"
            fontWeight="black"
            className="fill-slate-350 font-mono"
            textAnchor="end"
          >
            {stance === 'RHB' ? '⟫ LEG SIDE' : '⟫ OFF SIDE'}
          </text>
        </svg>

        {/* Legend Overlay at the top */}
        <div className="absolute top-2 right-4 bg-[#1e293b]/95 backdrop-blur-xs p-1.5 border border-slate-700 text-slate-300 rounded-sm text-[9px] shadow-sm flex flex-col gap-0.5 max-w-[120px] pointer-events-none font-mono">
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span> Yorker
          </div>
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Full
          </div>
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span> Good L.
          </div>
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span> Short L.
          </div>
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span> Bouncer
          </div>
        </div>
      </div>
    </div>
  );
};
