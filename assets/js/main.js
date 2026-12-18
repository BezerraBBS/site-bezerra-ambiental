/**
 * Bezerra Consultoria Ambiental Ltda. — Scripts de Interação, Validação, UTMs, LGPD Consent Mode v2 & Blog CMS
 * GTM Container: GTM-5HK4MDZW (Conversões disparadas APENAS em eventos validados)
 */

(function () {
  'use strict';

  // 1. URL do Web App do Google Apps Script para Leads (integracao/lead_webhook.gs)
  const BEZERRA_FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwUVpf_8pOsVqGkObaFTHB6Hh1p1zhsZHHKeTwkYi6GEGBxGjvmeyly4Klcikfpcn5S-Q/exec';

  // 2. URL do Web App do Google Apps Script para Novos Artigos do Blog via Google Sheets (integracao/blog_cms.gs)
  const BEZERRA_BLOG_CMS_ENDPOINT = '';

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function pushEvent(eventName, payload) {
    window.dataLayer.push(Object.assign({ event: eventName }, payload || {}));
  }

  // Captura de UTMs e gclid no primeiro acesso (Atribuição Google Ads / LinkedIn)
  (function captureAttribution() {
    try {
      const params = new URLSearchParams(window.location.search);
      const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'];
      const stored = JSON.parse(sessionStorage.getItem('bezerra_utm') || '{}');
      let changed = false;
      keys.forEach((k) => {
        const v = params.get(k);
        if (v) {
          stored[k] = v;
          changed = true;
        }
      });
      if (changed) {
        sessionStorage.setItem('bezerra_utm', JSON.stringify(stored));
      }
    } catch (_) {}
  })();

  function getAttribution() {
    try {
      return JSON.parse(sessionStorage.getItem('bezerra_utm') || '{}');
    } catch (_) {
      return {};
    }
  }

  // Header Sticky & Menu Mobile
  const header = document.querySelector('.site-header');
  const toggleBtn = document.querySelector('.mobile-toggle');

  if (header) {
    window.addEventListener('scroll', () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    }, { passive: true });
  }

  if (toggleBtn && header) {
    toggleBtn.addEventListener('click', () => {
      const isOpen = header.classList.toggle('nav-open');
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && header.classList.contains('nav-open')) {
        header.classList.remove('nav-open');
        toggleBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Acordeão FAQ
  document.querySelectorAll('.faq-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(isOpen));
    });
  });

  // Filtro de Artigos (Blog)
  const filterBtns = document.querySelectorAll('.filter-btn');
  function applyBlogFilter(filter) {
    document.querySelectorAll('[data-category]').forEach((card) => {
      const match = filter === 'todos' || card.dataset.category === filter;
      card.style.display = match ? '' : 'none';
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      applyBlogFilter(btn.dataset.filter);
    });
  });

  // Carregador Dinâmico de Novos Artigos via Google Sheets (Blog CMS sem código)
  const dynamicGrid = document.getElementById('blog-posts-grid');
  const modal = document.getElementById('sheet-article-modal');
  if (dynamicGrid && BEZERRA_BLOG_CMS_ENDPOINT) {
    fetch(BEZERRA_BLOG_CMS_ENDPOINT)
      .then((r) => r.json())
      .then((posts) => {
        if (!Array.isArray(posts)) return;
        posts.reverse().forEach((post) => {
          const card = document.createElement('article');
          card.className = 'card';
          card.dataset.category = post.categoria || 'gac';
          card.innerHTML = `
            <span class="mono-tag">${post.tag || 'Artigo Técnico'} • ${post.data || ''}</span>
            <h3 style="margin-top:12px;">${post.titulo || ''}</h3>
            <p>${post.resumo || ''}</p>
            <button type="button" class="service-link" style="background:none;border-top:0;border-left:0;border-right:0;cursor:pointer;padding:0 0 3px;">Ler artigo completo →</button>
          `;
          card.querySelector('button').addEventListener('click', () => {
            if (!modal) return;
            modal.querySelector('[data-modal-tag]').textContent = `${post.tag || 'Artigo Técnico'} • ${post.data || ''}`;
            modal.querySelector('[data-modal-title]').textContent = post.titulo || '';
            const bodyEl = modal.querySelector('[data-modal-body]');
            bodyEl.innerHTML = (post.conteudo || '').split(/\n\n+/).map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
            modal.classList.add('is-open');
          });
          dynamicGrid.prepend(card);
        });
      })
      .catch(() => {});
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-modal-close]')) {
        modal.classList.remove('is-open');
      }
    });
  }

  // Rastreamento Limpo de Cliques no WhatsApp
  document.querySelectorAll('a[href*="wa.me"]').forEach((link) => {
    link.addEventListener('click', () => {
      pushEvent('conversion_whatsapp_click', {
        cta_location: link.dataset.cta || 'geral',
        page_path: window.location.pathname
      });
    });
  });

  // Monta link de WhatsApp pré-preenchido para fallback
  function buildWhatsAppUrl(data) {
    const msg = [
      'Olá, equipe Bezerra Ambiental! Solicito diagnóstico técnico:',
      data.nome ? `• Nome: ${data.nome}` : '',
      data.empresa ? `• Empresa: ${data.empresa}` : '',
      data.servico ? `• Demanda: ${data.servico}` : '',
      data.urgencia ? `• Prazo: ${data.urgencia}` : '',
      data.cidade ? `• Cidade/UF: ${data.cidade}` : '',
      data.mensagem ? `• Contexto: ${data.mensagem}` : ''
    ].filter(Boolean).join('\n');
    return 'https://wa.me/5511945248326?text=' + encodeURIComponent(msg);
  }

  // Formulário de Diagnóstico Técnico (com validação obrigatória, honeypot anti-bot e UTMs)
  document.querySelectorAll('form[data-bezerra-form]').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const submitBtn = form.querySelector('button[type="submit"]');
      const statusBox = form.querySelector('.form-status');
      const originalBtnText = submitBtn ? submitBtn.textContent : 'Solicitar Diagnóstico Técnico';

      // 1. Honeypot anti-bot
      const hp = form.querySelector('input[name="website_url"]');
      if (hp && hp.value.trim() !== '') {
        return;
      }

      // 2. Validação nativa HTML5 + validação de telefone/e-mail
      if (!form.reportValidity()) {
        return;
      }

      const telInput = form.querySelector('input[name="telefone"]');
      if (telInput) {
        const digits = (telInput.value || '').replace(/\D/g, '');
        if (digits.length < 10) {
          telInput.setCustomValidity('Informe um WhatsApp ou telefone válido com DDD (ex.: 11 99999-9999).');
          telInput.reportValidity();
          telInput.setCustomValidity('');
          return;
        }
      }

      const emailInput = form.querySelector('input[name="email"]');
      if (emailInput && emailInput.value.trim() !== '') {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())) {
          emailInput.setCustomValidity('Informe um endereço de e-mail válido.');
          emailInput.reportValidity();
          emailInput.setCustomValidity('');
          return;
        }
      }

      const rawData = Object.fromEntries(new FormData(form).entries());
      delete rawData.website_url;
      const utm = getAttribution();
      const data = Object.assign({}, rawData, utm, {
        pagina_origem: window.location.href,
        data_envio: new Date().toISOString()
      });

      // Salva sempre no sessionStorage ANTES do redirecionamento (garante WhatsApp personalizado em obrigado.html)
      try {
        sessionStorage.setItem('bezerra_last_lead', JSON.stringify(data));
      } catch (_) {}

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando solicitação...';
      }

      // Dispara evento de conversão APENAS após validação aprovada
      pushEvent('conversion_event_contact', {
        service_type: data.servico || 'nao_informado',
        urgency: data.urgencia || 'padrao',
        page_path: window.location.pathname,
        utm_source: data.utm_source || '',
        utm_campaign: data.utm_campaign || ''
      });

      try {
        if (BEZERRA_FORM_ENDPOINT) {
          await fetch(BEZERRA_FORM_ENDPOINT, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
        }

        if (statusBox) {
          statusBox.className = 'form-status is-visible form-status--ok';
          statusBox.textContent = 'Solicitação registrada. Redirecionando para a confirmação...';
        }

        const isSubdir = window.location.pathname.includes('/blog/');
        setTimeout(() => {
          window.location.href = isSubdir ? '../obrigado.html' : 'obrigado.html';
        }, 550);
      } catch (err) {
        const waFallback = buildWhatsAppUrl(data);
        if (statusBox) {
          statusBox.className = 'form-status is-visible form-status--err';
          statusBox.innerHTML = 'Não foi possível concluir o envio automático. <a href="' + waFallback + '" target="_blank" rel="noopener" style="font-weight:700;text-decoration:underline;color:inherit;">Clique aqui para enviar seus dados direto pelo WhatsApp</a>.';
        }
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      }
    });
  });

  // Banner LGPD + Google Consent Mode v2 + Prevenção de colisão com botão WhatsApp no mobile
  const lgpdBanner = document.getElementById('lgpd-banner');
  const lgpdAccept = document.getElementById('lgpd-accept');
  const lgpdReject = document.getElementById('lgpd-reject');
  const savedConsent = localStorage.getItem('bezerra_lgpd_consent');

  function updateConsent(granted) {
    const state = granted ? 'granted' : 'denied';
    gtag('consent', 'update', {
      ad_storage: state,
      analytics_storage: state,
      ad_user_data: state,
      ad_personalization: state
    });
  }

  if (lgpdBanner && !savedConsent) {
    lgpdBanner.classList.add('is-visible');
    document.body.classList.add('has-lgpd-banner');
  }

  if (lgpdAccept && lgpdBanner) {
    lgpdAccept.addEventListener('click', () => {
      localStorage.setItem('bezerra_lgpd_consent', 'accepted');
      lgpdBanner.classList.remove('is-visible');
      document.body.classList.remove('has-lgpd-banner');
      updateConsent(true);
      pushEvent('lgpd_consent_accepted');
    });
  }

  if (lgpdReject && lgpdBanner) {
    lgpdReject.addEventListener('click', () => {
      localStorage.setItem('bezerra_lgpd_consent', 'rejected');
      lgpdBanner.classList.remove('is-visible');
      document.body.classList.remove('has-lgpd-banner');
      updateConsent(false);
      pushEvent('lgpd_consent_rejected');
    });
  }
  // Monitoramento automático de acessos (pageview) e cliques no WhatsApp -> Planilha Acessos_Site
  function trackSiteEvent(tipo, detalhe) {
    if (!BEZERRA_FORM_ENDPOINT) return;
    const utm = getAttribution();
    const payload = Object.assign({
      tipo_evento: tipo,
      pagina: window.location.pathname || '/',
      detalhe: detalhe || document.title,
      referrer: document.referrer || 'direto',
      dispositivo: window.innerWidth < 768 ? 'Mobile' : 'Desktop'
    }, utm);
    try {
      fetch(BEZERRA_FORM_ENDPOINT, {
        method: 'POST', mode: 'no-cors', keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (_) {}
  }
  trackSiteEvent('pageview', document.title);
  document.querySelectorAll('a[href*="wa.me"]').forEach((link) => {
    link.addEventListener('click', () => trackSiteEvent('whatsapp_click', link.dataset.cta || 'whatsapp'));
  });
    // Monitoramento automático de acessos (pageview) e cliques no WhatsApp -> Planilha Acessos_Site
  function trackSiteEvent(tipo, detalhe) {
    if (!BEZERRA_FORM_ENDPOINT) return;
    const utm = getAttribution();
    const payload = Object.assign({
      tipo_evento: tipo,
      pagina: window.location.pathname || '/',
      detalhe: detalhe || document.title,
      referrer: document.referrer || 'direto',
      dispositivo: window.innerWidth < 768 ? 'Mobile' : 'Desktop'
    }, utm);
    try {
      fetch(BEZERRA_FORM_ENDPOINT, {
        method: 'POST', mode: 'no-cors', keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (_) {}
  }
  trackSiteEvent('pageview', document.title);
  document.querySelectorAll('a[href*="wa.me"]').forEach((link) => {
    link.addEventListener('click', () => trackSiteEvent('whatsapp_click', link.dataset.cta || 'whatsapp'));
  });
  
})();
