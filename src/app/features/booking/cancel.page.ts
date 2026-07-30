import { AsyncPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { map } from 'rxjs/operators';
import { BookingsService } from '../../core/bookings.service';

const REASONS = [
  'Change of plans',
  'Found someone else',
  'Booked the wrong date',
  'Cost concerns',
  'Other',
];

@Component({
  selector: 'app-cancel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    DatePipe,
    ReactiveFormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonNote,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button [defaultHref]="'/tabs/bookings/' + id" />
        </ion-buttons>
        <ion-title>Cancel booking</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      @if (booking$ | async; as booking) {
        <p class="meta">
          {{ booking.professionalName }} · {{ booking.date | date: 'EEE d MMM' }} at
          {{ booking.slot }}
        </p>
        <form [formGroup]="form" (ngSubmit)="confirm()">
          <ion-select
            formControlName="reason"
            label="Why are you cancelling?"
            labelPlacement="stacked"
            fill="outline"
            interface="popover"
            data-testid="cancel-reason"
          >
            @for (reason of reasons; track reason) {
              <ion-select-option [value]="reason">{{ reason }}</ion-select-option>
            }
          </ion-select>
          <ion-note>
            Cancelling is free until 24 hours before the slot. This demo applies no charges
            either way.
          </ion-note>
          <ion-button
            expand="block"
            color="danger"
            type="submit"
            [disabled]="form.invalid"
            data-testid="cancel-confirm-btn"
          >
            Cancel this booking
          </ion-button>
          <ion-button expand="block" fill="clear" (click)="back()">Keep booking</ion-button>
        </form>
      } @else {
        <p>Booking not found.</p>
      }
    </ion-content>
  `,
  styles: `
    .meta {
      color: var(--gc-muted);
      margin: 4px 0 var(--gc-gap);
    }
    ion-note {
      display: block;
      margin: 10px 0;
    }
  `,
})
export class CancelPage {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly bookings = inject(BookingsService);

  readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';
  readonly reasons = REASONS;

  readonly booking$ = this.bookings.bookings$.pipe(
    map((list) => list.find((b) => b.id === this.id)),
  );

  readonly form = this.fb.nonNullable.group({
    reason: ['', Validators.required],
  });

  constructor() {
    void this.bookings.load();
  }

  async confirm(): Promise<void> {
    if (this.form.invalid) return;
    await this.bookings.cancel(this.id, this.form.getRawValue().reason);
    await this.router.navigate(['/tabs/bookings', this.id]);
  }

  back(): void {
    void this.router.navigate(['/tabs/bookings', this.id]);
  }
}
