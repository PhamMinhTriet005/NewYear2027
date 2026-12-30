import { ARCHIVAL_ORNAMENTS, ARCHIVAL_PLATES, type ArchivalPlate } from '../data/assets.ts';
import { renderConstellationsSvg } from '../scenes/constellations.ts';

type CabinetFilter = 'all' | 'celestial' | 'horology';

export function initObservatoryCabinetFeature(): void {
  const constMount = document.getElementById('constellations-mount');
  if (constMount) {
    constMount.innerHTML = renderConstellationsSvg();
  }

  // Populate Act VII Global Provenance Ledger (all 22 verified works)
  const provenanceList = document.getElementById('provenance-list');
  if (provenanceList) {
    for (const plate of ARCHIVAL_PLATES) {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = plate.title;
      const meta = document.createTextNode(
        ` — ${plate.creator} (${plate.origin}, ${plate.year}). ${plate.license}. `,
      );
      const link = document.createElement('a');
      link.href = plate.sourceUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = plate.institution;
      li.append(strong, meta, link);
      provenanceList.appendChild(li);
    }

    for (const orn of ARCHIVAL_ORNAMENTS) {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = `${orn.title} (SVG Ornament)`;
      const meta = document.createTextNode(` — ${orn.creator} (${orn.year}). ${orn.license}. `);
      const link = document.createElement('a');
      link.href = orn.sourceUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Wikimedia Commons';
      li.append(strong, meta, link);
      provenanceList.appendChild(li);
    }
  }

  // Interactive Act IV Archival Plate Cabinet
  const allPlates = ARCHIVAL_PLATES.filter(
    (p) => p.category === 'celestial' || p.category === 'horology',
  );
  const filtersEl = document.getElementById('cabinet-filters');
  const stripEl = document.getElementById('cabinet-strip');
  const mainImg = document.getElementById('cabinet-main-img') as HTMLImageElement | null;
  const matteEl = document.getElementById('cabinet-matte');
  const counterEl = document.getElementById('cabinet-counter');
  const originEl = document.getElementById('cabinet-origin');
  const titleEl = document.getElementById('cabinet-title');
  const creatorEl = document.getElementById('cabinet-creator');
  const noteEl = document.getElementById('cabinet-note');
  const provenanceEl = document.getElementById('cabinet-provenance');
  const prevBtn = document.getElementById('cabinet-prev');
  const nextBtn = document.getElementById('cabinet-next');

  if (!stripEl || !mainImg) {
    return;
  }

  let currentFilter: CabinetFilter = 'all';
  let visiblePlates: readonly ArchivalPlate[] = allPlates;
  let activeIndex = 0;

  const renderPlate = (index: number): void => {
    if (visiblePlates.length === 0) return;
    activeIndex = ((index % visiblePlates.length) + visiblePlates.length) % visiblePlates.length;
    const plate = visiblePlates[activeIndex]!;

    mainImg.src = plate.src;
    mainImg.alt = `${plate.title} by ${plate.creator}`;
    if (counterEl) {
      const idxLabel = String(activeIndex + 1).padStart(2, '0');
      const totalLabel = String(visiblePlates.length).padStart(2, '0');
      counterEl.textContent = `PLATE ${idxLabel} / ${totalLabel}`;
    }
    if (originEl) originEl.textContent = `${plate.origin.toUpperCase()} · ${plate.year}`;
    if (titleEl) titleEl.textContent = plate.title;
    if (creatorEl) creatorEl.textContent = plate.creator;
    if (noteEl) noteEl.textContent = plate.note;
    if (provenanceEl) provenanceEl.textContent = `${plate.institution} · ${plate.license}`;

    stripEl.querySelectorAll<HTMLButtonElement>('.cabinet-thumb').forEach((btn, idx) => {
      const isActive = idx === activeIndex;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });
  };

  const renderStrip = (): void => {
    stripEl.replaceChildren();
    visiblePlates.forEach((plate, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cabinet-thumb';
      btn.role = 'option';

      const thumb = document.createElement('img');
      thumb.src = plate.src;
      thumb.alt = plate.title;
      thumb.loading = 'lazy';

      const label = document.createElement('span');
      label.textContent = `${plate.origin.split(',')[0]} · ${plate.year}`;

      btn.append(thumb, label);
      btn.addEventListener('click', () => renderPlate(idx));
      stripEl.appendChild(btn);
    });
    renderPlate(0);
  };

  filtersEl?.addEventListener('click', (event) => {
    const btn = (event.target as Element | null)?.closest<HTMLButtonElement>('[data-filter]');
    const filter = btn?.dataset.filter as CabinetFilter | undefined;
    if (!filter) return;
    currentFilter = filter;
    visiblePlates =
      currentFilter === 'all' ? allPlates : allPlates.filter((p) => p.category === currentFilter);
    filtersEl.querySelectorAll('button').forEach((b) => b.classList.toggle('is-active', b === btn));
    renderStrip();
  });

  prevBtn?.addEventListener('click', () => renderPlate(activeIndex - 1));
  nextBtn?.addEventListener('click', () => renderPlate(activeIndex + 1));

  stripEl.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      renderPlate(activeIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      renderPlate(activeIndex - 1);
    }
  });

  // Subtle museum matte perspective tilt (skipped under reduced motion)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (matteEl && !reducedMotion) {
    matteEl.addEventListener('pointermove', (event) => {
      const rect = matteEl.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      matteEl.style.transform = `perspective(900px) rotateY(${(nx * 4.5).toFixed(2)}deg) rotateX(${(-ny * 4.5).toFixed(2)}deg)`;
    });
    matteEl.addEventListener('pointerleave', () => {
      matteEl.style.transform = '';
    });
  }

  renderStrip();
}
