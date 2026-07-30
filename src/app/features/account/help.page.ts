import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBackButton,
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
import { HELP_TOPICS } from '../../core/seed';

@Component({
  selector: 'app-help',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    IonBackButton,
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
          <ion-back-button defaultHref="/tabs/account" />
        </ion-buttons>
        <ion-title>Help centre</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <ion-list>
        @for (topic of topics; track topic.id) {
          <ion-item
            button
            [detail]="true"
            [routerLink]="['/tabs/account/help', topic.id]"
            [attr.data-testid]="'help-' + topic.id"
          >
            <ion-icon slot="start" name="help-circle-outline" aria-hidden="true" />
            <ion-label>
              <h2>{{ topic.title }}</h2>
              <p>{{ topic.faqs.length }} answers</p>
            </ion-label>
          </ion-item>
        }
      </ion-list>
    </ion-content>
  `,
  styles: `
    ion-item ion-icon {
      color: var(--ion-color-primary);
    }
  `,
})
export class HelpPage {
  readonly topics = HELP_TOPICS;
}
