import { Injectable } from '@angular/core';
import { BehaviorSubject, map, Observable } from 'rxjs';
import { nextState, replyFor } from './chat-sim';
import { idbEnsureSeeded, idbGetAll, idbPut, STORES } from './db';
import { ChatMessage, Conversation, Professional } from './models';
import { buildSeedConversations, buildSeedProfessionals } from './seed';

/**
 * Mocked messaging module. Conversations and messages live in IndexedDB
 * (local-first, so the inbox works offline); the professional's side is a
 * simulator: typing indicator, then a deterministic reply.
 */
@Injectable({ providedIn: 'root' })
export class ChatService {
  readonly conversations$ = new BehaviorSubject<Conversation[]>([]);
  readonly typingIn$ = new BehaviorSubject<string | null>(null);
  readonly unreadCount$ = this.conversations$.pipe(
    map((list) => list.reduce((sum, c) => sum + c.unread, 0)),
  );

  private readonly messages = new BehaviorSubject<ChatMessage[]>([]);
  private loadPromise: Promise<void> | null = null;

  /** Idempotent; concurrent callers all await the same first load. */
  load(): Promise<void> {
    this.loadPromise ??= this.doLoad();
    return this.loadPromise;
  }

  private async doLoad(): Promise<void> {
    const seed = buildSeedConversations(buildSeedProfessionals());
    await idbEnsureSeeded('seeded-conversations', STORES.conversations, () => seed.conversations);
    await idbEnsureSeeded('seeded-messages', STORES.messages, () => seed.messages);
    this.conversations$.next(this.sort(await idbGetAll<Conversation>(STORES.conversations)));
    this.messages.next(await idbGetAll<ChatMessage>(STORES.messages));
  }

  messagesFor(conversationId: string): Observable<ChatMessage[]> {
    return this.messages.pipe(
      map((all) =>
        all
          .filter((m) => m.conversationId === conversationId)
          .sort((a, b) => a.sentAt.localeCompare(b.sentAt)),
      ),
    );
  }

  conversation(id: string): Conversation | undefined {
    return this.conversations$.value.find((c) => c.id === id);
  }

  /** Open (or create) the thread for a professional, e.g. from their profile. */
  async ensureConversation(pro: Professional): Promise<Conversation> {
    await this.load();
    const existing = this.conversations$.value.find((c) => c.professionalId === pro.id);
    if (existing) return existing;
    const conv: Conversation = {
      id: `conv-${crypto.randomUUID()}`,
      professionalId: pro.id,
      professionalName: pro.name,
      category: pro.category,
      lastMessage: '',
      lastAt: new Date().toISOString(),
      unread: 0,
    };
    await this.upsertConversation(conv);
    return conv;
  }

  async send(conversationId: string, text: string): Promise<void> {
    const message: ChatMessage = {
      id: `msg-${crypto.randomUUID()}`,
      conversationId,
      from: 'me',
      text,
      sentAt: new Date().toISOString(),
      state: 'sending',
    };
    await this.upsertMessage(message);
    await this.touchConversation(conversationId, text, 0);

    // Walk the delivery ticks, then simulate the professional replying.
    setTimeout(() => void this.advance(message.id), 350);
    setTimeout(() => void this.advance(message.id), 900);
    setTimeout(() => this.typingIn$.next(conversationId), 1600);
    setTimeout(() => void this.deliverReply(conversationId, replyFor(text)), 3200);
  }

  async markRead(conversationId: string): Promise<void> {
    const conv = this.conversation(conversationId);
    if (conv && conv.unread > 0) await this.upsertConversation({ ...conv, unread: 0 });
  }

  private async deliverReply(conversationId: string, text: string): Promise<void> {
    if (this.typingIn$.value === conversationId) this.typingIn$.next(null);
    await this.upsertMessage({
      id: `msg-${crypto.randomUUID()}`,
      conversationId,
      from: 'them',
      text,
      sentAt: new Date().toISOString(),
      state: 'delivered',
    });
    await this.touchConversation(conversationId, text, 0);
  }

  private async advance(messageId: string): Promise<void> {
    const found = this.messages.value.find((m) => m.id === messageId);
    if (found) await this.upsertMessage({ ...found, state: nextState(found.state) });
  }

  private async touchConversation(id: string, lastMessage: string, unreadDelta: number): Promise<void> {
    const conv = this.conversation(id);
    if (!conv) return;
    await this.upsertConversation({
      ...conv,
      lastMessage,
      lastAt: new Date().toISOString(),
      unread: conv.unread + unreadDelta,
    });
  }

  private async upsertMessage(message: ChatMessage): Promise<void> {
    await idbPut(STORES.messages, message);
    const rest = this.messages.value.filter((m) => m.id !== message.id);
    this.messages.next([...rest, message]);
  }

  private async upsertConversation(conv: Conversation): Promise<void> {
    await idbPut(STORES.conversations, conv);
    const rest = this.conversations$.value.filter((c) => c.id !== conv.id);
    this.conversations$.next(this.sort([...rest, conv]));
  }

  private sort(list: Conversation[]): Conversation[] {
    return [...list].sort((a, b) => b.lastAt.localeCompare(a.lastAt));
  }
}
