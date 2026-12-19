// Lê o conteúdo da planilha "Rebrapi · Conteúdo do site" (Google Sheets) e atualiza
// notícias, iniciativas e configurações antes de desenhar a página.
// Se a planilha não responder em alguns segundos, o site usa os dados guardados em assets/dados/.
(function () {
  var cfg = window.REBRAPI_CONFIG = window.REBRAPI_CONFIG || {};
  var pronto = false;

  function seguir() {
    if (pronto) return;
    pronto = true;
    // As tags ficam depois deste script na página; procura só agora, quando já existem.
    Array.prototype.forEach.call(document.querySelectorAll('script[type="text/depois"]'), function (s) {
      var n = document.createElement("script");
      n.src = s.getAttribute("data-src");
      n.async = false;
      document.body.appendChild(n);
    });
  }

  function esperar() {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", seguir);
    else seguir();
  }

  var id = cfg.planilhaId;
  if (!id || !window.Promise) { esperar(); return; }

  // ---------- leitura ----------
  // A planilha é lida pelo endereço de consulta do Google (gviz) carregado como <script>.
  // Assim não depende de permissões entre sites (CORS), que bloqueavam a leitura por fetch.
  // Abas pelo número (gid), que não muda se alguém renomear a aba.
  var ABAS = { configuracoes: 3, noticias: 1, iniciativas: 2, materiais: 4 };
  var CACHE = "rebrapi-planilha2:";
  function guardado(aba) {
    try {
      var c = JSON.parse(sessionStorage.getItem(CACHE + aba) || "null");
      if (c && Date.now() - c.t < 5 * 60 * 1000) return c.linhas;
    } catch (e) {}
    return null;
  }
  function guardar(aba, linhas) { try { sessionStorage.setItem(CACHE + aba, JSON.stringify({ t: Date.now(), linhas: linhas })); } catch (e) {} }

  // Converte a resposta do Google em linhas: a primeira é o cabeçalho.
  function linhasDe(resp) {
    if (!resp || resp.status === "error" || !resp.table) throw new Error("planilha indisponível");
    var t = resp.table;
    var cab = t.cols.map(function (c) { return c.label || ""; });
    var corpo = (t.rows || []).map(function (r) {
      return (r.c || []).map(function (c) {
        if (!c || c.v === null || c.v === undefined) return "";
        if (typeof c.v === "boolean") return c.v ? "TRUE" : "FALSE";
        return c.f !== undefined && c.f !== null ? String(c.f) : String(c.v);
      });
    });
    return [cab].concat(corpo);
  }

  var seq = 0;
  function ler(aba) {
    var c = guardado(aba);
    if (c) return Promise.resolve(c);
    return new Promise(function (ok, falha) {
      var nome = "rebrapiPlanilha" + (++seq) + "_" + Date.now();
      var s = document.createElement("script");
      var fim = function () { try { delete window[nome]; } catch (e) { window[nome] = undefined; } if (s.parentNode) s.parentNode.removeChild(s); };
      window[nome] = function (resp) {
        fim();
        try { var l = linhasDe(resp); guardar(aba, l); ok(l); } catch (e) { falha(e); }
      };
      s.onerror = function () { fim(); falha(new Error("sem acesso à planilha")); };
      s.src = "https://docs.google.com/spreadsheets/d/" + id + "/gviz/tq?gid=" + ABAS[aba] + "&headers=1" +
        "&tqx=" + encodeURIComponent("reqId:" + seq + ";out:json;responseHandler:" + nome);
      document.head.appendChild(s);
    });
  }

  function chave(s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); }
  function sim(v) { v = chave(v); return v === "true" || v === "verdadeiro" || v === "sim" || v === "x"; }
  function data(v) {
    v = String(v || "").trim();
    var m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (m) return m[3] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[1]).slice(-2);
    m = v.match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? m[0] : "";
  }

  // Transforma a aba em objetos, reconhecendo as colunas pelo começo do título.
  function tabela(l, colunas) {
    if (!l.length) return null;
    var cab = l[0].map(chave), idx = {};
    Object.keys(colunas).forEach(function (k) {
      var alvo = colunas[k];
      for (var i = 0; i < cab.length; i++) if (cab[i].indexOf(alvo) === 0) { idx[k] = i; break; }
    });
    if (idx.titulo === undefined && idx.item === undefined) return null;
    return l.slice(1).map(function (r) {
      var o = {};
      Object.keys(idx).forEach(function (k) { o[k] = (r[idx[k]] || "").trim(); });
      return o;
    });
  }

  var TIPOS_NOTICIA = { noticia: "noticia", evento: "evento", publicacao: "publicacao", boletim: "boletim" };
  function noticias(t) {
    var linhas = tabela(t, { publicar: "publicar", tipo: "tipo", data: "data", dataTexto: "data em texto", titulo: "titulo", resumo: "resumo", local: "local", link: "link", exemplo: "exemplo" });
    if (!linhas) return;
    window.REBRAPI_NOTICIAS = linhas.filter(function (r) {
      return r.titulo && sim(r.publicar) && TIPOS_NOTICIA[chave(r.tipo)] && data(r.data);
    }).map(function (r) {
      return { tipo: TIPOS_NOTICIA[chave(r.tipo)], data: data(r.data), dataTexto: r.dataTexto, titulo: r.titulo, resumo: r.resumo, local: r.local, link: r.link, exemplo: sim(r.exemplo) };
    });
  }

  function iniciativas(t) {
    var linhas = tabela(t, { publicar: "publicar", uf: "uf", cidade: "cidade", titulo: "titulo", instituicao: "instituicao", tipo: "tipo", descricao: "descricao", periodo: "periodo", publico: "publico", link: "link", contato: "contato", atualizado: "atualizado", exemplo: "exemplo" });
    if (!linhas) return;
    window.REBRAPI_INICIATIVAS = linhas.filter(function (r) {
      return r.titulo && r.uf && sim(r.publicar);
    }).map(function (r) {
      var o = { uf: r.uf.toUpperCase(), cidade: r.cidade, titulo: r.titulo, instituicao: r.instituicao, tipo: chave(r.tipo) === "pesquisa" ? "pesquisa" : "extensao", descricao: r.descricao, contato: r.contato, exemplo: sim(r.exemplo) };
      ["periodo", "publico", "link", "atualizado"].forEach(function (k) { if (r[k]) o[k] = r[k]; });
      return o;
    });
  }

  var FORMATOS = { pdf: "PDF", pagina: "Página", video: "Vídeo", slides: "Slides", jogo: "Jogo", outro: "Outro" };
  function materiais(l) {
    var linhas = tabela(l, { publicar: "publicar", titulo: "titulo", descricao: "descricao", formato: "formato", detalhes: "detalhes", link: "link", comunidade: "comunidade", professores: "professores", saude: "equipes", emBreve: "em breve" });
    if (!linhas) return;
    window.REBRAPI_MATERIAIS = linhas.filter(function (r) { return r.titulo && sim(r.publicar); }).map(function (r) {
      var publicos = [];
      if (sim(r.comunidade)) publicos.push("comunidade");
      if (sim(r.professores)) publicos.push("professores");
      if (sim(r.saude)) publicos.push("saude");
      return { titulo: r.titulo, descricao: r.descricao, formato: FORMATOS[chave(r.formato)] || "Outro", detalhes: r.detalhes, link: r.link, publicos: publicos, emBreve: sim(r.emBreve) };
    });
  }

  var ITENS = {
    "e-mail de contato": "email",
    "instagram (nome)": "instagram",
    "instagram (link)": "instagramUrl",
    "formulario do boletim": "linkBoletim",
    "formulario para entrar na rede": "linkParticipar",
    "formulario de cadastro de iniciativa": "linkCadastroIniciativa",
    "apresentacao da rede (pdf)": "linkApresentacao",
    "video institucional": "videoInstitucional",
    "aviso no topo do site": "aviso",
    "link do aviso": "avisoLink"
  };
  function youtube(v) {
    var m = v.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/);
    return m ? "https://www.youtube.com/embed/" + m[1] : v;
  }
  function configuracoes(t) {
    var linhas = tabela(t, { item: "item", valor: "valor" });
    if (!linhas) return;
    linhas.forEach(function (r) {
      var k = ITENS[chave(r.item)];
      if (!k || !r.valor) return;
      cfg[k] = k === "videoInstitucional" ? youtube(r.valor) : r.valor;
    });
  }

  // ---------- busca só as abas que a página usa ----------
  var tarefas = [ler("configuracoes").then(configuracoes)];
  if (window.REBRAPI_NOTICIAS) tarefas.push(ler("noticias").then(noticias));
  if (window.REBRAPI_INICIATIVAS) tarefas.push(ler("iniciativas").then(iniciativas));
  if (window.REBRAPI_MATERIAIS) tarefas.push(ler("materiais").then(materiais));
  var restantes = tarefas.length;
  tarefas.forEach(function (p) {
    p.catch(function (e) { if (window.console) console.info("Rebrapi: usando dados locais (" + e.message + ")"); })
     .then(function () { if (--restantes === 0) esperar(); });
  });
  setTimeout(esperar, 6000);
})();
