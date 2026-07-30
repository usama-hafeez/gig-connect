import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { AddressesService } from '../../core/addresses.service';

@Component({
  selector: 'app-address-edit',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonInput,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/account/addresses" />
        </ion-buttons>
        <ion-title>{{ id ? 'Edit address' : 'Add address' }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <form [formGroup]="form" (ngSubmit)="save()">
        <ion-input
          formControlName="label"
          label="Label"
          labelPlacement="stacked"
          fill="outline"
          placeholder="Home, Work…"
          data-testid="address-label"
        />
        <ion-input
          formControlName="line1"
          label="Street address"
          labelPlacement="stacked"
          fill="outline"
          placeholder="e.g. 12 Sample Street"
          data-testid="address-line1"
        />
        <ion-input formControlName="area" label="Area" labelPlacement="stacked" fill="outline" />
        <ion-input
          formControlName="postcode"
          label="Postcode"
          labelPlacement="stacked"
          fill="outline"
          data-testid="address-postcode"
        />
        <ion-button
          expand="block"
          type="submit"
          [disabled]="form.invalid"
          data-testid="address-save-btn"
        >
          Save address
        </ion-button>
        @if (id) {
          <ion-button expand="block" fill="clear" color="danger" (click)="remove()" data-testid="address-delete-btn">
            Delete address
          </ion-button>
        }
      </form>
    </ion-content>
  `,
  styles: `
    ion-button {
      margin-top: 10px;
    }
  `,
})
export class AddressEditPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly addresses = inject(AddressesService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly id = inject(ActivatedRoute).snapshot.queryParamMap.get('id') ?? '';

  readonly form = this.fb.nonNullable.group({
    label: ['', Validators.required],
    line1: ['', Validators.required],
    area: ['', Validators.required],
    postcode: ['', Validators.required],
  });

  async ngOnInit(): Promise<void> {
    await this.addresses.load();
    if (this.id) {
      const existing = this.addresses.byId(this.id);
      if (existing) this.form.patchValue(existing);
      this.cdr.markForCheck();
    }
  }

  async save(): Promise<void> {
    if (this.form.invalid) return;
    const existing = this.id ? this.addresses.byId(this.id) : undefined;
    await this.addresses.save({
      ...this.form.getRawValue(),
      id: this.id || undefined,
      isDefault: existing?.isDefault ?? false,
    });
    await this.router.navigate(['/tabs/account/addresses']);
  }

  async remove(): Promise<void> {
    if (this.id) await this.addresses.remove(this.id);
    await this.router.navigate(['/tabs/account/addresses']);
  }
}
