import {
  BRONZE_BELL_PARTIALS,
  CARILLON_SCALE,
  clampPan,
  speedOfSoundDelaySec,
} from '../core/audio-math.ts';
import type { ShellType } from './pyrotechnics-physics.ts';

/**
 * Zero-asset procedural Web Audio soundscape engine:
 *  - Remains inert until explicit user gesture
 *  - Master DynamicsCompressorNode + synthesized 2.2s stereo open-air ConvolverNode reverb
 *  - 10-partial inharmonic cast-bronze bell, 3-stage speed-of-sound stereo fireworks,
 *    horological escapement tick, and harmonic D-major pentatonic carillon.
 */
export class ObservatoryAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = false;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public async enable(): Promise<boolean> {
    if (!this.ctx) {
      const AudioCtor = window.AudioContext;
      if (!AudioCtor) {
        return false;
      }
      const ctx = new AudioCtor();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.2;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.72;

      const convolver = ctx.createConvolver();
      convolver.buffer = this.createImpulseResponse(ctx, 2.2, 2.6);

      const reverbSend = ctx.createGain();
      reverbSend.gain.value = 0.34;

      masterGain.connect(compressor);
      reverbSend.connect(convolver);
      convolver.connect(compressor);
      compressor.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = masterGain;
      this.reverbSend = reverbSend;
      this.noiseBuffer = this.createNoiseBuffer(ctx, 2.0);
    }

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    this.enabled = true;
    return true;
  }

  public disable(): void {
    this.enabled = false;
    if (this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend();
    }
  }

  public async toggle(): Promise<boolean> {
    if (this.enabled) {
      this.disable();
      return false;
    }
    return this.enable();
  }

  public strikeBronzeBell(fundamentalHz = 146.83): void {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.reverbSend) {
      return;
    }
    const ctx = this.ctx;
    const now = ctx.currentTime + 0.005;

    // Clapper strike transient (short metallic bandpass click)
    if (this.noiseBuffer) {
      const click = ctx.createBufferSource();
      click.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = fundamentalHz * 7.2;
      bp.Q.value = 4.5;
      const clickGain = ctx.createGain();
      clickGain.gain.setValueAtTime(0.32, now);
      clickGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.045);

      click.connect(bp);
      bp.connect(clickGain);
      clickGain.connect(this.masterGain);
      clickGain.connect(this.reverbSend);
      click.start(now);
      click.stop(now + 0.06);
    }

    // 10 inharmonic cast-bronze modal partials with paired beating shimmer
    for (const partial of BRONZE_BELL_PARTIALS) {
      const baseFreq = fundamentalHz * partial.ratio;
      const oscCount = partial.beatHz > 0 ? 2 : 1;

      for (let i = 0; i < oscCount; i += 1) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = i === 0 ? baseFreq : baseFreq + partial.beatHz;

        const g = ctx.createGain();
        const peak = (partial.gain / oscCount) * 0.24;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(peak, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + partial.decaySec);

        osc.connect(g);
        g.connect(this.masterGain);
        g.connect(this.reverbSend);
        osc.start(now);
        osc.stop(now + partial.decaySec + 0.05);
      }
    }
  }

  public playEscapementTick(isTock: boolean): void {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.noiseBuffer) {
      return;
    }
    const ctx = this.ctx;
    const now = ctx.currentTime + 0.002;

    const freqs = isTock ? [2200, 4400] : [2800, 5200];
    for (const f of freqs) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = f;
      filter.Q.value = 10;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.012);

      src.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      src.start(now, Math.random() * 1.4, 0.016);
    }
  }

  public playCarillonNote(noteIndex: number, normalizedX = 0.5): void {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.reverbSend) {
      return;
    }
    const note =
      CARILLON_SCALE[
        ((noteIndex % CARILLON_SCALE.length) + CARILLON_SCALE.length) % CARILLON_SCALE.length
      ]!;
    const ctx = this.ctx;
    const now = ctx.currentTime + 0.004;

    const panner = ctx.createStereoPanner();
    panner.pan.value = clampPan(normalizedX);
    panner.connect(this.masterGain);
    panner.connect(this.reverbSend);

    const ratios = [1.0, 2.0, 2.756];
    const gains = [0.22, 0.09, 0.045];
    const decays = [2.1, 1.15, 0.65];

    for (let i = 0; i < ratios.length; i += 1) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = note.frequencyHz * ratios[i]!;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gains[i]!, now + 0.007);
      g.gain.exponentialRampToValueAtTime(0.0001, now + decays[i]!);

      osc.connect(g);
      g.connect(panner);
      osc.start(now);
      osc.stop(now + decays[i]! + 0.05);
    }
  }

  public playFireworkLaunch(normalizedX: number): void {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.noiseBuffer) {
      return;
    }
    const ctx = this.ctx;
    const now = ctx.currentTime + 0.004;

    const panner = ctx.createStereoPanner();
    panner.pan.value = clampPan(normalizedX);
    panner.connect(this.masterGain);

    // Mortar thump
    const thump = ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(125, now);
    thump.frequency.exponentialRampToValueAtTime(32, now + 0.22);

    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0.24, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    thump.connect(thumpGain);
    thumpGain.connect(panner);
    thump.start(now);
    thump.stop(now + 0.26);

    // Ascending bandpass hiss
    const hiss = ctx.createBufferSource();
    hiss.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1100, now);
    bp.frequency.exponentialRampToValueAtTime(2900, now + 0.52);
    bp.Q.value = 3.2;

    const hissGain = ctx.createGain();
    hissGain.gain.setValueAtTime(0.001, now);
    hissGain.gain.linearRampToValueAtTime(0.055, now + 0.08);
    hissGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);

    hiss.connect(bp);
    bp.connect(hissGain);
    hissGain.connect(panner);
    hiss.start(now, Math.random() * 1.2, 0.58);
  }

  public playFireworkBurst(
    normalizedX: number,
    normalizedAltitude: number,
    shellType: ShellType,
  ): void {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.reverbSend || !this.noiseBuffer) {
      return;
    }
    const ctx = this.ctx;
    const delay = speedOfSoundDelaySec(normalizedAltitude);
    const start = ctx.currentTime + delay;

    const panner = ctx.createStereoPanner();
    panner.pan.value = clampPan(normalizedX);
    panner.connect(this.masterGain);
    panner.connect(this.reverbSend);

    // Lowpass boom body
    const boom = ctx.createBufferSource();
    boom.buffer = this.noiseBuffer;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(shellType === 'willow' ? 620 : 880, start);
    lp.frequency.exponentialRampToValueAtTime(95, start + 0.72);

    const boomGain = ctx.createGain();
    boomGain.gain.setValueAtTime(0.32, start);
    boomGain.gain.exponentialRampToValueAtTime(0.001, start + 0.85);

    boom.connect(lp);
    lp.connect(boomGain);
    boomGain.connect(panner);
    boom.start(start, Math.random() * 0.9, 0.9);

    // Sub-bass air punch
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(84, start);
    sub.frequency.exponentialRampToValueAtTime(26, start + 0.34);
    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.26, start);
    subGain.gain.exponentialRampToValueAtTime(0.001, start + 0.38);
    sub.connect(subGain);
    subGain.connect(panner);
    sub.start(start);
    sub.stop(start + 0.4);

    // Staggered star crackle tail
    const crackleCount = shellType === 'kamuro' ? 28 : shellType === 'crossette' ? 22 : 14;
    for (let i = 0; i < crackleCount; i += 1) {
      const t = start + 0.14 + Math.random() * 0.95;
      const snap = ctx.createBufferSource();
      snap.buffer = this.noiseBuffer;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 3200 + Math.random() * 2400;

      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.055 * (0.4 + Math.random() * 0.6), t);
      sg.gain.exponentialRampToValueAtTime(0.0005, t + 0.032);

      snap.connect(hp);
      hp.connect(sg);
      sg.connect(panner);
      snap.start(t, Math.random() * 1.6, 0.04);
    }
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const sampleCount = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      channel[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private createImpulseResponse(
    ctx: AudioContext,
    durationSec: number,
    decay: number,
  ): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * durationSec);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch += 1) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i += 1) {
        const env = Math.pow(1 - i / length, decay);
        data[i] = (Math.random() * 2 - 1) * env * 0.45;
      }
    }
    return impulse;
  }
}
