import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  IonIcon,
  IonLabel,
  IonTabBar,
  IonTabButton,
  IonTabs,
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="discover">
          <ion-icon name="compass-outline" aria-hidden="true" />
          <ion-label>Discover</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="bookings">
          <ion-icon name="calendar-outline" aria-hidden="true" />
          <ion-label>Bookings</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="scores">
          <ion-icon name="speedometer-outline" aria-hidden="true" />
          <ion-label>Scores</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class TabsPage {}
