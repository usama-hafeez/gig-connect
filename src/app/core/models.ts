export type UserType = 'client' | 'professional';

export interface Professional {
  id: string;
  name: string;
  category: string;
  skills: string[];
  bio: string;
  hourlyRate: number;
  rating: number;
  reviewsCount: number;
  lat: number;
  lng: number;
  area: string;
  /** Weekday availability, e.g. ['mon', 'wed', 'fri'] */
  availability: string[];
}

export type BookingStatus =
  | 'queued' // created offline, waiting to sync
  | 'requested'
  | 'confirmed'
  | 'completed'
  | 'reviewed'
  | 'cancelled';

export interface Review {
  stars: number;
  text: string;
}

export interface PaymentRecord {
  intentId: string;
  amount: number;
  last4: string;
  paidAt: string;
}

export interface Booking {
  id: string;
  professionalId: string;
  professionalName: string;
  category: string;
  date: string; // ISO date
  slot: string; // e.g. '10:00'
  notes: string;
  address: string;
  status: BookingStatus;
  pendingSync: boolean;
  createdAt: string;
  updatedAt: string;
  review?: Review;
  payment?: PaymentRecord;
}

export interface BookingInput {
  professionalId: string;
  professionalName: string;
  category: string;
  date: string;
  slot: string;
  notes: string;
  address: string;
}

export type MessageState = 'sending' | 'sent' | 'delivered' | 'read';

export interface ChatMessage {
  id: string;
  conversationId: string;
  from: 'me' | 'them';
  text: string;
  sentAt: string;
  state: MessageState;
}

export interface Conversation {
  id: string;
  professionalId: string;
  professionalName: string;
  category: string;
  lastMessage: string;
  lastAt: string;
  unread: number;
}

export type NotificationKind = 'booking' | 'payment' | 'message' | 'promo' | 'system';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  at: string;
  read: boolean;
}

export interface TransactionRecord {
  id: string;
  description: string;
  amount: number;
  last4: string;
  at: string;
  status: 'paid' | 'refunded';
  bookingId?: string;
}

export interface SavedCard {
  id: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  isDefault: boolean;
}

export interface SavedAddress {
  id: string;
  label: string;
  line1: string;
  area: string;
  postcode: string;
  isDefault: boolean;
}

export interface EventTier {
  name: string;
  price: number;
  capacity: number;
  sold: number;
}

export interface DemoEvent {
  id: string;
  name: string;
  date: string; // ISO date
  venue: string;
  description: string;
  tiers: EventTier[];
  attendees: string[];
}

export interface UserProfile {
  id: 'me';
  fullName: string;
  email: string;
  phone: string;
  role: UserType;
}

export class OfflineError extends Error {
  constructor() {
    super('offline');
    this.name = 'OfflineError';
  }
}
