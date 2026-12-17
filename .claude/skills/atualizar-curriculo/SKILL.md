---
name: atualizar-curriculo
description: Atualiza o currículo de Marcelo Senna (docs/Curriculo-Marcelo-Senna.docx) e republica o PDF no site. Use quando o usuário pedir para atualizar, editar, reordenar ou corrigir o currículo, adicionar experiência/competência/projeto, trocar a foto, ou gerar/atualizar o PDF do currículo.
---

# Atualizar currículo

A fonte da verdade é **`docs/Curriculo-Marcelo-Senna.docx`**. O PDF nunca é editado à mão: ele é sempre gerado a partir do .docx pelo script. O botão "Baixar Currículo Completo" da home baixa `public/Currículo Marcelo Senna Atualizado.pdf`.

## Fluxo

1. **Backup do docx** antes de qualquer edição: copie para `docs/backups/` (ex.: `Curriculo-Marcelo-Senna-antes-<descrição>.docx`) ou outro lugar fora do projeto. O .docx não está no git.
2. **Edite o .docx** (veja "Como editar" abaixo).
3. **Rode o script** (obrigatório, é o último passo):
   ```
   npm run curriculo
   ```
   (equivale a `bash scripts/gerar-curriculo.sh`). Ele converte o .docx em PDF com o LibreOffice, move `curriculo-marcelo-senna-AAAA-MM-DD.pdf` para `docs/backups/` e salva `public/Currículo Marcelo Senna Atualizado.pdf` para o site.
4. **Confira o PDF** gerado (leia `public/Currículo Marcelo Senna Atualizado.pdf`): ordem das seções, quebras de página, foto, texto cortado ou colado.
5. Diga ao usuário o que mudou e que o PDF do site foi atualizado. Não faça commit sem ele pedir.

Se o script avisar que a fonte Carlito/Calibri não existe, o PDF sai com outra fonte e as quebras de página mudam: peça para o usuário rodar `sudo apt-get install -y fonts-crosextra-carlito` (precisa de terminal; `sudo` não funciona na sessão). Se faltar o LibreOffice: `sudo apt-get install -y libreoffice-writer`.

## Como editar o .docx

Não há python-docx nem Word aqui. Edite o XML com um script Python (rode com `python3 -I`, em arquivo fora da pasta do projeto) que lê o zip, altera `word/document.xml` e grava um novo zip preservando os outros arquivos. Faça string replace em vez de reserializar o XML, e valide com `xml.dom.minidom.parseString` depois.

Estrutura do documento (filhos diretos de `<w:body>`):
- cabeçalho: um `<w:tbl>` (nome, cargo, contatos, foto);
- cada seção é um parágrafo-título (`RESUMO`, `COMPETÊNCIAS`, `FORMAÇÃO`, `IDIOMAS`, `PROJETO PESSOAL`, `EXPERIÊNCIA`) seguido do seu conteúdo. Ordem atual: Resumo, Competências, Formação, Idiomas, Projeto pessoal, **Experiência por último**. Mantenha essa ordem;
- cada cargo: parágrafo com `keepNext` (cargo em negrito + empresa azul + período cinza), subtítulo em itálico (também com `keepNext`), itens (bullets: rótulo em negrito + texto) e uma linha `Stack:`;
- Competências é uma tabela de duas colunas (categoria em negrito, valores normais). Para nova categoria, copie uma `<w:tr>` existente;
- Formação usa `  ·  ` antes do período (não há tabulação no arquivo).

Regras ao editar:
- **Copie um parágrafo/linha existente do mesmo tipo** e troque só o texto, para herdar fonte (Calibri), tamanho, cor e numeração. Escape `&`, `<`, `>` no texto.
- Mantenha `xml:space="preserve"` nos `<w:t>`.
- Cargo novo ou novo bloco: mantenha `keepNext` no título e no subtítulo para não ficarem sozinhos no fim da página.
- Não altere o texto de seções que o usuário não mencionou.
- Texto do currículo em português do Brasil, primeira pessoa no passado ("desenvolvi", "criei"), no mesmo tom dos itens atuais. Não invente números, tecnologias nem períodos: pergunte se faltar dado.

### Foto
A foto é `word/media/image1.png`, exibida em quadrado com cantos arredondados (`<a:prstGeom prst="roundRect">` com `adj` 14000 no `document.xml`). Ela vem de `public/Profile_Pic.jpg`, recortada (ffmpeg: `crop=1500:1500:325:450`) e em preto e branco (`format=gray`). Para trocar a foto, substitua esse PNG mantendo o mesmo nome e o enquadramento quadrado; para trocar a forma, mude o `prst` (ex.: `ellipse`, `hexagon`, `diamond`).

## Arquivos

| Caminho | Papel |
|---|---|
| `docs/Curriculo-Marcelo-Senna.docx` | fonte editável |
| `scripts/gerar-curriculo.sh` | gera o PDF, faz backup e publica |
| `docs/backups/curriculo-marcelo-senna-<data>.pdf` | histórico de PDFs |
| `public/Currículo Marcelo Senna Atualizado.pdf` | PDF servido no site (link em `src/app/page.tsx`) |
