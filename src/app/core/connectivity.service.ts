import { Injectable } from '@angular/core';
import { BehaviorSubject, combineLatest, Observable } from 'rxjs';
import { distinctUntilChanged, map, shareReplay } from 'rxjs/operators';

/**
 * Single source of truth for "are we online". Combines the real browser
 * signal with a simulated-offline switch so reviewers can test offline
 * behaviour from the UI without DevTools.
 */
@Injectable({ providedIn: 'root' })
export class ConnectivityService {
  private readonly browserOnline$ = new BehaviorSubject<boolean>(navigator.onLine);
  // Survives reloads (but not new sessions) so "reload while offline" works.
  readonly forcedOffline$ = new BehaviorSubject<boolean>(
    sessionStorage.getItem('gc.forcedOffline') === '1',
  );

  readonly online$: Observable<boolean> = combineLatest([
    this.browserOnline$,
    this.forcedOffline$,
  ]).pipe(
    map(([browser, forced]) => browser && !forced),
    distinctUntilChanged(),
    shareReplay(1),
  );

  constructor() {
    window.addEventListener('online', () => this.browserOnline$.next(true));
    window.addEventListener('offline', () => this.browserOnline$.next(false));
  }

  get online(): boolean {
    return this.browserOnline$.value && !this.forcedOffline$.value;
  }

  setForcedOffline(forced: boolean): void {
    sessionStorage.setItem('gc.forcedOffline', forced ? '1' : '0');
    this.forcedOffline$.next(forced);
  }
}
