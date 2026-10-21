import { describe, it, expect } from 'vitest';
import { clampCoordinate, BANNER_ASPECT_W, BANNER_ASPECT_H } from './bannerPositionHelpers';

describe('BannerPositionModal helpers', () => {
  it('has aspect ratio constants matching project card banner', () => {
    expect(BANNER_ASPECT_W).toBe(380);
    expect(BANNER_ASPECT_H).toBe(140);
    expect(BANNER_ASPECT_W / BANNER_ASPECT_H).toBeCloseTo(2.714, 2);
  });

  it('clamps coordinates below 0 to 0', () => {
    expect(clampCoordinate(-10)).toBe(0);
    expect(clampCoordinate(-0.5)).toBe(0);
  });

  it('clamps coordinates above 100 to 100', () => {
    expect(clampCoordinate(105)).toBe(100);
    expect(clampCoordinate(250)).toBe(100);
  });

  it('rounds floating point coordinates to nearest integer', () => {
    expect(clampCoordinate(34.2)).toBe(34);
    expect(clampCoordinate(34.8)).toBe(35);
    expect(clampCoordinate(50)).toBe(50);
  });
});
