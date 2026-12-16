'use client';

import StatsCard, { pixelSprite, useStats } from './StatsCard';

// 8-bit Duo, one character per pixel (colors in OWL_COLORS, '.' is transparent).
const OWL = [
  '...k............k...',
  '..kgk..........kgk..',
  '..kggkkkkkkkkkkggk..',
  '.kggggggggggggggggk.',
  'kggggggggggggggggggk',
  'kggggwwwggggwwwggggk',
  'kgggwwwwwggwwwwwgggk',
  'kggwwwppwwwwppwwwggk',
  'kggwwpwppwwpwppwwggk',
  'kggwwppppwwppppwwggk',
  'kdggwwppwyywppwwggdk',
  'kddggwwwoooowwwggddk',
  'kddgggglloollggggddk',
  'kddgggllllllllgggddk',
  'kddgggllllllllgggddk',
  'kdggggllllllllggggdk',
  '.kdggggllllllggggdk.',
  '..kggggggggggggggk..',
  '...kkooookkooookk...',
  '....kooookkooook....',
  '.....kkkk..kkkk.....',
];

const OWL_COLORS = {
  k: '#1F3A06',
  g: '#58CC02',
  d: '#43A300',
  l: '#89E219',
  w: '#FFFFFF',
  p: '#2B2B2B',
  y: '#FFC800',
  o: '#FF9600',
};

// Stat icons, 12 pixels tall like the flag: Duolingo's streak flame and XP bolt in its own orange
// and gold, and a speech bubble for a course that has no flag here.
const FLAME = [
  '.....o.....',
  '.....oo....',
  '....ooo....',
  '.o..oooo...',
  '.oo.ooooo..',
  '.ooooooooo.',
  'oooooyooooo',
  'ooooyyyoooo',
  'oooyyyyyooo',
  'oooyyyyyooo',
  '.oooyyyooo.',
  '..ooooooo..',
];

const BOLT = [
  '....yyyyy',
  '...yyyyy.',
  '...yyyy..',
  '..yyyy...',
  '..yyyyyyy',
  '.yyyyyyy.',
  'yyyyyyy..',
  '....yyy..',
  '...yyy...',
  '...yy....',
  '..yy.....',
  '..y......',
];

const BUBBLE = [
  '.gggggggggggg.',
  'gggggggggggggg',
  'gggggggggggggg',
  'ggwwggwwggwwgg',
  'ggwwggwwggwwgg',
  'gggggggggggggg',
  'gggggggggggggg',
  '.gggggggggggg.',
  '..gggg........',
  '..ggg.........',
  '..gg..........',
  '..g...........',
];

const ICON_COLORS = { o: '#FF9600', y: '#FFC800', g: '#58CC02', w: '#FFFFFF' };

const NORWAY_FLAG = [
  'rrrrwbbwrrrrrrrr',
  'rrrrwbbwrrrrrrrr',
  'rrrrwbbwrrrrrrrr',
  'rrrrwbbwrrrrrrrr',
  'wwwwwbbwwwwwwwww',
  'bbbbbbbbbbbbbbbb',
  'bbbbbbbbbbbbbbbb',
  'wwwwwbbwwwwwwwww',
  'rrrrwbbwrrrrrrrr',
  'rrrrwbbwrrrrrrrr',
  'rrrrwbbwrrrrrrrr',
  'rrrrwbbwrrrrrrrr',
];

const FLAG_COLORS = { r: '#BA0C2F', w: '#FFFFFF', b: '#00205B' };

const OWL_SPRITE = pixelSprite(OWL, OWL_COLORS);
const FLAME_ICON = pixelSprite(FLAME, ICON_COLORS);
const BOLT_ICON = pixelSprite(BOLT, ICON_COLORS);
const BUBBLE_ICON = pixelSprite(BUBBLE, ICON_COLORS);
const FLAG_ICON = pixelSprite(NORWAY_FLAG, FLAG_COLORS);

export default function DuolingoStats({ windowWidth = 1200 }) {
  const data = useStats('/api/duolingo');

  if (!data) {
    return null;
  }

  const { course } = data;
  const stats = [
    { icon: FLAME_ICON, value: data.streak.toLocaleString(), label: 'day streak' },
    { icon: BOLT_ICON, value: data.totalXp.toLocaleString(), label: 'total XP' },
  ];
  if (course) {
    stats.push({
      icon: course.language === 'no-BO' ? FLAG_ICON : BUBBLE_ICON,
      value: course.xp.toLocaleString(),
      label: `${course.name} XP`
    });
  }

  return (
    <StatsCard
      windowWidth={windowWidth}
      heroColor="#FFC800"
      sprite={{ ...OWL_SPRITE, label: '8-bit Duolingo owl' }}
      title="Duolingo"
      stats={stats}
    />
  );
}
