// Deterministic per-professional reviews, derived from the professional id so
// every clone shows identical (obviously fake) review content.

export interface SeededReview {
  id: string;
  author: string;
  stars: number;
  text: string;
  monthsAgo: number;
}

const AUTHORS = ['Client A.', 'Client B.', 'Client C.', 'Client D.', 'Client E.', 'Client F.'];
const TEXTS = [
  'Turned up on time and did exactly what was agreed. Would book again.',
  'Clear communication from start to finish. The result was great.',
  'Friendly and professional. Booking through the app was painless.',
  'Good value for the price. A couple of small delays but kept me informed.',
  'Really pleased with the outcome. Left everything tidy.',
  'Exactly as described on the profile. Five stars from me.',
  'Solid work overall. Slightly late but made up for it.',
];

function hash(text: string): number {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return Math.abs(h);
}

export function reviewsFor(professionalId: string, count: number): SeededReview[] {
  const base = hash(professionalId);
  const total = Math.min(Math.max(count, 0), 24);
  return Array.from({ length: total }, (_, i) => {
    const n = base + i * 17;
    return {
      id: `${professionalId}-rev-${i}`,
      author: AUTHORS[n % AUTHORS.length],
      stars: 3 + (n % 3),
      text: TEXTS[n % TEXTS.length],
      monthsAgo: 1 + (n % 11),
    };
  });
}
