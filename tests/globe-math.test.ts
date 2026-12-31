import { describe, expect, it } from 'vitest';
import { projectSphericalPoint } from '../src/engine/globe-canvas.ts';

describe('3D orthographic observatory globe math', () => {
  it('centers the sub-observer point at (cx, cy) with z = 1', () => {
    const pt = projectSphericalPoint(139.7, 35.7, 139.7, 35.7, 200, 300, 250);
    expect(pt.visible).toBe(true);
    expect(pt.z).toBeCloseTo(1, 5);
    expect(pt.x).toBeCloseTo(300, 5);
    expect(pt.y).toBeCloseTo(250, 5);
  });

  it('occludes antipodal points on the far hemisphere', () => {
    const far = projectSphericalPoint(-180, 0, 0, 0, 200, 300, 250);
    expect(far.visible).toBe(false);
    expect(far.z).toBeCloseTo(-1, 5);
  });

  it('places points 90 degrees east cleanly on the right limb', () => {
    const limb = projectSphericalPoint(90, 0, 0, 0, 200, 300, 250);
    expect(limb.x).toBeCloseTo(500, 5);
    expect(limb.y).toBeCloseTo(250, 5);
    expect(limb.z).toBeCloseTo(0, 5);
  });
});
