import { AsyncPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonNote,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { map } from 'rxjs/operators';
import { BookingsService } from '../../core/bookings.service';
import { Booking } from '../../core/models';
import { STATUS_LABELS, STATUS_ORDER, statusColor } from './status';

@Component({
  selector: 'app-booking-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    DatePipe,
    ReactiveFormsModule,
    IonBackButton,
    IonBadge,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonNote,
    IonTextarea,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/bookings" />
        </ion-buttons>
        <ion-title>Booking</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      @if (booking$ | async; as booking) {
        <h1>{{ booking.professionalName }}</h1>
        <p class="meta">
          {{ booking.category }} · {{ booking.date | date: 'EEEE d MMMM' }} at {{ booking.slot }}
          <br />{{ booking.address }}
        </p>
        <ion-badge [color]="color(booking)" data-testid="detail-status">
          {{ label(booking) }}
        </ion-badge>

        <ol class="timeline">
          @for (status of statusOrder; track status) {
            <li [class.done]="reached(booking, status)">
              {{ statusLabels[status] }}
            </li>
          }
        </ol>

        @switch (booking.status) {
          @case ('queued') {
            <ion-note data-testid="queued-note">
              This booking was made offline. It will be sent automatically when you are back
              online.
            </ion-note>
          }
          @case ('requested') {
            <ion-note>
              Waiting for {{ booking.professionalName }} to confirm — in this demo the
              professional responds within a few seconds.
            </ion-note>
            <div class="row">
              <ion-button fill="outline" size="small" (click)="reschedule(booking)" data-testid="reschedule-btn">
                Reschedule
              </ion-button>
              <ion-button fill="outline" size="small" color="danger" (click)="cancel(booking)" data-testid="cancel-btn">
                Cancel booking
              </ion-button>
            </div>
          }
          @case ('confirmed') {
            @if (!booking.payment) {
              <ion-button (click)="pay(booking)" data-testid="pay-btn">
                <ion-icon slot="start" name="card-outline" aria-hidden="true" />
                Pay deposit
              </ion-button>
            } @else {
              <p class="paid" data-testid="paid-note">
                Deposit paid with card ending {{ booking.payment.last4 }}.
              </p>
            }
            <ion-button fill="outline" (click)="complete(booking)" data-testid="complete-btn">
              Mark as completed
            </ion-button>
            <div class="row">
              <ion-button fill="outline" size="small" (click)="reschedule(booking)" data-testid="reschedule-btn">
                Reschedule
              </ion-button>
              <ion-button fill="outline" size="small" color="danger" (click)="cancel(booking)" data-testid="cancel-btn">
                Cancel booking
              </ion-button>
            </div>
          }
          @case ('cancelled') {
            <ion-note data-testid="cancelled-note">
              This booking was cancelled. You can rebook from the professional's profile at any
              time.
            </ion-note>
          }
          @case ('completed') {
            <h2>Leave a review</h2>
            <form [formGroup]="reviewForm">
              <div class="stars">
                @for (star of [1, 2, 3, 4, 5]; track star) {
                  <ion-icon
                    [name]="star <= reviewForm.controls.stars.value ? 'star' : 'star-outline'"
                    (click)="reviewForm.controls.stars.setValue(star)"
                    [attr.data-testid]="'star-' + star"
                    role="button"
                    [attr.aria-label]="star + ' stars'"
                  />
                }
              </div>
              <ion-textarea
                formControlName="text"
                label="How did it go?"
                labelPlacement="stacked"
                fill="outline"
                rows="3"
                data-testid="review-text"
              />
              <ion-button
                (click)="submitReview(booking)"
                [disabled]="reviewForm.invalid"
                data-testid="submit-review-btn"
              >
                Submit review
              </ion-button>
            </form>
          }
          @case ('reviewed') {
            <h2>Your review</h2>
            <p data-testid="review-display">
              {{ '★'.repeat(booking.review?.stars ?? 0) }} — {{ booking.review?.text }}
            </p>
            @if (booking.payment) {
              <p class="paid">Deposit paid with card ending {{ booking.payment.last4 }}.</p>
            }
          }
        }
      } @else {
        <p>Booking not found.</p>
      }
    </ion-content>
  `,
  styles: `
    h1 {
      margin: 8px 0 4px;
    }
    .meta {
      color: var(--gc-muted);
      margin: 4px 0 var(--gc-gap);
    }
    .timeline {
      list-style: none;
      padding: 0;
      margin: var(--gc-gap) 0;
    }
    .timeline li {
      position: relative;
      padding: 6px 0 6px 28px;
      color: #64748b;
    }
    .timeline li::before {
      content: '';
      position: absolute;
      left: 8px;
      top: 12px;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #334155;
    }
    .timeline li.done {
      color: inherit;
    }
    .timeline li.done::before {
      background: var(--ion-color-primary);
    }
    .stars {
      font-size: 28px;
      display: flex;
      gap: 4px;
      color: #f59e0b;
      margin-bottom: 8px;
    }
    .paid {
      color: var(--gc-success);
    }
    ion-button {
      margin-top: 12px;
      margin-right: 8px;
    }
    .row {
      display: flex;
      gap: 8px;
    }
  `,
})
export class BookingDetailPage {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly bookings = inject(BookingsService);

  // Ionic's router outlet does not bind route params to inputs.
  readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';

  readonly statusOrder = STATUS_ORDER;
  readonly statusLabels = STATUS_LABELS;

  readonly booking$ = this.bookings.bookings$.pipe(
    map((list) => list.find((b) => b.id === this.id)),
  );

  readonly reviewForm = this.fb.nonNullable.group({
    stars: [0, [Validators.min(1)]],
    text: ['', Validators.required],
  });

  constructor() {
    void this.bookings.load();
  }

  reached(booking: Booking, status: Booking['status']): boolean {
    const current = STATUS_ORDER.indexOf(booking.status);
    return current >= 0 && STATUS_ORDER.indexOf(status) <= current;
  }

  label(booking: Booking): string {
    return STATUS_LABELS[booking.status];
  }

  color(booking: Booking): string {
    return statusColor(booking.status);
  }

  pay(booking: Booking): void {
    void this.router.navigate(['/tabs/pay', booking.id]);
  }

  reschedule(booking: Booking): void {
    void this.router.navigate(['/tabs/bookings', booking.id, 'reschedule']);
  }

  cancel(booking: Booking): void {
    void this.router.navigate(['/tabs/bookings', booking.id, 'cancel']);
  }

  async complete(booking: Booking): Promise<void> {
    await this.bookings.complete(booking.id);
  }

  async submitReview(booking: Booking): Promise<void> {
    if (this.reviewForm.invalid) return;
    await this.bookings.review(booking.id, this.reviewForm.getRawValue());
  }
}
