import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonNote,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { ProfileService } from '../../core/profile.service';

@Component({
  selector: 'app-profile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonInput,
    IonNote,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/account" />
        </ion-buttons>
        <ion-title>Edit profile</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <form [formGroup]="form" (ngSubmit)="save()">
        <ion-input
          formControlName="fullName"
          label="Full name"
          labelPlacement="stacked"
          fill="outline"
          data-testid="profile-name"
        />
        <ion-input
          formControlName="email"
          type="email"
          label="Email"
          labelPlacement="stacked"
          fill="outline"
          data-testid="profile-email"
        />
        <ion-input
          formControlName="phone"
          type="tel"
          label="Phone"
          labelPlacement="stacked"
          fill="outline"
          data-testid="profile-phone"
        />
        <ion-note>Stored only in this browser — the demo has no backend.</ion-note>
        <ion-button
          expand="block"
          type="submit"
          [disabled]="form.invalid"
          data-testid="profile-save-btn"
        >
          Save changes
        </ion-button>
        @if (saved) {
          <p class="saved" data-testid="profile-saved">Profile updated.</p>
        }
      </form>
    </ion-content>
  `,
  styles: `
    ion-note {
      display: block;
      margin: 10px 0;
    }
    .saved {
      color: var(--gc-success);
      text-align: center;
    }
  `,
})
export class ProfilePage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly profile = inject(ProfileService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  saved = false;

  readonly form = this.fb.nonNullable.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
  });

  async ngOnInit(): Promise<void> {
    await this.profile.load();
    const me = this.profile.profile$.value;
    this.form.patchValue({ fullName: me.fullName, email: me.email, phone: me.phone });
    this.cdr.markForCheck();
  }

  async save(): Promise<void> {
    if (this.form.invalid) return;
    await this.profile.save(this.form.getRawValue());
    this.saved = true;
    this.cdr.markForCheck();
    setTimeout(() => void this.router.navigate(['/tabs/account']), 600);
  }
}
