export function setupDemo() {
  const $ = (id) => document.getElementById(id);
  $('cloud').onclick = () => {
    $('wish').hidden = !$('wish').hidden;
    $('cloud').closest('.sky').classList.toggle('lit', !$('wish').hidden);
  };
  function chart() {
    const rate = Number($('volume').value),
      cap = Number($('capacity').value);
    $('rate').value = rate;
    $('cap').value = cap;
    $('chart').replaceChildren();
    for (const [name, value] of [
      ['Received', rate],
      ['Processed', Math.min(rate, cap)],
      ['Queued', Math.max(0, rate - cap)],
    ]) {
      const row = document.createElement('p');
      row.textContent = name + ' · ' + (value * 60).toLocaleString();
      const bar = document.createElement('meter');
      bar.max = rate;
      bar.value = value;
      row.append(bar);
      $('chart').append(row);
    }
  }
  $('volume').oninput = $('capacity').oninput = chart;
  chart();
  const services = [...document.querySelectorAll('.cloud-services button')];
  const stages = [
    'API Gateway routes the incoming request to a backend service.',
    'The backend publishes an event. Pub/Sub buffers it for a subscriber.',
    'A pipeline writes the event to BigQuery so SQL can group it with other records.',
  ];
  services.forEach((button, index) => {
    button.onclick = () => {
      services.forEach((node) => node.setAttribute('aria-pressed', String(button === node)));
      $('service').textContent = stages[index];
    };
  });
  const controls = [35, 42, 56, 45, 69, 78].map((value, index) => {
    const label = document.createElement('label');
    label.textContent = 'Minute ' + (index + 1);
    const output = document.createElement('output');
    const input = document.createElement('input');
    Object.assign(input, { type: 'range', min: 0, max: 120, value });
    label.append(output, input);
    $('samples').append(label);
    input.oninput = fit;
    return { input, output };
  });
  function fit() {
    const values = controls.map(({ input, output }) => {
      output.value = input.value;
      return Number(input.value);
    });
    // Ordinary least squares with evenly spaced sample times, indexed from zero.
    const center = (values.length - 1) / 2;
    const mean = values.reduce((sum, y) => sum + y, 0) / values.length;
    const slope =
      values.reduce((sum, y, x) => sum + (x - center) * (y - mean), 0) /
      values.reduce((sum, _, x) => sum + (x - center) ** 2, 0);
    const predict = (x) => mean + slope * (x - center);
    const estimate = predict(values.length);
    const lower = Math.min(0, predict(0), estimate);
    const scale = 148 / (Math.max(120, predict(0), estimate) - lower);
    const height = (y) => 164 - (y - lower) * scale;
    $('actual').setAttribute('points', values.map((y, x) => 20 + x * 51 + ',' + height(y)).join(' '));
    $('trend').setAttribute('d', 'M20 ' + height(predict(0)) + ' L326 ' + height(estimate));
    $('predicted').setAttribute('cx', 326);
    $('predicted').setAttribute('cy', height(estimate));
    $('estimate').textContent =
      'Minute 7 · ' +
      Math.max(0, Math.round(estimate)) +
      ' requests per second' +
      (estimate < 0 ? ' (negative estimates shown as zero)' : '');
  }
  fit();
}
