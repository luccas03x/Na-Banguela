// Todo o visual do jogo é desenhado aqui, com formas simples no canvas. Não há imagens.
const ALTURA_TELA = 720, CHAO_TELA = 520;
const PAREDES = ['#e0a83a', '#cf5a38', '#4f9088', '#f0dcae', '#c2412f', '#7da39a', '#e08a5c', '#a9b266'];
const JANELAS = ['#23606b', '#a83226', '#48703a', '#f4e7c9', '#d9822b', '#2f3f63'];

const retR = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const circulo = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); };
const linha = (c, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
const poligono = (c, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };

// ------------------------------------------------ céu, mar e morro ao fundo
// hora: 0 = manhã, 1 = pôr do sol
function coresDoCeu(hora) {
  const pts = [
    [0, '#6fb0b0', '#f0e2bd', '#2f7f86', '#b5b77a'],
    [0.62, '#5fa3ab', '#f3deaa', '#2b7880', '#aeb06f'],
    [0.86, '#7d8f94', '#eeb060', '#3a6f78', '#b39a62'],
    [1, '#6d4a5c', '#e2703a', '#3d5563', '#8f6a50'],
  ];
  let i = 0;
  while (i < pts.length - 2 && hora > pts[i + 1][0]) i++;
  const t = limitar((hora - pts[i][0]) / (pts[i + 1][0] - pts[i][0]), 0, 1);
  return [1, 2, 3, 4].map((k) => misturarCor(pts[i][k], pts[i + 1][k], t));
}
const hexDe = (rgb) => '#' + rgb.match(/\d+/g).map((n) => (+n).toString(16).padStart(2, '0')).join('');

function nuvem(c, x, y, e) {
  const bolas = [[-60, -14, 24], [-24, -32, 33], [24, -28, 31], [62, -12, 22]];
  for (const [px, py, r] of bolas) { circulo(c, x + px * e, y + py * e, r * e); c.stroke(); }
  c.strokeRect(x - 82 * e, y - 12 * e, 164 * e, 14 * e);
  for (const [px, py, r] of bolas) { circulo(c, x + px * e, y + py * e, r * e); c.fill(); }
  c.fillRect(x - 82 * e, y - 12 * e, 164 * e, 14 * e);
  // sulcos da goiva
  c.save(); c.lineWidth = 2; for (let i = 0; i < 5; i++) linha(c, x + (-50 + i * 24) * e, y - 7, x + (-38 + i * 24) * e, y - 7 - (i % 2) * 5); c.restore();
}

function desenharFundo(c, W, H, hora, camX, camAlt, tempo) {
  const [topo, baixo, mar, morro] = coresDoCeu(hora);
  const hz = (H <= 720 ? H * 0.44 : H - 403) + camAlt * 0.09;
  // Céu em faixas chapadas, como papel recortado
  const hT = hexDe(topo), hB = hexDe(baixo), n = 5;
  c.fillStyle = topo; c.fillRect(0, 0, W, hz + 2);
  for (let i = 1; i < n; i++) {
    c.fillStyle = misturarCor(hT, hB, i / (n - 1)); c.beginPath(); c.moveTo(0, hz + 2);
    for (let x = 0; x <= W + 30; x += 30) c.lineTo(x, hz * (i / n) + ruidoSuave((x + camX * 0.03) / 90, i * 9.3) * 11);
    c.lineTo(W + 30, hz + 2); c.fill();
  }
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = TINTA;

  // Sol de xilogravura, com raios em cunha
  const sx = W * (0.72 - hora * 0.45), sy = misturar(H * 0.14, hz - 6, hora * hora);
  c.fillStyle = hora > 0.8 ? '#c2412f' : '#e0a02c'; c.lineWidth = 3;
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2 + 0.07, r = 82 + (i % 2) * 20 + RUIDO[i * 31] * 5; c.beginPath(); c.moveTo(sx + Math.cos(a - 0.09) * 54, sy + Math.sin(a - 0.09) * 54); c.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); c.lineTo(sx + Math.cos(a + 0.09) * 54, sy + Math.sin(a + 0.09) * 54); c.closePath(); c.fill(); }
  circulo(c, sx, sy, 44); c.fill(); c.stroke();

  c.fillStyle = PAPEL; c.lineWidth = 3;
  for (let i = 0; i < 5; i++) nuvem(c, ((i * 437 + tempo * (4 + i) - camX * 0.04) % (W + 420) + W + 420) % (W + 420) - 210, 84 + ((i * 83) % 130), 0.7 + (i % 3) * 0.28);

  c.fillStyle = misturarCor('#4d6f5c', '#59404a', hora);
  for (let i = 0; i < 3; i++) { const ix = 180 + i * 620 - ((camX * 0.05) % 1900); c.beginPath(); c.ellipse(ix, hz + 1, 130 + i * 40, 30 + i * 9, 0, Math.PI, 0); c.fill(); c.stroke(); }
  c.fillStyle = mar; c.fillRect(0, hz, W, H - hz); c.lineWidth = 3; linha(c, 0, hz, W, hz);
  // Ondas entalhadas
  c.strokeStyle = hora > 0.8 ? '#f0b98a' : '#dfe3c4'; c.lineWidth = 2.6;
  for (let f = 0; f < 7; f++) { const y = hz + 13 + f * 17, esp = 74 + f * 13, d = (camX * 0.08 + Math.sin(tempo * 0.7 + f) * 8 + f * 41) % esp; for (let x = -d; x < W + esp; x += esp) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 11 + f, y - 8, x + 22 + f * 2, y); c.quadraticCurveTo(x + 33 + f * 2, y + 6, x + 40 + f * 3, y - 1); c.stroke(); } }
  c.strokeStyle = TINTA;
  for (let i = 0; i < 3; i++) {
    const bx = ((i * 560 + tempo * 7 - camX * 0.1) % (W + 300) + W + 300) % (W + 300) - 120, by = hz + 26 + i * 24 + Math.sin(tempo + i) * 2;
    c.lineWidth = 2.6;
    for (const [cor, ...q] of [[PAPEL, bx, by - 50, bx + 2, by - 6, bx + 30, by - 8], [['#c2412f', '#e0a02c', '#c2412f'][i], bx - 4, by - 40, bx - 4, by - 6, bx - 24, by - 8], ['#6b3f27', bx - 30, by - 4, bx + 34, by - 4, bx + 22, by + 8, bx - 18, by + 8]]) { c.fillStyle = cor; poligono(c, ...q); c.stroke(); }
  }

  // Morro com casinhas
  const f = 0.3, x0 = camX * f;
  const alt = (mx) => hz + 126 - limitar(mx * 0.13, 0, 330) * 0.62 - Math.sin(mx * 0.006) * 20 + camAlt * 0.1;
  c.fillStyle = morro; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-9, H + 9);
  for (let s = -10; s <= W + 20; s += 20) c.lineTo(s, alt(s + x0) + ruidoSuave((s + x0) / 34, 3) * 4);
  c.lineTo(W + 20, H + 9); c.fill(); c.stroke();
  const passo = 52, k0 = Math.floor(x0 / passo) - 1, cores = [PAPEL, '#e3bf7a', '#d58a62', PAPEL, '#8fa98f'];
  c.lineWidth = 2;
  for (let fila = 0; fila < 4; fila++) for (let k = k0; k < k0 + W / passo + 3; k++) {
    const h = Math.abs(Math.sin(k * 12.9898 + fila * 78.233) * 43758.5453) % 1;
    if (h < 0.3) continue;
    const s = k * passo + (fila % 2) * 26 - x0, y = alt(s + x0) + fila * 38 + 6, a = 18 + h * 22, t = (h - 0.6) * 6;
    c.fillStyle = misturarCor(cores[Math.floor(h * 97) % 5], hexDe(morro), 0.3);
    c.beginPath(); c.moveTo(s, y - a); c.lineTo(s + 36 + t, y - a + t * 0.6); c.lineTo(s + 37, y + 20); c.lineTo(s + 1, y + 20); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = misturarCor('#b5462e', hexDe(morro), 0.25); poligono(c, s - 4, y - a + 1, s + 17 + t, y - a - 13, s + 41, y - a + 2); c.stroke();
    c.fillStyle = hora > 0.8 && h > 0.5 ? '#ffd070' : TINTA; c.fillRect(s + 8, y - a + 9, 6, 8); c.fillRect(s + 23, y - a + 9, 6, 8);
  }
  return hz;
}

// ------------------------------------------------ prédios (pintados uma vez e guardados)
const ESCALA_CACHE = 1.6;
function pintarLote(l) {
  const r = criarSorteio(l.semente);
  const alturaMax = 430, base = 330;       // base = linha do chão dentro do quadro
  const cv = document.createElement('canvas');
  cv.width = (l.w + 60) * ESCALA_CACHE; cv.height = (alturaMax + 160) * ESCALA_CACHE;
  const c = cv.getContext('2d', { willReadFrequently: true });
  c.scale(ESCALA_CACHE, ESCALA_CACHE); c.translate(30, alturaMax);
  pintarPredio(c, l, r);
  gravar(cv);
  letreiro(c, l);
  l.cache = { cv, dx: -l.w / 2 - 30, dy: -alturaMax, w: l.w + 60, h: alturaMax + 160 };
}

// As letras entram depois da tinta, para continuarem legíveis
function letreiro(c, l) {
  c.textAlign = 'center'; c.textBaseline = 'middle';
  if (l.tipo === 'loja') {
    c.fillStyle = l.loja.tipo === 'padaria' ? TINTA : PAPEL;
    let t = 36; do { c.font = `${t--}px Bahianita, sans-serif`; } while (c.measureText(l.loja.nome).width > l.w - 36);
    c.fillText(l.loja.nome, l.w / 2, -124);
  } else if (l.tipo === 'predio') { c.fillStyle = PAPEL; c.font = '900 28px Alegreya Sans, sans-serif'; c.fillText(l.numero, l.w / 2, -108); }
}

function pintarPredio(c, l, r) {
  const w = l.w, andares = l.tipo === 'predio' ? r.inteiro(3, 4) : l.tipo === 'loja' ? 2 : r.inteiro(1, 3);
  const terreo = 104, hA = 72, h = terreo + (andares - 1) * hA;
  const parede = l.tipo === 'loja' ? '#f4e7c9' : r.item(PAREDES), jan = r.item(JANELAS);
  c.fillStyle = parede; c.fillRect(0, -h, w, h + 150);
  // sombra lateral e base de azulejo
  c.fillStyle = 'rgba(60,40,60,.09)'; c.fillRect(w - 16, -h, 16, h + 150);
  const azul = r() < 0.6 ? ['#2a6fb0', '#eaf3f7'] : ['#2e8b7a', '#f3f2dc'];
  c.fillStyle = azul[1]; c.fillRect(0, -30, w, 30);
  c.fillStyle = azul[0];
  for (let i = 0; i * 15 < w; i++) for (let k = 0; k < 2; k++) {
    c.save(); c.beginPath(); c.rect(0, -30, w, 30); c.clip();
    c.translate(i * 15 + 7.5, -22.5 + k * 15); c.rotate(Math.PI / 4); c.fillRect(-3.6, -3.6, 7.2, 7.2); c.restore();
  }
  // telhado ou platibanda
  const tel = r();
  if (tel < 0.5) {
    c.fillStyle = '#c4553a'; poligono(c, -10, -h + 4, 14, -h - 32, w - 14, -h - 32, w + 10, -h + 4);
    c.strokeStyle = 'rgba(120,40,30,.35)'; c.lineWidth = 2;
    for (let x = 6; x < w; x += 13) linha(c, x, -h + 3, x + (x < w / 2 ? 9 : -9) * 0.8, -h - 31);
  } else {
    c.fillStyle = jan === '#f4f1e8' ? '#e07a3f' : jan; c.fillRect(-4, -h - 14, w + 8, 16);
    c.fillStyle = parede;
    if (tel < 0.75) { c.beginPath(); c.ellipse(w / 2, -h - 12, w * 0.28, 30, 0, Math.PI, 0); c.fill(); c.fillStyle = jan; circulo(c, w / 2, -h - 24, 7); c.fill(); }
    else { c.fillStyle = '#7da39a'; c.fillRect(w * 0.6, -h - 46, 38, 32); c.fillStyle = '#5c837a'; c.fillRect(w * 0.6, -h - 46, 38, 6); }
  }
  // janelas
  const n = Math.max(2, Math.floor(w / 72));
  for (let a = 1; a < andares; a++) for (let i = 0; i < n; i++) {
    const cx = (w / n) * (i + 0.5), y = -terreo - (a - 1) * hA - 58;
    const aberta = r() < 0.6;
    c.fillStyle = '#f4e7c9'; c.fillRect(cx - 17, y - 3, 34, 46);
    c.fillStyle = aberta ? '#3a2a25' : jan; c.fillRect(cx - 14, y, 28, 40);
    if (aberta) {
      c.fillStyle = 'rgba(255,255,255,.75)'; poligono(c, cx - 14, y, cx - 2, y, cx - 14, y + 26);
      c.fillStyle = jan; c.fillRect(cx - 29, y, 13, 40); c.fillRect(cx + 16, y, 13, 40);
    } else { c.fillStyle = 'rgba(0,0,0,.14)'; for (let k = 5; k < 38; k += 6) c.fillRect(cx - 12, y + k, 24, 2); }
    if (r() < 0.38) { // floreira
      c.fillStyle = '#a5502f'; c.fillRect(cx - 19, y + 42, 38, 9);
      for (let k = -14; k <= 14; k += 7) { c.fillStyle = '#3f8f57'; circulo(c, cx + k, y + 40, 6); c.fill(); c.fillStyle = r.item(['#c2412f', '#e0a02c', '#f4e7c9', '#d9527a']); circulo(c, cx + k + 1, y + 36, 3); c.fill(); }
    }
  }
  if (l.tipo !== 'loja' && andares > 2 && r() < 0.6) { // varal
    const y = -terreo - 6; c.strokeStyle = '#6a5a50'; c.lineWidth = 1.5; linha(c, 8, y, w - 8, y);
    for (let x = 18; x < w - 30; x += 27) { c.fillStyle = r.item(['#c2412f', '#f4e7c9', '#2a6fb0', '#e0a02c', '#d9527a']); c.fillRect(x, y, 17, r.entre(14, 24)); }
  }

  const m = w / 2;
  if (l.tipo === 'loja') {
    const L = l.loja;
    c.fillStyle = '#5b3b2e'; c.fillRect(12, -84, w - 24, 84);
    c.fillStyle = '#ffe9b8'; c.fillRect(18, -80, w - 36, 52);
    pintarVitrine(c, L.tipo, 18, w - 36, r);
    c.fillStyle = '#7b4a35'; c.fillRect(m - 21, -78, 42, 78);
    c.fillStyle = '#dcdcb8'; c.fillRect(m - 15, -71, 30, 42);
    // toldo listrado
    const nf = Math.round((w - 6) / 18), lf = (w - 6) / nf;
    for (let i = 0; i < nf; i++) {
      c.fillStyle = i % 2 ? '#f4e7c9' : L.cor;
      c.beginPath(); c.moveTo(3 + i * lf, -106); c.lineTo(3 + (i + 1) * lf, -106); c.lineTo(3 + (i + 1) * lf, -76); c.arc(3 + (i + 0.5) * lf, -76, lf / 2, 0, Math.PI); c.fill();
    }
    c.fillStyle = L.cor; retR(c, 8, -142, w - 16, 34, 6); c.fill();
  } else {
    c.fillStyle = '#f4e7c9'; c.fillRect(m - 25, -84, 50, 84);
    c.fillStyle = l.tipo === 'predio' ? '#23606b' : jan === '#f4f1e8' ? '#7b4a35' : jan;
    c.fillRect(m - 20, -79, 40, 79);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(m - 13, -70, 11, 26); c.fillRect(m + 2, -70, 11, 26);
    c.fillStyle = '#e0a02c'; circulo(c, m + 13, -36, 3); c.fill();
    if (l.tipo === 'predio') {
      // placa esmaltada com o número: é por ela que o jogador se orienta
      c.fillStyle = '#f4e7c9'; retR(c, m - 41, -127, 82, 38, 8); c.fill();
      c.fillStyle = '#241a17'; retR(c, m - 38, -124, 76, 32, 6); c.fill();
      // interfone
      c.fillStyle = '#c9ced1'; retR(c, m + 32, -62, 17, 26, 3); c.fill();
      c.fillStyle = '#4c5a62'; for (let i = 0; i < 6; i++) c.fillRect(m + 35 + (i % 2) * 6, -57 + Math.floor(i / 2) * 7, 4, 4);
    }
    const q = Math.floor((w - 70) / 2);
    if (q > 34) for (const x of [q / 2 - 4, w - q / 2 - 14]) {
      if (l.tipo === 'predio' && x > m && q < 60) continue;
      c.fillStyle = '#f4e7c9'; c.fillRect(x - 4, -84, 34, 44); c.fillStyle = '#3a2a25'; c.fillRect(x, -80, 26, 36);
      c.strokeStyle = '#f4e7c9'; c.lineWidth = 2; linha(c, x + 13, -80, x + 13, -44);
    }
    if (r() < 0.6) pintarVaso(c, m - 46, r);
  }
}

function pintarVaso(c, x, r) {
  c.fillStyle = '#3f8f57';
  for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(x + i * 6, -34 - (2 - Math.abs(i)) * 6, 5, 16, i * 0.4, 0, 7); c.fill(); }
  c.fillStyle = '#c4553a'; poligono(c, x - 13, -24, x + 13, -24, x + 9, 0, x - 9, 0);
}

function pintarVitrine(c, tipo, x, w, r) {
  const cores = { padaria: ['#c9803a', '#e0a050', '#a8622c'], peixaria: ['#8fb7c4', '#e88f7a', '#6f9fb3'], quitanda: ['#c2412f', '#e0a02c', '#5aa469'], floricultura: ['#d9527a', '#e0a02c', '#f4e7c9'], papelaria: ['#3a62b5', '#c2412f', '#e0a02c'] }[tipo];
  for (let i = 0; i < w - 14; i += 15) for (const y of [-58, -36]) {
    c.fillStyle = r.item(cores);
    c.beginPath();
    if (tipo === 'papelaria') c.rect(x + i + 3, y - 9, 10, 15);
    else if (tipo === 'padaria' || tipo === 'peixaria') c.ellipse(x + i + 8, y, 7.5, 4.5, 0, 0, 7);
    else c.arc(x + i + 8, y, 6, 0, 7);
    c.fill();
  }
  c.fillStyle = '#a5713f'; c.fillRect(x, -52, w, 3); c.fillRect(x, -30, w, 4);
}

// ------------------------------------------------ chão: calçada de ondas e muro de pedra
function desenharChao(c, mapa, x0, x1, fundoY) {
  const amostra = [];
  for (let x = Math.floor(x0 / 12) * 12; x <= x1 + 12; x += 12) amostra.push([x, mapa.altura(x)]);
  const faixa = (d0, d1) => {
    c.beginPath();
    amostra.forEach(([x, y], i) => (i ? c.lineTo(x, y + d0) : c.moveTo(x, y + d0)));
    for (let i = amostra.length - 1; i >= 0; i--) c.lineTo(amostra[i][0], amostra[i][1] + d1);
    c.closePath();
  };
  const traco = (d, esp, forca) => { c.lineWidth = esp; c.beginPath(); amostra.forEach(([x, y], i) => { const yy = y + d + ruidoSuave(x / 17, d) * forca; i ? c.lineTo(x, yy) : c.moveTo(x, yy); }); c.stroke(); };
  // barranco: terra chapada com talhos de goiva
  faixa(50, fundoY + 2000); c.fillStyle = '#c98a45'; c.fill();
  c.strokeStyle = TINTA; c.lineCap = 'round'; c.lineJoin = 'round';
  for (let col = Math.floor(x0 / 46) - 1; col * 46 < x1; col++) for (let k = 0; k < 11; k++) {
    const h = Math.abs(RUIDO[((col & 255) << 8) | (k * 13)]), x = col * 46 + (k % 2) * 23 + h * 14, y = mapa.altura(x) + 82 + k * 34 + h * 12;
    if (h < 0.16 || y > fundoY + 60) continue;
    c.strokeStyle = k % 3 === 1 ? '#e6b36a' : TINTA; c.lineWidth = 2 + h * 2.4; linha(c, x, y, x + 10 + h * 15, y - 4 - h * 6);
  }
  // rua de paralelepípedo e calçada de ondas
  faixa(0, 17); c.fillStyle = '#9a9384'; c.fill();
  c.strokeStyle = TINTA; c.lineWidth = 2;
  for (const [x, y] of amostra) { const v = RUIDO[(x * 5) & 65535]; linha(c, x + v * 2, y + 2, x + v * 3, y + 8); linha(c, x + 6 - v * 2, y + 9, x + 6, y + 16); }
  traco(8.5, 2, 1);
  faixa(17, 60); c.fillStyle = PAPEL; c.fill();
  c.fillStyle = TINTA;
  for (const d of [29, 48]) {
    c.beginPath(); const topoO = [], baseO = [];
    for (const [x, y] of amostra) { const m = y + d + Math.sin(x / 19) * 5, e = 4.6 + ruidoSuave(x / 13, d) * 1.7; topoO.push([x, m - e]); baseO.push([x, m + e]); }
    topoO.concat(baseO.reverse()).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.fill();
  }
  c.strokeStyle = TINTA; traco(0, 4.5, 1.6); traco(17, 3, 1.2); traco(61, 5, 2.4);
}

// ------------------------------------------------ Lia e a bicicleta
function perna(c, qx, qy, px, py, comp, cor) {
  const dx = px - qx, dy = py - qy, d = Math.min(Math.hypot(dx, dy), comp * 2 - 0.5);
  const a = Math.atan2(dy, dx) - Math.acos(d / 2 / comp);
  const jx = qx + Math.cos(a) * comp, jy = qy + Math.sin(a) * comp;
  c.lineWidth = 11; c.strokeStyle = cor[0]; linha(c, qx, qy, jx, jy);
  c.lineWidth = 8; c.strokeStyle = cor[1]; linha(c, jx, jy, px, py - 3);
  c.fillStyle = cor[2]; c.beginPath(); c.ellipse(px + 3, py - 2, 9, 4.5, 0, 0, 7); c.fill();
}

function pintarLia(c, o) {
  // o: { roda, pedal, emPe, solta, pe, cansada, pacotes, vento, tempo, tombada }
  c.lineCap = 'round'; c.lineJoin = 'round';
  const pele = '#9c5f3c', peleE = '#854d2f';
  const pr = [-37, -21], pd = [39, -21], bb = [-3, -23];
  const quadril = o.emPe ? [-3, -80] : [-15, -72];
  const ombro = o.emPe ? [18, -112] : o.solta ? [-9, -112] : [4, -110];
  const mao = [29, -77];
  const ped = (f) => [bb[0] + Math.cos(o.pedal + f) * 11, bb[1] + Math.sin(o.pedal + f) * 11];
  const peE = o.pe ? [2, 0] : ped(Math.PI), peD = ped(0);

  perna(c, quadril[0], quadril[1], peE[0], peE[1], 32, ['#1e4a66', peleE, '#d8d2c4']);
  // rodas
  for (const [x, y] of [pr, pd]) {
    c.strokeStyle = '#241a17'; c.lineWidth = 5; circulo(c, x, y, 19); c.stroke();
    c.strokeStyle = '#d9cfb0'; c.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) { const a = o.roda + (i * Math.PI) / 3; linha(c, x, y, x + Math.cos(a) * 17, y + Math.sin(a) * 17); }
    c.fillStyle = '#241a17'; circulo(c, x, y, 3.5); c.fill();
  }
  // quadro
  c.strokeStyle = '#c2412f'; c.lineWidth = 5.5;
  linha(c, pr[0], pr[1], bb[0], bb[1], -15, -56, pr[0], pr[1]);
  linha(c, -14, -53, 26, -58); linha(c, bb[0], bb[1], 27, -53);
  linha(c, 24, -66, pd[0], pd[1]);
  c.strokeStyle = '#241a17'; c.lineWidth = 4; linha(c, -15, -56, -17, -66); linha(c, 24, -66, 22, -76, 31, -78);
  c.fillStyle = '#5b3b2e'; retR(c, -29, -70, 24, 6, 3); c.fill();
  c.strokeStyle = '#b9c1c4'; c.lineWidth = 3; circulo(c, bb[0], bb[1], 8); c.stroke();
  linha(c, ...peD, bb[0], bb[1]);
  // campainha
  c.fillStyle = '#e0a02c'; circulo(c, 24, -81, 4); c.fill();
  // bagageiro e pacotes
  c.strokeStyle = '#241a17'; c.lineWidth = 3; linha(c, -26, -50, -66, -50); linha(c, -58, -50, pr[0], pr[1]);
  c.fillStyle = '#c98a4b'; retR(c, -70, -66, 42, 17, 3); c.fill();
  c.strokeStyle = '#a5713f'; c.lineWidth = 1.5; linha(c, -69, -60, -29, -60); linha(c, -69, -55, -29, -55);
  const cores = ['#e0a02c', '#2f7f86', '#d9527a', '#4c9a52'];
  (o.pacotes || []).forEach((p, i) => {
    const x = -68 + (i % 2) * 20, y = -84 - Math.floor(i / 2) * 18;
    c.save(); c.translate(x + 9, y + 9); if (p.amassado) { c.rotate(0.16); c.scale(1.08, 0.82); }
    c.fillStyle = p.loja ? p.loja.loja.cor : cores[i % 4]; retR(c, -9, -9, 18, 18, 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(-2, -9, 4, 18); c.restore();
  });

  perna(c, quadril[0], quadril[1], peD[0], peD[1], 32, ['#23606b', pele, '#f4e7c9']);
  // tronco listrado
  c.save();
  c.strokeStyle = '#f4e7c9'; c.lineWidth = 21; linha(c, quadril[0] + 1, quadril[1] - 5, ombro[0], ombro[1] + 7);
  c.strokeStyle = '#2f7f86'; c.lineWidth = 3.4;
  const tx = ombro[0] - quadril[0], ty = ombro[1] - quadril[1];
  for (let i = 0; i < 4; i++) { const t = 0.12 + i * 0.22, x = quadril[0] + tx * t, y = quadril[1] + ty * t; linha(c, x - 9, y - 1, x + 9, y - 1 + (tx > 0 ? 3 : 0)); }
  c.restore();
  c.strokeStyle = pele; c.lineWidth = 7;
  linha(c, ombro[0] + 1, ombro[1] + 9, (ombro[0] + mao[0]) / 2 - 1, (ombro[1] + mao[1]) / 2 + 9, mao[0], mao[1]);
  // cabeça, cabelo cacheado e capacete
  const hx = ombro[0] + (o.emPe ? 9 : 5), hy = ombro[1] - 15;
  const bal = Math.sin((o.tempo || 0) * 9) * 1.5 - (o.vento || 0) * 0.05;
  c.fillStyle = '#2c1a18';
  for (const [dx, dy, s] of [[-15, 3, 8], [-19, 11, 7], [-13, 12, 7], [-21, 3 + bal, 6], [-24, 12 + bal, 5.5]]) { circulo(c, hx + dx, hy + dy, s); c.fill(); }
  c.fillStyle = pele; circulo(c, hx, hy, 13); c.fill(); c.fillRect(hx - 6, hy + 8, 9, 9);
  c.fillStyle = '#e0a02c'; c.beginPath(); c.arc(hx - 1, hy - 3, 15, Math.PI * 0.98, 0.02); c.closePath(); c.fill();
  c.fillStyle = '#d99a1c'; c.fillRect(hx - 16, hy - 4, 33, 3.5);
  c.fillStyle = '#2c1a18'; circulo(c, hx + 7, hy + 3, 1.9); c.fill();
  c.strokeStyle = '#2c1a18'; c.lineWidth = 1.8;
  c.beginPath(); if (o.cansada) c.arc(hx + 8, hy + 9, 2.4, 0, 7); else c.arc(hx + 6, hy + 6, 4, 0.2, 1.5); c.stroke();
  if (o.cansada) { c.fillStyle = '#7fd0e6'; for (let i = 0; i < 2; i++) { const k = ((o.tempo || 0) * 1.6 + i * 0.5) % 1; circulo(c, hx + 14 + k * 10, hy - 10 + k * 18, 2.6); c.fill(); } }
}

// ------------------------------------------------ perigos
function pintarCarro(c, m, tempo) {
  c.fillStyle = 'rgba(40,30,40,.18)'; c.beginPath(); c.ellipse(0, 0, 88, 6, 0, 0, 7); c.fill();
  c.fillStyle = m.cor; retR(c, -80, -44, 160, 32, 10); c.fill();
  c.beginPath(); c.moveTo(-50, -42); c.quadraticCurveTo(-40, -74, -18, -74); c.lineTo(22, -74); c.quadraticCurveTo(42, -72, 54, -42); c.fill();
  c.fillStyle = '#dcdcb8'; c.beginPath(); c.moveTo(-40, -44); c.quadraticCurveTo(-33, -67, -16, -67); c.lineTo(-2, -67); c.lineTo(-2, -44); c.fill();
  c.beginPath(); c.moveTo(4, -67); c.lineTo(21, -67); c.quadraticCurveTo(34, -66, 43, -44); c.lineTo(4, -44); c.fill();
  c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-80, -22, 160, 8);
  for (const x of [-48, 48]) { c.fillStyle = '#241a17'; circulo(c, x, -13, 15); c.fill(); c.fillStyle = '#d9cfb0'; circulo(c, x, -13, 7); c.fill(); }
  const pisca = m.estado === 'aviso' && Math.floor(tempo * 9) % 2 === 0;
  for (const x of [-77, 71]) { c.fillStyle = pisca ? '#ffb000' : '#f7e3b0'; retR(c, x, -38, 7, 9, 2); c.fill(); if (pisca) { c.fillStyle = 'rgba(255,176,0,.35)'; circulo(c, x + 3, -34, 22); c.fill(); } }
}
function desenharPorta(c, m, tempo) {
  if (m.estado === 'aviso') {
    c.fillStyle = '#ffb000'; circulo(c, 0, -104 + Math.sin(tempo * 14) * 3, 17); c.fill();
    c.fillStyle = '#241a17'; c.font = '900 24px Alegreya Sans, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', 0, -103 + Math.sin(tempo * 14) * 3);
  }
  if (m.estado !== 'aberta') return;
  carimbar(c, 'porta' + m.cor, -46, -92, 96, 116, (k) => pintarPorta(k, m), true);
}
function pintarPorta(c, m) {
  c.fillStyle = m.cor; c.beginPath(); c.moveTo(-30, -52); c.lineTo(34, -40); c.lineTo(34, 8); c.lineTo(-30, -10); c.fill();
  c.fillStyle = '#dcdcb8'; c.strokeStyle = m.cor; c.lineWidth = 5; c.beginPath(); c.moveTo(-28, -76); c.lineTo(30, -66); c.lineTo(32, -40); c.lineTo(-28, -51); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; c.strokeRect(-30, -10, 0.1, 0.1); c.fillStyle = '#241a17'; c.fillRect(16, -26, 12, 4);
}
function pintarCachorro(c, d, tempo) {
  c.save(); c.scale(d.dir, 1); c.lineCap = 'round';
  const cor = '#e8923a', esc = '#b0601f', corre = Math.abs(d.v) > 40;
  c.strokeStyle = cor; c.lineWidth = 6;
  if (d.estado === 'deitado') {
    c.fillStyle = cor; c.beginPath(); c.ellipse(-4, -10, 25, 10, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(19, -13, 11, 9, 0, 0, 7); c.fill(); c.fillStyle = esc; c.beginPath(); c.ellipse(15, -13, 4, 8, 0.4, 0, 7); c.fill();
    c.fillStyle = '#2c1a18'; circulo(c, 29, -13, 2.4); c.fill(); linha(c, 20, -15, 24, -15);
  } else {
    const f = tempo * 19, b = corre ? Math.sin(f) * 3 : 0;
    for (const [x, s] of [[-17, 0], [-11, 2], [12, 3.1], [18, 5]]) linha(c, x, -20 + b, x + (corre ? Math.sin(f + s) * 11 : 0), -2);
    linha(c, -23, -28 + b, -34, -38 + b + Math.sin(tempo * 22) * (d.estado === 'corre' ? 2 : 6));
    c.fillStyle = cor; c.beginPath(); c.ellipse(0, -25 + b, 25, 11, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(26, -38 + b, 11, 10, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(35, -35 + b, 8, 5.5, 0, 0, 7); c.fill();
    c.fillStyle = '#c2412f'; c.save(); c.translate(17, -30 + b); c.rotate(0.6); c.fillRect(-3, -8, 5, 17); c.restore();
    c.fillStyle = esc; c.beginPath(); c.ellipse(20, -39 + b, 4.5, 9, 0.5, 0, 7); c.fill();
    c.fillStyle = '#2c1a18'; circulo(c, 42, -37 + b, 2.6); c.fill(); circulo(c, 29, -41 + b, 1.8); c.fill();
    if (d.estado === 'amigo') { c.fillStyle = '#e4476b'; for (let i = 0; i < 3; i++) { const k = (tempo * 0.9 + i / 3) % 1, x = 10 + i * 12, y = -52 - k * 34; c.globalAlpha = 1 - k; circulo(c, x - 3.4, y, 4.4); c.fill(); circulo(c, x + 3.4, y, 4.4); c.fill(); poligono(c, x - 7.4, y + 2, x + 7.4, y + 2, x, y + 11); } c.globalAlpha = 1; }
  }
  c.restore();
}
function pintarCaixote(c) {
  for (let i = 0; i < 4; i++) { c.fillStyle = '#f5921e'; circulo(c, -20 + i * 13, -38, 9); c.fill(); }
  c.fillStyle = '#7a1f14'; c.fillRect(-28, -34, 56, 34);
  for (let i = 0; i < 3; i++) { c.fillStyle = i === 1 ? '#f4e7c9' : '#d8301f'; c.fillRect(-31, -34 + i * 12, 62, 9); }
  c.fillStyle = '#d8301f'; c.fillRect(-31, -34, 8, 34); c.fillRect(23, -34, 8, 34);
}
function pintarOnibus(c, o, tempo) {
  const tr = Math.sin(tempo * 40) * (o.v > 60 ? 0.8 : 0.3);
  c.fillStyle = 'rgba(40,30,40,.2)'; c.beginPath(); c.ellipse(0, 2, 168, 8, 0, 0, 7); c.fill();
  c.translate(0, tr);
  c.fillStyle = '#f4e7c9'; retR(c, -160, -138, 320, 122, 14); c.fill();
  c.fillStyle = '#2f7f86'; c.fillRect(-160, -62, 320, 30); c.fillStyle = '#c2412f'; c.fillRect(-160, -32, 320, 8);
  c.fillStyle = '#3a2a25'; for (let i = 0; i < 5; i++) { retR(c, -146 + i * 48, -122, 42, 46, 5); c.fill(); }
  c.fillStyle = '#dcdcb8'; retR(c, 98, -122, 56, 60, 6); c.fill();
  c.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 5; i++) poligono(c, -140 + i * 48, -122, -124 + i * 48, -122, -138 + i * 48, -78);
  c.save(); c.scale(o.dir, 1); c.fillStyle = '#241a17'; retR(c, o.dir > 0 ? -96 : -96, -57, 150, 21, 4); c.fill();
  c.fillStyle = '#ffd98a'; c.font = '900 16px Alegreya Sans, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.restore();
  for (const x of [-98, 96]) { c.fillStyle = '#241a17'; circulo(c, x, -19, 19); c.fill(); c.fillStyle = '#d9cfb0'; circulo(c, x, -19, 8); c.fill(); }
  const pisca = o.seta && Math.floor(tempo * 6) % 2 === 0;
  c.fillStyle = pisca ? '#ffb000' : '#c73e2b'; c.fillRect(-160, -60, 7, 14);
  if (pisca) { c.fillStyle = 'rgba(255,176,0,.4)'; circulo(c, -157, -53, 24); c.fill(); }
}
function pintarBondinho(c, tempo, balanco) {
  c.save(); c.rotate(Math.sin(tempo * 0.9) * balanco);
  c.strokeStyle = '#241a17'; c.lineWidth = 4; linha(c, 0, 0, 0, 30); c.fillStyle = '#241a17'; c.fillRect(-14, -4, 28, 7);
  c.fillStyle = '#c2412f'; retR(c, -46, 28, 92, 58, 14); c.fill();
  c.fillStyle = '#f4e7c9'; c.fillRect(-46, 58, 92, 7);
  c.fillStyle = '#dcdcb8'; for (let i = 0; i < 3; i++) { retR(c, -38 + i * 27, 36, 22, 20, 4); c.fill(); }
  c.restore();
}
function pintarFarol(c, hora, tempo) {
  c.fillStyle = '#f4e7c9'; poligono(c, -34, 0, -22, -270, 22, -270, 34, 0);
  c.fillStyle = '#c2412f'; for (let i = 0; i < 3; i++) { const y = -50 - i * 84, k = (v) => 34 + (v / 270) * 12; poligono(c, -k(y), y, -k(y - 42), y - 42, k(y - 42), y - 42, k(y), y); }
  c.fillStyle = '#241a17'; c.fillRect(-32, -278, 64, 9); c.fillStyle = '#ffe9a8'; c.fillRect(-16, -310, 32, 32); c.fillStyle = '#c2412f'; poligono(c, -24, -310, 0, -336, 24, -310);
  c.fillStyle = '#23606b'; retR(c, -12, -42, 24, 42, 12); c.fill();
  if (hora > 0.7) { c.save(); c.translate(0, -294); c.rotate(Math.sin(tempo * 0.7) * 0.5 + Math.PI); c.fillStyle = `rgba(255,236,170,${(hora - 0.7) * 1.2})`; poligono(c, 0, 0, 640, -70, 640, 70); c.restore(); }
}
function pintarCoqueiro(c, tempo, s) {
  c.strokeStyle = '#a5713f'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(12, -80, 4, -165); c.stroke();
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI + (i * Math.PI) / 6 + Math.sin(tempo * 1.2 + s + i) * 0.05;
    c.fillStyle = i % 2 ? '#3f8f57' : '#57a86a';
    c.beginPath(); c.moveTo(4, -165); c.quadraticCurveTo(4 + Math.cos(a) * 52, -190 + Math.sin(a) * 34, 4 + Math.cos(a) * 88, -146 + Math.sin(a) * 34); c.quadraticCurveTo(4 + Math.cos(a) * 44, -168 + Math.sin(a) * 24, 4, -165); c.fill();
  }
  c.fillStyle = '#7b4a35'; circulo(c, 0, -160, 6); c.fill(); circulo(c, 10, -158, 6); c.fill();
}

// ------------------------------------------------ as mesmas peças, já com tinta
function desenharLia(c, o) { contornar(c, -100, -156, 200, 176, (k) => pintarLia(k, o)); }
function desenharCachorro(c, d, tempo) { contornar(c, -74, -112, 148, 124, (k) => pintarCachorro(k, d, tempo)); }
function desenharCaixote(c) { carimbar(c, 'caixote', -48, -62, 96, 76, pintarCaixote, true); }
function pintarBuraco(c) {
  // buraco com cabo de vassoura e pano vermelho, como os moradores sinalizam
  c.fillStyle = '#3a2a25'; c.beginPath(); c.moveTo(-34, 1); c.lineTo(-20, 6); c.lineTo(-14, 17); c.lineTo(3, 14); c.lineTo(15, 19); c.lineTo(24, 7); c.lineTo(35, 1); c.closePath(); c.fill();
  c.save(); c.rotate(0.07); c.fillStyle = '#e6b36a'; c.fillRect(-3, -74, 7, 86); c.fillStyle = '#d8301f'; poligono(c, 4, -74, 46, -66, 34, -54, 47, -42, 4, -38); c.restore();
}
function desenharBuraco(c) { carimbar(c, 'buraco', -48, -90, 110, 120, pintarBuraco, true); }
function desenharCarro(c, m, tempo) {
  carimbar(c, 'carro' + m.cor, -96, -84, 192, 94, (k) => pintarCarro(k, { ...m, estado: 'quieto' }, 0), true);
  if (m.estado === 'aviso' && Math.floor(tempo * 9) % 2 === 0) for (const x of [-74, 74]) { c.fillStyle = '#ffb000'; c.strokeStyle = TINTA; c.lineWidth = 3; circulo(c, x, -34, 9); c.fill(); c.stroke(); }
}
function desenharOnibus(c, o, tempo) {
  c.translate(0, Math.sin(tempo * 40) * (o.v > 60 ? 0.8 : 0.3));
  carimbar(c, 'onibus' + o.dir, -176, -150, 352, 166, (k) => pintarOnibus(k, { dir: o.dir, v: 0 }, 0));
  c.save(); c.scale(o.dir, 1); c.fillStyle = '#ffd070'; c.font = '900 19px Alegreya Sans, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('12  ALTO', -21, -46); c.restore();
  if (o.seta && Math.floor(tempo * 6) % 2 === 0) { c.fillStyle = '#ffb000'; c.strokeStyle = TINTA; c.lineWidth = 3; circulo(c, -156, -53, 11); c.fill(); c.stroke(); }
}
function desenharBondinho(c, tempo, balanco) { c.save(); c.rotate(Math.sin(tempo * 0.9) * balanco); carimbar(c, 'bondinho', -60, -12, 120, 108, (k) => pintarBondinho(k, 0, 0)); c.restore(); }
function desenharFarol(c, hora, tempo) {
  if (hora > 0.7) { c.save(); c.translate(0, -294); c.rotate(Math.sin(tempo * 0.7) * 0.3 + Math.PI); c.fillStyle = `rgba(255,214,120,${(hora - 0.7) * 1.4})`; for (let i = -2; i <= 2; i++) poligono(c, 0, 0, 620, i * 34 - 10, 620, i * 34 + 10); c.restore(); }
  carimbar(c, 'farol', -60, -350, 120, 360, (k) => pintarFarol(k, 0, 0));
}
function desenharCoqueiro(c, tempo, s) { c.save(); c.rotate(Math.sin(tempo * 1.1 + s) * 0.018); carimbar(c, 'coqueiro', -104, -235, 216, 245, (k) => pintarCoqueiro(k, 0, 1)); c.restore(); }

// ------------------------------------------------ a cena inteira
function etiqueta(c, x, y, texto, cor, corTexto) {
  c.font = '900 17px Alegreya Sans, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = c.measureText(texto).width + 24;
  c.fillStyle = cor; c.strokeStyle = TINTA; c.lineWidth = 3; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x - w / 2, y - 15); c.lineTo(x + w / 2 + 2, y - 17); c.lineTo(x + w / 2, y + 16); c.lineTo(x + 9, y + 15); c.lineTo(x, y + 26); c.lineTo(x - 8, y + 15); c.lineTo(x - w / 2 - 2, y + 17); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = corTexto; c.fillText(texto, x, y + 1);
  return w;
}

function desenharJogo(c, W, H, j, opcoes = {}) {
  const t = j.tempo, b = j.b, mapa = j.mapa;
  const hora = limitar(1 - j.resta / j.duracao, 0, 1);
  const camX = limitar(j.cam.x - (opcoes.desvio || 0), W / 2, mapa.largura - W / 2), camY = j.cam.y;
  desenharFundo(c, W, H, hora, camX, -camY, t);

  // bondinho parado no cabo, entre o fundo e a rua
  const bf = 0.55, bx = (v) => (v - camX) * bf + W / 2, by = (v) => 96 + (1 - v / mapa.largura) * 120 - camY * 0.05;
  c.strokeStyle = 'rgba(43,58,66,.7)'; c.lineWidth = 2.5; linha(c, bx(-2000), by(-2000), bx(mapa.largura + 2000), by(mapa.largura + 2000));
  const cab = opcoes.bondinhoAnda ? (t * 90) % mapa.largura : mapa.largura * 0.45;
  c.save(); c.translate(bx(cab), by(cab)); desenharBondinho(c, t, 0.02 + Math.abs(j.perigos.vento.forca) * 0.0008); c.restore();

  c.save();
  const treme = j.tremor > 0 && !opcoes.semTremor ? j.tremor * 16 : 0;
  c.translate(Math.round(W / 2 - camX) + (Math.random() - 0.5) * treme, H - ALTURA_TELA + (opcoes.chao || CHAO_TELA) - camY + (Math.random() - 0.5) * treme);
  const x0 = camX - W / 2 - 40, x1 = camX + W / 2 + 40;

  for (const x of [60, 215]) if (x > x0 - 120) { c.save(); c.translate(x, mapa.altura(x)); desenharCoqueiro(c, t, x); c.restore(); }
  c.save(); c.translate(mapa.xFarol, mapa.altura(mapa.xFarol)); desenharFarol(c, hora, t); c.restore();

  const destinos = new Map(j.pedidos.carga.map((p) => [p.destino, p]));
  const proximo = mapa.lotes.find((l) => !l.cache && Math.abs(l.x - camX) < W * 1.6); if (proximo) pintarLote(proximo);
  for (const l of mapa.lotes) {
    if (l.x + l.w < x0 || l.x - l.w > x1) continue;
    if (!l.cache) pintarLote(l);
    if (l.base === undefined) l.base = l.plano ? mapa.altura(l.x) : Math.min(mapa.altura(l.x - l.w / 2), mapa.altura(l.x + l.w / 2), mapa.altura(l.x));
    c.drawImage(l.cache.cv, l.x + l.cache.dx, l.base + l.cache.dy, l.cache.w, l.cache.h);
    if (hora > 0.82) { c.fillStyle = `rgba(255,214,130,${(hora - 0.82) * 3})`; if (l.tipo === 'loja') c.fillRect(l.x - l.w / 2 + 18, l.base - 74, l.w - 36, 48); }
  }
  // postes com luz
  for (const l of mapa.lotes) {
    const x = l.x - l.w / 2 - 4; if (x < x0 || x > x1) continue;
    if (Math.floor(l.semente) % 3) continue;
    const y = mapa.altura(x);
    c.strokeStyle = TINTA; c.lineWidth = 5; linha(c, x, y, x, y - 158, x + 20, y - 168);
    c.fillStyle = hora > 0.78 ? '#ffd070' : '#f4e7c9'; c.strokeStyle = TINTA; c.lineWidth = 3; circulo(c, x + 23, y - 162, 8); c.fill(); c.stroke();
    if (hora > 0.78) { c.fillStyle = 'rgba(255,225,140,.22)'; circulo(c, x + 23, y - 162, 46); c.fill(); }
  }
  // Véu de papel: apaga um pouco o cenário e destaca o que está na rua
  c.fillStyle = hora > 0.8 ? 'rgba(226,170,120,.15)' : 'rgba(244,231,201,.19)'; c.fillRect(x0 - 100, camY - 2400, W + 300, 3400);
  const P = j.perigos;
  for (const x of P.pontosOnibus) if (x > x0 && x < x1) {
    const y = mapa.altura(x); c.strokeStyle = '#241a17'; c.lineWidth = 5; linha(c, x, y, x, y - 92);
    c.fillStyle = '#2f7f86'; c.strokeStyle = TINTA; c.lineWidth = 3; retR(c, x - 20, y - 122, 40, 32, 4); c.fill(); c.stroke(); c.fillStyle = '#f4e7c9'; c.font = '900 19px Alegreya Sans, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('12', x, y - 105);
  }
  const noChao = (x, f, dy = 0) => { if (x < x0 - 200 || x > x1 + 200) return; c.save(); c.translate(x, mapa.altura(x) + dy); c.rotate(Math.atan(mapa.inclinacaoEm(x))); f(); c.restore(); };
  for (const m of P.carros) noChao(m.x, () => desenharCarro(c, m, t), -3);
  const o = P.onibus;
  if (o && !(o.estado === 'parado' && o.solido)) noChao(o.x, () => { if (o.dir < 0) c.scale(-1, 1); desenharOnibus(c, o, t); }, -8 + o.faixa * 8);

  desenharChao(c, mapa, x0, x1, camY + 460);
  for (const a of P.areias) if (a.x > x0 - 200 && a.x < x1 + 200) {
    c.fillStyle = '#f3dfa6'; c.beginPath(); c.moveTo(a.x - a.w / 2 - 18, mapa.altura(a.x - a.w / 2 - 18) + 12);
    for (let k = 0; k <= 12; k++) { const x = a.x - a.w / 2 + (a.w * k) / 12; c.lineTo(x, mapa.altura(x) - 3 - Math.sin((k / 12) * Math.PI) * 6 - (k % 2) * 2); }
    c.lineTo(a.x + a.w / 2 + 18, mapa.altura(a.x + a.w / 2 + 18) + 12); c.fill(); c.strokeStyle = TINTA; c.lineWidth = 3; c.stroke();
  }
  if (o && o.estado === 'parado' && o.solido) noChao(o.x, () => { if (o.dir < 0) c.scale(-1, 1); desenharOnibus(c, o, t); });
  for (const u of P.buracos) noChao(u.x, () => desenharBuraco(c));
  for (const k of P.caixotes) if (k.inteiro) noChao(k.x, () => desenharCaixote(c));
  for (const d of P.cachorros) noChao(d.x, () => desenharCachorro(c, d, t), 4);

  // Vácuo atrás do ônibus
  if (P.vacuo) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { const k = (t * 3 + i * 0.27) % 1; linha(c, b.x + b.dir * (70 - k * 150), b.y - 25 - i * 28, b.x + b.dir * (30 - k * 150), b.y - 25 - i * 28); } }

  if (!opcoes.semLia) {
    c.save(); c.translate(b.x, b.y);
    c.fillStyle = 'rgba(40,30,40,.2)'; c.beginPath(); c.ellipse(0, mapa.altura(b.x) - b.y + 1, 56, 6, 0, 0, 7); c.fill();
    c.rotate(b.angulo);
    if (b.caida > 0) { c.translate(0, -8); c.rotate(b.dir * Math.min(1, (b.caida) * 4) * 1.25); }
    if (b.protegida > 0 && b.caida <= 0 && Math.floor(t * 12) % 2) c.globalAlpha = 0.5;
    c.scale(b.dir, 1);
    desenharLia(c, { roda: b.roda * b.dir, pedal: b.pedal * b.dir, emPe: b.emPe, solta: b.solta, pe: b.pe && b.caida <= 0, cansada: b.cansada, pacotes: j.pedidos.carga, vento: P.vento.forca * b.dir, tempo: t });
    c.restore();
    for (const m of P.carros) noChao(m.x, () => desenharPorta(c, m, t));
    if (b.solta && Math.abs(b.v) > 240) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { const k = (t * 4 + i * 0.33) % 1; linha(c, b.x - b.dir * (50 + k * 90), b.y - 30 - i * 32, b.x - b.dir * (90 + k * 110), b.y - 30 - i * 32); } }
    // barra de fôlego acima da cabeça quando está acabando
    if (b.folego / b.folegoMax < 0.45 && j.estado === 'pedalando') {
      c.fillStyle = '#17323f'; retR(c, b.x - 36, b.y - 164, 72, 13, 6.5); c.fill();
      c.fillStyle = b.cansada ? '#e4476b' : '#ffb000'; retR(c, b.x - 33, b.y - 161, Math.max(6, 66 * (b.folego / b.folegoMax)), 7, 3.5); c.fill();
    }
  }

  // Sinalização dos pedidos
  if (!opcoes.semMarcas) {
    const pula = Math.sin(t * 4) * 4;
    for (const l of mapa.lojas) if (l.pendentes.length && l.x > x0 - 60 && l.x < x1 + 60) {
      etiqueta(c, l.x, l.base - 172 + pula, l.pendentes.length === 1 ? '1 pedido' : l.pendentes.length + ' pedidos', '#f4e7c9', '#17323f');
      if (Math.abs(l.x - b.x) < 78 && j.pedidos.progresso > 0) { c.fillStyle = '#17323f'; retR(c, l.x - 50, l.base - 208, 100, 12, 6); c.fill(); c.fillStyle = '#e0a02c'; retR(c, l.x - 48, l.base - 206, 96 * j.pedidos.progresso, 8, 4); c.fill(); }
    }
    for (const [d] of destinos) if (d.x > x0 - 60 && d.x < x1 + 60) etiqueta(c, d.x, d.base - 150 + pula, 'Entrega aqui', '#c2412f', '#f4e7c9');
  }
  for (const p of j.particulas) { c.globalAlpha = Math.min(1, p.t * 2.5); c.fillStyle = p.cor; c.fillRect(p.x - p.tam / 2, p.y - p.tam / 2, p.tam, p.tam); } c.globalAlpha = 1;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const x of j.textos) { c.globalAlpha = Math.min(1, x.t); c.font = '900 36px Alegreya Sans, sans-serif'; c.lineWidth = 7; c.strokeStyle = '#17323f'; c.lineJoin = 'round'; c.strokeText(x.texto, x.x, x.y); c.fillStyle = '#ffd35c'; c.fillText(x.texto, x.x, x.y); } c.globalAlpha = 1;
  c.restore();

  // Vento: folhas e riscos atravessando a tela
  const v = P.vento.forca;
  if (Math.abs(v) > 12) {
    c.strokeStyle = `rgba(255,255,255,${Math.min(0.75, Math.abs(v) / 130)})`; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const k = ((t * (0.5 + (i % 4) * 0.12) + i * 0.137) % 1), x = v > 0 ? k * (W + 300) - 150 : W + 150 - k * (W + 300), y = 90 + (i * 97) % 420; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 40, y - 14, x + 70, y + 14, x + 115, y); c.stroke(); if (i % 2) { c.fillStyle = '#57a86a'; c.save(); c.translate(x, y + 30); c.rotate(t * 5 + i); c.beginPath(); c.ellipse(0, 0, 9, 4, 0, 0, 7); c.fill(); c.restore(); } }
  }
  // Luz do fim da tarde sobre tudo
  if (hora > 0.7) { c.fillStyle = `rgba(255,110,60,${(hora - 0.7) * 0.42})`; c.globalCompositeOperation = 'soft-light'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }
  papel(c, W, H);
  return { camX };
}
