(() => {
  'use strict';
  const WA_NUMBER = '556181878262';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- topo e menu ---------- */
  const top = $('#top');
  const onScrollTop = () => top.classList.toggle('is-scrolled', scrollY > 20);
  addEventListener('scroll', onScrollTop, { passive: true });
  onScrollTop();

  const burger = $('#burger');
  const nav = $('#nav');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('lock', open);
    top.classList.toggle('menu-open', open);
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a, button', nav).forEach(el => el.addEventListener('click', () => setMenu(false)));

  /* ---------- entrada da hero ---------- */
  const ready = () => document.body.classList.add('is-ready');
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ready); else addEventListener('load', ready);
  setTimeout(ready, 1500);

  /* ---------- diagnóstico ---------- */
  const checks = $$('.check input');
  const signCount = $('#signCount');
  const verdict = $('#signVerdict');
  const bar = $('#signBar');
  const VERDICTS = [
    'Marque o que acontece com você.',
    'Um sinal já merece atenção: pequenos atrasos viram multa.',
    'Dois sinais. Vale uma conversa sem compromisso.',
    'Três sinais: você paga por um serviço que não te acompanha.',
    'Quatro sinais. Seu contador está custando caro.',
    'Cinco sinais. Está na hora de trocar.',
    'Todos os sinais. A Inove faz a transição por você.'
  ];
  const COLORS = ['#C9A05A', '#C9A05A', '#C9A05A', '#B9792F', '#B9792F', '#9C4A2C', '#9C4A2C'];
  checks.forEach(c => c.addEventListener('change', () => {
    const n = checks.filter(x => x.checked).length;
    signCount.textContent = n;
    verdict.textContent = VERDICTS[n];
    bar.style.width = (n / 6 * 100) + '%';
    bar.style.backgroundColor = COLORS[n];
  }));

  /* ---------- carrossel de serviços ---------- */
  const track = $('#track');
  const prev = $('#prevCard');
  const next = $('#nextCard');
  const step1 = () => { const c = $('.card', track); return c ? c.getBoundingClientRect().width + 20 : 300; };
  const syncArrows = () => {
    prev.disabled = track.scrollLeft < 8;
    next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
  };
  prev.addEventListener('click', () => track.scrollBy({ left: -step1() }));
  next.addEventListener('click', () => track.scrollBy({ left: step1() }));
  track.addEventListener('scroll', syncArrows, { passive: true });
  addEventListener('resize', syncArrows);
  syncArrows();

  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine) {
    const drag = $('#drag');
    let down = false, moved = false, sx = 0, sl = 0;
    track.addEventListener('pointerenter', () => drag.classList.add('is-on'));
    track.addEventListener('pointerleave', () => { drag.classList.remove('is-on'); end(); });
    track.addEventListener('pointermove', e => {
      drag.style.left = e.clientX + 'px';
      drag.style.top = e.clientY + 'px';
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 5) { moved = true; track.classList.add('is-drag'); }
      if (moved) track.scrollLeft = sl - dx;
    });
    track.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('button')) return;
      down = true; moved = false; sx = e.clientX; sl = track.scrollLeft;
    });
    const end = () => {
      if (!down) return;
      down = false;
      if (moved) {
        const w = step1();
        const target = Math.round(track.scrollLeft / w) * w;
        track.classList.remove('is-drag');
        track.scrollTo({ left: target });
      }
    };
    addEventListener('pointerup', end);
    $$('.card__go', track).forEach(b => {
      b.addEventListener('pointerenter', () => drag.classList.remove('is-on'));
      b.addEventListener('pointerleave', () => drag.classList.add('is-on'));
    });
  }

  /* ---------- agenda fiscal ---------- */
  const AGENDA = {
    mei: [
      ['DAS-MEI (INSS e ISS ou ICMS)', 'Mensal', 'Dia 20'],
      ['Relatório mensal de receitas', 'Mensal', 'Dia 20'],
      ['DASN-SIMEI, declaração anual', 'Anual', '31 de maio']
    ],
    simples: [
      ['DAS do Simples Nacional', 'Mensal', 'Dia 20'],
      ['FGTS Digital', 'Mensal', 'Dia 20'],
      ['INSS da folha (DCTFWeb)', 'Mensal', 'Dia 20'],
      ['DEFIS, declaração anual', 'Anual', '31 de março'],
      ['13º salário, segunda parcela', 'Anual', '20 de dezembro']
    ],
    presumido: [
      ['EFD-Reinf', 'Mensal', 'Dia 15'],
      ['INSS (DCTFWeb), FGTS e IRRF', 'Mensal', 'Dia 20'],
      ['PIS e COFINS', 'Mensal', 'Dia 25'],
      ['IRPJ e CSLL', 'Trimestral', 'Fim do mês seguinte'],
      ['ECD e ECF', 'Anual', 'Junho e julho']
    ]
  };
  const REGIME_NAME = { mei: 'Sou MEI', simples: 'Tenho empresa (ME, EPP ou LTDA)', presumido: 'Tenho empresa (ME, EPP ou LTDA)' };
  const rowsEl = $('#agendaRows');
  const renderAgenda = (reg) => {
    rowsEl.innerHTML = AGENDA[reg].map((r, i) => `
      <div class="trow" role="row" style="--d:${(i * 0.06).toFixed(2)}s">
        <span class="trow__name" role="cell">${r[0]}</span>
        <span class="trow__freq" role="cell">${r[1]}</span>
        <span class="trow__date" role="cell">${r[2]}</span>
        <button class="trow__go" role="cell" aria-label="Falar com um contador sobre ${r[0]}"><svg><use href="#i-arrow"/></svg></button>
      </div>`).join('');
    $$('.trow__go', rowsEl).forEach(b => b.addEventListener('click', () => openModal({ perfil: REGIME_NAME[reg] })));
  };
  $$('[data-regime]').forEach(b => b.addEventListener('click', () => {
    $$('[data-regime]').forEach(x => x.setAttribute('aria-checked', x === b));
    renderAgenda(b.dataset.regime);
  }));
  renderAgenda('simples');

  /* ---------- entradas suaves na rolagem ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const groups = [
      '.about__grid > *', '.services__head > *', '.card', '.signs__intro > *', '.check',
      '.head-row > *', '.niche', '.steps li', '.table', '.faq__grid > div:first-child > *',
      '.faq__list details', '.close__in > *', '.foot__grid > div'
    ];
    const imgs = ['.about__media'];
    const ro = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      ro.unobserve(e.target);
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    const seen = new Set();
    groups.forEach(sel => $$(sel).forEach(el => {
      if (seen.has(el)) return;
      seen.add(el);
      const sibs = [...el.parentElement.children].filter(c => c.matches(sel));
      el.style.setProperty('--d', Math.min(sibs.indexOf(el), 6) * 0.08 + 's');
      el.classList.add('rv');
      ro.observe(el);
    }));
    imgs.forEach(sel => $$(sel).forEach(el => { el.classList.add('rv-img'); ro.observe(el); }));
  }

  /* ---------- formulário em forma de comprovante ---------- */
  const STEPS = [
    { key: 'perfil', label: 'Perfil', q: 'Para começar, quem é você?', opts: ['Sou MEI', 'Tenho empresa (ME, EPP ou LTDA)', 'Sou profissional liberal', 'Pessoa física', 'Ainda vou abrir minha empresa'] },
    { key: 'precisa', label: 'Precisa de', q: 'Do que você precisa agora?', opts: ['Abrir empresa', 'Trocar de contador', 'Revisão tributária', 'Folha e assessoria trabalhista', 'Regularizar pendências', 'Imposto de renda', 'Consultoria financeira'] },
    { key: 'ramo', label: 'Ramo', q: 'Qual é o seu ramo de atuação?', opts: ['Saúde (médicos e clínicas)', 'Startup e tecnologia', 'Prestação de serviços', 'Construção civil', 'Comércio', 'Academia e bem-estar', 'Outro ramo'] },
    { key: 'fat', label: 'Faturamento mensal', q: 'Quanto você fatura por mês, em média?', opts: ['Ainda não faturo', 'Até R$ 6.750', 'De R$ 6.750 a R$ 30 mil', 'De R$ 30 mil a R$ 100 mil', 'Acima de R$ 100 mil'] },
    { key: 'quando', label: 'Quer começar', q: 'Para quando você quer resolver isso?', opts: ['Esta semana', 'Ainda este mês', 'Nos próximos 3 meses', 'Só estou pesquisando'] },
    { key: 'contato', q: 'Por último: como falamos com você?', type: 'contact' }
  ];
  const modal = $('#modal');
  const formEl = $('#form');
  const doneEl = $('#done');
  const countEl = $('#formCount');
  const qEl = $('#formTitle');
  const optsEl = $('#formOpts');
  const backBtn = $('#formBack');
  const progEl = $('#formProg');
  const linesEl = $('#lines');
  const stamp = $('#stamp');
  const ticketEl = $('#ticketNo');
  const waAgain = $('#waAgain');
  let step = 0;
  let answers = {};
  let lastFocus = null;
  let busy = false;
  let preset = new Set();
  const nextOpen = (i, dir = 1) => { while (STEPS[i] && preset.has(STEPS[i].key)) i += dir; return i; };
  const visible = () => STEPS.filter(x => !preset.has(x.key));

  const newTicket = () => (ticketEl.textContent = String(Math.floor(1000 + Math.random() * 9000)) + '/26');

  const renderLines = (animateLast) => {
    const done = STEPS.filter(s => answers[s.key] && s.label);
    if (!done.length) { linesEl.innerHTML = '<li class="empty">Suas respostas aparecem aqui, como num comprovante.</li>'; return; }
    linesEl.innerHTML = done.map((s, i) => `<li${!animateLast || i < done.length - 1 ? ' style="animation:none"' : ''}><span>${s.label}</span><b>${answers[s.key]}</b></li>`).join('');
  };

  const renderStep = () => {
    const s = STEPS[step];
    const vis = visible();
    countEl.textContent = `Pergunta ${vis.indexOf(s) + 1} de ${vis.length}`;
    progEl.style.width = ((vis.indexOf(s) + 1) / vis.length * 100) + '%';
    qEl.textContent = s.q;
    backBtn.hidden = nextOpen(step - 1, -1) < 0;
    optsEl.style.animation = 'none'; void optsEl.offsetWidth; optsEl.style.animation = '';
    if (s.type === 'contact') {
      optsEl.innerHTML = `
        <div class="field"><label for="fNome">Seu nome</label><input id="fNome" autocomplete="name" placeholder="Como podemos te chamar?" value="${answers.nome || ''}"></div>
        <div class="field"><label for="fWa">Seu WhatsApp</label><input id="fWa" inputmode="tel" autocomplete="tel" placeholder="(61) 99999-9999" value="${answers.whats || ''}"><p class="err" id="fErr" role="alert"></p></div>
        <button class="pill pill--wa form__send" id="fSend" type="button"><svg><use href="#i-wa"/></svg>Conferir e enviar</button>`;
      const wa = $('#fWa');
      wa.addEventListener('input', () => {
        let v = wa.value.replace(/\D/g, '').slice(0, 11);
        if (v.length > 6) v = `(${v.slice(0, 2)}) ${v.slice(2, v.length - 4)}-${v.slice(-4)}`;
        else if (v.length > 2) v = `(${v.slice(0, 2)}) ${v.slice(2)}`;
        else if (v.length) v = `(${v}`;
        wa.value = v;
      });
      [$('#fNome'), wa].forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); }));
      $('#fSend').addEventListener('click', submit);
      setTimeout(() => $('#fNome').focus(), 60);
      return;
    }
    optsEl.innerHTML = s.opts.map((o, i) => `<button type="button" class="opt${answers[s.key] === o ? ' is-picked' : ''}" data-v="${o}"><span class="opt__k">${String.fromCharCode(65 + i)}</span>${o}</button>`).join('');
    $$('.opt', optsEl).forEach(b => b.addEventListener('click', () => pick(b)));
    setTimeout(() => { const f = $('.opt', optsEl); f && f.focus({ preventScroll: true }); }, 60);
  };

  const pick = (b) => {
    if (busy) return;
    busy = true;
    $$('.opt', optsEl).forEach(x => x.classList.toggle('is-picked', x === b));
    answers[STEPS[step].key] = b.dataset.v;
    renderLines(true);
    setTimeout(() => { step = nextOpen(step + 1); busy = false; renderStep(); }, reduce ? 0 : 360);
  };

  const buildMessage = () => [
    `Olá, Inove! Sou ${answers.nome}. Preenchi a ficha nº ${ticketEl.textContent} no site.`,
    '',
    `• Perfil: ${answers.perfil}`,
    `• Preciso de: ${answers.precisa}`,
    `• Ramo: ${answers.ramo}`,
    `• Faturamento mensal: ${answers.fat}`,
    `• Quero começar: ${answers.quando}`,
    `• Meu WhatsApp: ${answers.whats}`
  ].join('\n');

  function submit() {
    const nome = $('#fNome').value.trim();
    const whats = $('#fWa').value.trim();
    const err = $('#fErr');
    if (nome.length < 2) { err.textContent = 'Escreva seu nome para continuarmos.'; $('#fNome').focus(); return; }
    const digits = whats.replace(/\D/g, '');
    if (digits.length < 10) { err.textContent = 'Informe o WhatsApp com DDD, por exemplo (61) 99999-9999.'; $('#fWa').focus(); return; }
    err.textContent = '';
    answers.nome = nome; answers.whats = whats;
    linesEl.insertAdjacentHTML('beforeend', `<li><span>Nome</span><b>${nome.replace(/</g, '&lt;')}</b></li><li><span>WhatsApp</span><b>${whats}</b></li>`);
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(buildMessage())}`;
    waAgain.href = url;
    stamp.classList.add('is-on');
    $('#fSend').disabled = true;
    window.open(url, '_blank', 'noopener');
    setTimeout(() => {
      $('#doneTitle').textContent = `Ficha conferida, ${nome.split(' ')[0]}!`;
      formEl.hidden = true;
      doneEl.hidden = false;
      waAgain.focus();
    }, reduce ? 200 : 1300);
  }

  const reset = (p = {}) => {
    answers = { ...p }; preset = new Set(Object.keys(p)); busy = false;
    step = nextOpen(0);
    stamp.classList.remove('is-on');
    newTicket();
    renderLines(true);
    formEl.hidden = false;
    doneEl.hidden = true;
    renderStep();
  };

  backBtn.addEventListener('click', () => {
    const prev = nextOpen(step - 1, -1);
    if (prev < 0) return;
    step = prev;
    delete answers[STEPS[step].key];
    renderLines(false);
    renderStep();
  });
  $('#redo').addEventListener('click', () => reset());

  const openModal = (p) => {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('lock');
    if (p) reset(p);
    else if (!doneEl.hidden || !Object.keys(answers).length) reset(); else renderStep();
  };
  const closeModal = () => {
    modal.hidden = true;
    document.body.classList.remove('lock');
    lastFocus && lastFocus.focus();
  };
  $$('[data-open-form]').forEach(b => b.addEventListener('click', () => openModal()));
  $$('[data-preset]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); openModal(JSON.parse(b.dataset.preset)); }));
  $$('[data-close]', modal).forEach(b => b.addEventListener('click', closeModal));
  document.addEventListener('keydown', e => {
    if (modal.hidden) return;
    if (e.key === 'Escape') return closeModal();
    const s = STEPS[step];
    if (!formEl.hidden && s && s.opts && /^[a-g]$/i.test(e.key) && !e.ctrlKey && !e.metaKey) {
      const b = $$('.opt', optsEl)[e.key.toUpperCase().charCodeAt(0) - 65];
      if (b) pick(b);
    }
    if (e.key === 'Tab') {
      const f = $$('button:not([disabled]):not([hidden]), a[href], input', modal).filter(el => el.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
})();
