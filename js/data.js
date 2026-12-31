const $ = id => document.getElementById(id);
const KUNCI = {
  'Makan & Minum': 'kopi makan sarapan minum bakso nasi ayam jajan teh pentol',
  'Transportasi': 'bensin parkir ojek gojek grab angkot tol',
  'Belanja': 'belanja sabun baju shopee indomaret alfamart',
  'Tagihan': 'listrik air wifi pulsa kuota kos',
  'Kesehatan': 'obat dokter vitamin',
  'Hiburan': 'nonton game bioskop netflix',
  'Gaji': 'gaji gajian',
  'Pemasukan lain': 'bonus kiriman hadiah dikasih',
  'Lainnya': '', 'Transfer': 'topup'
};
const MASUK = ['Gaji', 'Pemasukan lain'];

const REKENING_DEFAULT = {
  BRI: 0, BNI: 0, SeaBank: 0, Mandiri: 0,
  DANA: 0, ShopeePay: 0, GoPay: 0, OVO: 0, Tunai: 0
};
let db = { trx: [], rek: { ...REKENING_DEFAULT }, belajar: {}, budget: 0, tabungan: [], hutang: [], tagihan: [] };
try {
  const lama = JSON.parse(localStorage.getItem('catatDuit'));
  if (Array.isArray(lama)) db.trx = lama.map(t => ({ ...t, rekening: 'Tunai' }));
  else if (lama) db = lama;
} catch (e) {}
db.rek ||= {};
// Migrasi aman: rekening baru ditambahkan tanpa menimpa saldo/data lama.
Object.entries(REKENING_DEFAULT).forEach(([nama, saldo]) => {
  if (!(nama in db.rek)) db.rek[nama] = saldo;
});
db.belajar ||= {};
db.tabungan ||= [];
db.hutang ||= [];
db.piutang ||= [];
db.tagihan ||= [];
db.pengaturan ||= {};
(db.pengaturan.kategoriTambahan || []).forEach(k => { if (k && !KUNCI[k]) KUNCI[k] = ''; });
const simpan = () => { try { localStorage.setItem('catatDuit', JSON.stringify(db)); } catch (e) {} };

const rupiah = n => (n < 0 ? '-Rp' : 'Rp') + Math.abs(n).toLocaleString('id-ID');
const hariIni = () => new Date().toLocaleDateString('en-CA');
function el(tag, teks = '', kelas = '') {
  const e = document.createElement(tag);
  e.textContent = teks;
  e.className = kelas;
  return e;
}
function tombol(teks, aksi, kelas) {
  const b = el('button', teks, kelas);
  b.type = 'button';
  b.onclick = aksi;
  return b;
}

/* ---------- Smart Transaction Input ---------- */
function angka(teks) {
  const s = String(teks || '').toLowerCase().replace(/rp\s*/g, ' ');
  const matches = [...s.matchAll(/(?:^|[^\w])(\d+(?:[.,]\d+)*)\s*(rb|ribu|k|jt|juta|m|juta)?(?=$|[^\w])/g)];
  if (!matches.length) return 0;
  // Prefer angka yang memiliki satuan; jika tidak ada, gunakan angka terakhir.
  const m = matches.find(x => x[2]) || matches[matches.length - 1];
  const raw = m[1].replace(/\./g, '').replace(',', '.');
  const val = Number(raw);
  if (!Number.isFinite(val)) return 0;
  const unit = (m[2] || '').toLowerCase();
  const multiplier = ['jt','juta','m'].includes(unit) ? 1_000_000 :
    ['rb','ribu','k'].includes(unit) ? 1_000 : 1;
  return Math.round(val * multiplier);
}

function kunciNamaTransaksi(asli) {
  let teks = String(asli || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, ' ');
  // Buang nominal, satuan uang, metode pembayaran, dan nama rekening agar
  // pembelajaran tetap cocok meskipun nominal/rekening berubah.
  teks = teks.replace(/(?:rp\s*)?\d+(?:[.,]\d+)*\s*(?:rb|ribu|k|jt|juta|m)?/g, ' ');
  teks = teks.replace(/\b(qris|tunai|cash|transfer|tf|ewallet|e-wallet|via|pakai|pake|menggunakan)\b/g, ' ');
  Object.keys(db.rek || {}).sort((a,b) => b.length-a.length).forEach(nama => {
    teks = teks.replace(new RegExp(nama.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), ' ');
  });
  return teks.replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}

function baca(asli) {
  const teks = String(asli || '').toLowerCase()
    .replace(/[“”"]/g, '')
    .replace(/\b(top\s*up|topup)\b/g, 'topup')
    .replace(/\b(juta|jt)\b/g, 'jt')
    .replace(/\b(ribu|rb)\b/g, 'rb');

  const kata = teks.match(/[a-z]+/g) || [];
  const jumlah = angka(teks);
  const accountNames = Object.keys(db.rek || {});
  const rekening = accountNames
    .slice().sort((a,b) => b.length-a.length)
    .find(r => teks.includes(r.toLowerCase())) || 'Tunai';

  const accountWords = accountNames.flatMap(r => r.toLowerCase().match(/[a-z]+/g) || []);
  const tokens = kata.filter(k => ![
    'rp','rb','ribu','k','jt','juta','m','dari','ke','pakai','pake',
    'menggunakan','via','tunai','cash'
  ].includes(k) && !accountWords.includes(k));
  const learned = db.belajar?.['nama:' + kunciNamaTransaksi(asli)] || tokens.map(k => db.belajar?.[k]).find(Boolean);
  const normalized = teks.replace(/\b(topup)\b/g, 'topup');
  const explicitTransfer = /\b(topup|transfer|pindah|kirim|tf)\b/.test(normalized);
  const explicitIncome = /\b(gaji|gajian|bonus|pemasukan|terima|diterima|dapat|kiriman|pendapatan|refund)\b/.test(normalized);

  let kategori = learned;
  if (!kategori && explicitTransfer) kategori = 'Transfer';
  if (!kategori) {
    kategori = Object.keys(KUNCI).find(c =>
      KUNCI[c].split(/\s+/).some(k => k && tokens.includes(k))
    ) || 'Lainnya';
  }

  let tipe = kategori === 'Transfer' ? 'transfer' :
    (MASUK.includes(kategori) || explicitIncome ? 'masuk' : 'keluar');

  // If the user learned a word as an income category, respect that choice.
  if (MASUK.includes(kategori)) tipe = 'masuk';
  if (kategori === 'Transfer') tipe = 'transfer';

  const metodePembayaran = /\bqris\b/.test(teks) ? 'QRIS' :
    (rekening === 'Tunai' ? 'Tunai' :
     ['DANA','ShopeePay','GoPay','OVO'].includes(rekening) ? 'E-Wallet' : 'Transfer Bank');
  return { jumlah, kategori, rekening, kunci: tokens, tipe, metodePembayaran };
}
