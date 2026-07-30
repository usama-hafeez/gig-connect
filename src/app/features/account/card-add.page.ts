import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonNote,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { WalletService } from '../../core/wallet.service';

@Component({
  selector: 'app-card-add',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonInput,
    IonNote,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/account/wallet" />
        </ion-buttons>
        <ion-title>Add card</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <form [formGroup]="form" (ngSubmit)="save()">
        <ion-input
          formControlName="number"
          inputmode="numeric"
          label="Card number"
          labelPlacement="stacked"
          fill="outline"
          placeholder="4242 4242 4242 4242"
          data-testid="card-number"
        />
        <div class="row">
          <ion-input
            formControlName="expMonth"
            type="number"
            label="Month"
            labelPlacement="stacked"
            fill="outline"
            placeholder="MM"
          />
          <ion-input
            formControlName="expYear"
            type="number"
            label="Year"
            labelPlacement="stacked"
            fill="outline"
            placeholder="YYYY"
          />
        </div>
        @if (error) {
          <p class="error" data-testid="card-error">{{ error }}</p>
        }
        <ion-note>
          Test cards only: 4242… (Visa) or 5555 5555 5555 4444 (Mastercard). Nothing is charged,
          ever.
        </ion-note>
        <ion-button
          expand="block"
          type="submit"
          [disabled]="form.invalid"
          data-testid="card-save-btn"
        >
          Save card
        </ion-button>
      </form>
    </ion-content>
  `,
  styles: `
    .row {
      display: flex;
      gap: 10px;
    }
    .row ion-input {
      flex: 1;
    }
    .error {
      padding: 10px 12px;
      border: 1px solid #7f1d1d;
      border-radius: var(--gc-radius);
      background: #2a1215;
      color: #fca5a5;
      font-size: 14px;
    }
    ion-note {
      display: block;
      margin: 10px 0;
    }
  `,
})
export class CardAddPage {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly wallet = inject(WalletService);
  private readonly cdr = inject(ChangeDetectorRef);

  error = '';

  readonly form = this.fb.nonNullable.group({
    number: ['', [Validators.required, Validators.pattern(/^[\d ]{16,19}$/)]],
    expMonth: [12, [Validators.required, Validators.min(1), Validators.max(12)]],
    expYear: [2030, [Validators.required, Validators.min(2026)]],
  });

  async save(): Promise<void> {
    if (this.form.invalid) return;
    const { number, expMonth, expYear } = this.form.getRawValue();
    const digits = number.replace(/\s/g, '');
    const brand = digits.startsWith('4') ? 'Visa' : digits.startsWith('5') ? 'Mastercard' : '';
    if (!brand || !['4242424242424242', '5555555555554444', '4000002500003155', '4000000000009995'].includes(digits)) {
      this.error = 'Use one of the standard test card numbers — this demo takes no real cards.';
      this.cdr.markForCheck();
      return;
    }
    await this.wallet.add({ brand, last4: digits.slice(-4), expMonth, expYear });
    await this.router.navigate(['/tabs/account/wallet']);
  }
}
