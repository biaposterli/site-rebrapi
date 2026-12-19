// Monta a biblioteca de materiais (página Materiais) a partir de window.REBRAPI_MATERIAIS.
(function () {
  var itens = window.REBRAPI_MATERIAIS || [];
  var SELO = { "PDF": "PDF", "Página": "WEB", "Vídeo": "VÍDEO", "Slides": "SLIDES", "Jogo": "JOGO", "Outro": "LINK" };
  var ACAO = { "PDF": "Baixar PDF", "Página": "Ler agora", "Vídeo": "Assistir", "Slides": "Abrir slides", "Jogo": "Abrir", "Outro": "Abrir" };
  function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function cartao(m) {
    if (m.emBreve || !m.link) {
      return '<article class="card material"><span class="tipo em-breve">EM BREVE</span>' +
        '<div class="info"><h3>' + esc(m.titulo) + '</h3><p>' + esc(m.descricao) + '</p>' +
        (m.detalhes ? '<span class="meta">' + esc(m.detalhes) + '</span>' : '') + '</div></article>';
    }
    var externo = /^https?:\/\//i.test(m.link);
    var baixar = !externo && /\.pdf$/i.test(m.link);
    return '<article class="card sombra material"><span class="tipo">' + esc(SELO[m.formato] || "LINK") + '</span>' +
      '<div class="info"><h3>' + esc(m.titulo) + '</h3><p>' + esc(m.descricao) + '</p>' +
      (m.detalhes ? '<span class="meta">' + esc(m.detalhes) + '</span>' : '') +
      '<a href="' + esc(m.link) + '"' + (baixar ? ' download' : '') + (externo ? ' target="_blank" rel="noopener"' : '') + '>' + (ACAO[m.formato] || "Abrir") + '</a>' +
      '</div></article>';
  }

  document.querySelectorAll(".lista-materiais").forEach(function (el) {
    var p = el.getAttribute("data-publico");
    // Disponíveis primeiro, "em breve" depois, mantendo a ordem da planilha.
    var lista = itens.filter(function (m) { return (m.publicos || []).indexOf(p) >= 0; });
    lista = lista.filter(function (m) { return !m.emBreve && m.link; }).concat(lista.filter(function (m) { return m.emBreve || !m.link; }));
    el.innerHTML = lista.length ? lista.map(cartao).join("") : '<p>Nenhum material por aqui ainda.</p>';
  });
})();
