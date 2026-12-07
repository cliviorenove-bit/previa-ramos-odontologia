/* Ramos Odontologia · comportamento do site (sem biblioteca, ~3 KB).
   Degrau 1 da escada: IntersectionObserver + CSS nativo. */
(() => {
  const html = document.documentElement;
  const topo = document.querySelector('.topo');

  /* topo sólido depois do herói */
  const sentinela = document.querySelector('[data-sentinela]');
  if (topo && sentinela && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => topo.classList.toggle('rolado', !e.isIntersecting), { rootMargin: '-80px 0px 0px 0px' }).observe(sentinela);
  } else if (topo) topo.classList.add('rolado');

  /* menu do celular */
  const botao = document.querySelector('.menu-botao');
  const menu = document.getElementById('menu');
  const fechar = () => { html.classList.remove('menu-aberto'); botao?.setAttribute('aria-expanded', 'false'); };
  botao?.addEventListener('click', () => {
    const abrir = !html.classList.contains('menu-aberto');
    html.classList.toggle('menu-aberto', abrir);
    botao.setAttribute('aria-expanded', String(abrir));
    if (abrir) menu?.querySelector('a')?.focus();
  });
  menu?.addEventListener('click', (e) => { if (e.target.closest('a')) fechar(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && html.classList.contains('menu-aberto')) { fechar(); botao?.focus(); } });

  /* modo calmo (botão "Reduzir animações"), guardado no aparelho */
  const calmoBtns = document.querySelectorAll('[data-calmo]');
  const aplicaCalmo = (on) => {
    html.classList.toggle('calmo', on);
    calmoBtns.forEach((b) => { b.setAttribute('aria-pressed', String(on)); b.querySelector('span').textContent = on ? 'Animações reduzidas' : 'Reduzir animações'; });
  };
  aplicaCalmo(html.classList.contains('calmo'));
  calmoBtns.forEach((b) => b.addEventListener('click', () => {
    const on = !html.classList.contains('calmo');
    try { localStorage.setItem('ro-calmo', on ? '1' : '0'); } catch (_) {}
    aplicaCalmo(on);
  }));

  /* método: o quadro da esquerda acompanha o passo em leitura */
  const quadros = [...document.querySelectorAll('.metodo__quadro')];
  const contador = document.querySelector('.metodo__contador');
  const passos = [...document.querySelectorAll('.passo')];
  if (quadros.length && passos.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((ents) => {
      ents.forEach((en) => {
        if (!en.isIntersecting) return;
        const i = passos.indexOf(en.target);
        quadros.forEach((q, k) => q.classList.toggle('ativo', k === i));
        if (contador) contador.textContent = `0${i + 1} / 0${passos.length}`;
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    passos.forEach((p) => io.observe(p));
  }

  /* contador numérico (só números confirmados) */
  const nums = document.querySelectorAll('[data-conta]');
  if (nums.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((ents, obs) => {
      ents.forEach((en) => {
        if (!en.isIntersecting) return;
        obs.unobserve(en.target);
        const el = en.target; const alvo = Number(el.dataset.conta); const t0 = performance.now(); const dur = 1400;
        if (html.classList.contains('calmo')) { el.textContent = el.dataset.final || alvo; return; }
        const passo = (t) => {
          const p = Math.min(1, (t - t0) / dur); const v = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
          el.textContent = p < 1 ? v : (el.dataset.final || alvo);
          if (p < 1) requestAnimationFrame(passo);
        };
        requestAnimationFrame(passo);
      });
    }, { threshold: .6 });
    nums.forEach((n) => io.observe(n));
  }

  /* galeria por deslize: botões de anterior e próximo */
  document.querySelectorAll('.galeria').forEach((g) => {
    const trilho = g.querySelector('.galeria__trilho');
    g.querySelectorAll('[data-dir]').forEach((b) => b.addEventListener('click', () => {
      const item = trilho.querySelector('.galeria__item');
      const passo = item ? item.getBoundingClientRect().width + 24 : 400;
      trilho.scrollBy({ left: Number(b.dataset.dir) * passo, behavior: html.classList.contains('calmo') ? 'auto' : 'smooth' });
    }));
  });

  /* galeria presa: a faixa (cabeçalho + fotos) anda D px de lado; a seção tem 1 tela + 0,72 x D de altura.
     Cada foto recebe --ini e --fim: o trecho da rolagem (em % do "contain") em que o centro dela vai da borda direita à esquerda. */
  document.querySelectorAll('.horiz').forEach((h) => {
    const palco = h.querySelector('.horiz__palco');
    const faixa = h.querySelector('.horiz__faixa') || h.querySelector('.galeria__trilho');
    if (!palco || !faixa) return;
    const itens = [...h.querySelectorAll('.galeria__item')];
    const esquerda = (el) => { let x = 0; for (let e = el; e && e !== palco; e = e.offsetParent) x += e.offsetLeft; return x; };
    const medir = () => {
      const W = palco.clientWidth;
      const D = Math.max(0, faixa.scrollWidth - W);
      h.style.setProperty('--distancia', D + 'px');
      if (!D) return;
      itens.forEach((it) => {
        const c = esquerda(it) + it.offsetWidth / 2;
        it.style.setProperty('--ini', ((c - W) / D * 100).toFixed(2) + '%');
        it.style.setProperty('--fim', (c / D * 100).toFixed(2) + '%');
      });
    };
    if ('ResizeObserver' in window) new ResizeObserver(medir).observe(faixa);
    addEventListener('resize', medir);
    calmoBtns.forEach((b) => b.addEventListener('click', () => requestAnimationFrame(medir)));
    medir();
  });

  /* só com mouse: luz que segue o cursor nos cards e botões que puxam levemente para o cursor */
  const fino = matchMedia('(hover: hover) and (pointer: fine)');
  /* seção de sorrisos: brilho dourado do fundo segue o mouse */
  document.querySelectorAll('.casos').forEach((sec) => {
    sec.addEventListener('pointermove', (e) => {
      if (!fino.matches || html.classList.contains('calmo')) return;
      const r = sec.getBoundingClientRect();
      sec.style.setProperty('--lx', (e.clientX - r.left) + 'px');
      sec.style.setProperty('--ly', (e.clientY - r.top) + 'px');
      sec.classList.add('com-luz');
    });
    sec.addEventListener('pointerleave', () => sec.classList.remove('com-luz'));
  });
  document.querySelectorAll('.trat').forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      if (!fino.matches) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      if (html.classList.contains('calmo')) return;
      /* o card inclina um pouco na direção do cursor */
      c.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 9).toFixed(2) + 'deg');
      c.style.setProperty('--rx', ((0.5 - (e.clientY - r.top) / r.height) * 7).toFixed(2) + 'deg');
    });
    c.addEventListener('pointerleave', () => { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); });
  });
  document.querySelectorAll('main .btn').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      if (!fino.matches || html.classList.contains('calmo')) return;
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      b.style.translate = `${(x * 10).toFixed(1)}px ${(y * 8).toFixed(1)}px`;
    });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
  });

  /* WhatsApp: evento para o GTM quando ele existir */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="wa.me"],a[href^="tel:"]');
    if (!a) return;
    (window.dataLayer = window.dataLayer || []).push({ event: a.href.includes('wa.me') ? 'clique_whatsapp' : 'clique_telefone', local: a.dataset.local || 'site' });
  });
})();
