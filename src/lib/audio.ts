import { asset } from "./asset";
/**
 * Audio engine for BLUE LOCK: PEAK MOMENTS.
 * - Opt-in only (OFF by default).
 * - Automatically checks for optional Higgsfield-generated audio files in `/audio/`
 *   (`stadium-ambience.mp3`, `ego-pulse.mp3`, `sfx-impact.mp3`) and plays them if present.
 * - Falls back cleanly to a multi-layered Web Audio API procedural soundscape:
 *   1) Night-stadium crowd ambience (bandpass-filtered pink/brown noise + slow swell)
 *   2) Sub-bass ego pulse / heartbeat drone
 *   3) Crisp kinetic manga-slash & strike impact SFX
 */

class EgoAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private crowdNoise: AudioBufferSourceNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private crowdFilter: BiquadFilterNode | null = null;

  private ambienceEl: HTMLAudioElement | null = null;
  private pulseUrl: string | null = null;
  private impactUrl: string | null = null;
  private customFilesChecked = false;
  private usingCustomAmbience = false;

  private enabled = false;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public toggle(): boolean {
    if (this.enabled) {
      this.disable();
    } else {
      this.enable();
    }
    return this.enabled;
  }

  /**
   * Set NEXT_PUBLIC_ENABLE_CUSTOM_AUDIO=true once Higgsfield audio assets
   * (`public/audio/stadium-ambience.mp3`, `ego-pulse.mp3`, `sfx-impact.mp3`) are added.
   * Keeps console/network clean (zero 404 probes) while running on the Web Audio API fallback.
   */
  private async probeOptionalAudioFiles(): Promise<void> {
    if (
      this.customFilesChecked ||
      typeof window === "undefined" ||
      process.env.NEXT_PUBLIC_ENABLE_CUSTOM_AUDIO !== "true"
    ) {
      return;
    }
    this.customFilesChecked = true;

    const checkFile = async (path: string): Promise<string | null> => {
      try {
        const res = await fetch(path, { method: "HEAD" });
        return res.ok ? path : null;
      } catch {
        return null;
      }
    };

    const [ambience, pulse, impact] = await Promise.all([
      checkFile(asset("/audio/stadium-ambience.mp3")),
      checkFile(asset("/audio/ego-pulse.mp3")),
      checkFile(asset("/audio/sfx-impact.mp3")),
    ]);

    this.pulseUrl = pulse;
    this.impactUrl = impact;

    if (ambience) {
      this.ambienceEl = new Audio(ambience);
      this.ambienceEl.loop = true;
      this.ambienceEl.volume = 0.28;
      this.usingCustomAmbience = true;
      if (this.enabled) {
        void this.ambienceEl.play().catch(() => {});
      }
    }
  }

  private initSynthGraph(): void {
    if (this.ctx || typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    // 1. Sub-bass ego drone filter
    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = "lowpass";
    this.filter.frequency.setValueAtTime(145, this.ctx.currentTime);
    this.filter.Q.setValueAtTime(4.2, this.ctx.currentTime);
    this.filter.connect(this.masterGain);

    this.droneOsc = this.ctx.createOscillator();
    this.droneOsc.type = "sawtooth";
    this.droneOsc.frequency.setValueAtTime(46.25, this.ctx.currentTime);
    const droneGain = this.ctx.createGain();
    droneGain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    this.droneOsc.connect(droneGain);
    droneGain.connect(this.filter);

    this.subOsc = this.ctx.createOscillator();
    this.subOsc.type = "sine";
    this.subOsc.frequency.setValueAtTime(36.71, this.ctx.currentTime);
    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.24, this.ctx.currentTime);
    this.subOsc.connect(subGain);
    subGain.connect(this.masterGain);

    // 2. Synthesized low night-stadium crowd hum (seamless 4s filtered brown-noise loop)
    const loopLen = Math.floor(this.ctx.sampleRate * 4);
    const crowdBuf = this.ctx.createBuffer(1, loopLen, this.ctx.sampleRate);
    const channel = crowdBuf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < loopLen; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.025 * white) / 1.025;
      channel[i] = lastOut * 2.8;
    }
    // Crossfade tail into head for click-free seamless loop
    const fadeSamples = Math.floor(this.ctx.sampleRate * 0.25);
    for (let i = 0; i < fadeSamples; i++) {
      const w = i / fadeSamples;
      channel[i] = channel[i] * w + channel[loopLen - fadeSamples + i] * (1 - w);
    }

    this.crowdNoise = this.ctx.createBufferSource();
    this.crowdNoise.buffer = crowdBuf;
    this.crowdNoise.loop = true;

    this.crowdFilter = this.ctx.createBiquadFilter();
    this.crowdFilter.type = "bandpass";
    this.crowdFilter.frequency.setValueAtTime(210, this.ctx.currentTime);
    this.crowdFilter.Q.setValueAtTime(0.85, this.ctx.currentTime);

    const crowdGain = this.ctx.createGain();
    crowdGain.gain.setValueAtTime(0.16, this.ctx.currentTime);

    this.crowdNoise.connect(this.crowdFilter);
    this.crowdFilter.connect(crowdGain);
    crowdGain.connect(this.masterGain);

    this.droneOsc.start();
    this.subOsc.start();
    this.crowdNoise.start();
  }

  public enable(): void {
    if (typeof window === "undefined") return;
    this.initSynthGraph();
    void this.probeOptionalAudioFiles();

    if (this.ctx && this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(
        this.usingCustomAmbience ? 0.14 : 0.24,
        now,
        0.18
      );
    }

    if (this.ambienceEl && this.usingCustomAmbience) {
      void this.ambienceEl.play().catch(() => {});
    }

    this.enabled = true;
    this.playEgoPulse();
  }

  public disable(): void {
    this.enabled = false;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.12);
    }
    if (this.ambienceEl) {
      this.ambienceEl.pause();
    }
  }

  public setAuraIntensity(intensity: number): void {
    if (!this.enabled || !this.ctx) return;
    const clamped = Math.max(0, Math.min(2, intensity));
    if (this.filter) {
      this.filter.frequency.setTargetAtTime(115 + clamped * 165, this.ctx.currentTime, 0.25);
    }
    if (this.crowdFilter) {
      this.crowdFilter.frequency.setTargetAtTime(190 + clamped * 110, this.ctx.currentTime, 0.35);
    }
  }

  /** Sub-bass heartbeat + electric aura surge (uses /audio/ego-pulse.mp3 if present) */
  public playEgoPulse(): void {
    if (!this.enabled) return;
    if (this.pulseUrl) {
      const el = new Audio(this.pulseUrl);
      el.volume = 0.42;
      void el.play().catch(() => {});
      return;
    }
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // Double heartbeat thump + electric surge sweep
    [0, 0.22].forEach((offset, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(idx === 0 ? 78 : 66, now + offset);
      osc.frequency.exponentialRampToValueAtTime(28, now + offset + 0.18);

      gain.gain.setValueAtTime(idx === 0 ? 0.52 : 0.36, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.22);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.24);
    });
  }

  /** Crisp kinetic strike / manga slash (uses /audio/sfx-impact.mp3 if present) */
  public playImpactHit(pitchMultiplier = 1.0): void {
    if (!this.enabled) return;
    if (this.impactUrl) {
      const el = new Audio(this.impactUrl);
      el.volume = 0.45;
      void el.play().catch(() => {});
      return;
    }
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // Sub-bass strike slam
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(145 * pitchMultiplier, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.24);

    gain.gain.setValueAtTime(0.46, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.28);

    // Metallic high-frequency manga blade slash
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.12);
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.2);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.setValueAtTime(2550 * pitchMultiplier, now);
    bandpass.Q.setValueAtTime(3.2, now);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.26, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    noise.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noise.start(now);
  }

  public dispose(): void {
    if (this.ambienceEl) {
      this.ambienceEl.pause();
      this.ambienceEl = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.droneOsc = null;
      this.subOsc = null;
      this.crowdNoise = null;
      this.filter = null;
      this.crowdFilter = null;
      this.enabled = false;
    }
  }
}

export const egoAudio = new EgoAudioEngine();
