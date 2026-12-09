/* Procedural Web Audio SFX engine inspired by pshenok/server-survival (MIT). */
(function () {
  class GameAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      try {
        const s = JSON.parse(localStorage.getItem("algoclash:audio") || "{}");
        if (typeof s.muted === "boolean") this.muted = s.muted;
      } catch (e) {}
    }

    _ensure() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return this.ctx;
    }

    toggle() {
      this.muted = !this.muted;
      try { localStorage.setItem("algoclash:audio", JSON.stringify({ muted: this.muted })); } catch (e) {}
      if (!this.muted) this.click();
      return this.muted;
    }

    _tone(freq, dur, type = "triangle", vol = 0.14, delay = 0, slideTo = null) {
      const ctx = this._ensure();
      if (!ctx) return;
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    }

    click() { this._tone(520, 0.06, "triangle", 0.12, 0, 740); }
    deploy() { this._tone(210, 0.13, "sine", 0.2, 0, 110); this._tone(440, 0.09, "triangle", 0.12, 0.03, 660); }
    hit() { this._tone(160, 0.07, "sawtooth", 0.09, 0, 70); }
    spell() { this._tone(780, 0.22, "sawtooth", 0.13, 0, 180); }
    elixir() { this._tone(587, 0.1, "sine", 0.15, 0); this._tone(880, 0.14, "sine", 0.16, 0.07); }
    parry() { this._tone(1046, 0.16, "triangle", 0.2, 0, 1568); }
    wrong() { this._tone(220, 0.14, "sawtooth", 0.13, 0, 140); this._tone(160, 0.18, "sawtooth", 0.12, 0.11, 110); }
    towerDown() {
      this._tone(130, 0.3, "sawtooth", 0.22, 0, 48);
      this._tone(523, 0.14, "triangle", 0.18, 0.08);
      this._tone(659, 0.14, "triangle", 0.18, 0.18);
      this._tone(784, 0.28, "triangle", 0.2, 0.28);
    }
    upgrade() {
      [523, 659, 784, 1046].forEach((f, i) => this._tone(f, 0.15, "triangle", 0.16, i * 0.07));
    }
    chest() {
      [440, 554, 659, 880, 1108].forEach((f, i) => this._tone(f, 0.18, "sine", 0.16, i * 0.065));
    }
    victory() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => this._tone(f, 0.24, "triangle", 0.18, i * 0.09));
    }
    defeat() {
      [392, 349, 311, 261].forEach((f, i) => this._tone(f, 0.22, "sawtooth", 0.12, i * 0.12));
    }
  }

  window.AC = window.AC || {};
  window.AC.Audio = new GameAudio();
})();
