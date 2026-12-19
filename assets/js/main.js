(function () {
  var cfg = window.REBRAPI_CONFIG || {};

  // Faixa de aviso no topo (texto vem da planilha ou do config.js)
  if (cfg.aviso && !document.querySelector(".faixa-aviso")) {
    var faixa = document.createElement(cfg.avisoLink ? "a" : "div");
    faixa.className = "faixa-aviso";
    faixa.textContent = cfg.aviso;
    if (cfg.avisoLink) faixa.href = cfg.avisoLink;
    var topo = document.querySelector(".topo");
    if (topo) topo.parentNode.insertBefore(faixa, topo); else document.body.prepend(faixa);
  }

  // Menu no celular
  var botao = document.querySelector(".menu-botao");
  var menu = document.getElementById("menu");
  if (botao && menu) {
    botao.addEventListener("click", function () {
      var aberto = menu.classList.toggle("aberto");
      botao.setAttribute("aria-expanded", aberto ? "true" : "false");
    });
  }

  // Preenche contatos e links a partir de config.js
  document.querySelectorAll("[data-cfg]").forEach(function (el) {
    var v = cfg[el.getAttribute("data-cfg")];
    if (v) el.textContent = v;
  });
  if (/^https?:\/\/.+instagram\.com\/./.test(cfg.instagramUrl || "")) {
    document.querySelectorAll('a[data-cfg="instagram"]').forEach(function (a) { a.href = cfg.instagramUrl; });
  }
  document.querySelectorAll("[data-cfg-mail]").forEach(function (el) {
    var v = cfg[el.getAttribute("data-cfg-mail")];
    if (v && v.indexOf("@") > 0 && v.charAt(0) !== "[") el.setAttribute("href", "mailto:" + v);
  });

  // Vídeo institucional (link de incorporação em config.js)
  var video = document.getElementById("video-institucional");
  if (video && /^https:\/\//.test(cfg.videoInstitucional || "")) {
    var f = document.createElement("iframe");
    f.src = cfg.videoInstitucional; f.title = "Vídeo institucional da Rebrapi"; f.loading = "lazy";
    f.allow = "accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen";
    video.innerHTML = ""; video.appendChild(f);
  }
  // Formulários de cadastro: sempre as páginas do próprio site (mesmo se a planilha ainda tiver o link antigo).
  if (!cfg.linkCadastroIniciativa || /script\.google\.com/.test(cfg.linkCadastroIniciativa)) cfg.linkCadastroIniciativa = "cadastro/";
  if (!cfg.linkEnviarMaterial || /script\.google\.com/.test(cfg.linkEnviarMaterial)) cfg.linkEnviarMaterial = "cadastro/?aba=material";
  document.querySelectorAll("[data-link]").forEach(function (el) {
    var v = cfg[el.getAttribute("data-link")];
    if (v && !/^https?:/i.test(v)) { el.setAttribute("href", v); } // página do próprio site: abre na mesma aba
    else if (v) { el.setAttribute("href", v); el.setAttribute("target", "_blank"); el.setAttribute("rel", "noopener"); }
    else {
      el.addEventListener("click", function (e) {
        e.preventDefault();
        var nota = el.parentNode.querySelector(".nota-link");
        if (!nota) {
          nota = document.createElement("p");
          nota.className = "nota-link";
          nota.style.marginTop = "10px";
          nota.style.fontSize = ".9rem";
          nota.textContent = "Formulário em preparação. Enquanto isso, escreva para " + (cfg.email || "a equipe") + ".";
          el.parentNode.appendChild(nota);
        }
      });
    }
  });

  // Abas (página de profissionais)
  document.querySelectorAll("[role=tablist]").forEach(function (lista) {
    var abas = lista.querySelectorAll("[role=tab]");
    function ativar(aba) {
      abas.forEach(function (a) {
        var sel = a === aba;
        a.setAttribute("aria-selected", sel ? "true" : "false");
        a.tabIndex = sel ? 0 : -1;
        document.getElementById(a.getAttribute("aria-controls")).hidden = !sel;
      });
    }
    abas.forEach(function (a, i) {
      a.addEventListener("click", function () { ativar(a); });
      a.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          var n = (i + (e.key === "ArrowRight" ? 1 : abas.length - 1)) % abas.length;
          abas[n].focus(); ativar(abas[n]);
        }
      });
    });
    var alvo = location.hash.replace("#", "");
    var inicial = Array.prototype.find.call(abas, function (a) { return a.getAttribute("aria-controls") === alvo; });
    if (inicial) ativar(inicial);
  });
})();
