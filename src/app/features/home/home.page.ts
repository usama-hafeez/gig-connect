import { AsyncPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { combineLatest, map, Observable } from 'rxjs';
import { BookingsService } from '../../core/bookings.service';
import { Booking, Professional } from '../../core/models';
import { NotificationsService } from '../../core/notifications.service';
import { ProfessionalsService } from '../../core/professionals.service';
import { ProfileService } from '../../core/profile.service';
import { OFFERS } from '../../core/seed';

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    DatePipe,
    RouterLink,
    IonBadge,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>GigConnect</ion-title>
        <ion-buttons slot="end">
          <ion-button routerLink="/tabs/notifications" data-testid="bell-btn" aria-label="Notifications">
            <ion-icon slot="icon-only" name="notifications-outline" aria-hidden="true" />
            @if (((notifications.unreadCount$ | async) ?? 0) > 0) {
              <ion-badge class="bell-badge" color="primary">
                {{ notifications.unreadCount$ | async }}
              </ion-badge>
            }
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <h2 class="greeting" data-testid="greeting">Hello, {{ firstName$ | async }}</h2>
      <p class="sub">What do you need done?</p>

      @if (nextBooking$ | async; as booking) {
        <section class="card next" [routerLink]="['/tabs/bookings', booking.id]" data-testid="next-booking">
          <ion-icon name="calendar-outline" aria-hidden="true" />
          <div>
            <h3>Next: {{ booking.professionalName }}</h3>
            <p>{{ booking.category }} · {{ booking.date | date: 'EEE d MMM' }} at {{ booking.slot }}</p>
          </div>
          <ion-icon name="chevron-forward-outline" aria-hidden="true" />
        </section>
      }

      <section class="shortcuts">
        <a class="shortcut" routerLink="/tabs/discover" data-testid="shortcut-discover">
          <ion-icon name="compass-outline" aria-hidden="true" /><span>Discover</span>
        </a>
        <a class="shortcut" routerLink="/tabs/events" data-testid="shortcut-events">
          <ion-icon name="ticket-outline" aria-hidden="true" /><span>Events</span>
        </a>
        <a class="shortcut" routerLink="/tabs/account/wallet">
          <ion-icon name="wallet-outline" aria-hidden="true" /><span>Wallet</span>
        </a>
        <a class="shortcut" routerLink="/tabs/account/favourites">
          <ion-icon name="heart-outline" aria-hidden="true" /><span>Saved</span>
        </a>
      </section>

      <section class="card offer" routerLink="/tabs/account/offers" data-testid="offer-banner">
        <ion-icon name="pricetag-outline" aria-hidden="true" />
        <div>
          <h3>{{ offer.title }}</h3>
          <p>Use code {{ offer.code }} — see all offers</p>
        </div>
      </section>

      <h3 class="section-title">Suggested for you</h3>
      <div class="suggestions">
        @for (pro of suggested$ | async; track pro.id) {
          <button class="pro" (click)="openPro(pro.id)" [attr.data-testid]="'suggested-' + pro.id">
            <span class="avatar">{{ initials(pro.name) }}</span>
            <span class="name">{{ pro.name }}</span>
            <span class="meta">{{ pro.category }}</span>
            <span class="meta"><ion-icon name="star" aria-hidden="true" /> {{ pro.rating }}</span>
          </button>
        }
      </div>
    </ion-content>
  `,
  styles: `
    .greeting {
      margin: 8px 0 0;
    }
    .sub {
      margin: 2px 0 16px;
      color: var(--gc-muted);
    }
    .card {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 14px;
      margin-bottom: var(--gc-gap);
      border: 1px solid var(--gc-border);
      border-radius: var(--gc-radius);
      background: var(--gc-surface);
      cursor: pointer;
    }
    .card h3 {
      margin: 0;
      font-size: 15px;
    }
    .card p {
      margin: 2px 0 0;
      font-size: 13px;
      color: var(--gc-muted);
    }
    .card > ion-icon {
      font-size: 22px;
      color: var(--ion-color-primary);
      flex-shrink: 0;
    }
    .next div {
      flex: 1;
    }
    .shortcuts {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-bottom: var(--gc-gap);
    }
    .shortcut {
      display: grid;
      place-items: center;
      gap: 6px;
      padding: 14px 4px;
      border: 1px solid var(--gc-border);
      border-radius: var(--gc-radius);
      background: var(--gc-surface);
      color: inherit;
      text-decoration: none;
      font-size: 12px;
      cursor: pointer;
    }
    .shortcut ion-icon {
      font-size: 22px;
      color: var(--ion-color-primary);
    }
    .section-title {
      margin: 4px 0 10px;
      font-size: 15px;
    }
    .suggestions {
      display: flex;
      gap: 10px;
      overflow-x: auto;
      padding-bottom: 8px;
    }
    .pro {
      display: grid;
      justify-items: start;
      gap: 3px;
      min-width: 132px;
      padding: 12px;
      border: 1px solid var(--gc-border);
      border-radius: var(--gc-radius);
      background: var(--gc-surface);
      color: inherit;
      text-align: left;
      font: inherit;
      cursor: pointer;
    }
    .avatar {
      display: grid;
      place-items: center;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--ion-color-primary);
      color: #fff;
      font-weight: 600;
      font-size: 13px;
      margin-bottom: 4px;
    }
    .name {
      font-size: 13px;
      font-weight: 600;
    }
    .meta {
      font-size: 12px;
      color: var(--gc-muted);
      display: inline-flex;
      align-items: center;
      gap: 3px;
    }
    .meta ion-icon {
      color: var(--gc-warn);
    }
    .bell-badge {
      position: absolute;
      top: 2px;
      right: 0;
      font-size: 10px;
      --padding-start: 5px;
      --padding-end: 5px;
    }
  `,
})
export class HomePage implements OnInit {
  readonly notifications = inject(NotificationsService);
  private readonly profile = inject(ProfileService);
  private readonly bookings = inject(BookingsService);
  private readonly professionals = inject(ProfessionalsService);
  private readonly router = inject(Router);

  readonly offer = OFFERS[0];

  readonly firstName$ = this.profile.profile$.pipe(
    map((p) => p.fullName.split(' ')[0] || 'there'),
  );

  readonly nextBooking$: Observable<Booking | undefined> = this.bookings.bookings$.pipe(
    map((list) => {
      const today = new Date().toISOString().slice(0, 10);
      return list
        .filter((b) => ['requested', 'confirmed', 'queued'].includes(b.status) && b.date >= today)
        .sort((a, b) => a.date.localeCompare(b.date))[0];
    }),
  );

  readonly suggested$: Observable<Professional[]> = combineLatest([
    this.professionals.professionals$,
  ]).pipe(map(([pros]) => (pros ?? []).filter((p) => p.rating >= 4.4).slice(0, 8)));

  ngOnInit(): void {
    void this.profile.load();
    void this.bookings.load();
    void this.professionals.load();
    void this.notifications.load();
  }

  openPro(id: string): void {
    void this.router.navigate(['/tabs/discover/pro', id]);
  }

  initials(name: string): string {
    return name
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('');
  }
}
