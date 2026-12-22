// Sorteio com semente: o mesmo número gera sempre a mesma cidade.
function criarSorteio(semente) {
  let a = semente >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.entre = (min, max) => min + r() * (max - min);
  r.inteiro = (min, max) => Math.floor(r.entre(min, max + 1));
  r.item = (lista) => lista[Math.floor(r() * lista.length)];
  r.embaralhar = (lista) => {
    const l = [...lista];
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  };
  return r;
}
const limitar = (v, min, max) => Math.max(min, Math.min(max, v));
const misturar = (a, b, t) => a + (b - a) * t;
const metros = (px) => Math.round(Math.abs(px) / PX_POR_METRO);

function misturarCor(a, b, t) {
  const p = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return 'rgb(' + [0, 1, 2].map((i) => Math.round(misturar(p(a, i), p(b, i), t))).join(',') + ')';
}

function dataLocal() {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}
