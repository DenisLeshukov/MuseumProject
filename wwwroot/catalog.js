import {api, el, notice} from './shared.js';
import {illustrate} from './illustrations.js';
const get = id => document.getElementById(id);
const form = get('filters'), search = get('search'), category = get('category');
const results = get('results'), count = get('count');
illustrate(document.querySelector('.facade'), 'facade');
async function setup() {
  try {
    const [config, categories] = await Promise.all([api('config'), api('categories')]);
    get('city').textContent = config.city;
    document.title = config.city + ' — Музеи города';
    category.replaceChildren(new Option('Все категории', ''), ...categories.map(c => new Option(c.name, c.id)));
    get('setupError').replaceChildren();
  } catch {
    notice(get('setupError'), 'Не удалось загрузить настройки каталога.', 'Повторить', setup);
  }
}
function card(museum) {
  const item = el('article', null, 'card');
  const poster = el('canvas');
  poster.setAttribute('aria-hidden', 'true');
  illustrate(poster, ['stone','modern','city'][Math.abs(museum.id - 1) % 3]);
  const body = el('div', null, 'card-body');
  const link = el('a', 'Подробнее');
  link.href = '/museum.html?id=' + encodeURIComponent(museum.id);
  link.setAttribute('aria-label', 'Подробнее о музее «' + museum.name + '»');
  body.append(el('p', museum.address, 'address'), el('h3', museum.name), el('p', museum.description), link);
  item.append(poster, body);
  return item;
}

let active, timer;
function update(delay = 0) {
  clearTimeout(timer);
  active?.abort();
  const controller = active = new AbortController();
  timer = setTimeout(async () => {
    const params = new URLSearchParams();
    if (search.value.trim()) params.set('search', search.value.trim());
    if (category.value) params.set('categoryId', category.value);
    count.textContent = 'Идёт поиск…';
    try {
      const museums = await api('museums?' + params, controller.signal);
      if (controller.signal.aborted) return;
      count.textContent = 'Найдено музеев: ' + museums.length;
      results.replaceChildren(...museums.map(card));
      if (!museums.length) notice(results, 'Музеи не найдены', 'Сбросить фильтры', () => form.reset());
    } catch {
      if (controller.signal.aborted) return;
      count.textContent = '';
      notice(results, 'Не удалось загрузить музеи.', 'Повторить', () => update());
    }
  }, delay);
}
search.oninput = () => update(180);
category.onchange = () => update();
form.onreset = () => update();
form.onsubmit = event => { event.preventDefault(); update(); };
setup();
update();
