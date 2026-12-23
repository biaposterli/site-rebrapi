// Monta o site a partir dos dados (páginas, seções, design) e navega entre as páginas por #endereço.
// Ordem de carregamento:
//   1. versão guardada neste navegador (abre na hora) ou a versão publicada pelo editor (planilha);
//   2. se nada responder, a cópia original em assets/dados/site-padrao.js;
//   3. depois de montar, carrega os scripts de notícias, materiais e mapa.
// O editor do painel (admin/editor.html) usa a mesma função REBRAPI.montar para a prévia.
(function () {
  var R = window.REBRAPI = window.REBRAPI || {};
  var cfg = window.REBRAPI_CONFIG || {};
  var CHAVE = "rebrapi-site-v1";
  var FONTES_LOCAIS = ["Outfit"];

  // ---------- segurança: só HTML de conteúdo ----------
  var IFRAMES_OK = /^https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com|player\.vimeo\.com|google\.com\/maps|drive\.google\.com|docs\.google\.com|open\.spotify\.com|www\.instagram\.com)\//i;
  function limpar(html) {
    var doc = new DOMParser().parseFromString("<body>" + html + "</body>", "text/html");
    doc.body.querySelectorAll("script,object,embed,base,meta,link,form,input,textarea,select").forEach(function (el) { el.remove(); });
    doc.body.querySelectorAll("iframe").forEach(function (el) { if (!IFRAMES_OK.test(el.getAttribute("src") || "")) el.remove(); });
    doc.body.querySelectorAll("*").forEach(function (el) {
      Array.prototype.slice.call(el.attributes).forEach(function (a) {
        var n = a.name.toLowerCase(), v = String(a.value).replace(/[\s\u0000-\u001f]/g, "").toLowerCase();
        if (n.indexOf("on") === 0) el.removeAttribute(a.name);
        else if ((n === "href" || n === "src" || n === "xlink:href" || n === "action" || n === "formaction") && /^(javascript|vbscript|data:text)/.test(v)) el.removeAttribute(a.name);
        else if (n === "style" && /expression\(|javascript:|url\(\s*['"]?\s*javascript/i.test(a.value)) el.removeAttribute(a.name);
      });
    });
    return doc.body.innerHTML;
  }
  R.limpar = limpar;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  // ---------- design ----------
  var CORES = { creme: "creme", cremeClaro: "creme-claro", cremeFundo: "creme-fundo", azul: "azul", azulEscuro: "azul-escuro", vinho: "vinho", vinhoClaro: "vinho-claro", verde: "verde", verdeClaro: "verde-claro", cinza: "cinza", textoSuave: "texto-suave", linha: "linha" };
  function pilha(f) { return '"' + String(f).replace(/["\\]/g, "") + '", "Outfit", system-ui, -apple-system, "Segoe UI", sans-serif'; }
  function aplicarTema(tema, doc) {
    doc = doc || document;
    tema = tema || {};
    var v = [];
    Object.keys(CORES).forEach(function (k) { if (/^#[0-9a-f]{3,8}$/i.test(tema[k] || "")) v.push("--" + CORES[k] + ":" + tema[k]); });
    var n = function (x, min, max, pad) { x = Number(x); return isFinite(x) ? Math.min(max, Math.max(min, x)) : pad; };
    var raio = n(tema.raio, 0, 40, 14), larg = n(tema.largura, 760, 1600, 1180), tam = n(tema.tamanhoTexto, 13, 22, 17);
    var et = n(tema.escalaTitulos, .6, 1.6, 1), esp = n(tema.espacoSecoes, 16, 200, 80);
    v.push("--raio:" + raio + "px", "--largura:" + larg + "px", "--et:" + et, "--esp:" + esp + "px");
    v.push("--fonte:" + pilha(tema.fonteTexto || "Outfit"), "--fonte-titulos:" + pilha(tema.fonteTitulos || tema.fonteTexto || "Outfit"));
    // Os tamanhos, cantos e espaços vêm das variáveis do style.css; aqui só entram os valores escolhidos no editor.
    var css = ":root{" + v.join(";") + "}" + "body{font-size:" + tam + "px}";
    var st = doc.getElementById("tema-site");
    if (!st) { st = doc.createElement("style"); st.id = "tema-site"; doc.head.appendChild(st); }
    st.textContent = css;
    // fontes do Google, quando não são as que vêm com o site
    var fontes = [tema.fonteTitulos, tema.fonteTexto].filter(function (f, i, a) { return f && FONTES_LOCAIS.indexOf(f) < 0 && a.indexOf(f) === i; });
    var ln = doc.getElementById("fontes-site");
    if (fontes.length) {
      var href = "https://fonts.googleapis.com/css2?" + fontes.map(function (f) { return "family=" + encodeURIComponent(f).replace(/%20/g, "+") + ":ital,wght@0,400;0,500;0,700;1,400"; }).join("&") + "&display=swap";
      if (!ln) { ln = doc.createElement("link"); ln.id = "fontes-site"; ln.rel = "stylesheet"; doc.head.appendChild(ln); }
      if (ln.href !== href) ln.href = href;
    } else if (ln) ln.remove();
  }
  R.aplicarTema = aplicarTema;

  // ---------- montagem ----------
  function cabecalho(site) {
    var m = site.marca || {};
    var inicio = (site.paginas[0] || {}).id || "inicio";
    var itens = site.paginas.filter(function (p) { return p.noMenu; }).map(function (p) {
      return '<li><a' + (p.destaque ? ' class="menu-cta"' : "") + ' href="#' + esc(p.id) + '">' + esc(p.rotulo || p.id) + "</a></li>";
    }).join("");
    return '<a class="pular" href="#conteudo">Pular para o conteúdo</a>' +
      '<header class="topo"><div class="wrap">' +
      '<a aria-label="' + esc(m.logoTopoAlt || "Página inicial") + ', página inicial" class="marca" href="#' + esc(inicio) + '">' +
      '<img alt="' + esc(m.logoTopoAlt || "") + '" height="33" src="' + esc(m.logoTopo || "") + '" data-marca="logoTopo"></a>' +
      '<nav aria-label="Principal"><ul class="menu" id="menu">' + itens + "</ul></nav>" +
      '<div class="topo-acoes">' +
      '<button class="tema-botao" type="button" aria-pressed="false" aria-label="Ativar modo escuro" title="Modo claro ou escuro">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg></button>' +
      '<button aria-controls="menu" aria-expanded="false" class="menu-botao" type="button">Menu</button>' +
      "</div></div></header>";
  }

  function montar(site, o) {
    o = o || {};
    var doc = o.doc || document;
    var app = doc.getElementById("app");
    aplicarTema(site.tema, doc);
    var m = site.marca || {};
    if (m.favicon) {
      var fi = doc.querySelector('link[rel="icon"]');
      if (fi) fi.href = m.favicon;
    }
    var html = cabecalho(site) + '<main id="conteudo">' + site.paginas.map(function (p) {
      var blocos = p.blocos.filter(function (b) { return o.editar || !b.oculto; }).map(function (b) {
        var h = limpar(b.html || "");
        if (!o.editar) return h;
        // no editor, marca a raiz de cada seção para poder selecioná-la
        return h.replace(/^(\s*<[a-zA-Z][\w-]*)/, '$1 data-bloco="' + esc(b.id) + '"' + (b.oculto ? ' data-oculto=""' : ""));
      }).join("\n");
      return '<div class="pagina" data-pagina="' + esc(p.id) + '" data-titulo="' + esc(p.titulo || "") + '" hidden>' + blocos + "</div>";
    }).join("") + "</main>" +
      '<footer class="rodape"' + (o.editar ? ' data-bloco="__rodape"' : "") + ">" + limpar((site.rodape || {}).html || "") + "</footer>";
    app.innerHTML = html;
    if (o.editar) mostrarPagina(o.pagina || site.paginas[0].id, doc);
  }
  R.montar = montar;

  function mostrarPagina(nome, doc) {
    doc = doc || document;
    var app = doc.getElementById("app");
    var pag = app.querySelector('.pagina[data-pagina="' + nome + '"]');
    if (!pag) pag = app.querySelector(".pagina");
    app.querySelectorAll(".pagina").forEach(function (p) { p.hidden = p !== pag; });
    doc.querySelectorAll(".menu a").forEach(function (a) {
      if (pag && a.getAttribute("href") === "#" + pag.dataset.pagina) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    if (pag && pag.dataset.titulo) doc.title = pag.dataset.titulo;
    return pag;
  }

  // navegação pública por #endereço (também abre abas e rola até âncoras dentro das páginas)
  function navegar() {
    var app = document.getElementById("app");
    var h = decodeURIComponent(location.hash.slice(1));
    var pag = h ? app.querySelector('.pagina[data-pagina="' + h + '"]') : null, alvo = null;
    if (!pag && h) {
      alvo = document.getElementById(h);
      pag = alvo ? alvo.closest(".pagina") : null;
    }
    mostrarPagina(pag ? pag.dataset.pagina : null);
    var menu = document.getElementById("menu"), botao = document.querySelector(".menu-botao");
    if (menu) menu.classList.remove("aberto");
    if (botao) botao.setAttribute("aria-expanded", "false");
    if (alvo) {
      var aba = document.querySelector('[role=tab][aria-controls="' + alvo.id + '"]');
      if (aba) { aba.click(); aba.scrollIntoView(); } else alvo.scrollIntoView();
    } else window.scrollTo(0, 0);
  }

  // ---------- versão publicada ----------
  function guardada() { try { return JSON.parse(localStorage.getItem(CHAVE) || "null"); } catch (e) { return null; } }
  function guardar(site) { try { localStorage.setItem(CHAVE, JSON.stringify({ t: Date.now(), site: site })); } catch (e) {} }

  // Lê a aba "Site" da planilha (a versão publicada, dividida em partes) pelo endereço de consulta do Google.
  function daPlanilha() {
    return new Promise(function (ok, falha) {
      if (!cfg.planilhaId) return falha(new Error("sem planilha"));
      var nome = "__rebrapiSite" + Date.now();
      var s = document.createElement("script");
      var fim = function () { try { delete window[nome]; } catch (e) { window[nome] = undefined; } s.remove(); };
      window[nome] = function (resp) {
        fim();
        try {
          if (!resp || resp.status === "error" || !resp.table) throw new Error("sem aba Site");
          var partes = (resp.table.rows || []).map(function (r) { return r.c && r.c[0] && r.c[0].v != null ? String(r.c[0].v) : ""; });
          if (partes[0] === "conteudo") partes.shift();
          var texto = partes.join("");
          if (!texto) throw new Error("vazio");
          ok(JSON.parse(texto));
        } catch (e) { falha(e); }
      };
      s.onerror = function () { fim(); falha(new Error("rede")); };
      s.src = "https://docs.google.com/spreadsheets/d/" + encodeURIComponent(cfg.planilhaId) + "/gviz/tq?sheet=Site&headers=1&tqx=out:json;responseHandler:" + nome + "&_=" + Math.floor(Date.now() / 60000);
      document.head.appendChild(s);
    });
  }
  function doServico() {
    if (!cfg.api || /COLE_AQUI/.test(cfg.api)) return Promise.reject(new Error("sem serviço"));
    return fetch(cfg.api + (cfg.api.indexOf("?") < 0 ? "?" : "&") + "site=1").then(function (r) { return r.json(); }).then(function (r) {
      if (!r || !r.site) throw new Error("vazio"); return r.site;
    });
  }
  function publicado() { return daPlanilha().catch(doServico); }
  function comLimite(p, ms) { return new Promise(function (ok, falha) { var t = setTimeout(function () { falha(new Error("demorou")); }, ms); p.then(function (v) { clearTimeout(t); ok(v); }, function (e) { clearTimeout(t); falha(e); }); }); }
  function valido(s) { return s && s.paginas && s.paginas.length && s.tema; }

  // ---------- modo claro e escuro ----------
  // Segue o aparelho até a pessoa escolher no botão do topo; a escolha fica guardada neste navegador.
  var SOL = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var LUA = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
  function escolhido() { try { return localStorage.getItem("rebrapi-tema"); } catch (e) { return null; } }
  function aplicarModo(modo) {
    var escuro = modo === "escuro";
    if (escuro) document.documentElement.setAttribute("data-tema", "escuro"); else document.documentElement.removeAttribute("data-tema");
    var bt = document.querySelector(".tema-botao");
    if (bt) {
      bt.setAttribute("aria-pressed", escuro ? "true" : "false");
      bt.setAttribute("aria-label", escuro ? "Ativar modo claro" : "Ativar modo escuro");
      bt.innerHTML = escuro ? SOL : LUA;
    }
    var cor = document.querySelector('meta[name="theme-color"]'); if (cor) cor.content = escuro ? "#0E1F26" : "#214150";
  }
  function modoAtual() {
    var e = escolhido();
    if (e === "escuro" || e === "claro") return e;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro";
  }
  function ligarTema() {
    aplicarModo(modoAtual());
    var bt = document.querySelector(".tema-botao");
    if (bt) bt.addEventListener("click", function () {
      var novo = document.documentElement.getAttribute("data-tema") === "escuro" ? "claro" : "escuro";
      try { localStorage.setItem("rebrapi-tema", novo); } catch (e) {}
      aplicarModo(novo);
    });
    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      var mudou = function () { if (!escolhido()) aplicarModo(modoAtual()); };
      if (mq.addEventListener) mq.addEventListener("change", mudou); else if (mq.addListener) mq.addListener(mudou);
    }
  }

  // ---------- início (só no site público) ----------
  if (document.documentElement.hasAttribute("data-previa")) return; // a prévia do editor monta sozinha

  var padrao = window.SITE_PADRAO;
  var g = guardada();
  // Antes de configurar o serviço de dados, o editor em modo demonstração publica só neste navegador.
  if (!cfg.api || /COLE_AQUI/.test(cfg.api)) {
    try { var demo = JSON.parse(localStorage.getItem("rebrapi-site-demo") || "null"); if (demo && valido(demo.site)) g = demo; } catch (e) {}
  }
  var atual = g && valido(g.site) && g.site.revisao >= (padrao.revisao || 0) ? g.site : null;

  function terminar(site) {
    montar(site);
    ligarTema();
    navegar();
    window.addEventListener("hashchange", navegar);
    document.documentElement.classList.remove("carregando-site");
    // scripts que dependem das páginas já montadas, na ordem
    ["assets/dados/noticias.js", "assets/dados/materiais.js", "assets/dados/brasil-estados.js", "assets/dados/iniciativas.js", "assets/js/planilha.js"].forEach(function (src) {
      var n = document.createElement("script"); n.src = src; n.async = false; document.body.appendChild(n);
    });
  }

  if (atual) {
    terminar(atual);
    // confere se há versão mais nova; se houver, guarda e recarrega uma vez
    if (Date.now() - g.t > 60 * 1000) publicado().then(function (novo) {
      if (valido(novo) && novo.revisao > atual.revisao) {
        guardar(novo);
        try { if (sessionStorage.getItem("rebrapi-recarregou") !== String(novo.revisao)) { sessionStorage.setItem("rebrapi-recarregou", String(novo.revisao)); location.reload(); } } catch (e) {}
      } else guardar(atual);
    }).catch(function () {});
  } else {
    document.documentElement.classList.add("carregando-site");
    comLimite(publicado(), 3500).then(function (novo) {
      if (valido(novo) && novo.revisao >= (padrao.revisao || 0)) { guardar(novo); terminar(novo); }
      else terminar(padrao);
    }).catch(function () { terminar(padrao); });
  }
})();
