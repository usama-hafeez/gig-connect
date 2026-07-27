import { describe, expect, it } from 'vitest';
import { AbstractControl } from '@angular/forms';
import { inRange, minWords, mustBeTrue, nonEmptyArray, phone, rangePair } from './validators';

const control = (value: unknown) => ({ value }) as AbstractControl;
const group = (values: Record<string, unknown>) =>
  ({ get: (key: string) => ({ value: values[key] }) }) as unknown as AbstractControl;

describe('custom validators', () => {
  it.each([
    ['+44 7000 000000', null],
    ['07000000000', null],
    ['+1 (555) 000-0000', null],
    ['12345', { phone: true }],
    ['not a phone', { phone: true }],
    ['', null], // emptiness is required's job
  ])('phone(%j) -> %j', (value, expected) => {
    expect(phone(control(value))).toEqual(expected);
  });

  it('nonEmptyArray rejects [] and non-arrays', () => {
    expect(nonEmptyArray(control(['a']))).toBeNull();
    expect(nonEmptyArray(control([]))).toEqual({ nonEmptyArray: true });
    expect(nonEmptyArray(control('a'))).toEqual({ nonEmptyArray: true });
  });

  it('minWords counts words, ignores extra spaces, and lets required handle empty', () => {
    const v = minWords(3);
    expect(v(control('one two three'))).toBeNull();
    expect(v(control('  spaced   out   words  '))).toBeNull();
    expect(v(control('two words'))).toEqual({ minWords: { min: 3, actual: 2 } });
    expect(v(control(''))).toBeNull();
  });

  it('inRange checks numeric bounds and flags non-numbers', () => {
    const v = inRange(5, 500);
    expect(v(control(5))).toBeNull();
    expect(v(control('500'))).toBeNull();
    expect(v(control(4))).toEqual({ inRange: { min: 5, max: 500 } });
    expect(v(control('abc'))).toEqual({ inRange: { min: 5, max: 500 } });
    expect(v(control(''))).toBeNull();
  });

  it('mustBeTrue only passes literal true', () => {
    expect(mustBeTrue(control(true))).toBeNull();
    expect(mustBeTrue(control(false))).toEqual({ mustBeTrue: true });
    expect(mustBeTrue(control('true'))).toEqual({ mustBeTrue: true });
  });

  it('rangePair compares two sibling controls', () => {
    const v = rangePair('budgetMin', 'budgetMax');
    expect(v(group({ budgetMin: 10, budgetMax: 50 }))).toBeNull();
    expect(v(group({ budgetMin: 50, budgetMax: 10 }))).toEqual({
      rangePair: { minKey: 'budgetMin', maxKey: 'budgetMax' },
    });
  });
});
