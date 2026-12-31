import { describe, expect, it } from 'vitest';
import { PreloaderTracker } from '../src/core/preloader-tracker.ts';

describe('observatory asset preloader progress tracker', () => {
  it('advances monotonically from 0% to 100% across settled assets', () => {
    const tracker = new PreloaderTracker(4);
    expect(tracker.snapshot().percent).toBe(0);
    expect(tracker.snapshot().isDone).toBe(false);

    expect(tracker.markSettled(true, 'Plate 1').percent).toBe(25);
    expect(tracker.markSettled(true, 'Plate 2').percent).toBe(50);
    expect(tracker.markSettled(false, 'Plate 3 fallback').percent).toBe(75);
    const done = tracker.markSettled(true, 'Plate 4');

    expect(done.percent).toBe(100);
    expect(done.isDone).toBe(true);
    expect(done.failed).toBe(1);
    expect(done.statusLabel).toBe('Observatory Calibrated · Ready');
  });

  it('clamps extra calls and handles zero-task manifests safely', () => {
    const empty = new PreloaderTracker(0);
    expect(empty.snapshot().percent).toBe(100);
    expect(empty.snapshot().isDone).toBe(true);

    const single = new PreloaderTracker(1);
    single.markSettled(true);
    const extra = single.markSettled(true);
    expect(extra.completed).toBe(1);
    expect(extra.percent).toBe(100);
  });
});
