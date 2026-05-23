/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PitchLength, PitchLine, ShotDetails, PresetSpot, Challenge, BowlingType, SpinType } from './types';

export const CRICKET_SHOTS: Record<string, ShotDetails> = {
  cover_drive: {
    name: 'Cover Drive',
    category: 'Front Foot',
    description: 'The signature stroke in cricket. Played with a high elbow, presenting the full face of the bat to drive a full-pitched delivery through the extra-cover or cover region.',
    execution: 'Stride forward with your leading foot close to the pitch of the ball, bend the front knee, and swing the bat in a vertical arc, rolling wrists at contact to keep it groundward.',
    risk: 'Medium',
    difficulty: 'Medium',
    fieldSectorAngle: -45, // -45 deg of straight is off-side cover
    fieldSectorSweep: 30, // covers 30 deg sweep
    classicPlayers: ['Virat Kohli', 'Babur Azam', 'Meg Lanning', 'Sachin Tendulkar'],
    animationKey: 'vertical-front'
  },
  straight_drive: {
    name: 'Straight Drive',
    category: 'Front Foot',
    description: 'A shot played straight back past the bowler. It requires perfect balance and timing, relying on the ball’s own pace combined with a vertical bat face.',
    execution: 'Step down the pitch towards the ball, keep your head directly over the contact point, and drive down the line of delivery, finishing with the bat pointing tall.',
    risk: 'Low',
    difficulty: 'Hard',
    fieldSectorAngle: 0, // Straight down the ground
    fieldSectorSweep: 20,
    classicPlayers: ['Sachin Tendulkar', 'Kane Williamson', 'Ricky Ponting'],
    animationKey: 'straight'
  },
  on_drive: {
    name: 'On Drive',
    category: 'Front Foot',
    description: 'One of the most elegant yet technically demanding shots, played through the mid-on region on the leg side.',
    execution: 'Present a vertical bat face. Align your front shoulder towards mid-on and twist slightly from the hips to push the full ball down the leg side.',
    risk: 'Low',
    difficulty: 'Hard',
    fieldSectorAngle: 25, // Leg side mid-on
    fieldSectorSweep: 25,
    classicPlayers: ['Sachin Tendulkar', 'Jacques Kallis', 'Steve Smith'],
    animationKey: 'straight-leg'
  },
  square_cut: {
    name: 'Square Cut',
    category: 'Back Foot',
    description: 'A forceful cross-batted shot played on the back foot to slash a short-pitched delivery wide of off stump into the point or cover-point region.',
    execution: 'Shift weight to back foot, step across towards the off side, raise the bat high to low in a horizontal cutting motion, striking the ball at its highest point.',
    risk: 'Medium',
    difficulty: 'Medium',
    fieldSectorAngle: -90, // Square Off-Side (Point)
    fieldSectorSweep: 25,
    classicPlayers: ['Virender Sehwag', 'Brian Lara', 'David Warner'],
    animationKey: 'horizontal-off'
  },
  late_cut: {
    name: 'Late Cut',
    category: 'Back Foot',
    description: 'A delicate touch shot guiding a spinning or medium-pace delivery extremely late, right after it passes the stumps, towards the third-man region.',
    execution: 'Wait back on your stumps, open the bat face at the last millisecond, and tickle/guide the ball into the vacant third-man gap.',
    risk: 'Medium',
    difficulty: 'Hard',
    fieldSectorAngle: -125, // Behind square off-side (Third man)
    fieldSectorSweep: 20,
    classicPlayers: ['Mahela Jayawardene', 'Kane Williamson', 'Alastair Cook'],
    animationKey: 'deflection-off'
  },
  pull_shot: {
    name: 'Pull Shot',
    category: 'Back Foot',
    description: 'A cross-batted shot played on the back foot to a short delivery, hitting the ball at waist height through the mid-wicket or square-leg region.',
    execution: 'Pivot on your front foot, transfer weight backwards, fetch the ball from outside off or stumps, and swing the bat horizontally around your chest, bringing wrists over the ball.',
    risk: 'Medium',
    difficulty: 'Medium',
    fieldSectorAngle: 75, // Mid-wicket/Square leg
    fieldSectorSweep: 35,
    classicPlayers: ['Rohit Sharma', 'Ricky Ponting', 'Ben Stokes'],
    animationKey: 'horizontal-leg'
  },
  hook_shot: {
    name: 'Hook Shot',
    category: 'Back Foot',
    description: 'A high-risk, high-reward pull variant played to bouncers reaching chest to head height, hooking the ball over fine leg for six.',
    execution: 'Keep eyes on the ball, rise on toes with back foot, swing high and swing the bat around your head, guiding or powering the ball behind square leg.',
    risk: 'High',
    difficulty: 'Hard',
    fieldSectorAngle: 125, // Fine leg/Square leg deep
    fieldSectorSweep: 40,
    classicPlayers: ['Vivian Richards', 'Rohit Sharma', 'Ricky Ponting'],
    animationKey: 'hook'
  },
  leg_glance: {
    name: 'Leg Glance / Flick',
    category: 'Front Foot',
    description: 'A deflecting shot played using the wrist to glance a ball aiming at your legs, directing it down the leg side towards fine leg or square leg.',
    execution: 'Lean forward slightly, meet the ball on the front foot with a closed bat face and flick the wrists right at the moment of impact to direct it.',
    risk: 'Low',
    difficulty: 'Medium',
    fieldSectorAngle: 105, // Fine leg / Square leg
    fieldSectorSweep: 30,
    classicPlayers: ['Rahul Dravid', 'VVS Laxman', 'Mohammad Azharuddin'],
    animationKey: 'wrist-flick'
  },
  sweep_shot: {
    name: 'Sweep Shot',
    category: 'Unorthodox',
    description: 'A kneeling cross-batted sweep played especially against spinners, sweeping the ball along the ground towards square leg or fine leg.',
    execution: 'Drop on your inside knee (usually front foot forward), extend your arms, swing the bat horizontally close to the ground, brushing the ball.',
    risk: 'High',
    difficulty: 'Medium',
    fieldSectorAngle: 90, // Square leg
    fieldSectorSweep: 40,
    classicPlayers: ['Sachin Tendulkar', 'Joe Root', 'Mushfiqur Rahim'],
    animationKey: 'sweep'
  },
  paddle_sweep: {
    name: 'Paddle Sweep',
    category: 'Unorthodox',
    description: 'A delicate paddle sweep that uses the ball’s pace to tickle/scoop it backwards towards fine leg over the keeper’s reach.',
    execution: 'Kneel down as in a normal sweep, but instead of swinging hard, extend the bat to meet the ball early and simply deflect it fine.',
    risk: 'Medium',
    difficulty: 'Hard',
    fieldSectorAngle: 135, // Deep Fine Leg
    fieldSectorSweep: 20,
    classicPlayers: ['MS Dhoni', 'Sachin Tendulkar', 'AB de Villiers'],
    animationKey: 'sweep'
  },
  reverse_sweep: {
    name: 'Reverse Sweep',
    category: 'Unorthodox',
    description: 'A modern sweep variant where the batsman reverses their stance and hits the ball towards the off-side point/third man region.',
    execution: 'Swap hands or turn the bat face upside down as the bowler releases. Drop on one knee and sweep the ball through the vacant off-side point area.',
    risk: 'High',
    difficulty: 'Hard',
    fieldSectorAngle: -95, // Reverse sweep region (Point/Third-man)
    fieldSectorSweep: 30,
    classicPlayers: ['Glenn Maxwell', 'AB de Villiers', 'Kevin Pietersen'],
    animationKey: 'reverse-sweep'
  },
  helicopter_shot: {
    name: 'Helicopter Shot',
    category: 'Unorthodox',
    description: 'A revolutionary shot designed to hit full yorkers for six. Employs wrist power and a high-speed rotational follow-through resembling helicopter blades.',
    execution: 'Anchor your feet, leverage wrist speed to get underneath a block-hole yorker, and whip the bat upwards, ending in a circular flourish overhead.',
    risk: 'High',
    difficulty: 'Hard',
    fieldSectorAngle: 45, // Cow corner / Mid-wicket
    fieldSectorSweep: 30,
    classicPlayers: ['MS Dhoni', 'Rashid Khan', 'Hardik Pandya'],
    animationKey: 'helicopter'
  },
  upper_cut: {
    name: 'Upper Cut',
    category: 'Unorthodox',
    description: 'A shot played by gliding a chest-high short ball outside off-stump directly over the slip cordon towards the third-man boundary.',
    execution: 'Stand tall on back foot, watch the bouncer lift, place the bat under the ball and loft/slice it upwards into the air over third man.',
    risk: 'Medium',
    difficulty: 'Medium',
    fieldSectorAngle: -120, // Third man air
    fieldSectorSweep: 30,
    classicPlayers: ['Sachin Tendulkar', 'Virender Sehwag', 'Sanath Jayasuriya'],
    animationKey: 'upper-cut'
  },
  scoop_shot: {
    name: 'Scoop / Ramp Shot',
    category: 'Unorthodox',
    description: 'A high-risk shot where the batsman drops low on their knees and scoops a full-pitched or yorker delivery directly over the wicket-keeper’s head.',
    execution: 'Crouch early, get your bat face flat under the ball as it arrives, and flick the ball straight over your own shoulders.',
    risk: 'High',
    difficulty: 'Hard',
    fieldSectorAngle: 180, // Straight behind (Keeper head)
    fieldSectorSweep: 25,
    classicPlayers: ['Tillakaratne Dilshan', 'AB de Villiers', 'Jos Buttler'],
    animationKey: 'scoop'
  },
  defensive_block: {
    name: 'Defensive Block',
    category: 'Front Foot',
    description: 'The cornerstone of batting. A shot played to survive and protect the wicket from good length balls directed at the stumps. Focuses purely on zero-bounce control.',
    execution: 'Stride forward, present a soft hands grip, pitch the bat face pointing downwards adjacent to your front pad, absorbing all force to drop the ball at your feet.',
    risk: 'Low',
    difficulty: 'Easy',
    fieldSectorAngle: -20, // Soft defense, drop near off
    fieldSectorSweep: 40,
    classicPlayers: ['Rahul Dravid', 'Kane Williamson', 'Cheteshwar Pujara'],
    animationKey: 'defense'
  },
  backfoot_block: {
    name: 'Backfoot Defensive',
    category: 'Back Foot',
    description: 'A defensive block played by moving deep into your crease, protecting the wickets of high bouncing balls that are too short to drive.',
    execution: 'Step back and across towards stumps, keep hands loose, meet the ball on its descent, and let it drop soft into the pitch.',
    risk: 'Low',
    difficulty: 'Easy',
    fieldSectorAngle: -10, // Drops in front
    fieldSectorSweep: 50,
    classicPlayers: ['Rahul Dravid', 'Jacques Kallis', 'Steve Smith'],
    animationKey: 'defense-back'
  },
  defensive_leave: {
    name: 'Defensive Leave',
    category: 'Front Foot',
    description: 'The art of playing "no shot". Letting the ball pass harmlessly to the wicket-keeper when it is pitched safely outside off stump.',
    execution: 'Hoist the hands high and pull the bat completely out of the ball’s path, keeping gloves and forearm tucked safe.',
    risk: 'Low',
    difficulty: 'Easy',
    fieldSectorAngle: 0, // No shot / goes to keeper
    fieldSectorSweep: 0,
    classicPlayers: ['Rahul Dravid', 'Steve Smith', 'Kane Williamson'],
    animationKey: 'leave'
  }
};

export const PRESET_SPOTS: PresetSpot[] = [
  {
    id: 'corridor_uncertainty',
    name: 'The Corridor of Uncertainty',
    description: 'Pitched on a Good Length, just outside off-stump. The batsman faces a nerve-wracking choice: play forward to defend/drive (risking an edge) or leave it.',
    x: -0.45,
    y: 5.2,
    bowlerType: BowlingType.FAST,
    spinType: SpinType.STRAIGHT
  },
  {
    id: 'chest_bouncer',
    name: 'The Chin-Music Bouncer',
    description: 'A fierce, short delivery aimed at the torso or head. Forces the batsman back on their heels to defend, pull, hook, or duck out of the way.',
    x: 0.05,
    y: 11.0,
    bowlerType: BowlingType.FAST,
    spinType: SpinType.STRAIGHT
  },
  {
    id: 'toe_crusher_yorker',
    name: 'Searing Yorker on Leg Stump',
    description: 'A fast delivery targeted right at the batting crease at the base of the stumps. Devastatingly difficult to play and is a classic "toe-crusher" or "stump-rattler".',
    x: 0.12,
    y: 0.4,
    bowlerType: BowlingType.FAST,
    spinType: SpinType.STRAIGHT
  },
  {
    id: 'half_volley_off',
    name: 'Juicy Half Volley on Off',
    description: 'A full-pitched delivery in the drive zone. It is a gift for cover driving or straight driving, but a minor mistake can result in a catch.',
    x: -0.55,
    y: 2.8,
    bowlerType: BowlingType.MEDIUM,
    spinType: SpinType.STRAIGHT
  },
  {
    id: 'spin_rough_outside_off',
    name: 'Off-Spin Pitching in the Rough',
    description: 'An off-spinner pitching outside off-stump and spinning sharply back into the stumps. Perfect setup for a sweep or defense.',
    x: -0.6,
    y: 4.8,
    bowlerType: BowlingType.SPIN,
    spinType: SpinType.OFF_BREAK
  },
  {
    id: 'leg_slip_trap',
    name: 'Straying Down Leg Side',
    description: 'A wayward delivery straying onto the pads or down leg. Easy pickings for a leg-glance, flick, or sweep, but dangerous if there is a leg-slip fielder.',
    x: 0.52,
    y: 4.0,
    bowlerType: BowlingType.FAST,
    spinType: SpinType.STRAIGHT
  }
];

export const RETRIEVE_RECOMMENDATIONS = (
  normalizedX: number, // positive always corresponds to Off-Side, negative to Leg-Side (or vice versa? Let's use relative terms)
  lengthCategory: PitchLength,
  lineCategory: PitchLine,
  isSpin: boolean
): { primary: string[]; alternative: string[]; risky: string[]; description: string } => {
  // Return different recommendations based on lines and lengths
  switch (lengthCategory) {
    case PitchLength.YORKER:
      if (lineCategory === PitchLine.STUMPS) {
        return {
          primary: ['defensive_block', 'helicopter_shot'],
          alternative: ['scoop_shot'],
          risky: ['straight_drive'],
          description: 'A deadly accurate yorker onto the stumps. Defending it downward is the safest option. The Helicopter shot is a highly skilled modern alternative to smash it.'
        };
      } else if (lineCategory === PitchLine.OUTSIDE_OFF || lineCategory === PitchLine.WIDE_OFF) {
        return {
          primary: ['late_cut', 'defensive_leave'],
          alternative: ['scoop_shot'],
          risky: ['cover_drive'],
          description: 'An off-side wide yorker (the "squeeze" line). Guiding it late into the slips/gully gap or slicing it is standard, otherwise let it go.'
        };
      } else {
        return {
          primary: ['defensive_block', 'leg_glance'],
          alternative: ['scoop_shot', 'sweep_shot'],
          risky: ['on_drive'],
          description: 'An leg-side yorker. Block your toes, glide it with wrists, or try a scoop if you have pre-meditated.'
        };
      }

    case PitchLength.FULL_TOSS:
      if (lineCategory === PitchLine.STUMPS || lineCategory === PitchLine.DOWN_LEG) {
        return {
          primary: ['pull_shot', 'leg_glance'],
          alternative: ['straight_drive', 'on_drive', 'helicopter_shot'],
          risky: ['sweep_shot'],
          description: 'A full toss straight or down leg. A batsman’s dream! Pull it with power or wrist-flick it, but avoid chipping it straight to fielders.'
        };
      } else {
        return {
          primary: ['cover_drive', 'square_cut'],
          alternative: ['reverse_sweep', 'upper_cut'],
          risky: ['defensive_leave'],
          description: 'An off-side full toss. Excellent opportunity for a Cover Drive or high Square Out swing.'
        };
      }

    case PitchLength.FULL:
      if (lineCategory === PitchLine.WIDE_OFF) {
        return {
          primary: ['defensive_leave', 'cover_drive'],
          alternative: ['square_cut', 'reverse_sweep'],
          risky: ['straight_drive'],
          description: 'Full but highly wide outside off. Leaving is smart, but driving on the front foot with a wide reach is extremely common in limited overs.'
        };
      } else if (lineCategory === PitchLine.OUTSIDE_OFF) {
        return {
          primary: ['cover_drive', 'straight_drive'],
          alternative: ['defensive_block', 'defensive_leave'],
          risky: ['reverse_sweep'],
          description: 'A classic Half-Volley / Full ball outside off. Leaning forward for a textbook Cover Drive is the optimal and safest boundary-scoring shot.'
        };
      } else if (lineCategory === PitchLine.STUMPS) {
        return {
          primary: ['straight_drive', 'on_drive', 'defensive_block'],
          alternative: ['leg_glance', 'helicopter_shot'],
          risky: ['sweep_shot'],
          description: 'Pitched right up to drive straight back. Straight Drive is glorious. On-Drive is elegant. Playing across the line is hazardous.'
        };
      } else if (lineCategory === PitchLine.DOWN_LEG) {
        return {
          primary: ['leg_glance', 'sweep_shot'],
          alternative: ['on_drive', 'paddle_sweep'],
          risky: ['pull_shot'],
          description: 'Full ball on the pads. Glancing with wrists or rolling down into a Sweep/Paddle Sweep (especially if spin) is highly effective.'
        };
      } else {
        return {
          primary: ['leg_glance', 'defensive_leave'],
          alternative: ['sweep_shot', 'paddle_sweep'],
          risky: ['cover_drive'],
          description: 'Wayward full ball down leg. Easily deflected fine, or left alone for a wide.'
        };
      }

    case PitchLength.GOOD:
      if (lineCategory === PitchLine.WIDE_OFF) {
        return {
          primary: ['defensive_leave'],
          alternative: ['square_cut', 'reverse_sweep'],
          risky: ['cover_drive'],
          description: 'Good length but wide. Easy decision to let it go. Slashing at this length can lead to an edge to the slip cordon.'
        };
      } else if (lineCategory === PitchLine.OUTSIDE_OFF) {
        return {
          primary: ['defensive_leave', 'defensive_block'],
          alternative: ['cover_drive', 'late_cut'],
          risky: ['square_cut'],
          description: 'The Corridor of Uncertainty. Solid forward defensive or a smart defensive leave is highly recommended. Drives are risky due to potential seam movement.'
        };
      } else if (lineCategory === PitchLine.STUMPS) {
        return {
          primary: ['defensive_block'],
          alternative: ['straight_drive', 'on_drive'],
          risky: ['sweep_shot', 'pull_shot'],
          description: 'Good length on the stumps. Respect the bowler! Play a sturdy forward defensive block. Attacking this ball carries a very high risk of bowled or LBW.'
        };
      } else if (lineCategory === PitchLine.DOWN_LEG) {
        if (isSpin) {
          return {
            primary: ['sweep_shot', 'defensive_block'],
            alternative: ['leg_glance', 'paddle_sweep'],
            risky: ['pull_shot'],
            description: 'Spin pitched on good length down leg. Excellent for sweeping along the ground or playing a pad defense.'
          };
        } else {
          return {
            primary: ['leg_glance', 'defensive_block'],
            alternative: ['backfoot_block'],
            risky: ['pull_shot'],
            description: 'Pace good length on leg stump. Safely nudge it down leg or block it on the front foot.'
          };
        }
      } else {
        return {
          primary: ['defensive_leave'],
          alternative: ['leg_glance', 'sweep_shot'],
          risky: ['pull_shot'],
          description: 'Wayward good length down leg. Usually left alone or deflected fine if spinning.'
        };
      }

    case PitchLength.SHORT:
      if (lineCategory === PitchLine.WIDE_OFF || lineCategory === PitchLine.OUTSIDE_OFF) {
        return {
          primary: ['square_cut', 'defensive_leave'],
          alternative: ['backfoot_block', 'late_cut'],
          risky: ['pull_shot'],
          description: 'Short ball outside off. Shift weight to back foot and cut it square! Safe to leave if too wide.'
        };
      } else if (lineCategory === PitchLine.STUMPS) {
        return {
          primary: ['backfoot_block', 'pull_shot'],
          alternative: ['defensive_block'],
          risky: ['straight_drive'],
          description: 'Back of a length on the stumps. Best to stand high and block on the back foot. If you are comfortable with pace, pull it over mid-wicket.'
        };
      } else {
        return {
          primary: ['pull_shot', 'leg_glance'],
          alternative: ['backfoot_block'],
          risky: ['sweep_shot'],
          description: 'Back of a length down leg. Classic pull-shot delivery. Keep the transfer of weight back, roll wrists to keep it grounded.'
        };
      }

    case PitchLength.BOUNCER:
      if (lineCategory === PitchLine.WIDE_OFF || lineCategory === PitchLine.OUTSIDE_OFF) {
        return {
          primary: ['defensive_leave', 'upper_cut'],
          alternative: ['square_cut'],
          risky: ['hook_shot'],
          description: 'A high bouncer outside off stump. Ducking/Leaving is the safest option. If you are aggressive, play the Upper Cut to soar it over the slip cordon.'
        };
      } else if (lineCategory === PitchLine.STUMPS) {
        return {
          primary: ['defensive_leave', 'hook_shot'],
          alternative: ['pull_shot', 'backfoot_block'],
          risky: ['defensive_block'],
          description: 'Torso or head-high bouncer aimed at the stumps! Sway out of the way or duck (which is an elegant defensive leave). Under pressure, play the Hook Shot.'
        };
      } else {
        return {
          primary: ['hook_shot', 'defensive_leave'],
          alternative: ['pull_shot'],
          risky: ['leg_glance'],
          description: 'Bouncer slipping down the leg side. Great opportunity for a Hook Shot fine, or simply duck underneath.'
        };
      }

    default:
      return {
        primary: ['defensive_block'],
        alternative: ['defensive_leave'],
        risky: [],
        description: 'Unorthodox location. Use standard defensive procedures.'
      };
  }
};

export const MATCH_CHALLENGES: Challenge[] = [
  {
    id: 'corridor_test',
    scenario: 'You are playing a Test Match in swing-friendly English conditions. The bowler is searching for an edge. Can you pitch a delivery in the "Corridor of Uncertainty" to test the batter?',
    targetLine: PitchLine.OUTSIDE_OFF,
    targetLength: PitchLength.GOOD,
    taskType: 'Bowl',
    hints: 'A good length is between 4 and 7 meters, and the corridor is just on the off-side from the stumps (between 0.15m and 0.9m lateral away from middle stump).'
  },
  {
    id: 'bouncer_strike',
    scenario: 'The tail-end batsman is struggling against short, rapid deliveries. Pitch a chest-high Bouncer right on the batsman’s body line to rattle their concentration!',
    targetLine: PitchLine.STUMPS,
    targetLength: PitchLength.BOUNCER,
    taskType: 'Bowl',
    hints: 'Pitches between 9.5 and 14 meters from stumps, directly aligned in the center channel (stumps line < 0.15m lateral deviation).'
  },
  {
    id: 'yorker_death_overs',
    scenario: 'It’s the final over of a T20 block. Opponent needs 4 off the last ball. Can you execute a perfect "toe-crushing Yorker" on the middle stump line?',
    targetLine: PitchLine.STUMPS,
    targetLength: PitchLength.YORKER,
    taskType: 'Bowl',
    hints: 'Aim very full, within 1.5 meters from the batsman’s stump and straight down the middle of the stumps channel.'
  },
  {
    id: 'half_volley_punish',
    scenario: 'The batsman is set on 99. The bowler gives them a juicy, over-pitched Half Volley outside their Off Stump. What is the textbook boundary-scoring shot?',
    targetLine: PitchLine.OUTSIDE_OFF,
    targetLength: PitchLength.FULL,
    taskType: 'Bat',
    correctShot: 'cover_drive',
    hints: 'The front foot classic through the off-side. Pitch is full, and off-side represents the extra cover space.'
  },
  {
    id: 'bouncer_high_hook',
    scenario: 'A furious 150 km/h bouncer on stump line flies towards your eyes! Your captain has requested a boundary off this ball. What shot should you play?',
    targetLine: PitchLine.STUMPS,
    targetLength: PitchLength.BOUNCER,
    taskType: 'Bat',
    correctShot: 'hook_shot',
    hints: 'Rise on your toes, swing horizontal across the shoulder line to hit it high over fine-leg.'
  }
];
