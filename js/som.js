// Sons e música feitos por código com a Web Audio API. Não há arquivos de áudio.
const Som = {
  ctx: null, ligado: true, geral: null, musica: null, proxima: 0, batida: 0,

  iniciar() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.geral = this.ctx.createGain(); this.geral.gain.value = this.ligado ? 0.55 : 0; this.geral.connect(this.ctx.destination);
    this.musica = this.ctx.createGain(); this.musica.gain.value = 0.32; this.musica.connect(this.geral);
    const n = this.ctx.sampleRate, buf = this.ctx.createBuffer(1, n, n), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.ruidoBuf = buf;
    this.proxima = this.ctx.currentTime + 0.1;
    setInterval(() => this.agendar(), 90);
  },
  ligar(v) { this.ligado = v; if (this.geral) this.geral.gain.setTargetAtTime(v ? 0.55 : 0, this.ctx.currentTime, 0.03); },
  baixar(v) { if (this.musica) this.musica.gain.setTargetAtTime(v ? 0.12 : 0.32, this.ctx.currentTime, 0.2); },

  nota(f, dur, { t = 0, tipo = 'triangle', vol = 0.3, para = 0, saida = null } = {}) {
    const c = this.ctx, q = c.currentTime + t, o = c.createOscillator(), g = c.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, q); if (para) o.frequency.exponentialRampToValueAtTime(para, q + dur);
    g.gain.setValueAtTime(0.0001, q); g.gain.exponentialRampToValueAtTime(vol, q + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, q + dur);
    o.connect(g); g.connect(saida || this.geral); o.start(q); o.stop(q + dur + 0.02);
  },
  ruido(dur, { t = 0, vol = 0.3, freq = 1200, para = 0, tipo = 'bandpass', saida = null } = {}) {
    const c = this.ctx, q = c.currentTime + t, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.ruidoBuf; s.loop = true; f.type = tipo; f.frequency.setValueAtTime(freq, q); if (para) f.frequency.exponentialRampToValueAtTime(para, q + dur);
    g.gain.setValueAtTime(vol, q); g.gain.exponentialRampToValueAtTime(0.0001, q + dur);
    s.connect(f); f.connect(g); g.connect(saida || this.geral); s.start(q, Math.random()); s.stop(q + dur);
  },

  tocar(nome) {
    if (!this.ctx || !this.ligado) return;
    const n = (...a) => this.nota(...a), r = (...a) => this.ruido(...a);
    const sons = {
      sino: () => { for (const t of [0, 0.13]) { n(2093, 0.5, { t, tipo: 'sine', vol: 0.25 }); n(3140, 0.3, { t, tipo: 'sine', vol: 0.1 }); } },
      pulo: () => n(240, 0.16, { para: 520, vol: 0.2 }),
      coleta: () => { n(660, 0.1, { vol: 0.22 }); n(880, 0.18, { t: 0.08, vol: 0.22 }); },
      entrega: () => [523, 659, 784, 1047].forEach((f, i) => n(f, 0.25, { t: i * 0.07, vol: 0.24 })),
      errado: () => { n(196, 0.18, { tipo: 'square', vol: 0.1 }); n(165, 0.3, { t: 0.16, tipo: 'square', vol: 0.1 }); },
      seta: () => { for (const t of [0, 0.22, 0.44]) n(1250, 0.05, { t, tipo: 'square', vol: 0.1 }); },
      porta: () => { r(0.12, { freq: 500, vol: 0.5 }); n(130, 0.12, { vol: 0.3 }); },
      caixote: () => { r(0.22, { freq: 1600, para: 400, vol: 0.6 }); n(170, 0.12, { tipo: 'square', vol: 0.12 }); },
      tombo: () => { n(330, 0.4, { para: 80, tipo: 'sawtooth', vol: 0.12 }); r(0.3, { t: 0.05, freq: 700, para: 200, vol: 0.6 }); },
      latido: () => { for (const t of [0, 0.15]) { n(420, 0.09, { t, para: 230, tipo: 'sawtooth', vol: 0.16 }); r(0.07, { t, freq: 900, vol: 0.16 }); } },
      amigo: () => { n(784, 0.15, { tipo: 'sine', vol: 0.2 }); n(1175, 0.25, { t: 0.1, tipo: 'sine', vol: 0.2 }); },
      buzina: () => { for (const f of [311, 392]) n(f, 0.45, { tipo: 'sawtooth', vol: 0.09 }); },
      freioar: () => r(0.7, { freq: 4200, para: 1500, vol: 0.18 }),
      vento: () => r(2.6, { freq: 380, para: 900, vol: 0.4 }),
      cansou: () => { r(0.25, { freq: 1400, para: 700, vol: 0.14 }); r(0.3, { t: 0.35, freq: 1200, para: 600, vol: 0.12 }); },
      clique: () => n(740, 0.07, { vol: 0.14 }),
      vitoria: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => n(f, 0.32, { t: i * 0.12, vol: 0.24 })),
      derrota: () => [440, 392, 349, 294].forEach((f, i) => n(f, 0.4, { t: i * 0.2, vol: 0.2 })),
    };
    if (sons[nome]) sons[nome]();
  },

  // Violãozinho em levada de bossa, com baixo e chocalho
  agendar() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const agora = this.ctx.currentTime;
    if (this.proxima < agora - 0.5) this.proxima = agora + 0.05;
    const passo = 60 / 122 / 2;
    // Fmaj7  Dm7  Gm7  C7(9)  |  Am7  D7  Gm7  C7
    const acordes = [[53, 57, 60, 64], [50, 57, 60, 65], [55, 58, 62, 65], [48, 58, 62, 64], [57, 60, 64, 67], [50, 54, 60, 66], [55, 58, 62, 69], [48, 58, 64, 67]];
    const levada = [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0];
    const melodia = [76, 0, 0, 74, 72, 0, 0, 0, 0, 0, 69, 0, 72, 0, 0, 0, 74, 0, 0, 72, 70, 0, 0, 0, 0, 0, 67, 0, 70, 0, 72, 0];
    const f = (m) => 440 * 2 ** ((m - 69) / 12), m = this.musica;
    while (this.proxima < agora + 0.25) {
      const t = this.proxima - agora, i = this.batida, a = acordes[Math.floor(i / 8) % 8];
      if (this.ligado) {
        if (levada[i % 16]) a.slice(1).forEach((n, k) => this.nota(f(n), 0.42, { t: t + k * 0.012, vol: 0.17, saida: m }));
        if (i % 8 === 0) this.nota(f(a[0] - 12), 0.5, { t, tipo: 'sine', vol: 0.5, saida: m });
        if (i % 8 === 5) this.nota(f(a[0] - 5), 0.3, { t, tipo: 'sine', vol: 0.36, saida: m });
        this.ruido(0.05, { t, freq: 7000, vol: i % 4 === 2 ? 0.12 : 0.05, tipo: 'highpass', saida: m });
        const mel = melodia[i % 32];
        if (mel && Math.floor(i / 64) % 2) this.nota(f(mel), 0.45, { t, tipo: 'sine', vol: 0.2, saida: m });
      }
      this.proxima += passo; this.batida++;
    }
  },
};
