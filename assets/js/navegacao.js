// Monta o site a partir do <template id="site"> e navega entre as páginas por #endereço.
(function () {
  var tpl = document.getElementById("site");
  var app = document.getElementById("app");
  app.appendChild(tpl.content.cloneNode(true));

  function pagina(nome) { return app.querySelector('.pagina[data-pagina="' + nome + '"]'); }

  function mostrar() {
    var h = decodeURIComponent(location.hash.slice(1));
    var pag = h ? pagina(h) : pagina("inicio");
    var alvo = null;
    if (!pag && h) {
      alvo = document.getElementById(h);
      pag = alvo ? alvo.closest(".pagina") : null;
      if (!alvo) pag = pagina("inicio");
    }
    if (pag) {
      app.querySelectorAll(".pagina").forEach(function (p) { p.hidden = p !== pag; });
      document.querySelectorAll(".menu a").forEach(function (a) {
        if (a.getAttribute("href") === "#" + pag.dataset.pagina) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      });
      document.title = pag.dataset.titulo || document.title;
    }
    var menu = document.getElementById("menu"), botao = document.querySelector(".menu-botao");
    if (menu) menu.classList.remove("aberto");
    if (botao) botao.setAttribute("aria-expanded", "false");
    if (alvo) {
      var aba = document.querySelector('[role=tab][aria-controls="' + alvo.id + '"]');
      if (aba) { aba.click(); aba.scrollIntoView(); } else alvo.scrollIntoView();
    } else window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", mostrar);
  mostrar();
})();
