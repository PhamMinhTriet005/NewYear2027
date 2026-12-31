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

  const allPlates = ARCHIVAL_PLATES.filter(
    (p) => p.category === 'celestial' || p.category === 'horology',
  );
  const filtersEl = document.getElementById('cabinet-filters');
  const stripEl = document.getElementById('cabinet-strip');
  const mainImg = document.getElementById('cabinet-main-img') as HTMLImageElement | null;
  const vitrineEl = document.getElementById('cabinet-matte');
  const loupeEl = document.getElementById('plate-loupe');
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
    if (loupeEl) {
      loupeEl.style.backgroundImage = `url("${plate.src}")`;
    }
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
      thumb.decoding = 'async';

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

  // 2.4x Interactive Observatory Brass Magnifying Loupe over the active high-res plate
  if (vitrineEl && loupeEl) {
    const ZOOM = 2.4;
    const LOUPE_HALF = 84;

    vitrineEl.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch' || !mainImg.naturalWidth || !mainImg.naturalHeight) {
        return;
      }
      const vitRect = vitrineEl.getBoundingClientRect();
      const imgRect = mainImg.getBoundingClientRect();

      // Compute exact rendered bounds of object-fit: contain image
      const natRatio = mainImg.naturalWidth / mainImg.naturalHeight;
      const boxRatio = imgRect.width / imgRect.height;
      let renderW = imgRect.width;
      let renderH = imgRect.height;
      let offsetX = imgRect.left - vitRect.left;
      let offsetY = imgRect.top - vitRect.top;

      if (natRatio > boxRatio) {
        renderH = imgRect.width / natRatio;
        offsetY += (imgRect.height - renderH) * 0.5;
      } else {
        renderW = imgRect.height * natRatio;
        offsetX += (imgRect.width - renderW) * 0.5;
      }

      const relX = event.clientX - vitRect.left;
      const relY = event.clientY - vitRect.top;
      const insideImg =
        relX >= offsetX &&
        relX <= offsetX + renderW &&
        relY >= offsetY &&
        relY <= offsetY + renderH;

      if (!insideImg) {
        loupeEl.classList.remove('is-active');
        return;
      }

      const imgX = relX - offsetX;
      const imgY = relY - offsetY;
      const bgW = renderW * ZOOM;
      const bgH = renderH * ZOOM;
      const bgPosX = -(imgX * ZOOM - LOUPE_HALF);
      const bgPosY = -(imgY * ZOOM - LOUPE_HALF);

      loupeEl.style.left = `${relX.toFixed(1)}px`;
      loupeEl.style.top = `${relY.toFixed(1)}px`;
      loupeEl.style.backgroundSize = `${bgW.toFixed(1)}px ${bgH.toFixed(1)}px`;
      loupeEl.style.backgroundPosition = `${bgPosX.toFixed(1)}px ${bgPosY.toFixed(1)}px`;
      loupeEl.classList.add('is-active');
    });

    vitrineEl.addEventListener('pointerleave', () => {
      loupeEl.classList.remove('is-active');
    });
  }

  renderStrip();
}
