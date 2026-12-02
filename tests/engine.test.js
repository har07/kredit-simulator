import test from 'node:test';
import assert from 'node:assert/strict';

import { rp, pct, ceil1000, parseNominal } from '../js/format.js';
import { simulate, eir, jadwal } from '../js/engine.js';
import { PRODUCTS, getProduct } from '../js/products.js';

const internal = getProduct('internal');

function close(actual, expected, tolerance = 0.005) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `expected ${actual} ~= ${expected} (±${tolerance})`
  );
}

test('format: rupiah, persen, pembulatan', () => {
  assert.equal(rp(1250000), 'Rp 1.250.000');
  assert.equal(rp(0), 'Rp 0');
  assert.equal(pct(0.045, 1), '4,5%');
  assert.equal(pct(1.326, 0), '133%');
  assert.equal(ceil1000(211666), 212000);
  assert.equal(ceil1000(212000), 212000);
});

test('format: parse nominal bebas format', () => {
  assert.equal(parseNominal('5.000.000'), 5000000);
  assert.equal(parseNominal('5000000'), 5000000);
  assert.equal(parseNominal('5jt'), 5000000);
  assert.equal(parseNominal('7,5jt'), 7500000);
  assert.equal(parseNominal('500rb'), 500000);
  assert.equal(parseNominal('Rp 25.000'), 25000);
  assert.ok(Number.isNaN(parseNominal('abc')));
});

test('internal: total selalu sama dengan cicilan x tenor', () => {
  for (const pokok of [1000000, 5000000, 30000000]) {
    for (const t of internal.tenor) {
      const r = simulate(internal, pokok, t);
      assert.equal(r.total, r.cicilan * t);
      assert.equal(r.biaya, r.total - pokok);
    }
  }
});

test('internal: margin bertingkat sesuai tenor', () => {
  assert.equal(simulate(internal, 1000000, 6).rate, 0.045);
  assert.equal(simulate(internal, 1000000, 9).rate, 0.04);
  assert.equal(simulate(internal, 1000000, 12).rate, 0.035);
});

test('internal: snapshot tabel yang disepakati', () => {
  const kasus = [
    [1000000, 1, 1045000],
    [1000000, 6, 212000],
    [5000000, 3, 1892000],
    [10000000, 12, 1184000],
    [30000000, 6, 6350000]
  ];
  for (const [pokok, t, cicilan] of kasus) {
    assert.equal(simulate(internal, pokok, t).cicilan, cicilan, `${pokok}/${t} bln`);
  }
});

test('eir: nilai acuan', () => {
  close(eir(1000000, 1045000, 1), 0.696, 0.002);
  close(eir(1000000, 212000, 6), 1.339, 0.005);
});

test('jadwal: pokok terbagi habis dan total konsisten', () => {
  const r = simulate(internal, 7500000, 4);
  assert.equal(r.jadwal.length, 4);
  assert.equal(r.jadwal.reduce((a, b) => a + b.pokok, 0), 7500000);
  assert.equal(r.jadwal.reduce((a, b) => a + b.total, 0), r.total);
});

test('model harian: tarif per hari dan batas total', () => {
  const pinjol = getProduct('pinjol');

  const enam = simulate(pinjol, 1000000, 6);
  assert.equal(enam.rate, 0.003);
  assert.equal(enam.cicilan, 257000); // (1 jt + 540 rb) / 6, dibulatkan

  const tujuh = simulate(pinjol, 1000000, 7);
  assert.equal(tujuh.rate, 0.002);
  assert.equal(tujuh.cicilan, 203000);

  for (const t of pinjol.tenor) {
    assert.ok(simulate(pinjol, 1000000, t).biaya <= 1000000);
  }
});

test('model muka: biaya admin memotong dana diterima', () => {
  const akulaku = getProduct('akulaku');
  const r = simulate(akulaku, 5000000, 6);
  assert.equal(r.biayaMuka, 15000);
  assert.equal(r.danaDiterima, 4985000);
  assert.equal(r.cicilan, 979000);
});

test('produk: invariant data', () => {
  for (const p of PRODUCTS) {
    assert.ok(p.tenor.length > 0, `${p.id} tanpa tenor`);
    assert.deepEqual(p.tenor, [...p.tenor].sort((a, b) => a - b), `${p.id} tenor tidak menaik`);
    assert.ok(['syariah', 'konvensional'].includes(p.jenis), `${p.id} jenis tidak valid`);
    assert.ok(['flat', 'muka', 'harian'].includes(p.model), `${p.id} model tidak valid`);
    assert.ok(p.rate(p.tenor[0]) >= 0, `${p.id} rate negatif`);
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(p.verifiedAt), `${p.id} verifiedAt tidak valid`);
  }
});

test('simulate: menolak tenor yang tidak tersedia', () => {
  const kta = getProduct('kta_bank');
  assert.throws(() => simulate(kta, 1000000, 3), /tidak tersedia/);
});
