class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  private init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public toggleMute() {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }

  public getMuteStatus() {
    return this.isMuted;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainStart: number = 0.3
  ) {
    if (this.isMuted) return;
    try {
      this.init();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, this.ctx.currentTime);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, this.ctx.currentTime + duration);
      }

      gainNode.gain.setValueAtTime(gainStart, this.ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      // Audio context might be blocked or unsupported
      console.warn('Audio play failed:', e);
    }
  }

  public playJump() {
    // High-pitched sweep upwards
    this.playTone(150, 450, 0.15, 'triangle', 0.2);
  }

  public playHit() {
    // Quick short noise-like triangle crash
    this.playTone(300, 80, 0.1, 'sawtooth', 0.25);
  }

  public playSpecial() {
    // Laser or powerful charge sweep
    this.playTone(600, 150, 0.35, 'sawtooth', 0.15);
  }

  public playSummon() {
    // Magically sweeping arpeggio using consecutive brief notes
    if (this.isMuted) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [261.63, 329.63, 392.00, 523.25, 659.25]; // C major arpeggio
      notes.forEach((freq, index) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + index * 0.05);
        gain.gain.setValueAtTime(0.15, now + index * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.01, now + index * 0.05 + 0.2);
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + index * 0.05);
        osc.stop(now + index * 0.05 + 0.2);
      });
    } catch (e) {
      console.warn(e);
    }
  }

  public playHurt() {
    // Quick downward sorrow pitch
    this.playTone(220, 80, 0.2, 'sawtooth', 0.3);
  }

  public playBossHurt() {
    // Deep heavy gravel crash
    this.playTone(100, 40, 0.3, 'sawtooth', 0.4);
  }

  public playExplosion() {
    // Low rumble crumbling away
    this.playTone(120, 30, 0.5, 'triangle', 0.4);
  }

  public playLevelComplete() {
    if (this.isMuted) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      // Cheerful 4-note victory jingle
      const melody = [261.63, 329.63, 392.00, 523.25];
      melody.forEach((freq, index) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + index * 0.1);
        gain.gain.setValueAtTime(0.2, now + index * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.01, now + index * 0.1 + 0.25);
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + index * 0.1);
        osc.stop(now + index * 0.1 + 0.3);
      });
    } catch (e) {
      console.warn(e);
    }
  }

  public playGameOver() {
    if (this.isMuted) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      // Sad descending jingle
      const melody = [392.00, 349.23, 311.13, 220.00];
      melody.forEach((freq, index) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + index * 0.15);
        gain.gain.setValueAtTime(0.2, now + index * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.01, now + index * 0.15 + 0.3);
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + index * 0.15);
        osc.stop(now + index * 0.15 + 0.45);
      });
    } catch (e) {
      console.warn(e);
    }
  }
}

export const sound = new SoundEngine();
