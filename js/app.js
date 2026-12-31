/* APP SHELL: navigasi, input transaksi cepat, tema, dan pemanggil halaman. */
let draf = null, dikoreksi = false;
db.tagihan ||= [];
const MENU = [
  ['Beranda','⌂','home'], ['Transaksi','☷','transaksi'], ['Budget','◷','budget'],
  ['Tabungan','♧','tabungan'], ['Rekening','▣','rekening'], ['Hutang','♧','hutang'],
  ['Tagihan','▤','tagihan'], ['Laporan','▥','report']
];
let tabAktif = 'Beranda';

window.MiTa.navigate = nama => {
  if (nama === 'Pengaturan' && db.pengaturan?.pinAktif) {
    const pin = prompt('Masukkan PIN MiTaFlow untuk membuka Pengaturan:');
    if (pin !== db.pengaturan.pinHash) { if (pin !== null) alert('PIN tidak sesuai.'); return; }
  }
  tabAktif = nama; window.MiTa.renderCurrent();
};
window.MiTa.showPageMode = mode => {
  const home = mode === 'home';
  $('welcomePanel').hidden = !home;
  $('ringkas').hidden = !home;
  $('quickPanel').hidden = !home;
  $('chat').hidden = !home;
  $('rightColumn').hidden = !home;
  document.querySelector('.content-grid').classList.toggle('single-column', !home);
  $('transactionPanel').hidden = false;
  $('listHeading').textContent = home ? 'Transaksi terbaru' : tabAktif;
  $('todayLabel').textContent = home ? 'Ringkasan keuangan' : 'Periode: ' + $('bulan').value;
};
window.MiTa.renderCurrent = () => {
  const menu = $('menu');
  const fiturKey = {Budget:'budget',Tabungan:'tabungan',Hutang:'hutang',Tagihan:'tagihan'};
  const pengaturan = db.pengaturan || {};
  const menuTampil = MENU.filter(([nama]) => !fiturKey[nama] || pengaturan.fitur?.[fiturKey[nama]] !== false);
  menu.replaceChildren(...menuTampil.map(([nama, ikon]) => {
    const b = tombol(nama, () => window.MiTa.navigate(nama), nama === tabAktif ? 'aktif' : '');
    b.dataset.icon = ikon; b.setAttribute('aria-current', nama === tabAktif ? 'page' : 'false'); return b;
  }));
  $('pageTitle').textContent = tabAktif;
  if (tabAktif === 'Pengaturan') {
    window.MiTaPages.pengaturan();
  } else {
    const key = MENU.find(x => x[0] === tabAktif)?.[2] || 'home';
    (window.MiTaPages[key] || window.MiTaPages.home)();
  }
  simpan();
};

function refreshDraft() {
  draf = baca($('teks').value);
  $('chip').hidden = !draf.jumlah;
  $('nominal').value = draf.jumlah || '';
  $('kategori').replaceChildren(...Object.keys(KUNCI).map(k => new Option(k, k)));
  $('rekening').replaceChildren(
    ...Object.keys(db.rek).map(k => new Option(k, k)),
    new Option('QRIS', 'QRIS')
  );
  $('kategori').value = draf.kategori;
  if (![...$('rekening').options].some(o => o.value === draf.rekening)) {
    $('rekening').add(new Option(draf.rekening, draf.rekening));
  }
  $('rekening').value = draf.rekening;
  const typeLabel = draf.tipe === 'masuk' ? 'Pemasukan' : draf.tipe === 'transfer' ? 'Transfer' : 'Pengeluaran';
  $('deteksiInfo').textContent = `${typeLabel} · ${draf.rekening === 'QRIS' ? 'QRIS terdeteksi' : 'rekening terdeteksi'} · periksa sebelum disimpan`;
  dikoreksi = false;
}
$('teks').oninput = refreshDraft;
$('nominal').oninput = () => {
  if (draf) draf.jumlah = Math.max(0, Math.round(Number($('nominal').value) || 0));
};
$('kategori').onchange = () => {
  dikoreksi = true;
  if (draf) {
    draf.kategori = $('kategori').value;
    draf.tipe = draf.kategori === 'Transfer' ? 'transfer' :
      MASUK.includes(draf.kategori) ? 'masuk' : 'keluar';
    $('deteksiInfo').textContent = `Kategori diubah · ${draf.tipe === 'masuk' ? 'Pemasukan' : draf.tipe === 'transfer' ? 'Transfer' : 'Pengeluaran'}`;
  }
};
$('rekening').onchange = () => { if (draf) draf.rekening = $('rekening').value; };
$('chat').onsubmit = e => {
  e.preventDefault();
  if (!draf || !Number($('nominal').value)) {
    $('teks').focus();
    return;
  }
  const kategori = $('kategori').value;
  const pilihanRekening = $('rekening').value;
  // QRIS adalah pilihan pembayaran di dropdown yang sama, bukan rekening saldo.
  const metodePembayaran = pilihanRekening === 'QRIS'
    ? 'QRIS'
    : (pilihanRekening === 'Tunai' ? 'Tunai' :
       ['DANA','ShopeePay','GoPay','OVO'].includes(pilihanRekening) ? 'E-Wallet' : 'Transfer Bank');
  const rekening = pilihanRekening === 'QRIS' ? 'Tunai' : pilihanRekening;
  const tokens = draf.kunci || [];
  if (dikoreksi) tokens.forEach(k => {
    if (k && !['rb','ribu','k','jt','juta','m'].includes(k)) db.belajar[k] = kategori;
  });
  const tipe = kategori === 'Transfer' ? 'transfer' :
    MASUK.includes(kategori) ? 'masuk' : 'keluar';
  db.trx.push({
    id: Date.now(),
    tanggal: MiTa.hariIni(),
    jam: MiTa.jamSekarang(),
    dibuatPada: MiTa.waktuSekarang(),
    catatan: $('teks').value.trim(),
    jumlah: Math.round(Number($('nominal').value)),
    kategori, rekening, tipe, metodePembayaran
  });
  $('teks').value = '';
  $('chip').hidden = true;
  draf = null;
  dikoreksi = false;
  $('bulan').value = MiTa.hariIni().slice(0,7);
  MiTa.refresh();
};
$('teks').addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    $('teks').value='';$('chip').hidden=true;draf=null;
  }
});
$('mata').onclick = () => document.body.classList.toggle('sembunyi');
$('openSettings').onclick = () => window.MiTa.navigate('Pengaturan');
$('gelap').onclick = () => {
  const aktif = document.body.classList.toggle('gelap');
  db.pengaturan ||= {}; db.pengaturan.modeGelap = aktif; simpan();
  try { localStorage.setItem('mitaGelap', aktif ? '1' : ''); } catch (e) {}
};
try { if (localStorage.getItem('mitaGelap')) document.body.classList.add('gelap'); } catch (e) {}
db.pengaturan ||= {};
if (db.pengaturan.modeGelap) document.body.classList.add('gelap');
if (db.pengaturan.ukuranTeks) document.body.dataset.fontSize = db.pengaturan.ukuranTeks.toLowerCase();
if (db.pengaturan.tema) document.body.dataset.theme = db.pengaturan.tema.toLowerCase();
if (db.pengaturan.fotoProfil) {
  const avatar = document.querySelector('.profile-row .avatar');
  if (avatar) { avatar.replaceChildren(); const img=document.createElement('img'); img.src=db.pengaturan.fotoProfil; img.alt='Foto profil'; avatar.append(img); }
}
$('bulan').value = MiTa.hariIni().slice(0,7);
$('todayLabel').textContent = MiTa.formatTanggal(MiTa.hariIni());
$('bulan').onchange = () => MiTa.renderCurrent();
MiTa.renderCurrent();

// Perbarui tanggal/periode mengikuti jam perangkat, termasuk setelah tengah malam.
let tanggalAktifPerangkat = MiTa.hariIni();
const sinkronkanWaktuPerangkat = () => {
  const terbaru = MiTa.hariIni();
  $('todayLabel').textContent = MiTa.formatTanggal(terbaru);
  if (terbaru !== tanggalAktifPerangkat) {
    const periodeLama = tanggalAktifPerangkat.slice(0, 7);
    tanggalAktifPerangkat = terbaru;
    // Hanya geser periode otomatis bila pengguna masih melihat bulan berjalan sebelumnya.
    if ($('bulan').value === periodeLama) {
      $('bulan').value = terbaru.slice(0, 7);
      MiTa.renderCurrent();
    }
  }
};
setInterval(sinkronkanWaktuPerangkat, 30000);
window.addEventListener('focus', sinkronkanWaktuPerangkat);
document.addEventListener('visibilitychange', () => { if (!document.hidden) sinkronkanWaktuPerangkat(); });
