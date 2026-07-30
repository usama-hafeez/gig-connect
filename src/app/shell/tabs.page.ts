import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  IonBadge,
  IonIcon,
  IonLabel,
  IonTabBar,
  IonTabButton,
  IonTabs,
} from '@ionic/angular/standalone';
import { ChatService } from '../core/chat.service';

@Component({
  selector: 'app-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AsyncPipe, IonTabs, IonTabBar, IonTabButton, IonBadge, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="home" data-testid="tab-home">
          <ion-icon name="home-outline" aria-hidden="true" />
          <ion-label>Home</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="discover" data-testid="tab-discover">
          <ion-icon name="compass-outline" aria-hidden="true" />
          <ion-label>Discover</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="bookings" data-testid="tab-bookings">
          <ion-icon name="calendar-outline" aria-hidden="true" />
          <ion-label>Bookings</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="inbox" data-testid="tab-inbox">
          <ion-icon name="chatbubbles-outline" aria-hidden="true" />
          <ion-label>Inbox</ion-label>
          @if (((chat.unreadCount$ | async) ?? 0) > 0) {
            <ion-badge color="primary">{{ chat.unreadCount$ | async }}</ion-badge>
          }
        </ion-tab-button>
        <ion-tab-button tab="account" data-testid="tab-account">
          <ion-icon name="person-circle-outline" aria-hidden="true" />
          <ion-label>Account</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class TabsPage {
  readonly chat = inject(ChatService);

  constructor() {
    void this.chat.load(); // badge needs the unread count before Inbox opens
  }
}
