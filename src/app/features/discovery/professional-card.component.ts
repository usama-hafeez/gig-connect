import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular/standalone';
import { ProfessionalWithDistance } from './filters';

@Component({
  selector: 'app-professional-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonButton, IonIcon],
  template: `
    <article
      class="card"
      [class.gc-card-active]="selected"
      (click)="cardSelected.emit(professional.id)"
      [attr.data-testid]="'pro-card-' + professional.id"
    >
      <div class="avatar" aria-hidden="true">{{ initials }}</div>
      <div class="body">
        <h3>{{ professional.name }}</h3>
        <p class="meta">
          {{ professional.category }} · {{ professional.area }}
          @if (professional.distanceKm !== undefined) {
            · {{ professional.distanceKm }} km away
          }
        </p>
        <p class="meta">
          <ion-icon name="star" aria-hidden="true" />
          {{ professional.rating }} ({{ professional.reviewsCount }})
          · £{{ professional.hourlyRate }}/h
        </p>
      </div>
      <ion-button
        size="small"
        (click)="$event.stopPropagation(); book.emit(professional.id)"
        [attr.data-testid]="'book-btn-' + professional.id"
      >
        Book
      </ion-button>
    </article>
  `,
  styles: `
    .card {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      margin: 6px 16px;
      border: 1px solid var(--gc-border);
      border-radius: var(--gc-radius);
      background: var(--gc-surface);
      cursor: pointer;
    }
    .avatar {
      display: grid;
      place-items: center;
      width: 44px;
      height: 44px;
      flex-shrink: 0;
      border-radius: 50%;
      background: var(--ion-color-primary);
      color: #fff;
      font-weight: 600;
    }
    .body {
      flex: 1;
      min-width: 0;
    }
    h3 {
      margin: 0;
      font-size: 15px;
    }
    .meta {
      margin: 2px 0 0;
      font-size: 13px;
      color: var(--gc-muted);
      display: flex;
      align-items: center;
      gap: 4px;
    }
    ion-icon {
      color: var(--gc-warn);
    }
  `,
})
export class ProfessionalCardComponent {
  @Input({ required: true }) professional!: ProfessionalWithDistance;
  @Input() selected = false;
  @Output() cardSelected = new EventEmitter<string>();
  @Output() book = new EventEmitter<string>();

  get initials(): string {
    return this.professional.name
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('');
  }
}
