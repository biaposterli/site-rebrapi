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

  // Preenche contatos a partir de config.js / planilha. Sem e-mail, o site leva ao Instagram (nunca mostra colchetes).
  function real(v) { return v && String(v).trim() && String(v).trim().charAt(0) !== "["; }
  var temEmail = real(cfg.email) && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cfg.email.trim());
  var temInsta = real(cfg.instagramUrl) && /^https?:\/\/.+instagram\.com\/./.test(cfg.instagramUrl);
  document.querySelectorAll("[data-cfg-mail]").forEach(function (el) {
    if (temEmail) { el.setAttribute("href", "mailto:" + cfg.email.trim()); return; }
    if (temInsta) { el.setAttribute("href", cfg.instagramUrl); el.textContent = "Escrever no Instagram " + (real(cfg.instagram) ? cfg.instagram : ""); }
    else el.hidden = true;
  });
  document.querySelectorAll("[data-cfg]").forEach(function (el) {
    var k = el.getAttribute("data-cfg"), v = cfg[k];
    if (el.closest("[data-cfg-mail]")) return;
    if (k === "email" && !temEmail) {
      var li = el.closest("li");
      if (li) { li.hidden = true; return; }
      if (real(cfg.instagram)) { el.textContent = "o Instagram " + cfg.instagram; return; }
      el.hidden = true; return;
    }
    if (real(v)) el.textContent = v;
    else { var item = el.closest("li"); if (item) item.hidden = true; else el.hidden = true; }
  });
  if (temEmail) document.querySelectorAll('[data-se-tiver="email"]').forEach(function (el) { el.hidden = false; });
  if (temInsta) document.querySelectorAll('a[data-cfg="instagram"]').forEach(function (a) { a.href = cfg.instagramUrl; });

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

// Links externos: abrem em nova aba (a seta ↗ vem do CSS). Vale também para listas montadas depois.
(function () {
  function externo(a) { return a.hostname && a.hostname !== location.hostname && /^https?:$/.test(a.protocol); }
  function marcar(a) { if (externo(a)) { a.target = "_blank"; a.rel = "noopener"; } }
  document.querySelectorAll("a[href]").forEach(marcar);
  document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("a[href]"); if (a) marcar(a); }, true);
})();

// Números da rede: contados a partir das listas publicadas. Um número só aparece quando é maior que zero.
(function () {
  var ini = (window.REBRAPI_INICIATIVAS || []).filter(function (d) { return !d.exemplo; });
  var mat = (window.REBRAPI_MATERIAIS || []).filter(function (m) { return !m.emBreve && m.link; });
  var ufs = {}; ini.forEach(function (d) { ufs[d.uf] = 1; });
  var conta = { iniciativas: ini.length, estados: Object.keys(ufs).length, materiais: mat.length };
  document.querySelectorAll("[data-contar]").forEach(function (el) {
    var n = conta[el.getAttribute("data-contar")];
    if (!n) { el.hidden = true; return; }
    var forte = el.querySelector("strong"), rot = el.querySelector("span");
    if (forte) forte.textContent = n;
    if (rot && el.getAttribute("data-um") && n === 1) rot.textContent = el.getAttribute("data-um");
    el.hidden = false;
  });
})();

// Carrossel no celular: listas longas deslizam para o lado; o item em foco fica nítido e os vizinhos, desfocados.
(function () {
  if (!window.matchMedia || !window.IntersectionObserver) return;
  var mq = window.matchMedia("(max-width: 600px)");
  var SEL = ".grade.g3, .grade.g4, .caminhos, .galeria, .lista-materiais, .motivos.grade";
  document.querySelectorAll(SEL).forEach(function (c) {
    if (c.hasAttribute("data-carrossel")) return;
    c.setAttribute("data-carrossel", "");
    var io = null, pontos = null;
    function desligar() {
      if (io) io.disconnect(); io = null;
      if (pontos) pontos.remove(); pontos = null;
      c.classList.remove("carrossel"); c.removeAttribute("tabindex"); c.removeAttribute("role"); c.removeAttribute("aria-label");
      Array.prototype.forEach.call(c.children, function (x) { x.classList.remove("em-foco"); });
    }
    function ligar() {
      desligar();
      var itens = Array.prototype.filter.call(c.children, function (x) { return x.tagName !== "P"; });
      if (!mq.matches || itens.length < 2) return;
      c.classList.add("carrossel");
      c.setAttribute("tabindex", "0"); c.setAttribute("role", "region");
      c.setAttribute("aria-label", "Lista deslizável com " + itens.length + " itens. Deslize para o lado para ver todos.");
      pontos = document.createElement("div"); pontos.className = "carrossel-pontos"; pontos.setAttribute("aria-hidden", "true");
      pontos.innerHTML = itens.map(function () { return "<i></i>"; }).join("");
      c.insertAdjacentElement("afterend", pontos);
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { e.target.classList.toggle("em-foco", e.intersectionRatio >= 0.6); });
        var i = itens.findIndex(function (x) { return x.classList.contains("em-foco"); });
        Array.prototype.forEach.call(pontos.children, function (p, j) { p.classList.toggle("ativo", j === i); });
      }, { root: c, threshold: [0, 0.6, 1] });
      itens.forEach(function (x) { io.observe(x); });
    }
    ligar();
    if (mq.addEventListener) mq.addEventListener("change", ligar); else mq.addListener(ligar);
    new MutationObserver(function (m) { if (m.some(function (r) { return r.type === "childList"; })) ligar(); }).observe(c, { childList: true });
  });
})();
