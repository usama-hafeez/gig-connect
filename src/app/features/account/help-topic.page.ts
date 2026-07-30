import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { HELP_TOPICS } from '../../core/seed';

@Component({
  selector: 'app-help-topic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/account/help" />
        </ion-buttons>
        <ion-title>{{ topic?.title ?? 'Help' }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      @for (faq of topic?.faqs; track faq.q) {
        <details class="faq" data-testid="faq-item">
          <summary>{{ faq.q }}</summary>
          <p>{{ faq.a }}</p>
        </details>
      } @empty {
        <p>Topic not found.</p>
      }
    </ion-content>
  `,
  styles: `
    .faq {
      margin-bottom: 10px;
      padding: 12px 14px;
      border: 1px solid var(--gc-border);
      border-radius: var(--gc-radius);
      background: var(--gc-surface);
    }
    summary {
      cursor: pointer;
      font-weight: 600;
      font-size: 14px;
    }
    .faq p {
      margin: 10px 0 0;
      font-size: 14px;
      color: var(--gc-muted);
    }
  `,
})
export class HelpTopicPage {
  private readonly topicId = inject(ActivatedRoute).snapshot.paramMap.get('topicId') ?? '';
  readonly topic = HELP_TOPICS.find((t) => t.id === this.topicId);
}
