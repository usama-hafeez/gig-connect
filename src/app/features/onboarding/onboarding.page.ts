import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonCheckbox,
  IonChip,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonNote,
  IonProgressBar,
  IonRadio,
  IonRadioGroup,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { FieldDef, StepDef, stepsFor, TOTAL_STEPS } from './onboarding-steps';
import { OnboardingStateService } from './onboarding-state.service';

const DEFAULT_ERRORS: Record<string, string> = {
  required: 'This field is required.',
};

@Component({
  selector: 'app-onboarding',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    IonButton,
    IonCheckbox,
    IonChip,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonLabel,
    IonNote,
    IonProgressBar,
    IonRadio,
    IonRadioGroup,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Get started</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div class="progress">
        <span data-testid="step-label">Step {{ stepIndex + 1 }} of {{ totalSteps }}</span>
        <ion-progress-bar
          [value]="(stepIndex + 1) / totalSteps"
          aria-label="Onboarding progress"
        />
        <div class="dots" aria-hidden="true">
          @for (step of steps; track step.id) {
            <span
              class="dot"
              [class.done]="$index < stepIndex"
              [class.current]="$index === stepIndex"
            ></span>
          }
        </div>
      </div>

      <h1>{{ current.title }}</h1>
      @if (current.subtitle) {
        <p class="subtitle">{{ current.subtitle }}</p>
      }

      @if (!current.review) {
        <form [formGroup]="form" data-testid="step-form" (ngSubmit)="next()">
          @for (field of current.fields; track field.key) {
            <div class="field" [attr.data-testid]="'field-' + field.key">
              @switch (field.type) {
                @case ('radio') {
                  <ion-radio-group [formControlName]="field.key">
                    @for (option of field.options; track option.value) {
                      <ion-item lines="none">
                        <ion-radio
                          [value]="option.value"
                          labelPlacement="end"
                          justify="start"
                          [attr.data-testid]="'option-' + option.value"
                        >
                          {{ option.label }}
                        </ion-radio>
                      </ion-item>
                    }
                  </ion-radio-group>
                }
                @case ('select') {
                  <ion-item lines="none">
                    <ion-select
                      [formControlName]="field.key"
                      [label]="field.label"
                      labelPlacement="stacked"
                      interface="popover"
                      [attr.data-testid]="'input-' + field.key"
                    >
                      @for (option of field.options; track option.value) {
                        <ion-select-option [value]="option.value">
                          {{ option.label }}
                        </ion-select-option>
                      }
                    </ion-select>
                  </ion-item>
                }
                @case ('chips') {
                  @if (field.options) {
                    <div class="chips">
                      @for (option of field.options; track option.value) {
                        <ion-chip
                          [outline]="!hasChip(field.key, option.value)"
                          [color]="hasChip(field.key, option.value) ? 'primary' : undefined"
                          (click)="toggleChip(field.key, option.value)"
                          [attr.data-testid]="'chip-' + option.value"
                        >
                          {{ option.label }}
                        </ion-chip>
                      }
                    </div>
                  } @else {
                    <div class="chips">
                      @for (value of chipValues(field.key); track value) {
                        <ion-chip (click)="removeChip(field.key, value)">
                          {{ value }} ✕
                        </ion-chip>
                      }
                    </div>
                    <ion-item lines="none">
                      <ion-input
                        [label]="field.label"
                        labelPlacement="stacked"
                        placeholder="Type a skill and press Enter"
                        [attr.data-testid]="'input-' + field.key"
                        #chipInput
                        (keydown.enter)="
                          addChip(field.key, chipInput.value); chipInput.value = ''
                        "
                      />
                    </ion-item>
                  }
                }
                @case ('checkbox') {
                  <ion-item lines="none">
                    <ion-checkbox
                      [formControlName]="field.key"
                      labelPlacement="end"
                      justify="start"
                      [attr.data-testid]="'input-' + field.key"
                    >
                      {{ field.label }}
                    </ion-checkbox>
                  </ion-item>
                }
                @case ('textarea') {
                  <ion-item lines="none">
                    <ion-textarea
                      [formControlName]="field.key"
                      [label]="field.label"
                      labelPlacement="stacked"
                      [placeholder]="field.placeholder ?? ''"
                      [autoGrow]="true"
                      rows="4"
                      [attr.data-testid]="'input-' + field.key"
                    />
                  </ion-item>
                }
                @default {
                  <ion-item lines="none">
                    <ion-input
                      [formControlName]="field.key"
                      [label]="field.label"
                      labelPlacement="stacked"
                      [type]="inputType(field)"
                      [placeholder]="field.placeholder ?? ''"
                      [attr.data-testid]="'input-' + field.key"
                    />
                  </ion-item>
                }
              }
              @if (errorText(field); as message) {
                <ion-note color="danger" [attr.data-testid]="'error-' + field.key">
                  {{ message }}
                </ion-note>
              }
            </div>
          }
          @if (groupErrorText(); as message) {
            <ion-note color="danger" data-testid="error-group">{{ message }}</ion-note>
          }
          <!-- hidden submit so Enter advances the step -->
          <button type="submit" hidden></button>
        </form>
      } @else {
        <ion-item lines="none">
          <ion-label>
            @for (entry of reviewEntries(); track entry.label) {
              <p>
                <strong>{{ entry.label }}:</strong> {{ entry.value }}
              </p>
            }
          </ion-label>
        </ion-item>
      }

      <div class="nav">
        <ion-button
          fill="outline"
          (click)="back()"
          [disabled]="stepIndex === 0"
          data-testid="back-btn"
        >
          Back
        </ion-button>
        @if (!current.review) {
          <ion-button (click)="next()" data-testid="next-btn">Next</ion-button>
        } @else {
          <ion-button (click)="finish()" data-testid="finish-btn">Finish</ion-button>
        }
      </div>
      <ion-button fill="clear" size="small" (click)="startOver()" data-testid="start-over-btn">
        Start over
      </ion-button>
    </ion-content>
  `,
  styles: `
    .progress {
      display: grid;
      gap: 6px;
      margin-bottom: 16px;
    }
    .dots {
      display: flex;
      gap: 4px;
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #d1d5db;
    }
    .dot.done {
      background: var(--ion-color-primary);
    }
    .dot.current {
      background: var(--ion-color-primary-tint);
      outline: 2px solid var(--ion-color-primary);
    }
    .subtitle {
      color: #6b7280;
    }
    .field {
      margin-bottom: 12px;
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }
    ion-note {
      display: block;
      padding: 4px 2px 0;
      font-size: 13px;
    }
    .nav {
      display: flex;
      justify-content: space-between;
      margin-top: 24px;
    }
  `,
})
export class OnboardingPage implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(OnboardingStateService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  steps: StepDef[] = [];
  stepIndex = 0;
  form: FormGroup = this.fb.group({});
  readonly totalSteps = TOTAL_STEPS;

  private draftSub?: Subscription;

  get current(): StepDef {
    return this.steps[this.stepIndex];
  }

  ngOnInit(): void {
    if (this.store.isComplete()) {
      void this.router.navigate(['/tabs/discover']);
      return;
    }
    this.stepIndex = Math.min(this.store.state.stepIndex, TOTAL_STEPS - 1);
    this.buildStep();
  }

  ngOnDestroy(): void {
    this.draftSub?.unsubscribe();
  }

  next(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }
    this.store.patchData(this.form.getRawValue());
    this.stepIndex++;
    this.store.goTo(this.stepIndex);
    this.buildStep();
  }

  back(): void {
    if (this.stepIndex === 0) return;
    this.store.patchData(this.form.getRawValue());
    this.stepIndex--;
    this.store.goTo(this.stepIndex);
    this.buildStep();
  }

  finish(): void {
    this.store.complete();
    void this.router.navigate(['/tabs/discover']);
  }

  startOver(): void {
    this.store.reset();
    this.stepIndex = 0;
    this.buildStep();
  }

  inputType(field: FieldDef): string {
    return field.type === 'text' ? 'text' : field.type;
  }

  errorText(field: FieldDef): string | null {
    const control = this.form.get(field.key);
    if (!control || control.valid || !(control.touched || control.dirty)) return null;
    const key = Object.keys(control.errors ?? {})[0];
    if (!key) return null;
    return field.errors[key] ?? DEFAULT_ERRORS[key] ?? 'Please check this field.';
  }

  groupErrorText(): string | null {
    if (!this.form.errors || !this.form.touched) return null;
    const key = Object.keys(this.form.errors)[0];
    return this.current.groupErrors?.[key] ?? null;
  }

  chipValues(key: string): string[] {
    return (this.form.get(key)?.value as string[]) ?? [];
  }

  hasChip(key: string, value: string): boolean {
    return this.chipValues(key).includes(value);
  }

  toggleChip(key: string, value: string): void {
    const values = this.chipValues(key);
    const control = this.form.get(key);
    control?.setValue(
      values.includes(value) ? values.filter((v) => v !== value) : [...values, value],
    );
    control?.markAsTouched();
  }

  addChip(key: string, raw: string | number | null | undefined): void {
    const value = String(raw ?? '').trim();
    if (!value) return;
    const control = this.form.get(key);
    const values = this.chipValues(key);
    if (!values.includes(value)) control?.setValue([...values, value]);
    control?.markAsTouched();
  }

  removeChip(key: string, value: string): void {
    const control = this.form.get(key);
    control?.setValue(this.chipValues(key).filter((v) => v !== value));
    control?.markAsTouched();
  }

  reviewEntries(): { label: string; value: string }[] {
    const data = this.store.state.data;
    const entries: { label: string; value: string }[] = [];
    for (const step of this.steps) {
      for (const field of step.fields) {
        const value = data[field.key];
        if (value === undefined || value === '' || value === null) continue;
        entries.push({
          label: field.label,
          value: Array.isArray(value) ? value.join(', ') : String(value),
        });
      }
    }
    return entries;
  }

  /** Rebuild the form for the current step, seeded from saved data. */
  private buildStep(): void {
    this.steps = stepsFor(this.store.state.userType);
    this.draftSub?.unsubscribe();
    const step = this.current;
    const controls: Record<string, unknown[]> = {};
    for (const field of step.fields) {
      const saved = this.store.state.data[field.key];
      const initial =
        saved !== undefined
          ? saved
          : field.type === 'chips'
            ? []
            : field.type === 'checkbox'
              ? false
              : '';
      controls[field.key] = [initial, field.validators];
    }
    this.form = this.fb.group(controls, { validators: step.groupValidators ?? [] });
    // Persist drafts as the user types, so a closed tab loses nothing.
    this.draftSub = this.form.valueChanges
      .pipe(debounceTime(150))
      .subscribe((values) => this.store.patchData(values));
    this.cdr.markForCheck();
  }
}
