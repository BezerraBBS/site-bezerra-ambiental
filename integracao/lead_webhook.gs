/**
 * Bezerra Consultoria Ambiental — Receptor de Leads do Novo Site (com UTMs e GCLID)
 * Registra cada formulário em uma aba "Leads_Site" do Google Sheets
 * e envia alerta formatado para contato@bezerraambiental.com.br e bruno@bezerraambiental.com.br.
 *
 * COMO IMPLANTAR (2 minutos):
 * 1. Abra script.google.com > Novo Projeto > cole este código.
 * 2. Preencha SPREADSHEET_ID com o ID da planilha onde deseja salvar os leads.
 * 3. Clique em Implantar > Nova implantação > App da Web.
 *    - Executar como: Eu (bruno@bezerraambiental.com.br)
 *    - Quem pode acessar: Qualquer pessoa
 * 4. Copie a URL gerada e cole na constante BEZERRA_FORM_ENDPOINT em assets/js/main.js.
 */

const SPREADSHEET_ID = 'COLE_AQUI_O_ID_DA_PLANILHA_DE_LEADS';
const SHEET_NAME = 'Leads_Site';
const NOTIFY_EMAILS = 'contato@bezerraambiental.com.br,bruno@bezerraambiental.com.br';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow([
        'Data/Hora (BRT)', 'Nome', 'Empresa', 'E-mail', 'Telefone/WhatsApp',
        'Cidade/UF', 'Serviço', 'Urgência', 'Mensagem', 'Página Origem',
        'UTM Source', 'UTM Medium', 'UTM Campaign', 'UTM Term', 'GCLID'
      ]);
    }

    const nowBr = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm:ss');
    sheet.appendRow([
      nowBr,
      data.nome || '',
      data.empresa || '',
      data.email || '',
      data.telefone || '',
      data.cidade || '',
      data.servico || '',
      data.urgencia || '',
      data.mensagem || '',
      data.pagina_origem || '',
      data.utm_source || '',
      data.utm_medium || '',
      data.utm_campaign || '',
      data.utm_term || '',
      data.gclid || ''
    ]);

    const subject = `[NOVO LEAD SITE] ${data.servico || 'Diagnóstico'} — ${data.empresa || data.nome || 'Sem nome'}`;
    const body = [
      'Nova solicitação de Diagnóstico Técnico recebida pelo site bezerraambiental.com.br:',
      '',
      `Data/Hora: ${nowBr}`,
      `Nome: ${data.nome || '-'}`,
      `Empresa: ${data.empresa || '-'}`,
      `E-mail: ${data.email || '-'}`,
      `WhatsApp/Telefone: ${data.telefone || '-'}`,
      `Cidade/UF: ${data.cidade || '-'}`,
      `Demanda: ${data.servico || '-'}`,
      `Prazo/Urgência: ${data.urgencia || '-'}`,
      `Contexto: ${data.mensagem || '-'}`,
      `Página de Origem: ${data.pagina_origem || '-'}`,
      `Origem / Campanha: ${data.utm_source || 'direto'} / ${data.utm_medium || '-'} / ${data.utm_campaign || '-'}`,
      `GCLID: ${data.gclid || '-'}`
    ].join('\n');

    MailApp.sendEmail({
      to: NOTIFY_EMAILS,
      replyTo: data.email || 'contato@bezerraambiental.com.br',
      subject: subject,
      body: body
    });

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
