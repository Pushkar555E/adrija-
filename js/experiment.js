import '../experiment.css';

export function setupExperiment() {
  const root = document.querySelector('#threshold');
  const input = root.querySelector('#score');
  // Synthetic scores grouped by known outcome, highest first.
  const incidents = [98, 95, 90, 85, 77, 70, 67, 61, 54, 45, 39, 26];
  const routine = [79, 68, 62, 55, 50, 43, 38, 33, 22, 15, 9, 4];
  function row(title, scores) {
    const label = document.createElement('div');
    label.textContent = title;
    const line = document.createElement('div');
    line.className = 'event-line';
    const dots = scores.map(score => {
      const dot = document.createElement('i');
      dot.title = score + '%';
      line.append(dot);
      return dot;
    });
    root.querySelector('#events').append(label, line);
    return threshold => {
      dots.forEach((dot, i) => dot.classList.toggle('sent', scores[i] >= threshold));
      return scores.filter(score => score >= threshold).length;
    };
  }
  const detected = row('Actual incidents', incidents);
  const flagged = row('Routine events', routine);
  function render() {
    const threshold = Number(input.value);
    input.setAttribute('aria-valuetext', threshold + '%');
    root.querySelector('#cutoff').textContent = threshold + '%';
    const hits = detected(threshold);
    const falseAlerts = flagged(threshold);
    const total = hits + falseAlerts;
    const precision = total ? Math.round(100 * hits / total) + '%' : 'undefined without alerts';
    const recall = Math.round(100 * hits / incidents.length);
    root.querySelector('#alerts').textContent = total;
    root.querySelector('.readout').lastChild.textContent = total === 1 ? ' alert' : ' alerts';
    root.querySelector('#accuracy').textContent = hits + ' of 12 incidents detected · ' +
      falseAlerts + (falseAlerts === 1 ? ' false alert. ' : ' false alerts. ') +
      'Precision ' + precision + ' · Recall ' + recall + '%';
  }
  function preset(id, value) {
    root.querySelector(id).onclick = () => {
      input.value = value;
      render();
    };
  }
  input.oninput = render;
  preset('#sensitive', 25);
  preset('#strict', 80);
  preset('#restore', input.defaultValue);
  render();
}
