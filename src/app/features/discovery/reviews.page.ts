import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { ProfessionalsService } from '../../core/professionals.service';
import { reviewsFor, SeededReview } from './reviews-data';

@Component({
  selector: 'app-reviews',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonBackButton, IonButtons, IonContent, IonHeader, IonIcon, IonTitle, IonToolbar],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button [defaultHref]="'/tabs/discover/pro/' + id" />
        </ion-buttons>
        <ion-title>{{ title }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      @for (review of reviews; track review.id) {
        <article class="review" data-testid="review-row">
          <p class="stars">
            <ion-icon name="star" aria-hidden="true" />
            {{ review.stars }} · {{ review.author }} · {{ review.monthsAgo }}mo ago
          </p>
          <p>{{ review.text }}</p>
        </article>
      } @empty {
        <p class="empty">No reviews yet.</p>
      }
    </ion-content>
  `,
  styles: `
    .review {
      padding: 10px 12px;
      margin-bottom: 10px;
      border: 1px solid var(--gc-border);
      border-radius: var(--gc-radius);
      background: var(--gc-surface);
    }
    .review p {
      margin: 0;
      font-size: 14px;
    }
    .stars {
      color: var(--gc-muted);
      font-size: 13px;
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .stars ion-icon {
      color: var(--gc-warn);
    }
    .empty {
      text-align: center;
      color: var(--gc-muted);
      padding: 32px 0;
    }
  `,
})
export class ReviewsPage implements OnInit {
  readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';
  private readonly professionals = inject(ProfessionalsService);
  private readonly cdr = inject(ChangeDetectorRef);

  title = 'Reviews';
  reviews: SeededReview[] = [];

  async ngOnInit(): Promise<void> {
    const pro = await this.professionals.byId(this.id);
    if (pro) {
      this.title = `Reviews — ${pro.name}`;
      this.reviews = reviewsFor(pro.id, pro.reviewsCount);
    }
    this.cdr.markForCheck();
  }
}
