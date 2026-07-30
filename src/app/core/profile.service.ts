import { inject, Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { OnboardingStateService } from '../features/onboarding/onboarding-state.service';
import { idbGet, idbPut, STORES } from './db';
import { UserProfile } from './models';

const FALLBACK: UserProfile = {
  id: 'me',
  fullName: 'Demo User',
  email: 'demo.user@example.test',
  phone: '+44 7000 000000',
  role: 'client',
};

/** The signed-in demo user. First seeded from whatever the wizard collected. */
@Injectable({ providedIn: 'root' })
export class ProfileService {
  readonly profile$ = new BehaviorSubject<UserProfile>(FALLBACK);
  private readonly onboarding = inject(OnboardingStateService);
  private loadPromise: Promise<void> | null = null;

  load(): Promise<void> {
    this.loadPromise ??= this.doLoad();
    return this.loadPromise;
  }

  private async doLoad(): Promise<void> {
    const stored = await idbGet<UserProfile>(STORES.profile, 'me');
    if (stored) {
      this.profile$.next(stored);
      return;
    }
    const data = this.onboarding.state.data;
    const fromWizard: UserProfile = {
      ...FALLBACK,
      fullName: typeof data['fullName'] === 'string' && data['fullName'] ? data['fullName'] : FALLBACK.fullName,
      email: typeof data['email'] === 'string' && data['email'] ? data['email'] : FALLBACK.email,
      phone: typeof data['phone'] === 'string' && data['phone'] ? data['phone'] : FALLBACK.phone,
      role: this.onboarding.state.userType ?? 'client',
    };
    await idbPut(STORES.profile, fromWizard);
    this.profile$.next(fromWizard);
  }

  async save(patch: Partial<Omit<UserProfile, 'id'>>): Promise<void> {
    const updated: UserProfile = { ...this.profile$.value, ...patch };
    await idbPut(STORES.profile, updated);
    this.profile$.next(updated);
  }
}
