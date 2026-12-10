/* ==========================================================================
   COMPORTAMENTO COMUM DO SITE (todas as páginas)
   ==========================================================================
   1. Cabeçalho "rolado" depois de 50px (vidro fosco; Instagram e WhatsApp
      viram botões flutuantes — seção 20 do styles.css)
   2. Menu: o chip .menu__indicador fica atrás do item da página atual e
      segue o mouse / foco do teclado
   3. Menu do celular (hambúrguer): abre/fecha, ESC, clique num link
   4. Botão de perfil (Solicitar orçamento / Abrir chamado / Área restrita)
   5. Troca Automação ↔ TI Corporativo com a transição "tecnológica"
   6. Título da página "acende" ao chegar (páginas internas)
   7. Endereços limpos no site publicado (/wifi/ em vez de /wifi/index.html)
   ========================================================================== */
(function () {
  'use strict';

  var cabecalho = document.querySelector('.cabecalho');
  if (!cabecalho) return;
  var menu = cabecalho.querySelector('.menu');
  var indicador = menu.querySelector('.menu__indicador');
  var botaoMenu = cabecalho.querySelector('.cabecalho__hamburguer');
  var links = Array.prototype.slice.call(menu.querySelectorAll('.menu__link'));
  var ativo = menu.querySelector('.menu__link--ativo');
  var telaPainel = window.matchMedia('(max-width: 1080px)');   // mesmo valor do styles.css
  var semAnimacao = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 1. Cabeçalho "rolado" ---------- */
  var agendado = false;
  function atualizarRolagem() {
    cabecalho.classList.toggle('cabecalho--rolado', window.scrollY > 50);
  }
  window.addEventListener('scroll', function () {
    if (agendado) return;
    agendado = true;
    requestAnimationFrame(function () { agendado = false; atualizarRolagem(); });
  }, { passive: true });
  atualizarRolagem();

  /* ---------- 2. Indicador do menu ---------- */
  function moverIndicador(link) {
    if (!link || telaPainel.matches || !link.offsetWidth) {
      indicador.classList.remove('menu__indicador--visivel');
      return;
    }
    // Se o chip estava escondido, aparece já no lugar, sem deslizar do canto
    var surgindo = !indicador.classList.contains('menu__indicador--visivel');
    indicador.classList.toggle('menu__indicador--sem-deslize', surgindo);
    indicador.style.setProperty('--ind-x', link.offsetLeft + 'px');
    indicador.style.setProperty('--ind-largura', link.offsetWidth + 'px');
    void indicador.offsetWidth;   // aplica a posição antes de religar a transição
    indicador.classList.remove('menu__indicador--sem-deslize');
    indicador.classList.add('menu__indicador--visivel');
  }
  function focoDeTeclado() {
    try { return !!menu.querySelector(':focus-visible'); } catch (erro) { return false; }
  }
  links.forEach(function (link) {
    link.addEventListener('mouseenter', function () { moverIndicador(link); });
    link.addEventListener('focus', function () { if (focoDeTeclado()) moverIndicador(link); });
  });
  menu.addEventListener('mouseleave', function () { if (!focoDeTeclado()) moverIndicador(ativo); });
  menu.addEventListener('focusout', function (e) { if (!menu.contains(e.relatedTarget)) moverIndicador(ativo); });

  function reposicionar() { moverIndicador(ativo); }
  window.addEventListener('resize', reposicionar);
  // A fonte muda a largura dos itens quando termina de carregar
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(reposicionar);
  reposicionar();

  /* ---------- 3. Menu do celular ---------- */
  function painelAberto() { return cabecalho.classList.contains('cabecalho--menu-aberto'); }
  function abrirPainel(abrir) {
    cabecalho.classList.toggle('cabecalho--menu-aberto', abrir);
    document.body.classList.toggle('menu-aberto', abrir);
    botaoMenu.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    botaoMenu.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
    if (abrir && links[0]) links[0].focus({ preventScroll: true });
  }
  botaoMenu.addEventListener('click', function () { abrirPainel(!painelAberto()); });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a') && painelAberto()) abrirPainel(false);
  });
  function aoMudarTela() {
    if (!telaPainel.matches && painelAberto()) abrirPainel(false);
    reposicionar();
  }
  // iPhones/iPads antigos (iOS 13 ou anterior) só conhecem addListener
  if (telaPainel.addEventListener) telaPainel.addEventListener('change', aoMudarTela);
  else if (telaPainel.addListener) telaPainel.addListener(aoMudarTela);

  /* ---------- 4. Perfil ---------- */
  var perfil = cabecalho.querySelector('.perfil');
  var botaoPerfil = perfil.querySelector('.perfil__botao');
  var opcoesPerfil = perfil.querySelector('.perfil__opcoes');
  function abrirPerfil(abrir) {
    opcoesPerfil.hidden = !abrir;
    botaoPerfil.setAttribute('aria-expanded', abrir ? 'true' : 'false');
  }
  botaoPerfil.addEventListener('click', function (e) {
    e.stopPropagation();
    abrirPerfil(opcoesPerfil.hidden);
  });
  opcoesPerfil.addEventListener('click', function (e) { if (e.target.closest('a')) abrirPerfil(false); });
  document.addEventListener('click', function (e) { if (!e.target.closest('.perfil')) abrirPerfil(false); });

  // ESC fecha o que estiver aberto
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!opcoesPerfil.hidden) { abrirPerfil(false); botaoPerfil.focus(); }
    else if (painelAberto()) { abrirPainel(false); botaoMenu.focus(); }
  });

  /* ---------- 5. Troca Automação ↔ TI Corporativo ----------
     Um painel escuro com grade varre a tela atrás de um feixe cobre e mostra
     o nome do destino. Com a tela coberta (380ms), o navegador abre a outra
     página; lá, js/partes.js mostra o painel já cobrindo e termina a varredura.
     Tempos: os mesmos da animação "troca-*" (seção 21 do styles.css). */
  var MOMENTO_DA_TROCA = 380;   // ms
  var raiz = window.HSS ? HSS.raiz : '';
  var areaAtual = window.HSS ? HSS.area : 'automacao';
  var trocando = false;

  function areaDoEndereco(endereco) {
    if (!raiz || endereco.indexOf(raiz) !== 0) return null;   // fora do site
    var resto = endereco.slice(raiz.length);
    if (resto.indexOf('quem-somos/') === 0) return null;          // serve às duas áreas
    return resto.indexOf('ti/') === 0 ? 'ti' : 'automacao';
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href]');
    if (!link || link.target === '_blank' || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    var destino = areaDoEndereco(link.href);
    if (!destino || destino === areaAtual) return;

    e.preventDefault();
    if (trocando) return;
    var vaiParaTI = destino === 'ti';
    var texto = vaiParaTI ? 'TI CORPORATIVO' : 'AUTOMAÇÃO';
    if (semAnimacao.matches) { location.href = link.href; return; }

    trocando = true;
    try { sessionStorage.setItem('hss-troca', JSON.stringify({ texto: texto, esquerda: !vaiParaTI, hora: Date.now() })); } catch (erro) {}

    var troca = document.createElement('div');
    troca.className = 'troca' + (vaiParaTI ? '' : ' troca--esquerda');
    troca.setAttribute('aria-hidden', 'true');
    troca.innerHTML = '<div class="troca__camada"><div class="troca__painel"></div><div class="troca__feixe"></div></div>' +
      '<div class="troca__rotulo"><span class="troca__prompt">&gt;_</span> <span class="troca__texto"></span><span class="troca__barra"></span></div>';
    troca.querySelector('.troca__texto').textContent = texto;
    document.body.appendChild(troca);
    void troca.offsetWidth;
    troca.classList.add('troca--ativa');

    setTimeout(function () {
      troca.classList.add('troca--pausada');   // segura a tela coberta até a outra página abrir
      location.href = link.href;
    }, MOMENTO_DA_TROCA);
  }, true);

  // Voltar com o botão do navegador pode reabrir esta página da memória: tira o painel
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    trocando = false;
    Array.prototype.forEach.call(document.querySelectorAll('.troca'), function (t) { t.parentNode.removeChild(t); });
  });

  /* ---------- 6. Título da página "acende" ao chegar ---------- */
  var primeiraSecao = document.querySelector('.pagina-interna main > section');
  if (primeiraSecao && !semAnimacao.matches) {
    setTimeout(function () {
      primeiraSecao.classList.add('secao--chegou');
      setTimeout(function () { primeiraSecao.classList.remove('secao--chegou'); }, 1200);
    }, 250);
  }

  /* ---------- 7. Endereços limpos ----------
     As páginas apontam para ".../index.html" para funcionar também abrindo o
     arquivo direto do computador. Publicado (http/https), tira o "index.html". */
  if (location.protocol !== 'file:') {
    Array.prototype.forEach.call(document.querySelectorAll('a[href$="index.html"]'), function (a) {
      if (a.hostname === location.hostname) a.setAttribute('href', a.href.replace(/index\.html$/, ''));
    });
  }

  /* ---------- Ano do rodapé ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.rodape__ano'), function (ano) {
    ano.textContent = new Date().getFullYear();
  });
})();
