import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { SavedCard } from '../../core/models';
import { WalletService } from '../../core/wallet.service';

@Component({
  selector: 'app-wallet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/account" />
        </ion-buttons>
        <ion-title>Wallet</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="add()" data-testid="add-card-btn">
            <ion-icon slot="start" name="add-outline" aria-hidden="true" />
            Add card
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <ion-list>
        @for (card of wallet.cards$ | async; track card.id) {
          <ion-item [attr.data-testid]="'card-' + card.id">
            <ion-icon slot="start" name="card-outline" aria-hidden="true" />
            <ion-label>
              <h2>
                {{ card.brand }} •••• {{ card.last4 }}
                @if (card.isDefault) {
                  <ion-note>· default</ion-note>
                }
              </h2>
              <p>Expires {{ card.expMonth }}/{{ card.expYear }}</p>
            </ion-label>
            @if (!card.isDefault) {
              <ion-button fill="clear" slot="end" (click)="makeDefault(card)">Set default</ion-button>
            }
            <ion-button fill="clear" color="danger" slot="end" (click)="remove(card)" aria-label="Remove card">
              <ion-icon slot="icon-only" name="trash-outline" aria-hidden="true" />
            </ion-button>
          </ion-item>
        } @empty {
          <p class="empty" data-testid="wallet-empty">No saved cards.</p>
        }
      </ion-list>
      <p class="note">
        All cards here are fake. The demo accepts only standard Stripe test numbers and never
        charges anything.
      </p>
    </ion-content>
  `,
  styles: `
    ion-item ion-icon {
      color: var(--ion-color-primary);
    }
    .empty {
      padding: 32px 24px;
      text-align: center;
      color: var(--gc-muted);
    }
    .note {
      padding: 12px 16px 0;
      font-size: 13px;
      color: var(--gc-muted);
    }
  `,
})
export class WalletPage implements OnInit {
  readonly wallet = inject(WalletService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    void this.wallet.load();
  }

  add(): void {
    void this.router.navigate(['/tabs/account/wallet/add']);
  }

  makeDefault(card: SavedCard): void {
    void this.wallet.setDefault(card.id);
  }

  remove(card: SavedCard): void {
    void this.wallet.remove(card.id);
  }
}
