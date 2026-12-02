const BULAN = (n) => Array.from({ length: n }, (_, i) => i + 1);

export const PRODUCTS = [
  {
    id: 'internal',
    nama: 'Kredit Internal (Murabahah)',
    singkat: 'Internal',
    jenis: 'syariah',
    model: 'flat',
    tenor: BULAN(12),
    rate: (t) => (t <= 6 ? 0.045 : t <= 9 ? 0.04 : 0.035),
    biayaMuka: { tipe: 'nominal', nilai: 0 },
    denda: { tipe: 'harian', nilai: 20000, cap: null },
    sumber: [],
    verifiedAt: '2026-12-02'
  },
  {
    id: 'spaylater',
    nama: 'SPayLater',
    singkat: 'SPayLater',
    jenis: 'konvensional',
    model: 'flat',
    tenor: [1, 3, 6, 12],
    rate: (t) => (t === 1 ? 0 : 0.0195),
    biayaMuka: { tipe: 'nominal', nilai: 0 },
    denda: { tipe: 'harian', nilai: null, cap: null },
    sumber: ['https://help.shopee.co.id/portal/4/article/73455'],
    verifiedAt: '2026-12-02'
  },
  {
    id: 'gopaylater',
    nama: 'GoPay Later',
    singkat: 'GoPay Later',
    jenis: 'konvensional',
    model: 'flat',
    tenor: [1, 3, 6, 12],
    rate: (t) => (t === 1 ? 0.02 : t === 3 ? 0.02 : t === 6 ? 0.0275 : 0.0263),
    biayaMuka: { tipe: 'nominal', nilai: 0 },
    denda: { tipe: 'harian', nilai: null, cap: null },
    sumber: ['https://gopay.co.id/bantuan/gopay-later/berapa-biaya-cicilan-gopay-later'],
    verifiedAt: '2026-12-02'
  },
  {
    id: 'kredivo',
    nama: 'Kredivo',
    singkat: 'Kredivo',
    jenis: 'konvensional',
    model: 'flat',
    tenor: [1, 3, 6, 12],
    rate: (t) => (t === 1 ? 0 : 0.026),
    biayaMuka: { tipe: 'nominal', nilai: 0 },
    denda: { tipe: 'harian', nilai: null, cap: null },
    sumber: ['https://www.akulaku.com/blog/paylater-terbaik-2026-perbandingan-akulaku-kredivo-gopaylater/'],
    verifiedAt: '2026-12-02'
  },
  {
    id: 'akulaku',
    nama: 'Akulaku PayLater',
    singkat: 'Akulaku',
    jenis: 'konvensional',
    model: 'muka',
    tenor: [3, 6, 9, 12],
    rate: () => 0.029,
    biayaMuka: { tipe: 'nominal', nilai: 15000 },
    denda: { tipe: 'harian', nilai: null, cap: null },
    sumber: ['https://www.akulaku.com/blog/paylater-terbaik-2026-perbandingan-akulaku-kredivo-gopaylater/'],
    verifiedAt: '2026-12-02'
  },
  {
    id: 'pinjol',
    nama: 'Pinjol berizin OJK',
    singkat: 'Pinjol',
    jenis: 'konvensional',
    model: 'harian',
    tenor: BULAN(12),
    rate: (t) => (t <= 6 ? 0.003 : 0.002),
    biayaMuka: { tipe: 'nominal', nilai: 0 },
    denda: { tipe: 'harian', nilai: null, cap: null },
    capTotal: 1.0,
    sumber: ['https://ojk.go.id/id/berita-dan-kegiatan/siaran-pers/Pages/LPBBTI-dan-BNPL.aspx'],
    verifiedAt: '2026-12-02'
  },
  {
    id: 'koperasi_syariah',
    nama: 'Koperasi Syariah / BMT',
    singkat: 'Koperasi Syariah',
    jenis: 'syariah',
    model: 'flat',
    tenor: [3, 6, 12],
    rate: () => 0.02,
    biayaMuka: { tipe: 'nominal', nilai: 0 },
    denda: { tipe: 'harian', nilai: null, cap: null },
    sumber: [],
    verifiedAt: '2026-12-02'
  },
  {
    id: 'kta_bank',
    nama: 'KTA Bank',
    singkat: 'KTA Bank',
    jenis: 'konvensional',
    model: 'flat',
    tenor: [6, 12],
    rate: () => 0.0125,
    biayaMuka: { tipe: 'nominal', nilai: 0 },
    denda: { tipe: 'harian', nilai: null, cap: null },
    sumber: [],
    verifiedAt: '2026-12-02'
  }
];

export const DEFAULT_PRODUCT = 'internal';

export function getProduct(id) {
  const found = PRODUCTS.find((p) => p.id === id);
  if (!found) throw new Error(`Produk ${id} tidak dikenal`);
  return found;
}
