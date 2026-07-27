import { Injectable, NgZone } from '@angular/core';
import { Subject } from 'rxjs';
import { Booking } from './models';

export interface RealtimeMessage {
  type: 'booking-changed';
  booking: Booking;
}

/**
 * Stand-in for a realtime backend (the case study used Firebase). Events
 * fan out to other open tabs over BroadcastChannel; the sending tab applies
 * changes locally itself, since BroadcastChannel skips the sender.
 */
@Injectable({ providedIn: 'root' })
export class RealtimeService {
  private readonly channel = new BroadcastChannel('gigconnect-demo');
  readonly messages$ = new Subject<RealtimeMessage>();

  constructor(zone: NgZone) {
    this.channel.onmessage = (event) =>
      zone.run(() => this.messages$.next(event.data as RealtimeMessage));
  }

  broadcast(message: RealtimeMessage): void {
    this.channel.postMessage(message);
    // BroadcastChannel skips the sending tab; deliver locally too so
    // "server-initiated" changes reach the tab that caused them.
    this.messages$.next(message);
  }
}
