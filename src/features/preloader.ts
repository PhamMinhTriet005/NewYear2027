import { PreloaderTracker, type PreloaderProgress } from '../core/preloader-tracker.ts';
import { ARCHIVAL_PLATES } from '../data/assets.ts';

const RENDERED_ORNAMENTS: readonly string[] = [
  './assets/ornaments/fleuron-1909.svg',
  './assets/ornaments/serlio-arabesque.svg',
  './assets/ornaments/aldus-leaf.svg',
];

const RING_CIRCUMFERENCE = 339.29;
const MAX_WAIT_MS = 7500;

async function preloadAndDecodeImage(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';

    const finish = (ok: boolean): void => {
      img.onload = null;
      img.onerror = null;
      resolve(ok);
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => finish(true))
          .catch(() => finish(true));
      } else {
        finish(true);
      }
    };
    img.onerror = () => finish(false);
    img.src = src;

    if (img.complete && img.naturalWidth > 0) {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => finish(true))
          .catch(() => finish(true));
      } else {
        finish(true);
      }
    }
  });
}

/**
 * Coordinates the bespoke brass Observatory Preloader Curtain.
 * Waits for typography (document.fonts.ready) plus full preload + decode of all archival plates
 * and rendered historical SVG ornaments before unveiling the page smoothly.
 */
export async function runObservatoryPreloader(): Promise<void> {
  const overlay = document.getElementById('observatory-preloader');
  if (!overlay) {
    document.documentElement.classList.remove('is-preloading');
    document.documentElement.dataset.preloaderDone = 'true';
    return;
  }

  const pctEl = document.getElementById('preloader-pct');
  const statusEl = document.getElementById('preloader-status');
  const ringEl = document.getElementById('preloader-ring-arc');
  const barEl = document.getElementById('preloader-bar-fill');

  const urls = [...ARCHIVAL_PLATES.map((p) => p.src), ...RENDERED_ORNAMENTS];
  // +1 task for document.fonts.ready
  const tracker = new PreloaderTracker(urls.length + 1);

  const renderProgress = (state: PreloaderProgress): void => {
    if (pctEl) {
      pctEl.textContent = `${String(state.percent).padStart(2, '0')}%`;
    }
    if (statusEl) {
      statusEl.textContent = state.statusLabel;
    }
    if (ringEl) {
      const offset = RING_CIRCUMFERENCE * (1 - state.percent / 100);
      ringEl.setAttribute('stroke-dashoffset', offset.toFixed(2));
    }
    if (barEl) {
      barEl.style.width = `${state.percent}%`;
    }
  };

  renderProgress(tracker.snapshot());

  const tasks: Promise<void>[] = [];

  // 1. Typography readiness
  const fontPromise =
    document.fonts && typeof document.fonts.ready?.then === 'function'
      ? document.fonts.ready.then(() => true).catch(() => false)
      : Promise.resolve(true);

  tasks.push(
    fontPromise.then((ok) => {
      renderProgress(tracker.markSettled(ok, 'Editorial Typography Aligned'));
    }),
  );

  // 2. Archival plate & historical ornament decode
  urls.forEach((src, index) => {
    const label =
      index < ARCHIVAL_PLATES.length
        ? `Decoding Archival Plates (${index + 1} / ${ARCHIVAL_PLATES.length})`
        : 'Preparing Historical Ornaments';

    tasks.push(
      preloadAndDecodeImage(src).then((ok) => {
        renderProgress(tracker.markSettled(ok, label));
      }),
    );
  });

  // Race against guaranteed ceiling timeout so offline/slow assets can never lock the site
  let timeoutId: number | null = null;
  const safetyTimeout = new Promise<void>((resolve) => {
    timeoutId = window.setTimeout(resolve, MAX_WAIT_MS);
  });

  await Promise.race([Promise.all(tasks).then(() => undefined), safetyTimeout]);
  if (timeoutId !== null) {
    window.clearTimeout(timeoutId);
  }

  renderProgress({
    completed: urls.length + 1,
    total: urls.length + 1,
    percent: 100,
    failed: tracker.snapshot().failed,
    isDone: true,
    statusLabel: 'Observatory Calibrated · Entering 2027',
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  await new Promise<void>((resolve) => window.setTimeout(resolve, reducedMotion ? 40 : 220));

  document.documentElement.classList.remove('is-preloading');
  overlay.classList.add('is-dismissed');
  document.documentElement.dataset.preloaderDone = 'true';

  window.setTimeout(
    () => {
      overlay.hidden = true;
    },
    reducedMotion ? 50 : 620,
  );
}
