/* TAGIHAN — daftar pengingat rutin dan aksi bayar. */
window.MiTaPages=window.MiTaPages||{};
window.MiTaPages.tagihan=function(){
 const M=MiTa,isi=$('isi');isi.replaceChildren();const bln=M.hariIni().slice(0,7),belum=db.tagihan.filter(g=>g.dibayar!==bln).reduce((s,g)=>s+Number(g.jumlah),0);
 const summary=el('div','','bill-summary');summary.append(el('small','Tagihan belum dibayar'),el('b',M.rupiah(belum),belum?'minus':'plus'),el('span',`${db.tagihan.length} tagihan terdaftar`));isi.append(summary);
 const sh=el('div','','section-heading page-section-head');sh.append(el('h3','Daftar tagihan'),el('span','Pembayaran bulanan'));isi.append(sh);
 const list=el('div','','bill-list');
 db.tagihan.forEach(g=>{const paid=g.dibayar===bln,row=el('div','','bill-row');row.append(el('div','▤','bill-icon'));const info=el('div','','bill-main');info.append(el('b',g.nama),el('small',paid?'Sudah dibayar bulan ini':'Belum dibayar'));row.append(info,el('b',M.rupiah(g.jumlah)),tombol(paid?'Lunas':'Bayar',()=>{if(paid)return;g.dibayar=bln;db.trx.push({id:Date.now(),tanggal:M.hariIni(),jam:M.jamSekarang(),dibuatPada:M.waktuSekarang(),catatan:g.nama,jumlah:g.jumlah,kategori:'Tagihan',rekening:'Tunai',tipe:'keluar'});M.refresh();},'mini-dark '+(paid?'paid-button':'')),M.hapus(db.tagihan,g));list.append(row);});
 if(!db.tagihan.length){const empty=el('div','','empty-state');empty.append(el('div','▤','empty-icon'),el('b','Belum ada tagihan'),el('p','Catat tagihan rutin seperti listrik, internet, langganan, atau kos. Saat dibayar, pengeluaran akan tercatat otomatis.'));list.append(empty);}
 isi.append(list);
 const form=el('form','','inline-create');const name=el('input');name.placeholder='Nama tagihan';name.required=true;const amount=el('input');amount.type='number';amount.min=1;amount.placeholder='Jumlah (Rp)';amount.required=true;const btn=el('button','+ Tagihan baru');btn.type='submit';form.append(name,amount,btn);form.onsubmit=e=>{e.preventDefault();db.tagihan.push({nama:name.value.trim(),jumlah:Number(amount.value),dibuatPada:M.waktuSekarang(),tanggalDibuat:M.hariIni()});M.refresh();};isi.append(form);
 window.MiTa.showPageMode('tagihan');
};
