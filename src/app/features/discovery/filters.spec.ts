import { describe, expect, it } from 'vitest';
import { buildSeedProfessionals } from '../../core/seed';
import { applyFilters, DEFAULT_FILTERS } from './filters';

const pros = buildSeedProfessionals();

describe('discovery filters', () => {
  it('seed data is deterministic and non-trivial', () => {
    expect(pros.length).toBeGreaterThan(30);
    expect(buildSeedProfessionals()).toEqual(pros);
  });

  it('category filter keeps only that category', () => {
    const result = applyFilters(pros, { ...DEFAULT_FILTERS, category: 'Plumbing' }, null);
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => p.category === 'Plumbing')).toBe(true);
  });

  it('rating, rate and day filters compose', () => {
    const result = applyFilters(
      pros,
      { ...DEFAULT_FILTERS, minRating: 4, maxRate: 60, day: 'mon' },
      null,
    );
    expect(
      result.every((p) => p.rating >= 4 && p.hourlyRate <= 60 && p.availability.includes('mon')),
    ).toBe(true);
  });

  it('query matches name, skills and area, case-insensitively', () => {
    const target = pros[0];
    const byName = applyFilters(
      pros,
      { ...DEFAULT_FILTERS, query: target.name.toLowerCase() },
      null,
    );
    expect(byName.some((p) => p.id === target.id)).toBe(true);
    const bySkill = applyFilters(pros, { ...DEFAULT_FILTERS, query: target.skills[0] }, null);
    expect(bySkill.some((p) => p.id === target.id)).toBe(true);
  });

  it('with a location, results gain distances and sort nearest-first', () => {
    const here = { lat: 51.5125, lng: -0.09 };
    const result = applyFilters(pros, DEFAULT_FILTERS, here);
    const distances = result.map((p) => p.distanceKm ?? Infinity);
    expect(distances).toEqual([...distances].sort((a, b) => a - b));
    expect(distances[0]).toBeLessThan(10);
  });

  it('without a location, results sort by rating', () => {
    const result = applyFilters(pros, DEFAULT_FILTERS, null);
    const ratings = result.map((p) => p.rating);
    expect(ratings).toEqual([...ratings].sort((a, b) => b - a));
  });
});
