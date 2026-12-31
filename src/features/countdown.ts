import gsap from 'gsap';
import {
  EPHEMERIS_MILESTONES,
  RehearsalClock,
  computeCountdownSnapshot,
  getNewYearTargetMs,
  padTwo,
  type ClockMode,
} from '../core/calendar.ts';
import type { ObservatoryAudioEngine } from '../engine/audio.ts';
import { PyrotechnicsStage } from '../engine/pyrotechnics-canvas.ts';
import { observeElementVisibility } from '../engine/viewport-gate.ts';
import { renderEphemerisDiagramSvg, renderEscapementDialSvg } from '../scenes/escapement-dial.ts';

export interface CountdownOptions {
  readonly audio: ObservatoryAudioEngine;
  readonly onScrollToHero: () => void;
}

export function initCountdownFeature({ audio, onScrollToHero }: CountdownOptions): void {
  const escapementMount = document.getElementById('escapement-mount');
  if (escapementMount) {
    escapementMount.innerHTML = renderEscapementDialSvg();
  }

  const heroCanvas = document.getElementById('hero-sky-canvas') as HTMLCanvasElement | null;
  const heroStage = heroCanvas
    ? new PyrotechnicsStage(heroCanvas, {
        transparentBackdrop: true,
        showStarfield: true,
        showWaterReflection: false,
        onLaunch: (nx) => audio.playFireworkLaunch(nx),
        onDetonate: (ev) =>
          audio.playFireworkBurst(ev.normalizedX, ev.normalizedAltitude, ev.shellType),
      })
    : null;

  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minutesEl = document.getElementById('cd-minutes');
  const secondsEl = document.getElementById('cd-seconds');
  const statusEl = document.getElementById('countdown-status-label');
  const footnoteEl = document.getElementById('countdown-footnote');
  const activeYearEl = document.getElementById('active-year-value');
  const yearApertureEl = document.getElementById('year-aperture');
  const tensionReadoutEl = document.getElementById('spring-tension-readout');
  const modeToggleBtn = document.getElementById('clock-mode-toggle');
  const rehearseHeroBtn = document.getElementById('rehearse-hero-btn');
  const rehearseNavBtn = document.getElementById('rehearse-nav-btn');
  const heroSalvoBtn = document.getElementById('hero-salvo-btn');

  // Animated SVG sub-elements inside the regulator escapement dial
  const balanceEl = document.getElementById('escapement-balance');
  const palletEl = document.getElementById('escapement-pallet');
  const wheelEl = document.getElementById('escapement-wheel');
  const secondHandEl = document.getElementById('escapement-second-hand');
  const tensionArcEl = document.getElementById('escapement-tension-arc');
  const dialYearTextEl = document.getElementById('escapement-year-text');

  const rehearsal = new RehearsalClock();
  let mode: ClockMode = 'local';
  let lastTickSecond = -1;
  let escapeStepDeg = 0;
  let isTock = false;
  let celebratedRealMidnight = false;

  let clockRafId: number | null = null;
  let heroVisible = true;
  let wakeClock: (() => void) | null = null;

  const triggerMidnightCelebration = (): void => {
    audio.strikeBronzeBell(146.83);
    heroStage?.fireChoreographedSalvo(8);
    if (yearApertureEl) {
      gsap.fromTo(
        yearApertureEl,
        { scale: 1.24 },
        { scale: 1, duration: 0.55, ease: 'elastic.out(1, 0.5)' },
      );
    }
  };

  const startRehearsal = (): void => {
    rehearsal.start(Date.now(), 10, 14);
    lastTickSecond = -1;
    if (rehearseHeroBtn) {
      rehearseHeroBtn.textContent = 'Rehearsing T-10s...';
    }
    onScrollToHero();
    wakeClock?.();
  };

  modeToggleBtn?.addEventListener('click', () => {
    mode = mode === 'local' ? 'utc' : 'local';
    modeToggleBtn.textContent = mode === 'local' ? 'Clock · Local' : 'Clock · UTC';
    rehearsal.stop();
    if (rehearseHeroBtn) {
      rehearseHeroBtn.textContent = 'Rehearse Midnight (T-10s)';
    }
    wakeClock?.();
  });

  rehearseHeroBtn?.addEventListener('click', () => {
    if (rehearsal.isActive()) {
      rehearsal.stop();
      rehearseHeroBtn.textContent = 'Rehearse Midnight (T-10s)';
    } else {
      startRehearsal();
    }
  });

  rehearseNavBtn?.addEventListener('click', () => {
    startRehearsal();
  });

  heroSalvoBtn?.addEventListener('click', () => {
    heroStage?.fireChoreographedSalvo(6);
  });

  const ARC_CIRCUMFERENCE = 836;
  const heroSection = document.getElementById('act-overture');

  const scheduleClockFrame = (): void => {
    if (clockRafId !== null || (!heroVisible && !rehearsal.isActive())) {
      return;
    }
    clockRafId = requestAnimationFrame(updateFrame);
  };
  wakeClock = scheduleClockFrame;

  const stopClockLoop = (): void => {
    if (clockRafId !== null) {
      cancelAnimationFrame(clockRafId);
      clockRafId = null;
    }
  };

  const updateFrame = (): void => {
    clockRafId = null;
    const realNowMs = Date.now();
    const targetMs = getNewYearTargetMs(mode);
    const sampled = rehearsal.sample(realNowMs, targetMs);
    const isRehearsal = rehearsal.isActive();

    if (sampled.finished && rehearseHeroBtn) {
      rehearseHeroBtn.textContent = 'Rehearse Midnight (T-10s)';
    }

    const snap = computeCountdownSnapshot(sampled.simulatedNowMs, targetMs, mode, isRehearsal);

    if (daysEl) daysEl.textContent = padTwo(snap.days);
    if (hoursEl) hoursEl.textContent = padTwo(snap.hours);
    if (minutesEl) minutesEl.textContent = padTwo(snap.minutes);
    if (secondsEl) secondsEl.textContent = padTwo(snap.seconds);

    if (activeYearEl) activeYearEl.textContent = String(snap.activeYear);
    if (dialYearTextEl) dialYearTextEl.textContent = String(snap.activeYear);
    yearApertureEl?.classList.toggle('is-2027', snap.activeYear === 2027);

    if (statusEl) {
      if (snap.isRehearsal) {
        statusEl.textContent = snap.isPast
          ? 'REHEARSAL · ZERO HOUR REACHED — WELCOME TO 2027'
          : 'REHEARSAL · WINDING MECHANICAL MIDNIGHT JUMPER';
      } else if (snap.isPast) {
        statusEl.textContent =
          mode === 'utc' ? 'ELAPSED IN 2027 · UTC MERIDIAN' : 'ELAPSED IN 2027 · LOCAL TIME';
      } else {
        statusEl.textContent =
          mode === 'utc' ? 'TIME TO UTC MIDNIGHT (GREENWICH)' : 'TIME TO LOCAL MIDNIGHT';
      }
    }

    if (footnoteEl) {
      if (snap.isRehearsal) {
        footnoteEl.textContent = snap.isPast
          ? 'Jumper snapped to 2027. Returning to live observatory time automatically.'
          : 'Jumper spring tension rising toward 100% — watch the escapement crown at 00:00.';
      } else if (snap.isPast) {
        footnoteEl.textContent =
          'Your meridian has entered 2027. Press Rehearse Midnight anytime to replay the final ten seconds.';
      } else {
        footnoteEl.textContent =
          'Escapement calibrated to live civil time. Rehearsal winds the jumper spring to 23:59:50 on demand.';
      }
    }

    // Mechanical escapement visual animation
    const wholeSec = Math.floor(sampled.simulatedNowMs / 1000);
    if (wholeSec !== lastTickSecond) {
      lastTickSecond = wholeSec;
      escapeStepDeg = (escapeStepDeg + 24) % 360;
      isTock = !isTock;
      if (snap.isRehearsal || (!snap.isPast && snap.deltaMs <= 60_000)) {
        audio.playEscapementTick(isTock);
      }
    }

    const phase = snap.secondProgress * Math.PI * 2;
    const balanceAngle = Math.sin(phase) * 34;
    const palletAngle = isTock ? 7 : -7;
    const handAngle =
      ((snap.isPast ? snap.seconds : (60 - snap.seconds) % 60) + snap.secondProgress) * 6;

    balanceEl?.setAttribute('transform', `rotate(${balanceAngle.toFixed(1)})`);
    palletEl?.setAttribute('transform', `rotate(${palletAngle})`);
    wheelEl?.setAttribute('transform', `rotate(${escapeStepDeg})`);
    secondHandEl?.setAttribute('transform', `rotate(${handAngle.toFixed(1)} 220 220)`);

    const offset = ARC_CIRCUMFERENCE * (1 - snap.springTension);
    tensionArcEl?.setAttribute('stroke-dashoffset', offset.toFixed(1));
    if (tensionReadoutEl) {
      tensionReadoutEl.textContent = `JUMPER TENSION · ${Math.round(snap.springTension * 100)}%`;
    }

    if (sampled.justCrossedMidnight) {
      triggerMidnightCelebration();
    } else if (
      !snap.isRehearsal &&
      snap.isPast &&
      Math.abs(snap.deltaMs) < 1500 &&
      !celebratedRealMidnight
    ) {
      celebratedRealMidnight = true;
      triggerMidnightCelebration();
    }

    if (heroVisible || rehearsal.isActive()) {
      scheduleClockFrame();
    }
  };

  if (heroSection) {
    const gate = observeElementVisibility(heroSection, (isVisible) => {
      heroVisible = isVisible;
      if (isVisible || rehearsal.isActive()) {
        scheduleClockFrame();
      } else {
        stopClockLoop();
      }
    });
    heroVisible = gate.isActive();
  }
  updateFrame();

  // Wire Early-2027 Celestial Ephemeris Ribbon
  initEphemerisRibbon();
}

function initEphemerisRibbon(): void {
  const tabsContainer = document.getElementById('ephemeris-tabs');
  const svgMount = document.getElementById('ephemeris-svg-mount');
  const dateEl = document.getElementById('eph-date');
  const utcEl = document.getElementById('eph-utc');
  const titleEl = document.getElementById('eph-title');
  const subEl = document.getElementById('eph-subtitle');
  const summaryEl = document.getElementById('eph-summary');
  const coordEl = document.getElementById('eph-coord');
  const moonEl = document.getElementById('eph-moon');

  if (!tabsContainer) {
    return;
  }

  let activeIndex = 0;

  const renderSelected = (index: number): void => {
    const milestone = EPHEMERIS_MILESTONES[index];
    if (!milestone) {
      return;
    }
    activeIndex = index;

    if (svgMount) svgMount.innerHTML = renderEphemerisDiagramSvg(milestone);
    if (dateEl) dateEl.textContent = milestone.dateLabel;
    if (utcEl) utcEl.textContent = milestone.utcLabel;
    if (titleEl) titleEl.textContent = milestone.title;
    if (subEl) subEl.textContent = milestone.subtitle;
    if (summaryEl) summaryEl.textContent = milestone.summary;
    if (coordEl) coordEl.textContent = milestone.coordinate;
    if (moonEl) moonEl.textContent = `MOON · ${milestone.moonLabel}`;

    tabsContainer.querySelectorAll<HTMLButtonElement>('button').forEach((btn, idx) => {
      const selected = idx === activeIndex;
      btn.classList.toggle('is-active', selected);
      btn.setAttribute('aria-selected', String(selected));
    });
  };

  EPHEMERIS_MILESTONES.forEach((m, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip';
    btn.role = 'tab';
    btn.textContent = m.dateLabel.split(' · ')[0] ?? m.dateLabel;
    btn.addEventListener('click', () => renderSelected(idx));
    tabsContainer.appendChild(btn);
  });

  renderSelected(0);
}
