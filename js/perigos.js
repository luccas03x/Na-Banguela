// Tudo que atrapalha (ou ajuda) no caminho. Eventos vão para o jogo por "avisar" e "tombo".
class Perigos {
  constructor(mapa, dia, r, jogo) {
    Object.assign(this, mapa.perigos);
    this.mapa = mapa; this.dia = dia; this.r = r; this.jogo = jogo;
    this.onibus = null;
    this.tOnibus = r.entre(14, 22);
    this.vento = { forca: 0, alvo: 0, t: r.entre(12, 18), soprando: false };
    this.sino = 0;     // recarga da campainha
    this.vacuo = false;
  }

  tocarSino(b) {
    if (this.sino > 0) return false;
    this.sino = 0.9;
    for (const c of this.carros) {
      if (Math.abs(c.x - b.x) < 520 && (c.estado === 'aviso' || c.estado === 'quieto')) {
        const salvou = c.estado === 'aviso';
        c.estado = 'esperando'; c.t = 0; c.espera = 7;
        if (salvou) this.jogo.contar('portas', 'O motorista ouviu a campainha.');
      }
    }
    return true;
  }

  areiaEm(x) { return this.areias.some((a) => Math.abs(a.x - x) < a.w / 2); }

  passo(dt, b) {
    this.sino = Math.max(0, this.sino - dt);
    this.passoCarros(dt, b);
    this.passoCaixotes(b);
    this.passoBuracos(dt, b);
    this.passoCachorros(dt, b);
    if (this.dia.perigos.onibus) this.passoOnibus(dt, b);
    if (this.dia.perigos.vento) this.passoVento(dt);
  }

  passoCarros(dt, b) {
    for (const c of this.carros) {
      c.t += dt; c.espera = Math.max(0, c.espera - dt);
      const d = (c.x - b.x) * Math.sign(b.v || b.dir);
      if (c.estado === 'quieto' && c.espera <= 0 && d > 60 && d < 430 && Math.abs(b.v) > 90) {
        c.estado = 'aviso'; c.t = 0; Som.tocar('seta');
        this.jogo.dica('carro');
      } else if (c.estado === 'aviso' && c.t > 0.85) {
        c.estado = 'aberta'; c.t = 0; Som.tocar('porta');
      } else if (c.estado === 'aberta') {
        const dx = c.x - b.x;
        if (Math.abs(dx) < 40 && dx * b.v > 0) {
          if (Math.abs(b.v) > 110) this.jogo.tombo('Porta!');
          else { b.v = 0; b.x = c.x - Math.sign(dx) * 41; }
        }
        if (c.t > 2) { c.estado = 'quieto'; c.t = 0; c.espera = 6; }
      } else if (c.estado === 'esperando' && c.espera <= 0) { c.estado = 'quieto'; c.t = 0; }
    }
  }

  passoCaixotes(b) {
    for (const c of this.caixotes) {
      const d = (c.x - b.x) * Math.sign(b.v || b.dir);
      if (c.inteiro && d > 0 && d < 420) this.jogo.dica('caixote');
      if (!c.inteiro || Math.abs(c.x - b.x) > 26) continue;
      if (this.mapa.altura(b.x) - b.y > 20) continue;
      c.inteiro = false;
      Som.tocar('caixote');
      this.jogo.estilhacar(c.x, this.mapa.altura(c.x));
      if (Math.abs(b.v) > 150) this.jogo.tombo('Caixote!');
      else b.v *= 0.2;
    }
  }

  passoBuracos(dt, b) {
    for (const u of this.buracos) {
      u.espera = Math.max(0, u.espera - dt);
      const d = (u.x - b.x) * Math.sign(b.v || b.dir);
      if (d > 0 && d < 380) this.jogo.dica('buraco');
      if (u.espera > 0 || Math.abs(d) > 20 || !b.noChao || Math.abs(b.v) < 30) continue;
      u.espera = 2;
      if (Math.abs(b.v) > 190) this.jogo.tombo('Buraco!');
      else { b.v *= 0.35; Som.tocar('porta'); }
    }
  }

  passoCachorros(dt, b) {
    for (const c of this.cachorros) {
      c.t += dt;
      const d = b.x - c.x;
      if (c.estado === 'deitado') {
        if (c.t > 5 && Math.abs(d) < 190 && Math.abs(b.v) > 130) {
          c.estado = 'corre'; c.t = 0; Som.tocar('latido');
          this.jogo.avisar('Cachorro na cola! Corra ou pare.', 'perigo');
          this.jogo.dica('cachorro');
        }
      } else if (c.estado === 'corre') {
        c.dir = Math.sign(d) || 1;
        // Espera um instante antes de correr, para dar tempo de reagir
        const alvo = c.t < 0.35 ? 0 : c.dir * (Math.abs(d) > 26 ? 335 : Math.abs(b.v));
        c.v = misturar(c.v, alvo, Math.min(1, 6 * dt));
        if (Math.floor(c.t * 1.6) !== Math.floor((c.t - dt) * 1.6)) Som.tocar('latido');
        if (Math.abs(b.v) < 25) {
          c.fase += dt;
          if (c.fase > 0.7) { c.estado = 'amigo'; c.t = 0; Som.tocar('amigo'); this.jogo.contar('carinhos', 'Ganhou carinho. Virou amigo.'); }
        } else {
          c.fase = 0;
          if (Math.abs(d) < 34 && c.t > 0.6) {
            b.v -= Math.sign(b.v) * Math.min(Math.abs(b.v), 430 * dt);
            b.folego = Math.max(0, b.folego - 9 * dt);
          }
        }
        if (Math.abs(d) > 480 || c.t > 9) {
          c.estado = 'volta'; c.t = 0;
          if (Math.abs(d) > 480) this.jogo.contar('fugas', 'Deixou o cachorro para trás!');
        }
      } else if (c.estado === 'amigo') {
        c.v = 0; c.dir = Math.sign(d) || 1;
        if (c.t > 2.5) c.estado = 'manso';
      } else {
        // volta para casa (o manso não persegue mais)
        const dc = c.casa - c.x;
        if (Math.abs(dc) < 6) { c.v = 0; if (c.estado === 'volta') { c.estado = 'deitado'; c.t = 0; } }
        else { c.dir = Math.sign(dc); c.v = c.dir * 120; }
      }
      c.x += c.v * dt;
    }
  }

  passoOnibus(dt, b) {
    this.vacuo = false;
    const o = this.onibus;
    if (!o) {
      this.tOnibus -= dt;
      if (this.tOnibus > 0 || Math.abs(b.v) < 120) return;
      const dir = Math.sign(b.v);
      const ponto = this.pontosOnibus.map((p) => ({ p, d: (p - b.x) * dir })).filter((k) => k.d > 650 && k.d < 2600).sort((m, n) => m.d - n.d)[0];
      if (!ponto) { this.tOnibus = 2; return; }
      this.onibus = { x: b.x - dir * 1000, dir, v: 560, ponto: ponto.p, estado: 'vindo', t: 0, faixa: 0, solido: false };
      Som.tocar('buzina');
      this.jogo.avisar('Ônibus vindo por trás', 'perigo');
      this.jogo.dica('onibus');
      return;
    }
    o.t += dt;
    const dist = (o.ponto - o.x) * o.dir;
    if (o.estado === 'vindo') {
      const alvo = dist < 420 ? Math.max(45, dist * 1.25) : 500;
      o.v = misturar(o.v, alvo, Math.min(1, 3 * dt));
      o.seta = dist < 560;
      o.faixa = misturar(o.faixa, dist < 300 ? 1 : 0, Math.min(1, 3 * dt));
      if (dist < 6) {
        o.estado = 'parado'; o.v = 0; o.t = 0; Som.tocar('freioar');
        // Só bloqueia quem ainda está atrás dele
        o.solido = (o.x - b.x) * o.dir > 170;
      }
    } else if (o.estado === 'parado') {
      if (o.t > 3) { o.estado = 'saindo'; o.t = 0; o.solido = false; }
    } else {
      o.v = Math.min(620, o.v + 260 * dt); o.faixa = Math.max(0, o.faixa - 1.4 * dt); o.seta = false;
    }
    o.x += o.v * o.dir * dt;

    const atras = (o.x - b.x) * o.dir - 160;   // distância até a traseira
    if (o.v > 150 && atras > 0 && atras < 230 && b.dir === o.dir) this.vacuo = true;
    if (o.solido && atras < 24 && atras > -40 && b.v * o.dir > 0) {
      if (Math.abs(b.v) > 200) this.jogo.tombo('Bateu na traseira do ônibus!');
      b.v = 0; b.x = o.x - o.dir * 184;
    }
    if (o.estado === 'saindo' && Math.abs(o.x - b.x) > 1700) { this.onibus = null; this.tOnibus = this.r.entre(18, 30); }
  }

  passoVento(dt) {
    const w = this.vento;
    w.t -= dt;
    if (w.t <= 0) {
      w.soprando = !w.soprando;
      w.t = w.soprando ? this.r.entre(5, 7) : this.r.entre(9, 15);
      w.alvo = w.soprando ? (this.r() < 0.5 ? -1 : 1) * this.r.entre(85, 120) : 0;
      if (w.soprando) {
        Som.tocar('vento');
        this.jogo.avisar(w.alvo > 0 ? 'Vento do mar, soprando morro acima' : 'Vento do alto, soprando para a praia', 'perigo');
      }
    }
    w.forca = misturar(w.forca, w.alvo, Math.min(1, 1.6 * dt));
  }
}
