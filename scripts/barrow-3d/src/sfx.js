// 音效全部用 WebAudio 現場合成，沒有取樣檔。音量壓低，不蓋過旁白。ev = [[時間, 種類], ...]
export class Sfx {
  constructor(ev) { this.ev = [...ev].sort((a, b) => a[0] - b[0]); this.i = 0; }
  init() { if (this.c) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.c = new C(), n = c.sampleRate * 2, b = this.buf = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.g = c.createGain(); this.g.gain.value = 0; this.g.connect(c.destination);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = 130; g.gain.value = .22; l.frequency.value = .4; lg.gain.value = .12; l.connect(lg).connect(g.gain); s.connect(f).connect(g).connect(this.g); s.start(); l.start(); }
  on() { if (this.c) { this.c.resume(); this.g.gain.setTargetAtTime(.3, this.c.currentTime, .2); } }
  off() { if (this.c) this.g.gain.setTargetAtTime(0, this.c.currentTime, .06); }
  seek(t) { this.i = this.ev.findIndex(e => e[0] > t); if (this.i < 0) this.i = this.ev.length; }
  tick(t) { while (this.i < this.ev.length && this.ev[this.i][0] <= t) { if (t - this.ev[this.i][0] < .3) this.hit(this.ev[this.i][1]); this.i++; } if (t < .2) this.i = 0; }
  hit(k) { if (!this.c) return; const c = this.c, n = c.currentTime;
    if (k === 'charm' || k === 'chime') { (k === 'charm' ? [660, 622, 554, 494] : [523, 659, 784, 1046]).forEach((q, i) => { const o = c.createOscillator(), g = c.createGain(), t = n + i * .13; o.type = 'sine'; o.frequency.value = q; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.28, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + .7); o.connect(g).connect(this.g); o.start(t); o.stop(t + .8); }); return; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.buf; s.loop = true;
    const [d, f0, f1, v, ty, at] = { whoosh: [.7, 300, 1400, .5, 'bandpass', .3], boom: [.9, 900, 60, 1.1, 'lowpass', .02], crack: [.3, 2600, 1200, .5, 'bandpass', .01], inhale: [1.9, 300, 2000, .4, 'bandpass', 1.7], roar: [2.4, 420, 90, 1.8, 'lowpass', .35] }[k];
    f.type = ty; f.frequency.setValueAtTime(f0, n); f.frequency.exponentialRampToValueAtTime(f1, n + d); g.gain.setValueAtTime(.0001, n); g.gain.linearRampToValueAtTime(v, n + at); g.gain.exponentialRampToValueAtTime(.001, n + d); s.connect(f).connect(g).connect(this.g); s.start(n); s.stop(n + d + .1); }
}
