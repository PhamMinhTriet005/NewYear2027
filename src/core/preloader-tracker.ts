export interface PreloaderProgress {
  readonly completed: number;
  readonly total: number;
  readonly percent: number;
  readonly failed: number;
  readonly isDone: boolean;
  readonly statusLabel: string;
}

/**
 * Pure deterministic progress tracker for the Observatory Asset Preloader.
 * Ensures every settled task (loaded or gracefully failed) advances progress monotonically to 100%.
 */
export class PreloaderTracker {
  private readonly total: number;
  private completed = 0;
  private failed = 0;
  private latestLabel = 'Calibrating Observatory Instruments';

  public constructor(totalTasks: number) {
    this.total = Math.max(0, Math.floor(totalTasks));
  }

  public markSettled(ok: boolean, label?: string): PreloaderProgress {
    if (this.completed < this.total) {
      this.completed += 1;
      if (!ok) {
        this.failed += 1;
      }
    }
    if (label) {
      this.latestLabel = label;
    }
    return this.snapshot();
  }

  public snapshot(): PreloaderProgress {
    if (this.total === 0) {
      return {
        completed: 0,
        total: 0,
        percent: 100,
        failed: 0,
        isDone: true,
        statusLabel: 'Observatory Calibrated · Ready',
      };
    }

    const percent = Math.min(100, Math.round((this.completed / this.total) * 100));
    const isDone = this.completed >= this.total;

    return {
      completed: this.completed,
      total: this.total,
      percent,
      failed: this.failed,
      isDone,
      statusLabel: isDone ? 'Observatory Calibrated · Ready' : this.latestLabel,
    };
  }
}
