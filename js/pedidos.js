// Pedidos: esperam nas lojas, vão para a bicicleta (vários de uma vez) e viram gorjeta.
class Pedidos {
  constructor(mapa, dia, r, itens) {
    this.mapa = mapa; this.dia = dia; this.r = r;
    this.capacidade = dia.cap + (itens.includes('bagageiro') ? 1 : 0);
    this.carga = [];
    this.criados = 0; this.id = 0; this.recentes = [];
    this.entregas = 0; this.gorjetas = 0; this.estrelas = 0;
    this.progresso = 0;      // barra de coleta
    this.tNovo = 0;
    this.criar(mapa.lojas[0]);
    for (let i = 0; i < this.capacidade; i++) this.criar();
  }

  esperando() { return this.mapa.lojas.reduce((s, l) => s + l.pendentes.length, 0); }

  criar(loja) {
    const r = this.r;
    const vazias = this.mapa.lojas.filter((l) => l.pendentes.length < 2);
    if (!vazias.length) return;
    loja = loja || r.item(vazias);
    // Nem na porta ao lado, nem do outro lado da cidade
    const perto = this.criados === 0 ? 1700 : 4300;
    let ops = this.mapa.predios.filter((p) => { const d = Math.abs(p.x - loja.x); return d > 550 && d < perto && !this.recentes.includes(p); });
    if (!ops.length) ops = this.mapa.predios.filter((p) => Math.abs(p.x - loja.x) > 400);
    const destino = r.item(ops);
    this.recentes = [destino, ...this.recentes].slice(0, 3);
    const dist = Math.abs(destino.x - loja.x);
    this.criados++;
    loja.pendentes.push({
      id: ++this.id, loja, destino, item: r.item(loja.loja.itens),
      preco: Math.round(PRECO.base + (dist / PX_POR_METRO / 100) * PRECO.por100m * 2),
      prazoTotal: 22 + dist / 105, amassado: false,
    });
  }

  passo(dt, b, jogo) {
    for (const p of this.carga) p.prazo -= dt;
    this.tNovo -= dt;
    if (this.esperando() < 4 && this.tNovo <= 0) { this.criar(); this.tNovo = 5; }

    const parada = Math.abs(b.v) < 25 && b.noChao && b.caida <= 0;
    const loja = this.mapa.lojas.find((l) => Math.abs(l.x - b.x) < 78);
    if (loja && parada && loja.pendentes.length && this.carga.length < this.capacidade) {
      this.progresso += dt / 0.75;
      if (this.progresso >= 1) {
        this.progresso = 0;
        const p = loja.pendentes.shift();
        p.prazo = p.prazoTotal;
        this.carga.push(p);
        Som.tocar('coleta');
        jogo.avisar(`${p.item} para o nº ${p.destino.numero}`, 'bom');
        jogo.dica('coleta');
        if (this.carga.length >= this.capacidade && loja.pendentes.length) jogo.avisar('Bagageiro cheio', 'neutro');
      }
    } else this.progresso = 0;

    const predio = this.mapa.predios.find((p) => Math.abs(p.x - b.x) < 74);
    const doPredio = predio && this.carga.find((p) => p.destino === predio);
    if (!predio) this.dispensado = null;
    if (doPredio && parada && this.dispensado !== predio) jogo.abrirInterfone(doPredio);
  }

  entregar(p) {
    this.carga.splice(this.carga.indexOf(p), 1);
    let estrelas = 3;
    const motivos = [];
    if (p.prazo < 0) { estrelas--; motivos.push('atrasado'); }
    if (p.amassado) { estrelas--; motivos.push('amassado'); }
    const valor = Math.round(p.preco * [0.4, 0.7, 1, 1.3][estrelas]);
    this.entregas++; this.gorjetas += valor; this.estrelas += estrelas;
    return { estrelas, valor, motivos };
  }

  media() { return this.entregas ? this.estrelas / this.entregas : 0; }
}
