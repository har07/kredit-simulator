import { rp, pct, parseNominal } from './format.js';
import { simulate, rateFor } from './engine.js';
import { PRODUCTS, DEFAULT_PRODUCT, getProduct } from './products.js';

const AMOUNTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30];
const $ = (id) => document.getElementById(id);

let product = getProduct(DEFAULT_PRODUCT);
let tenor = 3;
let view = 'cicilan';
let lastPokok = 5000000;

function istilah(p) {
  return p.jenis === 'syariah'
    ? { kapital: 'Margin keuntungan', total: 'Total margin', kotor: 'margin keuntungan kotor', satuan: 'margin' }
    : { kapital: 'Bunga', total: 'Total bunga', kotor: 'bunga kotor', satuan: 'bunga' };
}

function satuanWaktu(p) {
  return p.model === 'harian' ? 'hari' : 'bulan';
}

function rateText(r) {
  return (r * 100).toFixed(2).replace(/0+$/, '').replace(/\.$/, '').replace('.', ',') + '%';
}

function rateGroups(p) {
  const out = [];
  p.tenor.forEach((t) => {
    const r = rateFor(p, t);
    const last = out[out.length - 1];
    if (last && Math.abs(last.rate - r) < 1e-9) last.to = t;
    else out.push({ from: t, to: t, rate: r });
  });
  return out;
}

function renderHeader() {
  const ist = istilah(product);
  const bangun = product.model === 'harian' ? 'flat per hari' : 'flat per bulan';
  const daftar = product.tenor;
  const kontinu = daftar.every((t, i) => i === 0 || t === daftar[i - 1] + 1);
  const tenorTeks = kontinu ? daftar[0] + '–' + daftar[daftar.length - 1] : daftar.join('/');

  $('subHead').innerHTML =
    ist.kapital + ' <b>' + bangun + '</b> · tenor <b>' + tenorTeks + ' bulan</b> · ' +
    'plafon <b>Rp 1 jt – 30 jt</b> · cicilan dibulatkan ke atas per Rp 1.000';

  const strip = $('rateStrip');
  strip.innerHTML = '';

  $('gridNote').textContent =
    'Total bayar = cicilan × tenor. Selisih terhadap pinjaman adalah ' + ist.kotor +
    ', belum dikurangi risiko gagal bayar dan biaya operasional.';

  rateGroups(product).forEach((g) => {
    const div = document.createElement('div');
    const label = g.from === g.to ? `Tenor ${g.from} bulan` : `Tenor ${g.from}–${g.to} bulan`;

    const t = document.createElement('div');
    t.className = 't';
    t.textContent = label;

    const r = document.createElement('div');
    r.className = 'r';
    r.textContent = rateText(g.rate) + ' ';
    const span = document.createElement('span');
    span.textContent = '/ ' + satuanWaktu(product);
    r.appendChild(span);

    div.appendChild(t);
    div.appendChild(r);
    strip.appendChild(div);
  });
}

function buildTenors() {
  const box = $('tenors');
  box.innerHTML = '';

  product.tenor.forEach((t) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tenor';
    b.textContent = t;
    b.setAttribute('aria-pressed', String(t === tenor));
    b.title = rateText(rateFor(product, t)) + ' per ' + satuanWaktu(product);
    b.addEventListener('click', () => {
      tenor = t;
      Array.from(box.children).forEach((el) => el.setAttribute('aria-pressed', String(el === b)));
      render();
      buildGrid();
      renderComparison();
    });
    box.appendChild(b);
  });
}

function render() {
  const pokok = parseNominal($('nominal').value);
  const ok = pokok >= 100000 && pokok <= 500000000;
  $('err').style.display = ok ? 'none' : 'block';
  if (!ok) return;

  lastPokok = pokok;
  $('lblBiaya').textContent = istilah(product).total;

  const r = simulate(product, pokok, tenor);
  $('outCicilan').innerHTML = rp(r.cicilan) + ' <small>&times; ' + tenor + ' bln</small>';
  $('outTotal').textContent = rp(r.total);
  $('outBiaya').textContent = rp(r.biaya);

  let teks =
    istilah(product).kapital + ' ' + pct(r.biaya / pokok, 1) + ' dari pokok (' +
    rateText(r.rate) + ' per ' + satuanWaktu(product) + ') · setara ± ' +
    pct(r.eir, 0) + ' per tahun bila dihitung efektif.';

  if (r.biayaMuka > 0) {
    teks += ' Biaya di muka ' + rp(r.biayaMuka) + ', dana diterima ' + rp(r.danaDiterima) + '.';
  }

  $('note').textContent = teks;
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

function renderComparison() {
  const body = $('cmpBody');
  body.innerHTML = '';

  if (!Number.isFinite(lastPokok)) {
    $('cmpNote').textContent = 'Masukkan nominal yang valid untuk membandingkan.';
    return;
  }

  const kandidat = PRODUCTS.filter((p) => p.tenor.includes(tenor));

  kandidat.forEach((p) => {
    const r = simulate(p, lastPokok, tenor);
    const tr = document.createElement('tr');
    if (p.id === product.id) tr.className = 'self';

    const nama = document.createElement('th');
    nama.textContent = p.nama;
    tr.appendChild(nama);

    const jenis = document.createElement('td');
    jenis.textContent = p.jenis === 'syariah' ? 'syariah' : 'konvensional';
    tr.appendChild(jenis);

    const rate = document.createElement('td');
    rate.textContent = rateText(r.rate) + '/' + satuanWaktu(p);
    tr.appendChild(rate);

    const cicilan = document.createElement('td');
    cicilan.textContent = rp(r.cicilan);
    tr.appendChild(cicilan);

    const total = document.createElement('td');
    total.textContent = rp(r.total);
    tr.appendChild(total);

    const biaya = document.createElement('td');
    biaya.textContent = rp(r.biaya);
    if (r.biayaMuka > 0) {
      const kecil = document.createElement('small');
      kecil.textContent = ' + ' + rp(r.biayaMuka) + ' di muka';
      biaya.appendChild(kecil);
    }
    tr.appendChild(biaya);

    const eir = document.createElement('td');
    eir.textContent = pct(r.eir, 0);
    tr.appendChild(eir);

    body.appendChild(tr);
  });

  const tanggal = kandidat
    .map((p) => p.verifiedAt)
    .sort()
    .at(-1);
  $('cmpNote').textContent =
    'Dibandingkan pada pokok ' + rp(lastPokok) + ', tenor ' + tenor + ' bulan. ' +
    'Rate pembanding adalah kisaran publik, terakhir diverifikasi ' + tanggal +
    '. Istilah mengikuti masing-masing produk: syariah memakai margin keuntungan, konvensional memakai bunga.';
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

function bindPicker() {
  const select = $('produk');
  PRODUCTS.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.nama;
    select.appendChild(opt);
  });
  select.value = product.id;

  select.addEventListener('change', () => {
    product = getProduct(select.value);
    if (!product.tenor.includes(tenor)) tenor = product.tenor[0];
    renderHeader();
    buildTenors();
    render();
    buildGrid();
    renderComparison();
  });
}

export function init() {
  $('nominal').addEventListener('input', () => {
    render();
    renderComparison();
  });
  bindTabs();
  bindPicker();
  renderHeader();
  buildTenors();
  render();
  buildGrid();
  renderComparison();
}
