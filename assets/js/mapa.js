(function () {
  var alvo = document.getElementById("mapa");
  var painel = document.getElementById("painel");
  if (!alvo || !window.BRASIL_ESTADOS) return;
  var dados = (window.REBRAPI_INICIATIVAS || []).filter(function (d) { return !d.exemplo; }); // exemplos ficam só na planilha
  var tipos = { extensao: "Extensão", pesquisa: "Pesquisa" };
  var filtroTipo = "todos";
  var ufAtiva = null;
  var NS = "http://www.w3.org/2000/svg";

  function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function filtrados() { return dados.filter(function (d) { return filtroTipo === "todos" || d.tipo === filtroTipo; }); }

  var svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", window.BRASIL_ESTADOS.viewBox);
  svg.setAttribute("role", "group");
  svg.setAttribute("aria-label", "Mapa do Brasil por estado. Selecione um estado para ver as iniciativas.");
  var caminhos = {};
  window.BRASIL_ESTADOS.estados.forEach(function (e) {
    var p = document.createElementNS(NS, "path");
    p.setAttribute("d", e.d);
    p.setAttribute("tabindex", "0");
    p.setAttribute("role", "button");
    p.dataset.uf = e.uf;
    var t = document.createElementNS(NS, "title");
    p.appendChild(t);
    p.addEventListener("click", function () { selecionar(e.uf); });
    p.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); selecionar(e.uf); } });
    svg.appendChild(p);
    caminhos[e.uf] = { el: p, nome: e.nome, titulo: t };
  });
  alvo.appendChild(svg);

  function colorir() {
    var lista = filtrados();
    Object.keys(caminhos).forEach(function (uf) {
      var n = lista.filter(function (d) { return d.uf === uf; }).length;
      var c = caminhos[uf];
      c.el.classList.remove("tem", "tem2", "tem3", "ativo");
      if (n >= 3) c.el.classList.add("tem3"); else if (n === 2) c.el.classList.add("tem2"); else if (n === 1) c.el.classList.add("tem");
      if (uf === ufAtiva) c.el.classList.add("ativo");
      c.titulo.textContent = c.nome + ": " + n + (n === 1 ? " iniciativa" : " iniciativas");
      c.el.setAttribute("aria-label", c.titulo.textContent);
    });
    var total = document.getElementById("total-iniciativas");
    var estados = {};
    lista.forEach(function (d) { estados[d.uf] = 1; });
    if (total) total.textContent = lista.length + (lista.length === 1 ? " iniciativa" : " iniciativas") + " em " + Object.keys(estados).length + (Object.keys(estados).length === 1 ? " estado" : " estados");
  }

  function cartao(d) {
    return '<article class="iniciativa' + (d.exemplo ? " exemplo" : "") + '">' +
      '<div><span class="etiqueta verde">' + esc(tipos[d.tipo] || d.tipo) + '</span>' + (d.exemplo ? ' <span class="etiqueta neutra">Exemplo</span>' : "") + '</div>' +
      '<h4 style="font-size:1.1rem">' + esc(d.titulo) + '</h4>' +
      '<p class="local">' + esc(d.cidade) + ' · ' + esc(d.uf) + ' · ' + esc(d.instituicao) + '</p>' +
      '<p>' + esc(d.descricao) + '</p>' +
      (d.periodo ? '<p class="local">Período: ' + esc(d.periodo) + '</p>' : "") +
      (d.publico ? '<p class="local">Público: ' + esc(d.publico) + '</p>' : "") +
      (d.link ? '<p class="local"><a href="' + esc(d.link) + '" target="_blank" rel="noopener">Página oficial</a></p>' : "") +
      (d.contato ? '<p class="local">Contato: ' + esc(d.contato) + '</p>' : "") +
      (d.atualizado ? '<p class="local">Atualizado em ' + esc(d.atualizado) + '</p>' : "") +
      '</article>';
  }

  function mostrar() {
    var lista = filtrados();
    if (!ufAtiva) {
      var porUf = {};
      lista.forEach(function (d) { porUf[d.uf] = (porUf[d.uf] || 0) + 1; });
      var ordem = Object.keys(porUf).sort(function (a, b) { return porUf[b] - porUf[a]; });
      painel.innerHTML = '<h3>Todas as iniciativas</h3><p>Selecione um estado no mapa para ver os detalhes.</p>' +
        (ordem.length ? '<ul class="lista-ovo">' + ordem.map(function (uf) {
          return '<li><span><button type="button" class="link-uf" data-uf="' + uf + '" style="all:unset;cursor:pointer;color:var(--verde);text-decoration:underline">' + esc(caminhos[uf] ? caminhos[uf].nome : uf) + '</button> · ' + porUf[uf] + '</span></li>';
        }).join("") + '</ul>' : '<p>Nenhuma iniciativa com este filtro.</p>');
      painel.querySelectorAll(".link-uf").forEach(function (b) { b.addEventListener("click", function () { selecionar(b.dataset.uf); }); });
      return;
    }
    var doEstado = lista.filter(function (d) { return d.uf === ufAtiva; });
    painel.innerHTML = '<h3>' + esc(caminhos[ufAtiva].nome) + '</h3>' +
      (doEstado.length ? doEstado.map(cartao).join("") : '<p>Ainda não há iniciativas cadastradas aqui. Conhece alguma? Cadastre abaixo.</p>') +
      '<p><button type="button" class="botao botao-contorno" id="ver-todas">Ver todos os estados</button></p>';
    document.getElementById("ver-todas").addEventListener("click", function () { selecionar(null); });
  }

  function listar() {
    var el = document.getElementById("lista-iniciativas");
    if (!el) return;
    var lista = filtrados().slice().sort(function (a, b) { return (a.uf + a.cidade).localeCompare(b.uf + b.cidade); });
    el.innerHTML = lista.length ? lista.map(cartao).join("") : '<p>Nenhuma iniciativa cadastrada com este filtro.</p>';
  }

  function selecionar(uf) { ufAtiva = uf === ufAtiva ? null : uf; colorir(); mostrar(); }

  document.querySelectorAll("[data-tipo]").forEach(function (b) {
    b.addEventListener("click", function () {
      filtroTipo = b.getAttribute("data-tipo");
      document.querySelectorAll("[data-tipo]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      colorir(); mostrar(); listar();
    });
  });

  colorir(); mostrar(); listar();
})();
