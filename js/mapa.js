// Gera a cidade: praia à esquerda, farol no alto à direita, ladeiras no meio.
// y cresce para baixo, então quanto mais alto o morro, menor o y.
function gerarMapa(semente, dia) {
  const r = criarSorteio(semente);
  const largura = dia.largura;
  const trechos = [{ tipo: 'plano', x0: -1200, x1: 1050, y0: 0, y1: 0 }];

  let x = 1050, y = 0, descidas = 0;
  while (x < largura - 1500) {
    const comp = r.entre(430, 720);
    const inclinacao = r.entre(0.17, 0.27) * dia.ladeira;
    // A cidade sobe no geral, mas sempre com descidas no caminho para recuperar o fôlego
    const sobe = y > -140 || descidas > 0 || r() < 0.45;
    descidas = sobe ? Math.max(0, descidas - 1) : 1;
    const y1 = y + (sobe ? -1 : 0.8) * comp * inclinacao;
    trechos.push({ tipo: 'rampa', x0: x, x1: x + comp, y0: y, y1 });
    x += comp; y = y1;
    const plano = r.inteiro(2, 3) * 235 + 30;
    trechos.push({ tipo: 'plano', x0: x, x1: x + plano, y0: y, y1: y });
    x += plano;
  }
  trechos.push({ tipo: 'rampa', x0: x, x1: x + 500, y0: y, y1: y - 100 });
  trechos.push({ tipo: 'plano', x0: x + 500, x1: x + 3200, y0: y - 100, y1: y - 100 });
  const fim = x + 1300;

  const altura = (px) => {
    for (const t of trechos) {
      if (px <= t.x1) {
        const f = limitar((px - t.x0) / (t.x1 - t.x0), 0, 1);
        return misturar(t.y0, t.y1, f * f * (3 - 2 * f));
      }
    }
    return trechos[trechos.length - 1].y1;
  };
  const inclinacaoEm = (px) => (altura(px + 6) - altura(px - 6)) / 12;

  // Lotes: nos planos cabem lojas e prédios de entrega; nas rampas só casas
  const lotes = [];
  for (const t of trechos) {
    const x0 = Math.max(t.x0, 300), x1 = Math.min(t.x1, fim - 420);
    if (x1 - x0 < 120) continue;
    const n = Math.max(1, Math.round((x1 - x0) / (t.tipo === 'plano' ? 235 : 160)));
    const w = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      lotes.push({ plano: t.tipo === 'plano', x: x0 + w * (i + 0.5), w: w - 8, tipo: 'casa', semente: r.inteiro(1, 1e6) });
    }
  }
  const vagas = lotes.filter((l) => l.plano);
  const nLojas = Math.min(LOJAS.length, dia.pista >= 2 ? 5 : 4);
  const lojasSorteadas = [LOJAS[0], ...r.embaralhar(LOJAS.slice(1))].slice(0, nLojas);
  const lojas = lojasSorteadas.map((loja, i) => {
    const v = vagas[Math.min(vagas.length - 1, 1 + Math.floor((i * (vagas.length - 1)) / nLojas))];
    return Object.assign(v, { tipo: 'loja', loja, pendentes: [] });
  });
  const livres = r.embaralhar(vagas.filter((l) => l.tipo === 'casa'));
  const nomes = r.embaralhar(EDIFICIOS);
  const predios = livres.slice(0, Math.max(6, Math.round(livres.length * 0.72)))
    .sort((a, b) => a.x - b.x)
    .map((v, i) => Object.assign(v, { tipo: 'predio', nome: 'Ed. ' + nomes[i % nomes.length], numero: 0 }));
  let numero = r.inteiro(6, 30);
  for (const p of predios) { p.numero = numero; numero += r.inteiro(12, 58); }

  // Perigos: nas divisas dos lotes, nunca na frente de uma porta de coleta ou entrega
  const portas = [...lojas, ...predios].map((l) => l.x);
  const pontos = [];
  for (const l of lotes) {
    pontos.push(l.x - l.w / 2 - 4);
    if (l.tipo === 'casa') pontos.push(l.x);
  }
  // Trechos planos longos também recebem perigos no meio da quadra
  for (const t of trechos) if (t.tipo === 'rampa') pontos.push(t.x0 + 40, t.x1 - 40);
  const usados = [];
  const livre = (px, folga) => px > 1000 && px < fim - 500
    && portas.every((p) => Math.abs(p - px) > 95) && usados.every((u) => Math.abs(u - px) > folga);
  const colocar = (n, folga, filtro) => {
    const achados = [];
    for (const px of r.embaralhar(pontos)) {
      if (achados.length >= n) break;
      if (livre(px, folga) && filtro(px)) { achados.push(px); usados.push(px); }
    }
    return achados;
  };
  const q = dia.perigos;
  const suave = (px) => Math.abs(inclinacaoEm(px)) < 0.2;   // pular em ladeira forte seria injusto
  const noPlano = (px) => Math.abs(inclinacaoEm(px)) < 0.04;
  const perigos = {
    pontosOnibus: q.onibus ? colocar(4, 300, noPlano) : [],
    carros: colocar(q.carro || 0, 300, noPlano).map((px) => ({ x: px, cor: r.item(['#c2412f', '#23606b', '#e0a02c', '#5d7d3a']), estado: 'quieto', t: 0, espera: 0 })),
    cachorros: colocar(q.cachorro || 0, 300, () => true).map((px) => ({ x: px, casa: px, v: 0, dir: -1, estado: 'deitado', t: 0, fase: 0 })),
    caixotes: colocar(q.caixote || 0, 230, suave).map((px) => ({ x: px, inteiro: true })),
    buracos: colocar(q.buraco || 0, 230, suave).map((px) => ({ x: px, espera: 0 })),
    areias: colocar(q.areia || 0, 230, () => true).map((px) => ({ x: px, w: r.entre(150, 230) })),
  };

  return { semente, largura: fim, trechos, altura, inclinacaoEm, lotes, lojas, predios, perigos, xFarol: fim - 230 };
}
