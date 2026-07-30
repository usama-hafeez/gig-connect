import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { combineLatest, map, Observable } from 'rxjs';
import { FavouritesService } from '../../core/favourites.service';
import { Professional } from '../../core/models';
import { ProfessionalsService } from '../../core/professionals.service';
import { ProfessionalCardComponent } from '../discovery/professional-card.component';

@Component({
  selector: 'app-favourites',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    ProfessionalCardComponent,
    IonBackButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/account" />
        </ion-buttons>
        <ion-title>Saved professionals</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      @for (pro of saved$ | async; track pro.id) {
        <app-professional-card
          [professional]="pro"
          (cardSelected)="open($event)"
          (book)="book($event)"
        />
      } @empty {
        <p class="empty" data-testid="favourites-empty">
          Nothing saved yet. Tap the heart on any profile.
        </p>
      }
    </ion-content>
  `,
  styles: `
    .empty {
      padding: 32px 24px;
      text-align: center;
      color: var(--gc-muted);
    }
  `,
})
export class FavouritesPage implements OnInit {
  private readonly favourites = inject(FavouritesService);
  private readonly professionals = inject(ProfessionalsService);
  private readonly router = inject(Router);

  readonly saved$: Observable<Professional[]> = combineLatest([
    this.professionals.professionals$,
    this.favourites.ids$,
  ]).pipe(map(([pros, ids]) => (pros ?? []).filter((p) => ids.has(p.id))));

  ngOnInit(): void {
    void this.professionals.load();
    void this.favourites.load();
  }

  open(id: string): void {
    void this.router.navigate(['/tabs/discover/pro', id]);
  }

  book(id: string): void {
    void this.router.navigate(['/tabs/book', id]);
  }
}
