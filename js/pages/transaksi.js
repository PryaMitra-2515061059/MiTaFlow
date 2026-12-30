/* TRANSAKSI — timeline transaksi per bulan. */
window.MiTaPages=window.MiTaPages||{};
window.MiTaPages.transaksi=function(){
 const M=MiTa,isi=$('isi'),list=[...M.bulanIni()].sort((a,b)=>b.tanggal.localeCompare(a.tanggal)||b.id-a.id);
 const income=M.total(list,'masuk'),expense=M.total(list,'keluar');
 isi.replaceChildren();
 const summary=el('div','','page-stats');
 [['Pemasukan',M.rupiah(income),'plus'],['Pengeluaran',M.rupiah(expense),'minus'],['Selisih',M.rupiah(income-expense),income>=expense?'plus':'minus']].forEach(([a,b,c])=>{const x=el('div','','stat-tile');x.append(el('small',a),el('b',b,c));summary.append(x);});
 isi.append(summary);
 const period=el('div','','page-toolbar');period.append(el('span','Periode transaksi'));
 const month=el('input');month.type='month';month.value=$('bulan').value;month.onchange=()=>{$('bulan').value=month.value;MiTa.renderCurrent();};period.append(month);isi.append(period);
 let date='';
 list.forEach(t=>{
  if(t.tanggal!==date){date=t.tanggal;const d=el('div','','date-heading');d.append(el('b',date===M.hariIni()?'Hari ini':new Date(date+'T00:00:00').toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long'})));isi.append(d);}
  const row=el('div','','journal-row');row.append(el('div',t.tipe==='masuk'?'↙':t.tipe==='transfer'?'⇄':'▣','journal-icon '+(t.tipe==='masuk'?'income':t.tipe==='transfer'?'transfer':'expense')));
  const info=el('div','','journal-info');info.append(el('b',t.catatan||t.kategori),el('small',`${t.kategori} · ${t.rekening||'Tunai'} · ${t.metodePembayaran||'Metode lama'} · ${t.jam||''}`));
  const right=el('div','','journal-amount');right.append(el('b',(t.tipe==='masuk'?'+':t.tipe==='transfer'?'⇄ ':'-')+M.rupiah(t.jumlah),t.tipe==='masuk'?'plus':t.tipe==='keluar'?'minus':''),M.hapus(db.trx,t));row.append(info,right);isi.append(row);
 });
 if(!list.length)isi.append(empty('☷','Belum ada transaksi','Transaksi yang kamu catat akan muncul di halaman ini.'));
 window.MiTa.showPageMode('transaksi'); $('transactionPanel').classList.add('journal-panel');
};
function empty(icon,title,desc){const x=el('div','','empty-state');x.append(el('div',icon,'empty-icon'),el('b',title),el('p',desc));return x;}
