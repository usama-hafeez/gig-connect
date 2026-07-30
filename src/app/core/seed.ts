import {
  AppNotification,
  ChatMessage,
  Conversation,
  DemoEvent,
  Professional,
  SavedAddress,
  SavedCard,
  TransactionRecord,
} from './models';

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

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();
const daysAhead = (d: number) => new Date(Date.now() + d * 86_400_000).toISOString().slice(0, 10);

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

// ---------------------------------------------------------------------------
// Extra module seeds (v2). Same rules: deterministic content, placeholder
// names only. Timestamps are relative to first launch so feeds look alive.
// ---------------------------------------------------------------------------

const CHAT_OPENERS = [
  'Hi! Thanks for getting in touch about a booking.',
  'Hello — happy to help. What date did you have in mind?',
  'Hi there, I have availability this week.',
];
const CHAT_FOLLOWUPS = [
  'That works for me. Shall I pencil it in?',
  'Could you share the address when you get a moment?',
  'Great — see you then. Any access notes I should know?',
  'No problem at all, just let me know.',
];

export function buildSeedConversations(professionals: Professional[]): {
  conversations: Conversation[];
  messages: ChatMessage[];
} {
  const rand = mulberry32(7);
  const conversations: Conversation[] = [];
  const messages: ChatMessage[] = [];
  professionals.slice(0, 6).forEach((pro, i) => {
    const convId = `conv-${String(i + 1).padStart(2, '0')}`;
    const count = 2 + Math.floor(rand() * 4);
    let last = '';
    let lastAt = '';
    for (let m = 0; m < count; m++) {
      const fromMe = m % 2 === 1;
      const text = fromMe
        ? CHAT_FOLLOWUPS[Math.floor(rand() * CHAT_FOLLOWUPS.length)]
        : m === 0
          ? CHAT_OPENERS[Math.floor(rand() * CHAT_OPENERS.length)]
          : CHAT_FOLLOWUPS[Math.floor(rand() * CHAT_FOLLOWUPS.length)];
      last = text;
      lastAt = hoursAgo((6 - i) * 9 + (count - m) * 2);
      messages.push({
        id: `${convId}-m${m}`,
        conversationId: convId,
        from: fromMe ? 'me' : 'them',
        text,
        sentAt: lastAt,
        state: fromMe ? 'read' : 'delivered',
      });
    }
    conversations.push({
      id: convId,
      professionalId: pro.id,
      professionalName: pro.name,
      category: pro.category,
      lastMessage: last,
      lastAt,
      unread: i < 2 ? 1 : 0,
    });
  });
  return { conversations, messages };
}

export function buildSeedNotifications(): AppNotification[] {
  const items: [number, AppNotification['kind'], string, string][] = [
    [2, 'booking', 'Booking confirmed', 'Your requested slot was accepted.'],
    [5, 'message', 'New message', 'You have an unread reply in your inbox.'],
    [9, 'payment', 'Payment receipt', 'A demo payment was recorded to your history.'],
    [16, 'promo', 'Offer for you', 'Code DEMO10 gives 10% off a first booking.'],
    [24, 'booking', 'Reminder', 'You have a booking coming up tomorrow.'],
    [30, 'system', 'Works offline', 'This app keeps working without a connection.'],
    [40, 'message', 'New message', 'A professional replied to your enquiry.'],
    [52, 'system', 'Welcome', 'Thanks for trying the demo. All data here is fake.'],
  ];
  return items.map(([h, kind, title, body], i) => ({
    id: `ntf-${String(i + 1).padStart(2, '0')}`,
    kind,
    title,
    body,
    at: hoursAgo(h),
    read: h > 12,
  }));
}

export function buildSeedTransactions(): TransactionRecord[] {
  const rand = mulberry32(11);
  const rows: TransactionRecord[] = [];
  for (let i = 0; i < 9; i++) {
    const amount = (4 + Math.floor(rand() * 20)) * 500; // pence
    rows.push({
      id: `txn-${String(i + 1).padStart(3, '0')}`,
      description: `Demo booking payment ${i + 1}`,
      amount,
      last4: i % 3 === 0 ? '4444' : '4242',
      at: hoursAgo(30 + i * 26),
      status: i === 4 ? 'refunded' : 'paid',
    });
  }
  return rows;
}

export function buildSeedCards(): SavedCard[] {
  return [
    { id: 'card-01', brand: 'Visa', last4: '4242', expMonth: 4, expYear: 2030, isDefault: true },
    { id: 'card-02', brand: 'Mastercard', last4: '4444', expMonth: 9, expYear: 2029, isDefault: false },
  ];
}

export function buildSeedAddresses(): SavedAddress[] {
  return [
    {
      id: 'addr-01',
      label: 'Home',
      line1: '12 Sample Street',
      area: 'Riverside',
      postcode: 'DE1 1AA',
      isDefault: true,
    },
    {
      id: 'addr-02',
      label: 'Work',
      line1: '4 Placeholder Row',
      area: 'Northbank',
      postcode: 'DE2 2BB',
      isDefault: false,
    },
  ];
}

export function buildSeedEvents(): DemoEvent[] {
  const rand = mulberry32(23);
  const events: DemoEvent[] = [];
  for (let i = 0; i < 4; i++) {
    const tiers = [
      { name: 'Standard', price: 1500 + i * 500, capacity: 60, sold: Math.floor(rand() * 60) },
      { name: 'Plus', price: 3000 + i * 500, capacity: 25, sold: Math.floor(rand() * 25) },
    ];
    if (i % 2 === 0) {
      tiers.push({ name: 'VIP', price: 6000, capacity: 8, sold: Math.floor(rand() * 8) });
    }
    const attendeeCount = tiers.reduce((sum, t) => sum + t.sold, 0);
    events.push({
      id: `evt-${String(i + 1).padStart(2, '0')}`,
      name: `Demo Event ${i + 1}`,
      date: daysAhead(6 + i * 9),
      venue: `Venue ${(i % 3) + 1}, ${AREAS[i % AREAS.length]}`,
      description:
        'A fabricated event for this portfolio demo. Tickets, tiers and attendees are all seeded data.',
      tiers,
      attendees: Array.from(
        { length: Math.min(attendeeCount, 12) },
        (_, a) => `Guest ${String(a + 1).padStart(2, '0')}`,
      ),
    });
  }
  return events;
}

export interface Offer {
  code: string;
  title: string;
  detail: string;
}

export const OFFERS: Offer[] = [
  { code: 'DEMO10', title: '10% off your first booking', detail: 'New accounts only. Demo — not redeemable.' },
  { code: 'WEEKDAY5', title: '£5 off weekday bookings', detail: 'Mon–Thu slots. Demo — not redeemable.' },
  { code: 'REFER15', title: '£15 credit per referral', detail: 'When an invited friend completes a booking. Demo — not redeemable.' },
];

export interface HelpTopic {
  id: string;
  title: string;
  faqs: { q: string; a: string }[];
}

export const HELP_TOPICS: HelpTopic[] = [
  {
    id: 'bookings',
    title: 'Bookings',
    faqs: [
      { q: 'How do I book someone?', a: 'Open Discover, pick a professional and choose a date and slot. The professional confirms shortly after (in this demo, automatically).' },
      { q: 'Can I change a booking?', a: 'Yes — open the booking and use Reschedule to pick a new date, or Cancel if plans change.' },
      { q: 'What does "Waiting to sync" mean?', a: 'You booked while offline. The request is queued on your device and sends itself the moment you reconnect.' },
    ],
  },
  {
    id: 'payments',
    title: 'Payments',
    faqs: [
      { q: 'When am I charged?', a: 'After a booking is confirmed you can pay from the booking screen. This demo mocks the payment flow end to end — no real money moves.' },
      { q: 'Which cards can I save?', a: 'Any of the standard test cards. Saved cards appear in Wallet and at checkout.' },
      { q: 'What is 3D Secure?', a: 'An extra confirmation step your bank may ask for. The demo simulates both the passing and failing paths.' },
    ],
  },
  {
    id: 'offline',
    title: 'Offline use',
    faqs: [
      { q: 'What works offline?', a: 'Browsing cached professionals, your bookings, messages and account screens. New bookings queue and sync on reconnect.' },
      { q: 'How do I try it?', a: 'Use the "Simulate offline" toggle at the top of the app — no browser DevTools needed.' },
    ],
  },
  {
    id: 'account',
    title: 'Account & data',
    faqs: [
      { q: 'Where is my data stored?', a: 'Entirely on your device (IndexedDB and localStorage). There is no backend; nothing leaves your browser.' },
      { q: 'Is any of this real?', a: 'No. Every professional, message, event and payment in this app is fabricated demo data.' },
    ],
  },
];
