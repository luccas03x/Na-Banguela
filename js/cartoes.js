// Ilustrações dos cartões-postais, montadas com as mesmas peças do jogo.
const CARTOES_PRONTOS = {};
function desenharCartao(tela, cena) {
  if (!CARTOES_PRONTOS[cena]) { CARTOES_PRONTOS[cena] = document.createElement('canvas'); pintarCartao(CARTOES_PRONTOS[cena], cena); }
  tela.width = 900; tela.height = 600; tela.getContext('2d').drawImage(CARTOES_PRONTOS[cena], 0, 0);
}
function pintarCartao(tela, cena) {
  const W = 900, H = 600; tela.width = W; tela.height = H;
  const c = tela.getContext('2d');
  const horas = { chegada: 0.05, feira: 0.3, cachorro: 0.45, onibus: 0.6, vento: 0.2, festa: 0.97, bondinho: 0.66 };
  const cams = { chegada: 0, feira: 900, cachorro: 1900, onibus: 2600, vento: 4200, festa: 3500, bondinho: 5200 };
  desenharFundo(c, W, H, horas[cena], cams[cena], 60, 3);
  const plano = { altura: (x) => 470 + (cena === 'cachorro' || cena === 'onibus' || cena === 'vento' ? -(x - 450) * 0.16 : 0), inclinacaoEm: () => 0 };
  const chao = (x) => plano.altura(x);
  const ang = Math.atan((chao(1) - chao(0)));
  const predio = (x, w, tipo, sem, extra = {}) => {
    const l = { x, w, tipo, semente: sem, numero: 28, ...extra };
    pintarLote(l); c.drawImage(l.cache.cv, x + l.cache.dx, Math.min(chao(x - w / 2), chao(x + w / 2)) + (ang ? 4 : 0) + l.cache.dy, l.cache.w, l.cache.h);
  };
  const lia = (x, o, dir = 1, e = 1.45) => { c.save(); c.translate(x, chao(x)); c.rotate(ang); c.scale(dir * e, e); desenharLia(c, { roda: 0.4, pedal: 0.6, tempo: 1, pacotes: [], ...o }); c.restore(); };
  const pct = (n) => Array.from({ length: n }, () => ({}));
  const cabo = (px, py, e, inc = -0.18) => { c.strokeStyle = '#241a17'; c.lineWidth = 4; linha(c, px - 1000, py - 1000 * inc * -1 * -1, px + 1000, py + 1000 * inc); c.save(); c.translate(px, py); c.scale(e, e); desenharBondinho(c, 0.6, 0.05); c.restore(); };

  if (cena === 'chegada') {
    cabo(585, 88, 1.9);
    desenharChao(c, plano, 0, W, H);
    c.save(); c.translate(130, 470); c.scale(1.5, 1.5); desenharCoqueiro(c, 1, 1); c.restore();
    lia(400, { pe: true });
  } else if (cena === 'feira') {
    predio(160, 260, 'loja', 5, { loja: LOJAS[0] }); predio(440, 260, 'loja', 9, { loja: LOJAS[2] }); predio(730, 280, 'predio', 14);
    desenharChao(c, plano, 0, W, H); lia(560, { pacotes: pct(3), pe: true });
    c.save(); c.translate(250, 470); c.scale(1.4, 1.4); desenharCaixote(c); c.restore();
  } else if (cena === 'cachorro') {
    predio(150, 230, 'casa', 21); predio(400, 240, 'casa', 35); predio(660, 240, 'casa', 48); predio(880, 180, 'casa', 52);
    desenharChao(c, plano, 0, W, H); lia(560, { emPe: true, pacotes: pct(2) });
    c.save(); c.translate(270, chao(270)); c.rotate(ang); c.scale(1.7, 1.7); desenharCachorro(c, { dir: 1, estado: 'corre', v: 300 }, 0.12); c.restore();
  } else if (cena === 'onibus') {
    predio(120, 240, 'casa', 61); predio(380, 240, 'casa', 75); predio(800, 240, 'casa', 83);
    c.save(); c.translate(610, chao(610)); c.rotate(ang); c.scale(1.35, 1.35); desenharOnibus(c, { dir: 1, v: 300, seta: false }, 1); c.restore();
    desenharChao(c, plano, 0, W, H); lia(235, { emPe: true, pacotes: pct(3) });
  } else if (cena === 'vento') {
    predio(770, 250, 'casa', 96);
    desenharChao(c, plano, 0, W, H);
    c.save(); c.translate(150, chao(150)); c.scale(1.4, 1.4); c.rotate(0.16); desenharCoqueiro(c, 2, 4); c.restore();
    lia(450, { solta: true, pacotes: pct(2), vento: -160 });
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 5; c.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const x = (i * 197) % 860, y = 70 + (i * 83) % 330; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 60, y - 22, x + 100, y + 22, x + 165, y); c.stroke(); }
  } else if (cena === 'festa') {
    predio(140, 250, 'predio', 14); predio(410, 250, 'loja', 5, { loja: LOJAS[3] }); 
    c.save(); c.translate(740, 470); desenharFarol(c, 0.97, 1); c.restore();
    desenharChao(c, plano, 0, W, H); bandeirinhas(c, W); lia(480, { pacotes: pct(4), solta: true });
  } else {
    predio(110, 220, 'casa', 35); predio(800, 230, 'casa', 48);
    cabo(450, 130, 2.6);
    desenharChao(c, plano, 0, W, H); bandeirinhas(c, W); lia(330, { pe: true, solta: true });
    c.save(); c.translate(600, 470); c.scale(1.6, 1.6); desenharCachorro(c, { dir: -1, estado: 'amigo', v: 0 }, 0.5); c.restore();
  }
  papel(c, W, H);
}
function bandeirinhas(c, W) {
  const cores = ['#c2412f', '#e0a02c', '#2f7f86', '#f4e7c9', '#d9527a'];
  for (const y0 of [40, 92]) for (let i = 0; i < W / 30; i++) {
    const x = i * 30, y = y0 + Math.sin((x / W) * Math.PI * 2 + y0) * 18;
    c.fillStyle = cores[(i + y0) % 5]; poligono(c, x, y, x + 24, y, x + 24, y + 30, x + 12, y + 20, x, y + 30); c.strokeStyle = TINTA; c.lineWidth = 2.5; c.lineJoin = 'round'; c.stroke();
  }
}
