/* ==========================================================================
   PÁGINA "QUEM SOMOS" — comportamento
   O cabeçalho é o mesmo do site; como esta é uma página separada, o
   comportamento dele é repetido aqui (o index.html não foi alterado):
     1. Cabeçalho "rolado" depois de 50px (vidro fosco; Instagram e
        WhatsApp viram botões flutuantes — regra do styles.css)
     2. Menu do celular (hambúrguer): abre/fecha, ESC, clique num link
     3. Botão de perfil (Solicitar orçamento / Área restrita)
     4. Números: contam de zero até o valor quando a faixa aparece
     5. Entrada suave dos blocos ao rolar
     6. Ano do rodapé
   ========================================================================== */
(function () {
  'use strict';

  var cabecalho = document.querySelector('.cabecalho');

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

  /* ---------- 2. Menu do celular ---------- */
  var menu = cabecalho.querySelector('.menu');
  var botaoMenu = cabecalho.querySelector('.cabecalho__hamburguer');
  var telaPainel = window.matchMedia('(max-width: 1080px)');   // mesmo valor do styles.css

  function painelAberto() { return cabecalho.classList.contains('cabecalho--menu-aberto'); }
  function abrirPainel(abrir) {
    cabecalho.classList.toggle('cabecalho--menu-aberto', abrir);
    document.body.classList.toggle('menu-aberto', abrir);
    botaoMenu.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    botaoMenu.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
    if (abrir) {
      var primeiro = menu.querySelector('.menu__link');
      if (primeiro) primeiro.focus({ preventScroll: true });
    }
  }
  botaoMenu.addEventListener('click', function () { abrirPainel(!painelAberto()); });
  menu.addEventListener('click', function (evento) {
    if (evento.target.closest('a') && painelAberto()) abrirPainel(false);
  });
  function aoMudarTela() { if (!telaPainel.matches && painelAberto()) abrirPainel(false); }
  if (telaPainel.addEventListener) { telaPainel.addEventListener('change', aoMudarTela); }
  else if (telaPainel.addListener) { telaPainel.addListener(aoMudarTela); }

  /* ---------- 3. Perfil ---------- */
  var perfil = cabecalho.querySelector('.perfil');
  var botaoPerfil = perfil.querySelector('.perfil__botao');
  var opcoesPerfil = perfil.querySelector('.perfil__opcoes');

  function abrirPerfil(abrir) {
    opcoesPerfil.hidden = !abrir;
    botaoPerfil.setAttribute('aria-expanded', abrir ? 'true' : 'false');
  }
  botaoPerfil.addEventListener('click', function (evento) {
    evento.stopPropagation();
    abrirPerfil(opcoesPerfil.hidden);
  });
  opcoesPerfil.addEventListener('click', function (evento) {
    if (evento.target.closest('a')) abrirPerfil(false);
  });
  document.addEventListener('click', function (evento) {
    if (!evento.target.closest('.perfil')) abrirPerfil(false);
  });

  /* ESC fecha o que estiver aberto */
  document.addEventListener('keydown', function (evento) {
    if (evento.key !== 'Escape') return;
    if (!opcoesPerfil.hidden) { abrirPerfil(false); botaoPerfil.focus(); }
    else if (painelAberto()) { abrirPainel(false); botaoMenu.focus(); }
  });

  /* ---------- 4. Contagem dos números ----------
     Conta de zero até o valor, uma única vez, quando a faixa aparece.
     Sem animação (movimento reduzido ou navegador antigo): os números
     ficam como estão no HTML. */
  var semAnimacao = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var faixa = document.querySelector('.qs-numeros');
  var contadores = Array.prototype.slice.call(document.querySelectorAll('.qs-contador'));
  var DURACAO_CONTAGEM = 1800;   // ms

  function contar(el) {
    var alvo = parseInt(el.getAttribute('data-alvo'), 10) || 0;
    var inicio = null;
    function passo(agora) {
      if (inicio === null) inicio = agora;
      var t = Math.min((agora - inicio) / DURACAO_CONTAGEM, 1);
      el.textContent = Math.round(alvo * (1 - Math.pow(1 - t, 3)));   // desacelera no fim
      if (t < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }

  if (faixa && contadores.length && !semAnimacao && 'IntersectionObserver' in window) {
    contadores.forEach(function (el) { el.textContent = '0'; });
    var observadorNumeros = new IntersectionObserver(function (entradas) {
      if (!entradas.some(function (e) { return e.isIntersecting; })) return;
      contadores.forEach(contar);
      observadorNumeros.disconnect();   // só uma vez
    }, { threshold: .4 });
    observadorNumeros.observe(faixa);
  }

  /* ---------- 5. Entrada suave dos blocos ---------- */
  var blocos = Array.prototype.slice.call(document.querySelectorAll('.qs-anima'));
  if (blocos.length && !semAnimacao && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('qs-js');
    var observadorBlocos = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add('qs-anima--visivel');
        observadorBlocos.unobserve(entrada.target);
      });
    }, { threshold: .15 });
    blocos.forEach(function (bloco, i) {
      if (bloco.classList.contains('qs-diferencial')) bloco.style.transitionDelay = ((i % 2) * 120) + 'ms';
      observadorBlocos.observe(bloco);
    });
  }

  /* ---------- 6. Ano do rodapé ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.rodape__ano'), function (ano) {
    ano.textContent = new Date().getFullYear();
  });

})();
