import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { EventsService } from '../../core/events.service';

@Component({
  selector: 'app-event-create',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonTextarea,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/events" />
        </ion-buttons>
        <ion-title>New event</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <form [formGroup]="form" (ngSubmit)="save()">
        <ion-input
          formControlName="name"
          label="Event name"
          labelPlacement="stacked"
          fill="outline"
          placeholder="e.g. Demo Event 5"
          data-testid="event-name"
        />
        <ion-input
          formControlName="date"
          type="date"
          label="Date"
          labelPlacement="stacked"
          fill="outline"
          [min]="minDate"
          data-testid="event-date"
        />
        <ion-input
          formControlName="venue"
          label="Venue"
          labelPlacement="stacked"
          fill="outline"
          placeholder="e.g. Venue 1, Riverside"
          data-testid="event-venue"
        />
        <ion-textarea
          formControlName="description"
          label="Description"
          labelPlacement="stacked"
          fill="outline"
          rows="2"
        />

        <h3>Pricing tiers</h3>
        <div formArrayName="tiers">
          @for (tier of tiers.controls; track $index) {
            <div class="tier-row" [formGroupName]="$index">
              <ion-input formControlName="name" label="Tier" labelPlacement="stacked" fill="outline" />
              <ion-input
                formControlName="price"
                type="number"
                label="Price £"
                labelPlacement="stacked"
                fill="outline"
              />
              <ion-input
                formControlName="capacity"
                type="number"
                label="Capacity"
                labelPlacement="stacked"
                fill="outline"
              />
              @if (tiers.length > 1) {
                <ion-button fill="clear" color="danger" (click)="removeTier($index)" aria-label="Remove tier">
                  <ion-icon slot="icon-only" name="trash-outline" aria-hidden="true" />
                </ion-button>
              }
            </div>
          }
        </div>
        @if (tiers.length < 3) {
          <ion-button fill="outline" size="small" (click)="addTier()" data-testid="add-tier-btn">
            <ion-icon slot="start" name="add-outline" aria-hidden="true" />
            Add tier
          </ion-button>
        }

        <ion-button
          expand="block"
          type="submit"
          [disabled]="form.invalid"
          data-testid="event-save-btn"
        >
          Create event
        </ion-button>
      </form>
    </ion-content>
  `,
  styles: `
    h3 {
      font-size: 15px;
      margin: var(--gc-gap) 0 8px;
    }
    .tier-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
    }
    .tier-row ion-input {
      flex: 1;
    }
    ion-button[type='submit'] {
      margin-top: var(--gc-gap);
    }
  `,
})
export class EventCreatePage {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly events = inject(EventsService);

  readonly minDate = new Date().toISOString().slice(0, 10);

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    date: ['', Validators.required],
    venue: ['', Validators.required],
    description: ['A fabricated event for this portfolio demo.'],
    tiers: this.fb.array([this.buildTier()]),
  });

  get tiers(): FormArray {
    return this.form.controls.tiers;
  }

  addTier(): void {
    this.tiers.push(this.buildTier());
  }

  removeTier(index: number): void {
    this.tiers.removeAt(index);
  }

  async save(): Promise<void> {
    if (this.form.invalid) return;
    const value = this.form.getRawValue();
    const saved = await this.events.create({
      name: value.name,
      date: value.date,
      venue: value.venue,
      description: value.description,
      tiers: value.tiers.map((t: { name: string; price: number; capacity: number }) => ({
        name: t.name,
        price: Math.round(t.price * 100),
        capacity: t.capacity,
        sold: 0,
      })),
    });
    await this.router.navigate(['/tabs/events', saved.id]);
  }

  private buildTier() {
    return this.fb.nonNullable.group({
      name: ['Standard', Validators.required],
      price: [15, [Validators.required, Validators.min(0)]],
      capacity: [50, [Validators.required, Validators.min(1)]],
    });
  }
}
