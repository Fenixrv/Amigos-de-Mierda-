import { AUDIO_CONFIG } from '../config/gameConfig';

class AudioManager {
  private ctx: AudioContext | null = null;
  private bgAudio: HTMLAudioElement | null = null;
  private timerAudio: HTMLAudioElement | null = null;
  private currentTrackIndex = -1;
  private lastClickIndex = -1;
  private muted = false;
  private musicEnabled = true;
  private timerSoundEnabled = true;
  private musicStarted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playCustomUrl(url: string, volume = 0.7): boolean {
    if (!url || this.muted) return false;
    try {
      const audio = new Audio(url);
      audio.volume = volume;
      audio.play().catch(() => {});
      return true;
    } catch {
      return false;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public isTimerSoundEnabled(): boolean {
    return this.timerSoundEnabled;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.bgAudio) {
      this.bgAudio.muted = mute || !this.musicEnabled;
    }
    if (this.timerAudio) {
      this.timerAudio.muted = mute || !this.timerSoundEnabled;
    }
    if (!mute && this.musicEnabled && this.musicStarted && this.bgAudio?.paused) {
      this.bgAudio.play().catch(() => {});
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public toggleMusic(): boolean {
    this.musicEnabled = !this.musicEnabled;
    if (!this.musicEnabled) {
      if (this.bgAudio) {
        this.bgAudio.pause();
      }
    } else if (!this.muted) {
      if (this.bgAudio && this.bgAudio.src) {
        this.bgAudio.muted = false;
        this.bgAudio.play().catch(() => {});
      } else {
        this.startBackgroundMusic();
      }
    }
    return this.musicEnabled;
  }

  public toggleTimerSound(): boolean {
    this.timerSoundEnabled = !this.timerSoundEnabled;
    if (this.timerAudio) {
      this.timerAudio.muted = this.muted || !this.timerSoundEnabled;
      if (!this.timerSoundEnabled) {
        this.timerAudio.pause();
      }
    }
    return this.timerSoundEnabled;
  }

  private pickRandomTrackIndex(): number {
    const total = AUDIO_CONFIG.bgMusicPlaylist.length;
    if (total <= 1) return 0;
    let next = Math.floor(Math.random() * total);
    if (next === this.currentTrackIndex) {
      next = (next + 1 + Math.floor(Math.random() * (total - 1))) % total;
    }
    return next;
  }

  private playTrackAtIndex(index: number): void {
    const playlist = AUDIO_CONFIG.bgMusicPlaylist;
    if (!playlist.length) return;

    this.currentTrackIndex = index;
    const url = playlist[index];

    if (!this.bgAudio) {
      this.bgAudio = new Audio();
      this.bgAudio.preload = 'auto';
      this.bgAudio.addEventListener('ended', () => {
        if (this.musicStarted && this.musicEnabled) {
          this.playTrackAtIndex(this.pickRandomTrackIndex());
        }
      });
    }

    this.bgAudio.src = url;
    this.bgAudio.volume = AUDIO_CONFIG.bgMusicVolume;
    this.bgAudio.muted = this.muted || !this.musicEnabled;

    if (!this.muted && this.musicEnabled) {
      this.bgAudio.play().catch(() => {});
    }
  }

  public startBackgroundMusic(): void {
    this.musicStarted = true;
    if (this.muted || !this.musicEnabled) return;

    if (this.bgAudio && this.bgAudio.src) {
      if (this.bgAudio.paused) {
        this.bgAudio.muted = false;
        this.bgAudio.play().catch(() => {});
      }
      return;
    }

    this.playTrackAtIndex(this.pickRandomTrackIndex());
  }

  public skipToRandomTrack(): void {
    this.musicStarted = true;
    this.playTrackAtIndex(this.pickRandomTrackIndex());
  }

  public stopBackgroundMusic(): void {
    this.musicStarted = false;
    if (this.bgAudio) {
      this.bgAudio.pause();
    }
  }

  /**
   * Reproduce el audio del contador de 15 segundos a volumen muy bajo ("muy flojito").
   */
  public startCountdown15s(): void {
    this.stopCountdown15s();
    if (this.muted || !this.timerSoundEnabled || !AUDIO_CONFIG.timerCountdownUrl) return;

    if (!this.timerAudio) {
      this.timerAudio = new Audio(AUDIO_CONFIG.timerCountdownUrl);
      this.timerAudio.preload = 'auto';
    } else if (this.timerAudio.src !== window.location.origin + AUDIO_CONFIG.timerCountdownUrl) {
      this.timerAudio.src = AUDIO_CONFIG.timerCountdownUrl;
    }

    this.timerAudio.currentTime = 0;
    this.timerAudio.volume = AUDIO_CONFIG.timerCountdownVolume;
    this.timerAudio.muted = this.muted || !this.timerSoundEnabled;
    this.timerAudio.play().catch(() => {});
  }

  public stopCountdown15s(): void {
    if (this.timerAudio) {
      this.timerAudio.pause();
      try {
        this.timerAudio.currentTime = 0;
      } catch {
        // Ignore seek error before metadata loads
      }
    }
  }

  /**
   * Reproduce aleatoriamente uno de los 10 clips de clic recortados.
   */
  public playRandomClick(): void {
    if (this.muted) return;
    const clips = AUDIO_CONFIG.clickSoundUrls;
    if (clips.length > 0) {
      let idx = Math.floor(Math.random() * clips.length);
      if (clips.length > 1 && idx === this.lastClickIndex) {
        idx = (idx + 1) % clips.length;
      }
      this.lastClickIndex = idx;
      if (this.playCustomUrl(clips[idx], AUDIO_CONFIG.clickVolume)) return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.1);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playPlayerClick(): void {
    this.playRandomClick();
  }

  public playCardChange(): void {
    if (this.muted) return;
    if (this.playCustomUrl(AUDIO_CONFIG.cardChangeUrl, 0.65)) return;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.09);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playTimerReady(): void {
    if (this.muted || !this.timerSoundEnabled) return;
    if (this.playCustomUrl(AUDIO_CONFIG.timerReadyUrl, 0.45)) return;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.08, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.24);
    });
  }

  public playCountdownTick(step: number): void {
    if (this.muted) return;
    if (this.playCustomUrl(AUDIO_CONFIG.countdownTickUrl, 0.7)) return;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const freqs = [330, 440, 587.33];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freqs[(step - 1) % freqs.length], now);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playCrownReveal(): void {
    if (this.muted) return;
    if (this.playCustomUrl(AUDIO_CONFIG.crownRevealUrl, 0.8)) return;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [392.0, 523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.09;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.46);
    });
  }
}

export const audioManager = new AudioManager();
