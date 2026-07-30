import { AsyncPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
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
  selector: 'app-events',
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
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/home" />
        </ion-buttons>
        <ion-title>Your events</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="create()" data-testid="new-event-btn">
            <ion-icon slot="start" name="add-outline" aria-hidden="true" />
            New
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <p class="intro">
        The professional-side ticketing module: tiers, sales and passes. Everything below is
        seeded demo data.
      </p>
      @for (event of events.events$ | async; track event.id) {
        <article class="card" (click)="open(event)" [attr.data-testid]="'event-' + event.id">
          <div class="date" aria-hidden="true">
            <span class="day">{{ event.date | date: 'd' }}</span>
            <span class="month">{{ event.date | date: 'MMM' }}</span>
          </div>
          <div class="body">
            <h3>{{ event.name }}</h3>
            <p>{{ event.venue }}</p>
            <p class="meta">
              <ion-icon name="ticket-outline" aria-hidden="true" />
              {{ sold(event) }}/{{ capacity(event) }} sold ·
              {{ event.tiers.length }} tier{{ event.tiers.length === 1 ? '' : 's' }}
            </p>
          </div>
          <ion-icon name="chevron-forward-outline" aria-hidden="true" />
        </article>
      } @empty {
        <p class="empty">No events yet — create one.</p>
      }
    </ion-content>
  `,
  styles: `
    .intro {
      color: var(--gc-muted);
      font-size: 13px;
      margin: 4px 0 var(--gc-gap);
    }
    .card {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 12px 14px;
      margin-bottom: 10px;
      border: 1px solid var(--gc-border);
      border-radius: var(--gc-radius);
      background: var(--gc-surface);
      cursor: pointer;
    }
    .date {
      display: grid;
      place-items: center;
      width: 52px;
      height: 52px;
      flex-shrink: 0;
      border-radius: var(--gc-radius);
      background: var(--gc-surface-raised);
      border: 1px solid var(--gc-border);
    }
    .day {
      font-size: 18px;
      font-weight: 700;
      line-height: 1;
    }
    .month {
      font-size: 11px;
      color: var(--gc-muted);
      text-transform: uppercase;
    }
    .body {
      flex: 1;
    }
    .body h3 {
      margin: 0;
      font-size: 15px;
    }
    .body p {
      margin: 2px 0 0;
      font-size: 13px;
      color: var(--gc-muted);
    }
    .meta {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .empty {
      text-align: center;
      color: var(--gc-muted);
      padding: 32px 0;
    }
  `,
})
export class EventsPage implements OnInit {
  readonly events = inject(EventsService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    void this.events.load();
  }

  open(event: DemoEvent): void {
    void this.router.navigate(['/tabs/events', event.id]);
  }

  create(): void {
    void this.router.navigate(['/tabs/events/new']);
  }

  sold(event: DemoEvent): number {
    return event.tiers.reduce((sum, t) => sum + t.sold, 0);
  }

  capacity(event: DemoEvent): number {
    return event.tiers.reduce((sum, t) => sum + t.capacity, 0);
  }
}
