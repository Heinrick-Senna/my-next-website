#!/usr/bin/env bash
# Gera o PDF do currículo a partir do .docx.
#
#  1. docs/Curriculo-Marcelo-Senna.docx  ->  PDF (LibreOffice headless)
#  2. curriculo-marcelo-senna-AAAA-MM-DD.pdf  ->  docs/backups/
#  3. "Currículo Marcelo Senna Atualizado.pdf" ->  public/  (o botão da home baixa este)
#
# Uso: npm run curriculo   (ou ./scripts/gerar-curriculo.sh)
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DOCX="$ROOT/docs/Curriculo-Marcelo-Senna.docx"
BACKUP_DIR="$ROOT/docs/backups"
PUBLIC_DIR="$ROOT/public"
DATA="$(date +%F)"
NOME_DATADO="curriculo-marcelo-senna-$DATA.pdf"
NOME_SITE="Currículo Marcelo Senna Atualizado.pdf"

[ -f "$DOCX" ] || { echo "Erro: não encontrei $DOCX" >&2; exit 1; }
command -v soffice >/dev/null || { echo "Erro: LibreOffice não instalado (sudo apt-get install -y libreoffice-writer)" >&2; exit 1; }
# (sem "grep -q" direto no pipe: com pipefail o SIGPIPE do fc-list daria falso negativo)
[ -n "$(fc-list | grep -i -E 'carlito|calibri' || true)" ] \
  || echo "Aviso: fonte Calibri/Carlito ausente; o PDF sairá com outra fonte (sudo apt-get install -y fonts-crosextra-carlito)" >&2

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# perfil isolado evita conflito com uma instância do LibreOffice já aberta
soffice --headless "-env:UserInstallation=file://$TMP/profile" \
  --convert-to pdf --outdir "$TMP" "$DOCX" >/dev/null 2>&1
GERADO="$TMP/$(basename "${DOCX%.docx}").pdf"
[ -s "$GERADO" ] || { echo "Erro: o LibreOffice não gerou o PDF" >&2; exit 1; }

mkdir -p "$BACKUP_DIR"
cp "$GERADO" "$PUBLIC_DIR/$NOME_SITE"
mv "$GERADO" "$BACKUP_DIR/$NOME_DATADO"

echo "PDF gerado a partir de: ${DOCX#"$ROOT"/}"
echo "  backup: ${BACKUP_DIR#"$ROOT"/}/$NOME_DATADO"
echo "  site:   public/$NOME_SITE  ->  /$(python3 -I -c 'import sys,urllib.parse as u;print(u.quote(sys.argv[1]))' "$NOME_SITE")"
