import { ARCHIVAL_PLATES } from '../data/assets.ts';
import type { ObservatoryAudioEngine } from '../engine/audio.ts';
import { PyrotechnicsStage } from '../engine/pyrotechnics-canvas.ts';
import type { ShellPalette, ShellType } from '../engine/pyrotechnics-physics.ts';

const ROMAN_PLATES = ['PL. I', 'PL. II', 'PL. III', 'PL. IV', 'PL. V', 'PL. VI'];

export function initFireworksTheaterFeature(audio: ObservatoryAudioEngine): void {
  // 1. Populate Act III-A Asymmetric Museum Editorial Spread (6 verified PD/CC0 works)
  const archiveGrid = document.getElementById('pyro-archive-grid');
  if (archiveGrid) {
    const pyroPlates = ARCHIVAL_PLATES.filter((plate) => plate.category === 'pyrotechnics');
    pyroPlates.forEach((plate, idx) => {
      const figure = document.createElement('figure');
      figure.className = 'museum-plate';
      figure.dataset.parallaxSpeed = idx % 2 === 0 ? '1' : '-1';

      const frame = document.createElement('div');
      frame.className = 'museum-plate-frame';

      const img = document.createElement('img');
      img.src = plate.src;
      img.alt = `${plate.title} by ${plate.creator}`;
      img.loading = 'lazy';
      img.decoding = 'async';
      frame.appendChild(img);

      const meta = document.createElement('figcaption');
      meta.className = 'museum-plate-meta';

      const indexLine = document.createElement('span');
      indexLine.className = 'museum-plate-index';
      indexLine.textContent = `${ROMAN_PLATES[idx] ?? ''} · ${plate.origin} · ${plate.year}`;

      const title = document.createElement('h3');
      title.className = 'museum-plate-title';
      title.textContent = plate.title;

      const creator = document.createElement('p');
      creator.className = 'museum-plate-creator';
      creator.textContent = `${plate.creator} — ${plate.caption}`;

      meta.append(indexLine, title, creator);
      figure.append(frame, meta);
      archiveGrid.appendChild(figure);
    });
  }

  // 2. Mount 100vw Full-Bleed Wish-Driven Canvas 2D Fireworks Theater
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
      burstCountEl.textContent = `SHELLS · ${stage.getBurstCount()}`;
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
    const nx = 0.24 + Math.random() * 0.52;
    const ny = 0.2 + Math.random() * 0.24;
    stage.launchNormalized(nx, ny, activeShell, activePalette, text);
    if (wishInput) {
      wishInput.value = '';
    }
    syncBurstCount();
  });

  finaleBtn?.addEventListener('click', () => {
    stage.fireChoreographedSalvo(14);
    window.setTimeout(syncBurstCount, 450);
    window.setTimeout(syncBurstCount, 2400);
    window.setTimeout(syncBurstCount, 4600);
  });

  clearBtn?.addEventListener('click', () => {
    stage.clear();
  });

  if (typeof IntersectionObserver !== 'undefined') {
    let welcomed = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (welcomed) return;
        if (entries.some((e) => e.isIntersecting)) {
          welcomed = true;
          stage.launchNormalized(0.32, 0.28, 'chrysanthemum', 'gold');
          window.setTimeout(() => {
            stage.launchNormalized(0.68, 0.25, 'kamuro', 'vermilion');
            syncBurstCount();
          }, 500);
          syncBurstCount();
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(canvas);
  }
}
