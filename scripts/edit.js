const $ = (s) => document.querySelector(s);
const data = await (await fetch('/profile')).json();
const career = await (await fetch('/career')).json();
$('h1').textContent = data.name + ' · Content editor';
function field(container, obj, k, choices) {
  const label = document.createElement('label');
  const input = document.createElement(choices ? 'select' : 'textarea');
  if (choices) for (const name of choices) input.add(new Option(name, name));
  else {
    input.cols = 38;
    input.rows = 3;
  }
  label.textContent = k + ' ';
  label.append(document.createElement('br'), input);
  input.value = obj[k] || '';
  input.oninput = () => (obj[k] = input.value);
  container.append(label, document.createElement('br'));
}
for (const k of ['bio', 'role', 'availability', 'goal', 'degree', 'skills'])
  field($('#fields'), data, k);
for (const [name] of data.projects) field($('#fields'), data.descriptions, name);
async function save(path, body) {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  $('[role=status]').textContent = res.ok
    ? 'Saved locally.'
    : 'Complete all required fields. Use HTTPS for source links.';
}
$('form').onsubmit = (e) => {
  e.preventDefault();
  save('/profile', data);
};
function render() {
  $('section').replaceChildren();
  for (const item of career.entries) {
    const node = document.createElement('fieldset');
    field(node, item, 'category', [
      'Internship',
      'Employment',
      'Publication',
      'Event',
      'Testimonial',
      'Impact',
      'Open source',
      'Project',
      'Achievement',
    ]);
    for (const key of ['title', 'date', 'description', 'url']) field(node, item, key);
    const remove = document.createElement('button');
    remove.textContent = 'Remove from draft';
    remove.onclick = () => {
      career.entries = career.entries.filter((e) => e !== item);
      render();
    };
    node.append(remove);
    $('section').append(node);
  }
}
$('#add').onclick = () => {
  career.entries.push({ category: 'Project', title: '', description: '', url: '', date: '' });
  render();
};
$('#save').onclick = () => save('/career', career);
render();
