import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { OfflineControlComponent } from './shell/offline-control.component';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonApp, IonRouterOutlet, OfflineControlComponent],
  template: `
    <ion-app>
      <app-offline-control />
      <ion-router-outlet />
    </ion-app>
  `,
  styles: `
    app-offline-control {
      display: block;
      position: relative;
      z-index: 101;
      height: 38px;
    }
    /* ion-router-outlet is absolutely positioned; keep it below the strip. */
    ion-router-outlet {
      top: 38px;
    }
  `,
})
export class App {}
