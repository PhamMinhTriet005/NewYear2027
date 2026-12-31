import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/motion.css';

import { ObservatoryAudioEngine } from './engine/audio.ts';
import { initObservatoryMotion } from './engine/motion.ts';
import { initBellInstrumentFeature } from './features/bell-instrument.ts';
import { initCountdownFeature } from './features/countdown.ts';
import { initDispatchStudioFeature } from './features/dispatch-studio.ts';
import { initFireworksTheaterFeature } from './features/fireworks-theater.ts';
import { initMeridianWaveFeature } from './features/meridian-wave.ts';
import { initObservatoryCabinetFeature } from './features/observatory-cabinet.ts';
import { runObservatoryPreloader } from './features/preloader.ts';

export const PROJECT_TITLE = 'THE MERIDIAN OF 2027';

async function bootstrapObservatory(): Promise<void> {
  const audio = new ObservatoryAudioEngine();
  const audioToggleBtn = document.getElementById('audio-toggle');

  const syncAudioButton = (): void => {
    if (!audioToggleBtn) {
      return;
    }
    const on = audio.isEnabled();
    audioToggleBtn.textContent = on ? 'Sound · On' : 'Sound · Off';
    audioToggleBtn.setAttribute('aria-pressed', String(on));
  };

  const ensureAudioEnabled = async (): Promise<void> => {
    if (!audio.isEnabled()) {
      await audio.enable();
      syncAudioButton();
    }
  };

  audioToggleBtn?.addEventListener('click', async () => {
    const enabled = await audio.toggle();
    syncAudioButton();
    if (enabled) {
      audio.playCarillonNote(5, 0.5);
    }
  });

  // Mount DOM exhibitions before waiting on asset preloader so decode cache matches rendered elements
  initObservatoryCabinetFeature();
  initFireworksTheaterFeature(audio);
  initMeridianWaveFeature(audio);
  initBellInstrumentFeature({ audio, ensureAudioEnabled });
  initDispatchStudioFeature(audio);

  // Wait for fonts + archival plates + ornaments to decode cleanly before unveiling the page
  await runObservatoryPreloader();

  const motion = initObservatoryMotion();

  initCountdownFeature({
    audio,
    onScrollToHero: () => motion.scrollTo('#act-overture'),
  });

  document.documentElement.dataset.appReady = 'true';
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      () => {
        void bootstrapObservatory();
      },
      { once: true },
    );
  } else {
    void bootstrapObservatory();
  }
}
