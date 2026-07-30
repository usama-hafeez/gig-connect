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
import { AddressesService } from '../../core/addresses.service';
import { SavedAddress } from '../../core/models';

@Component({
  selector: 'app-addresses',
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
        <ion-title>Addresses</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="add()" data-testid="add-address-btn">
            <ion-icon slot="start" name="add-outline" aria-hidden="true" />
            Add
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <ion-list>
        @for (address of addresses.addresses$ | async; track address.id) {
          <ion-item [attr.data-testid]="'addr-' + address.id">
            <ion-icon slot="start" name="location-outline" aria-hidden="true" />
            <ion-label>
              <h2>
                {{ address.label }}
                @if (address.isDefault) {
                  <ion-note>· default</ion-note>
                }
              </h2>
              <p>{{ address.line1 }}, {{ address.area }}, {{ address.postcode }}</p>
            </ion-label>
            <ion-button fill="clear" slot="end" (click)="edit(address)" aria-label="Edit address">
              <ion-icon slot="icon-only" name="create-outline" aria-hidden="true" />
            </ion-button>
            @if (!address.isDefault) {
              <ion-button fill="clear" slot="end" (click)="makeDefault(address)">Set default</ion-button>
            }
          </ion-item>
        } @empty {
          <p class="empty">No saved addresses.</p>
        }
      </ion-list>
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
  `,
})
export class AddressesPage implements OnInit {
  readonly addresses = inject(AddressesService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    void this.addresses.load();
  }

  add(): void {
    void this.router.navigate(['/tabs/account/addresses/edit']);
  }

  edit(address: SavedAddress): void {
    void this.router.navigate(['/tabs/account/addresses/edit'], { queryParams: { id: address.id } });
  }

  makeDefault(address: SavedAddress): void {
    void this.addresses.setDefault(address.id);
  }
}
