import { describe, expect, it } from 'vitest';
import { MAX_PARTICLES, PyrotechnicsWorld } from '../src/engine/pyrotechnics-physics.ts';

function createSeededRng(seedStart = 2027): () => number {
  let seed = seedStart;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

describe('3D-projected pyrotechnics physics engine', () => {
  it('ascends a rocket, emits detonation event, and spawns wish inscription', () => {
    const world = new PyrotechnicsWorld(createSeededRng(1));
    world.launchShell({
      startX: 400,
      startY: 360,
      targetX: 420,
      targetY: 120,
      shellType: 'chrysanthemum',
      palette: 'gold',
      wish: 'Steady horizons in 2027',
    });

    expect(world.rockets).toHaveLength(1);
    let detonationCount = 0;

    for (let i = 0; i < 60; i += 1) {
      const events = world.step(0.03, 800, 360);
      detonationCount += events.length;
    }

    expect(detonationCount).toBe(1);
    expect(world.particles.length).toBeGreaterThan(80);
    expect(world.wishes).toHaveLength(1);
    expect(world.wishes[0]?.text).toBe('Steady horizons in 2027');
  });

  it('splits crossette comet stars into 4 secondary stars past mid-life', () => {
    const world = new PyrotechnicsWorld(createSeededRng(9));
    world.detonateAt(400, 140, 'crossette', 'vermilion');
    const initialCount = world.particles.length;
    expect(initialCount).toBe(42);

    // Step across 1.1 seconds (> 52% of 1.75s maxLife)
    let peakCount = initialCount;
    for (let i = 0; i < 40; i += 1) {
      world.step(0.03, 800, 420);
      peakCount = Math.max(peakCount, world.particles.length);
    }

    expect(peakCount).toBeGreaterThan(initialCount * 2);
  });

  it('clamps huge background-tab dt spikes and enforces MAX_PARTICLES bound', () => {
    const world = new PyrotechnicsWorld(createSeededRng(42));
    for (let i = 0; i < 20; i += 1) {
      world.detonateAt(200 + i * 20, 120, 'kamuro', 'azure');
    }

    expect(world.particles.length).toBeLessThanOrEqual(MAX_PARTICLES);

    // Simulate a sudden 10-second tab pause jump
    world.step(10, 800, 420);
    for (const p of world.particles) {
      expect(Number.isFinite(p.x)).toBe(true);
      expect(Number.isFinite(p.y)).toBe(true);
      expect(Number.isFinite(p.vx)).toBe(true);
      expect(Number.isFinite(p.vy)).toBe(true);
    }
  });
});
