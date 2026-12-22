// Conquistas: cada uma premia uma mecânica do jogo. Ficam no progresso salvo.
const CONQUISTAS = {
  primeira: ['Quem é?', 'Faça a primeira entrega'],
  cheio: ['Burro de carga', 'Leve 3 pacotes ao mesmo tempo'],
  banguela: ['Na banguela', 'Ande 80 metros seguidos sem pedalar nem frear'],
  limpo: ['Joelho inteiro', 'Vença um dia sem levar tombo'],
  ouvido: ['Ouvido bom', 'Vença um dia sem errar o interfone'],
  trim: ['Trim-trim', 'Evite 4 portas com a campainha no mesmo dia'],
  caramelo: ['Caramelo', 'Pare e ganhe um cachorro amigo'],
  poeira: ['Comeu poeira', 'Deixe um cachorro para trás'],
  carona: ['Carona no 12', 'Fique 2 segundos no vácuo do ônibus no mesmo dia'],
  rota: ['Dia cheio', 'Junte R$ 120 numa rota do dia'],
  capricho: ['Semana no capricho', 'Tenha 3 estrelas nos seis dias'],
  bondinho: ['O cabo cantou', 'Termine a semana'],
};
const Conquistas = {
  novas: [],
  ganhar(id) {
    const g = Salvo.dados.conquistas;
    if (g[id]) return;
    g[id] = dataLocal(); this.novas.push(id); Salvo.guardar();
    // No fim do dia as novas já aparecem no placar
    if (jogo && jogo.estado !== 'fim') Telas.selo(CONQUISTAS[id]);
  },
  // Chamada a cada passo do jogo
  acompanhar(j) {
    const b = j.b, m = j.contagem;
    if (j.pedidos.carga.length >= 3) this.ganhar('cheio');
    if (m.soltos >= 80 * PX_POR_METRO) this.ganhar('banguela');
    if (m.portas >= 4) this.ganhar('trim');
    if (m.carinhos) this.ganhar('caramelo');
    if (m.fugas) this.ganhar('poeira');
    if (m.vacuo >= 2) this.ganhar('carona');
    if (j.pedidos.entregas) this.ganhar('primeira');
  },
  noFim(j, r) {
    if (j.dia.rota) { if (r.gorjetas >= 120) this.ganhar('rota'); return; }
    if (!r.venceu) return;
    if (!r.contagem.tombos) this.ganhar('limpo');
    if (!r.contagem.enganos) this.ganhar('ouvido');
    if (Salvo.dados.estrelas.every((e) => e === 3)) this.ganhar('capricho');
    if (j.indice === DIAS.length - 1) this.ganhar('bondinho');
  },
};
