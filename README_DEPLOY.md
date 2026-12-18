# Novo Site Institucional — Bezerra Consultoria Ambiental Ltda. (V3)

Site multipágina construído do zero com a identidade visual oficial da Bezerra Ambiental (logo original, facetas diagonais verde/azul e faixa vertical de contato).

## Como Publicar Novos Artigos no Blog Sem Mexer em Código

Você tem **2 formas super simples** de publicar novos artigos no Blog:

1. **Via Google Sheets (Automático — Zero Código):**
   - Implante o arquivo `integracao/blog_cms.gs` no Google Apps Script conectado a uma planilha com a aba `Artigos_Blog` (colunas: `Data | Categoria | Tag | Titulo | Resumo | Conteudo | Publicado`).
   - Cole a URL do Web App em `BEZERRA_BLOG_CMS_ENDPOINT` no arquivo `assets/js/main.js`.
   - Sempre que quiser publicar um novo texto, basta colar na planilha e colocar `SIM` na coluna `Publicado`.
2. **Direto pelo Chat (SEO completo):**
   - Basta enviar o texto aqui no chat e eu gero a página HTML dedicada em `blog/` e publico no GitHub em segundos.

## Integração dos Formulários (Google Sheets + Gmail)
- Implante `integracao/lead_webhook.gs` como Web App no Google Apps Script e cole a URL em `BEZERRA_FORM_ENDPOINT` em `assets/js/main.js`.

## Publicação com Custo R$ 0 (GitHub + Cloudflare Pages / Vercel)
1. Subir esta pasta para o GitHub (`BezerraBBS/site-bezerra-ambiental`).
2. Conectar ao Cloudflare Pages ou Vercel (build command vazio, output `/`).
3. Apontar o DNS de `bezerraambiental.com.br` e cancelar o plano Wix.
