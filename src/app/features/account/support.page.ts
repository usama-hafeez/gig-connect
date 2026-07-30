import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-support',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonNote,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/account" />
        </ion-buttons>
        <ion-title>Contact support</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      @if (submitted) {
        <div class="done" data-testid="support-done">
          <ion-icon name="checkmark-circle" aria-hidden="true" />
          <h2>Request logged</h2>
          <p>
            In the real product this would open a support ticket. The demo stores nothing and
            sends nothing — there is no backend.
          </p>
        </div>
      } @else {
        <form [formGroup]="form" (ngSubmit)="submit()">
          <ion-select
            formControlName="topic"
            label="Topic"
            labelPlacement="stacked"
            fill="outline"
            interface="popover"
            data-testid="support-topic"
          >
            <ion-select-option value="booking">A booking</ion-select-option>
            <ion-select-option value="payment">A payment</ion-select-option>
            <ion-select-option value="account">My account</ion-select-option>
            <ion-select-option value="other">Something else</ion-select-option>
          </ion-select>
          <ion-input
            formControlName="subject"
            label="Subject"
            labelPlacement="stacked"
            fill="outline"
            data-testid="support-subject"
          />
          <ion-textarea
            formControlName="message"
            label="How can we help?"
            labelPlacement="stacked"
            fill="outline"
            rows="4"
            data-testid="support-message"
          />
          <ion-note>Typical response time: 1 working day (fictional, like the rest).</ion-note>
          <ion-button
            expand="block"
            type="submit"
            [disabled]="form.invalid"
            data-testid="support-send-btn"
          >
            Send request
          </ion-button>
        </form>
      }
    </ion-content>
  `,
  styles: `
    ion-note {
      display: block;
      margin: 10px 0;
    }
    .done {
      display: grid;
      justify-items: center;
      gap: 8px;
      padding: 48px 24px;
      text-align: center;
    }
    .done ion-icon {
      font-size: 48px;
      color: var(--gc-success);
    }
    .done h2 {
      margin: 0;
    }
    .done p {
      margin: 0;
      color: var(--gc-muted);
      font-size: 14px;
    }
  `,
})
export class SupportPage {
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  submitted = false;

  readonly form = this.fb.nonNullable.group({
    topic: ['', Validators.required],
    subject: ['', Validators.required],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  submit(): void {
    if (this.form.invalid) return;
    this.submitted = true;
    this.cdr.markForCheck();
  }
}
