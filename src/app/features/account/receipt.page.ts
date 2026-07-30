import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { TransactionRecord } from '../../core/models';
import { TransactionsService } from '../../core/transactions.service';

@Component({
  selector: 'app-receipt',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CurrencyPipe,
    DatePipe,
    RouterLink,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/account/transactions" />
        </ion-buttons>
        <ion-title>Receipt</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      @if (txn; as t) {
        <div class="receipt" data-testid="receipt">
          <h2>{{ t.amount / 100 | currency: 'GBP' }}</h2>
          <p class="status" [class.refunded]="t.status === 'refunded'">
            {{ t.status === 'refunded' ? 'Refunded' : 'Paid' }}
          </p>
          <dl>
            <dt>Description</dt>
            <dd>{{ t.description }}</dd>
            <dt>Date</dt>
            <dd>{{ t.at | date: 'EEEE d MMMM y, HH:mm' }}</dd>
            <dt>Payment method</dt>
            <dd>Card ending {{ t.last4 }}</dd>
            <dt>Reference</dt>
            <dd class="mono">{{ t.id }}</dd>
          </dl>
          @if (t.bookingId) {
            <ion-button expand="block" fill="outline" [routerLink]="['/tabs/bookings', t.bookingId]">
              View booking
            </ion-button>
          }
          <p class="note">Demo receipt — no real payment was taken.</p>
        </div>
      } @else {
        <p>Receipt not found.</p>
      }
    </ion-content>
  `,
  styles: `
    .receipt {
      max-width: 380px;
      margin: 16px auto;
      padding: 20px;
      border: 1px solid var(--gc-border);
      border-radius: 14px;
      background: var(--gc-surface);
      text-align: center;
    }
    .receipt h2 {
      margin: 0;
      font-size: 30px;
    }
    .status {
      margin: 4px 0 16px;
      color: var(--gc-success);
      font-weight: 600;
    }
    .status.refunded {
      color: var(--gc-muted);
    }
    dl {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 8px 16px;
      text-align: left;
      margin: 0 0 var(--gc-gap);
    }
    dt {
      color: var(--gc-muted);
      font-size: 13px;
    }
    dd {
      margin: 0;
      font-size: 14px;
      text-align: right;
    }
    .mono {
      font-family: monospace;
      font-size: 12px;
    }
    .note {
      margin: 12px 0 0;
      font-size: 12px;
      color: var(--gc-muted);
    }
  `,
})
export class ReceiptPage implements OnInit {
  private readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';
  private readonly transactions = inject(TransactionsService);
  private readonly cdr = inject(ChangeDetectorRef);

  txn: TransactionRecord | undefined;

  async ngOnInit(): Promise<void> {
    await this.transactions.load();
    this.txn = this.transactions.byId(this.id);
    this.cdr.markForCheck();
  }
}
