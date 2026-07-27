import { BehaviorSubject } from 'rxjs';
import { UserType } from '../../core/models';

export interface OnboardingState {
  userType: UserType | null;
  stepIndex: number;
  data: Record<string, unknown>;
  completed: boolean;
}

export const ONBOARDING_KEY = 'gc.onboarding.v1';

const INITIAL: OnboardingState = { userType: null, stepIndex: 0, data: {}, completed: false };

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/**
 * Wizard state lives in a BehaviorSubject and every change is written
 * straight to storage, so closing the tab at any point loses nothing.
 * Framework-free for unit testing; OnboardingStateService binds it to
 * localStorage.
 */
export class OnboardingStore {
  readonly state$: BehaviorSubject<OnboardingState>;

  constructor(private readonly storage: StorageLike) {
    this.state$ = new BehaviorSubject(this.hydrate());
  }

  get state(): OnboardingState {
    return this.state$.value;
  }

  /** Merge a step's form values into the collected data. */
  patchData(values: Record<string, unknown>): void {
    const data = { ...this.state.data, ...values };
    const userType = ('userType' in values ? values['userType'] : this.state.userType) as
      | UserType
      | null;
    this.commit({ ...this.state, data, userType });
  }

  goTo(stepIndex: number): void {
    this.commit({ ...this.state, stepIndex });
  }

  complete(): void {
    this.commit({ ...this.state, completed: true });
  }

  reset(): void {
    this.storage.removeItem(ONBOARDING_KEY);
    this.state$.next(INITIAL);
  }

  isComplete(): boolean {
    return this.state.completed;
  }

  private commit(state: OnboardingState): void {
    this.storage.setItem(ONBOARDING_KEY, JSON.stringify(state));
    this.state$.next(state);
  }

  private hydrate(): OnboardingState {
    try {
      const raw = this.storage.getItem(ONBOARDING_KEY);
      if (!raw) return INITIAL;
      const parsed = JSON.parse(raw) as Partial<OnboardingState>;
      return {
        userType: parsed.userType ?? null,
        stepIndex: typeof parsed.stepIndex === 'number' ? parsed.stepIndex : 0,
        data: parsed.data ?? {},
        completed: parsed.completed === true,
      };
    } catch {
      return INITIAL; // corrupt storage falls back to a fresh wizard
    }
  }
}
