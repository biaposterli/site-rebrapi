# Site da Rebrapi

Site da Rede Brasileira de Parasitoses Intestinais.

- `index.html`: todas as páginas públicas (Início, Sobre, Projetos, Para o público, Materiais, Notícias, Mapa, Faça parte, Mídias).
- `cadastro/`: formulário para cadastrar ações no mapa e enviar materiais (`cadastro/?aba=material`).
- `admin/`: painel da equipe, com login por pessoa, e o editor visual do site (`admin/editor.html`).
- `painel/`: endereço antigo do painel; leva para `admin/`.
- `assets/`: estilos, scripts, dados de reserva (inclui `dados/site-padrao.js`, a versão original do site), imagens, logos e fontes.
- `assets/js/site.js`: monta as páginas a partir dos dados publicados pelo editor.
- `materiais/`: PDFs dos materiais próprios.

O conteúdo (notícias, ações do mapa, materiais, contatos) vem da planilha "Rebrapi · Conteúdo do site", publicada como leitura. Ela é editada pelo painel em `/admin`. Textos, fotos, seções, páginas e design são editados no editor visual e publicados na aba "Site" da mesma planilha. O formulário, o painel e o editor gravam por meio de um serviço de dados no Google Apps Script, cujo endereço fica em `assets/js/config.js` (campo `api`).
