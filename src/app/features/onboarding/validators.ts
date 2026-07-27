import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Custom validators for the wizard. Pure functions: unit-tested without
// Angular's TestBed by passing minimal control-shaped objects.

/** Loose international phone check: optional +, 10-15 digits, spaces allowed. */
export function phone(control: AbstractControl): ValidationErrors | null {
  const value = String(control.value ?? '').trim();
  if (!value) return null; // emptiness is `required`'s job
  const digits = value.replace(/[\s()-]/g, '');
  return /^\+?\d{10,15}$/.test(digits) ? null : { phone: true };
}

/** For chip/multi-select controls whose value is an array. */
export function nonEmptyArray(control: AbstractControl): ValidationErrors | null {
  return Array.isArray(control.value) && control.value.length > 0 ? null : { nonEmptyArray: true };
}

export function minWords(min: number): ValidatorFn {
  return (control) => {
    const words = String(control.value ?? '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    return words.length === 0 || words.length >= min
      ? null
      : { minWords: { min, actual: words.length } };
  };
}

export function inRange(min: number, max: number): ValidatorFn {
  return (control) => {
    if (control.value === null || control.value === undefined || control.value === '') return null;
    const n = Number(control.value);
    if (Number.isNaN(n)) return { inRange: { min, max } };
    return n >= min && n <= max ? null : { inRange: { min, max } };
  };
}

export function mustBeTrue(control: AbstractControl): ValidationErrors | null {
  return control.value === true ? null : { mustBeTrue: true };
}

/** Cross-field: `minKey` must be <= `maxKey`. Attach at group level. */
export function rangePair(minKey: string, maxKey: string): ValidatorFn {
  return (group) => {
    const min = Number(group.get?.(minKey)?.value);
    const max = Number(group.get?.(maxKey)?.value);
    if (Number.isNaN(min) || Number.isNaN(max)) return null;
    return min <= max ? null : { rangePair: { minKey, maxKey } };
  };
}
