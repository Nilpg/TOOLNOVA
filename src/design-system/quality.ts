export type QualityTier = 'high' | 'standard' | 'reduced' | 'static';

export interface QualityConfig {
  tier: QualityTier;
  enablePostProcessing: boolean;
  enableShadows: boolean;
  enableReflections: boolean;
  particleCount: number;
  starCount: number;
  nebulaLayers: number;
  animationFps: number;
  useInstancing: boolean;
  textureQuality: 'high' | 'medium' | 'low';
}

const QUALITY_PRESETS: Record<QualityTier, QualityConfig> = {
  high: {
    tier: 'high',
    enablePostProcessing: true,
    enableShadows: true,
    enableReflections: true,
    particleCount: 2000,
    starCount: 3000,
    nebulaLayers: 3,
    animationFps: 60,
    useInstancing: true,
    textureQuality: 'high',
  },
  standard: {
    tier: 'standard',
    enablePostProcessing: false,
    enableShadows: true,
    enableReflections: false,
    particleCount: 800,
    starCount: 1500,
    nebulaLayers: 2,
    animationFps: 60,
    useInstancing: true,
    textureQuality: 'medium',
  },
  reduced: {
    tier: 'reduced',
    enablePostProcessing: false,
    enableShadows: false,
    enableReflections: false,
    particleCount: 200,
    starCount: 500,
    nebulaLayers: 1,
    animationFps: 30,
    useInstancing: false,
    textureQuality: 'low',
  },
  static: {
    tier: 'static',
    enablePostProcessing: false,
    enableShadows: false,
    enableReflections: false,
    particleCount: 0,
    starCount: 0,
    nebulaLayers: 0,
    animationFps: 0,
    useInstancing: false,
    textureQuality: 'low',
  },
};

function getDeviceMemory(): number {
  if (typeof navigator !== 'undefined' && 'deviceMemory' in navigator) {
    return (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4;
  }
  return 4;
}

function getHardwareConcurrency(): number {
  if (typeof navigator !== 'undefined') {
    return navigator.hardwareConcurrency || 4;
  }
  return 4;
}

function prefersReducedMotion(): boolean {
  if (typeof window !== 'undefined') {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return false;
}

function isMobile(): boolean {
  if (typeof window !== 'undefined') {
    return window.innerWidth < 768;
  }
  return false;
}

export function detectQualityTier(): QualityTier {
  if (prefersReducedMotion()) {
    return 'static';
  }

  const memory = getDeviceMemory();
  const cores = getHardwareConcurrency();
  const mobile = isMobile();

  if (mobile) {
    if (memory >= 4 && cores >= 4) return 'reduced';
    return 'static';
  }

  if (memory >= 8 && cores >= 8) return 'high';
  if (memory >= 4 && cores >= 4) return 'standard';
  return 'reduced';
}

export function getQualityConfig(tier?: QualityTier): QualityConfig {
  const detectedTier = tier || detectQualityTier();
  return QUALITY_PRESETS[detectedTier];
}

export function applyQualityToCanvas(canvas: HTMLCanvasElement, config: QualityConfig): void {
  const ctx = canvas.getContext('webgl2') || canvas.getContext('webgl');
  if (!ctx) return;

  if (config.tier === 'static') {
    canvas.style.display = 'none';
  }
}

let cachedTier: QualityTier | null = null;
let cachedConfig: QualityConfig | null = null;

export function getCachedQualityConfig(): QualityConfig {
  if (!cachedConfig) {
    cachedTier = detectQualityTier();
    cachedConfig = getQualityConfig(cachedTier);
  }
  return cachedConfig;
}

export function invalidateQualityCache(): void {
  cachedTier = null;
  cachedConfig = null;
}

if (typeof window !== 'undefined') {
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => {
    invalidateQualityCache();
  });

  window.addEventListener('resize', () => {
    invalidateQualityCache();
  });
}