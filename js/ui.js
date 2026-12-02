import { rp, pct, parseNominal } from './format.js';
import { simulate } from './engine.js';
import { getProduct } from './products.js';

const product = getProduct('internal');
const AMOUNTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30];

let tenor = 3;
let view = 'cicilan';

const $ = (id) => document.getElementById(id);

function buildTenors() {
  const box = $('tenors');
  box.innerHTML = '';

  product.tenor.forEach((t) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tenor';
    b.textContent = t;
    b.setAttribute('aria-pressed', String(t === tenor));
    b.title = 'Margin ' + pct(product.rate(t), 1) + ' per bulan';
    b.addEventListener('click', () => {
      tenor = t;
      Array.from(box.children).forEach((el) => el.setAttribute('aria-pressed', String(el === b)));
      render();
      buildGrid();
    });
    box.appendChild(b);
  });
}

function render() {
  const pokok = parseNominal($('nominal').value);
  const ok = pokok >= 100000 && pokok <= 500000000;
  $('err').style.display = ok ? 'none' : 'block';
  if (!ok) return;

  const r = simulate(product, pokok, tenor);
  $('outCicilan').innerHTML = rp(r.cicilan) + ' <small>&times; ' + tenor + ' bln</small>';
  $('outTotal').textContent = rp(r.total);
  $('outMargin').textContent = rp(r.biaya);
  $('note').textContent =
    'Margin ' + pct(r.biaya / pokok, 1) + ' dari pokok (' + pct(r.rate, 1) +
    ' per bulan flat) · setara ± ' + pct(r.eir, 0) + ' per tahun bila dihitung efektif.';
}

function buildGrid() {
  const head = $('gridHead');
  const body = $('gridBody');

  head.innerHTML = '<th>Pinjaman</th>';
  product.tenor.forEach((t) => {
    const th = document.createElement('th');
    th.textContent = t + ' bln';
    head.appendChild(th);
  });

  body.innerHTML = '';
  AMOUNTS.forEach((jt) => {
    const pokok = jt * 1000000;
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.textContent = rp(pokok);
    tr.appendChild(th);

    product.tenor.forEach((t) => {
      const r = simulate(product, pokok, t);
      const td = document.createElement('td');
      td.textContent = rp(view === 'cicilan' ? r.cicilan : r.total);
      if (t === tenor) td.className = 'hl';
      tr.appendChild(td);
    });

    body.appendChild(tr);
  });
}

function bindTabs() {
  document.querySelectorAll('.tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      view = btn.dataset.view;
      document.querySelectorAll('.tab').forEach((b) => {
        b.setAttribute('aria-selected', String(b === btn));
      });
      buildGrid();
    });
  });
}

export function init() {
  $('nominal').addEventListener('input', render);
  bindTabs();
  buildTenors();
  render();
  buildGrid();
}
