import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/motion.css';

import { EPHEMERIS_MILESTONES } from './core/calendar.ts';
import { NEW_YEAR_2027_UTC_MS } from './core/calendar.ts';
import { computeMidnightWaveState } from './core/meridians.ts';
import { renderBronzeBellSvg } from './scenes/bronze-bell.ts';
import { renderConstellationsSvg } from './scenes/constellations.ts';
import { renderEphemerisDiagramSvg, renderEscapementDialSvg } from './scenes/escapement-dial.ts';
import { renderMeridianMapSvg } from './scenes/meridian-map.ts';
import { renderDispatchEmblemSvg, renderWaxSealSvg } from './scenes/wax-seal.ts';

export const PROJECT_TITLE = 'THE MERIDIAN OF 2027';

function mountStaticScenes(): void {
  const escapementMount = document.getElementById('escapement-mount');
  if (escapementMount) {
    escapementMount.innerHTML = renderEscapementDialSvg();
  }

  const ephemerisMount = document.getElementById('ephemeris-svg-mount');
  if (ephemerisMount && EPHEMERIS_MILESTONES[0]) {
    ephemerisMount.innerHTML = renderEphemerisDiagramSvg(EPHEMERIS_MILESTONES[0]);
  }

  const mapMount = document.getElementById('meridian-map-mount');
  if (mapMount) {
    const wave = computeMidnightWaveState(NEW_YEAR_2027_UTC_MS);
    mapMount.innerHTML = renderMeridianMapSvg(wave.entries, wave.midnightLongitudeDeg, 'utc+0000');
  }

  const constMount = document.getElementById('constellations-mount');
  if (constMount) {
    constMount.innerHTML = renderConstellationsSvg();
  }

  const bellMount = document.getElementById('bronze-bell-mount');
  if (bellMount) {
    bellMount.innerHTML = renderBronzeBellSvg();
  }

  const emblemMount = document.getElementById('dispatch-emblem-mount');
  if (emblemMount) {
    emblemMount.innerHTML = renderDispatchEmblemSvg('sirius');
  }

  const sealMount = document.getElementById('wax-seal-mount');
  if (sealMount) {
    sealMount.innerHTML = renderWaxSealSvg('mmxxvii');
  }
}

if (typeof document !== 'undefined') {
  mountStaticScenes();
  document.documentElement.dataset.appReady = 'true';
}
