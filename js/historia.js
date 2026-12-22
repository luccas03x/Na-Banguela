// A história é contada em cartões-postais que a Lia manda para o avô.
const CARTOES = [
  { cena: 'chegada', texto: 'Vô, cheguei em Porto Saíra. O bondinho continua parado no meio do cabo, do jeito que o senhor deixou. Sem ele, quem mora no Alto não recebe nem pão. Achei sua bicicleta no galpão. O pneu segurou ar.' },
  { cena: 'feira', texto: 'Vô, a prefeitura disse que o bondinho só volta se tiver movimento no morro. Então a Dona Cida abriu um caderno: cada entrega que chega vira uma assinatura. Já são cinco.' },
  { cena: 'cachorro', texto: 'Vô, tem um caramelo na ladeira que manda mais que o prefeito. Descobri que ele só corre atrás de quem corre. O senhor sempre disse que pressa atrai problema.' },
  { cena: 'onibus', texto: 'Vô, o motorista da linha 12 lembra do senhor. Disse que apostavam corrida, ele na curva e o senhor no cabo. Perguntei quem ganhava. Ele mudou de assunto.' },
  { cena: 'vento', texto: 'Vô, hoje ventou tanto que perdi o boné e ganhei uma ladeira de graça. O caderno encheu e a Teca costurou outro. O homem da prefeitura veio contar as folhas.' },
  { cena: 'festa', texto: 'Vô, amanhã eles decidem. O Alto resolveu fazer festa antes da resposta, porque aqui é assim. Encomendaram a cidade inteira. Eu vou subir tudo de bicicleta.' },
];
const CARTAO_FINAL = { cena: 'bondinho', texto: 'Vô, escuta o barulho no fundo da ligação: é o cabo. O bondinho subiu hoje, com sua boina ainda no gancho. Guardaram o primeiro lugar da janela. A bicicleta eu não devolvo. Vem.' };

const DICAS = {
  inicio: ['Pedale até a padaria e pare na porta para pegar o pedido.', 'Pedale com ◀ ▶ até a padaria e pare na porta.'],
  coleta: ['O número do prédio está no cartão do pedido. Dá para levar mais de um: escolha a ordem.'],
  subida: ['Subida cansa. Segure X (ou Shift) só para o último empurrão, ou pare para respirar.', 'Subida cansa. FORÇA só no último empurrão, ou pare para respirar.'],
  banguela: ['Descendo, solte o pedal: na banguela o fôlego volta bem mais rápido.'],
  caixote: ['Caixote! Pule com Espaço.', 'Caixote! Toque em PULO.'],
  buraco: ['Pano vermelho marca buraco. Pule com Espaço ou passe bem devagar.', 'Pano vermelho marca buraco. Toque em PULO ou passe bem devagar.'],
  carro: ['Seta piscando: a porta vai abrir. Toque a campainha com C ou freie.', 'Seta piscando: a porta vai abrir. Toque no SINO ou freie.'],
  cachorro: ['Dispare ladeira abaixo ou pare de vez: parado, ele só quer carinho.'],
  onibus: ['Cole atrás do ônibus: no vácuo, pedalar não cansa. Mas ele para no ponto!'],
};
