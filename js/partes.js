/* ==========================================================================
   PARTES COMUNS DO SITE (cabeçalho e rodapé)
   ==========================================================================
   Cada aba do site é uma página própria (wifi/index.html, ti/racks/index.html...).
   O cabeçalho e o rodapé são os mesmos em todas, então ficam só aqui:
   mudou o menu, o telefone ou o rodapé? Mude neste arquivo.

   Como cada página usa:
     <body data-area="automacao" data-pagina="wifi">
       <script src="../js/partes.js"></script>   ← escreve o cabeçalho aqui
       <main> ... </main>
       <script>HSS.rodape();</script>             ← escreve "Continue explorando" + rodapé

   data-area:   "automacao" (menu da automação), "ti" (menu de TI corporativo)
                ou "ambas" (ex.: Quem Somos: usa o menu da última área visitada)
   data-pagina: id da página (lista PAGINAS abaixo); marca o item ativo do menu
   ========================================================================== */
(function () {
  'use strict';

  var script = document.currentScript;
  // Pasta raiz do site, tirada do endereço deste arquivo (funciona em qualquer subpasta)
  var raiz = script.src.replace(/js\/partes\.js(\?.*)?$/, '');
  // Aberto direto do computador (file://) não tem "URL limpa": precisa do index.html
  var local = location.protocol === 'file:';

  function url(pasta) { return raiz + pasta + (local ? 'index.html' : ''); }

  var GLPI = 'http://suporte.hardsystemsantos.com.br/glpi/';
  var WHATSAPP = 'https://wa.me/551333947707';

  /* ---------- Páginas de cada área (na ordem do menu) ---------- */
  var INICIO = {
    automacao: { id: 'inicio', nome: 'Início', pasta: '' },
    ti: { id: 'ti', nome: 'TI Corporativo', pasta: 'ti/' }
  };
  var PAGINAS = {
    automacao: [
      { id: 'automacao', nome: 'Automação', pasta: 'automacao/' },
      { id: 'wifi', nome: 'Wi-Fi', pasta: 'wifi/' },
      { id: 'cabeamento', nome: 'Cabeamento', pasta: 'cabeamento/' },
      { id: 'projetos', nome: 'Projetos', pasta: 'projetos/' },
      { id: 'paineis-de-led', nome: 'Painéis de LED', pasta: 'paineis-de-led/' },
      { id: 'arquitetos', nome: 'Arquitetos', pasta: 'arquitetos/' },
      { id: 'duvidas', nome: 'Dúvidas', pasta: 'duvidas/' },
      { id: 'quem-somos', nome: 'Quem Somos', pasta: 'quem-somos/' },
      { id: 'contato', nome: 'Contato', pasta: 'contato/' }
    ],
    ti: [
      { id: 'ti-solucoes', nome: 'Soluções', pasta: 'ti/solucoes/' },
      { id: 'ti-racks', nome: 'Nossos racks', pasta: 'ti/racks/' },
      { id: 'ti-contrato', nome: 'Contrato de TI', pasta: 'ti/contrato/' },
      { id: 'ti-como-trabalhamos', nome: 'Como trabalhamos', pasta: 'ti/como-trabalhamos/' },
      { id: 'quem-somos', nome: 'Quem Somos', pasta: 'quem-somos/' },
      { id: 'ti-contato', nome: 'Contato', pasta: 'ti/contato/' }
    ]
  };

  /* ---------- Área e página atuais ---------- */
  var corpo = document.body;
  var paginaAtual = corpo.getAttribute('data-pagina') || '';
  var area = corpo.getAttribute('data-area') || 'automacao';
  try {
    if (area === 'ambas') area = sessionStorage.getItem('hss-area') || 'automacao';
    else sessionStorage.setItem('hss-area', area);
  } catch (erro) { if (area === 'ambas') area = 'automacao'; }
  var ehTI = area === 'ti';

  /* ---------- Ícones ---------- */
  var svg = function (tam, miolo, extra) {
    return '<svg width="' + tam + '" height="' + tam + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + miolo + '</svg>';
  };
  var ICONE = {
    whatsappLinha: '<path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3z"></path><path d="M9.2 9.3c.3 2.3 2.2 4.3 4.6 4.8l1.1-1.1 1.8.8-.4 1.6c-3.6.4-7.6-3.4-7.3-7.2l1.6-.4.8 1.8z"></path>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none"></circle>',
    fone: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"></path><rect x="3" y="14" width="4" height="6" rx="1.5"></rect><rect x="17" y="14" width="4" height="6" rx="1.5"></rect>',
    documento: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path><path d="M14 3v6h6"></path><path d="M8 13h8M8 17h5"></path>',
    cadeado: '<rect x="4" y="11" width="16" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path>',
    pessoa: '<circle cx="12" cy="8" r="4"></circle><path d="M4 21a8 8 0 0 1 16 0"></path>'
  };
  // Logo oficial do WhatsApp (preenchida), usada no botão verde
  var WHATSAPP_LOGO = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"></path></svg>';

  /* ---------- Menu ---------- */
  function itemMenu(p) {
    var ativo = p.id === paginaAtual;
    return '<a class="menu__link' + (ativo ? ' menu__link--ativo' : '') + '" href="' + url(p.pasta) + '"' +
      (ativo ? ' aria-current="page"' : '') + '><span class="menu__nome">' + p.nome + '</span></a>';
  }
  var itens = PAGINAS[area].map(itemMenu).join('');
  // Botão que troca de área: TI fica à direita (→), Automação à esquerda (←)
  var trocar = ehTI
    ? '<a class="menu__link menu__link--trocar menu__link--trocar-esq" href="' + url('') + '"><span class="menu__num" aria-hidden="true">←</span><span class="menu__nome">Automação</span></a>'
    : '<a class="menu__link menu__link--trocar menu__link--trocar-dir" href="' + url('ti/') + '"><span class="menu__nome">TI Corporativo</span><span class="menu__num" aria-hidden="true">→</span></a>';
  // Último item do painel do celular
  var extraCelular = ehTI
    ? '<a class="menu__whatsapp" href="' + GLPI + '" target="_blank" rel="noopener">' + svg(18, ICONE.fone) + ' Já sou cliente: abrir chamado <span class="seta" aria-hidden="true">↗</span></a>'
    : '<a class="menu__whatsapp" href="' + WHATSAPP + '">' + svg(18, ICONE.whatsappLinha) + ' WhatsApp (13) 3394-7707 <span class="seta" aria-hidden="true">↗</span></a>';

  /* ---------- Perfil (Abrir chamado só na área de TI) ---------- */
  var contato = url(ehTI ? 'ti/contato/' : 'contato/');
  var opcoesPerfil =
    '<a class="perfil__opcao" href="' + contato + '">' + svg(18, ICONE.documento) + ' Solicitar orçamento</a>' +
    (ehTI ? '<a class="perfil__opcao" href="' + GLPI + '" target="_blank" rel="noopener">' + svg(18, ICONE.fone) + ' Abrir chamado</a>' : '') +
    '<a class="perfil__opcao" href="' + GLPI + '" target="_blank" rel="noopener">' + svg(18, ICONE.cadeado) + ' Área restrita</a>';

  var cabecalho =
    '<header class="cabecalho">' +
      '<div class="container cabecalho__conteudo">' +
        '<a class="cabecalho__logo" href="' + url(INICIO[area].pasta) + '">' +
          '<img class="cabecalho__logo-img" src="' + raiz + 'img/logo-hss.png" alt="HSS Tecnologia Integrada" width="240" height="249">' +
        '</a>' +
        '<nav class="menu menu--vidro" id="menu-principal" aria-label="Principal">' +
          (ehTI ? trocar + itens : itens + trocar) + extraCelular +
          '<span class="menu__indicador" aria-hidden="true"></span>' +
        '</nav>' +
        '<div class="cabecalho__acoes">' +
          // Redes: no topo ficam no cabeçalho; ao rolar viram botões flutuantes (seção 20 do styles.css)
          '<div class="cabecalho__redes">' +
            '<a class="rede-botao rede-botao--instagram" href="https://www.instagram.com/hssoficial" target="_blank" rel="noopener" aria-label="Instagram da HSS (@hssoficial)" title="Instagram @hssoficial">' + svg(22, ICONE.instagram) + '</a>' +
            '<a class="rede-botao rede-botao--whatsapp" href="' + WHATSAPP + '" target="_blank" rel="noopener" aria-label="Falar com a HSS pelo WhatsApp (13) 3394-7707" title="WhatsApp (13) 3394-7707">' + WHATSAPP_LOGO + '</a>' +
          '</div>' +
          '<div class="perfil">' +
            '<button class="perfil__botao" type="button" aria-label="Opções do cliente" aria-haspopup="true" aria-expanded="false" aria-controls="perfil-opcoes">' + svg(20, ICONE.pessoa) + '</button>' +
            '<div class="perfil__opcoes" id="perfil-opcoes" hidden>' + opcoesPerfil + '</div>' +
          '</div>' +
          '<button class="cabecalho__hamburguer" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="menu-principal"><span></span><span></span><span></span></button>' +
        '</div>' +
      '</div>' +
      '<div class="cabecalho__scan" aria-hidden="true"></div>' +
    '</header>';

  script.insertAdjacentHTML('beforebegin', cabecalho);

  /* ---------- Chegada depois da troca Automação ↔ TI ----------
     A página anterior cobriu a tela com o painel da transição (js/site.js).
     Aqui o painel já aparece cobrindo e termina a varredura, revelando esta página. */
  try {
    var troca = JSON.parse(sessionStorage.getItem('hss-troca') || 'null');
    sessionStorage.removeItem('hss-troca');
    if (troca && Date.now() - troca.hora < 6000) {
      var painel = document.createElement('div');
      painel.className = 'troca troca--ativa troca--chegada' + (troca.esquerda ? ' troca--esquerda' : '');
      painel.setAttribute('aria-hidden', 'true');
      painel.innerHTML = '<div class="troca__camada"><div class="troca__painel"></div><div class="troca__feixe"></div></div>' +
        '<div class="troca__rotulo"><span class="troca__prompt">&gt;_</span> <span class="troca__texto"></span><span class="troca__barra"></span></div>';
      painel.querySelector('.troca__texto').textContent = troca.texto;
      corpo.appendChild(painel);
      corpo.classList.add('pagina-entrando');
      setTimeout(function () { painel.parentNode.removeChild(painel); }, 600);
      setTimeout(function () { corpo.classList.remove('pagina-entrando'); }, 1300);
    }
  } catch (erro) {}

  /* ---------- Rodapé + "Continue explorando" ---------- */
  function rodape() {
    var aqui = document.currentScript;
    var html = '';

    // Páginas internas: atalhos para a aba anterior e a próxima
    var lista = [INICIO[area]].concat(PAGINAS[area]);
    var pos = -1;
    lista.forEach(function (p, i) { if (p.id === paginaAtual) pos = i; });
    if (pos > 0) {
      var ant = lista[pos - 1];
      var prox = lista[pos + 1];
      html +=
        '<nav class="continuar" aria-label="Continue explorando">' +
          '<div class="container continuar__conteudo">' +
            '<a class="continuar__link continuar__link--anterior" href="' + url(ant.pasta) + '"><span class="continuar__rotulo"><span aria-hidden="true">←</span> Anterior</span><span class="continuar__nome">' + ant.nome + '</span></a>' +
            (prox ? '<a class="continuar__link continuar__link--proximo" href="' + url(prox.pasta) + '"><span class="continuar__rotulo">Próximo <span aria-hidden="true">→</span></span><span class="continuar__nome">' + prox.nome + '</span></a>' : '') +
          '</div>' +
        '</nav>';
    }

    var linhaIcone = function (miolo) {
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + miolo + '</svg>';
    };
    var servico = function (pasta, nome) { return '<li><a class="rodape__link" href="' + url(pasta) + '">' + nome + '</a></li>'; };

    html +=
      '<footer class="rodape">' +
        '<div class="rodape__chamada"><div class="container rodape__chamada-conteudo">' +
          '<div class="rodape__chamada-texto">' +
            '<h2 class="rodape__chamada-titulo">Pronto para automatizar sua casa ou empresa?</h2>' +
            '<p class="rodape__chamada-subtitulo">Orçamento sem compromisso com nossa equipe.</p>' +
          '</div>' +
          // Texto depois de "?text=": encodeURIComponent("Olá! Vim pelo site e gostaria de um orçamento.")
          '<a class="btn btn-pri rodape__chamada-botao" href="' + WHATSAPP + '?text=Ol%C3%A1!%20Vim%20pelo%20site%20e%20gostaria%20de%20um%20or%C3%A7amento." target="_blank" rel="noopener">' +
            svg(20, ICONE.whatsappLinha) + ' Solicitar orçamento</a>' +
        '</div></div>' +

        '<div class="rodape__principal"><div class="container rodape__colunas">' +
          '<div class="rodape__coluna rodape__marca">' +
            '<img loading="lazy" decoding="async" class="rodape__logo" src="' + raiz + 'img/logo-hss.png" alt="HSS Tecnologia Integrada" width="240" height="249">' +
            '<p class="rodape__descricao">Automação residencial, painéis de LED, Wi-Fi de alta performance e cabeamento estruturado.</p>' +
            '<div class="rodape__redes">' +
              '<a class="rodape__rede" href="https://www.instagram.com/hssoficial" target="_blank" rel="noopener" aria-label="Instagram da HSS (@hssoficial)">' + linhaIcone(ICONE.instagram) + '</a>' +
              '<a class="rodape__rede" href="' + WHATSAPP + '" target="_blank" rel="noopener" aria-label="WhatsApp da HSS">' + linhaIcone(ICONE.whatsappLinha) + '</a>' +
            '</div>' +
          '</div>' +

          '<nav class="rodape__coluna" aria-label="Serviços">' +
            '<h2 class="rodape__titulo">Serviços</h2>' +
            '<ul class="rodape__lista">' +
              servico('automacao/', 'Automação residencial') +
              servico('ti/solucoes/', 'Automação empresarial') +
              servico('paineis-de-led/', 'Painéis de LED') +
              servico('wifi/', 'Wi-Fi e redes') +
              servico('cabeamento/', 'Cabeamento estruturado') +
              servico('ti/contrato/', 'Suporte em TI') +
            '</ul>' +
          '</nav>' +

          '<div class="rodape__coluna">' +
            '<h2 class="rodape__titulo">Contato</h2>' +
            '<address class="rodape__contato">' +
              '<a class="rodape__link" href="tel:+551333947707">' + linhaIcone('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"></path>') + '<span class="rodape__link-texto">(13) 3394-7707</span></a>' +
              '<a class="rodape__link" href="mailto:contato@hsstecnologia.com.br">' + linhaIcone('<rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M3 7l9 6 9-6"></path>') + '<span class="rodape__link-texto">contato@hsstecnologia.com.br</span></a>' +
              '<a class="rodape__link" href="https://www.instagram.com/hssoficial" target="_blank" rel="noopener">' + linhaIcone(ICONE.instagram) + '<span class="rodape__link-texto">@hssoficial</span></a>' +
            '</address>' +
          '</div>' +

          '<div class="rodape__coluna">' +
            '<h2 class="rodape__titulo">Atendimento</h2>' +
            '<p class="rodape__horario">' + linhaIcone('<circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path>') + ' Seg. a sex., das 8h às 18h</p>' +
          '</div>' +
        '</div></div>' +

        '<div class="rodape__inferior"><div class="container rodape__inferior-conteudo">' +
          '<p class="rodape__copyright">HSS Tecnologia Integrada © <span class="rodape__ano">' + new Date().getFullYear() + '</span>. Todos os direitos reservados.</p>' +
          '<a class="rodape__topo" href="#">Voltar ao topo <span class="rodape__topo-seta" aria-hidden="true">↑</span></a>' +
        '</div></div>' +
      '</footer>';

    aqui.insertAdjacentHTML('beforebegin', html);
  }

  window.HSS = { raiz: raiz, area: area, url: url, rodape: rodape };
})();
