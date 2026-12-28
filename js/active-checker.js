/* active-checker.js — Interactive Skincare Active Compatibility & Routine Engine */
import { injectNav, injectFooter, injectScrollProgress, initReveal } from './shared.js';

injectScrollProgress();
injectNav('projects');
injectFooter();
initReveal();

const ACTIVES = [
  { id: 'retinol',   name: 'Retinol / Tretinoin',  role: 'Cell Turnover · PM',    step: 3, pmOnly: true },
  { id: 'aha',       name: 'AHA (Glycolic / Lactic)', role: 'Surface Exfoliant',  step: 2, photo: true },
  { id: 'bha',       name: 'BHA (Salicylic Acid)', role: 'Pore Exfoliant',       step: 2, photo: true },
  { id: 'bp',        name: 'Benzoyl Peroxide',     role: 'Antibacterial Acne',   step: 3 },
  { id: 'vitc',      name: 'Vitamin C (L-Ascorbic)', role: 'Antioxidant · AM',   step: 2 },
  { id: 'copper',    name: 'Copper Peptides',      role: 'Repair Peptides',      step: 3 },
  { id: 'niacin',    name: 'Niacinamide',          role: 'Tone & Oil Balance',   step: 3 },
  { id: 'azelaic',   name: 'Azelaic Acid',         role: 'Redness & Marks',      step: 3 },
  { id: 'pha',       name: 'PHA (Gluconolactone)', role: 'Gentle Exfoliant',     step: 2 },
  { id: 'ha',        name: 'Hyaluronic Acid',      role: 'Humectant Hydration',  step: 2 },
  { id: 'ceramides', name: 'Ceramides',            role: 'Barrier Moisturizer',  step: 4 },
  { id: 'spf',       name: 'Broad-Spectrum SPF 50+', role: 'UV Filter · AM Only', step: 5 },
];

const RULES = [
  { a: 'retinol', b: 'aha', type: 'conflict', title: 'Retinol + AHA Exfoliant', text: 'Layering direct alpha-hydroxy acids with retinoids in the same routine significantly increases peeling and barrier irritation. Alternate on separate nights.' },
  { a: 'retinol', b: 'bha', type: 'conflict', title: 'Retinol + BHA (Salicylic Acid)', text: 'Combining salicylic acid and retinol in one evening over-exfoliates compromised skin. Use BHA in the morning or on non-retinoid nights.' },
  { a: 'retinol', b: 'bp', type: 'conflict', title: 'Retinol + Benzoyl Peroxide', text: 'Benzoyl peroxide oxidizes non-encapsulated retinol, reducing potency while amplifying dryness. Separate into AM (BP wash) and PM (Retinol).' },
  { a: 'vitc', b: 'copper', type: 'conflict', title: 'L-Ascorbic Vitamin C + Copper Peptides', text: 'Low-pH L-Ascorbic acid can destabilize copper peptide complexes. Keep Vitamin C in your AM routine and peptides in PM.' },
  { a: 'copper', b: 'aha', type: 'conflict', title: 'Copper Peptides + Direct Exfoliating Acids', text: 'Strong exfoliating AHAs hydrolyze copper peptides; space them across morning and evening slots.' },
  { a: 'aha', b: 'bha', type: 'caution', title: 'Stacked Acids (AHA + BHA)', text: 'Using separate AHA and BHA leave-ons together can sting sensitive skin unless pre-formulated in a balanced single peel.' },
  { a: 'vitc', b: 'niacin', type: 'caution', title: 'L-Ascorbic Acid + High-Strength Niacinamide', text: 'Safe for most skin, though sensitive skin can experience temporary flushing if applied immediately at low pH — wait 5–10 minutes between layers.' },
  { a: 'vitc', b: 'spf', type: 'synergy', title: 'Vitamin C + Sunscreen SPF 50+', text: 'Classic photoprotection synergy: Vitamin C neutralizes UV-induced free radicals underneath broad-spectrum UV filters.' },
  { a: 'ha', b: 'ceramides', type: 'synergy', title: 'Hyaluronic Acid + Ceramides', text: 'Humectants bind surface water while ceramides seal transepidermal water loss — apply HA on damp skin followed by ceramide cream.' },
  { a: 'retinol', b: 'ceramides', type: 'synergy', title: 'Retinol + Ceramides', text: 'Ceramides cushion retinoid-induced dryness and support lipid recovery without reducing retinoid effectiveness.' },
  { a: 'retinol', b: 'niacin', type: 'synergy', title: 'Niacinamide + Retinol', text: 'Niacinamide strengthens ceramide synthesis, helping skin tolerate retinoids with less redness.' },
];

const state = {
  slot: 'pm',
  pm: new Set(['retinol', 'ha', 'ceramides']),
  am: new Set(['vitc', 'niacin', 'spf']),
};

const PRESETS = {
  barrier: { slot: 'pm', items: ['ha', 'niacin', 'ceramides', 'pha'] },
  acne:    { slot: 'pm', items: ['retinol', 'aha', 'ceramides'] },
  bright:  { slot: 'am', items: ['vitc', 'ha', 'spf'] },
};

const gridEl = document.getElementById('activeGrid');
const countEl = document.getElementById('selectedCount');
const headingEl = document.getElementById('diagHeading');
const diagEl = document.getElementById('diagOutput');
const orderEl = document.getElementById('orderList');
const copyBtn = document.getElementById('copyRoutineBtn');

function makeDiagCard(cls, tag, title, text) {
  const card = document.createElement('div');
  card.className = `diag-card ${cls}`;
  const t = document.createElement('span');
  t.className = 'diag-tag';
  t.textContent = tag;
  const h = document.createElement('strong');
  h.textContent = title;
  const p = document.createElement('p');
  p.textContent = text;
  card.append(t, h, p);
  return card;
}

function evaluateRoutine() {
  const activeSet = state[state.slot];
  const ids = [...activeSet];
  const findings = [];

  for (const rule of RULES) {
    if (activeSet.has(rule.a) && activeSet.has(rule.b)) {
      findings.push(rule);
    }
  }

  if (state.slot === 'am') {
    if (activeSet.has('retinol')) {
      findings.push({ type: 'conflict', title: 'Retinol Selected for Daytime (AM)', text: 'UV degrades retinoids and heightens sun sensitivity. Move Retinol to your PM routine.' });
    }
    const needsSpf = ids.some(id => ACTIVES.find(x => x.id === id)?.photo) || activeSet.has('retinol');
    if (needsSpf && !activeSet.has('spf')) {
      findings.push({ type: 'caution', title: 'Missing Broad-Spectrum SPF 50+', text: 'You selected exfoliating acids in your AM routine without SPF. Always finish daytime routines with sunscreen.' });
    }
  } else if (activeSet.has('spf')) {
    findings.push({ type: 'caution', title: 'Sunscreen Selected for Evening (PM)', text: 'UV filters are unnecessary overnight; replace SPF with a barrier-sealing moisturizer in PM.' });
  }

  if (!ids.length) {
    findings.push({ type: 'caution', title: 'No Actives Selected', text: 'Select 2 to 4 ingredients on the left or try a preset to inspect layer interactions.' });
  } else if (!findings.length) {
    findings.push({ type: 'synergy', title: 'Compatible Routine Stack', text: 'No direct formulation conflicts detected among your selected ingredients.' });
  }

  return findings;
}

function render() {
  const activeSet = state[state.slot];
  if (countEl) countEl.textContent = String(activeSet.size);
  if (headingEl) headingEl.textContent = state.slot === 'am' ? 'AM Morning Diagnostics' : 'PM Evening Diagnostics';

  document.querySelectorAll('.slot-tab').forEach(tab => {
    const active = tab.dataset.slot === state.slot;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  if (gridEl) {
    gridEl.replaceChildren(...ACTIVES.map(item => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'active-chip';
      btn.setAttribute('aria-pressed', activeSet.has(item.id) ? 'true' : 'false');
      const n = document.createElement('span');
      n.className = 'active-chip-name';
      n.textContent = item.name;
      const r = document.createElement('span');
      r.className = 'active-chip-role';
      r.textContent = item.role;
      btn.append(n, r);
      btn.addEventListener('click', () => {
        if (activeSet.has(item.id)) activeSet.delete(item.id);
        else activeSet.add(item.id);
        render();
      });
      return btn;
    }));
  }

  const findings = evaluateRoutine();
  if (diagEl) {
    const labelMap = { conflict: 'Conflict Risk', caution: 'Caution', synergy: 'Good Pairing' };
    const clsMap = { conflict: 'diag-conflict', caution: 'diag-caution', synergy: 'diag-synergy' };
    diagEl.replaceChildren(...findings.map(f => makeDiagCard(clsMap[f.type], labelMap[f.type], f.title, f.text)));
  }

  if (orderEl) {
    const sorted = ACTIVES.filter(x => activeSet.has(x.id)).sort((a, b) => a.step - b.step);
    const items = [
      { title: 'Gentle Cleanser', role: 'Step 1 · Clean Base' },
      ...sorted.map(s => ({ title: s.name, role: s.role }))
    ];
    orderEl.replaceChildren(...items.map(s => {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = s.title;
      li.append(strong, document.createTextNode(` — ${s.role}`));
      return li;
    }));
  }
}

document.querySelectorAll('.slot-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    state.slot = tab.dataset.slot || 'pm';
    render();
  });
});

document.querySelectorAll('[data-preset]').forEach(btn => {
  btn.addEventListener('click', () => {
    const preset = PRESETS[btn.dataset.preset];
    if (!preset) return;
    state.slot = preset.slot;
    state[preset.slot] = new Set(preset.items);
    render();
  });
});

document.getElementById('checkerClear')?.addEventListener('click', () => {
  state[state.slot].clear();
  render();
});

copyBtn?.addEventListener('click', async () => {
  const activeSet = state[state.slot];
  const sorted = ACTIVES.filter(x => activeSet.has(x.id)).sort((a, b) => a.step - b.step);
  const findings = evaluateRoutine().map(f => `[${f.type.toUpperCase()}] ${f.title}: ${f.text}`);
  const summary = [
    `Adrija's Skincare Routine (${state.slot.toUpperCase()})`,
    `Layers: Gentle Cleanser -> ${sorted.map(x => x.name).join(' -> ') || 'None selected'}`,
    '',
    ...findings
  ].join('\n');
  try { await navigator.clipboard.writeText(summary); } catch { window.prompt('Copy your plan',summary); return; }
  copyBtn.textContent = 'Copied Plan';
  copyBtn.classList.add('copied');
  setTimeout(() => {
    copyBtn.textContent = 'Copy Plan';
    copyBtn.classList.remove('copied');
  }, 1800);
});

render();
