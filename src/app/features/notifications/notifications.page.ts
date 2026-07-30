import { AsyncPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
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
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { AppNotification, NotificationKind } from '../../core/models';
import { NotificationsService } from '../../core/notifications.service';

const KIND_ICONS: Record<NotificationKind, string> = {
  booking: 'calendar-outline',
  payment: 'card-outline',
  message: 'chatbubbles-outline',
  promo: 'pricetag-outline',
  system: 'information-circle-outline',
};

@Component({
  selector: 'app-notifications',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    DatePipe,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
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
          <ion-back-button defaultHref="/tabs/home" />
        </ion-buttons>
        <ion-title>Notifications</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="markAll()" data-testid="mark-all-btn">Mark all read</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <ion-list>
        @for (n of notifications.notifications$ | async; track n.id) {
          <ion-item
            button
            [class.unread]="!n.read"
            (click)="read(n)"
            [attr.data-testid]="'ntf-' + n.id"
          >
            <ion-icon slot="start" [name]="icon(n)" aria-hidden="true" />
            <ion-label>
              <h2>{{ n.title }}</h2>
              <p>{{ n.body }}</p>
              <p class="when">{{ n.at | date: 'EEE d MMM, HH:mm' }}</p>
            </ion-label>
            @if (!n.read) {
              <span class="dot" slot="end" aria-label="Unread"></span>
            }
          </ion-item>
        } @empty {
          <p class="empty">Nothing here yet.</p>
        }
      </ion-list>
      <p class="note">
        These are in-app notifications. Real push notifications need a push server, which this
        demo intentionally does not have.
      </p>
    </ion-content>
  `,
  styles: `
    ion-item.unread {
      --background: var(--gc-surface);
    }
    ion-item ion-icon {
      color: var(--ion-color-primary);
    }
    .when {
      font-size: 12px;
      color: var(--gc-muted);
    }
    .dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: var(--ion-color-primary);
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
export class NotificationsPage implements OnInit {
  readonly notifications = inject(NotificationsService);

  ngOnInit(): void {
    void this.notifications.load();
  }

  read(n: AppNotification): void {
    void this.notifications.markRead(n.id);
  }

  markAll(): void {
    void this.notifications.markAllRead();
  }

  icon(n: AppNotification): string {
    return KIND_ICONS[n.kind];
  }
}
