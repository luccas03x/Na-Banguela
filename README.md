<h1 align="center">Na Banguela</h1>
<p align="center"><i>Um jogo de entregas de bicicleta numa cidade de ladeiras, com visual de xilogravura de cordel</i></p>

<p align="center">
  <img src="docs/img/banner.png" alt="Três telas do Na Banguela: o menu inicial em forma de folheto, a Lia fugindo de um cachorro no pôr do sol e o interfone de um prédio" width="100%">
</p>

<p align="center">
  <a href="https://luccas03x.github.io/Na-Banguela/"><b>🔗 Jogar o Na Banguela no navegador</b></a>
</p>

---

## 📌 Sobre o projeto

O **Na Banguela** é um jogo de plataforma 2D em que você faz entregas de bicicleta. É um projeto da **avaliação A3** da **Universidade São Judas Tadeu** (USJT), de **2026**.

A história se passa em **Porto Saíra**, uma cidade inventada entre a praia e o farol, onde tudo no meio é ladeira. O bondinho que levava as coisas para o alto do morro parou, e a **Lia** pega a bicicleta do avô para fazer as entregas no lugar dele. Ela conta cada dia num **cartão-postal** para o avô.

"Descer na banguela" é descer sem pedalar, e essa é a ideia central do jogo: subir cansa, descer solto devolve o fôlego. Escolher o caminho e a ordem dos pedidos importa mais do que correr.

O jogo tem:

- **Campanha de 6 dias**, de segunda a sábado, com metas maiores e perigos novos a cada dia, e um final
- **Fôlego**, que gasta na subida e volta quando a Lia para ou desce sem pedalar
- **Vários pedidos ao mesmo tempo**, cada um com seu prazo, para entregar na ordem que quiser
- **Interfone** em cada prédio: um bilhete dá a pista de quem chamar, como "Mora logo em cima de Nilo"
- **Presentes dos moradores**: no fim de cada dia, de segunda a sexta, você escolhe uma melhoria para a bicicleta
- **Rota do dia**, com uma cidade nova a cada data, igual para todo mundo
- **12 conquistas**, com aviso na hora em que são ganhas
- **Cidade gerada por código** a partir de um número, com distância mínima entre os obstáculos
- **Dia que passa de verdade**: o sol atravessa o céu e é o relógio da partida
- **Progresso salvo** no navegador e **versão para celular**, com botões na tela

| | |
|---|---|
| ![Cartão-postal da segunda-feira](docs/img/02_cartao_postal.jpg) | ![Lia pedalando com um pacote, perto de um buraco sinalizado](docs/img/03_entregas.jpg) |
| *Os cartões-postais contam a história* | *Os pedidos, os prazos e o fôlego ficam à esquerda* |
| ![Interfone com os nomes dos moradores](docs/img/04_interfone.jpg) | ![Lista de conquistas](docs/img/06_conquistas.jpg) |
| *No interfone, a pista diz quem chamar* | *Cada conquista premia uma mecânica do jogo* |

## 🕹️ Como jogar

1. Pare na porta de uma loja para pegar os pedidos.
2. Leve cada um até o **número do prédio** que aparece no cartão do pedido.
3. No interfone, leia o bilhete e chame a pessoa certa. Errar custa alguns segundos.
4. Cumpra a meta de entregas antes do **pôr do sol**.

| Ação | Teclado | Celular |
|---|---|---|
| Pedalar | `A` e `D`, ou setas | ◀ ▶ |
| Freio | `S` ou `↓` | **Freio** |
| Pulo | `Espaço`, `W` ou `↑` | **Pulo** |
| Pedalar em pé (mais força, gasta mais fôlego) | `X` ou `Shift` | **Força** |
| Campainha | `C` | **Sino** |
| Pausar | `P` ou `Esc` | Botão **II** |
| Ligar e desligar o som | `M` | No menu ou na pausa |

### O que aparece no caminho

| Obstáculo | Aparece | O que fazer |
|---|---|---|
| **Caixote** e **buraco** (com pano vermelho) | Segunda | Pular, ou passar devagar |
| **Areia** | Segunda | Não derruba, só deixa a bicicleta mais lenta |
| **Porta de carro** | Terça | Tocar a campainha quando a seta piscar, ou frear |
| **Cachorro** | Quarta | Fugir ladeira abaixo, ou parar e fazer carinho |
| **Ônibus** | Quinta | Ele fecha a frente no ponto, mas atrás dele, no vácuo, pedalar não cansa |
| **Vento** | Sexta | Esperar passar, ou aproveitar quando sopra a favor |

Entregar no prazo e sem amassar os pacotes vale **3 estrelas** e uma gorjeta maior. Cair da bicicleta amassa tudo o que está no bagageiro.

## 🛠️ Tecnologias

- JavaScript puro, sem engine e sem bibliotecas
- HTML5 Canvas para desenhar o jogo
- HTML e CSS para os menus, o interfone e o placar
- Web Audio API para a música e os efeitos sonoros
- `localStorage` para salvar o progresso
- GitHub Pages para publicar o jogo

## 🌐 Versão web

O jogo inteiro roda no navegador, no computador ou no celular: é só abrir o [link do jogo](https://luccas03x.github.io/Na-Banguela/). No celular, fica melhor com a tela deitada. O progresso fica salvo só no navegador em que você jogou.

## ▶️ Como executar

Não precisa instalar nada:

1. Baixe o repositório em **Code → Download ZIP** e extraia a pasta.
2. Abra o arquivo `index.html` no navegador.

## 📁 Organização das pastas

| Arquivo ou pasta | O que tem |
|---|---|
| `index.html` | A página do jogo e as telas |
| `css/estilo.css` | O visual dos menus e do placar |
| `js/config.js` | Os números do jogo: física, fôlego, dias, perigos e presentes |
| `js/mapa.js` | Geração da cidade: ladeiras, lojas, prédios e obstáculos |
| `js/bicicleta.js` | Física da bicicleta e fôlego |
| `js/pedidos.js` e `js/interfone.js` | Coleta, prazos, gorjetas e as pistas do interfone |
| `js/perigos.js` | Portas, buracos, caixotes, cachorros, ônibus e vento |
| `js/jogo.js` e `js/principal.js` | Um dia de trabalho, os controles e a passagem entre as telas |
| `js/desenho.js`, `js/tinta.js` e `js/cartoes.js` | O desenho da cidade, o efeito de xilogravura e os cartões-postais |
| `js/historia.js` e `js/conquistas.js` | Os textos da história, as dicas e as conquistas |
| `js/som.js` | Música e efeitos sonoros |
| `js/telas.js`, `js/salvo.js` e `js/util.js` | Menus, progresso salvo e funções de apoio |
| `fontes/` | As fontes e suas licenças |
| `docs/img/` | As imagens deste README |

## 📚 Créditos

O jogo não usa imagens nem áudios prontos. Os únicos arquivos de terceiros são as fontes.

- **Inspiração:** a ideia de um jogo de entregas em plataforma 2D veio do [Hora do Rush](https://github.com/ViniViscas/Hora-do-Rush), também um projeto de A3. O Na Banguela foi feito do zero, sem usar o código, as imagens ou a história dele.
- **Arte do jogo** (cidade, personagens, obstáculos e cartões-postais): desenhada por código no canvas, em `js/desenho.js` e `js/cartoes.js`. O efeito de xilogravura, com contorno de tinta e textura de papel, está em `js/tinta.js`.
- **Sons e música:** sintetizados por código em `js/som.js`, sem nenhuma gravação. A música é uma levada de bossa nova composta para o jogo.
- **Fonte dos títulos:** *Bahianita*, da Omnibus-Type (The Bahianita Project Authors), do [Google Fonts](https://fonts.google.com/specimen/Bahianita). Licença **SIL Open Font License 1.1**, texto completo em `fontes/OFL-Bahianita.txt`.
- **Fonte dos textos:** *Alegreya Sans*, da Huerta Tipográfica (The Alegreya Sans Project Authors), do [Google Fonts](https://fonts.google.com/specimen/Alegreya+Sans). Licença **SIL Open Font License 1.1**, texto completo em `fontes/OFL-Alegreya-Sans.txt`.

## 🤖 Uso de IA no desenvolvimento

**Foi utilizada IA neste projeto.** O código foi escrito com o **Claude** (assistente de IA da Anthropic, modelo Claude Opus), a partir das minhas escolhas, dos meus pedidos e dos meus testes.

| Para quê | Arquivos |
|---|---|
| Escrever o código do jogo (física, fôlego, pedidos, interfone, perigos, telas e controles) | `js/*.js`, `index.html`, `css/estilo.css` |
| Geração da cidade por código (ladeiras e distância entre os obstáculos) | `js/mapa.js` |
| Arte desenhada por código e efeito de xilogravura | `js/desenho.js`, `js/tinta.js`, `js/cartoes.js` |
| Música e efeitos sonoros sintetizados por código | `js/som.js` |
| Sugestões de tema, mecânicas e nome, e os textos da história | `js/historia.js`, `js/config.js` |
| Conquistas | `js/conquistas.js` |
| Robô de teste (partidas automáticas para ajustar a dificuldade) | fora do repositório |
| Redação da documentação | `README.md` |

Nenhum gerador de imagens foi usado: tudo o que aparece na tela é desenhado pelo código.

**O que veio de mim:** a vontade de fazer um jogo de entregas diferente do Hora do Rush, a escolha do tema da bicicleta e do nome entre as opções sugeridas, o pedido de mudar o primeiro visual, que tinha muita cara de IA, as ideias de ter conquistas e o "Como jogar" na pausa, e os testes jogando. Foi nesses testes que percebi que os obstáculos eram poucos, difíceis de enxergar e de pular, e que o fôlego acabava rápido demais, o que levou aos ajustes da versão final.

## 📄 Aviso

Projeto acadêmico, sem fins comerciais. Porto Saíra, os moradores e as lojas são fictícios.
