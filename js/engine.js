import { ceil1000 } from './format.js';

export function rateFor(product, tenor) {
  if (product.promo && product.promo(tenor)) return 0;
  return product.rate(tenor);
}

export function biayaMuka(product, pokok) {
  const f = product.biayaMuka;
  if (!f || !f.nilai) return 0;
  return f.tipe === 'persen' ? Math.round(pokok * f.nilai) : f.nilai;
}

export function eir(pokok, cicilan, tenor) {
  let lo = 0;
  let hi = 1;

  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    let pv = 0;
    for (let k = 1; k <= tenor; k++) pv += cicilan / Math.pow(1 + mid, k);
    if (pv > pokok) lo = mid;
    else hi = mid;
  }

  return Math.pow(1 + (lo + hi) / 2, 12) - 1;
}

export function jadwal(pokok, cicilan, tenor) {
  const rows = [];
  const perBulan = Math.floor(pokok / tenor);
  let sisa = pokok;

  for (let k = 1; k <= tenor; k++) {
    const p = k === tenor ? sisa : perBulan;
    rows.push({ ke: k, pokok: p, biaya: cicilan - p, total: cicilan });
    sisa -= p;
  }

  return rows;
}

export function simulate(product, pokok, tenor) {
  if (!product.tenor.includes(tenor)) {
    throw new Error(`Tenor ${tenor} bulan tidak tersedia untuk ${product.nama}`);
  }

  const rate = rateFor(product, tenor);
  let biaya = product.model === 'harian'
    ? pokok * rate * 30 * tenor
    : pokok * rate * tenor;

  if (product.capTotal) biaya = Math.min(biaya, pokok * product.capTotal);

  const cicilan = ceil1000((pokok + biaya) / tenor);
  const total = cicilan * tenor;
  const muka = biayaMuka(product, pokok);

  return {
    produk: product.id,
    pokok,
    tenor,
    rate,
    cicilan,
    total,
    biaya: total - pokok,
    biayaMuka: muka,
    danaDiterima: Math.max(pokok - muka, 0),
    eir: eir(pokok, cicilan, tenor),
    jadwal: jadwal(pokok, cicilan, tenor)
  };
}
