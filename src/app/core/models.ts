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
  | 'reviewed';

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

export class OfflineError extends Error {
  constructor() {
    super('offline');
    this.name = 'OfflineError';
  }
}
