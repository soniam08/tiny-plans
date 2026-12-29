export const labels = { food: 'Comer', activity: 'Hacer algo' };
export const presets = [
    { id: 'demo-1', kind: 'food', title: 'Café y una tarta para compartir' },
    { id: 'demo-2', kind: 'food', title: 'Tapas en un sitio que no hayamos probado' },
    { id: 'demo-3', kind: 'food', title: 'Pícnic con algo rico de la panadería' },
    { id: 'demo-4', kind: 'activity', title: 'Paseo por La Laguna sin mirar el reloj' },
    { id: 'demo-5', kind: 'activity', title: 'Ver el atardecer junto al mar' },
    { id: 'demo-6', kind: 'activity', title: 'Librería y buscar un libro para la otra persona' },
  ];

export const key='plan-al-azar-v1';
export const validKind = value => value === 'food' || value === 'activity';
export const safeLink = value => {
  if (typeof value !== 'string' || !value) return '';
  try {
    const url = new URL(value);
    return ['https:','http:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
};

export function readIdeas(storage) {
  try {
    const saved=JSON.parse(storage.getItem(key));
    if (Array.isArray(saved)) return saved.filter(x => x && typeof x.id === 'string' && typeof x.title === 'string' && x.title.trim() && validKind(x.kind)).map(x => ({
      id: x.id, title: x.title.trim().slice(0, 70), kind: x.kind, link: safeLink(x.link),
    }));
  } catch {}
  return [...presets];
}

export function pickIdea(ideas,kind,previousId,random=Math.random) {
  const pool=ideas.filter(idea=>idea.kind===kind);
  const preferred=pool.filter(idea=>idea.id!==previousId);
  // Malformed legacy data can repeat identifiers; retain valid choices.
  const candidates=pool.length>1&&preferred.length?preferred:pool;
  return candidates[Math.floor(random()*candidates.length)];
}
