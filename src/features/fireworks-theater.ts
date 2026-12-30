import { ARCHIVAL_PLATES } from '../data/assets.ts';
import type { ObservatoryAudioEngine } from '../engine/audio.ts';
import { PyrotechnicsStage } from '../engine/pyrotechnics-canvas.ts';
import type { ShellPalette, ShellType } from '../engine/pyrotechnics-physics.ts';

export function initFireworksTheaterFeature(audio: ObservatoryAudioEngine): void {
  // 1. Populate Act III-A Global Pyrotechnics Archival Exhibition (6 verified PD/CC0 works)
  const archiveGrid = document.getElementById('pyro-archive-grid');
  if (archiveGrid) {
    const pyroPlates = ARCHIVAL_PLATES.filter((plate) => plate.category === 'pyrotechnics');
    for (const plate of pyroPlates) {
      const figure = document.createElement('figure');
      figure.className = 'plate-card';

      const frame = document.createElement('div');
      frame.className = 'plate-card-frame';

      const img = document.createElement('img');
      img.src = plate.src;
      img.alt = `${plate.title} by ${plate.creator}`;
      img.loading = 'lazy';
      frame.appendChild(img);

      const body = document.createElement('figcaption');
      body.className = 'plate-card-body';

      const origin = document.createElement('span');
      origin.className = 'plate-card-origin';
      origin.textContent = `${plate.origin} · ${plate.year}`;

      const title = document.createElement('h3');
      title.className = 'plate-card-title';
      title.textContent = plate.title;

      const creator = document.createElement('p');
      creator.className = 'plate-card-creator';
      creator.textContent = `${plate.creator} · ${plate.license}`;

      const caption = document.createElement('p');
      caption.className = 'plate-card-caption';
      caption.textContent = plate.caption;

      body.append(origin, title, creator, caption);
      figure.append(frame, body);
      archiveGrid.appendChild(figure);
    }
  }

  // 2. Mount Interactive Wish-Driven Canvas 2D Fireworks Theater
  const canvas = document.getElementById('fireworks-canvas') as HTMLCanvasElement | null;
  if (!canvas) {
    return;
  }

  const burstCountEl = document.getElementById('theater-burst-count');
  const shellGroup = document.getElementById('shell-type-group');
  const paletteGroup = document.getElementById('shell-palette-group');
  const wishForm = document.getElementById('wish-form') as HTMLFormElement | null;
  const wishInput = document.getElementById('wish-input') as HTMLInputElement | null;
  const finaleBtn = document.getElementById('finale-salvo-btn');
  const clearBtn = document.getElementById('clear-sky-btn');

  let activeShell: ShellType = 'chrysanthemum';
  let activePalette: ShellPalette = 'gold';

  const stage = new PyrotechnicsStage(canvas, {
    transparentBackdrop: false,
    showStarfield: true,
    showWaterReflection: true,
    onLaunch: (nx) => audio.playFireworkLaunch(nx),
    onDetonate: (ev) =>
      audio.playFireworkBurst(ev.normalizedX, ev.normalizedAltitude, ev.shellType),
  });

  const syncBurstCount = (): void => {
    if (burstCountEl) {
      burstCountEl.textContent = `SHELLS LAUNCHED · ${stage.getBurstCount()}`;
    }
  };

  canvas.addEventListener('pointerdown', (event) => {
    const wish = wishInput?.value.trim() || undefined;
    stage.launchAtPixels(event.clientX, event.clientY, activeShell, activePalette, wish);
    if (wish && wishInput) {
      wishInput.value = '';
    }
    syncBurstCount();
  });

  shellGroup?.addEventListener('click', (event) => {
    const btn = (event.target as Element | null)?.closest<HTMLButtonElement>('[data-shell]');
    const shell = btn?.dataset.shell as ShellType | undefined;
    if (!shell) return;
    activeShell = shell;
    shellGroup
      .querySelectorAll('button')
      .forEach((b) => b.classList.toggle('is-active', b === btn));
  });

  paletteGroup?.addEventListener('click', (event) => {
    const btn = (event.target as Element | null)?.closest<HTMLButtonElement>('[data-palette]');
    const palette = btn?.dataset.palette as ShellPalette | undefined;
    if (!palette) return;
    activePalette = palette;
    paletteGroup
      .querySelectorAll('button')
      .forEach((b) => b.classList.toggle('is-active', b === btn));
  });

  wishForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = wishInput?.value.trim() || 'Clear skies across every meridian in 2027';
    const nx = 0.25 + Math.random() * 0.5;
    const ny = 0.24 + Math.random() * 0.24;
    stage.launchNormalized(nx, ny, activeShell, activePalette, text);
    if (wishInput) {
      wishInput.value = '';
    }
    syncBurstCount();
  });

  finaleBtn?.addEventListener('click', () => {
    stage.fireChoreographedSalvo(12);
    window.setTimeout(syncBurstCount, 400);
    window.setTimeout(syncBurstCount, 2400);
    window.setTimeout(syncBurstCount, 4400);
  });

  clearBtn?.addEventListener('click', () => {
    stage.clear();
  });

  // Gentle silent welcome pair when Act III-B first enters the viewport
  if (typeof IntersectionObserver !== 'undefined') {
    let welcomed = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (welcomed) return;
        if (entries.some((e) => e.isIntersecting)) {
          welcomed = true;
          stage.launchNormalized(0.34, 0.32, 'chrysanthemum', 'gold');
          window.setTimeout(() => {
            stage.launchNormalized(0.66, 0.28, 'kamuro', 'vermilion');
            syncBurstCount();
          }, 520);
          syncBurstCount();
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(canvas);
  }
}
