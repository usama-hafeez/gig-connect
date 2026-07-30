import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { EventsService } from '../../core/events.service';
import { DemoEvent } from '../../core/models';

@Component({
  selector: 'app-event-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CurrencyPipe,
    DatePipe,
    RouterLink,
    IonBackButton,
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
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/events" />
        </ion-buttons>
        <ion-title>{{ event?.name ?? 'Event' }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      @if (event; as e) {
        <p class="meta" data-testid="event-meta">
          {{ e.date | date: 'EEEE d MMMM y' }} · {{ e.venue }}
        </p>
        <p class="desc">{{ e.description }}</p>

        <h3>Ticket tiers</h3>
        @for (tier of e.tiers; track tier.name) {
          <div class="tier" [attr.data-testid]="'tier-' + tier.name">
            <div>
              <h4>{{ tier.name }}</h4>
              <p>{{ tier.price / 100 | currency: 'GBP' }}</p>
            </div>
            <div class="sales">
              <span>{{ tier.sold }}/{{ tier.capacity }}</span>
              <progress [value]="tier.sold" [max]="tier.capacity"></progress>
            </div>
          </div>
        }

        <h3>Attendees ({{ e.attendees.length }} shown)</h3>
        <div class="attendees">
          @for (guest of e.attendees; track guest) {
            <span class="guest">{{ guest }}</span>
          } @empty {
            <p class="empty">No tickets sold yet.</p>
          }
        </div>

        <ion-button expand="block" [routerLink]="['/tabs/events', e.id, 'pass']" data-testid="view-pass-btn">
          <ion-icon slot="start" name="qr-code-outline" aria-hidden="true" />
          View entry pass
        </ion-button>
      } @else {
        <p>Event not found.</p>
      }
    </ion-content>
  `,
  styles: `
    .meta {
      color: var(--gc-muted);
      margin: 4px 0 8px;
    }
    .desc {
      color: var(--gc-muted);
      font-size: 14px;
      margin-bottom: var(--gc-gap);
    }
    h3 {
      font-size: 15px;
      margin: var(--gc-gap) 0 8px;
    }
    .tier {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 14px;
      margin-bottom: 8px;
      border: 1px solid var(--gc-border);
      border-radius: var(--gc-radius);
      background: var(--gc-surface);
    }
    .tier h4 {
      margin: 0;
      font-size: 14px;
    }
    .tier p {
      margin: 2px 0 0;
      font-size: 13px;
      color: var(--gc-muted);
    }
    .sales {
      display: grid;
      justify-items: end;
      gap: 4px;
      font-size: 13px;
      color: var(--gc-muted);
    }
    progress {
      width: 110px;
      height: 6px;
      accent-color: var(--ion-color-primary);
    }
    .attendees {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: var(--gc-gap);
    }
    .guest {
      padding: 4px 10px;
      border: 1px solid var(--gc-border);
      border-radius: 999px;
      background: var(--gc-surface);
      font-size: 13px;
      color: var(--gc-muted);
    }
    .empty {
      color: var(--gc-muted);
      font-size: 13px;
    }
  `,
})
export class EventDetailPage implements OnInit {
  private readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';
  private readonly events = inject(EventsService);
  private readonly cdr = inject(ChangeDetectorRef);

  event: DemoEvent | undefined;

  async ngOnInit(): Promise<void> {
    await this.events.load();
    this.event = this.events.byId(this.id);
    this.cdr.markForCheck();
  }
}
