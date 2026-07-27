import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonIcon, IonToggle } from '@ionic/angular/standalone';
import { ConnectivityService } from '../core/connectivity.service';
import { SyncQueueService } from '../core/sync-queue.service';

/**
 * Always-visible strip: simulated-offline toggle (so reviewers never need
 * DevTools), connection state, queued-action count and sync activity.
 */
@Component({
  selector: 'app-offline-control',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AsyncPipe, IonIcon, IonToggle],
  template: `
    <div class="strip" [class.offline]="(connectivity.online$ | async) === false">
      @if (connectivity.online$ | async) {
        <span class="state" data-testid="net-state">
          <ion-icon name="wifi-outline" aria-hidden="true" /> Online
        </span>
      } @else {
        <span class="state" data-testid="net-state">
          <ion-icon name="cloud-offline-outline" aria-hidden="true" /> Offline
        </span>
      }

      @if (syncQueue.syncing$ | async) {
        <span class="queue" data-testid="sync-state">
          <ion-icon name="sync-outline" aria-hidden="true" /> Syncing…
        </span>
      } @else if (((syncQueue.queueLength$ | async) ?? 0) > 0) {
        <span class="queue" data-testid="sync-state">
          <ion-icon name="cloud-upload-outline" aria-hidden="true" />
          {{ syncQueue.queueLength$ | async }} queued
        </span>
      } @else {
        <span class="queue done" data-testid="sync-state">
          <ion-icon name="checkmark-circle-outline" aria-hidden="true" /> Synced
        </span>
      }

      <ion-toggle
        data-testid="offline-toggle"
        [checked]="connectivity.forcedOffline$ | async"
        (ionChange)="connectivity.setForcedOffline($event.detail.checked)"
        labelPlacement="start"
      >
        Simulate offline
      </ion-toggle>
    </div>
  `,
  styles: `
    .strip {
      display: flex;
      align-items: center;
      gap: 12px;
      box-sizing: border-box;
      height: 38px;
      padding: 0 12px;
      font-size: 13px;
      background: #ecfdf5;
      border-bottom: 1px solid #d1fae5;
      z-index: 100;
    }
    .strip.offline {
      background: #fef3c7;
      border-color: #fde68a;
    }
    .state,
    .queue {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .queue.done {
      color: #047857;
    }
    ion-toggle {
      margin-left: auto;
      font-size: 13px;
    }
  `,
})
export class OfflineControlComponent {
  constructor(
    readonly connectivity: ConnectivityService,
    readonly syncQueue: SyncQueueService,
  ) {}
}
