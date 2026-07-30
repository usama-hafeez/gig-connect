import { AsyncPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonBadge,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { ChatService } from '../../core/chat.service';
import { Conversation } from '../../core/models';

@Component({
  selector: 'app-inbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    DatePipe,
    IonBadge,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Inbox</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      @if ((chat.conversations$ | async)?.length === 0) {
        <p class="empty" data-testid="inbox-empty">
          No conversations yet. Message a professional from their profile.
        </p>
      }
      <ion-list>
        @for (conv of chat.conversations$ | async; track conv.id) {
          <ion-item
            button
            [detail]="true"
            (click)="open(conv)"
            [attr.data-testid]="'conv-' + conv.id"
          >
            <span class="avatar" slot="start" aria-hidden="true">{{ initials(conv.professionalName) }}</span>
            <ion-label>
              <h2>{{ conv.professionalName }}</h2>
              <p>{{ conv.lastMessage || 'Start the conversation' }}</p>
            </ion-label>
            <div class="end" slot="end">
              <span class="when">{{ conv.lastAt | date: 'd MMM' }}</span>
              @if (conv.unread > 0) {
                <ion-badge color="primary" [attr.data-testid]="'unread-' + conv.id">
                  {{ conv.unread }}
                </ion-badge>
              }
            </div>
          </ion-item>
        }
      </ion-list>
    </ion-content>
  `,
  styles: `
    .empty {
      padding: 32px 24px;
      text-align: center;
      color: var(--gc-muted);
    }
    .avatar {
      display: grid;
      place-items: center;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: var(--ion-color-primary);
      color: #fff;
      font-weight: 600;
      font-size: 14px;
    }
    ion-label p {
      max-width: 230px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .end {
      display: grid;
      justify-items: end;
      gap: 4px;
    }
    .when {
      font-size: 12px;
      color: var(--gc-muted);
    }
  `,
})
export class InboxPage implements OnInit {
  readonly chat = inject(ChatService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    void this.chat.load();
  }

  open(conv: Conversation): void {
    void this.router.navigate(['/tabs/inbox', conv.id]);
  }

  initials(name: string): string {
    return name
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('');
  }
}
