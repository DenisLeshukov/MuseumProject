export async function api(path, signal) {
  const response = await fetch('/api/' + path, {signal});
  if (!response.ok) throw Object.assign(new Error('Ошибка загрузки'), {status: response.status});
  return response.json();
}

export function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}

export function notice(root, message, action, callback) {
  const box = el('div', null, 'notice');
  box.setAttribute('role', 'status');
  box.append(el('p', message));
  if (action) {
    const button = el('button', action);
    button.type = 'button';
    button.onclick = callback;
    box.append(button);
  }
  root.replaceChildren(box);
}

export function group(title) {
  const section = el('section', null, 'group');
  section.append(el('h2', title));
  return section;
}
