// Progresso guardado no navegador. Se o navegador não deixar salvar, o jogo segue sem salvar.
const CHAVE = 'na-banguela-v1';
const Salvo = {
  dados: null,
  novo: () => ({ liberado: 0, estrelas: [0, 0, 0, 0, 0, 0], gorjetas: [0, 0, 0, 0, 0, 0], itens: {}, conquistas: {}, lidos: {}, final: false, rota: { data: 0, melhor: 0 }, som: true }),
  carregar() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { /* sem acesso */ }
    this.dados = Object.assign(this.novo(), d || {});
    return this.dados;
  },
  guardar() { try { localStorage.setItem(CHAVE, JSON.stringify(this.dados)); } catch (e) { /* sem acesso */ } },
  itens() { return Object.values(this.dados.itens); },
  recomecar() { const som = this.dados.som; this.dados = this.novo(); this.dados.som = som; this.guardar(); },
};
