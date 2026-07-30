import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToggle,
  IonToolbar,
} from '@ionic/angular/standalone';

interface Settings {
  notifyBookings: boolean;
  notifyMessages: boolean;
  notifyOffers: boolean;
  distanceUnit: 'km' | 'mi';
  language: string;
}

const SETTINGS_KEY = 'gc.settings.v1';

const DEFAULTS: Settings = {
  notifyBookings: true,
  notifyMessages: true,
  notifyOffers: false,
  distanceUnit: 'km',
  language: 'en',
};

@Component({
  selector: 'app-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonBackButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToggle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/account" />
        </ion-buttons>
        <ion-title>Settings</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <ion-list>
        <ion-item>
          <ion-toggle
            [checked]="settings.notifyBookings"
            (ionChange)="set('notifyBookings', $event.detail.checked)"
            data-testid="toggle-bookings"
          >
            Booking updates
          </ion-toggle>
        </ion-item>
        <ion-item>
          <ion-toggle
            [checked]="settings.notifyMessages"
            (ionChange)="set('notifyMessages', $event.detail.checked)"
          >
            New messages
          </ion-toggle>
        </ion-item>
        <ion-item>
          <ion-toggle
            [checked]="settings.notifyOffers"
            (ionChange)="set('notifyOffers', $event.detail.checked)"
          >
            Offers and promotions
          </ion-toggle>
        </ion-item>
        <ion-item>
          <ion-select
            label="Distance unit"
            interface="popover"
            [value]="settings.distanceUnit"
            (ionChange)="set('distanceUnit', $event.detail.value)"
          >
            <ion-select-option value="km">Kilometres</ion-select-option>
            <ion-select-option value="mi">Miles</ion-select-option>
          </ion-select>
        </ion-item>
        <ion-item>
          <ion-select
            label="Language"
            interface="popover"
            [value]="settings.language"
            (ionChange)="set('language', $event.detail.value)"
          >
            <ion-select-option value="en">English</ion-select-option>
            <ion-select-option value="en-x-demo">English (demo)</ion-select-option>
          </ion-select>
        </ion-item>
        <ion-item lines="none">
          <ion-label class="note">
            Preferences persist in this browser. They are cosmetic in the demo — there is no
            push server or translation backend behind them.
          </ion-label>
        </ion-item>
      </ion-list>
    </ion-content>
  `,
  styles: `
    .note {
      font-size: 13px;
      color: var(--gc-muted);
      white-space: normal;
    }
  `,
})
export class SettingsPage implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  settings: Settings = DEFAULTS;

  ngOnInit(): void {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) this.settings = { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Settings>) };
    } catch {
      this.settings = DEFAULTS;
    }
    this.cdr.markForCheck();
  }

  set<K extends keyof Settings>(key: K, value: Settings[K]): void {
    this.settings = { ...this.settings, [key]: value };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
    this.cdr.markForCheck();
  }
}
