import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { ChatService } from '../../core/chat.service';
import { FavouritesService } from '../../core/favourites.service';
import { Professional } from '../../core/models';
import { ProfessionalsService } from '../../core/professionals.service';
import { reviewsFor, SeededReview } from './reviews-data';

@Component({
  selector: 'app-professional-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    RouterLink,
    IonBackButton,
    IonButton,
    IonButtons,
    IonChip,
    IonContent,
    IonHeader,
    IonIcon,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/discover" />
        </ion-buttons>
        <ion-title>Profile</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="toggleFavourite()" data-testid="fav-btn" aria-label="Save to favourites">
            <ion-icon
              slot="icon-only"
              [name]="(isFavourite$ | async) ? 'heart' : 'heart-outline'"
              aria-hidden="true"
            />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      @if (pro; as p) {
        <header class="head">
          <span class="avatar">{{ initials(p.name) }}</span>
          <div>
            <h2 data-testid="pro-name">{{ p.name }}</h2>
            <p class="meta">{{ p.category }} · {{ p.area }} · £{{ p.hourlyRate }}/h</p>
            <p class="meta">
              <ion-icon name="star" aria-hidden="true" />
              {{ p.rating }} ({{ p.reviewsCount }} reviews)
            </p>
          </div>
        </header>

        <p class="bio">{{ p.bio }}</p>

        <h3>Skills</h3>
        <div class="chips">
          @for (skill of p.skills; track skill) {
            <ion-chip [outline]="true">{{ skill }}</ion-chip>
          }
        </div>

        <h3>Availability</h3>
        <div class="chips">
          @for (day of p.availability; track day) {
            <ion-chip [outline]="true">{{ day.toUpperCase() }}</ion-chip>
          }
        </div>

        <h3>Recent reviews</h3>
        @for (review of previewReviews; track review.id) {
          <article class="review">
            <p class="stars"><ion-icon name="star" aria-hidden="true" /> {{ review.stars }} · {{ review.author }}</p>
            <p>{{ review.text }}</p>
          </article>
        }
        <ion-button
          fill="clear"
          size="small"
          [routerLink]="['/tabs/discover/pro', p.id, 'reviews']"
          data-testid="all-reviews-btn"
        >
          All {{ p.reviewsCount }} reviews
        </ion-button>

        <div class="actions">
          <ion-button expand="block" (click)="book()" data-testid="profile-book-btn">
            Book {{ p.name.split(' ')[0] }}
          </ion-button>
          <ion-button expand="block" fill="outline" (click)="message()" data-testid="message-btn">
            <ion-icon slot="start" name="chatbubbles-outline" aria-hidden="true" />
            Message
          </ion-button>
        </div>
      } @else {
        <p>Loading profile…</p>
      }
    </ion-content>
  `,
  styles: `
    .head {
      display: flex;
      gap: 14px;
      align-items: center;
      margin-bottom: var(--gc-gap);
    }
    .head h2 {
      margin: 0;
    }
    .avatar {
      display: grid;
      place-items: center;
      width: 56px;
      height: 56px;
      flex-shrink: 0;
      border-radius: 50%;
      background: var(--ion-color-primary);
      color: #fff;
      font-weight: 700;
      font-size: 18px;
    }
    .meta {
      margin: 3px 0 0;
      font-size: 13px;
      color: var(--gc-muted);
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .meta ion-icon {
      color: var(--gc-warn);
    }
    .bio {
      color: var(--gc-muted);
      margin-bottom: var(--gc-gap);
    }
    h3 {
      font-size: 15px;
      margin: var(--gc-gap) 0 8px;
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .review {
      padding: 10px 12px;
      margin-bottom: 8px;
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
    .actions {
      display: grid;
      gap: 8px;
      margin: var(--gc-gap) 0;
    }
  `,
})
export class ProfessionalDetailPage implements OnInit {
  private readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';
  private readonly professionals = inject(ProfessionalsService);
  private readonly favourites = inject(FavouritesService);
  private readonly chat = inject(ChatService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  pro: Professional | undefined;
  previewReviews: SeededReview[] = [];
  readonly isFavourite$ = this.favourites.isFavourite$(this.id);

  async ngOnInit(): Promise<void> {
    await this.favourites.load();
    this.pro = await this.professionals.byId(this.id);
    if (this.pro) this.previewReviews = reviewsFor(this.pro.id, this.pro.reviewsCount).slice(0, 2);
    this.cdr.markForCheck();
  }

  toggleFavourite(): void {
    void this.favourites.toggle(this.id);
  }

  book(): void {
    void this.router.navigate(['/tabs/book', this.id]);
  }

  async message(): Promise<void> {
    if (!this.pro) return;
    const conv = await this.chat.ensureConversation(this.pro);
    await this.router.navigate(['/tabs/inbox', conv.id]);
  }

  initials(name: string): string {
    return name
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('');
  }
}
