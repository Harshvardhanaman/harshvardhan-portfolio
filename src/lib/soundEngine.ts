/**
 * Procedural Web Audio Studio Engine.
 * Zero external audio files, zero CDN weight.
 * - Starts muted until user toggles Sound (browser autoplay policy safe).
 * - Once enabled: crisp hardware tap clicks, soft hover whispers,
 *   brass pull-cord switch + billowing smokey whoosh, 35mm reel ticks,
 *   and a warm evolving analog room atmosphere.
 */

type Listener = (enabled: boolean) => void;

class CinemaSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientStarted = false;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = false;
  private lastHoverAt = 0;
  private lastReelTickAt = 0;
  private listeners = new Set<Listener>();

  public isEnabled(): boolean {
    return this.enabled;
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    this.listeners.forEach((fn) => fn(this.enabled));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;

      // Subtle master soft compressor keeps taps crisp without ever clipping.
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.003;
      comp.release.value = 0.14;

      this.masterGain.connect(comp);
      comp.connect(this.ctx.destination);

      // Shared 2-second white/pink-tinted noise buffer for crisp transients & smoke air.
      const length = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private startAmbientBed(ctx: AudioContext): void {
    if (this.ambientStarted || !this.masterGain) return;
    this.ambientStarted = true;

    const ambientGain = ctx.createGain();
    ambientGain.gain.value = 0.0001;
    ambientGain.connect(this.masterGain);
    this.ambientGain = ambientGain;

    // 1. Velvet room air (smoothly filtered noise with gentle breathing LFO).
    const airLen = ctx.sampleRate * 3;
    const airBuf = ctx.createBuffer(1, airLen, ctx.sampleRate);
    const ch = airBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < airLen; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.025 * white) / 1.025;
      ch[i] = last * 1.1;
    }

    const air = ctx.createBufferSource();
    air.buffer = airBuf;
    air.loop = true;

    const airFilter = ctx.createBiquadFilter();
    airFilter.type = "lowpass";
    airFilter.frequency.value = 260;
    airFilter.Q.value = 0.8;

    const airLfo = ctx.createOscillator();
    airLfo.type = "sine";
    airLfo.frequency.value = 0.09;
    const airLfoGain = ctx.createGain();
    airLfoGain.gain.value = 95;
    airLfo.connect(airLfoGain);
    airLfoGain.connect(airFilter.frequency);
    airLfo.start();

    const airGain = ctx.createGain();
    airGain.gain.value = 0.075;
    air.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(ambientGain);
    air.start();

    // 2. Subtle warm cinema fifth chord pad (A1 + E2 + soft shimmer harmonic).
    const notes: Array<{ freq: number; type: OscillatorType; gain: number }> = [
      { freq: 55, type: "sine", gain: 0.032 },
      { freq: 82.41, type: "sine", gain: 0.02 },
      { freq: 110.18, type: "triangle", gain: 0.012 },
      { freq: 164.81, type: "sine", gain: 0.008 },
    ];

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 320;
    padFilter.connect(ambientGain);

    for (const n of notes) {
      const osc = ctx.createOscillator();
      osc.type = n.type;
      osc.frequency.value = n.freq;
      const g = ctx.createGain();
      g.gain.value = n.gain;
      osc.connect(g);
      g.connect(padFilter);
      osc.start();
    }
  }

  public toggleAmbient(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    this.enabled = !this.enabled;
    this.startAmbientBed(ctx);

    if (this.ambientGain) {
      const now = ctx.currentTime;
      this.ambientGain.gain.cancelScheduledValues(now);
      this.ambientGain.gain.setValueAtTime(Math.max(0.0001, this.ambientGain.gain.value), now);
      if (this.enabled) {
        this.ambientGain.gain.linearRampToValueAtTime(0.75, now + 0.9);
        this.playEnableChime();
      } else {
        this.playSoftMuteClick(ctx);
        this.ambientGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      }
    }

    this.emit();
    return this.enabled;
  }

  /** Warm glass harmonic chime when Sound is switched ON. */
  private playEnableChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const partials = [
      { freq: 523.25, gain: 0.09, decay: 0.52 },
      { freq: 783.99, gain: 0.055, decay: 0.65 },
      { freq: 1046.5, gain: 0.03, decay: 0.42 },
    ];

    partials.forEach((p, idx) => {
      const t = now + idx * 0.045;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(p.freq, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(p.gain, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + p.decay);

      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + p.decay + 0.02);
    });
  }

  private playSoftMuteClick(ctx: AudioContext): void {
    if (!this.masterGain) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(340, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.07);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.09, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  /** Crisp camera-dial / tactile studio tap played on button & link presses. */
  public playTap(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;

    // 1. Tight metallic transient snap.
    if (this.noiseBuffer) {
      const snap = ctx.createBufferSource();
      snap.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(3400, now);
      bp.frequency.exponentialRampToValueAtTime(1200, now + 0.022);
      bp.Q.value = 2.6;

      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.24, now);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);

      snap.connect(bp);
      bp.connect(sg);
      sg.connect(this.masterGain);
      snap.start(now);
      snap.stop(now + 0.028);
    }

    // 2. Clean damped woody body thump.
    const body = ctx.createOscillator();
    body.type = "triangle";
    body.frequency.setValueAtTime(310, now);
    body.frequency.exponentialRampToValueAtTime(92, now + 0.048);

    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.18, now);
    bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.052);

    body.connect(bg);
    bg.connect(this.masterGain);
    body.start(now);
    body.stop(now + 0.058);
  }

  /** Delicate damped glass tick on hover (rate-limited so it never buzzes). */
  public playHover(): void {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastHoverAt < 90) return;
    this.lastHoverAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(920, t);
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.024);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.036, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.032);
  }

  /** Subtle 35mm cinema film-gate click when scrolling between project reels. */
  public playReelTick(): void {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastReelTickAt < 260) return;
    this.lastReelTickAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime;

    if (this.noiseBuffer) {
      const click = ctx.createBufferSource();
      click.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1850;
      bp.Q.value = 4.2;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.02);

      click.connect(bp);
      bp.connect(g);
      g.connect(this.masterGain);
      click.start(t);
      click.stop(t + 0.025);
    }

    const thud = ctx.createOscillator();
    thud.type = "sine";
    thud.frequency.setValueAtTime(145, t);
    thud.frequency.exponentialRampToValueAtTime(58, t + 0.04);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(0.12, t);
    tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    thud.connect(tg);
    tg.connect(this.masterGain);
    thud.start(t);
    thud.stop(t + 0.05);
  }

  /**
   * Weighted brass pull-chain switch (tink -> clunk -> snap)
   * paired with a sweeping smokey-atmosphere whoosh as the dark mood transforms.
   */
  public playPullCordSwitch(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;

    const triggerSnap = (offsetSec: number, freq: number, q: number, peak: number, dur: number) => {
      if (!this.noiseBuffer) return;
      const t = now + offsetSec;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = freq;
      bp.Q.value = q;

      const g = ctx.createGain();
      g.gain.setValueAtTime(peak, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      src.connect(bp);
      bp.connect(g);
      g.connect(this.masterGain!);
      src.start(t);
      src.stop(t + dur + 0.01);
    };

    // Brass bead rattle + mechanical latch down + crisp spring release.
    triggerSnap(0, 4200, 5.0, 0.14, 0.018);
    triggerSnap(0.04, 1450, 2.8, 0.34, 0.036);
    triggerSnap(0.115, 2850, 3.6, 0.38, 0.03);

    // Weighted brass housing resonance.
    const clunk = ctx.createOscillator();
    clunk.type = "triangle";
    clunk.frequency.setValueAtTime(220, now + 0.04);
    clunk.frequency.exponentialRampToValueAtTime(68, now + 0.13);
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.24, now + 0.04);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.145);
    clunk.connect(cg);
    cg.connect(this.masterGain);
    clunk.start(now + 0.04);
    clunk.stop(now + 0.16);

    // Sweeping smokey haze swell as the room mood washes across the viewport.
    if (this.noiseBuffer) {
      const whoosh = ctx.createBufferSource();
      whoosh.buffer = this.noiseBuffer;
      whoosh.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 0.85;
      filter.frequency.setValueAtTime(160, now + 0.05);
      filter.frequency.exponentialRampToValueAtTime(950, now + 0.36);
      filter.frequency.exponentialRampToValueAtTime(180, now + 1.05);

      const wg = ctx.createGain();
      wg.gain.setValueAtTime(0.0001, now + 0.05);
      wg.gain.linearRampToValueAtTime(0.15, now + 0.32);
      wg.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

      whoosh.connect(filter);
      filter.connect(wg);
      wg.connect(this.masterGain);
      whoosh.start(now + 0.05);
      whoosh.stop(now + 1.2);
    }
  }
}

export const soundEngine = new CinemaSoundEngine();
