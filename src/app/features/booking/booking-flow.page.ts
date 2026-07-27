import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonChip,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonNote,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { BookingsService } from '../../core/bookings.service';
import { Professional } from '../../core/models';
import { ProfessionalsService } from '../../core/professionals.service';

const SLOTS = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

/**
 * Booking lifecycle, first half: pick a slot, add details, send the request.
 * Status updates and the review live on the booking detail page.
 */
@Component({
  selector: 'app-booking-flow',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonChip,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonNote,
    IonTextarea,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/discover" />
        </ion-buttons>
        <ion-title>Book {{ professional?.name ?? '…' }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      @if (professional; as pro) {
        <p class="meta">
          {{ pro.category }} · £{{ pro.hourlyRate }}/h · works
          {{ pro.availability.join(', ').toUpperCase() }}
        </p>

        @switch (stage) {
          @case ('slot') {
            <h2>1 · Pick a date and time</h2>
            <form [formGroup]="slotForm">
              <ion-item lines="none">
                <ion-input
                  formControlName="date"
                  type="date"
                  label="Date"
                  labelPlacement="stacked"
                  [min]="today"
                  data-testid="booking-date"
                />
              </ion-item>
              @if (dateError(); as message) {
                <ion-note color="danger" data-testid="error-date">{{ message }}</ion-note>
              }
              <div class="chips">
                @for (slot of slots; track slot) {
                  <ion-chip
                    [outline]="slotForm.controls.slot.value !== slot"
                    [color]="slotForm.controls.slot.value === slot ? 'primary' : undefined"
                    (click)="slotForm.controls.slot.setValue(slot)"
                    [attr.data-testid]="'slot-' + slot"
                  >
                    {{ slot }}
                  </ion-chip>
                }
              </div>
              @if (slotForm.controls.slot.touched && slotForm.controls.slot.invalid) {
                <ion-note color="danger" data-testid="error-slot">Pick a time slot.</ion-note>
              }
            </form>
            <ion-button (click)="toDetails()" data-testid="to-details-btn">Continue</ion-button>
          }
          @case ('details') {
            <h2>2 · Details</h2>
            <form [formGroup]="detailsForm">
              <ion-item lines="none">
                <ion-input
                  formControlName="address"
                  label="Address or meeting point"
                  labelPlacement="stacked"
                  placeholder="e.g. 1 Demo Street"
                  data-testid="booking-address"
                />
              </ion-item>
              @if (detailsForm.controls.address.touched && detailsForm.controls.address.invalid) {
                <ion-note color="danger" data-testid="error-address">
                  Where should {{ pro.name }} go?
                </ion-note>
              }
              <ion-item lines="none">
                <ion-textarea
                  formControlName="notes"
                  label="Notes (optional)"
                  labelPlacement="stacked"
                  rows="3"
                  data-testid="booking-notes"
                />
              </ion-item>
            </form>
            <div class="nav">
              <ion-button fill="outline" (click)="stage = 'slot'">Back</ion-button>
              <ion-button (click)="toConfirm()" data-testid="to-confirm-btn">Continue</ion-button>
            </div>
          }
          @case ('confirm') {
            <h2>3 · Confirm your request</h2>
            <p>
              {{ pro.name }} — {{ pro.category }}<br />
              {{ slotForm.controls.date.value }} at {{ slotForm.controls.slot.value }}<br />
              {{ detailsForm.controls.address.value }}
            </p>
            <p class="meta">
              The professional has to accept your request. You will see the status change on the
              bookings tab.
            </p>
            <div class="nav">
              <ion-button fill="outline" (click)="stage = 'details'">Back</ion-button>
              <ion-button (click)="submit()" [disabled]="submitting" data-testid="submit-booking-btn">
                {{ submitting ? 'Sending…' : 'Send request' }}
              </ion-button>
            </div>
          }
        }
      } @else {
        <p>Loading professional…</p>
      }
    </ion-content>
  `,
  styles: `
    .meta {
      color: #6b7280;
      font-size: 14px;
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin: 12px 0;
    }
    .nav {
      display: flex;
      justify-content: space-between;
      margin-top: 16px;
    }
    ion-note {
      display: block;
      padding-top: 4px;
      font-size: 13px;
    }
  `,
})
export class BookingFlowPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly professionals = inject(ProfessionalsService);
  private readonly bookings = inject(BookingsService);
  private readonly cdr = inject(ChangeDetectorRef);

  // Read from the route directly: Ionic's router outlet does not do the
  // Angular router's component-input binding.
  readonly professionalId =
    inject(ActivatedRoute).snapshot.paramMap.get('professionalId') ?? '';

  professional?: Professional;
  stage: 'slot' | 'details' | 'confirm' = 'slot';
  submitting = false;
  readonly slots = SLOTS;
  readonly today = new Date().toISOString().slice(0, 10);

  readonly slotForm = this.fb.nonNullable.group({
    date: ['', [Validators.required, (c: { value: string }) => this.availableDay(c.value)]],
    slot: ['', Validators.required],
  });
  readonly detailsForm = this.fb.nonNullable.group({
    address: ['', Validators.required],
    notes: [''],
  });

  async ngOnInit(): Promise<void> {
    this.professional = await this.professionals.byId(this.professionalId);
    this.cdr.markForCheck(); // OnPush: the await above outruns the first CD pass
  }

  /** The chosen date must fall on a weekday the professional works. */
  private availableDay(value: string): { unavailableDay: string } | null {
    if (!value || !this.professional) return null;
    const day = DAY_KEYS[new Date(value).getDay()];
    return this.professional.availability.includes(day)
      ? null
      : { unavailableDay: day.toUpperCase() };
  }

  dateError(): string | null {
    const control = this.slotForm.controls.date;
    if (!control.touched || control.valid) return null;
    if (control.errors?.['required']) return 'Pick a date.';
    if (control.errors?.['unavailableDay']) {
      return `${this.professional?.name} does not work on ${control.errors['unavailableDay']}. Available: ${this.professional?.availability.join(', ').toUpperCase()}.`;
    }
    return null;
  }

  toDetails(): void {
    if (this.slotForm.invalid) {
      this.slotForm.markAllAsTouched();
      return;
    }
    this.stage = 'details';
  }

  toConfirm(): void {
    if (this.detailsForm.invalid) {
      this.detailsForm.markAllAsTouched();
      return;
    }
    this.stage = 'confirm';
  }

  async submit(): Promise<void> {
    if (!this.professional) return;
    this.submitting = true;
    try {
      const booking = await this.bookings.create({
        professionalId: this.professional.id,
        professionalName: this.professional.name,
        category: this.professional.category,
        date: this.slotForm.controls.date.value,
        slot: this.slotForm.controls.slot.value,
        address: this.detailsForm.controls.address.value,
        notes: this.detailsForm.controls.notes.value,
      });
      await this.router.navigate(['/tabs/bookings', booking.id]);
    } finally {
      this.submitting = false;
    }
  }
}
