# kredit-simulator

Simulasi cicilan pinjaman Rp 1 jt – 30 jt dengan tenor 1–12 bulan, memakai **margin keuntungan
flat per bulan**. Halaman statis, tanpa dependency, tanpa build step.

Live: https://har07.github.io/kredit-simulator/

## Menjalankan lokal

ES modules tidak bisa dibuka langsung lewat `file://`, jadi perlu server statis:

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

## Test

```bash
node --test tests/
```

## Struktur

```
index.html              halaman + teks penjelasan
css/style.css
js/format.js            rupiah, persen, parse nominal ("7,5jt")
js/engine.js            perhitungan: cicilan, total, EIR, jadwal  (tanpa DOM)
js/products.js          rate card tiap produk + sumber + verifiedAt
js/ui.js                render kalkulator dan tabel
js/main.js              bootstrap
tests/engine.test.js
```

Tiga model pembiayaan di `engine.js` menampung semua produk:

| model | perhitungan |
|---|---|
| `flat` | `cicilan = pokok/tenor + pokok × rate(tenor)` |
| `muka` | idem, lalu `danaDiterima = pokok − biayaMuka` |
| `harian` | `biaya = pokok × rateHarian × 30 × tenor`, dibatasi `capTotal` |

## Memperbarui rate

Rate platform berubah sewaktu-waktu. Setiap entri di `js/products.js` punya `sumber` dan
`verifiedAt` — perbarui keduanya saat mengubah angka, dan jalankan test. Jangan mengarang
angka tanpa sumber.

## Istilah

Produk ber-`jenis: 'syariah'` memakai istilah **margin keuntungan** (akad murabahah); produk
`konvensional` memakai **bunga flat**. `engine.js` sendiri netral — di dalamnya hanya `rate`,
sehingga tidak ada dua implementasi perhitungan.

## Disklaimer

Simulasi internal, bukan penawaran produk berizin OJK. Repo ini tidak menyimpan data
pelanggan, modal, atau laba.
