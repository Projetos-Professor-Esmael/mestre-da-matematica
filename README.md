# Mestre da Matemática

Site de preparação de professores de Matemática, criado pelo Professor Esmael.
Instagram: [@esmaelssz](https://instagram.com/esmaelssz) · GitHub: [Projetos-Professor-Esmael](https://github.com/Projetos-Professor-Esmael)

## Publicar no GitHub Pages
1. Crie um repositório em `Projetos-Professor-Esmael` (por exemplo `mestre-da-matematica`) e envie todo o conteúdo desta pasta.
2. Em **Settings > Pages**, escolha *Deploy from a branch*, branch `main`, pasta `/ (root)`.
3. O endereço será `https://projetos-professor-esmael.github.io/mestre-da-matematica/`.

Para testar localmente: `python3 -m http.server 8000` e abra `http://localhost:8000`.

## Atualizar a base
`python3 tools/build_base.py PASTA_DO_ZIP_DESCOMPACTADA` (requer `python-docx`, `pillow` e `pdftotext`).
Os livros de Euclides e de Ian Stewart ficam fora da base pública por direitos autorais. O professor pode importá-los
pela aba Biblioteca; nesse caso ficam só no navegador dele. Use `--incluir-livros-grandes` apenas se tiver autorização.

## Estrutura
`index.html` · `css/` · `js/app.js` (telas) · `js/gen.js` (exercícios com gabarito calculado) · `data/` (base) · `assets/img/` (figuras) · `tools/`

Licença do código: MIT. Veja `LICENSE`.
