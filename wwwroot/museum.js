import {api, el, notice, group} from './shared.js';
const root = document.querySelector('#museum');
const id = new URLSearchParams(location.search).get('id');
const base = 'museums/' + encodeURIComponent(id);
const formatDate = value => new Intl.DateTimeFormat('ru', {dateStyle:'long'}).format(new Date(value + 'T12:00:00'));

function row(name, details) {
  const article = el('article', null, 'row');
  article.append(el('h3', name));
  for (const text of details.filter(Boolean)) article.append(el('p', text));
  return article;
}

function agenda() {
  const section = group('Мероприятия');
  const label = el('label', 'Дата мероприятия');
  const input = el('input');
  input.type = 'date';
  label.append(input);
  const clear = el('button', 'Все даты');
  clear.onclick = () => { input.value = ''; load(); };
  const filter = el('div', null, 'date-filter');
  filter.append(label, clear);
  const list = el('div');
  list.setAttribute('aria-live', 'polite');
  section.append(filter, list);
  let current;
  async function load() {
    current?.abort();
    const ctrl = current = new AbortController();
    list.textContent = 'Загрузка мероприятий…';
    try {
      const events = await api(base + '/events' + (input.value ? '?date=' + input.value : ''), ctrl.signal);
      if (ctrl.signal.aborted) return;
      list.replaceChildren(...events.map(e => row(e.name, [
        formatDate(e.dateStart) + (e.dateStart === e.dateEnd ? '' : ' — ' + formatDate(e.dateEnd)),
        e.place, e.description, 'Экспонаты: ' + (e.exhibits.map(x => x.name).join(', ') || 'не указаны')
      ])));
      if (!events.length) list.textContent = 'Мероприятий не найдено.';
    } catch {
      if (!ctrl.signal.aborted) notice(list, 'Не удалось загрузить мероприятия.', 'Повторить', load);
    }
  }
  input.onchange = load;
  load();
  return section;
}

async function load() {
  if (!id || !/^-?\d+$/.test(id)) { notice(root, 'Музей не найден.'); return; }
  root.textContent = 'Загрузка музея…';
  try {
    const [m, exhibits] = await Promise.all([api(base), api(base + '/exhibits')]);
    document.title = m.name + ' — Музеи города';
    const title = el('h1', m.name);
    const phone = el('a', m.phone);
    phone.href = 'tel:' + m.phone.replace(/[^\d+]/g, '');
    const contacts = el('div', null, 'contacts');
    contacts.append(el('span', m.address), phone, el('span', 'Директор: ' + m.director));
    const halls = group('Залы'), collection = group('Экспонаты');
    halls.append(...m.halls.map(h => row(h.name, [h.place])));
    collection.append(...exhibits.map(e => row(e.name, [e.hall + ' · ' + e.category, e.description])));
    if (!m.halls.length) halls.append(el('p', 'Залы пока не указаны.'));
    if (!exhibits.length) collection.append(el('p', 'Экспонаты пока не указаны.'));
    root.replaceChildren(title, el('p', m.description, 'intro'), contacts, halls, collection, agenda());
  } catch (error) {
    if (error.status === 404) notice(root, 'Музей не найден.');
    else notice(root, 'Не удалось загрузить музей.', 'Повторить', load);
  }
}
load();
