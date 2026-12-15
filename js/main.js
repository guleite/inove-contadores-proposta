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
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a, button', nav).forEach(el => el.addEventListener('click', () => setMenu(false)));

  /* ---------- hero: entrada orquestrada ---------- */
  const entries = $$('.entries li');
  const start = () => {
    document.body.classList.add('is-ready');
    entries.forEach((li, i) => setTimeout(() => li.classList.add('is-done'), reduce ? 0 : 1500 + 380 * i));
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else addEventListener('load', start);

  /* ---------- sinais de alerta ---------- */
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
  const COLORS = ['#C9A86A', '#C9A86A', '#C9A86A', '#D9822B', '#D9822B', '#C2392F', '#C2392F'];
  const updateSigns = () => {
    const n = checks.filter(c => c.checked).length;
    signCount.textContent = n;
    verdict.textContent = VERDICTS[n];
    bar.style.width = (n / 6 * 100) + '%';
    bar.style.backgroundColor = COLORS[n];
  };
  checks.forEach(c => c.addEventListener('change', updateSigns));

  /* ---------- entradas suaves na rolagem ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const groups = [
      '.sec-head', '.signs__intro > h2', '.signs__intro > p', '.signs__panel',
      '.book__cols', '.book .row', '.book__total', '.tabs', '.folders',
      '.agenda__copy', '.dial-wrap', '.switch__top .sec-head', '.steps li',
      '.paper', '.faq__list details', '.close__in > *', '.foot__grid > div'
    ];
    const imgs = ['.signs__img', '.switch__img', '.letter__img'];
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
      const i = sibs.indexOf(el);
      el.style.setProperty('--d', Math.min(i, 6) * 0.08 + 's');
      el.classList.add('rv');
      ro.observe(el);
    }));
    imgs.forEach(sel => $$(sel).forEach(el => {
      const box = el.tagName === 'IMG' ? el.parentElement : el;
      box.classList.add('rv-img');
      ro.observe(box);
    }));
  }

  /* ---------- livro-razão ---------- */
  $$('.row').forEach(row => {
    const b = $('.row__btn', row);
    b.addEventListener('click', () => {
      const open = !row.classList.contains('is-open');
      row.classList.toggle('is-open', open);
      b.setAttribute('aria-expanded', open);
    });
  });

  /* ---------- fichário ---------- */
  const tabs = $$('[role="tab"]');
  const selectTab = (tab) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      const p = document.getElementById(t.getAttribute('aria-controls'));
      p.hidden = !on;
      p.classList.toggle('is-in', on);
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(t));
    t.addEventListener('keydown', e => {
      const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!dir) return;
      const n = tabs[(i + dir + tabs.length) % tabs.length];
      selectTab(n); n.focus();
    });
  });

  /* ---------- agenda fiscal ---------- */
  const AGENDA = {
    mei: {
      annual: 'DASN-SIMEI, a declaração anual do MEI, até 31 de maio.',
      days: [
        { d: 2, label: 'Dia 2', items: ['Você envia as notas do mês pela área do cliente'] },
        { d: 12, label: 'Dia 12', items: ['A Inove manda a guia do DAS-MEI no seu WhatsApp'] },
        { d: 20, label: 'Dia 20', items: ['DAS-MEI: INSS e ISS ou ICMS em guia única', 'Relatório mensal de receitas conferido'] }
      ]
    },
    simples: {
      annual: 'DEFIS até 31 de março e informe de rendimentos dos sócios.',
      days: [
        { d: 2, label: 'Dia 2', items: ['Você envia extratos e notas pela área do cliente'] },
        { d: 6, label: '5º dia útil', items: ['Pagamento dos salários da equipe'] },
        { d: 12, label: 'Dia 12', items: ['Guias conferidas chegam no seu WhatsApp'] },
        { d: 20, label: 'Dia 20', items: ['DAS do Simples Nacional', 'FGTS Digital', 'INSS da folha (DCTFWeb)'] }
      ]
    },
    presumido: {
      annual: 'ECD e ECF no meio do ano, entregues pela Inove.',
      days: [
        { d: 2, label: 'Dia 2', items: ['Você envia extratos e notas pela área do cliente'] },
        { d: 6, label: '5º dia útil', items: ['Pagamento dos salários da equipe'] },
        { d: 15, label: 'Dia 15', items: ['EFD-Reinf transmitida'] },
        { d: 20, label: 'Dia 20', items: ['INSS da folha (DCTFWeb)', 'FGTS Digital', 'IRRF retido'] },
        { d: 25, label: 'Dia 25', items: ['PIS e COFINS'] },
        { d: 30, label: 'Último dia útil', items: ['IRPJ e CSLL, ao fechar cada trimestre'] }
      ]
    }
  };
  const NS = 'http://www.w3.org/2000/svg';
  const ticksG = $('#dialTicks');
  const hand = $('#dialHand');
  const dayEl = $('#dialDay');
  const listEl = $('#dialList');
  const face = $('.dial__face');
  const chips = $('#dayChips');
  const ang = (d) => ((d - 1) / 31) * 360;
  const polar = (r, a) => { const rad = (a - 90) * Math.PI / 180; return [200 + r * Math.cos(rad), 200 + r * Math.sin(rad)]; };

  for (let d = 1; d <= 31; d++) {
    const major = d === 1 || d % 5 === 0;
    const [x1, y1] = polar(major ? 156 : 162, ang(d));
    const [x2, y2] = polar(172, ang(d));
    const l = document.createElementNS(NS, 'line');
    Object.entries({ x1, y1, x2, y2 }).forEach(([k, v]) => l.setAttribute(k, v.toFixed(1)));
    l.setAttribute('class', 'dial__tick' + (major ? ' major' : ''));
    ticksG.appendChild(l);
  }
  const dotsG = document.createElementNS(NS, 'g');
  ticksG.after(dotsG);

  let regime = 'simples';
  let handRot = 0;
  let annualEl = document.createElement('p');
  annualEl.className = 'agenda__annual';
  chips.after(annualEl);

  const selectDay = (entry, animate = true) => {
    const target = ang(entry.d);
    let delta = ((target - (handRot % 360)) + 360) % 360;
    handRot += delta;
    hand.style.transform = `rotate(${handRot}deg)`;
    dayEl.textContent = entry.label;
    listEl.innerHTML = entry.items.map(i => `<li>${i}</li>`).join('');
    if (animate) { face.classList.remove('swap'); void face.offsetWidth; face.classList.add('swap'); }
    $$('.dial__dot', dotsG).forEach(c => c.classList.toggle('is-sel', +c.dataset.d === entry.d));
    $$('.dial__ring', dotsG).forEach(c => c.classList.toggle('is-sel', +c.dataset.d === entry.d));
    $$('button', chips).forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === entry.d));
  };

  const renderRegime = () => {
    const data = AGENDA[regime];
    dotsG.innerHTML = '';
    chips.innerHTML = '';
    data.days.forEach(entry => {
      const [cx, cy] = polar(186, ang(entry.d));
      const ring = document.createElementNS(NS, 'circle');
      ring.setAttribute('cx', cx); ring.setAttribute('cy', cy); ring.setAttribute('r', 17);
      ring.setAttribute('class', 'dial__ring'); ring.dataset.d = entry.d;
      const dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('cx', cx); dot.setAttribute('cy', cy); dot.setAttribute('r', 10);
      dot.setAttribute('class', 'dial__dot'); dot.dataset.d = entry.d;
      dot.addEventListener('click', () => selectDay(entry));
      dotsG.append(ring, dot);
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = entry.label; b.dataset.d = entry.d;
      b.addEventListener('click', () => selectDay(entry));
      chips.appendChild(b);
    });
    annualEl.innerHTML = `<b>No ano:</b> ${data.annual}`;
    selectDay(data.days.find(e => e.d === 20) || data.days[0]);
  };
  $$('[data-regime]').forEach(b => b.addEventListener('click', () => {
    regime = b.dataset.regime;
    $$('[data-regime]').forEach(x => x.setAttribute('aria-checked', x === b));
    renderRegime();
  }));
  renderRegime();

  /* ---------- assinatura da carta ---------- */
  const signPaths = $$('#sign path');
  signPaths.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = reduce ? 0 : L; });
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      signPaths.forEach((p, i) => { p.style.transition = `stroke-dashoffset ${i ? .7 : 2.2}s ${i ? 2.1 : .1}s cubic-bezier(.45,.1,.3,1)`; p.style.strokeDashoffset = 0; });
      io.disconnect();
    }), { threshold: .6 });
    io.observe($('#sign'));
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
    qEl.textContent = s.q;
    backBtn.hidden = nextOpen(step - 1, -1) < 0;
    optsEl.style.animation = 'none'; void optsEl.offsetWidth; optsEl.style.animation = '';
    if (s.type === 'contact') {
      optsEl.innerHTML = `
        <div class="field"><label for="fNome">Seu nome</label><input id="fNome" autocomplete="name" placeholder="Como podemos te chamar?" value="${answers.nome || ''}"></div>
        <div class="field"><label for="fWa">Seu WhatsApp</label><input id="fWa" inputmode="tel" autocomplete="tel" placeholder="(61) 99999-9999" value="${answers.whats || ''}"><p class="err" id="fErr" role="alert"></p></div>
        <button class="btn btn--wa form__send" id="fSend" type="button"><svg><use href="#i-wa"/></svg>Conferir e enviar</button>`;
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
  $$('[data-preset]').forEach(b => b.addEventListener('click', () => openModal(JSON.parse(b.dataset.preset))));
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
