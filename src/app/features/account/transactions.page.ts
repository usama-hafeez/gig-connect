import { AsyncPipe, CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonBadge,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { TransactionRecord } from '../../core/models';
import { TransactionsService } from '../../core/transactions.service';

@Component({
  selector: 'app-transactions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    CurrencyPipe,
    DatePipe,
    IonBackButton,
    IonBadge,
    IonButtons,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/account" />
        </ion-buttons>
        <ion-title>Payment history</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <ion-list>
        @for (txn of transactions.transactions$ | async; track txn.id) {
          <ion-item
            button
            [detail]="true"
            (click)="open(txn)"
            [attr.data-testid]="'txn-' + txn.id"
          >
            <ion-label>
              <h2>{{ txn.description }}</h2>
              <p>{{ txn.at | date: 'EEE d MMM y' }} · card ending {{ txn.last4 }}</p>
            </ion-label>
            <div class="end" slot="end">
              <strong>{{ txn.amount / 100 | currency: 'GBP' }}</strong>
              @if (txn.status === 'refunded') {
                <ion-badge color="medium">Refunded</ion-badge>
              }
            </div>
          </ion-item>
        } @empty {
          <p class="empty">No payments yet.</p>
        }
      </ion-list>
    </ion-content>
  `,
  styles: `
    .end {
      display: grid;
      justify-items: end;
      gap: 4px;
    }
    .empty {
      padding: 32px 24px;
      text-align: center;
      color: var(--gc-muted);
    }
  `,
})
export class TransactionsPage implements OnInit {
  readonly transactions = inject(TransactionsService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    void this.transactions.load();
  }

  open(txn: TransactionRecord): void {
    void this.router.navigate(['/tabs/account/transactions', txn.id]);
  }
}
