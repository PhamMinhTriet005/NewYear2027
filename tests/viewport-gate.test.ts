import { describe, expect, it } from 'vitest';
import { observeElementVisibility } from '../src/engine/viewport-gate.ts';

describe('viewport visibility gate', () => {
  it('defaults gracefully to active when IntersectionObserver is unavailable in headless/node envs', () => {
    const states: boolean[] = [];
    const fakeEl = {} as Element;
    const gate = observeElementVisibility(fakeEl, (active) => states.push(active));
    expect(gate.isActive()).toBe(true);
    gate.destroy();
  });
});
