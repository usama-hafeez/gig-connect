import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, inject, OnDestroy, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonNote,
  IonRadio,
  IonRadioGroup,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { BookingsService } from '../../core/bookings.service';
import { ConnectivityService } from '../../core/connectivity.service';
import { TransactionsService } from '../../core/transactions.service';
import {
  confirmPayment,
  IntentStatus,
  last4,
  PaymentError,
} from './payment-intent';
import { StripeElementsService } from './stripe-elements.service';

interface SavedCard {
  id: string;
  label: string;
  number: string;
  note: string;
}

const SAVED_CARDS: SavedCard[] = [
  { id: 'card-4242', label: 'Visa •••• 4242', number: '4242424242424242', note: 'always succeeds' },
  { id: 'card-0002', label: 'Visa •••• 0002', number: '4000000000000002', note: 'bank declines it' },
  { id: 'card-3155', label: 'Visa •••• 3155', number: '4000002500003155', note: '3D Secure challenge' },
];

/** Map an Elements-tokenized last4 back onto a scenario card number. */
const LAST4_TO_NUMBER: Record<string, string> = {
  '0002': '4000000000000002',
  '3155': '4000002500003155',
};

const DEPOSIT_PENCE = 2000;

@Component({
  selector: 'app-payment',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonItem,
    IonNote,
    IonRadio,
    IonRadioGroup,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button [defaultHref]="'/tabs/bookings/' + bookingId" />
        </ion-buttons>
        <ion-title>Pay deposit</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <p>
        Deposit for this booking: <strong>£{{ (deposit / 100).toFixed(2) }}</strong>
      </p>
      <ion-note>
        Demo payment — no real charge ever happens. The saved cards each trigger a different
        outcome.
      </ion-note>

      @if (status === 'idle' || status === 'failed') {
        <ion-radio-group [(ngModel)]="selectedCardId" (ngModelChange)="onCardChange()">
          @for (card of savedCards; track card.id) {
            <ion-item lines="none">
              <ion-radio [value]="card.id" labelPlacement="end" justify="start" [attr.data-testid]="card.id">
                {{ card.label }} <span class="note">({{ card.note }})</span>
              </ion-radio>
            </ion-item>
          }
          <ion-item lines="none">
            <ion-radio value="new" labelPlacement="end" justify="start" data-testid="card-new">
              Use a new card
            </ion-radio>
          </ion-item>
        </ion-radio-group>

        @if (selectedCardId === 'new') {
          <div class="new-card">
            <div #stripeHost [class.hidden]="!stripeMounted" data-testid="stripe-host"></div>
            @if (!stripeMounted) {
              <ion-input
                [(ngModel)]="manualCardNumber"
                label="Card number"
                labelPlacement="stacked"
                fill="outline"
                placeholder="4242 4242 4242 4242"
                inputmode="numeric"
                data-testid="manual-card-input"
              />
              <ion-note>
                Stripe Elements is enabled by adding a publishable test key in
                stripe-key.ts; until then this plain input stands in. Use any Stripe test
                number.
              </ion-note>
            }
          </div>
        }

        @if (error) {
          <div class="error" data-testid="pay-error">
            <p class="error-message">{{ error.message }}</p>
            <p class="error-hint">{{ error.hint }}</p>
            @if (error.retryable) {
              <ion-button size="small" (click)="pay()" data-testid="retry-btn">
                Try again
              </ion-button>
            }
          </div>
        }

        <ion-button expand="block" (click)="pay()" data-testid="confirm-pay-btn">
          <ion-icon slot="start" name="card-outline" aria-hidden="true" />
          Pay £{{ (deposit / 100).toFixed(2) }}
        </ion-button>
      } @else if (status === 'processing') {
        <div class="center" data-testid="pay-status">
          <ion-spinner name="crescent" />
          <p>Confirming your payment…</p>
        </div>
      } @else if (status === 'succeeded') {
        <div class="center success" data-testid="pay-success">
          <ion-icon name="checkmark-circle" aria-hidden="true" />
          <p>Payment confirmed. Your deposit is paid.</p>
          <ion-button (click)="backToBooking()" data-testid="back-to-booking-btn">
            Back to booking
          </ion-button>
        </div>
      }

      @if (status === 'requires_action') {
        <div class="tds-backdrop" data-testid="tds-modal">
          <div class="tds">
            <h2>Your bank wants to check it's you</h2>
            <p>
              This stands in for the 3D Secure page your bank would show. Approve or fail the
              check to see both paths.
            </p>
            <ion-button (click)="resolveChallenge(true)" data-testid="tds-approve-btn">
              Approve
            </ion-button>
            <ion-button color="danger" fill="outline" (click)="resolveChallenge(false)" data-testid="tds-fail-btn">
              Fail the check
            </ion-button>
          </div>
        </div>
      }
    </ion-content>
  `,
  styles: `
    .note {
      color: var(--gc-muted);
      font-size: 13px;
    }
    ion-radio-group ion-item {
      margin: 2px 0;
    }
    .new-card {
      margin: 12px 0;
      padding: 12px;
      border: 1px dashed var(--gc-border);
      border-radius: var(--gc-radius);
    }
    .hidden {
      display: none;
    }
    .error {
      margin: var(--gc-gap) 0;
      padding: 12px 14px;
      border-radius: var(--gc-radius);
      background: #2a1215;
      border: 1px solid #7f1d1d;
    }
    .error-message {
      margin: 0;
      font-weight: 600;
      color: #fca5a5;
    }
    .error-hint {
      margin: 4px 0 10px;
      color: #fecaca;
      font-size: 14px;
    }
    .center {
      display: grid;
      place-items: center;
      gap: 12px;
      padding: 40px 0;
      text-align: center;
    }
    .success ion-icon {
      font-size: 56px;
      color: var(--gc-success);
    }
    .tds-backdrop {
      position: fixed;
      inset: 0;
      display: grid;
      place-items: center;
      background: rgba(2, 6, 16, 0.7);
      z-index: 1000;
    }
    .tds {
      background: var(--gc-surface-raised);
      border: 1px solid var(--gc-border);
      border-radius: 12px;
      padding: 20px;
      margin: 0 16px;
      max-width: 340px;
      display: grid;
      gap: 10px;
    }
    ion-button[expand='block'] {
      margin-top: var(--gc-gap);
    }
  `,
})
export class PaymentPage implements OnDestroy {
  private readonly router = inject(Router);
  private readonly bookings = inject(BookingsService);
  private readonly connectivity = inject(ConnectivityService);
  private readonly stripeElements = inject(StripeElementsService);
  private readonly transactions = inject(TransactionsService);
  private readonly cdr = inject(ChangeDetectorRef);

  // Ionic's router outlet does not bind route params to inputs.
  readonly bookingId = inject(ActivatedRoute).snapshot.paramMap.get('bookingId') ?? '';
  @ViewChild('stripeHost') stripeHost?: ElementRef<HTMLDivElement>;

  readonly savedCards = SAVED_CARDS;
  readonly deposit = DEPOSIT_PENCE;

  selectedCardId = 'card-4242';
  manualCardNumber = '';
  stripeMounted = false;
  status: 'idle' | IntentStatus = 'idle';
  error: PaymentError | null = null;

  private challengeResolver?: (passed: boolean) => void;

  constructor() {
    void this.bookings.load();
  }

  ngOnDestroy(): void {
    this.stripeElements.unmount();
  }

  async onCardChange(): Promise<void> {
    if (this.selectedCardId === 'new' && !this.stripeMounted && this.stripeElements.enabled) {
      // Wait a tick for the host div to render.
      setTimeout(async () => {
        const host = this.stripeHost?.nativeElement;
        if (host) {
          this.stripeMounted = await this.stripeElements.mountCard(host);
          this.cdr.markForCheck();
        }
      });
    }
  }

  async pay(): Promise<void> {
    this.error = null;
    const cardNumber = await this.resolveCardNumber();
    if (!cardNumber) return;

    const result = await confirmPayment(cardNumber, {
      isOnline: () => this.connectivity.online,
      challenge: () =>
        new Promise<boolean>((resolve) => {
          this.challengeResolver = resolve;
        }),
      wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
      onStatus: (status) => {
        this.status = status;
        this.cdr.markForCheck();
      },
    });

    if (result.status === 'succeeded') {
      await this.bookings.attachPayment(this.bookingId, {
        intentId: result.intentId,
        amount: this.deposit,
        last4: last4(cardNumber),
        paidAt: new Date().toISOString(),
      });
      const booking = this.bookings.byId(this.bookingId);
      await this.transactions.record({
        description: booking ? `Deposit — ${booking.professionalName}` : 'Booking deposit',
        amount: this.deposit,
        last4: last4(cardNumber),
        bookingId: this.bookingId,
      });
      this.status = 'succeeded';
    } else {
      this.status = 'failed';
      this.error = result.error ?? null;
    }
    this.cdr.markForCheck();
  }

  resolveChallenge(passed: boolean): void {
    this.challengeResolver?.(passed);
    this.challengeResolver = undefined;
  }

  backToBooking(): void {
    void this.router.navigate(['/tabs/bookings', this.bookingId]);
  }

  private async resolveCardNumber(): Promise<string | null> {
    const saved = this.savedCards.find((c) => c.id === this.selectedCardId);
    if (saved) return saved.number;
    if (this.stripeMounted) {
      const result = await this.stripeElements.tokenize();
      if ('error' in result) {
        this.error = {
          code: 'card_declined',
          message: result.error,
          hint: 'Check the card details and try again.',
          retryable: true,
        };
        this.status = 'failed';
        this.cdr.markForCheck();
        return null;
      }
      return LAST4_TO_NUMBER[result.last4] ?? '4242424242424242';
    }
    const manual = this.manualCardNumber.replace(/\s/g, '');
    if (manual.length < 12) {
      this.error = {
        code: 'card_declined',
        message: 'That card number looks too short.',
        hint: 'Enter a full 16-digit test number, e.g. 4242 4242 4242 4242.',
        retryable: true,
      };
      this.status = 'failed';
      return null;
    }
    return manual;
  }
}
