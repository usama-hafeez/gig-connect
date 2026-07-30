import { ScrollingModule, CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { BehaviorSubject, combineLatest, Observable } from 'rxjs';
import { debounceTime, map, startWith } from 'rxjs/operators';
import { ProfessionalsService } from '../../core/professionals.service';
import { ConnectivityService } from '../../core/connectivity.service';
import { CATEGORIES, WEEKDAYS } from '../../core/seed';
import {
  applyFilters,
  DEFAULT_FILTERS,
  DiscoveryFilters,
  ProfessionalWithDistance,
} from './filters';
import { LatLng } from './geo';
import { MapViewComponent } from './map-view.component';
import { ProfessionalCardComponent } from './professional-card.component';

@Component({
  selector: 'app-discovery',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    ReactiveFormsModule,
    ScrollingModule,
    MapViewComponent,
    ProfessionalCardComponent,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonSegment,
    IonSegmentButton,
    IonSelect,
    IonSelectOption,
    IonSkeletonText,
    IonTitle,
    IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Discover</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="nearMe()" data-testid="near-me-btn">
            <ion-icon slot="start" name="locate-outline" aria-hidden="true" />
            Near me
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
      <ion-toolbar>
        <form [formGroup]="filters" class="filters">
          <ion-input
            formControlName="query"
            placeholder="Search name, skill or area"
            fill="outline"
            [clearInput]="true"
            data-testid="filter-query"
            aria-label="Search professionals"
          />
          <ion-select
            formControlName="category"
            label="Category"
            fill="outline"
            interface="popover"
            data-testid="filter-category"
          >
            <ion-select-option value="all">All</ion-select-option>
            @for (category of categories; track category) {
              <ion-select-option [value]="category">{{ category }}</ion-select-option>
            }
          </ion-select>
          <ion-select formControlName="day" label="Day" fill="outline" interface="popover" data-testid="filter-day">
            <ion-select-option value="any">Any</ion-select-option>
            @for (day of weekdays; track day) {
              <ion-select-option [value]="day">{{ day.toUpperCase() }}</ion-select-option>
            }
          </ion-select>
          <ion-select
            formControlName="minRating"
            label="Min rating"
            fill="outline"
            interface="popover"
            data-testid="filter-rating"
          >
            <ion-select-option [value]="0">Any</ion-select-option>
            <ion-select-option [value]="3.5">3.5+</ion-select-option>
            <ion-select-option [value]="4">4+</ion-select-option>
            <ion-select-option [value]="4.5">4.5+</ion-select-option>
          </ion-select>
          <ion-select
            formControlName="maxRate"
            label="Budget"
            fill="outline"
            interface="popover"
            data-testid="filter-rate"
          >
            <ion-select-option [value]="40">Up to £40/h</ion-select-option>
            <ion-select-option [value]="60">Up to £60/h</ion-select-option>
            <ion-select-option [value]="80">Up to £80/h</ion-select-option>
            <ion-select-option [value]="120">Up to £120/h</ion-select-option>
          </ion-select>
        </form>
      </ion-toolbar>
      <ion-toolbar>
        <ion-segment [value]="view" (ionChange)="setView($any($event.detail.value))">
          <ion-segment-button value="list" data-testid="view-list">
            <ion-icon name="list-outline" aria-hidden="true" />
            List
          </ion-segment-button>
          <ion-segment-button value="map" data-testid="view-map">
            <ion-icon name="map-outline" aria-hidden="true" />
            Map
          </ion-segment-button>
        </ion-segment>
      </ion-toolbar>
    </ion-header>

    <ion-content [scrollY]="false">
      @if (stale$ | async) {
        <p class="stale" data-testid="stale-banner">
          Offline — showing cached results.
        </p>
      }
      @if ((professionals$ | async) === null) {
        <div class="skeletons" data-testid="skeletons">
          @for (i of [1, 2, 3, 4, 5, 6]; track i) {
            <div class="skeleton-card">
              <ion-skeleton-text [animated]="true" style="width: 44px; height: 44px; border-radius: 50%" />
              <div class="skeleton-lines">
                <ion-skeleton-text [animated]="true" style="width: 60%" />
                <ion-skeleton-text [animated]="true" style="width: 40%" />
              </div>
            </div>
          }
        </div>
      } @else {
        <div class="views">
          <cdk-virtual-scroll-viewport
            itemSize="78"
            class="list"
            [class.hidden]="view !== 'list'"
            data-testid="pro-list"
          >
            <app-professional-card
              *cdkVirtualFor="let pro of filtered$ | async; trackBy: trackById"
              [professional]="pro"
              [selected]="pro.id === (selectedId$ | async)"
              (cardSelected)="openProfile($event)"
              (book)="startBooking($event)"
            />
            @if ((filtered$ | async)?.length === 0) {
              <p class="empty" data-testid="empty-state">
                No professionals match these filters.
              </p>
            }
          </cdk-virtual-scroll-viewport>

          <div class="mapwrap" [class.hidden]="view !== 'map'">
            <app-map-view
              [professionals]="(filtered$ | async) ?? []"
              [selectedId]="selectedId$ | async"
              [userLocation]="location$ | async"
              (markerSelected)="select($event)"
            />
            @if (selectedPro(filtered$ | async); as pro) {
              <div class="map-card">
                <app-professional-card
                  [professional]="pro"
                  [selected]="true"
                  (cardSelected)="openProfile($event)"
                  (book)="startBooking($event)"
                />
              </div>
            }
          </div>
        </div>
      }
    </ion-content>
  `,
  styles: `
    .filters {
      display: flex;
      gap: 10px;
      padding: 8px 12px;
      overflow-x: auto;
      align-items: center;
    }
    .filters ion-input {
      min-width: 160px;
      flex: 1;
    }
    .filters ion-select {
      min-width: 110px;
      font-size: 13px;
    }
    .views,
    .list,
    .mapwrap {
      height: 100%;
    }
    .mapwrap {
      position: relative;
    }
    .map-card {
      position: absolute;
      left: 8px;
      right: 8px;
      bottom: 12px;
      z-index: 1000;
    }
    .hidden {
      display: none;
    }
    .stale {
      margin: 0;
      padding: 8px 16px;
      background: #3a2b07;
      color: #fcd34d;
      font-size: 13px;
    }
    .skeletons {
      padding: 12px 16px;
    }
    .skeleton-card {
      display: flex;
      gap: 12px;
      align-items: center;
      padding: 12px;
    }
    .skeleton-lines {
      flex: 1;
    }
    .empty {
      padding: 32px 24px;
      text-align: center;
      color: var(--gc-muted);
    }
  `,
})
export class DiscoveryPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly professionals = inject(ProfessionalsService);
  private readonly connectivity = inject(ConnectivityService);

  @ViewChild(CdkVirtualScrollViewport) viewport?: CdkVirtualScrollViewport;
  @ViewChild(MapViewComponent) mapView?: MapViewComponent;

  readonly categories = CATEGORIES;
  readonly weekdays = WEEKDAYS;

  view: 'list' | 'map' = 'list';
  readonly filters = this.fb.nonNullable.group(DEFAULT_FILTERS);
  readonly location$ = new BehaviorSubject<LatLng | null>(null);
  readonly selectedId$ = new BehaviorSubject<string | null>(null);
  readonly professionals$ = this.professionals.professionals$;
  readonly stale$ = this.professionals.stale$;

  readonly filtered$: Observable<ProfessionalWithDistance[]> = combineLatest([
    this.professionals$,
    this.filters.valueChanges.pipe(startWith(this.filters.getRawValue()), debounceTime(300)),
    this.location$,
  ]).pipe(
    map(([pros, filters, location]) =>
      applyFilters(pros ?? [], { ...DEFAULT_FILTERS, ...filters } as DiscoveryFilters, location),
    ),
  );

  ngOnInit(): void {
    void this.professionals.load();
    // Refresh automatically when the connection comes back.
    this.connectivity.online$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((online) => {
        if (online && this.professionals.stale$.value) void this.professionals.load();
      });
  }

  setView(view: 'list' | 'map'): void {
    this.view = view;
    if (view === 'map') setTimeout(() => this.mapView?.refreshSize(), 50);
  }

  select(id: string): void {
    this.selectedId$.next(id);
    this.mapView?.panTo(id);
  }

  startBooking(professionalId: string): void {
    void this.router.navigate(['/tabs/book', professionalId]);
  }

  openProfile(professionalId: string): void {
    void this.router.navigate(['/tabs/discover/pro', professionalId]);
  }

  selectedPro(list: ProfessionalWithDistance[] | null): ProfessionalWithDistance | undefined {
    const id = this.selectedId$.value;
    return id ? list?.find((p) => p.id === id) : undefined;
  }

  nearMe(): void {
    navigator.geolocation?.getCurrentPosition(
      (position) =>
        this.location$.next({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }),
      () => this.location$.next({ lat: 51.5125, lng: -0.09 }), // fall back to the demo area
      { timeout: 5000 },
    );
  }

  trackById(_: number, pro: ProfessionalWithDistance): string {
    return pro.id;
  }
}
