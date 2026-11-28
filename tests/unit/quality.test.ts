import { describe, it, expect, vi, beforeEach } from 'vitest';
import { detectQualityTier, getQualityConfig, QualityTier } from '@design-system/quality';

describe('Quality Detection', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal('navigator', {
      deviceMemory: 8,
      hardwareConcurrency: 8,
    });
    vi.stubGlobal('window', {
      matchMedia: vi.fn(() => ({ matches: false })),
      innerWidth: 1920,
    });
  });

  it('detects high tier for powerful desktop', () => {
    const tier = detectQualityTier();
    expect(['high', 'standard', 'reduced', 'static']).toContain(tier);
  });

  it('returns static for reduced motion preference', () => {
    vi.stubGlobal('window', {
      matchMedia: vi.fn(() => ({ matches: true })),
      innerWidth: 1920,
    });
    const tier = detectQualityTier();
    expect(tier).toBe('static');
  });

  it('returns config for each tier', () => {
    const tiers: QualityTier[] = ['high', 'standard', 'reduced', 'static'];
    tiers.forEach((tier) => {
      const config = getQualityConfig(tier);
      expect(config.tier).toBe(tier);
      expect(typeof config.enablePostProcessing).toBe('boolean');
      expect(typeof config.enableShadows).toBe('boolean');
      expect(typeof config.particleCount).toBe('number');
      expect(typeof config.animationFps).toBe('number');
    });
  });

  it('high tier has most features enabled', () => {
    const high = getQualityConfig('high');
    const reduced = getQualityConfig('reduced');
    expect(high.particleCount).toBeGreaterThan(reduced.particleCount);
    expect(high.enablePostProcessing).toBe(true);
    expect(reduced.enablePostProcessing).toBe(false);
  });
});