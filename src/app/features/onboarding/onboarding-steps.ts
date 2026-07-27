import { ValidatorFn, Validators } from '@angular/forms';
import { UserType } from '../../core/models';
import { CATEGORIES, WEEKDAYS } from '../../core/seed';
import { inRange, minWords, mustBeTrue, nonEmptyArray, phone, rangePair } from './validators';

export type FieldType =
  | 'radio'
  | 'text'
  | 'email'
  | 'tel'
  | 'number'
  | 'textarea'
  | 'select'
  | 'chips'
  | 'checkbox';

export interface FieldOption {
  value: string;
  label: string;
}

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  options?: FieldOption[];
  validators: ValidatorFn[];
  /** Per-error human messages, keyed by validation error name. */
  errors: Record<string, string>;
}

export interface StepDef {
  id: string;
  title: string;
  subtitle?: string;
  fields: FieldDef[];
  groupValidators?: ValidatorFn[];
  groupErrors?: Record<string, string>;
  review?: boolean;
}

const opt = (value: string, label = value): FieldOption => ({ value, label });
const DAY_OPTIONS = WEEKDAYS.map((d) => opt(d, d.toUpperCase()));
const CATEGORY_OPTIONS = CATEGORIES.map((c) => opt(c));

// --- Steps 1-5: shared by both branches -----------------------------------

const COMMON_STEPS: StepDef[] = [
  {
    id: 'user-type',
    title: 'Welcome to GigConnect',
    subtitle: 'Are you here to hire, or to offer your services?',
    fields: [
      {
        key: 'userType',
        label: 'I am a…',
        type: 'radio',
        options: [
          opt('client', 'Client — I want to book professionals'),
          opt('professional', 'Professional — I offer services'),
        ],
        validators: [Validators.required],
        errors: { required: 'Pick one to continue.' },
      },
    ],
  },
  {
    id: 'name',
    title: 'Your name',
    fields: [
      {
        key: 'fullName',
        label: 'Full name',
        type: 'text',
        placeholder: 'e.g. Alex Example',
        validators: [Validators.required, Validators.minLength(2)],
        errors: {
          required: 'We need a name for your profile.',
          minlength: 'That looks too short for a name.',
        },
      },
    ],
  },
  {
    id: 'email',
    title: 'Your email',
    subtitle: 'Demo only — nothing is ever sent.',
    fields: [
      {
        key: 'email',
        label: 'Email address',
        type: 'email',
        placeholder: 'you@example.com',
        validators: [Validators.required, Validators.email],
        errors: {
          required: 'An email address is required.',
          email: 'That does not look like a valid email address.',
        },
      },
    ],
  },
  {
    id: 'phone',
    title: 'Your phone number',
    fields: [
      {
        key: 'phone',
        label: 'Phone',
        type: 'tel',
        placeholder: '+44 7000 000000',
        validators: [Validators.required, phone],
        errors: {
          required: 'A phone number is required.',
          phone: 'Use 10-15 digits, with an optional leading +.',
        },
      },
    ],
  },
  {
    id: 'location',
    title: 'Where are you based?',
    fields: [
      {
        key: 'area',
        label: 'Area or neighbourhood',
        type: 'text',
        placeholder: 'e.g. Riverside',
        validators: [Validators.required],
        errors: { required: 'Tell us roughly where you are.' },
      },
    ],
  },
];

// --- Steps 6-13: client branch --------------------------------------------

const CLIENT_STEPS: StepDef[] = [
  {
    id: 'client-categories',
    title: 'What do you need help with?',
    subtitle: 'Pick at least one category.',
    fields: [
      {
        key: 'categories',
        label: 'Categories',
        type: 'chips',
        options: CATEGORY_OPTIONS,
        validators: [nonEmptyArray],
        errors: { nonEmptyArray: 'Select at least one category.' },
      },
    ],
  },
  {
    id: 'client-budget',
    title: 'Your hourly budget',
    subtitle: 'In pounds, per hour.',
    fields: [
      {
        key: 'budgetMin',
        label: 'Minimum (£/h)',
        type: 'number',
        validators: [Validators.required, inRange(5, 1000)],
        errors: {
          required: 'Enter a minimum budget.',
          inRange: 'Budget must be between £5 and £1000 per hour.',
        },
      },
      {
        key: 'budgetMax',
        label: 'Maximum (£/h)',
        type: 'number',
        validators: [Validators.required, inRange(5, 1000)],
        errors: {
          required: 'Enter a maximum budget.',
          inRange: 'Budget must be between £5 and £1000 per hour.',
        },
      },
    ],
    groupValidators: [rangePair('budgetMin', 'budgetMax')],
    groupErrors: { rangePair: 'The minimum budget cannot exceed the maximum.' },
  },
  {
    id: 'client-days',
    title: 'Which days suit you?',
    fields: [
      {
        key: 'preferredDays',
        label: 'Days',
        type: 'chips',
        options: DAY_OPTIONS,
        validators: [nonEmptyArray],
        errors: { nonEmptyArray: 'Pick at least one day.' },
      },
    ],
  },
  {
    id: 'client-time',
    title: 'What time of day?',
    fields: [
      {
        key: 'preferredTime',
        label: 'Preferred time',
        type: 'radio',
        options: [opt('morning', 'Morning'), opt('afternoon', 'Afternoon'), opt('evening', 'Evening')],
        validators: [Validators.required],
        errors: { required: 'Pick a time of day.' },
      },
    ],
  },
  {
    id: 'client-place',
    title: 'Where should the work happen?',
    fields: [
      {
        key: 'placePreference',
        label: 'Location preference',
        type: 'radio',
        options: [
          opt('mine', 'At my place'),
          opt('theirs', "At the professional's place"),
          opt('either', 'Either works'),
        ],
        validators: [Validators.required],
        errors: { required: 'Pick a location preference.' },
      },
    ],
  },
  {
    id: 'client-access',
    title: 'Anything a professional should know?',
    subtitle: 'Parking, access, pets — optional.',
    fields: [
      {
        key: 'accessNotes',
        label: 'Notes',
        type: 'textarea',
        placeholder: 'Optional',
        validators: [Validators.maxLength(300)],
        errors: { maxlength: 'Keep notes under 300 characters.' },
      },
    ],
  },
  {
    id: 'client-contact',
    title: 'How should professionals contact you?',
    fields: [
      {
        key: 'contactPreference',
        label: 'Contact preference',
        type: 'radio',
        options: [opt('email', 'Email'), opt('phone', 'Phone'), opt('either', 'Either')],
        validators: [Validators.required],
        errors: { required: 'Pick a contact preference.' },
      },
    ],
  },
  {
    id: 'terms',
    title: 'The small print',
    subtitle: 'This is a demo. No real service is provided and no data leaves your browser.',
    fields: [
      {
        key: 'acceptedTerms',
        label: 'I understand this is a demo with fake data',
        type: 'checkbox',
        validators: [mustBeTrue],
        errors: { mustBeTrue: 'You need to tick this to continue.' },
      },
    ],
  },
];

// --- Steps 6-13: professional branch --------------------------------------

const PROFESSIONAL_STEPS: StepDef[] = [
  {
    id: 'pro-category',
    title: 'What service do you offer?',
    fields: [
      {
        key: 'category',
        label: 'Category',
        type: 'select',
        options: CATEGORY_OPTIONS,
        validators: [Validators.required],
        errors: { required: 'Pick your main category.' },
      },
    ],
  },
  {
    id: 'pro-skills',
    title: 'Your skills',
    subtitle: 'Add at least one; press Enter after each.',
    fields: [
      {
        key: 'skills',
        label: 'Skills',
        type: 'chips',
        validators: [nonEmptyArray],
        errors: { nonEmptyArray: 'Add at least one skill.' },
      },
    ],
  },
  {
    id: 'pro-rate',
    title: 'Your hourly rate',
    fields: [
      {
        key: 'hourlyRate',
        label: 'Rate (£/h)',
        type: 'number',
        validators: [Validators.required, inRange(5, 500)],
        errors: {
          required: 'Enter your hourly rate.',
          inRange: 'Rates on the platform run from £5 to £500 per hour.',
        },
      },
    ],
  },
  {
    id: 'pro-radius',
    title: 'How far will you travel?',
    fields: [
      {
        key: 'radiusKm',
        label: 'Service radius (km)',
        type: 'number',
        validators: [Validators.required, inRange(1, 50)],
        errors: {
          required: 'Enter a service radius.',
          inRange: 'Radius must be between 1 and 50 km.',
        },
      },
    ],
  },
  {
    id: 'pro-days',
    title: 'Which days do you work?',
    fields: [
      {
        key: 'workingDays',
        label: 'Days',
        type: 'chips',
        options: DAY_OPTIONS,
        validators: [nonEmptyArray],
        errors: { nonEmptyArray: 'Pick at least one working day.' },
      },
    ],
  },
  {
    id: 'pro-bio',
    title: 'Tell clients about yourself',
    subtitle: 'At least 10 words.',
    fields: [
      {
        key: 'bio',
        label: 'Short bio',
        type: 'textarea',
        validators: [Validators.required, minWords(10)],
        errors: {
          required: 'A short bio is required.',
          minWords: 'Give clients at least 10 words about what you do.',
        },
      },
    ],
  },
  {
    id: 'pro-experience',
    title: 'Years of experience',
    fields: [
      {
        key: 'experienceYears',
        label: 'Years',
        type: 'number',
        validators: [Validators.required, inRange(0, 60)],
        errors: {
          required: 'Enter your years of experience.',
          inRange: 'Experience must be between 0 and 60 years.',
        },
      },
    ],
  },
  CLIENT_STEPS[CLIENT_STEPS.length - 1], // shared terms step
];

const REVIEW_STEP: StepDef = {
  id: 'review',
  title: 'Review and finish',
  subtitle: 'Check your answers, then finish to enter the app.',
  fields: [],
  review: true,
};

/**
 * The full wizard is always 14 steps: 5 shared, 8 branch-specific, 1 review.
 * Before the user picks a type we default to the client branch so the
 * progress indicator can already say "of 14".
 */
export function stepsFor(userType: UserType | null): StepDef[] {
  const branch = userType === 'professional' ? PROFESSIONAL_STEPS : CLIENT_STEPS;
  return [...COMMON_STEPS, ...branch, REVIEW_STEP];
}

export const TOTAL_STEPS = 14;
