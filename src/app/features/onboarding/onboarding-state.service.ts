import { Injectable } from '@angular/core';
import { OnboardingStore } from './onboarding-store';

@Injectable({ providedIn: 'root' })
export class OnboardingStateService extends OnboardingStore {
  constructor() {
    super(localStorage);
  }
}
