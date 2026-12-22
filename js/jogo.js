// Um dia de trabalho: junta bicicleta, pedidos, perigos e relógio.
class Jogo {
  constructor(indice, dia, itens) {
    this.indice = indice; this.dia = dia; this.itens = itens;
    const semente = dia.rota ? dataLocal() : dia.semente;
    this.mapa = gerarMapa(semente, dia);
    this.r = criarSorteio(semente * 7 + 13);
    this.b = new Bicicleta(this.mapa, itens);
    this.pedidos = new Pedidos(this.mapa, dia, this.r, itens);
    this.perigos = new Perigos(this.mapa, dia, this.r, this);
    this.duracao = dia.segundos + (itens.includes('relogio') ? 15 : 0);
    this.resta = this.duracao;
    this.tempo = 0;
    this.estado = 'pedalando';     // pedalando | interfone | fim
    this.interfone = null;
    this.particulas = []; this.textos = [];
    this.contagem = { tombos: 0, portas: 0, carinhos: 0, fugas: 0, enganos: 0, soltos: 0, vacuo: 0 };
    this.dicasVistas = {};
    this.tremor = 0;
    this.ouvintes = {};
    this.cam = { x: this.b.x, y: this.b.y, olhar: 120 };
  }
  em(nome, f) { this.ouvintes[nome] = f; }
  emitir(nome, ...a) { if (this.ouvintes[nome]) this.ouvintes[nome](...a); }
  avisar(texto, tom) { this.emitir('aviso', texto, tom); }

  dica(id) {
    if (this.dicasVistas[id] || this.dia.rota) return;
    this.dicasVistas[id] = true;
    this.emitir('dica', id);
  }
  contar(o, texto) { this.contagem[o]++; this.avisar(texto, 'bom'); }

  tombo(texto) {
    if (!this.b.cair()) return;
    this.contagem.tombos++;
    this.tremor = 0.4;
    Som.tocar('tombo');
    for (const p of this.pedidos.carga) p.amassado = true;
    this.avisar(texto + (this.pedidos.carga.length ? ' Os pacotes amassaram.' : ''), 'perigo');
    this.poeira(this.b.x, this.b.y, 14, '#e8d3a4');
  }

  poeira(x, y, n, cor) {
    for (let i = 0; i < n; i++) this.particulas.push({ x, y: y - 4, vx: (Math.random() - 0.5) * 200, vy: -Math.random() * 130, t: 0.4 + Math.random() * 0.4, tam: 3 + Math.random() * 5, cor, g: 200 });
  }
  estilhacar(x, y) {
    for (let i = 0; i < 12; i++) this.particulas.push({ x, y: y - 20, vx: (Math.random() - 0.4) * 380, vy: -120 - Math.random() * 260, t: 0.9, tam: 5 + Math.random() * 6, cor: i % 3 ? '#c98a4b' : '#f08a24', g: 900 });
  }
  confete(x, y) {
    const cores = ['#f2b632', '#e4572e', '#1b8a9c', '#ffffff', '#d9527a'];
    for (let i = 0; i < 26; i++) this.particulas.push({ x, y, vx: (Math.random() - 0.5) * 360, vy: -140 - Math.random() * 300, t: 1.1, tam: 4 + Math.random() * 4, cor: cores[i % 5], g: 620 });
  }

  abrirInterfone(pedido) {
    this.estado = 'interfone';
    this.b.v = 0; this.b.pe = true;
    this.interfone = { pedido, trava: 0, ...criarInterfone(this.r, this.dia.pista) };
    Som.tocar('coleta');
    this.emitir('interfone', this.interfone);
  }
  // Volta true (certo), false (errado) ou null (ainda travado)
  responder(andar, coluna) {
    const i = this.interfone;
    if (!i || i.trava > 0) return null;
    if (andar !== i.andar || coluna !== i.coluna) {
      i.trava = 2.2; this.contagem.enganos++;
      Som.tocar('errado');
      return false;
    }
    const p = i.pedido;
    const res = this.pedidos.entregar(p);
    this.interfone = null;
    this.estado = 'pedalando';
    Som.tocar('entrega');
    this.confete(p.destino.x, this.b.y - 130);
    this.textos.push({ x: p.destino.x, y: this.b.y - 170, t: 1.8, texto: `+ R$ ${res.valor}` });
    this.avisar(res.motivos.length ? `Entregue, mas ${res.motivos.join(' e ')}.` : 'Entregue no capricho!', res.motivos.length ? 'neutro' : 'bom');
    this.emitir('entregue', res);
    if (this.pedidos.entregas >= this.dia.meta) this.acabar(true);
    return true;
  }
  sairDoInterfone() {
    if (!this.interfone) return;
    this.pedidos.dispensado = this.interfone.pedido.destino;
    this.interfone = null;
    this.estado = 'pedalando';
  }

  acabar(venceu) {
    if (this.estado === 'fim') return;
    this.estado = 'fim';
    this.interfone = null;
    const media = this.pedidos.media();
    const estrelas = !venceu ? 0 : media >= 2.7 ? 3 : media >= 2.1 ? 2 : 1;
    Som.tocar(venceu ? 'vitoria' : 'derrota');
    this.emitir('fim', { venceu, estrelas, entregas: this.pedidos.entregas, meta: this.dia.meta, gorjetas: this.pedidos.gorjetas, media, contagem: this.contagem, sobra: this.resta });
  }

  passo(dt, ctl) {
    this.tempo += dt;
    this.passoEfeitos(dt);
    if (this.estado === 'fim') { this.b.passo(dt, { mover: 0, freio: true }, { peso: 0, areia: false, vento: 0, vacuo: false }); return; }

    this.resta -= dt;
    if (this.resta <= 0) { this.resta = 0; this.acabar(!!this.dia.rota); return; }

    if (this.estado === 'interfone') {
      this.interfone.trava = Math.max(0, this.interfone.trava - dt);
      this.b.passo(dt, { mover: 0, freio: true }, { peso: 0, areia: false, vento: 0, vacuo: false });
      for (const p of this.pedidos.carga) p.prazo -= dt;
      return;
    }
    if (ctl.sino && this.perigos.tocarSino(this.b)) Som.tocar('sino');
    const b = this.b;
    const amb = { peso: this.pedidos.carga.length, areia: b.noChao && this.perigos.areiaEm(b.x), vento: this.perigos.vento.forca, vacuo: this.perigos.vacuo };
    const ev = b.passo(dt, ctl, amb);
    // distância solta seguida e tempo de vácuo contam para as conquistas
    this.contagem.soltos = b.solta && b.noChao ? this.contagem.soltos + Math.abs(b.v) * dt : 0;
    if (amb.vacuo) this.contagem.vacuo += dt;
    if (ev.pulou) Som.tocar('pulo');
    if (ev.pousou) this.poeira(b.x, b.y, 5, '#e8d3a4');
    if (ev.cansou) { this.avisar('Sem fôlego! Pare um pouco ou siga empurrando.', 'perigo'); Som.tocar('cansou'); }
    if (amb.areia && Math.abs(b.v) > 60 && Math.random() < 0.35) this.poeira(b.x - b.dir * 26, b.y, 1, '#f3e2b3');
    const incl = this.mapa.inclinacaoEm(b.x) * b.dir;
    if (incl < -0.1) this.dica('subida');
    if (incl > 0.1 && b.folego < b.folegoMax * 0.9) this.dica('banguela');
    this.perigos.passo(dt, b);
    this.pedidos.passo(dt, b, this);

    const c = this.cam;
    c.olhar = misturar(c.olhar, b.dir * 130 + b.v * 0.28, Math.min(1, 2 * dt));
    c.x = b.x + c.olhar;
    c.y = misturar(c.y, this.mapa.altura(b.x + b.v * 0.25), Math.min(1, 5 * dt));
  }

  passoEfeitos(dt) {
    this.tremor = Math.max(0, this.tremor - dt);
    for (const p of this.particulas) { p.t -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    this.particulas = this.particulas.filter((p) => p.t > 0);
    for (const t of this.textos) { t.t -= dt; t.y -= 42 * dt; }
    this.textos = this.textos.filter((t) => t.t > 0);
  }
}
