import { AsyncPipe, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonInput,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { map, Observable, tap } from 'rxjs';
import { ChatService } from '../../core/chat.service';
import { ChatMessage } from '../../core/models';

@Component({
  selector: 'app-chat-thread',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    DatePipe,
    ReactiveFormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonFooter,
    IonHeader,
    IonIcon,
    IonInput,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/inbox" />
        </ion-buttons>
        <ion-title>{{ title }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div #scroller>
        @for (message of messages$ | async; track message.id) {
          <div class="bubble" [class.mine]="message.from === 'me'" data-testid="chat-bubble">
            <p>{{ message.text }}</p>
            <span class="stamp">
              {{ message.sentAt | date: 'HH:mm' }}
              @if (message.from === 'me') {
                @switch (message.state) {
                  @case ('sending') {
                    <ion-icon name="time-outline" aria-label="Sending" data-testid="tick-sending" />
                  }
                  @case ('sent') {
                    <ion-icon name="checkmark-circle-outline" aria-label="Sent" data-testid="tick-sent" />
                  }
                  @default {
                    <ion-icon
                      name="checkmark-done-outline"
                      aria-label="Delivered"
                      data-testid="tick-delivered"
                    />
                  }
                }
              }
            </span>
          </div>
        }
        @if ((chat.typingIn$ | async) === id) {
          <div class="bubble typing" data-testid="typing-indicator">
            <span></span><span></span><span></span>
          </div>
        }
      </div>
    </ion-content>
    <ion-footer>
      <ion-toolbar>
        <!-- Native submit: this form has no formGroup directive, so ngSubmit never fires. -->
        <form class="composer" (submit)="$event.preventDefault(); send()">
          <ion-button
            fill="clear"
            size="small"
            disabled
            title="Attachments are not part of this demo"
            aria-label="Attach (disabled in demo)"
          >
            <ion-icon slot="icon-only" name="attach-outline" aria-hidden="true" />
          </ion-button>
          <ion-input
            [formControl]="draft"
            placeholder="Write a message"
            fill="outline"
            data-testid="chat-input"
            aria-label="Message"
          />
          <ion-button type="submit" [disabled]="draft.invalid" data-testid="chat-send-btn">
            <ion-icon slot="icon-only" name="send-outline" aria-hidden="true" />
          </ion-button>
        </form>
      </ion-toolbar>
    </ion-footer>
  `,
  styles: `
    .bubble {
      max-width: 78%;
      width: fit-content;
      margin: 0 0 10px;
      padding: 9px 12px;
      border: 1px solid var(--gc-border);
      border-radius: 14px 14px 14px 4px;
      background: var(--gc-surface);
    }
    .bubble.mine {
      margin-left: auto;
      border-radius: 14px 14px 4px 14px;
      background: #0d3a34;
      border-color: #134e42;
    }
    .bubble p {
      margin: 0;
      font-size: 14px;
    }
    .stamp {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 4px;
      margin-top: 3px;
      font-size: 11px;
      color: var(--gc-muted);
    }
    .stamp ion-icon {
      font-size: 14px;
      color: var(--ion-color-primary);
    }
    .typing {
      display: flex;
      gap: 4px;
      padding: 12px 14px;
    }
    .typing span {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--gc-muted);
      animation: blink 1s infinite;
    }
    .typing span:nth-child(2) {
      animation-delay: 0.2s;
    }
    .typing span:nth-child(3) {
      animation-delay: 0.4s;
    }
    @keyframes blink {
      0%, 80%, 100% { opacity: 0.3; }
      40% { opacity: 1; }
    }
    .composer {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 10px;
    }
    .composer ion-input {
      flex: 1;
    }
  `,
})
export class ChatThreadPage implements OnInit {
  readonly chat = inject(ChatService);
  readonly id = inject(ActivatedRoute).snapshot.paramMap.get('threadId') ?? '';

  @ViewChild('scroller') private scroller?: ElementRef<HTMLElement>;
  @ViewChild(IonContent) private content?: IonContent;

  title = 'Conversation';
  readonly draft = new FormControl('', { nonNullable: true, validators: [Validators.required] });

  readonly messages$: Observable<ChatMessage[]> = this.chat.messagesFor(this.id).pipe(
    tap(() => setTimeout(() => void this.content?.scrollToBottom(200), 50)),
  );

  async ngOnInit(): Promise<void> {
    await this.chat.load();
    this.title = this.chat.conversation(this.id)?.professionalName ?? 'Conversation';
    await this.chat.markRead(this.id);
  }

  send(): void {
    const text = this.draft.value.trim();
    if (!text) return;
    this.draft.reset();
    void this.chat.send(this.id, text);
  }
}
