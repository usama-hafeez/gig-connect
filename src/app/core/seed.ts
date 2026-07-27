import { Professional } from './models';

// Obviously fake seed data. Names are placeholder-style on purpose; the
// coordinates are spread around central London purely so the OpenStreetMap
// tiles have something real to show under the fake markers.
export const CATEGORIES = [
  'Cleaning',
  'Tutoring',
  'Photography',
  'Personal training',
  'Plumbing',
  'Dog walking',
] as const;

export const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

const FIRST = [
  'Alex',
  'Sam',
  'Priya',
  'Jordan',
  'Casey',
  'Riley',
  'Morgan',
  'Taylor',
  'Jamie',
  'Quinn',
];
const LAST = [
  'Example',
  'Sample',
  'Placeholder',
  'Demoson',
  'Testwell',
  'Mockford',
  'Fakely',
  'Specimen',
];
const AREAS = ['Northbank', 'Old Quarter', 'Riverside', 'Millfields', 'Westgate', 'Southcross'];

const SKILLS: Record<string, string[]> = {
  Cleaning: ['deep clean', 'end of tenancy', 'eco products', 'ironing'],
  Tutoring: ['maths', 'physics', 'GCSE prep', 'exam technique'],
  Photography: ['portraits', 'events', 'product shots', 'editing'],
  'Personal training': ['strength', 'mobility', 'nutrition plans', 'HIIT'],
  Plumbing: ['leak repair', 'bathroom fitting', 'boiler checks', 'emergency callout'],
  'Dog walking': ['group walks', 'solo walks', 'puppy visits', 'pet sitting'],
};

// Deterministic pseudo-random so every clone seeds identical data.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildSeedProfessionals(): Professional[] {
  const rand = mulberry32(42);
  const pick = <T>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)];
  const professionals: Professional[] = [];
  for (let i = 0; i < 42; i++) {
    const category = CATEGORIES[i % CATEGORIES.length];
    const name = `${pick(FIRST)} ${pick(LAST)}`;
    const skills = [...SKILLS[category]].filter(() => rand() > 0.4).slice(0, 3);
    const days = WEEKDAYS.filter(() => rand() > 0.35);
    professionals.push({
      id: `pro-${String(i + 1).padStart(3, '0')}`,
      name,
      category,
      skills: skills.length ? skills : [SKILLS[category][0]],
      bio: `Demo profile for ${name}. All details on this platform are fabricated for a portfolio project.`,
      hourlyRate: 15 + Math.floor(rand() * 17) * 5,
      rating: Math.round((3.2 + rand() * 1.8) * 10) / 10,
      reviewsCount: Math.floor(rand() * 240),
      lat: 51.49 + rand() * 0.045,
      lng: -0.135 + rand() * 0.09,
      area: pick(AREAS),
      availability: days.length ? days : ['sat', 'sun'],
    });
  }
  return professionals;
}
