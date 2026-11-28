import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { getVisionFilterCss } from '../../logic/visionFilter';
import { CvdSvgFilters } from '../CvdSvgFilters';

describe('CvdSvgFilters', () => {
  it('mounts linearRGB protanopia, deuteranopia, and grayscale SVG filters', () => {
    const { container } = render(<CvdSvgFilters />);
    const protan = container.querySelector('#cvd-protanopia');
    const deutan = container.querySelector('#cvd-deuteranopia');
    const gray = container.querySelector('#cvd-grayscale');

    expect(protan).toBeInTheDocument();
    expect(deutan).toBeInTheDocument();
    expect(gray).toBeInTheDocument();
    expect(protan).toHaveAttribute('color-interpolation-filters', 'linearRGB');
    expect(deutan).toHaveAttribute('color-interpolation-filters', 'linearRGB');
    expect(gray).toHaveAttribute('color-interpolation-filters', 'linearRGB');
  });

  it('maps all 4 VisionSimMode values to CSS filter strings', () => {
    expect(getVisionFilterCss('normal')).toBeUndefined();
    expect(getVisionFilterCss('deuteranopia')).toBe('url(#cvd-deuteranopia)');
    expect(getVisionFilterCss('protanopia')).toBe('url(#cvd-protanopia)');
    expect(getVisionFilterCss('grayscale')).toBe('url(#cvd-grayscale)');
  });
});
