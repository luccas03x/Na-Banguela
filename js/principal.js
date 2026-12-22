// Liga tudo: teclado, toque, laço do jogo e a passagem entre as telas.
const tela = $('#tela'), ctx2d = tela.getContext('2d');
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
let jogo = null, pausado = false, demo = null, ultimo = 0, sobra = 0;
const teclas = {}, toques = {};
let querPular = false, querSino = false;
const dados = Salvo.carregar();
Som.ligado = dados.som;

document.title = NOME_JOGO;
$('#titulo').textContent = NOME_JOGO;

// ------------------------------------------------------------ tamanho da tela
let W = 1280, H = 720, escala = 1;
function ajustar() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
  escala = Math.min(h / 720, w / 720);
  W = w / escala; H = h / escala;
  tela.width = Math.round(w * dpr); tela.height = Math.round(h * dpr);
  ctx2d.setTransform(escala * dpr, 0, 0, escala * dpr, 0, 0);
}
addEventListener('resize', ajustar); ajustar();

// ------------------------------------------------------------ controles
const MAPA_TECLAS = { ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir', ArrowDown: 'freio', KeyS: 'freio', ShiftLeft: 'forca', ShiftRight: 'forca', KeyX: 'forca' };
const PULO = ['Space', 'ArrowUp', 'KeyW'];
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'KeyM' && !e.repeat) { alternarSom(); return; }
  // Enter sem nenhum botão marcado aciona o principal da tela
  if (e.code === 'Enter' && !e.repeat && Telas.atual && document.activeElement === $('#' + Telas.atual)) {
    const b = $(`#${Telas.atual} [data-foco]`); if (b) { e.preventDefault(); b.click(); return; }
  }
  if (Telas.atual === 'interfone') {
    const s = { ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.code];
    if (s) { e.preventDefault(); Telas.moverGrade(...s); }
    if (e.code === 'Escape') fecharInterfone();
    return;
  }
  if (Telas.atual === 'ajuda' || Telas.atual === 'conquistas') { if (e.code === 'Escape') $(`#${Telas.atual} .voltar`).click(); return; }
  if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) { if (jogo && jogo.estado === 'pedalando') pausar(!pausado); return; }
  if (Telas.atual) return;
  if (MAPA_TECLAS[e.code]) { teclas[MAPA_TECLAS[e.code]] = true; e.preventDefault(); }
  if (PULO.includes(e.code)) { if (!e.repeat) querPular = true; e.preventDefault(); }
  if (e.code === 'KeyC' && !e.repeat) querSino = true;
});
addEventListener('keyup', (e) => { if (MAPA_TECLAS[e.code]) teclas[MAPA_TECLAS[e.code]] = false; });
function soltarTudo() { for (const k in teclas) teclas[k] = false; for (const k in toques) toques[k] = false; querPular = querSino = false; }
addEventListener('blur', () => { soltarTudo(); if (jogo && jogo.estado === 'pedalando' && !Telas.atual) pausar(true); });

document.querySelectorAll('[data-toque]').forEach((b) => {
  const k = b.dataset.toque;
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.add('apertado'); if (k === 'pulo') querPular = true; else if (k === 'sino') querSino = true; else toques[k] = true; });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => { b.classList.remove('apertado'); toques[k] = false; });
  b.addEventListener('contextmenu', (e) => e.preventDefault());
});
document.body.classList.toggle('toque', TOQUE);
addEventListener('pointerdown', () => Som.iniciar()); addEventListener('keydown', () => Som.iniciar());

function lerControles() {
  const e = teclas.esq || toques.esq, d = teclas.dir || toques.dir;
  const c = { mover: (d ? 1 : 0) - (e ? 1 : 0), freio: teclas.freio || toques.freio, forca: teclas.forca || toques.forca, pulo: querPular, sino: querSino };
  querPular = querSino = false;
  return c;
}

// ------------------------------------------------------------ passagem entre telas
function irParaInicio() {
  jogo = null; pausado = false; Som.baixar(false);
  document.body.classList.remove('jogando');
  Telas.inicio(dados);
}
function irParaSemana() { jogo = null; document.body.classList.remove('jogando'); Telas.semana(dados, abrirDia); }
function abrirDia(i) {
  jogo = null; document.body.classList.remove('jogando');
  Telas.cartao(CARTOES[i], DIAS[i], () => { dados.lidos[i] = true; Salvo.guardar(); comecar(i, DIAS[i]); });
}
function comecar(i, dia) {
  // Rejogar um dia usa só os presentes ganhos antes dele; a rota do dia começa sem nenhum
  const itens = dia.rota ? [] : Object.keys(dados.itens).filter((k) => +k < i).map((k) => dados.itens[k]);
  soltarTudo(); Conquistas.novas = [];
  jogo = new Jogo(i, dia, itens); pausado = false; sobra = 0;
  jogo.em('aviso', (t, tom) => Telas.aviso(t, tom));
  jogo.em('dica', (id) => Telas.dica(id));
  jogo.em('interfone', (it) => { soltarTudo(); Telas.interfone(it, (a, c) => { const r = jogo.responder(a, c); if (r && Telas.atual === 'interfone') Telas.mostrar(null); return r; }, fecharInterfone); });
  jogo.em('fim', (r) => { const meu = jogo; Telas.mostrar(null); setTimeout(() => { if (jogo === meu) aoTerminar(r); }, 1100); });
  document.body.classList.add('jogando');
  $('#dica').classList.remove('ver'); $('#aviso').classList.remove('ver');
  Telas.mostrar(null);
  Som.baixar(true);
  if (i === 0 && !dia.rota) jogo.dica('inicio'); else Telas.aviso(dia.rota ? 'Entregue o máximo até o pôr do sol' : `${dia.meta} entregas até o pôr do sol`, 'bom');
}
function fecharInterfone() { if (jogo) jogo.sairDoInterfone(); Telas.mostrar(null); }
function pausar(v) { pausado = v; soltarTudo(); Telas.mostrar(v ? 'pausa' : null); }

function aoTerminar(r) {
  const i = jogo.indice, dia = jogo.dia;
  document.body.classList.remove('jogando'); Som.baixar(false);
  let recorde = false;
  if (dia.rota) {
    if (dados.rota.data !== dataLocal()) dados.rota = { data: dataLocal(), melhor: 0 };
    recorde = r.gorjetas > dados.rota.melhor;
    if (recorde) dados.rota.melhor = r.gorjetas;
  } else if (r.venceu) {
    dados.estrelas[i] = Math.max(dados.estrelas[i], r.estrelas);
    dados.gorjetas[i] = Math.max(dados.gorjetas[i], r.gorjetas);
    dados.liberado = Math.max(dados.liberado, Math.min(i + 1, DIAS.length - 1));
  }
  Salvo.guardar();
  Conquistas.noFim(jogo, r);
  Telas.fim(jogo, r, recorde);
  $('#btSeguir').onclick = () => {
    Som.tocar('clique');
    if (dia.rota) return comecar(-1, ROTA);
    if (!r.venceu) return comecar(i, dia);
    if (i === DIAS.length - 1) { dados.final = true; Salvo.guardar(); return Telas.cartao(CARTAO_FINAL, null, irParaInicio); }
    if (dados.itens[i]) return abrirDia(i + 1);
    const livres = Object.keys(PRESENTES).filter((k) => !Salvo.itens().includes(k));
    // Um dos três sempre ajuda no fôlego, enquanto houver
    const ordem = criarSorteio(i * 91 + 5).embaralhar(livres), tres = ordem.slice(0, 3), ar = ['garrafa', 'coroa', 'selim'];
    if (!tres.some((k) => ar.includes(k))) { const k = ordem.find((o) => ar.includes(o)); if (k) tres[2] = k; }
    Telas.presentes(tres, (id) => { dados.itens[i] = id; Salvo.guardar(); abrirDia(i + 1); });
  };
}

function alternarSom() {
  Som.iniciar(); dados.som = !dados.som; Som.ligar(dados.som); Salvo.guardar(); mostrarSom();
}
function mostrarSom() { document.querySelectorAll('.btSom').forEach((b) => { b.textContent = dados.som ? 'Som: ligado' : 'Som: desligado'; }); }
mostrarSom();

$('#btJogar').onclick = () => { Som.tocar('clique'); if (dados.liberado > 0) irParaSemana(); else abrirDia(0); };
$('#btSemana').onclick = () => { Som.tocar('clique'); irParaSemana(); };
$('#btRota').onclick = () => { Som.tocar('clique'); comecar(-1, ROTA); };
// "Como jogar" abre do início e da pausa, e volta para onde estava
let voltarPara = irParaInicio;
$('#btAjuda').onclick = () => { voltarPara = irParaInicio; Telas.mostrar('ajuda'); };
$('#btAjudaPausa').onclick = () => { voltarPara = () => Telas.mostrar('pausa'); Telas.mostrar('ajuda'); };
$('#ajuda .voltar').onclick = () => voltarPara();
$('#btConquistas').onclick = () => { Som.tocar('clique'); Telas.conquistas(); };
$('#conquistas .voltar').onclick = irParaInicio;
$('#btContinuar').onclick = () => pausar(false);
$('#btReiniciar').onclick = () => comecar(jogo.indice, jogo.dia);
$('#btPausa').onclick = () => { if (jogo && jogo.estado === 'pedalando') pausar(true); };
document.querySelectorAll('.btSom').forEach((b) => { b.onclick = alternarSom; });
document.querySelectorAll('.btInicio').forEach((b) => { b.onclick = irParaInicio; });
let confirmar = false;
$('#btApagar').onclick = () => {
  const b = $('#btApagar');
  if (!confirmar) { confirmar = true; b.textContent = 'Apagar tudo mesmo?'; setTimeout(() => { confirmar = false; b.textContent = 'Recomeçar a semana'; }, 3500); return; }
  confirmar = false; b.textContent = 'Recomeçar a semana'; Salvo.recomecar(); Object.assign(dados, Salvo.dados); Salvo.dados = dados; irParaInicio();
};

// ------------------------------------------------------------ laço
// No menu a Lia pedala sozinha pela cidade
function passoDemo(dt) {
  if (!demo) { demo = new Jogo(-1, { ...ROTA, perigos: {}, segundos: 1e9 }, []); demo.duracao = 1000; demo.resta = 760; demo.b.x = 700; demo.cam.x = 700; }
  demo.resta = 760; demo.b.folego = 100;
  if (demo.b.x > demo.mapa.largura - 600) { demo.b.x = 700; demo.cam.y = 0; }
  demo.passo(dt, { mover: semMovimento ? 0 : demo.mapa.inclinacaoEm(demo.b.x) > 0.08 ? 0 : 1 });
  if (demo.estado !== 'pedalando') demo.estado = 'pedalando';
}
const PASSO = 1 / 60;
function quadro(agora) {
  requestAnimationFrame(quadro);
  const dt = Math.min(0.1, (agora - ultimo) / 1000 || 0); ultimo = agora;
  if (jogo) {
    if (!pausado) {
      sobra += dt;
      while (sobra >= PASSO) { jogo.passo(PASSO, Telas.atual || jogo.estado !== 'pedalando' ? { mover: 0 } : lerControles()); sobra -= PASSO; }
      Conquistas.acompanhar(jogo);
    }
    desenharJogo(ctx2d, W, H, jogo, { semTremor: semMovimento, bondinhoAnda: dados.final, chao: H > 900 ? 330 : 0 });
    if (jogo.estado !== 'fim') Telas.hud(jogo);
  } else if (Telas.atual === 'inicio' || Telas.atual === 'ajuda') {
    sobra += dt; while (sobra >= PASSO) { passoDemo(PASSO); sobra -= PASSO; }
    desenharJogo(ctx2d, W, H, demo, { semMarcas: true, bondinhoAnda: dados.final, chao: H > 900 ? 640 : 560, desvio: W > 1000 ? 330 : 0 });
  }
}
// As placas são pintadas uma vez só, então a fonte precisa estar carregada antes
Promise.race([Promise.all([document.fonts.load('24px Bahianita'), document.fonts.load('900 20px "Alegreya Sans"')]), new Promise((r) => setTimeout(r, 2500))])
  .catch(() => {}).then(() => { passoDemo(PASSO); irParaInicio(); requestAnimationFrame(quadro); });
