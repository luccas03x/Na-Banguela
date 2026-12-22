// O interfone: cada prédio tem uma grade de moradores e o bilhete diz quem chamar.
// Toda pista tem exatamente uma resposta certa.
function criarInterfone(r, nivel) {
  const andares = nivel === 1 ? 3 : 4, colunas = 3;
  const nomes = r.embaralhar(MORADORES).slice(0, andares * colunas);
  const grade = []; // grade[andar][coluna], andar 0 = primeiro
  for (let a = 0; a < andares; a++) grade.push(nomes.slice(a * colunas, (a + 1) * colunas).map((nome) => ({ nome, apagado: false })));
  const a = r.inteiro(0, andares - 1), c = r.inteiro(0, colunas - 1);
  const alvo = grade[a][c].nome;
  const tipos = nivel === 1 ? ['nome', 'nome', 'porta'] : nivel === 2 ? ['nome', 'porta', 'vizinho', 'vizinho'] : ['porta', 'vizinho', 'vizinho', 'exclusao', 'exclusao'];
  const tipo = r.item(tipos);
  const protegidos = new Set();
  let pista;
  if (tipo === 'nome') {
    pista = `É para ${alvo}.`;
    protegidos.add(alvo);
  } else if (tipo === 'porta') {
    pista = `${a + 1}º andar, ${['porta da esquerda', 'porta do meio', 'porta da direita'][c]}.`;
  } else if (tipo === 'vizinho') {
    const op = [];
    if (a > 0) op.push([grade[a - 1][c].nome, 'Mora logo em cima de']);
    if (a < andares - 1) op.push([grade[a + 1][c].nome, 'Mora logo embaixo de']);
    if (c > 0) op.push([grade[a][c - 1].nome, 'Mora à direita de']);
    if (c < colunas - 1) op.push([grade[a][c + 1].nome, 'Mora à esquerda de']);
    const [ref, frase] = r.item(op);
    pista = `${frase} ${ref}.`;
    protegidos.add(ref);
  } else {
    const [n1, n2] = r.embaralhar(grade[a].filter((m) => m.nome !== alvo).map((m) => m.nome));
    pista = `${a + 1}º andar. Não é ${n1} nem ${n2}.`;
    protegidos.add(n1); protegidos.add(n2);
  }
  // Plaquinhas gastas pela maresia: só as que não fazem falta para resolver
  const gastas = nivel === 1 ? 0.1 : nivel === 2 ? 0.3 : 0.42;
  for (const linha of grade) for (const m of linha) if (!protegidos.has(m.nome) && r() < gastas) m.apagado = true;
  return { grade, andar: a, coluna: c, pista, alvo };
}
const RESPOSTAS_ERRADAS = ['Não pedi nada, não!', 'É no outro botão, minha filha.', 'Alô? Aqui é engano.', 'Tô no banho!', 'Se for conta, não tô.', 'Quem? Aqui não mora.'];
