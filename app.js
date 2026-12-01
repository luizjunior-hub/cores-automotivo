(function () {
  'use strict';
  var WHATS = '5516996672372'; // WhatsApp da Chiquinho Auto Peças
  var $ = function (id) { return document.getElementById(id); };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function compacto(s) { return norm(s).replace(/[^a-z0-9]/g, ''); }
  function wa(t) { return 'https://wa.me/' + WHATS + '?text=' + encodeURIComponent(t); }
  var tt;
  function toast(t) { var el = $('toast'); el.textContent = t; el.style.opacity = 1; clearTimeout(tt); tt = setTimeout(function () { el.style.opacity = 0; }, 1800); }

  // Família da cor só pelo nome: é um indicativo, não o tom real.
  var FAMILIAS = [
    [/preto|grafite|ebony|onix|onyx|nanquim|carbon|black|noir/, '#202326'],
    [/branco|neve|polar|marfim|gelo|white/, '#f5f5f2'],
    [/prata|alumini|cinza|chumbo|platin|titanio|steel|aco|silver|cromo|gris|gray|grey|magnesium|antracite/, '#a9afb5'],
    [/vermelho|vinho|bordo|rubi|cereja|grena/, '#b3262a'],
    [/azul|marinho|celeste|turquesa/, '#2c5b94'],
    [/verde/, '#2e6b45'],
    [/amarelo|ouro|dourado/, '#e2b21c'],
    [/laranja|cobre/, '#d76a22'],
    [/bege|beige|areia|champagne|champanhe|creme|palha/, '#d8c6a3'],
    [/marrom|bronze|cafe|caramelo|chocolate|tabaco|castanho/, '#6b4a33'],
    [/roxo|violeta|lilas/, '#5e3b7a']
  ];
  function familia(n) { var x = norm(n); for (var i = 0; i < FAMILIAS.length; i++) if (FAMILIAS[i][0].test(x)) return FAMILIAS[i][1]; return ''; }
  function tipoLinha(l) { return /^Poli/.test(l) ? 'Poliéster' : /^PU/.test(l) ? 'PU' : /^Laca/.test(l) ? 'Laca' : 'Esmalte'; }

  var CORES = window.CORES;
  var POR_ID = {};
  CORES.forEach(function (c) {
    c.id = c.n + '|' + (c.m || '') + '|' + (c.k || '');
    c.f = familia(c.n);
    c.met = /metal|perol/.test(norm(c.a));
    c.busca = norm([c.n, c.m, c.k, c.a].concat(c.o.map(function (o) { return o.l; })).join(' '));
    c.codc = compacto(c.k);
    c.tipos = c.o.map(function (o) { return tipoLinha(o.l); });
    POR_ID[c.id] = c;
  });
  var MONTADORAS = Object.keys(CORES.reduce(function (a, c) { if (c.m) a[c.m] = 1; return a; }, {})).sort();

  function ler(n, p) { try { return JSON.parse(localStorage.getItem(n)) || p; } catch (e) { return p; } }
  var pedido = ler('pedido', []).filter(function (i) { return POR_ID[i.id] && POR_ID[i.id].o[i.op]; }); // [{id, op, qtd}]
  $('obra').value = localStorage.getItem('veiculo') || '';
  function gravar() { localStorage.setItem('pedido', JSON.stringify(pedido)); localStorage.setItem('veiculo', $('obra').value); }

  var filtro = { tipo: '', mont: '', online: false };

  // ---------- filtros ----------
  function filtros() {
    var h = '';
    ['', 'Poliéster', 'PU', 'Esmalte', 'Laca'].forEach(function (t) {
      h += '<button class="chip" data-tipo="' + t + '" aria-pressed="' + (filtro.tipo === t) + '">' + (t || 'Todas') + '</button>';
    });
    h += '<select class="chip' + (filtro.mont ? ' on' : '') + '" id="mont" aria-label="Montadora"><option value="">Montadora</option>' +
      MONTADORAS.map(function (m) { return '<option' + (m === filtro.mont ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join('') + '</select>';
    h += '<button class="chip" id="online" aria-pressed="' + filtro.online + '">Compra online</button>';
    $('filtros').innerHTML = h;
  }
  $('filtros').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tipo]');
    if (b) { filtro.tipo = b.dataset.tipo; }
    else if (e.target.id === 'online') { filtro.online = !filtro.online; }
    else return;
    filtros(); desenhar();
  });
  $('filtros').addEventListener('change', function (e) {
    if (e.target.id === 'mont') { filtro.mont = e.target.value; filtros(); desenhar(); }
  });

  // ---------- lista de cores ----------
  function dot(c, extra) {
    return '<span class="dot' + (c.met ? ' met' : '') + (extra || '') + '" style="' + (c.f ? 'background-color:' + c.f : '') + '"></span>';
  }
  function noPedido(id) { return pedido.some(function (i) { return i.id === id; }); }
  function desenhar() {
    var q = norm($('q').value).trim(), qc = compacto(q), h = '', n = 0, letra = '';
    CORES.forEach(function (c) {
      if (filtro.mont && c.m !== filtro.mont) return;
      if (filtro.tipo && c.tipos.indexOf(filtro.tipo) < 0) return;
      if (filtro.online && !c.o.some(function (o) { return o.u; })) return;
      if (q && c.busca.indexOf(q) < 0 && !(qc.length >= 2 && c.codc.indexOf(qc) > -1)) return;
      n++;
      var L = norm(c.n).charAt(0).toUpperCase();
      if (!q && L !== letra) { letra = L; h += '<div class="letra">' + L + '</div>'; }
      h += '<button class="cor" data-id="' + esc(c.id) + '">' + dot(c) +
        '<span><b>' + esc(c.n) + (noPedido(c.id) ? '<span class="ok">✓</span>' : '') + '</b><small>' +
        esc([c.m || 'Várias montadoras', c.a].filter(Boolean).join(' · ')) + ' · ' + c.o.length + (c.o.length > 1 ? ' opções' : ' opção') + '</small></span>' +
        (c.k ? '<span class="cod">' + esc(c.k) + '</span>' : '<span></span>') + '</button>';
    });
    $('lista-cores').innerHTML = h || '<div class="vazio"><b>Nenhuma cor pronta encontrada</b>A loja prepara a cor na máquina pelo código da montadora. Use o botão abaixo.</div>';
    $('cont').textContent = n + (n === 1 ? ' cor pronta' : ' cores prontas');
    var termo = $('q').value.trim();
    $('preparar').href = wa('Olá! Preciso de tinta automotiva preparada na cor do meu veículo.' + (termo ? '\nProcurei por: ' + termo : '') + '\nMontadora/modelo: \nAno: \nCódigo da plaqueta: ');
  }
  $('q').addEventListener('input', function () { desenhar(); irPara('cores'); });
  $('lista-cores').addEventListener('click', function (e) { var b = e.target.closest('.cor'); if (b) abrir(b.dataset.id); });

  // ---------- detalhe ----------
  var atual = null;
  function resumo(c, o) {
    return c.n + (c.a ? ' ' + c.a : '') + (c.m ? ', ' + c.m : '') + (c.k ? ', código ' + c.k : '') + ', ' + o.l + (o.c ? ', cód. loja ' + o.c : '');
  }
  function abrir(id) {
    var c = POR_ID[id]; atual = id;
    var h = '<div class="cab">' + dot(c) + '<h3 id="s-nome">' + esc(c.n) + '</h3><button class="x" type="button" data-a="fechar" aria-label="Fechar">×</button></div>' +
      '<div class="meta"><span>Montadora</span><b>' + esc(c.m || 'Não informada / várias') + '</b>' +
      '<span>Código</span><b>' + (c.k ? '<span class="cod">' + esc(c.k) + '</span>' : 'Não informado') + '</b>' +
      (c.a ? '<span>Acabamento</span><b>' + esc(c.a) + '</b>' : '') + '</div><h4>Opções disponíveis</h4>';
    c.o.forEach(function (o, i) {
      var na = pedido.some(function (p) { return p.id === id && p.op === i; });
      h += '<div class="op"><b>' + esc(o.l) + (o.u ? '<span class="st on">Compra online</span>' : '<span class="st enc">Sob encomenda</span>') + '</b>' +
        '<small>' + (o.c ? 'Cód. loja ' + esc(o.c) : 'Código da loja: consultar') + (o.u ? '' : ' · o vendedor confirma preço e prazo') + '</small><div class="acoes">' +
        '<button type="button" class="add' + (na ? ' na' : '') + '" data-op="' + i + '">' + (na ? '✓ No pedido' : '+ Pedido') + '</button>' +
        (o.u ? '<a href="' + esc(o.u) + '" target="_blank" rel="noopener">Comprar no site</a>' : '') + '</div></div>';
    });
    h += '<div class="btns"><a class="btn wa" target="_blank" rel="noopener" href="' + wa('Olá! Quero a tinta automotiva: ' + resumo(c, c.o[0]) + '.' + (c.o.length > 1 ? ' (Há outras opções de linha/embalagem.)' : '')) + '">Perguntar desta cor no WhatsApp</a></div>';
    $('sheet').innerHTML = h;
    $('fundo').style.display = 'block';
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function () { $('sheet').classList.add('aberta'); });
  }
  var raf = 0;
  function fechar() { cancelAnimationFrame(raf); $('sheet').classList.remove('aberta'); $('fundo').style.display = 'none'; atual = null; }
  $('fundo').addEventListener('click', fechar);
  $('sheet').addEventListener('click', function (e) {
    if (e.target.closest('[data-a=fechar]')) return fechar();
    var b = e.target.closest('[data-op]'); if (!b) return;
    var op = +b.dataset.op, id = atual;
    var i = pedido.findIndex(function (p) { return p.id === id && p.op === op; });
    if (i > -1) { pedido.splice(i, 1); toast('Removido do pedido'); } else { pedido.push({ id: id, op: op, qtd: '' }); toast('Adicionado ao pedido'); }
    gravar(); atualizar(); abrir(id);
  });

  // ---------- pedido ----------
  function desenharPedido() {
    if (!pedido.length) {
      $('itens').innerHTML = '<div class="vazio"><b>Seu pedido está vazio</b>Toque numa cor, escolha a linha e a embalagem em “+ Pedido” e depois mande tudo de uma vez pelo WhatsApp.</div>';
      $('lista-acoes').innerHTML = ''; return;
    }
    $('itens').innerHTML = pedido.map(function (p, n) {
      var c = POR_ID[p.id], o = c.o[p.op];
      return '<div class="it"><div><b>' + esc(c.n) + (c.k ? ' <span class="cod">' + esc(c.k) + '</span>' : '') + '</b><small>' + esc([c.m, c.a, o.l, o.c ? 'cód. loja ' + o.c : ''].filter(Boolean).join(' · ')) + '</small>' +
        '<input data-n="' + n + '" value="' + esc(p.qtd) + '" placeholder="Quantidade (ex.: 2)" inputmode="text" aria-label="Quantidade de ' + esc(c.n) + '"></div>' +
        '<button class="x" type="button" data-rm="' + n + '" aria-label="Remover ' + esc(c.n) + '">×</button></div>';
    }).join('');
    $('lista-acoes').innerHTML = '<div class="btns"><button class="btn wa" type="button" id="enviar">Enviar pedido no WhatsApp</button><button class="btn sec" type="button" id="limpar">Limpar pedido</button></div>';
  }
  $('itens').addEventListener('input', function (e) { if (e.target.dataset.n != null) { pedido[+e.target.dataset.n].qtd = e.target.value; gravar(); } });
  $('itens').addEventListener('click', function (e) { var b = e.target.closest('[data-rm]'); if (b) { pedido.splice(+b.dataset.rm, 1); gravar(); atualizar(); } });
  $('obra').addEventListener('input', gravar);
  $('lista-acoes').addEventListener('click', function (e) {
    if (e.target.id === 'enviar') {
      var v = $('obra').value.trim();
      var msg = 'Olá! Sou pintor automotivo e quero fazer um pedido/orçamento' + (v ? '\nVeículo/serviço: ' + v : '') + '\n\n' +
        pedido.map(function (p, n) { var c = POR_ID[p.id]; return (n + 1) + '. ' + resumo(c, c.o[p.op]) + (p.qtd.trim() ? ' – qtd: ' + p.qtd.trim() : ''); }).join('\n') +
        '\n\n(enviado pelo app Cores Automotivas)';
      window.open(wa(msg), '_blank', 'noopener');
    }
    if (e.target.id === 'limpar' && confirm('Limpar todo o pedido?')) { pedido = []; gravar(); atualizar(); }
  });

  // ---------- navegação ----------
  function irPara(v) {
    ['cores', 'lista'].forEach(function (x) { $('v-' + x).hidden = x !== v; });
    $('filtros').style.display = v === 'cores' ? '' : 'none';
    document.querySelectorAll('nav button').forEach(function (b) { if (b.dataset.v === v) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  }
  document.querySelector('nav').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { irPara(b.dataset.v); window.scrollTo(0, 0); } });
  function atualizar() {
    var el = $('b-lista'); el.textContent = pedido.length; el.style.display = pedido.length ? 'block' : 'none';
    desenhar(); desenharPedido();
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fechar(); });

  // ---------- instalação ----------
  var pedidoInstalar = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); pedidoInstalar = e; $('instalar').style.display = 'block'; });
  $('instalar').addEventListener('click', function () { if (pedidoInstalar) { pedidoInstalar.prompt(); pedidoInstalar = null; $('instalar').style.display = 'none'; } });
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone && !localStorage.getItem('ios-ok')) $('ios').style.display = 'block';
  $('ios-x').addEventListener('click', function () { $('ios').style.display = 'none'; localStorage.setItem('ios-ok', '1'); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');

  filtros(); atualizar();
})();
