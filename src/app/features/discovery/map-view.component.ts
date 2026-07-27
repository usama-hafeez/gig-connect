import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  Output,
  ViewChild,
  inject,
} from '@angular/core';
import * as L from 'leaflet';
import { LatLng } from './geo';
import { ProfessionalWithDistance } from './filters';

/**
 * Leaflet map over OpenStreetMap tiles (the free swap for Google Maps).
 * Circle markers instead of icon markers: no image assets to path-fix,
 * and they restyle cheaply when the selection changes.
 */
@Component({
  selector: 'app-map-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div #mapEl class="map" data-testid="map"></div>`,
  styles: `
    :host,
    .map {
      display: block;
      width: 100%;
      height: 100%;
    }
  `,
})
export class MapViewComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('mapEl', { static: true }) mapEl!: ElementRef<HTMLDivElement>;
  @Input() professionals: ProfessionalWithDistance[] = [];
  @Input() selectedId: string | null = null;
  @Input() userLocation: LatLng | null = null;
  @Output() markerSelected = new EventEmitter<string>();

  private readonly zone = inject(NgZone);
  private map?: L.Map;
  private markers = new Map<string, L.CircleMarker>();
  private userMarker?: L.CircleMarker;

  ngAfterViewInit(): void {
    // Leaflet runs a lot of pointermove handlers; keep them out of Angular's zone.
    this.zone.runOutsideAngular(() => {
      this.map = L.map(this.mapEl.nativeElement, { zoomControl: true }).setView(
        [51.5125, -0.09],
        13,
      );
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(this.map);
    });
    this.syncMarkers();
  }

  ngOnChanges(): void {
    this.syncMarkers();
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  /** Call after the map container becomes visible again. */
  refreshSize(): void {
    this.map?.invalidateSize();
  }

  panTo(id: string): void {
    const marker = this.markers.get(id);
    if (marker && this.map) this.map.panTo(marker.getLatLng());
  }

  private syncMarkers(): void {
    if (!this.map) return;
    const map = this.map;
    const seen = new Set<string>();
    this.zone.runOutsideAngular(() => {
      for (const pro of this.professionals) {
        seen.add(pro.id);
        let marker = this.markers.get(pro.id);
        if (!marker) {
          marker = L.circleMarker([pro.lat, pro.lng], { radius: 8, weight: 2 })
            .addTo(map)
            .bindTooltip(`${pro.name} — £${pro.hourlyRate}/h`);
          marker.on('click', () => this.zone.run(() => this.markerSelected.emit(pro.id)));
          this.markers.set(pro.id, marker);
        }
        const selected = pro.id === this.selectedId;
        marker.setStyle({
          color: selected ? '#b45309' : '#0f766e',
          fillColor: selected ? '#f59e0b' : '#14b8a6',
          fillOpacity: 0.85,
          radius: selected ? 11 : 8,
        });
      }
      for (const [id, marker] of this.markers) {
        if (!seen.has(id)) {
          marker.remove();
          this.markers.delete(id);
        }
      }
      if (this.userLocation) {
        if (!this.userMarker) {
          this.userMarker = L.circleMarker(this.userLocation, {
            radius: 6,
            color: '#1d4ed8',
            fillColor: '#3b82f6',
            fillOpacity: 1,
          })
            .addTo(map)
            .bindTooltip('You are here');
        } else {
          this.userMarker.setLatLng(this.userLocation);
        }
      }
    });
  }
}
