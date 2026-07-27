import { Professional } from '../../core/models';
import { distanceKm, LatLng } from './geo';

export interface DiscoveryFilters {
  query: string;
  category: string; // 'all' or a category name
  minRating: number;
  maxRate: number;
  day: string; // 'any' or weekday key
}

export const DEFAULT_FILTERS: DiscoveryFilters = {
  query: '',
  category: 'all',
  minRating: 0,
  maxRate: 120,
  day: 'any',
};

export interface ProfessionalWithDistance extends Professional {
  distanceKm?: number;
}

/** Pure filter + sort, unit-testable without Angular. */
export function applyFilters(
  professionals: Professional[],
  filters: DiscoveryFilters,
  userLocation: LatLng | null,
): ProfessionalWithDistance[] {
  const query = filters.query.trim().toLowerCase();
  let result: ProfessionalWithDistance[] = professionals.filter((p) => {
    if (filters.category !== 'all' && p.category !== filters.category) return false;
    if (p.rating < filters.minRating) return false;
    if (p.hourlyRate > filters.maxRate) return false;
    if (filters.day !== 'any' && !p.availability.includes(filters.day)) return false;
    if (query) {
      const haystack = `${p.name} ${p.area} ${p.category} ${p.skills.join(' ')}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
  if (userLocation) {
    result = result
      .map((p) => ({ ...p, distanceKm: distanceKm(userLocation, p) }))
      .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
  } else {
    result = [...result].sort((a, b) => b.rating - a.rating);
  }
  return result;
}
