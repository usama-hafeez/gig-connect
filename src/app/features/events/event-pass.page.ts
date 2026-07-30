import { DatePipe } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  OnInit,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { EventsService } from '../../core/events.service';
import { DemoEvent } from '../../core/models';

@Component({
  selector: 'app-event-pass',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button [defaultHref]="'/tabs/events/' + id" />
        </ion-buttons>
        <ion-title>Entry pass</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div class="pass" data-testid="event-pass">
        <h2>{{ event?.name }}</h2>
        <p class="meta">{{ event?.date | date: 'EEEE d MMMM y' }} · {{ event?.venue }}</p>
        <canvas #qr width="210" height="210" aria-label="Decorative demo pattern"></canvas>
        <p class="code">{{ passCode }}</p>
        <p class="warn" data-testid="pass-disclaimer">
          Demo pass — this pattern is decorative, not a scannable QR code.
        </p>
      </div>
    </ion-content>
  `,
  styles: `
    .pass {
      display: grid;
      justify-items: center;
      gap: 8px;
      max-width: 320px;
      margin: 24px auto;
      padding: 24px;
      border: 1px solid var(--gc-border);
      border-radius: 14px;
      background: var(--gc-surface);
      text-align: center;
    }
    .pass h2 {
      margin: 0;
      font-size: 18px;
    }
    .meta {
      margin: 0;
      font-size: 13px;
      color: var(--gc-muted);
    }
    canvas {
      margin: 12px 0 4px;
      border-radius: 8px;
      background: #fff;
    }
    .code {
      margin: 0;
      font-family: monospace;
      letter-spacing: 2px;
      color: var(--gc-muted);
    }
    .warn {
      margin: 6px 0 0;
      font-size: 12px;
      color: var(--gc-warn);
    }
  `,
})
export class EventPassPage implements OnInit, AfterViewInit {
  readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';
  private readonly events = inject(EventsService);
  private readonly cdr = inject(ChangeDetectorRef);

  @ViewChild('qr') private canvas?: ElementRef<HTMLCanvasElement>;

  event: DemoEvent | undefined;

  get passCode(): string {
    return `DEMO-${this.id.replace(/[^a-z0-9]/gi, '').slice(-6).toUpperCase()}`;
  }

  async ngOnInit(): Promise<void> {
    await this.events.load();
    this.event = this.events.byId(this.id);
    this.cdr.markForCheck();
    this.draw();
  }

  ngAfterViewInit(): void {
    this.draw();
  }

  /**
   * Draws a deterministic QR-looking pattern from the event id. Deliberately
   * NOT a real QR code: a scannable code would imply a working ticket.
   */
  private draw(): void {
    const canvas = this.canvas?.nativeElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const cells = 21;
    const size = canvas.width / cells;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#0b1220';
    let seed = 0;
    for (const ch of this.id) seed = (seed * 31 + ch.charCodeAt(0)) | 0;
    const next = () => {
      seed = (seed * 1103515245 + 12345) | 0;
      return (seed >>> 16) & 1;
    };
    for (let y = 0; y < cells; y++) {
      for (let x = 0; x < cells; x++) {
        if (next()) ctx.fillRect(x * size, y * size, size - 1, size - 1);
      }
    }
    // Corner squares so it reads as "a code" at a glance.
    for (const [cx, cy] of [
      [0, 0],
      [cells - 7, 0],
      [0, cells - 7],
    ]) {
      ctx.fillStyle = '#0b1220';
      ctx.fillRect(cx * size, cy * size, size * 7, size * 7);
      ctx.fillStyle = '#fff';
      ctx.fillRect((cx + 1) * size, (cy + 1) * size, size * 5, size * 5);
      ctx.fillStyle = '#0b1220';
      ctx.fillRect((cx + 2) * size, (cy + 2) * size, size * 3, size * 3);
    }
  }
}
