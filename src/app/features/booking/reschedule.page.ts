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
  IonInput,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { map } from 'rxjs/operators';
import { BookingsService } from '../../core/bookings.service';

const SLOTS = ['09:00', '11:00', '13:00', '15:00', '17:00'];

@Component({
  selector: 'app-reschedule',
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
    IonInput,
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
        <ion-title>Reschedule</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      @if (booking$ | async; as booking) {
        <p class="meta">
          {{ booking.professionalName }} · currently
          {{ booking.date | date: 'EEE d MMM' }} at {{ booking.slot }}
        </p>
        <form [formGroup]="form" (ngSubmit)="save()">
          <ion-input
            formControlName="date"
            type="date"
            label="New date"
            labelPlacement="stacked"
            fill="outline"
            [min]="minDate"
            data-testid="reschedule-date"
          />
          <ion-select
            formControlName="slot"
            label="New time"
            labelPlacement="stacked"
            fill="outline"
            interface="popover"
            data-testid="reschedule-slot"
          >
            @for (slot of slots; track slot) {
              <ion-select-option [value]="slot">{{ slot }}</ion-select-option>
            }
          </ion-select>
          <ion-note>
            The professional is asked to confirm the new time. In this demo the change applies
            immediately.
          </ion-note>
          <ion-button
            expand="block"
            type="submit"
            [disabled]="form.invalid"
            data-testid="reschedule-save-btn"
          >
            Confirm new time
          </ion-button>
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
export class ReschedulePage {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly bookings = inject(BookingsService);

  readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';
  readonly slots = SLOTS;
  readonly minDate = new Date().toISOString().slice(0, 10);

  readonly booking$ = this.bookings.bookings$.pipe(
    map((list) => list.find((b) => b.id === this.id)),
  );

  readonly form = this.fb.nonNullable.group({
    date: ['', Validators.required],
    slot: ['', Validators.required],
  });

  constructor() {
    void this.bookings.load();
  }

  async save(): Promise<void> {
    if (this.form.invalid) return;
    const { date, slot } = this.form.getRawValue();
    await this.bookings.reschedule(this.id, date, slot);
    await this.router.navigate(['/tabs/bookings', this.id]);
  }
}
