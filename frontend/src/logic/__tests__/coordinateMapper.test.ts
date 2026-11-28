import { describe, expect, it } from 'vitest';
import { mapNormBoxToCoverScreen } from '../coordinateMapper';

describe('coordinateMapper', () => {
  it('maps normalized bounding boxes accurately with object-fit: cover horizontal crop', () => {
    // 1280x720 video inside 390x700 portrait container:
    // scale = 700 / 720 = 0.972222..., renderedW = 1244.444..., offsetX = (1244.444 - 390) / 2 = 427.222...
    const rect = mapNormBoxToCoverScreen([0.5, 0.5, 0.6, 0.6], 1280, 720, 390, 700);

    expect(rect.x).toBeCloseTo(195, 1);
    expect(rect.y).toBeCloseTo(350, 1);
    expect(rect.w).toBeCloseTo(124.44, 1);
    expect(rect.h).toBeCloseTo(70, 1);
  });
});
