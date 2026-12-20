import { exercises } from './pose.ts'
import type { Assessment } from './programme.ts'
// Group, movement family, assisting muscles, coaching cue, common mistake, graded variants.
// The variant suffix identifies required equipment. Numbers set the minimum skill level.
const groups = [
  'Chest|Press|Triceps, shoulders|Bend elbows then press the support away|Dropping hips|Wall push-up:1,Incline push-up:1,Knee push-up:1,Push-up:2,Wide push-up:2,Diamond push-up:3,Decline push-up:3,Archer push-up:3,Pseudo-planche push-up:3',
  'Chest|Floor press|Triceps, shoulders|Lie down and raise weights over chest|Flaring elbows|Dumbbell chest press:2D,Dumbbell chest fly:2D',
  'Shoulders|Inverted press|Triceps, core|Keep hands planted and move under control|Loading the neck|Pike push-up:2,Elevated pike push-up:3,Wall handstand hold:3,Wall walk:3',
  'Shoulders|Brace|Core, triceps|From high plank lift one hand to the opposite shoulder and alternate|Twisting hips|Shoulder taps:2',
  'Shoulders|Raise|Upper back|Use light weights and lower slowly|Shrugging|Lateral raise:1D,Front raise:1D,Rear delt fly:2D,Dumbbell shoulder press:2D',
  'Back|Prone|Glutes, rear deltoids|Lie face down and gently lift the arms, eyes down|Arching the neck|Prone T raise:1,Prone Y raise:1,Reverse snow angel:2,Superman hold:2',
  'Back|Pull|Biceps, forearms|Draw elbows toward ribs and return slowly|Jerking the load|Resistance band row:1B,Dumbbell row:2D,Inverted row:2G,Chin-up:3P,Pull-up:3P',
  'Arms|Press|Chest, core|Keep elbows close as you lower and extend|Bending wrists sharply|Supported triceps press:1,Bodyweight triceps extension:2,Close-grip push-up:2',
  'Arms|Curl|Forearms|Bend the elbows and return slowly|Swinging torso|Resistance band curl:1B,Dumbbell curl:1D,Hammer curl:1D,Overhead triceps extension:2D',
  'Legs|Squat|Glutes, core|Sit hips back, knees tracking toes, then stand|Heels lifting|Assisted squat:1,Chair stand:1,Squat:1,Sumo squat:2,Wall sit:2,Assisted pistol squat:3',
  'Legs|Lunge|Glutes, calves|Bend the working leg, push through the whole foot and switch sides|Knee collapsing inward|Step-up:1,Reverse lunge:2,Forward lunge:2,Lateral lunge:2,Bulgarian split squat:3',
  'Legs|Hinge|Glutes, hamstrings|Extend hips without arching lower back|Rounding spine|Glute bridge:1,Single-leg glute bridge:2,Dumbbell Romanian deadlift:2D',
  'Legs|Rise|Ankles|Hold a stable support and rise onto toes slowly|Bouncing|Calf raise:1',
  'Core|Brace|Shoulders, glutes|Breathe and maintain a stable pelvis|Hips sagging|Bird dog:1,Plank:1,Side plank:2,Hollow body hold:3,Mountain climbers:2',
  'Core|Flexion|Hip flexors|Lie down and control each return with a gentle abdominal brace|Pulling on the neck|Dead bug:1,Crunch:1,Reverse crunch:2,Bicycle crunch:2,Leg raise:2,Russian twist:2,Hanging knee raise:3P',
  'Cardio|Stride|Calves, glutes|Alternate steps with soft landings|Overstriding|Walking:1,Marching in place:1,Low-impact jumping jack:1,Shadow boxing:1,Skater steps:2,Jogging:2,Jumping jack:2,High knees:2',
  'Cardio|Transition|Core, shoulders|Plant hands, move feet to plank and return|Landing stiffly|Modified burpee:2,Squat thrust:2,Bear crawl:2,Burpee:3',
  'Mobility|Reach|Core|Move slowly through a comfortable range|Forcing end range|Shoulder mobility:1,Wall slide:1,Hip mobility:1,Thoracic rotation:1,Ankle mobility:1,Cat-cow:1,Gentle hamstring stretch:1,Hip flexor stretch:1,Dynamic warm-up:1',
]
const cues: Record<string, string> = {
  'Wall push-up': 'Hands on wall at chest level',
  'Incline push-up': 'Use a stable raised surface',
  'Knee push-up': 'Rest knees on padding',
  'Wide push-up': 'Set hands slightly wider than shoulders',
  'Diamond push-up': 'Bring hands close under chest',
  'Decline push-up': 'Rest feet on a low stable step',
  'Archer push-up': 'Shift toward one arm while the other lengthens',
  'Pseudo-planche push-up': 'Lean slightly past wrists only if comfortable',
  'Dumbbell chest fly': 'Open softly bent arms to the sides then sweep inward',
  'Pike push-up': 'Raise hips into a V and bend elbows',
  'Elevated pike push-up': 'Use a stable low step under feet',
  'Wall handstand hold': 'Use a spotter and wall support, arms straight',
  'Wall walk': 'Walk feet up the wall, hands toward it, then reverse',
  'Lateral raise': 'Lift out to sides to shoulder height',
  'Front raise': 'Lift forward to shoulder height',
  'Rear delt fly': 'Hinge and lift arms out to sides',
  'Dumbbell shoulder press': 'Start at shoulder level and press overhead',
  'Reverse snow angel': 'Sweep arms from hips to overhead',
  'Superman hold': 'Lift legs slightly too, hold gently',
  'Prone Y raise': 'Reach diagonally overhead',
  'Prone T raise': 'Reach out sideways',
  'Inverted row': 'Pull chest to a secured low bar',
  'Chin-up': 'Hang palms toward you and pull up',
  'Pull-up': 'Use an overhand grip and lift chest to bar',
  'Dumbbell row': 'Hinge and brace on a bench',
  'Resistance band row': 'Secure band at chest height',
  'Supported triceps press': 'Press off a wall with narrow hands',
  'Bodyweight triceps extension': 'From inclined support lower forearms and press back',
  'Overhead triceps extension': 'Hold one weight overhead, lower behind head then extend',
  'Hammer curl': 'Keep palms facing inward',
  'Assisted squat': 'Hold a rail',
  'Chair stand': 'Use a stable chair against a wall',
  'Sumo squat': 'Widen stance slightly',
  'Wall sit': 'Slide down a wall and hold a shallow seated position',
  'Assisted pistol squat': 'Hold a rail with one leg extended forward',
  'Step-up': 'Step onto a low stable platform',
  'Reverse lunge': 'Step back',
  'Forward lunge': 'Step forward',
  'Lateral lunge': 'Step out to the side',
  'Bulgarian split squat': 'Rest back foot on a low bench',
  'Glute bridge': 'Lie on back with knees bent and lift pelvis',
  'Single-leg glute bridge': 'Bridge from one foot while lying down',
  'Dumbbell Romanian deadlift': 'Push hips back with weights close to legs',
  'Bird dog': 'From hands and knees extend opposite arm and leg',
  Plank: 'Support on forearms and toes in a straight line',
  'Side plank': 'Stack hips above one elbow and outer foot',
  'Hollow body hold': 'Lie face up, lower back down, shoulders and legs raised',
  'Mountain climbers': 'From high plank alternate knees toward chest',
  'Dead bug': 'Lower opposite arm and leg while lying on back',
  Crunch: 'Lift shoulder blades slightly',
  'Reverse crunch': 'Roll knees toward chest lifting hips',
  'Bicycle crunch': 'Rotate shoulder to opposite knee',
  'Leg raise': 'Raise both legs while keeping back supported',
  'Russian twist': 'Sit tall, feet down, rotate ribs gently side to side',
  'Hanging knee raise': 'Hang from a fixed bar and bring knees toward chest',
  'Jumping jack': 'Jump feet apart as arms rise overhead',
  'Low-impact jumping jack': 'Step sideways while lifting arms',
  'Shadow boxing': 'Punch forward alternately with relaxed fists',
  'Skater steps': 'Step diagonally side to side',
  'High knees': 'Lift knees alternately to hip level',
  'Modified burpee': 'Step feet back one at a time and stand',
  Burpee: 'Finish with a soft hop',
  'Bear crawl': 'Travel on hands and toes moving opposite limbs',
  'Shoulder mobility': 'Trace small shoulder circles',
  'Wall slide': 'Slide forearms up the wall',
  'Hip mobility': 'Hold support and circle one knee at a time',
  'Thoracic rotation': 'Rotate upper back on hands and knees',
  'Ankle mobility': 'Rock knee forward over toes with heel down',
  'Cat-cow': 'On all fours round and extend the spine gently',
  'Gentle hamstring stretch': 'Hinge with one heel forward',
  'Hip flexor stretch': 'Half kneel and gently tuck pelvis',
  'Dynamic warm-up': 'March with relaxed arm swings',
}
export const library = groups.flatMap((line) => {
  const [group, pattern, secondary, base, mistake, variants] = line.split('|')
  const names = variants.split(',').map((x) => x.split(':')[0])
  return variants.split(',').map((v, i) => {
    const [name, tag] = v.split(':')
    const level = +tag[0],
      gear =
        (
          { D: 'Dumbbells', B: 'Resistance bands', P: 'Pull-up bar', G: 'Home gym' } as Record<
            string,
            string
          >
        )[tag[1]] ?? 'None'
    const hold = /hold|plank|sit|stretch/i.test(name)
    const instructions =
      (cues[name] ? cues[name] + '. ' : '') +
      (/Russian|Hanging|Bear crawl|Wall sit|Overhead triceps/.test(name)
        ? 'Return slowly with control'
        : base) +
      '.'
    return {
      name,
      group,
      pattern,
      secondary,
      level,
      gear,
      hold,
      instructions,
      mistake,
      sets: level === 1 ? 1 : 2,
      rest: level * 30 + 30,
      primary:
        group === 'Cardio'
          ? 'Legs and heart'
          : group === 'Mobility'
            ? name
            : group === 'Legs'
              ? pattern === 'Rise'
                ? 'Calves'
                : pattern === 'Hinge'
                  ? 'Glutes and hamstrings'
                  : 'Quadriceps'
              : group === 'Arms'
                ? /curl/.test(name)
                  ? 'Biceps'
                  : 'Triceps'
                : group,
      method:
        gear === 'Dumbbells'
          ? 'Weight training'
          : gear === 'Resistance bands'
            ? 'Resistance training'
            : group === 'Cardio'
              ? 'Endurance'
              : group === 'Mobility'
                ? 'Mobility'
                : 'Calisthenics',
      amount: hold ? '10–15 s' : group === 'Cardio' ? '20–30 s' : level === 3 ? '2–4 reps' : '4–8 reps',
      easier: names[i - 1] ?? 'Reduce range or use support',
      harder: names[i + 1] ?? 'Slower controlled return',
      safety:
        level === 3
          ? 'Advanced only. Use qualified supervision and stable equipment.'
          : 'Use stable equipment and stop for pain or dizziness.',
      verification: exercises.some((e) => e === name)
        ? 'Camera'
        : name === 'Walking'
          ? 'GPS + steps'
          : 'Guide only',
    }
  })
})
export function eligible(x: (typeof library)[number], a?: Assessment) {
  const level = a?.experience === 'Advanced' ? 3 : a?.experience === 'Intermediate' ? 2 : 1
  return (
    x.level <= level &&
    (x.gear === 'None' || a?.gear.includes(x.gear) || a?.gear.includes('Commercial gym'))
  )
}
