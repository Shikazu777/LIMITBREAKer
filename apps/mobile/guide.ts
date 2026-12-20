import type { Focus } from '../../packages/characters'
import type { Slug } from 'react-native-body-highlighter'

export const regions = {
  chest: ['Chest', 'Push-up', 'Lower to a comfortable depth. Keep both hands evenly loaded.'],
  triceps: ['Triceps', 'Push-up', 'Extend your elbows smoothly without snapping them straight.'],
  deltoids: [
    'Shoulders',
    'Plank',
    'Stack your shoulders over your support and gently press the floor away.',
  ],
  abs: ['Abdominals', 'Plank', 'Breathe steadily while keeping your ribs and pelvis aligned.'],
  obliques: ['Obliques', 'Plank', 'Keep your hips level. End the hold if you start to twist.'],
  'upper-back': [
    'Upper back',
    'Plank',
    'Keep a broad upper back. This trains support. Pulling work is outside the current tracker.',
  ],
  quadriceps: ['Quads', 'Squat', 'Keep your knees tracking in the same direction as your toes.'],
  gluteal: ['Glutes', 'Squat', 'Drive through both feet and finish standing tall without leaning back.'],
  hamstring: ['Hamstrings', 'Squat', 'Sit your hips back slightly and keep your feet planted.'],
  calves: ['Calves', 'Squat', 'Keep both heels supported and reduce the depth if they lift.'],
} as const satisfies Partial<Record<Slug, readonly [string, string, string]>>
export type Region = keyof typeof regions
type Reference = {
  name: string
  series: string
  philosophy: string
  bio: string
  source: string
  height?: string
  weight?: string
  edition?: string
  areas: Region[]
}
const jjk = 'https://jujutsukaisen.jp/character/category6.php'
const jp = (topic: string) => 'https://ja.wikipedia.org/wiki/' + encodeURIComponent(topic)
export const guide: Record<Focus['id'], Reference> = {
  drive: {
    philosophy: 'Let preparation and precision speak for themselves.',
    name: 'Toji Fushiguro',
    series: 'Jujutsu Kaisen',
    source: jjk,
    bio: 'Born into the Zenin family without cursed energy, Toji relies on extraordinary physical ability. A contract involving Riko Amanai brings him into conflict with Gojo and Geto.',
    areas: ['upper-back', 'deltoids', 'chest', 'triceps', 'abs'],
  },
  brace: {
    philosophy: 'Build capability through small, repeatable steps.',
    name: 'Sung Jinwoo',
    series: 'Solo Leveling',
    source: 'https://sololeveling-anime.net/character/',
    bio: 'An E-rank hunter takes dangerous jobs to support his family. Surviving a double dungeon gives him a private way to track his growth.',
    areas: ['abs', 'obliques', 'gluteal'],
  },
  balance: {
    philosophy: 'Treat practice as a promise to yourself.',
    name: 'Roronoa Zoro',
    series: 'One Piece',
    source: jp('ロロノア・ゾロ'),
    height: '181 cm',
    edition: 'New World',
    bio: 'A childhood promise to Kuina shapes Zoro’s pursuit of mastery. He joins the Straw Hat crew and carries that promise into every challenge.',
    areas: ['obliques', 'abs', 'upper-back'],
  },
  stride: {
    philosophy: 'Choose deliberate movement under pressure.',
    name: 'Levi Ackerman',
    series: 'Attack on Titan',
    source: jp('進撃の巨人の登場人物'),
    height: '160 cm',
    weight: '65 kg',
    bio: 'Raised in the Underground, Levi eventually joins the Scouts. He becomes a captain known for precise movement and composure under pressure.',
    areas: ['quadriceps', 'hamstring', 'calves'],
  },
  press: {
    philosophy: 'Learn from different methods and keep what works.',
    name: 'Baki Hanma',
    series: 'Baki',
    source: jp('範馬刃牙'),
    height: '168 cm',
    weight: '76 kg',
    edition: 'Age 18',
    bio: 'Growing up in the shadow of his father Yujiro, Baki studies different approaches to martial arts. His story explores what strength means to him.',
    areas: ['triceps', 'chest', 'abs'],
  },
  posture: {
    philosophy: 'Use your confidence to help others grow.',
    name: 'Satoru Gojo',
    series: 'Jujutsu Kaisen',
    source: jjk,
    bio: 'A gifted student at Tokyo Jujutsu High, Gojo later becomes a teacher. He puts his hopes for change in the next generation of students.',
    areas: ['deltoids', 'upper-back', 'abs'],
  },
  base: {
    philosophy: 'Patience makes room for progress.',
    name: 'Rock Lee',
    series: 'Naruto',
    source: jp('NARUTO_-ナルト-の登場人物'),
    height: '172 cm',
    edition: 'Part II · rounded',
    bio: 'Under Might Guy’s guidance, Lee makes physical technique his specialty. His persistence earns the respect of his teammates.',
    areas: ['gluteal', 'quadriceps', 'calves'],
  },
}
