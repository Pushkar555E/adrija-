export function createScene({ profile: p, h, $, section, link, motion }) {
  const space = $('scene');
  space.className = 'space';
  const worlds = [
    ['AI', '/pages/lab.html#prediction', 'Forecast traffic from six samples.'],
    ['Cloud', '#builder', 'Plan an event pipeline.'],
    ['Data', '#sql', 'Query my public badge data.'],
    ['Badges', '/pages/lab.html#credentials', 'Explore my credential garden.'],
    ['Projects', '/pages/projects.html', 'Read case studies.'],
  ];
  const orbit = h('div', '', 'orbit'),
    core = h('div', '✦', 'star'),
    info = h('div', '', 'planet-info'),
    nav = h('div', '', 'rail');
  orbit.append(core);
  space.append(orbit, info);
  space.after(nav);
  const planets = worlds.map(([name, url, detail], i) => {
    const btn = h('button', '', 'planet');
    btn.append(h('i', ''), h('b', name));
    orbit.append(btn);
    btn.style.setProperty('--tone', [266, 212, 164, 39, 351][i]);
    btn.onclick = () => {
      for (const item of planets) item.setAttribute('aria-pressed', String(item === btn));
      info.replaceChildren(h('p', detail), link('Explore ' + name + ' →', url));
    };
    nav.append(link(name, url));
    return btn;
  });
  let angle = 0,
    drag;
  function rotate() {
    const radius = Math.min(orbit.clientWidth * 0.36, 315);
    planets.forEach((btn, i) => {
      const t = angle + (Math.PI * 2 * i) / planets.length;
      const x = Math.cos(t) * radius,
        y = Math.sin(t) * 96,
        z = 44 + Math.sin(t) * 42;
      btn.style.transform = 'translate(-50%,-50%) translate3d(' + x + 'px,' + y + 'px,' + z + 'px)';
    });
  }
  orbit.onpointerdown = (e) => {
    if (e.target.closest('button')) return;
    drag = [e.clientX, angle];
    orbit.setPointerCapture(e.pointerId);
  };
  orbit.onpointermove = (e) => {
    if (drag) {
      angle = drag[1] + (e.clientX - drag[0]) * 0.01;
      rotate();
    }
  };
  orbit.onlostpointercapture = () => (drag = null);
  new ResizeObserver(rotate).observe(orbit);
  rotate();
  planets[0].click();
  const controls = h('div', '', 'rail');
  space.append(controls);
  for (const direction of [-1, 1]) {
    const btn = h('button', direction < 0 ? '← Rotate' : 'Rotate →', 'chip-link');
    btn.onclick = () => {
      angle += (direction * Math.PI * 2) / 5;
      rotate();
    };
    controls.append(btn);
  }
  nav.append(link('Job match', '#match'));
  section(
    'builder',
    'Cloud architecture builder',
    `<p>Build a streaming pipeline using sample service categories. Drag to reorder, or use the arrow controls.</p><div class="rail" id="catalog"></div><ol id="chain"></ol><p id="status" aria-live="polite"></p>
 <h3>Cost sandbox</h3><p>Enter your own rates in USD per million operations. The defaults are illustrative. Storage, free tiers and network charges are excluded.</p>
 <label>Events per day<input id="daily" min="0" max="1000000000" type="number" value="100000"></label>
 <output id="bill" aria-live="polite"></output>`,
  );
  const names = ['API Gateway', 'Cloud Run', 'Pub/Sub', 'Dataflow', 'BigQuery'];
  let chain = [0, 2, 4],
    dragged;
  const rates = [2, 0.4, 0.25, 0.7, 1];
  const cost = () => {
    const estimate =
      (Math.max(0, +$('daily').value) * 30 * chain.reduce((s, n) => s + rates[n], 0)) / 1e6;
    $('bill').textContent = '30 days · $' + estimate.toFixed(2) + ' estimated';
  };
  $('daily').oninput = cost;
  const move = (i, j) => {
    if (j < 0 || j >= chain.length) return;
    chain.splice(j, 0, chain.splice(i, 1)[0]);
    draw();
  };
  function draw() {
    $('catalog').replaceChildren(
      ...names.map((s, n) => {
        const btn = h('button', '+ ' + s, 'chip-link');
        btn.disabled = chain.includes(n);
        btn.onclick = () => {
          chain.push(n);
          draw();
        };
        return btn;
      }),
    );
    $('chain').replaceChildren(
      ...chain.map((n, i) => {
        const row = h('li', '', 'panel');
        row.draggable = true;
        row.ondragstart = (event) => {
          dragged = i;
          event.dataTransfer.setData('text/plain', names[n]);
        };
        row.ondragover = (e) => e.preventDefault();
        row.ondrop = (e) => {
          e.preventDefault();
          if (Number.isInteger(dragged)) move(dragged, i);
          dragged = null;
        };
        const input = h('input', '');
        input.type = 'number';
        input.min = '0';
        input.step = '.01';
        input.value = rates[n];
        input.setAttribute('aria-label', names[n] + ' USD per million');
        input.oninput = () => {
          rates[n] = Math.max(0, +input.value);
          cost();
        };
        row.append(h('b', i + 1 + ' · ' + names[n]), input);
        for (const [glyph, delta, label] of [
          ['↑', -1, 'Move up'],
          ['↓', 1, 'Move down'],
          ['×', 0, 'Remove'],
        ]) {
          const button = h('button', glyph, 'chip-link');
          button.setAttribute('aria-label', label + ' ' + names[n]);
          button.disabled = i + delta < 0 || i + delta >= chain.length;
          button.onclick = () => {
            if (delta) move(i, i + delta);
            else {
              chain.splice(i, 1);
              draw();
            }
          };
          row.append(button);
        }
        return row;
      }),
    );
    $('status').textContent =
      chain.join() === '0,1,2,3,4'
        ? 'Sample flow complete. The backend publishes events and Dataflow processes them before storage.'
        : 'Example order · ' + names.join(' → ');
    cost();
  }
  draw();
  section(
    'sql',
    'SQL notebook',
    `<p>Explore the public Google Skills snapshot in a temporary SQLite database. Each run starts fresh.</p>
 <label for="statement">Table · badges (id, title, earned)</label>
 <textarea id="statement" rows="5" spellcheck="false">SELECT substr(earned,1,4) AS year, count(*) AS badges
FROM badges
GROUP BY year ORDER BY year DESC</textarea>
 <button class="chip-link" id="query">Run query</button><p id="progress" role="status"></p><div id="output"></div>`,
  );
  $('query').onclick = () => {
    const worker = new Worker(new URL('./sql.worker.js', import.meta.url), { type: 'module' });
    $('query').disabled = true;
    $('output').replaceChildren();
    $('progress').textContent = 'Opening local database…';
    const timer = setTimeout(() => finish('Timed out. Try a smaller query.'), 12000);
    function finish(message) {
      clearTimeout(timer);
      worker.terminate();
      $('query').disabled = false;
      $('progress').textContent = message;
    }
    worker.onerror = () => finish('Unable to start the database.');
    worker.onmessage = ({ data }) => {
      if (data.error) return finish(data.error);
      finish(data.count + ' rows · showing up to 50');
      const table = h('table', '');
      for (const [i, values] of [data.columns, ...data.rows].entries()) {
        const tr = h('tr', '');
        for (const v of values) tr.append(h(i ? 'td' : 'th', String(v)));
        table.append(tr);
      }
      $('output').append(table);
    };
    worker.postMessage($('statement').value);
  };
}
