import gsap from 'gsap';
import { CARILLON_SCALE } from '../core/audio-math.ts';
import { padTwo } from '../core/calendar.ts';
import type { ObservatoryAudioEngine } from '../engine/audio.ts';
import { CymaticsBackdrop } from '../engine/cymatics-canvas.ts';
import { renderBronzeBellSvg } from '../scenes/bronze-bell.ts';

type SequencerPreset = 'westminster' | 'kyoto' | 'observatory';

interface VoiceSpec {
  readonly label: string;
  readonly trigger: (
    audio: ObservatoryAudioEngine,
    cymatics: CymaticsBackdrop | null,
    stepIndex: number,
  ) => void;
}

const VOICES: readonly VoiceSpec[] = [
  {
    label: 'Great Bell',
    trigger: (audio, cymatics) => {
      audio.strikeBronzeBell(146.83);
      cymatics?.pulseBell();
    },
  },
  {
    label: 'Chime F#5',
    trigger: (audio, cymatics, s) => {
      audio.playCarillonNote(7, s / 11);
      cymatics?.pulseChime(s / 11, 7);
    },
  },
  {
    label: 'Chime D5',
    trigger: (audio, cymatics, s) => {
      audio.playCarillonNote(5, s / 11);
      cymatics?.pulseChime(s / 11, 5);
    },
  },
  {
    label: 'Chime A4',
    trigger: (audio, cymatics, s) => {
      audio.playCarillonNote(3, s / 11);
      cymatics?.pulseChime(s / 11, 3);
    },
  },
  {
    label: 'Escapement',
    trigger: (audio, _cymatics, s) => audio.playEscapementTick(s % 2 === 1),
  },
];

const PRESETS: Record<SequencerPreset, readonly (readonly number[])[]> = {
  westminster: [
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    [0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0],
    [0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1],
    [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0],
    [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
  ],
  kyoto: [
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0],
    [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0],
    [0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0],
    [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  ],
  observatory: [
    [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    [0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1],
    [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],
};

export interface BellInstrumentOptions {
  readonly audio: ObservatoryAudioEngine;
  readonly ensureAudioEnabled: () => Promise<void>;
}

export function initBellInstrumentFeature({
  audio,
  ensureAudioEnabled,
}: BellInstrumentOptions): void {
  const bellMount = document.getElementById('bronze-bell-mount');
  if (bellMount) {
    bellMount.innerHTML = renderBronzeBellSvg();
  }

  const cymaticsCanvas = document.getElementById('cymatics-canvas') as HTMLCanvasElement | null;
  const cymatics = cymaticsCanvas ? new CymaticsBackdrop(cymaticsCanvas) : null;

  const strikeBtn = document.getElementById('bell-strike-btn');
  const strikeCta = document.getElementById('bell-strike-cta');
  const tollCountEl = document.getElementById('bell-toll-count');
  const gridEl = document.getElementById('sequencer-grid');
  const playBtn = document.getElementById('seq-play-btn');
  const clearBtn = document.getElementById('seq-clear-btn');
  const presetGroup = document.getElementById('seq-preset-group');
  const chimeKeysEl = document.getElementById('chime-keys');
  const activeNoteEl = document.getElementById('active-note-readout');

  let tollCount = 0;
  let playing = false;
  let currentStep = -1;
  let intervalId: number | null = null;
  const pattern: boolean[][] = PRESETS.westminster.map((row) => row.map((v) => v === 1));

  const animateBellStrike = (): void => {
    const bellBody = document.getElementById('bell-body');
    const clapper = document.getElementById('bell-clapper');
    const rings = document.querySelectorAll<SVGCircleElement>('#bell-rings .bell-ring');

    if (bellBody) {
      gsap.killTweensOf(bellBody);
      gsap.fromTo(
        bellBody,
        { rotation: 9 },
        { rotation: 0, duration: 2.2, ease: 'elastic.out(1, 0.24)' },
      );
    }
    if (clapper) {
      gsap.killTweensOf(clapper);
      gsap.fromTo(
        clapper,
        { rotation: -16 },
        { rotation: 0, duration: 1.9, ease: 'elastic.out(1, 0.28)' },
      );
    }
    if (rings.length > 0) {
      gsap.killTweensOf(rings);
      gsap.fromTo(
        rings,
        { scale: 0.72, opacity: 0.85 },
        { scale: 1.25, opacity: 0, duration: 1.6, stagger: 0.14, ease: 'power2.out' },
      );
    }
  };

  const strikeBell = (fromUserGesture: boolean): void => {
    tollCount = (tollCount % 12) + 1;
    if (tollCountEl) {
      tollCountEl.textContent = `${padTwo(tollCount)} / 12`;
    }
    animateBellStrike();
    cymatics?.pulseBell();
    if (fromUserGesture) {
      void ensureAudioEnabled().then(() => audio.strikeBronzeBell(146.83));
    } else {
      audio.strikeBronzeBell(146.83);
    }
  };

  strikeBtn?.addEventListener('click', () => strikeBell(true));
  strikeCta?.addEventListener('click', () => strikeBell(true));

  const stepButtons: HTMLButtonElement[][] = [];
  if (gridEl) {
    VOICES.forEach((voice, rowIdx) => {
      const row = document.createElement('div');
      row.className = 'seq-row';
      row.role = 'row';

      const label = document.createElement('span');
      label.className = 'seq-voice-label';
      label.textContent = voice.label;
      row.appendChild(label);

      const rowBtns: HTMLButtonElement[] = [];
      for (let col = 0; col < 12; col += 1) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'seq-step';
        btn.setAttribute('aria-label', `${voice.label} beat ${col + 1}`);
        const isOn = pattern[rowIdx]?.[col] ?? false;
        btn.classList.toggle('is-on', isOn);
        btn.setAttribute('aria-pressed', String(isOn));

        btn.addEventListener('click', () => {
          const current = pattern[rowIdx]?.[col] ?? false;
          if (pattern[rowIdx]) {
            pattern[rowIdx]![col] = !current;
          }
          btn.classList.toggle('is-on', !current);
          btn.setAttribute('aria-pressed', String(!current));
        });

        row.appendChild(btn);
        rowBtns.push(btn);
      }

      stepButtons.push(rowBtns);
      gridEl.appendChild(row);
    });
  }

  const syncGridVisuals = (): void => {
    stepButtons.forEach((rowBtns, r) => {
      rowBtns.forEach((btn, c) => {
        const isOn = pattern[r]?.[c] ?? false;
        btn.classList.toggle('is-on', isOn);
        btn.setAttribute('aria-pressed', String(isOn));
        btn.classList.toggle('is-playhead', playing && c === currentStep);
      });
    });
  };

  const stopSequencer = (): void => {
    playing = false;
    currentStep = -1;
    if (intervalId !== null) {
      window.clearInterval(intervalId);
      intervalId = null;
    }
    if (playBtn) {
      playBtn.setAttribute('aria-pressed', 'false');
      playBtn.textContent = 'Play 12 Strokes';
    }
    syncGridVisuals();
  };

  const startSequencer = (): void => {
    void ensureAudioEnabled();
    playing = true;
    currentStep = -1;
    if (playBtn) {
      playBtn.setAttribute('aria-pressed', 'true');
      playBtn.textContent = 'Stop Sequencer';
    }

    const advance = (): void => {
      currentStep = (currentStep + 1) % 12;
      VOICES.forEach((voice, rowIdx) => {
        if (pattern[rowIdx]?.[currentStep]) {
          if (rowIdx === 0) {
            strikeBell(false);
          } else {
            voice.trigger(audio, cymatics, currentStep);
          }
        }
      });
      syncGridVisuals();
    };

    advance();
    intervalId = window.setInterval(advance, 510);
  };

  playBtn?.addEventListener('click', () => {
    if (playing) stopSequencer();
    else startSequencer();
  });

  clearBtn?.addEventListener('click', () => {
    for (const row of pattern) row.fill(false);
    syncGridVisuals();
  });

  presetGroup?.addEventListener('click', (event) => {
    const btn = (event.target as Element | null)?.closest<HTMLButtonElement>('[data-preset]');
    const presetName = btn?.dataset.preset as SequencerPreset | undefined;
    if (!presetName) return;
    const source = PRESETS[presetName];
    source.forEach((row, r) => {
      row.forEach((val, c) => {
        if (pattern[r]) pattern[r]![c] = val === 1;
      });
    });
    presetGroup
      .querySelectorAll('button')
      .forEach((b) => b.classList.toggle('is-active', b === btn));
    syncGridVisuals();
  });

  const keyButtons = new Map<string, HTMLButtonElement>();
  const playKeyIndex = (idx: number): void => {
    const note = CARILLON_SCALE[idx];
    if (!note) return;
    const normX = idx / (CARILLON_SCALE.length - 1);
    if (activeNoteEl) {
      activeNoteEl.textContent = `${note.label} · ${note.frequencyHz.toFixed(1)} HZ`;
    }
    cymatics?.pulseChime(normX, idx);
    const btn = keyButtons.get(note.key);
    if (btn) {
      btn.classList.add('is-struck');
      window.setTimeout(() => btn.classList.remove('is-struck'), 180);
    }
    void ensureAudioEnabled().then(() => {
      audio.playCarillonNote(idx, normX);
    });
  };

  if (chimeKeysEl) {
    CARILLON_SCALE.forEach((note, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chime-key';
      const kbd = document.createElement('kbd');
      kbd.textContent = note.key.toUpperCase();
      const label = document.createElement('span');
      label.textContent = note.label;
      btn.append(kbd, label);
      btn.addEventListener('click', () => playKeyIndex(idx));
      keyButtons.set(note.key, btn);
      chimeKeysEl.appendChild(btn);
    });
  }

  window.addEventListener('keydown', (event) => {
    const active = document.activeElement;
    if (
      active &&
      (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT')
    ) {
      return;
    }
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    const key = event.key.toLowerCase();
    const noteIdx = CARILLON_SCALE.findIndex((n) => n.key === key);
    if (noteIdx >= 0) {
      playKeyIndex(noteIdx);
      return;
    }

    if (event.code === 'Space') {
      const section = document.getElementById('act-carillon');
      if (section) {
        const rect = section.getBoundingClientRect();
        const inView =
          rect.top < window.innerHeight * 0.85 && rect.bottom > window.innerHeight * 0.15;
        if (inView) {
          event.preventDefault();
          strikeBell(true);
        }
      }
    }
  });
}
