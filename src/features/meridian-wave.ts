import { padTwo } from '../core/calendar.ts';
import {
  MERIDIAN_ZONES,
  WAVE_DURATION_HOURS,
  computeMidnightWaveState,
  getZoneMidnightUtcMs,
  scrubberHoursToUtcMs,
  utcMsToScrubberHours,
  type MeridianZone,
} from '../core/meridians.ts';
import type { ObservatoryAudioEngine } from '../engine/audio.ts';
import { renderMeridianMapSvg } from '../scenes/meridian-map.ts';

function formatUtcTimestamp(utcMs: number): string {
  const d = new Date(utcMs);
  const year = d.getUTCFullYear();
  const month = padTwo(d.getUTCMonth() + 1);
  const day = padTwo(d.getUTCDate());
  const hh = padTwo(d.getUTCHours());
  const mm = padTwo(d.getUTCMinutes());
  return `${year}-${month}-${day} ${hh}:${mm} UTC`;
}

function formatCountdownShort(ms: number): string {
  const mins = Math.max(0, Math.round(ms / 60_000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function initMeridianWaveFeature(audio: ObservatoryAudioEngine): void {
  const mapMount = document.getElementById('meridian-map-mount');
  const cityEl = document.getElementById('meridian-city');
  const regionEl = document.getElementById('meridian-region');
  const langEl = document.getElementById('meridian-lang');
  const greetingEl = document.getElementById('meridian-greeting');
  const countEl = document.getElementById('meridian-count');
  const nextEl = document.getElementById('meridian-next');
  const utcReadoutEl = document.getElementById('meridian-utc-readout');
  const scrubber = document.getElementById('meridian-scrubber') as HTMLInputElement | null;
  const playBtn = document.getElementById('meridian-sweep-play');
  const liveBtn = document.getElementById('meridian-live-btn');
  const presetsMount = document.getElementById('meridian-presets');

  if (!mapMount || !scrubber) {
    return;
  }

  let scrubberHours = 14; // Default view: Exact Prime Meridian UTC 00:00 crossing
  let liveMode = false;
  let sweeping = false;
  let selectedZoneId: string | null = 'utc+0000';
  let lastPingedZoneId: string | null = 'utc+0000';
  let sweepRaf: number | null = null;
  let lastFrameMs = 0;

  const renderWave = (utcMs: number, pingOnChange = false): void => {
    const state = computeMidnightWaveState(utcMs);
    const displayZone: MeridianZone =
      MERIDIAN_ZONES.find((z) => z.id === selectedZoneId) ?? state.activeZone ?? MERIDIAN_ZONES[0]!;

    mapMount.innerHTML = renderMeridianMapSvg(
      state.entries,
      state.midnightLongitudeDeg,
      displayZone.id,
    );

    if (utcReadoutEl) {
      utcReadoutEl.textContent = liveMode
        ? `LIVE EARTH · ${formatUtcTimestamp(utcMs)}`
        : formatUtcTimestamp(utcMs);
    }

    if (cityEl) {
      cityEl.textContent = `${displayZone.city} (${displayZone.offsetLabel})`;
    }
    if (regionEl) {
      regionEl.textContent = displayZone.region;
    }
    if (langEl) {
      langEl.textContent = displayZone.languageLabel;
    }
    if (greetingEl) {
      greetingEl.textContent = displayZone.greeting;
    }
    if (countEl) {
      countEl.textContent = `${state.arrivedCount} / ${state.totalOffsets} offsets in 2027`;
    }
    if (nextEl) {
      if (state.nextZone) {
        nextEl.textContent = `Next: ${state.nextZone.city} (${state.nextZone.offsetLabel}) in ${formatCountdownShort(state.msUntilNext)}`;
      } else {
        nextEl.textContent = 'All 38 global offsets have crossed into 2027.';
      }
    }

    if (pingOnChange && state.activeZone && state.activeZone.id !== lastPingedZoneId) {
      lastPingedZoneId = state.activeZone.id;
      selectedZoneId = state.activeZone.id;
      const idx = MERIDIAN_ZONES.findIndex((z) => z.id === state.activeZone?.id);
      const normX = (state.activeZone.lon + 180) / 360;
      audio.playCarillonNote(idx, normX);
    }
  };

  const stopSweep = (): void => {
    sweeping = false;
    if (sweepRaf !== null) {
      cancelAnimationFrame(sweepRaf);
      sweepRaf = null;
    }
    if (playBtn) {
      playBtn.setAttribute('aria-pressed', 'false');
      playBtn.textContent = 'Play 26h Sweep';
    }
  };

  const startSweep = (): void => {
    liveMode = false;
    liveBtn?.setAttribute('aria-pressed', 'false');
    sweeping = true;
    if (scrubberHours >= WAVE_DURATION_HOURS - 0.1) {
      scrubberHours = 0;
    }
    if (playBtn) {
      playBtn.setAttribute('aria-pressed', 'true');
      playBtn.textContent = 'Pause 26h Sweep';
    }
    lastFrameMs = performance.now();

    const step = (now: number): void => {
      if (!sweeping) {
        return;
      }
      const dt = Math.min(0.05, (now - lastFrameMs) / 1000);
      lastFrameMs = now;
      scrubberHours += dt * 1.65; // ~16 seconds for the complete 26-hour planetary sweep
      if (scrubberHours >= WAVE_DURATION_HOURS) {
        scrubberHours = WAVE_DURATION_HOURS;
        scrubber.value = scrubberHours.toFixed(2);
        renderWave(scrubberHoursToUtcMs(scrubberHours), true);
        stopSweep();
        return;
      }
      scrubber.value = scrubberHours.toFixed(2);
      renderWave(scrubberHoursToUtcMs(scrubberHours), true);
      sweepRaf = requestAnimationFrame(step);
    };
    sweepRaf = requestAnimationFrame(step);
  };

  // Delegated click & keyboard focus on any of the 38 SVG meridian beacons
  const focusZoneById = (zoneId: string): void => {
    const zone = MERIDIAN_ZONES.find((z) => z.id === zoneId);
    if (!zone) {
      return;
    }
    stopSweep();
    liveMode = false;
    liveBtn?.setAttribute('aria-pressed', 'false');
    selectedZoneId = zone.id;
    lastPingedZoneId = zone.id;
    const zoneUtc = getZoneMidnightUtcMs(zone);
    scrubberHours = utcMsToScrubberHours(zoneUtc);
    scrubber.value = scrubberHours.toFixed(2);
    renderWave(zoneUtc, false);
    const idx = MERIDIAN_ZONES.indexOf(zone);
    audio.playCarillonNote(idx, (zone.lon + 180) / 360);
  };

  mapMount.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    const beacon = target?.closest<SVGGElement>('[data-zone-id]');
    const zoneId = beacon?.dataset.zoneId;
    if (zoneId) {
      focusZoneById(zoneId);
    }
  });

  mapMount.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }
    const target = event.target as Element | null;
    const beacon = target?.closest<SVGGElement>('[data-zone-id]');
    const zoneId = beacon?.dataset.zoneId;
    if (zoneId) {
      event.preventDefault();
      focusZoneById(zoneId);
    }
  });

  scrubber.addEventListener('input', () => {
    stopSweep();
    liveMode = false;
    liveBtn?.setAttribute('aria-pressed', 'false');
    scrubberHours = Number(scrubber.value);
    const utcMs = scrubberHoursToUtcMs(scrubberHours);
    const state = computeMidnightWaveState(utcMs);
    selectedZoneId = state.activeZone?.id ?? MERIDIAN_ZONES[0]?.id ?? null;
    renderWave(utcMs, false);
  });

  playBtn?.addEventListener('click', () => {
    if (sweeping) {
      stopSweep();
    } else {
      startSweep();
    }
  });

  liveBtn?.addEventListener('click', () => {
    stopSweep();
    liveMode = !liveMode;
    liveBtn.setAttribute('aria-pressed', String(liveMode));
    if (liveMode) {
      const nowUtc = Date.now();
      scrubberHours = utcMsToScrubberHours(nowUtc);
      scrubber.value = scrubberHours.toFixed(2);
      const state = computeMidnightWaveState(nowUtc);
      selectedZoneId = state.activeZone?.id ?? state.nextZone?.id ?? null;
      renderWave(nowUtc, false);
    } else {
      renderWave(scrubberHoursToUtcMs(scrubberHours), false);
    }
  });

  // Quick-jump chips for 12 iconic worldwide meridians
  if (presetsMount) {
    const landmarkIds = [
      'utc+1400',
      'utc+1300',
      'utc+1100',
      'utc+0900',
      'utc+0700',
      'utc+0530',
      'utc+0400',
      'utc+0100',
      'utc+0000',
      'utc-0300',
      'utc-0500',
      'utc-1000',
      'utc-1200',
    ];
    for (const id of landmarkIds) {
      const zone = MERIDIAN_ZONES.find((z) => z.id === id);
      if (!zone) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.textContent = `${zone.city.split(' ')[0]} ${zone.offsetLabel.replace('UTC', '')}`;
      btn.addEventListener('click', () => focusZoneById(zone.id));
      presetsMount.appendChild(btn);
    }
  }

  // Periodic update when synced to Live Earth
  window.setInterval(() => {
    if (liveMode) {
      const nowUtc = Date.now();
      scrubberHours = utcMsToScrubberHours(nowUtc);
      scrubber.value = scrubberHours.toFixed(2);
      renderWave(nowUtc, true);
    }
  }, 1500);

  renderWave(scrubberHoursToUtcMs(scrubberHours), false);
}
