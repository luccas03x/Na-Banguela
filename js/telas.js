// Menus, cartões, interfone e placar: tudo que é texto e botão fica em HTML por cima do canvas.
const $ = (s) => document.querySelector(s);
const TOQUE = matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('toque');

const Telas = {
  atual: null,
  mostrar(id) {
    document.querySelectorAll('.tela').forEach((t) => { t.hidden = t.id !== id; });
    this.atual = id;
    if (id === 'interfone') document.activeElement.blur();   // nenhum morador começa marcado
    else if (id) { const b = $(`#${id} [data-foco]`) || $(`#${id} button:not([disabled])`); if (b) b.focus({ preventScroll: true }); }
    else if (document.activeElement) document.activeElement.blur();
  },

  inicio(s) {
    const comecou = s.liberado > 0 || s.lidos[0];
    $('#btJogar').textContent = comecou ? 'Continuar' : 'Começar a semana';
    $('#btSemana').hidden = !comecou;
    $('#recorde').textContent = s.rota.data === dataLocal() && s.rota.melhor ? `Seu melhor hoje: R$ ${s.rota.melhor}` : 'Uma cidade nova a cada dia';
    this.mostrar('inicio');
  },

  semana(s, escolher) {
    const l = $('#dias'); l.replaceChildren();
    DIAS.forEach((d, i) => {
      const b = document.createElement('button');
      b.className = 'dia'; b.disabled = i > s.liberado;
      if (i === Math.min(s.liberado, 5)) b.dataset.foco = '';
      const cv = document.createElement('canvas'); desenharCartao(cv, CARTOES[i].cena); cv.setAttribute('aria-hidden', 'true');
      const n = document.createElement('strong'); n.textContent = d.nome;
      const e = document.createElement('span'); e.className = 'estrelas';
      if (b.disabled) e.textContent = 'Fechado'; else { e.innerHTML = this.estrelas(s.estrelas[i]); e.setAttribute('aria-label', `${s.estrelas[i]} de 3 estrelas`); }
      b.append(cv, n, e); b.onclick = () => { Som.tocar('clique'); escolher(i); };
      l.append(b);
    });
    const itens = Salvo.itens();
    $('#presentesGanhos').textContent = itens.length ? 'Na bicicleta: ' + itens.map((i) => PRESENTES[i].nome).join(', ') + '.' : 'Cada dia vencido rende um presente dos moradores para a bicicleta.';
    this.mostrar('semana');
  },
  estrelas: (n) => [0, 1, 2].map((i) => `<svg viewBox="0 0 24 24" class="${i < n ? 'ganha' : ''}" aria-hidden="true"><path d="M12 2l3 6.6 7.1.8-5.3 4.8 1.5 7L12 17.6 5.7 21.200l1.500-7L1.900 9.400 9 8.600z"/></svg>`).join(''),

  cartao(cartao, dia, seguir) {
    desenharCartao($('#cartaoArte'), cartao.cena);
    $('#cartaoTexto').textContent = cartao.texto;
    $('#cartaoSelo').textContent = dia ? dia.nome : 'Domingo';
    $('#cartaoDia').textContent = dia ? `${dia.titulo}: ${dia.meta} entregas até o pôr do sol` : 'O bondinho voltou';
    $('#cartaoNovidade').textContent = dia ? dia.novidade : 'Obrigada por pedalar até aqui.';
    $('#btCartao').textContent = dia ? 'Pedalar' : 'Voltar ao início';
    $('#btCartao').onclick = seguir;
    this.mostrar('cartao');
  },

  presentes(ids, escolher) {
    const l = $('#listaPresentes'); l.replaceChildren();
    for (const id of ids) {
      const p = PRESENTES[id], b = document.createElement('button');
      b.className = 'presente';
      for (const [tag, txt] of [['strong', p.nome], ['span', p.efeito], ['small', 'Presente ' + p.de]]) { const e = document.createElement(tag); e.textContent = txt; b.append(e); }
      b.onclick = () => { Som.tocar('coleta'); escolher(id); };
      l.append(b);
    }
    this.mostrar('presentes');
  },

  fim(j, r, recorde) {
    const rota = j.dia.rota;
    $('#fimTitulo').textContent = rota ? 'Pôr do sol!' : r.venceu ? `${j.dia.nome} entregue!` : 'Escureceu';
    $('#fimEstrelas').innerHTML = rota ? '' : this.estrelas(r.estrelas);
    $('#fimFrase').textContent = rota ? (recorde ? 'Seu melhor resultado de hoje.' : 'Tente de novo: a cidade de hoje é a mesma até meia-noite.')
      : r.venceu ? 'Mais assinaturas no caderno do Alto.' : `Faltaram ${r.meta - r.entregas} entregas. Junte pedidos do mesmo lado do morro e desça na banguela para recuperar o fôlego.`;
    const linhas = [['Entregas', rota ? r.entregas : `${r.entregas} de ${r.meta}`], ['Gorjetas', `R$ ${r.gorjetas}`], ['Capricho', r.entregas ? `${r.media.toFixed(1).replace('.', ',')} de 3` : 'nenhuma entrega'], ['Tombos', r.contagem.tombos]];
    if (r.contagem.carinhos) linhas.push(['Cachorros amigos', r.contagem.carinhos]);
    if (r.contagem.portas) linhas.push(['Portas evitadas', r.contagem.portas]);
    const dl = $('#fimLinhas'); dl.replaceChildren();
    for (const [a, b] of linhas) { const d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = b; d.append(t, v); dl.append(d); }
    $('#fimConquistas').textContent = Conquistas.novas.length ? 'Conquistas novas: ' + Conquistas.novas.map((i) => CONQUISTAS[i][0]).join(', ') : '';
    $('#btSeguir').textContent = rota ? 'Jogar de novo' : r.venceu ? 'Seguir' : 'Tentar de novo';
    this.mostrar('fim');
  },

  conquistas() {
    const g = Salvo.dados.conquistas, l = $('#listaConquistas'), ids = Object.keys(CONQUISTAS); l.replaceChildren();
    $('#conquistasTotal').textContent = `${ids.filter((i) => g[i]).length} de ${ids.length}`;
    for (const id of ids) {
      const li = document.createElement('li'); if (g[id]) li.className = 'ganha';
      for (const [tag, txt] of [['strong', CONQUISTAS[id][0]], ['span', CONQUISTAS[id][1]]]) { const e = document.createElement(tag); e.textContent = txt; li.append(e); }
      const s = document.createElement('i'); s.textContent = g[id] ? 'Conquistada' : 'Falta'; li.append(s); l.append(li);
    }
    this.mostrar('conquistas');
  },
  // Aviso de conquista: entra numa fila para não atropelar outro
  fila: [],
  selo(c) {
    this.fila.push(c); if (this.fila.length > 1) return;
    const proximo = () => {
      const a = this.fila[0], e = $('#selo'); if (!a) return;
      $('#seloNome').textContent = a[0]; $('#seloTexto').textContent = a[1]; e.classList.add('ver'); Som.tocar('amigo');
      setTimeout(() => { e.classList.remove('ver'); setTimeout(() => { this.fila.shift(); proximo(); }, 350); }, 3200);
    };
    proximo();
  },

  // ---------------------------------------------------------------- durante o dia
  hud(j) {
    const minutos = Math.floor((8 + 10 * (1 - j.resta / j.duracao)) * 60);
    this.txt('#hora', `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(Math.floor((minutos % 60) / 10) * 10).padStart(2, '0')}`);
    $('#relogio').classList.toggle('acabando', j.resta < 30);
    $('#solTrilho i').style.left = `${100 * (1 - j.resta / j.duracao)}%`;
    this.txt('#entregas', j.dia.rota ? `${j.pedidos.entregas} entregas` : `${j.pedidos.entregas} de ${j.dia.meta} entregas`);
    this.txt('#gorjetas', `R$ ${j.pedidos.gorjetas}`);
    const f = $('#folego'); f.style.setProperty('--f', j.b.folego / j.b.folegoMax); f.classList.toggle('cansada', j.b.cansada);
    this.txt('#folegoTexto', j.b.cansada ? 'Sem fôlego' : j.b.solta && j.b.folego < j.b.folegoMax ? 'Na banguela' : 'Fôlego');

    // cartões dos pedidos; vazios mostram onde buscar
    const itens = j.pedidos.carga.map((p) => ({ cor: p.loja.loja.cor, titulo: `Nº ${p.destino.numero}`, sub: p.item + (p.amassado ? ' (amassado)' : ''), x: p.destino.x, prazo: p.prazo / p.prazoTotal, atrasado: p.prazo < 0 }));
    if (itens.length < j.pedidos.capacidade) {
      const loja = j.mapa.lojas.filter((l) => l.pendentes.length).sort((a, b) => Math.abs(a.x - j.b.x) - Math.abs(b.x - j.b.x))[0];
      if (loja) itens.push({ busca: true, cor: loja.loja.cor, titulo: loja.loja.nome, sub: `Buscar ${loja.pendentes.length === 1 ? '1 pedido' : loja.pendentes.length + ' pedidos'}`, x: loja.x });
    }
    const ul = $('#pedidos');
    while (ul.children.length < itens.length) { const li = document.createElement('li'); li.innerHTML = '<b class="seta"></b><div><strong></strong><span></span><i class="prazo"><i></i></i></div>'; ul.append(li); }
    while (ul.children.length > itens.length) ul.lastChild.remove();
    itens.forEach((it, k) => {
      const li = ul.children[k], d = it.x - j.b.x, [seta, corpo] = li.children, perto = Math.abs(d) < 78;
      li.className = it.busca ? 'busca' : it.atrasado ? 'atrasado' : ''; li.style.setProperty('--c', it.cor);
      const st = perto ? 'aqui' : `${d < 0 ? '◀' : ''} ${metros(d)} m ${d > 0 ? '▶' : ''}`;
      if (seta.textContent !== st) seta.textContent = st;
      if (corpo.children[0].textContent !== it.titulo) corpo.children[0].textContent = it.titulo;
      const sub = it.atrasado ? it.sub + ', atrasado' : it.sub;
      if (corpo.children[1].textContent !== sub) corpo.children[1].textContent = sub;
      corpo.children[2].hidden = !!it.busca;
      corpo.children[2].firstChild.style.width = `${limitar(it.prazo || 0, 0, 1) * 100}%`;
    });
    const v = Math.round(j.perigos.sino > 0 ? 1 : 0); $('#tSino').classList.toggle('recarga', !!v);
  },
  txt(s, t) { const e = $(s); if (e.textContent !== t) e.textContent = t; },

  aviso(texto, tom) {
    const a = $('#aviso'); a.textContent = texto; a.className = tom || ''; void a.offsetWidth; a.classList.add('ver');
    clearTimeout(this.tAviso); this.tAviso = setTimeout(() => a.classList.remove('ver'), 2600);
  },
  dica(id) {
    const d = DICAS[id]; if (!d) return;
    const e = $('#dica'); e.textContent = TOQUE && d[1] ? d[1] : d[0]; e.classList.add('ver');
    clearTimeout(this.tDica); this.tDica = setTimeout(() => e.classList.remove('ver'), 6500);
  },

  interfone(i, responder, sair) {
    $('#intPredio').textContent = `${i.pedido.destino.nome}, nº ${i.pedido.destino.numero}`;
    $('#intPista').textContent = i.pista;
    $('#intItem').textContent = i.pedido.item;
    $('#intResposta').textContent = this.jaTocou ? '' : 'Leia o bilhete e chame quem pediu.'; this.jaTocou = true;
    const g = $('#grade'); g.replaceChildren();
    for (let a = i.grade.length - 1; a >= 0; a--) {
      const rot = document.createElement('span'); rot.className = 'andar'; rot.textContent = `${a + 1}º`; g.append(rot);
      i.grade[a].forEach((m, c) => {
        const b = document.createElement('button'); b.className = 'campainha'; b.dataset.a = a; b.dataset.c = c;
        const p = document.createElement('span'); p.textContent = m.apagado ? '' : m.nome; if (m.apagado) { p.className = 'gasta'; b.setAttribute('aria-label', `${a + 1}º andar, porta ${c + 1}, plaquinha apagada`); }
        b.append(p);
        b.onclick = () => {
          const r = responder(a, c);
          if (r === false) {
            $('#intResposta').textContent = RESPOSTAS_ERRADAS[Math.floor(Math.random() * RESPOSTAS_ERRADAS.length)];
            g.classList.remove('nao'); void g.offsetWidth; g.classList.add('nao'); b.classList.add('errou');
            clearTimeout(this.tInt); this.tInt = setTimeout(() => { $('#intResposta').textContent = ''; g.classList.remove('nao'); }, 2200);
          }
        };
        g.append(b);
      });
    }
    $('#btSairInt').onclick = sair;
    this.mostrar('interfone');
  },
  // Setas andam pela grade do interfone
  moverGrade(da, dc) {
    const f = document.activeElement; if (!f || !f.dataset.a) { $('#grade button').focus(); return; }
    const alvo = $(`#grade [data-a="${+f.dataset.a + da}"][data-c="${+f.dataset.c + dc}"]`); if (alvo) alvo.focus();
  },
};
