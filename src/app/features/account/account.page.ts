import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { ProfileService } from '../../core/profile.service';

const SECTIONS: { icon: string; label: string; link: string; testid: string }[] = [
  { icon: 'create-outline', label: 'Edit profile', link: '/tabs/account/profile', testid: 'link-profile' },
  { icon: 'location-outline', label: 'Addresses', link: '/tabs/account/addresses', testid: 'link-addresses' },
  { icon: 'wallet-outline', label: 'Wallet', link: '/tabs/account/wallet', testid: 'link-wallet' },
  { icon: 'receipt-outline', label: 'Payment history', link: '/tabs/account/transactions', testid: 'link-transactions' },
  { icon: 'heart-outline', label: 'Saved professionals', link: '/tabs/account/favourites', testid: 'link-favourites' },
  { icon: 'ticket-outline', label: 'Your events', link: '/tabs/events', testid: 'link-events' },
  { icon: 'pricetag-outline', label: 'Offers', link: '/tabs/account/offers', testid: 'link-offers' },
  { icon: 'share-social-outline', label: 'Invite a friend', link: '/tabs/account/invite', testid: 'link-invite' },
  { icon: 'settings-outline', label: 'Settings', link: '/tabs/account/settings', testid: 'link-settings' },
  { icon: 'help-circle-outline', label: 'Help centre', link: '/tabs/account/help', testid: 'link-help' },
  { icon: 'chatbubbles-outline', label: 'Contact support', link: '/tabs/account/support', testid: 'link-support' },
  { icon: 'information-circle-outline', label: 'About this demo', link: '/tabs/account/about', testid: 'link-about' },
];

@Component({
  selector: 'app-account',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    RouterLink,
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
        <ion-title>Account</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      @if (profile.profile$ | async; as me) {
        <header class="me">
          <span class="avatar">{{ initials(me.fullName) }}</span>
          <div>
            <h2 data-testid="account-name">{{ me.fullName }}</h2>
            <p>{{ me.email }}</p>
            <p class="role">{{ me.role === 'professional' ? 'Professional account' : 'Client account' }}</p>
          </div>
        </header>
      }
      <ion-list>
        @for (section of sections; track section.link) {
          <ion-item button [detail]="true" [routerLink]="section.link" [attr.data-testid]="section.testid">
            <ion-icon slot="start" [name]="section.icon" aria-hidden="true" />
            <ion-label>{{ section.label }}</ion-label>
          </ion-item>
        }
      </ion-list>
    </ion-content>
  `,
  styles: `
    .me {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 20px 16px 12px;
    }
    .me h2 {
      margin: 0;
      font-size: 18px;
    }
    .me p {
      margin: 2px 0 0;
      font-size: 13px;
      color: var(--gc-muted);
    }
    .role {
      color: var(--ion-color-primary);
    }
    .avatar {
      display: grid;
      place-items: center;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: var(--ion-color-primary);
      color: #fff;
      font-weight: 700;
      font-size: 18px;
    }
    ion-item ion-icon {
      color: var(--ion-color-primary);
    }
  `,
})
export class AccountPage implements OnInit {
  readonly profile = inject(ProfileService);
  readonly sections = SECTIONS;

  ngOnInit(): void {
    void this.profile.load();
  }

  initials(name: string): string {
    return name
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('');
  }
}
