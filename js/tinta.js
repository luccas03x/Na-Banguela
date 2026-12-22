// Efeito de xilogravura: entorta os contornos, passa tinta nas bordas e falha a impressão.
const TINTA = '#241a17', PAPEL = '#f4e7c9';

const RUIDO = (() => { const r = criarSorteio(1957), a = new Float32Array(65536); for (let i = 0; i < 65536; i++) a[i] = r() * 2 - 1; return a; })();
function ruidoSuave(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const v = (a, b) => RUIDO[((b & 255) << 8) | (a & 255)];
  const u = fx * fx * (3 - 2 * fx), w = fy * fy * (3 - 2 * fy);
  return misturar(misturar(v(ix, iy), v(ix + 1, iy), u), misturar(v(ix, iy + 1), v(ix + 1, iy + 1), u), w);
}

function gravar(cv, { traco = 2, torto = 2.2, limiar = 105, falha = 0.42 } = {}) {
  const w = cv.width, h = cv.height, c = cv.getContext('2d', { willReadFrequently: true });
  const img = c.getImageData(0, 0, w, h), o = new Uint32Array(img.data.buffer.slice(0));
  // 1. entorta
  const t = new Uint32Array(w * h), dx = new Float32Array(w), passo = 1 / 26;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if ((x & 3) === 0) { dx[x >> 2] = ruidoSuave(x * passo, y * passo) * torto; }
    const d = dx[x >> 2], sx = x + Math.round(d), sy = y + Math.round(RUIDO[(((x >> 5) & 255) << 8) | ((x >> 5) & 255)] * 0.6 + d * 0.5);
    t[y * w + x] = sx < 0 || sy < 0 || sx >= w || sy >= h ? 0 : o[sy * w + sx];
  }
  // 2. tinta onde a cor muda, e pontinhos sem tinta como em carimbo gasto
  const s = new Uint32Array(img.data.buffer), k = traco | 0, INK = 0xff171a24;
  const dif = (a, b) => Math.abs((a & 255) - (b & 255)) + Math.abs(((a >> 8) & 255) - ((b >> 8) & 255)) + Math.abs(((a >> 16) & 255) - ((b >> 16) & 255));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, a = t[i], b = x + k < w ? t[i + k] : 0, d = y + k < h ? t[i + k * w] : 0;
    const op = a >>> 24 > 127, ob = b >>> 24 > 127, od = d >>> 24 > 127;
    if (op !== ob || op !== od || (op && (dif(a, b) > limiar || dif(a, d) > limiar))) { s[i] = INK; continue; }
    if (!op) { s[i] = 0; continue; }
    const g = RUIDO[((y * 7) & 255) << 8 | ((x * 3 + y) & 255)];
    if (g > 0.93 && ruidoSuave(x * 0.03, y * 0.03) > falha - 0.4) {
      const m = 0.5; s[i] = (0xff000000 | (Math.round(misturar((a >> 16) & 255, 201, m)) << 16) | (Math.round(misturar((a >> 8) & 255, 231, m)) << 8) | Math.round(misturar(a & 255, 244, m))) >>> 0;
    } else s[i] = a | 0xff000000;
  }
  c.putImageData(img, 0, 0);
}

// Peças que não mudam de forma (carro, ônibus, caixote...) são gravadas uma vez só
const PECAS = {};
const VOLTA = (r) => Array.from({ length: 16 }, (_, i) => [Math.cos(i * Math.PI / 8) * r, Math.sin(i * Math.PI / 8) * r]);
const HALO = VOLTA(5.5), HALO_CURTO = VOLTA(4.6).filter((_, i) => i % 2 === 0);
function silhueta(de, para, cor) {
  const k = para.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, para.width, para.height); k.drawImage(de, 0, 0);
  k.globalCompositeOperation = 'source-in'; k.fillStyle = cor; k.fillRect(0, 0, para.width, para.height); k.globalCompositeOperation = 'source-over';
}
// halo: contorno claro por fora da tinta, que separa do cenário tudo com que a Lia interage
function carimbar(c, chave, x0, y0, w, h, pintar, halo) {
  let p = PECAS[chave];
  if (!p) {
    const E = 1.6; p = PECAS[chave] = document.createElement('canvas'); p.width = w * E; p.height = h * E;
    const k = p.getContext('2d', { willReadFrequently: true }); k.scale(E, E); k.translate(-x0, -y0); pintar(k); gravar(p);
    if (halo) {
      const s = document.createElement('canvas'), f = document.createElement('canvas'); s.width = f.width = p.width; s.height = f.height = p.height; silhueta(p, s, PAPEL);
      const q = f.getContext('2d'); for (const [dx, dy] of HALO) q.drawImage(s, dx * E, dy * E); q.drawImage(p, 0, 0); p = PECAS[chave] = f;
    }
  }
  c.drawImage(p, x0, y0, w, h);
}

// Personagens que se mexem ganham contorno a cada quadro
const RASC = [0, 1, 2].map(() => document.createElement('canvas'));
function contornar(c, x0, y0, w, h, pintar) {
  const E = 2, [a, b, l] = RASC;
  for (const q of RASC) { if (q.width !== w * E || q.height !== h * E) { q.width = w * E; q.height = h * E; } }
  const ca = a.getContext('2d');
  ca.setTransform(1, 0, 0, 1, 0, 0); ca.clearRect(0, 0, w * E, h * E); ca.setTransform(E, 0, 0, E, -x0 * E, -y0 * E); pintar(ca);
  silhueta(a, b, TINTA); silhueta(a, l, PAPEL);
  for (const [dx, dy] of HALO_CURTO) c.drawImage(l, x0 + dx, y0 + dy, w, h);
  for (const [dx, dy] of [[-2.3, 0], [2.1, 0], [0, -2.2], [0, 2.3], [-1.6, -1.6], [1.6, -1.5], [-1.5, 1.6], [1.6, 1.6]]) c.drawImage(b, x0 + dx, y0 + dy, w, h);
  c.drawImage(a, x0, y0, w, h);
}

// Papel: grão que cobre a tela toda
let GRAO = null;
function papel(c, W, H) {
  if (!GRAO) {
    const q = document.createElement('canvas'); q.width = q.height = 256; const k = q.getContext('2d'), d = k.createImageData(256, 256);
    for (let i = 0; i < 65536; i++) { const n = RUIDO[i], f = ruidoSuave((i & 255) / 8, (i >> 8) / 2.67); const a = Math.max(0, n * 13 + f * 12 + 4); d.data[i * 4] = 90; d.data[i * 4 + 1] = 60; d.data[i * 4 + 2] = 30; d.data[i * 4 + 3] = a * 1.5; }
    k.putImageData(d, 0, 0); GRAO = c.createPattern(q, 'repeat');
  }
  c.fillStyle = GRAO; c.fillRect(0, 0, W, H);
}
