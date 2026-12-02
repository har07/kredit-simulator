export function rp(n) {
  return 'Rp ' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function pct(x, digits = 1) {
  return (x * 100).toFixed(digits).replace('.', ',') + '%';
}

export function ceil1000(n) {
  return Math.ceil(n / 1000) * 1000;
}

export function parseNominal(input) {
  let s = String(input).toLowerCase().replace(/\s|rp/g, '');
  let mult = 1;

  if (/jt|juta$/.test(s)) {
    mult = 1000000;
    s = s.replace(/jt|juta/, '');
  } else if (/rb|ribu|k$/.test(s)) {
    mult = 1000;
    s = s.replace(/rb|ribu|k/, '');
  }

  s = s.replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.');
  const n = parseFloat(s);
  return Number.isFinite(n) ? Math.round(n * mult) : NaN;
}
