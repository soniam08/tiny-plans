(() => {
  'use strict';
  const labels = { food: 'Comer', activity: 'Hacer algo' };
  const presets = [
    { id: 'demo-1', kind: 'food', title: 'Café y una tarta para compartir' },
    { id: 'demo-2', kind: 'food', title: 'Tapas en un sitio que no hayamos probado' },
    { id: 'demo-3', kind: 'food', title: 'Pícnic con algo rico de la panadería' },
    { id: 'demo-4', kind: 'activity', title: 'Paseo por La Laguna sin mirar el reloj' },
    { id: 'demo-5', kind: 'activity', title: 'Ver el atardecer junto al mar' },
    { id: 'demo-6', kind: 'activity', title: 'Librería y buscar un libro para la otra persona' },
  ];
  const byId = id => document.getElementById(id);
  const fields = { form: byId('new-idea'), title: byId('idea-title'), kind: byId('idea-kind'), link: byId('idea-url'), notice: byId('form-message') };
  const result = byId('result');
  const draw = byId('draw');
  const list = byId('idea-list');
  const state = document.querySelector('.machine');
  const turn = state.querySelector('.machine-turn');
  const globe = state.querySelector('.poster-balls');
  const idleFallback = state.querySelector('.machine-fallback');
  const useFallbackFrame = () => {
    if (idleFallback.naturalWidth) state.classList.add('fallback-frame-ready');
  };
  if (idleFallback.complete) useFallbackFrame();
  else idleFallback.addEventListener('load', useFallbackFrame, { once: true });
  const spinTime = 1260;
  state.style.setProperty('--spin-time', spinTime + 'ms');
  let busy = false;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const last = {};
  const colors = [
    [0,.83,1.00], [-12,.87,1.01], [157,.72,.99], [-48,.64,.99],
    [70,.60,1.01], [24,.86,1.04], [-24,.78,1.02], [58,.54,1.02],
  ];
  const seats = [[31.55,48.39],[40.42,51.47],[52.16,49.11],[38.19,46.11],[50.61,47.62],[58.48,46.02],[38.02,40.64],[49.38,41.64]];
  const capsules = colors.map(([hue,chroma,light], i) => {
    const node = document.createElement('i');
    node.className = 'moving-ball';
    node.style.setProperty('--capsule-hue', hue+'deg');
    node.style.setProperty('--capsule-chroma', chroma);
    node.style.setProperty('--capsule-light', light);
    globe.append(node);
    return { node, seat: i, spin: [-28,17,14,-20,12,-15,21,6][i] };
  });
  const paintBall = (ball, x, y, angle, depth) => {
    ball.node.style.left = x + '%';
    ball.node.style.top = y + '%';
    ball.node.style.zIndex = String(Math.floor(depth));
    ball.node.style.transform = 'translate(-50%, -50%) rotate(' + angle + 'deg)';
  };
  capsules.forEach((ball,i) => paintBall(ball,...seats[i],ball.spin,Math.floor(seats[i][1])));
  function shuffleCapsules(atRest) {
    const previous = capsules.map(b => b.seat);
    const shift = 1 + Math.floor(Math.random() * (capsules.length - 1));
    const routes = capsules.map((b,i) => ({ ball:b, start:seats[b.seat], to:previous[(i+shift)%previous.length], turn:b.spin }));
    routes.forEach(({ball,to}) => { ball.seat = to; });
    const commit = () => routes.forEach(({ball,to,turn},i) => {
      ball.spin = turn + ((i%2 ? 110 : -140) + 35*i);
      paintBall(ball,...seats[to],ball.spin,Math.floor(seats[to][1]));
    });
    if (atRest) { commit(); return; }
    const startAt=performance.now();
    const mix=(a,b,t)=>a+(b-a)*t;
    const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
    const smooth=x=>x*x*(3-2*x);
    function frame(stamp) {
      const t=clamp((stamp-startAt)/spinTime,0,1);
      const envelope=Math.sin(Math.PI*t)**1.18;
      routes.forEach(({ball,start,to,turn},i)=>{
        const [tx,ty]=seats[to];
        const beat=t*2*Math.PI+i*1.14;
        const going=smooth(t);
        const x=clamp(mix(start[0],tx,going)+Math.sin(beat)*5.2*envelope,29,60);
        const y=clamp(mix(start[1],ty,going)-Math.abs(Math.sin(beat+.65))*(7.5+i%3)*envelope,33,52);
        paintBall(ball,x,y,turn+((i%2 ? 110 : -140)+35*i)*going+envelope*44*Math.sin(beat), y+(i%3)*.65);
      });
      if(t<1)requestAnimationFrame(frame);
      else commit();
    }
    requestAnimationFrame(frame);
  }
  const key = 'plan-al-azar-v1';
  const validKind = value => value === 'food' || value === 'activity';
  const safeLink = value => {
    if (typeof value !== 'string' || !value) return '';
    try {
      const url = new URL(value);
      return ['https:','http:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
    } catch { return ''; }
  };
  let ideas = [...presets];
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) ideas = saved.filter(x => x && typeof x.id === 'string' && typeof x.title === 'string' && x.title.trim() && validKind(x.kind)).map(x => ({
      id: x.id, title: x.title.trim().slice(0, 70), kind: x.kind, link: safeLink(x.link),
    }));
  } catch {}
  const addText = (tag, text) => { const node = document.createElement(tag); node.textContent = text; return node; };
  function showIdeas() {
    list.replaceChildren();
    if (!ideas.length) { list.append(addText('li', 'Aún no hay ideas en la máquina.')); return; }
    for (const idea of ideas) {
      const li = document.createElement('li');
      const name = document.createElement('div');
      name.append(addText('strong', idea.title), addText('small', labels[idea.kind]));
      const remove = addText('button', 'Quitar');
      remove.className = 'quiet';
      remove.type = 'button';
      remove.setAttribute('aria-label', 'Quitar ' + idea.title);
      remove.addEventListener('click', () => {
        ideas = ideas.filter(i => i.id !== idea.id);
        fields.notice.textContent = 'Idea quitada.';
        save();
        (list.querySelector('button') ?? byId('restore')).focus();
      });
      li.append(name, remove);
      list.append(li);
    }
  }
  function save() {
    try { localStorage.setItem(key, JSON.stringify(ideas)); }
    catch { fields.notice.textContent += ' Solo se conservará en esta sesión.'; }
    showIdeas();
  }
  fields.form.addEventListener('submit', event => {
    event.preventDefault();
    const title = fields.title.value.trim();
    const kind = fields.kind.value;
    const link = safeLink(fields.link.value.trim());
    if (!title || !validKind(kind)) { fields.notice.textContent = 'Escribe el nombre del plan.'; fields.title.focus(); return; }
    if (!link && fields.link.value.trim()) { fields.notice.textContent = 'Usa un enlace que empiece por https:// o http://.'; fields.link.focus(); return; }
    const id = globalThis.crypto?.randomUUID?.() ?? (Date.now() + '-' + Math.random());
    ideas.push({ id, title, kind, link });
    fields.form.reset();
    fields.notice.textContent = 'Idea añadida a la máquina.';
    save();
    fields.title.focus();
  });
  byId('restore').addEventListener('click', () => {
    const missing = presets.filter(p => !ideas.some(i => i.id === p.id));
    if (!missing.length) { fields.notice.textContent = 'Ya están todas las ideas de ejemplo.'; return; }
    ideas.push(...missing);
    fields.notice.textContent = 'Ideas de ejemplo recuperadas.';
    save();
  });
  function pick(kind) {
    const pool = ideas.filter(idea => idea.kind === kind);
    const candidates = pool.length > 1 ? pool.filter(idea => idea.id !== last[kind]) : pool;
    const choice = candidates[Math.floor(Math.random() * candidates.length)];
    if (choice) last[kind] = choice.id;
    return choice;
  }
  function showResult(selection) {
    const fragment = document.createDocumentFragment();
    for (const idea of selection) {
      const line = document.createElement('p');
      line.append(addText('strong', labels[idea.kind] + ': '));
      if (idea.link) {
        const link = addText('a', idea.title);
        link.href = idea.link;
        link.rel = 'noopener noreferrer';
        link.target = '_blank';
        line.append(link);
      } else {
        line.append(document.createTextNode(idea.title));
      }
      fragment.append(line);
    }
    result.replaceChildren(fragment);
    state.dataset.state = 'ready';
    busy = false;
    draw.setAttribute('aria-disabled','false');
    turn.setAttribute('aria-disabled','false');
    draw.textContent = 'Sacar otra cápsula';
  }
  function spinMachine() {
    if (busy) return;
    const current = document.querySelector('input[name=category]:checked').value;
    const kinds = current === 'both' ? ['food', 'activity'] : [current];
    const missing = kinds.find(kind => !ideas.some(idea => idea.kind === kind));
    if (missing) {
      result.replaceChildren(addText('p', 'Añade alguna idea de «' + labels[missing] + '» para poder sacar una cápsula.'));
      state.dataset.state = '';
      return;
    }
    const chosen = kinds.map(pick);
    busy = true;
    draw.setAttribute('aria-disabled','true');
    turn.setAttribute('aria-disabled','true');
    state.dataset.state = 'spinning';
    const atRest=reduced.matches;
    shuffleCapsules(atRest);
    if (atRest) showResult(chosen);
    else {
      result.replaceChildren(addText('p', 'Mezclando las cápsulas…'));
      setTimeout(() => showResult(chosen), spinTime);
    }
  }
  draw.addEventListener('click', spinMachine);
  turn.addEventListener('click', spinMachine);
  showIdeas();
})();
