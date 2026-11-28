import type { VisionSimMode } from '../types/detection';

export function getVisionFilterCss(mode: VisionSimMode): string | undefined {
  switch (mode) {
    case 'protanopia':
      return 'url(#cvd-protanopia)';
    case 'deuteranopia':
      return 'url(#cvd-deuteranopia)';
    case 'grayscale':
      return 'url(#cvd-grayscale)';
    default:
      return undefined;
  }
}
