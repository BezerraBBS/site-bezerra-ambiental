/**
 * Bezerra Consultoria Ambiental — Publicador Fácil de Artigos do Blog via Google Sheets (Sem Código!)
 *
 * COMO USAR PARA PUBLICAR NOVOS ARTIGOS EM 30 SEGUNDOS:
 * 1. Crie (ou use) uma planilha no Google Drive com uma aba chamada "Artigos_Blog" e as colunas:
 *    A: Data | B: Categoria (gac, dd, licenciamento, residuos) | C: Tag | D: Titulo | E: Resumo | F: Conteudo | G: Publicado (SIM/NAO)
 * 2. Abra script.google.com > Novo Projeto > cole este código e informe SPREADSHEET_ID.
 * 3. Clique em Implantar > Nova implantação > App da Web (Executar como: Eu | Acesso: Qualquer pessoa).
 * 4. Cole a URL gerada na constante BEZERRA_BLOG_CMS_ENDPOINT em assets/js/main.js.
 *
 * A partir daí, basta adicionar uma linha na planilha com "SIM" na coluna Publicado que o artigo aparece automaticamente no Blog do site!
 */

const BLOG_SPREADSHEET_ID = 'COLE_AQUI_O_ID_DA_PLANILHA_DO_BLOG';
const BLOG_SHEET_NAME = 'Artigos_Blog';

function doGet() {
  const ss = SpreadsheetApp.openById(BLOG_SPREADSHEET_ID);
  const sheet = ss.getSheetByName(BLOG_SHEET_NAME);
  if (!sheet) {
    return ContentService.createTextOutput('[]').setMimeType(ContentService.MimeType.JSON);
  }
  const rows = sheet.getDataRange().getValues();
  const posts = [];
  for (let i = 1; i < rows.length; i++) {
    const [data, categoria, tag, titulo, resumo, conteudo, publicado] = rows[i];
    if (String(publicado).trim().toUpperCase() === 'SIM' && titulo) {
      posts.push({
        data: String(data || ''),
        categoria: String(categoria || 'gac').trim().toLowerCase(),
        tag: String(tag || 'Artigo Técnico'),
        titulo: String(titulo),
        resumo: String(resumo || ''),
        conteudo: String(conteudo || '')
      });
    }
  }
  return ContentService
    .createTextOutput(JSON.stringify(posts))
    .setMimeType(ContentService.MimeType.JSON);
}
