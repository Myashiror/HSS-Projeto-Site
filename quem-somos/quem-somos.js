/* ==========================================================================
   PÁGINA "QUEM SOMOS" — comportamento próprio
   (cabeçalho, menu e perfil: js/site.js, o mesmo de todas as páginas)
     1. Números: contam de zero até o valor quando a faixa aparece
     2. Entrada suave dos blocos ao rolar
   ========================================================================== */
(function () {
  'use strict';
  /* ---------- 1. Contagem dos números ----------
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

  /* ---------- 2. Entrada suave dos blocos ---------- */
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
})();
