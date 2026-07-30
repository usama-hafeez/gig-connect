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

@Component({
  selector: 'app-invite',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonTitle, IonToolbar],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/account" />
        </ion-buttons>
        <ion-title>Invite a friend</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div class="card">
        <ion-icon name="gift-outline" aria-hidden="true" />
        <h2>Give £15, get £15</h2>
        <p>
          When a friend joins with your code and completes their first booking, you both get £15
          of credit. (Demo — no credit really exists.)
        </p>
        <p class="code" data-testid="invite-code">DEMO-FRIEND-15</p>
        <ion-button (click)="copy()" data-testid="invite-copy-btn">
          <ion-icon slot="start" name="copy-outline" aria-hidden="true" />
          {{ copied ? 'Copied' : 'Copy code' }}
        </ion-button>
      </div>
    </ion-content>
  `,
  styles: `
    .card {
      display: grid;
      justify-items: center;
      gap: 10px;
      max-width: 360px;
      margin: 32px auto;
      padding: 28px 20px;
      border: 1px solid var(--gc-border);
      border-radius: 14px;
      background: var(--gc-surface);
      text-align: center;
    }
    .card > ion-icon {
      font-size: 40px;
      color: var(--ion-color-primary);
    }
    .card h2 {
      margin: 0;
    }
    .card p {
      margin: 0;
      color: var(--gc-muted);
      font-size: 14px;
    }
    .code {
      font-family: monospace;
      font-size: 18px;
      letter-spacing: 2px;
      padding: 8px 16px;
      border: 1px dashed var(--gc-border);
      border-radius: var(--gc-radius);
      color: var(--ion-color-primary);
    }
  `,
})
export class InvitePage {
  private readonly cdr = inject(ChangeDetectorRef);
  copied = false;

  async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText('DEMO-FRIEND-15');
      this.copied = true;
      this.cdr.markForCheck();
      setTimeout(() => {
        this.copied = false;
        this.cdr.markForCheck();
      }, 1500);
    } catch {
      // Clipboard unavailable — the code is visible anyway.
    }
  }
}
