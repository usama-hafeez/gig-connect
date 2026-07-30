import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { Offer, OFFERS } from '../../core/seed';

@Component({
  selector: 'app-offers',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonTitle, IonToolbar],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/account" />
        </ion-buttons>
        <ion-title>Offers</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      @for (offer of offers; track offer.code) {
        <article class="offer" [attr.data-testid]="'offer-' + offer.code">
          <ion-icon name="pricetag-outline" aria-hidden="true" />
          <div class="body">
            <h3>{{ offer.title }}</h3>
            <p>{{ offer.detail }}</p>
          </div>
          <ion-button size="small" fill="outline" (click)="copy(offer)">
            <ion-icon slot="start" name="copy-outline" aria-hidden="true" />
            {{ copied === offer.code ? 'Copied' : offer.code }}
          </ion-button>
        </article>
      }
    </ion-content>
  `,
  styles: `
    .offer {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px;
      margin-bottom: 10px;
      border: 1px solid var(--gc-border);
      border-radius: var(--gc-radius);
      background: var(--gc-surface);
    }
    .offer > ion-icon {
      font-size: 22px;
      color: var(--ion-color-primary);
      flex-shrink: 0;
    }
    .body {
      flex: 1;
    }
    .body h3 {
      margin: 0;
      font-size: 15px;
    }
    .body p {
      margin: 2px 0 0;
      font-size: 13px;
      color: var(--gc-muted);
    }
  `,
})
export class OffersPage {
  private readonly cdr = inject(ChangeDetectorRef);
  readonly offers = OFFERS;
  copied = '';

  async copy(offer: Offer): Promise<void> {
    try {
      await navigator.clipboard.writeText(offer.code);
      this.copied = offer.code;
      this.cdr.markForCheck();
      setTimeout(() => {
        this.copied = '';
        this.cdr.markForCheck();
      }, 1500);
    } catch {
      // Clipboard unavailable (e.g. permissions) — the code is visible anyway.
    }
  }
}
