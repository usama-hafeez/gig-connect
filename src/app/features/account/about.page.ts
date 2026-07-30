import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-about',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/account" />
        </ion-buttons>
        <ion-title>About</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <h2>GigConnect demo</h2>
      <p>
        A portfolio demonstration of a booking platform: onboarding, discovery, bookings,
        payments, messaging, notifications and event ticketing — built as an installable,
        offline-first progressive web app.
      </p>
      <h3>What this is not</h3>
      <p>
        Not a real service. Every professional, review, message, event, offer and payment is
        fabricated. No real money moves, no data leaves your browser, and no backend exists —
        the "server" is IndexedDB on your device.
      </p>
      <h3>Licence</h3>
      <p>MIT. Source code and documentation are in the repository this app deploys from.</p>
      <p class="version" data-testid="about-version">Demo build · all data stored locally</p>
    </ion-content>
  `,
  styles: `
    h2 {
      margin: 8px 0 8px;
    }
    h3 {
      font-size: 15px;
      margin: var(--gc-gap) 0 6px;
    }
    p {
      color: var(--gc-muted);
      font-size: 14px;
      line-height: 1.55;
      margin: 0 0 8px;
    }
    .version {
      margin-top: var(--gc-gap);
      font-size: 12px;
    }
  `,
})
export class AboutPage {}
