import { BookingStatus } from '../../core/models';

export const STATUS_LABELS: Record<BookingStatus, string> = {
  queued: 'Waiting to sync',
  requested: 'Requested',
  confirmed: 'Confirmed',
  completed: 'Completed',
  reviewed: 'Reviewed',
  cancelled: 'Cancelled',
};

export const STATUS_ORDER: BookingStatus[] = [
  'requested',
  'confirmed',
  'completed',
  'reviewed',
];

export function statusColor(status: BookingStatus): string {
  switch (status) {
    case 'queued':
      return 'warning';
    case 'requested':
      return 'medium';
    case 'confirmed':
      return 'primary';
    case 'completed':
      return 'tertiary';
    case 'reviewed':
      return 'success';
    case 'cancelled':
      return 'danger';
  }
}
