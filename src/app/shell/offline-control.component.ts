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
      gap: 14px;
      box-sizing: border-box;
      height: 38px;
      padding: 0 16px;
      font-size: 13px;
      color: #a7f3d0;
      background: #062820;
      border-bottom: 1px solid #134e42;
      z-index: 100;
    }
    .strip.offline {
      color: #fcd34d;
      background: #3a2b07;
      border-color: #713f12;
    }
    .state,
    .queue {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .queue.done {
      color: var(--gc-success);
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
