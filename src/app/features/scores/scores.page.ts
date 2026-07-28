import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import {
  IonContent,
  IonHeader,
  IonNote,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';

interface Scores {
  measured: boolean;
  commit?: string;
  date?: string;
  runUrl?: string;
  categories?: Record<string, number>;
  metrics?: Record<string, number | null>;
  bundle?: { initialKb?: number };
}

const CATEGORY_LABELS: Record<string, string> = {
  performance: 'Performance',
  accessibility: 'Accessibility',
  'best-practices': 'Best practices',
  seo: 'SEO',
};

const METRIC_LABELS: Record<string, string> = {
  fcpMs: 'First Contentful Paint',
  lcpMs: 'Largest Contentful Paint',
  tbtMs: 'Total Blocking Time',
  siMs: 'Speed Index',
};

/**
 * Renders the Lighthouse results committed by CI, tied to the commit SHA
 * they were measured at. Nothing here is hand-typed: if CI has not run,
 * the page says so instead of showing numbers.
 */
@Component({
  selector: 'app-scores',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, IonContent, IonHeader, IonNote, IonTitle, IonToolbar],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Lighthouse scores</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      @if (scores === undefined) {
        <p>Loading…</p>
      } @else if (!scores || !scores.measured) {
        <p data-testid="scores-pending">
          No measured scores yet. The Lighthouse CI job writes this page's data on every push
          to main; it will appear after the first deploy.
        </p>
      } @else {
        <div class="grid" data-testid="scores-grid">
          @for (entry of categoryEntries(); track entry.key) {
            <div class="gauge" [class.good]="entry.value >= 0.9" [class.mid]="entry.value >= 0.5 && entry.value < 0.9">
              <span class="value">{{ entry.value * 100 | number: '1.0-0' }}</span>
              <span class="label">{{ entry.label }}</span>
            </div>
          }
        </div>
        <h2>Metrics</h2>
        <ul class="metrics">
          @for (metric of metricEntries(); track metric.key) {
            <li>{{ metric.label }}: {{ metric.value | number: '1.0-0' }} ms</li>
          }
          @if (scores.bundle?.initialKb) {
            <li>Initial bundle (transfer): {{ scores.bundle?.initialKb | number: '1.0-0' }} kB</li>
          }
        </ul>
        <ion-note>
          Measured at commit
          <code data-testid="scores-commit">{{ scores.commit?.slice(0, 7) }}</code>
          on {{ scores.date?.slice(0, 10) }} —
          <a [href]="scores.runUrl" target="_blank" rel="noopener">CI run</a>.
          Mobile emulation, this repo's scale; not comparable to any production system.
        </ion-note>
      }
    </ion-content>
  `,
  styles: `
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: 12px;
      margin-bottom: 16px;
    }
    .gauge {
      display: grid;
      place-items: center;
      gap: 4px;
      padding: 18px 8px;
      border-radius: 12px;
      border: 1px solid #7f1d1d;
      background: #2a1215;
      color: #fca5a5;
    }
    .gauge.mid {
      border-color: #713f12;
      background: #3a2b07;
      color: #fcd34d;
    }
    .gauge.good {
      border-color: #134e42;
      background: #062820;
      color: #6ee7b7;
    }
    .value {
      font-size: 32px;
      font-weight: 700;
    }
    .label {
      font-size: 13px;
    }
    .metrics {
      padding-left: 20px;
    }
  `,
})
export class ScoresPage implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);

  scores: Scores | null | undefined = undefined;

  async ngOnInit(): Promise<void> {
    try {
      // Relative to the deployed base href, works on Pages and locally.
      const response = await fetch('lighthouse/scores.json');
      this.scores = response.ok ? ((await response.json()) as Scores) : null;
    } catch {
      this.scores = null;
    }
    this.cdr.markForCheck();
  }

  categoryEntries(): { key: string; label: string; value: number }[] {
    return Object.entries(this.scores?.categories ?? {}).map(([key, value]) => ({
      key,
      label: CATEGORY_LABELS[key] ?? key,
      value,
    }));
  }

  metricEntries(): { key: string; label: string; value: number }[] {
    return Object.entries(this.scores?.metrics ?? {})
      .filter((entry): entry is [string, number] => typeof entry[1] === 'number')
      .map(([key, value]) => ({ key, label: METRIC_LABELS[key] ?? key, value }));
  }
}
