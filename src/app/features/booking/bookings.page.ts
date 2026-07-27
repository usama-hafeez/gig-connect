import { AsyncPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonBadge,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { BookingsService } from '../../core/bookings.service';
import { STATUS_LABELS, statusColor } from './status';
import { Booking } from '../../core/models';

@Component({
  selector: 'app-bookings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    DatePipe,
    IonBadge,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Your bookings</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      @if ((bookings.bookings$ | async)?.length === 0) {
        <p class="empty" data-testid="no-bookings">
          Nothing booked yet. Find someone in Discover.
        </p>
      }
      <ion-list>
        @for (booking of bookings.bookings$ | async; track booking.id) {
          <ion-item
            button
            [detail]="true"
            (click)="open(booking)"
            [attr.data-testid]="'booking-item-' + booking.id"
          >
            <ion-label>
              <h2>{{ booking.professionalName }}</h2>
              <p>{{ booking.category }} · {{ booking.date | date: 'EEE d MMM' }} {{ booking.slot }}</p>
            </ion-label>
            @if (booking.pendingSync) {
              <ion-icon name="cloud-upload-outline" slot="end" aria-label="Waiting to sync" />
            }
            <ion-badge slot="end" [color]="color(booking)" [attr.data-testid]="'status-' + booking.id">
              {{ label(booking) }}
            </ion-badge>
          </ion-item>
        }
      </ion-list>
    </ion-content>
  `,
  styles: `
    .empty {
      padding: 24px;
      text-align: center;
      color: #6b7280;
    }
  `,
})
export class BookingsPage implements OnInit {
  readonly bookings = inject(BookingsService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    void this.bookings.load();
  }

  open(booking: Booking): void {
    void this.router.navigate(['/tabs/bookings', booking.id]);
  }

  label(booking: Booking): string {
    return STATUS_LABELS[booking.status];
  }

  color(booking: Booking): string {
    return statusColor(booking.status);
  }
}
