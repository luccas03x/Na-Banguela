// Todos os números que mudam a dificuldade ficam aqui.
// Para trocar o nome do jogo, basta mudar NOME_JOGO (e o <title> do index.html).
const NOME_JOGO = 'Na Banguela';
const CIDADE = 'Porto Saíra';

const FISICA = {
  gravidadeLadeira: 620,   // quanto a ladeira puxa a bicicleta
  gravidade: 1250,         // queda no pulo
  pulo: 530,
  impulso: 170,            // velocidade mínima no pulo, para passar por cima mesmo devagar
  pedalada: 300, velPlano: 380,     // pedalando sentada
  forca: 470, velForca: 490,        // pedalando em pé (gasta muito mais)
  freio: 760,
  empurrando: 62,          // velocidade a pé, quando o fôlego acaba
};

const FOLEGO = {
  maximo: 100,
  plano: 3.2,              // gasto por segundo pedalando no plano
  subida: 27,              // gasto extra, multiplicado pela inclinação
  multForca: 2.3,
  pesoPorPacote: 0.07,     // cada pacote deixa a subida mais cara
  pulo: 4,
  recuperaParada: 32,
  recuperaSolta: 17,       // andando sem pedalar
  recuperaDescida: 36,     // na banguela, ladeira abaixo
  voltaDoCansaco: 20,
};

const PRECO = { base: 7, por100m: 1.6 };
const PX_POR_METRO = 14;

// perigos: quantos de cada tipo aparecem no mapa do dia
const DIAS = [
  { nome: 'Segunda', titulo: 'A bicicleta do vô', meta: 5, segundos: 180, largura: 7000, ladeira: 0.75, cap: 2, pista: 1, semente: 41,
    novidade: 'Caixotes e buracos na rua: pule.', perigos: { caixote: 5, buraco: 3, areia: 1 } },
  { nome: 'Terça', titulo: 'Olha a porta!', meta: 6, segundos: 190, largura: 7800, ladeira: 0.85, cap: 2, pista: 1, semente: 77,
    novidade: 'Carros estacionados abrem a porta. Toque a campainha quando a seta piscar.', perigos: { carro: 4, caixote: 4, buraco: 3, areia: 1 } },
  { nome: 'Quarta', titulo: 'Caramelo', meta: 7, segundos: 205, largura: 8600, ladeira: 0.95, cap: 3, pista: 2, semente: 118,
    novidade: 'Cachorro solto corre atrás de quem corre. Dispare na descida ou pare e faça carinho.', perigos: { cachorro: 3, carro: 3, caixote: 4, buraco: 3, areia: 2 } },
  { nome: 'Quinta', titulo: 'Linha 12, Alto', meta: 9, segundos: 225, largura: 9200, ladeira: 1, cap: 3, pista: 2, semente: 203,
    novidade: 'O ônibus passa e fecha a frente no ponto. Atrás dele, no vácuo, pedalar não cansa.', perigos: { onibus: 1, carro: 4, cachorro: 2, caixote: 5, buraco: 4, areia: 2 } },
  { nome: 'Sexta', titulo: 'Vento de mar', meta: 8, segundos: 220, largura: 9600, ladeira: 1.08, cap: 3, pista: 3, semente: 312,
    novidade: 'Rajadas de vento. Espere passar ou aproveite quando soprar a favor.', perigos: { vento: 1, onibus: 1, carro: 4, cachorro: 3, caixote: 5, buraco: 4, areia: 3 } },
  { nome: 'Sábado', titulo: 'Dia de festa no Alto', meta: 10, segundos: 270, largura: 10200, ladeira: 1.15, cap: 3, pista: 3, semente: 450,
    novidade: 'Tudo ao mesmo tempo. É a última subida da semana.', perigos: { vento: 1, onibus: 1, carro: 5, cachorro: 4, caixote: 6, buraco: 5, areia: 3 } },
];

// Rota do dia: a mesma cidade para todo mundo naquela data, sem meta de entregas.
const ROTA = { nome: 'Rota do dia', titulo: 'Rota do dia', rota: true, meta: Infinity, segundos: 240, largura: 9400, ladeira: 1.05, cap: 3, pista: 3,
  novidade: 'Entregue o máximo que conseguir até o pôr do sol.', perigos: { vento: 1, onibus: 1, carro: 4, cachorro: 3, caixote: 5, buraco: 4, areia: 3 } };

// Depois de cada dia da semana, os moradores oferecem três destes. Lia leva um.
const PRESENTES = {
  garrafa:   { nome: 'Garrafa térmica', de: 'da Dona Cida', efeito: 'Fôlego máximo 25% maior' },
  coroa:     { nome: 'Coroa pequena', de: 'do Beto', efeito: 'Subir ladeira gasta 22% menos fôlego' },
  bagageiro: { nome: 'Bagageiro duplo', de: 'da quitanda', efeito: 'Leva mais 1 pacote' },
  sapatas:   { nome: 'Sapatas novas', de: 'do Seu Nilo', efeito: 'Freia 40% mais forte' },
  pneu:      { nome: 'Pneu balão', de: 'da colônia de pesca', efeito: 'Areia quase não segura a bicicleta' },
  luvas:     { nome: 'Joelheira e luvas', de: 'da Teca', efeito: 'Levanta do tombo na metade do tempo' },
  selim:     { nome: 'Selim de gel', de: 'do Tuca', efeito: 'Recupera fôlego 35% mais rápido' },
  relogio:   { nome: 'Relógio de bolso', de: 'da Dona Zuleica', efeito: 'O dia dura 15 segundos a mais' },
};

const LOJAS = [
  { tipo: 'padaria', nome: 'Pão da Maré', cor: '#e0a02c', itens: ['Pão quentinho', 'Broa de milho', 'Sonho de creme'] },
  { tipo: 'peixaria', nome: 'Peixaria Rede Cheia', cor: '#2f7f86', itens: ['Tainha', 'Camarão', 'Marisco'] },
  { tipo: 'quitanda', nome: 'Quitanda Pitanga', cor: '#5d7d3a', itens: ['Cesta de frutas', 'Coco verde', 'Feira da semana'] },
  { tipo: 'floricultura', nome: 'Flor de Sal', cor: '#b5394f', itens: ['Buquê', 'Vaso de manjericão', 'Girassóis'] },
  { tipo: 'papelaria', nome: 'Papelaria Gaivota', cor: '#2f3f63', itens: ['Cadernos', 'Pipa', 'Caixa de lápis'] },
];
const EDIFICIOS = ['Maré Alta', 'Coral', 'Jangada', 'Solar', 'Brisa', 'Farol', 'Concha', 'Saveiro', 'Dois Irmãos', 'Estrela', 'Aurora', 'Netuno'];
const MORADORES = ['Cida', 'Beto', 'Nilo', 'Teca', 'Tuca', 'Zuleica', 'Iara', 'Davi', 'Rosa', 'Caetano', 'Lena', 'Otto', 'Jurema', 'Raul', 'Bia', 'Tomé', 'Olga', 'Ciro', 'Nair', 'Ivo', 'Dalva', 'Gil', 'Marta', 'Zeca'];
