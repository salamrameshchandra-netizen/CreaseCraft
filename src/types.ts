/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Stance = 'RHB' | 'LHB';

export enum BowlingType {
  FAST = 'Fast Bowler',
  MEDIUM = 'Medium Pacer',
  SPIN = 'Spin Bowler'
}

export enum SpinType {
  STRAIGHT = 'Straight / Seam',
  OFF_BREAK = 'Off Break',
  LEG_BREAK = 'Leg Break',
  GOOGLY = 'Googly',
  DOOSRA = 'Doosra'
}

export enum PitchLength {
  BOUNCER = 'Bouncer / Short',
  SHORT = 'Back of a Length',
  GOOD = 'Good Length',
  FULL = 'Full Length / Half Volley',
  YORKER = 'Yorker',
  FULL_TOSS = 'Full Toss'
}

export enum PitchLine {
  WIDE_OFF = 'Wide Outside Off',
  OUTSIDE_OFF = 'Outside Off (Corridor)',
  STUMPS = 'Stumps (Off/Middle/Leg)',
  DOWN_LEG = 'Down Leg Side',
  WIDE_LEG = 'Wide Leg / Wayward'
}

export interface PitchCoordinate {
  x: number; // Lateral deviation from middle stump (-1.5m to +1.5m)
  y: number; // Distance from batting stumps (0m to 20.12m)
}

export interface ShotDetails {
  name: string;
  category: 'Front Foot' | 'Back Foot' | 'Unorthodox';
  description: string;
  execution: string;
  risk: 'Low' | 'Medium' | 'High';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  fieldSectorAngle: number; // Angle on field from batsman perspective (0 is straight, -90 left, 90 right)
  fieldSectorSweep: number; // Width of field sector
  classicPlayers: string[];
  animationKey: string;
}

export interface PresetSpot {
  id: string;
  name: string;
  description: string;
  x: number; // meters from middle stump
  y: number; // meters from batting stumps
  bowlerType: BowlingType;
  spinType: SpinType;
}

export interface Challenge {
  id: string;
  scenario: string;
  targetLine: PitchLine;
  targetLength: PitchLength;
  taskType: 'Bowl' | 'Bat'; // Bowl: pitch in target zone, Bat: select correct shot
  correctShot?: string;
  hints: string;
}
