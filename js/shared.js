/* Fungsi bersama untuk seluruh halaman MiTaFlow. */
window.MiTa = {
  ikonKategori: nama => ({
    'Makan & Minum':'🍜','Transportasi':'🚌','Belanja':'🛍️','Tagihan':'🧾',
    'Kesehatan':'💊','Hiburan':'🎮','Gaji':'💼','Pemasukan lain':'💰',
    'Lainnya':'📦','Transfer':'🔄','Tempat Tinggal':'🏠','Belanja Harian':'🛒',
    'Belanja Pribadi':'🧴','Langganan':'📱','Biaya Admin':'🏦',
    'Belum dikategorikan':'🏷️'
  }[String(nama || '').trim()] || '🏷️'),
  rupiah: n => {
    const cfg = db.pengaturan || {}, currency = cfg.mataUang || 'IDR';
    const amount = Math.abs(Number(n || 0));
    const converted = currency === 'USD' ? amount / Number(cfg.kursUSD || 15850) :
      currency === 'SGD' ? amount / Number(cfg.kursSGD || 11800) : amount;
    const formatted = new Intl.NumberFormat('id-ID', {style:'currency',currency,maximumFractionDigits:currency==='IDR'?0:2}).format(converted);
    return (n < 0 ? '-' : '') + formatted;
  },
  hariIni: () => hariIni(),
  jamSekarang: () => jamLokal(),
  waktuSekarang: () => waktuLokal(),
  formatTanggal: (value, options = {day:'numeric',month:'long',year:'numeric'}) => {
    if (!value) return '';
    const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('id-ID', options);
  },
  bulanIni: () => db.trx.filter(t => t.tanggal.startsWith($('bulan').value)),
  total: (list, tipe) => list.filter(t => t.tipe === tipe).reduce((s, t) => s + Number(t.jumlah || 0), 0),
  saldo: r => db.trx.reduce((s, t) => {
    if (t.tipe === 'transfer') return s + (t.rekening === r ? t.jumlah : 0) - (r === 'Tunai' ? t.jumlah : 0);
    return t.rekening !== r ? s : s + (t.tipe === 'masuk' ? t.jumlah : -t.jumlah);
  }, Number(db.rek[r] || 0)),
  el: (tag, teks = '', kelas = '') => el(tag, teks, kelas),
  tombol: (teks, aksi, kelas = '') => tombol(teks, aksi, kelas),
  baris(judul, ket, ...kanan) {
    const d = el('div', '', 'item'), info = el('div', judul);
    info.append(el('small', ket)); d.append(info, ...kanan); return d;
  },
  formTambah(label1, label2, label3, aksi) {
    const f = el('form', '', 'tambah'), a = el('input'), b = el('input');
    a.placeholder = label1; b.placeholder = label2; b.type = 'number'; b.min = 0; a.required = b.required = true;
    f.append(a, b, el('button', label3));
    f.onsubmit = e => { e.preventDefault(); aksi(a.value.trim(), Number(b.value)); window.MiTa.refresh(); };
    return f;
  },
  hapus(arr, item) { return tombol('✕', () => { arr.splice(arr.indexOf(item), 1); window.MiTa.refresh(); }); },
  refresh: () => { simpan(); window.MiTa.renderCurrent(); }
};
