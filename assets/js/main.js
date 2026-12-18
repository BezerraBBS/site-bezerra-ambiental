/**
 * Bezerra Consultoria Ambiental Ltda. — Scripts de Interação, Rastreamento Limpo & Blog CMS (Google Sheets)
 * GTM Container: GTM-5HK4MDZW (Conversões disparadas APENAS em eventos reais)
 */

(function () {
  'use strict';

  // 1. URL do Web App do Google Apps Script para Leads (integracao/lead_webhook.gs)
  const BEZERRA_FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwUVpf_8pOsVqGkObaFTHB6Hh1p1zhsZHHKeTwkYi6GEGBxGjvmeyly4Klcikfpcn5S-Q/exec';

  // 2. URL do Web App do Google Apps Script para Novos Artigos do Blog via Google Sheets (integracao/blog_cms.gs)
  const BEZERRA_BLOG_CMS_ENDPOINT = '';

  window.dataLayer = window.dataLayer || [];

  function pushEvent(eventName, payload) {
    window.dataLayer.push(Object.assign({ event: eventName }, payload || {}));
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

  // Formulário de Diagnóstico Técnico
  document.querySelectorAll('form[data-bezerra-form]').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const submitBtn = form.querySelector('button[type="submit"]');
      const statusBox = form.querySelector('.form-status');
      const data = Object.fromEntries(new FormData(form).entries());
      data.pagina_origem = window.location.href;
      data.data_envio = new Date().toISOString();

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando solicitação...';
      }

      pushEvent('conversion_event_contact', {
        service_type: data.servico || 'nao_informado',
        urgency: data.urgencia || 'padrao',
        page_path: window.location.pathname
      });

      try {
        if (BEZERRA_FORM_ENDPOINT) {
          await fetch(BEZERRA_FORM_ENDPOINT, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
        } else {
          sessionStorage.setItem('bezerra_last_lead', JSON.stringify(data));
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
        if (statusBox) {
          statusBox.className = 'form-status is-visible form-status--err';
          statusBox.textContent = 'Não foi possível concluir o envio automático. Fale diretamente pelo WhatsApp (11) 94524-8326.';
        }
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Solicitar Diagnóstico Técnico';
        }
      }
    });
  });

  // Banner LGPD leve
  const lgpdBanner = document.getElementById('lgpd-banner');
  const lgpdAccept = document.getElementById('lgpd-accept');
  if (lgpdBanner && !localStorage.getItem('bezerra_lgpd_consent')) {
    lgpdBanner.classList.add('is-visible');
  }
  if (lgpdAccept && lgpdBanner) {
    lgpdAccept.addEventListener('click', () => {
      localStorage.setItem('bezerra_lgpd_consent', 'accepted');
      lgpdBanner.classList.remove('is-visible');
      pushEvent('lgpd_consent_accepted');
    });
  }
})();
