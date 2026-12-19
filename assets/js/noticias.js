(function () {
  var itens = (window.REBRAPI_NOTICIAS || []).slice().sort(function (a, b) { return a.data < b.data ? 1 : -1; });
  var meses = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  var nomes = { evento: "Evento", noticia: "Notícia", publicacao: "Publicação", boletim: "Boletim" };
  var cores = { evento: "vinho", noticia: "", publicacao: "neutra", boletim: "verde" };

  function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function desenhar(lista, filtro) {
    var limite = parseInt(lista.getAttribute("data-limite") || "0", 10);
    var fs = itens.filter(function (n) { return !filtro || filtro === "todos" || n.tipo === filtro; });
    if (limite) fs = fs.slice(0, limite);
    if (!fs.length) { lista.innerHTML = '<p>Nada por aqui ainda.</p>'; return; }
    lista.innerHTML = fs.map(function (n) {
      var p = n.data.split("-");
      var dia = n.dataTexto ? "—" : String(parseInt(p[2], 10));
      var mes = n.dataTexto ? "data" : meses[parseInt(p[1], 10) - 1] + " " + p[0].slice(2);
      return '<article class="card sombra item-noticia">' +
        '<div class="data" aria-hidden="true"><b>' + dia + '</b><span>' + mes + '</span></div>' +
        '<div class="corpo">' +
          '<div><span class="etiqueta ' + (cores[n.tipo] || "") + '">' + nomes[n.tipo] + '</span>' +
          (n.exemplo ? ' <span class="etiqueta neutra">Exemplo</span>' : '') + '</div>' +
          '<h3>' + esc(n.titulo) + '</h3>' +
          '<p>' + esc(n.resumo) + '</p>' +
          '<p style="font-size:.9rem;color:var(--texto-suave)">' + (n.dataTexto ? '<span class="preencher">' + esc(n.dataTexto) + '</span>' : esc(p[2] + "/" + p[1] + "/" + p[0])) + (n.local ? " · " + esc(n.local) : "") + '</p>' +
          (n.link ? '<a href="' + esc(n.link) + '">Saiba mais</a>' : '') +
        '</div></article>';
    }).join("");
  }

  document.querySelectorAll(".lista-noticias").forEach(function (lista) {
    var secao = lista.closest("section") || document;
    var botoes = secao.querySelectorAll("[data-filtro]");
    botoes.forEach(function (b) {
      b.addEventListener("click", function () {
        botoes.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        desenhar(lista, b.getAttribute("data-filtro"));
      });
    });
    desenhar(lista, "todos");
  });
})();
