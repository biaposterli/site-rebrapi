# Site da Rebrapi

Site da Rede Brasileira de Parasitoses Intestinais.

- `index.html`: todas as páginas públicas (Início, Sobre, Projetos, Para o público, Materiais, Notícias, Mapa, Faça parte, Mídias).
- `cadastro/`: formulário para cadastrar ações no mapa e enviar materiais (`cadastro/?aba=material`).
- `admin/`: painel da equipe, com login por pessoa.
- `painel/`: endereço antigo do painel; leva para `admin/`.
- `assets/`: estilos, scripts, dados de reserva, imagens, logos e fontes.
- `materiais/`: PDFs dos materiais próprios.

O conteúdo (notícias, ações do mapa, materiais, contatos) vem da planilha "Rebrapi · Conteúdo do site", publicada como leitura. Ela é editada pelo painel em `/admin`. O formulário e o painel gravam por meio de um serviço de dados no Google Apps Script, cujo endereço fica na variável `API` de `admin/index.html` e `cadastro/index.html`.
