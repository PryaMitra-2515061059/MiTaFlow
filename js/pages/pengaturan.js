/* PENGATURAN MITAFLOW — preferensi akun, keuangan, tampilan, dan data. */
window.MiTaPages=window.MiTaPages||{};
window.MiTaPages.pengaturan=function(){
 const M=MiTa, isi=$('isi');
 db.pengaturan ||= {};
 const cfg=db.pengaturan;
 const defaults={namaAkun:'Ruang Keuangan',mataUang:'IDR',kursUSD:15850,awalBulan:1,ukuranTeks:'Normal',tema:'Bawaan',fitur:{budget:true,tabungan:true,hutang:true,tagihan:true},pinAktif:false};
 Object.keys(defaults).forEach(k=>{if(cfg[k]===undefined)cfg[k]=defaults[k]});
 cfg.fitur={...defaults.fitur,...(cfg.fitur||{})};

 const page=el('div','','settings-page');
 const sideName=document.querySelector('.profile-row b'),sideAvatar=document.querySelector('.profile-row .avatar');
 if(sideName)sideName.textContent=cfg.namaAkun;if(sideAvatar)sideAvatar.textContent=(cfg.namaAkun||'R').trim().charAt(0).toUpperCase();
 function section(title,desc){
  const block=el('section','','settings-section');
  const h=el('div','','settings-section-head');h.append(el('h3',title),el('p',desc));
  const card=el('div','','settings-card');block.append(h,card);page.append(block);return card;
 }
 function row(card,title,desc,value,action,opts={}){
  const r=el('button','','settings-row');r.type='button';if(opts.danger)r.dataset.danger='true';r.append(el('span',title,'settings-row-title'));
  const left=el('span','','settings-row-left');left.append(el('b',title),el('small',desc)); 
  const right=el('span','','settings-row-right');if(value)right.append(el('span',value,'settings-row-value'));
  if(opts.toggle){const sw=el('span','','settings-switch'+(opts.checked?' on':''));sw.append(el('i'));right.append(sw)}
  else right.append(el('span','›','settings-chevron'));
  r.replaceChildren(left,right);r.onclick=action;card.append(r);return r;
 }
 function save(){simpan();M.refresh();}
 function download(name,content,type){
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}));
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 function fileInput(accept,callback){
  const input=el('input');input.type='file';input.accept=accept;input.hidden=true;
  input.onchange=async()=>{const f=input.files?.[0];if(f)await callback(f);};document.body.append(input);input.click();input.remove();
 }
 const akun=section('Akun','Kelola foto profil dan nama akun. Simpan perubahan setelah selesai.');
 let pendingPhoto=cfg.fotoProfil||'';
 const accountBox=el('div','','settings-account-editor');
 const photoRow=el('div','','settings-account-photo-row');
 const avatar=el('div','','settings-avatar settings-avatar-preview');
 function paintAvatar(){
  avatar.replaceChildren();
  if(pendingPhoto){const img=el('img');img.src=pendingPhoto;img.alt='Pratinjau foto profil';avatar.append(img);}
  else avatar.textContent=(name.value||cfg.namaAkun||'R').trim().charAt(0).toUpperCase();
 }
 const profileBody=el('div','','settings-account-photo-actions');
 profileBody.append(el('b','Foto profil'),el('small','Pilih foto yang ingin digunakan pada menu akun.'));
 const photoActions=el('div','','settings-account-actions');
 const uploadPhoto=tombol('Unggah foto',()=>fileInput('image/*',f=>{
  if(!f.type.startsWith('image/')){alert('Pilih file gambar yang valid.');return;}
  if(f.size>2*1024*1024){alert('Ukuran foto maksimal 2 MB.');return;}
  const reader=new FileReader();reader.onload=()=>{pendingPhoto=String(reader.result||'');paintAvatar();};reader.readAsDataURL(f);
 }));
 uploadPhoto.classList.add('settings-account-action');
 const removePhoto=tombol('Hapus foto',()=>{pendingPhoto='';paintAvatar();});
 removePhoto.classList.add('settings-account-action','secondary');
 photoActions.append(uploadPhoto,removePhoto);profileBody.append(photoActions);
 photoRow.append(avatar,profileBody);accountBox.append(photoRow);
 const nameBlock=el('div','','settings-account-name');
 const nameLabel=el('label','Nama akun');const name=el('input');name.type='text';name.value=cfg.namaAkun||'';name.placeholder='Masukkan nama akun';name.maxLength=60;
 nameLabel.append(name);nameBlock.append(nameLabel);accountBox.append(nameBlock);
 name.addEventListener('input',()=>{if(!pendingPhoto)paintAvatar();});
 const saveAccount=tombol('Simpan perubahan',()=>{
  const value=name.value.trim();
  if(!value){name.setCustomValidity('Nama akun tidak boleh kosong.');name.reportValidity();return;}
  name.setCustomValidity('');
  cfg.namaAkun=value;
  if(pendingPhoto)cfg.fotoProfil=pendingPhoto;else delete cfg.fotoProfil;
  simpan();
  const label=document.querySelector('.profile-row b');
  const mark=document.querySelector('.profile-row .avatar');
  if(label)label.textContent=value;
  if(mark){mark.replaceChildren();if(cfg.fotoProfil){const img=el('img');img.src=cfg.fotoProfil;img.alt='Foto profil';mark.append(img);}else mark.textContent=value.charAt(0).toUpperCase();}
  alert('Perubahan akun berhasil disimpan.');
 });
 saveAccount.classList.add('settings-account-save');
 accountBox.append(saveAccount);akun.append(accountBox);
 const demo=el('div','','settings-inline-note settings-version-note');
 const version=el('span','v1.0','settings-version');
 demo.append(el('b','Versi MiTaFlow'),version,el('small','Data tersimpan secara lokal di perangkat ini. Buat backup secara berkala agar data tetap aman.'));
 akun.append(demo);
 const finance=section('Keuangan','Memengaruhi format dan periode pencatatan');
 row(finance,'Mata uang utama','Semua total ditampilkan dalam mata uang ini',cfg.mataUang+' — '+({IDR:'Rupiah',USD:'US Dollar',SGD:'Dollar Singapura'}[cfg.mataUang]||''),()=>{
  const v=prompt('Pilih kode mata uang: IDR, USD, atau SGD',cfg.mataUang);if(!v)return;
  const code=v.trim().toUpperCase();if(!['IDR','USD','SGD'].includes(code)){alert('Pilihan mata uang belum didukung.');return;}cfg.mataUang=code;save();
 });
 row(finance,'Kurs manual','Dipakai untuk mengonversi tampilan mata uang asing','1 USD = '+Number(cfg.kursUSD).toLocaleString('id-ID'),()=>{
  const v=prompt('Masukkan nilai 1 USD dalam Rupiah:',cfg.kursUSD);if(v===null)return;
  const n=Number(v);if(!Number.isFinite(n)||n<=0){alert('Kurs harus berupa angka lebih dari 0.');return;}cfg.kursUSD=n;save();
 });
 row(finance,'Awal periode bulanan','Menentukan tanggal mulai periode budget','Tanggal '+cfg.awalBulan,()=>{
  const v=prompt('Tanggal awal periode (1–28):',cfg.awalBulan);if(v===null)return;
  const n=Number(v);if(!Number.isInteger(n)||n<1||n>28){alert('Masukkan tanggal 1 sampai 28.');return;}cfg.awalBulan=n;save();
 });

 const capture=section('Pencatatan','Cara transaksi dibaca dan dicatat lewat kolom chat');
 row(capture,'Kategori','Kategori transaksi yang tersedia',Object.keys(KUNCI).length+' kategori',()=>{
  const v=prompt('Kategori saat ini:\n'+Object.keys(KUNCI).join(', ')+'\n\nMasukkan nama kategori baru:');
  if(!v||!v.trim())return;const label=v.trim();if(KUNCI[label]){alert('Kategori sudah tersedia.');return;}
  KUNCI[label]='';cfg.kategoriTambahan||=[];cfg.kategoriTambahan.push(label);save();
 });
 row(capture,'Aturan kata kunci','Kata yang dipelajari dari koreksi transaksi',Object.keys(db.belajar||{}).length+' aturan · '+Object.keys(db.belajar||{}).length+' hasil belajar',()=>{
  const entries=Object.entries(db.belajar||{});alert(entries.length?entries.map(([k,v])=>k+' → '+v).join('\n'):'Belum ada aturan kata kunci yang dipelajari.');
 });
 row(capture,'Aksi cepat','Perintah cepat dari kolom chat','7 perintah · 2 di menu +',()=>alert('Aksi cepat tersedia melalui kolom pencatatan transaksi. Ketik nominal, kategori, dan rekening untuk membuat transaksi.'));

 const display=section('Tampilan','Atur tampilan agar nyaman digunakan');
 row(display,'Mode gelap','Tampilan gelap untuk tempat redup',document.body.classList.contains('gelap')?'Aktif':'Nonaktif',()=>{
  document.body.classList.toggle('gelap');cfg.modeGelap=document.body.classList.contains('gelap');simpan();M.renderCurrent();
 },{toggle:true,checked:document.body.classList.contains('gelap')});
 row(display,'Tema','Warna halaman, tombol, dan menu',cfg.tema,()=>{
  const v=prompt('Tema tampilan: Bawaan atau Hijau',cfg.tema);if(!v)return;
  if(!['Bawaan','Hijau'].includes(v)){alert('Tema yang tersedia: Bawaan atau Hijau.');return;}cfg.tema=v;document.body.dataset.theme=v.toLowerCase();save();
 });
 row(display,'Ukuran teks','Besar-kecil huruf di semua halaman',cfg.ukuranTeks,()=>{
  const v=prompt('Ukuran teks: Kecil, Normal, atau Besar',cfg.ukuranTeks);if(!v)return;
  const val=v[0].toUpperCase()+v.slice(1).toLowerCase();if(!['Kecil','Normal','Besar'].includes(val)){alert('Pilihan tidak tersedia.');return;}cfg.ukuranTeks=val;document.body.dataset.fontSize=val.toLowerCase();save();
 });
 row(display,'Fitur','Tampilkan atau sembunyikan halaman tertentu',Object.values(cfg.fitur).filter(Boolean).length+' fitur tampil',()=>{
  const keys=Object.keys(cfg.fitur),lines=keys.map((k,i)=>(i+1)+'. '+k+' — '+(cfg.fitur[k]?'tampil':'tersembunyi')).join('\n');
  const v=prompt('Masukkan nomor fitur untuk mengubah visibilitas:\n'+lines);if(!v)return;const i=Number(v)-1;if(!Number.isInteger(i)||!keys[i])return;cfg.fitur[keys[i]]=!cfg.fitur[keys[i]];save();
 });
 row(display,'Pintasan Home','Menu di bawah total saldo','5 menu',()=>alert('Pintasan Home mengikuti menu utama MiTaFlow.'));

 const security=section('Keamanan','Pengaturan akses aplikasi');
 row(security,'Kunci dengan PIN','PIN 6 digit untuk membuka halaman pengaturan',cfg.pinAktif?'Aktif':'Nonaktif',()=>{
  if(!cfg.pinAktif){const pin=prompt('Buat PIN 6 digit:');if(!pin)return;if(!/^\d{6}$/.test(pin)){alert('PIN harus terdiri dari 6 angka.');return;}cfg.pinHash=pin;cfg.pinAktif=true;alert('PIN tersimpan di perangkat ini.');}
  else {const pin=prompt('Masukkan PIN saat ini untuk menonaktifkan:');if(pin!==cfg.pinHash){alert('PIN tidak sesuai.');return;}cfg.pinAktif=false;delete cfg.pinHash;}
  save();
 },{toggle:true,checked:cfg.pinAktif});

 const backup=section('Sinkron & backup','Data tersimpan di perangkat ini. Simpan salinan backup secara berkala.');
 const drive=el('div','','settings-drive');drive.append(el('span','▲','settings-drive-icon'),el('span','','settings-drive-copy'));
 drive.lastChild.append(el('b','Google Drive'),el('small','Integrasi Google Drive belum tersedia di versi MiTaFlow ini.'));backup.append(drive);
 row(backup,'Backup penuh (.json)','Data transaksi, rekening, budget, tabungan, hutang, dan pengaturan','Unduh backup',()=>{
  download('mitaflow-backup-'+MiTa.hariIni()+'.json',JSON.stringify({app:'MiTaFlow',version:1,exportedAt:new Date().toISOString(),data:db},null,2),'application/json');
 });
 row(backup,'Restore dari backup','Pulihkan data dari file backup MiTaFlow','Pilih file',()=>fileInput('.json,application/json',async f=>{
  try{const parsed=JSON.parse(await f.text());const incoming=parsed.data||parsed;if(!incoming||!Array.isArray(incoming.trx)||!incoming.rek)throw Error('Format backup tidak dikenali.');
   if(!confirm('Pulihkan backup? Data saat ini akan diganti.'))return;db=incoming;db.pengaturan||={};simpan();alert('Backup berhasil dipulihkan.');M.renderCurrent();
  }catch(e){alert('File backup tidak valid: '+e.message);}
 }));

 const dataSec=section('Data','Impor, ekspor, dan pengelolaan data');
 row(dataSec,'Import CSV','Impor transaksi dari file CSV sederhana','Pilih file',()=>fileInput('.csv,text/csv',async f=>{
  const text=await f.text(),lines=text.trim().split(/\r?\n/);if(lines.length<2){alert('CSV tidak berisi transaksi.');return;}
  const headers=lines.shift().split(',').map(x=>x.trim().toLowerCase());const idx=k=>headers.indexOf(k);
  const dateI=idx('tanggal'),noteI=idx('catatan'),amountI=idx('jumlah'),catI=idx('kategori'),accI=idx('rekening'),typeI=idx('tipe');
  if([dateI,noteI,amountI].some(i=>i<0)){alert('Kolom wajib: tanggal,catatan,jumlah.');return;}
  let count=0;for(const line of lines){const cols=line.split(',');const amount=Number((cols[amountI]||'').replace(/[^\d.-]/g,''));if(!amount)continue;const category=catI>=0?(cols[catI]||'Lainnya'):'Lainnya';
   db.trx.push({id:Date.now()+count,tanggal:cols[dateI]||MiTa.hariIni(),catatan:cols[noteI]||'Import CSV',jumlah:Math.abs(amount),kategori:category,rekening:accI>=0&&db.rek[cols[accI]]!==undefined?cols[accI]:'Tunai',tipe:typeI>=0?cols[typeI]:(MASUK.includes(category)?'masuk':'keluar')});count++;
  }save();alert(count+' transaksi berhasil diimpor.');
 }));
 row(dataSec,'Export CSV','Unduh transaksi dengan seluruh data','Unduh CSV',()=>{
  const rows=[['tanggal','catatan','jumlah','kategori','rekening','tipe','metodePembayaran'],...db.trx.map(t=>[t.tanggal,t.catatan,t.jumlah,t.kategori,t.rekening,t.tipe,t.metodePembayaran||''])];
  const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\n');download('mitaflow-transaksi.csv','\uFEFF'+csv,'text/csv;charset=utf-8');
 });
 row(dataSec,'Data contoh aktif','Data transaksi dan akun contoh pada perangkat ini',db.trx.length+' transaksi',()=>{
  if(!confirm('Kosongkan seluruh transaksi, saldo rekening, budget, tabungan, hutang, piutang, dan tagihan?'))return;
  db.trx=[];db.rek=Object.fromEntries(Object.keys(db.rek).map(k=>[k,0]));db.budget=0;db.tabungan=[];db.hutang=[];db.piutang=[];db.tagihan=[];save();
 });
 row(dataSec,'Sampah','Penghapusan dan pemulihan item', 'Belum tersedia',()=>alert('Tempat sampah belum tersedia pada versi ini. Data yang dihapus dari halaman tidak dapat dipulihkan kecuali melalui backup.'));

 const help=section('Bantuan','Pelajari cara menggunakan MiTaFlow');
 row(help,'Panduan pemakaian','Cara mencatat transaksi, mengatur budget, dan mengelola rekening','Buka panduan',()=>alert('1. Catat transaksi melalui kolom chat di Beranda.\n2. Kelola saldo pada menu Rekening.\n3. Atur batas pengeluaran pada Budget.\n4. Pantau ringkasan pada Laporan.'));
 const danger=section('Zona bahaya','Tindakan ini memengaruhi data keuangan');
 row(danger,'Reset data','Hapus semua transaksi dan data keuangan. Pengaturan tetap dipertahankan.','Reset',()=>{
  if(!confirm('PERINGATAN: semua data keuangan akan dihapus permanen dari perangkat ini. Lanjutkan?'))return;
  db.trx=[];db.rek=Object.fromEntries(Object.keys(db.rek).map(k=>[k,0]));db.budget=0;db.tabungan=[];db.hutang=[];db.piutang=[];db.tagihan=[];save();alert('Data keuangan berhasil dikosongkan.');M.renderCurrent();
 },{danger:true});

 isi.replaceChildren(page);
 M.showPageMode('pengaturan');
};
