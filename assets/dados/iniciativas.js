// Iniciativas no mapa. Cada item precisa da sigla do estado (uf).
// Campos opcionais: periodo, publico, link, atualizado ("mês/ano"). Contato só com autorização de quem cadastrou.
// tipo: "extensao" (inclui ensino e ações com serviços de saúde) | "pesquisa"
// exemplo: true marca itens de demonstração. Apague-os e coloque as iniciativas reais da rede.
window.REBRAPI_INICIATIVAS = [
  { uf: "RN", cidade: "Natal", titulo: "[Exemplo] Parasitoses intestinais em crianças da educação infantil", instituicao: "[instituição]", tipo: "pesquisa", descricao: "Levantamento de parasitos intestinais e de condições de vida de crianças pré-escolares.", contato: "", exemplo: true },
  { uf: "RN", cidade: "Natal", titulo: "[Exemplo] Oficinas de prevenção em escolas", instituicao: "[instituição]", tipo: "extensao", descricao: "Atividades lúdicas sobre higiene, água e alimentos com turmas do ensino fundamental.", contato: "", exemplo: true },
  { uf: "BA", cidade: "Salvador", titulo: "[Exemplo] Diagnóstico parasitológico em unidades de saúde", instituicao: "[instituição]", tipo: "extensao", descricao: "Apoio laboratorial e capacitação de equipes da atenção básica.", contato: "", exemplo: true },
  { uf: "PE", cidade: "Recife", titulo: "[Exemplo] Água, saneamento e saúde na comunidade", instituicao: "[instituição]", tipo: "extensao", descricao: "Rodas de conversa com moradores sobre água tratada e saneamento.", contato: "", exemplo: true },
  { uf: "RJ", cidade: "Rio de Janeiro", titulo: "[Exemplo] Coleção didática de parasitos", instituicao: "[instituição]", tipo: "extensao", descricao: "Material de referência para aulas práticas de parasitologia.", contato: "", exemplo: true },
  { uf: "AM", cidade: "Manaus", titulo: "[Exemplo] Parasitoses em comunidades ribeirinhas", instituicao: "[instituição]", tipo: "pesquisa", descricao: "Estudo de prevalência e ações educativas em comunidades da região.", contato: "", exemplo: true }
];
