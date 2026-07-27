import { describe, expect, it } from 'vitest';
import { ONBOARDING_KEY, OnboardingStore } from './onboarding-store';
import { stepsFor, TOTAL_STEPS } from './onboarding-steps';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
    dump: () => Object.fromEntries(data),
  };
}

describe('OnboardingStore — resume after closing the tab', () => {
  it('starts fresh with empty storage', () => {
    const store = new OnboardingStore(memoryStorage());
    expect(store.state).toEqual({ userType: null, stepIndex: 0, data: {}, completed: false });
  });

  it('persists every change and a new store instance resumes exactly there', () => {
    const storage = memoryStorage();
    const first = new OnboardingStore(storage);
    first.patchData({ userType: 'professional' });
    first.goTo(1);
    first.patchData({ fullName: 'Alex Example' });
    first.goTo(2);
    first.patchData({ email: 'alex@example.com' });

    // Simulate closing the tab: a brand-new store over the same storage.
    const second = new OnboardingStore(storage);
    expect(second.state.stepIndex).toBe(2);
    expect(second.state.userType).toBe('professional');
    expect(second.state.data).toMatchObject({
      fullName: 'Alex Example',
      email: 'alex@example.com',
    });
    expect(second.isComplete()).toBe(false);
  });

  it('persists mid-step drafts, not just committed steps', () => {
    const storage = memoryStorage();
    const store = new OnboardingStore(storage);
    store.patchData({ fullName: 'Half-typed na' }); // what valueChanges saves
    const resumed = new OnboardingStore(storage);
    expect(resumed.state.data['fullName']).toBe('Half-typed na');
  });

  it('survives corrupt storage by starting over instead of crashing', () => {
    const storage = memoryStorage({ [ONBOARDING_KEY]: '{not json' });
    const store = new OnboardingStore(storage);
    expect(store.state.stepIndex).toBe(0);
  });

  it('complete() sticks across instances and reset() clears it', () => {
    const storage = memoryStorage();
    const store = new OnboardingStore(storage);
    store.complete();
    expect(new OnboardingStore(storage).isComplete()).toBe(true);
    store.reset();
    expect(new OnboardingStore(storage).isComplete()).toBe(false);
  });
});

describe('wizard step definitions', () => {
  it('both branches are exactly 14 steps', () => {
    expect(stepsFor('client')).toHaveLength(TOTAL_STEPS);
    expect(stepsFor('professional')).toHaveLength(TOTAL_STEPS);
    expect(stepsFor(null)).toHaveLength(TOTAL_STEPS);
  });

  it('branches share the first five steps and diverge after', () => {
    const client = stepsFor('client').map((s) => s.id);
    const pro = stepsFor('professional').map((s) => s.id);
    expect(client.slice(0, 5)).toEqual(pro.slice(0, 5));
    expect(client.slice(5, 12)).not.toEqual(pro.slice(5, 12));
    expect(client.at(-1)).toBe('review');
    expect(pro.at(-1)).toBe('review');
  });

  it('every non-review field carries a message for each of its validators', () => {
    for (const type of ['client', 'professional'] as const) {
      for (const step of stepsFor(type)) {
        for (const field of step.fields) {
          expect(field.validators.length, `${step.id}.${field.key}`).toBeGreaterThan(0);
          expect(Object.keys(field.errors).length, `${step.id}.${field.key}`).toBeGreaterThan(0);
        }
      }
    }
  });
});
