// Física da bicicleta e o fôlego da Lia.
class Bicicleta {
  constructor(mapa, itens) {
    this.mapa = mapa;
    this.tem = (id) => itens.includes(id);
    this.x = 380; this.v = 0; this.dir = 1;
    this.y = mapa.altura(this.x); this.vy = 0; this.noChao = true;
    this.folegoMax = FOLEGO.maximo * (this.tem('garrafa') ? 1.25 : 1);
    this.folego = this.folegoMax;
    this.cansada = false;
    this.caida = 0; this.protegida = 0;
    this.angulo = 0; this.roda = 0; this.pedal = 0;
    this.pedalando = false; this.emPe = false; this.solta = false; this.pe = true;
  }

  cair() {
    if (this.caida > 0 || this.protegida > 0) return false;
    this.caida = this.tem('luvas') ? 0.8 : 1.6;
    this.protegida = this.caida + 1.4;
    this.v = 0;
    return true;
  }

  // ctl: { mover: -1|0|1, forca, freio, pulo }   amb: { peso, areia, vento, vacuo }
  passo(dt, ctl, amb) {
    this.protegida = Math.max(0, this.protegida - dt);
    if (this.caida > 0) {
      this.caida -= dt;
      this.folego = Math.min(this.folegoMax, this.folego + 5 * dt);
      ctl = { mover: 0 };
    }
    const incl = this.noChao ? this.mapa.inclinacaoEm(this.x) : 0;
    const mover = this.caida > 0 ? 0 : ctl.mover;
    this.pedalando = false; this.emPe = false; this.solta = false;

    if (mover && Math.abs(this.v) < 40) this.dir = mover;
    const contra = mover && Math.sign(this.v) === -mover && Math.abs(this.v) >= 40;
    const freando = ctl.freio || contra;
    const subindo = Math.max(0, -incl * (mover || Math.sign(this.v)));
    let a = 0;

    // Parada com o pé no chão ela não escorrega; em movimento a ladeira puxa
    if (mover || Math.abs(this.v) > 1) { this.pe = false; }
    if (!this.pe) a += (FISICA.gravidadeLadeira * incl) / Math.sqrt(1 + incl * incl);
    if (!this.pe) a += amb.vento;

    if (mover && !freando) {
      this.pedalando = true;
      this.emPe = !!ctl.forca && !this.cansada;
      let f = this.emPe ? FISICA.forca : FISICA.pedalada;
      let vmax = this.emPe ? FISICA.velForca : FISICA.velPlano;
      if (amb.vacuo) vmax = 540;
      if (this.cansada) f *= 0.4;
      if (!this.noChao) f *= 0.7;
      f /= 1 + amb.peso * 0.03;
      const frac = (this.v * mover) / vmax;
      a += mover * f * limitar(1 - frac, 0, 1);
    }
    if (freando && this.noChao) {
      const fr = FISICA.freio * (this.tem('sapatas') ? 1.4 : 1) * dt;
      this.v = Math.abs(this.v) <= fr ? 0 : this.v - Math.sign(this.v) * fr;
      if (ctl.freio && Math.abs(this.v) < 12) { this.v = 0; a = 0; this.pe = true; }
    }
    this.v += a * dt;
    if (this.noChao) {
      // Rolamento e ar
      const atrito = (12 + 0.00042 * this.v * this.v) * dt;
      this.v = Math.abs(this.v) <= atrito ? 0 : this.v - Math.sign(this.v) * atrito;
      if (amb.areia) {
        const lim = this.tem('pneu') ? 330 : 140;
        if (Math.abs(this.v) > lim) this.v -= Math.sign(this.v) * Math.min(Math.abs(this.v) - lim, 900 * dt);
      }
      // Sem força para a ladeira: desce e empurra
      if (this.pedalando && this.v * mover < FISICA.empurrando && this.v * mover > -30) {
        this.v = misturar(this.v, mover * FISICA.empurrando, Math.min(1, 8 * dt));
      }
      if (!mover && Math.abs(this.v) < 9 && Math.abs(incl) < 0.05) { this.v = 0; this.pe = true; }
    }
    this.v = limitar(this.v, -720, 720);

    this.x += this.v * dt;
    if (this.x < 330) { this.x = 330; this.v = Math.max(0, this.v); }
    if (this.x > this.mapa.largura - 330) { this.x = this.mapa.largura - 330; this.v = Math.min(0, this.v); }

    const chao = this.mapa.altura(this.x);
    let pulou = false, pousou = false;
    // O pulo apertado um instante antes de tocar o chão também vale
    this.querPular = ctl.pulo ? 0.16 : Math.max(0, (this.querPular || 0) - dt);
    if (this.querPular > 0 && this.noChao && this.caida <= 0) {
      this.querPular = 0;
      if (mover && !this.cansada && Math.abs(incl) < 0.22 && this.v * mover < FISICA.impulso) this.v = mover * FISICA.impulso;
      this.noChao = false; pulou = true;
      this.vy = -FISICA.pulo + Math.min(0, this.v * incl);
      this.folego -= FOLEGO.pulo;
    }
    if (this.noChao) this.y = chao;
    else {
      this.vy += FISICA.gravidade * dt;
      this.y += this.vy * dt;
      if (this.y >= chao && this.vy > 0) { this.y = chao; this.vy = 0; this.noChao = true; pousou = true; }
    }

    // Fôlego
    if (this.pedalando) {
      let g = FOLEGO.plano + FOLEGO.subida * subindo * (1 + amb.peso * FOLEGO.pesoPorPacote) * (this.tem('coroa') ? 0.78 : 1);
      if (this.emPe) g *= FOLEGO.multForca;
      if (amb.vacuo) g = 0;
      if (this.cansada) g = -9;
      this.folego -= g * dt;
    } else if (this.caida <= 0) {
      const descendo = incl * Math.sign(this.v) > 0.05;
      const parada = Math.abs(this.v) < 15;
      this.solta = !parada && !freando;
      const rec = parada ? FOLEGO.recuperaParada : descendo ? FOLEGO.recuperaDescida : FOLEGO.recuperaSolta;
      this.folego += rec * (this.tem('selim') ? 1.35 : 1) * dt;
    }
    this.folego = limitar(this.folego, 0, this.folegoMax);
    let cansou = false;
    if (this.folego <= 0 && !this.cansada) { this.cansada = true; cansou = true; }
    if (this.cansada && this.folego >= FOLEGO.voltaDoCansaco) this.cansada = false;

    // Só para o desenho
    const alvo = this.noChao ? Math.atan(this.mapa.inclinacaoEm(this.x)) : limitar(this.vy / 2600, -0.2, 0.2) * this.dir;
    this.angulo += (alvo - this.angulo) * Math.min(1, 12 * dt);
    this.roda += (this.v * dt) / 21;
    if (this.pedalando) this.pedal += (this.v * dt) / 30;
    return { pulou, pousou, cansou };
  }
}
