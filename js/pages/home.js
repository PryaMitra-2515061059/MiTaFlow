/* HOME — dashboard ringkasan bergaya Money Journal, data tetap memakai db MiTaFlow. */
window.MiTaPages = window.MiTaPages || {};
window.MiTaPages.home = function () {
  const M=MiTa, list=M.bulanIni(), masuk=M.total(list,'masuk'), keluar=M.total(list,'keluar');
  const saldo=Object.keys(db.rek).reduce((s,r)=>s+M.saldo(r),0);
  const totalBudget=Object.values(db.budgetKategori||{}).reduce((s,v)=>s+Number(v||0),0)||Number(db.budget||0);
  const fmt=n=>M.rupiah(n), pct=totalBudget>0?Math.min(100,Math.round(keluar/totalBudget*100)):0;
  $('ringkas').className='summary-card home-summary';
  $('ringkas').replaceChildren();
  const total=document.createElement('div'); total.className='home-balance';
  total.innerHTML='<small>Total saldo · '+Object.keys(db.rek).length+' rekening</small>';
  const amount=el('strong',fmt(saldo)); total.append(amount);
  const cash=document.createElement('div'); cash.className='home-metric';
  cash.innerHTML='<small>Cashflow bulan ini</small>'; cash.append(el('b',(masuk-keluar>=0?'+':'')+fmt(masuk-keluar),masuk>=keluar?'plus':'minus'));
  const budget=document.createElement('div'); budget.className='home-metric';
  budget.innerHTML='<small>Sisa budget</small>'; budget.append(el('b',totalBudget?fmt(totalBudget-keluar):'Belum diatur'));
  const meter=document.createElement('div'); meter.className='home-meter';
  meter.innerHTML='<div class="meter-track"><span style="width:'+pct+'%"></span></div><small>'+pct+'% budget terpakai</small>';
  $('ringkas').append(total,cash,budget,meter);
  const ikon={Transaksi:'☷',Budget:'◷',Tabungan:'♧',Rekening:'▣',Hutang:'♙'};
  $('quickLinks').replaceChildren(...Object.entries(ikon).map(([n,i])=>{const b=tombol(n,()=>MiTa.navigate(n),'quick-action');b.dataset.icon=i;return b;}));
  $('listHeading').textContent='Hari ini';
  const isi=$('isi'); isi.replaceChildren();
  const today=[...list].filter(t=>t.tanggal===M.hariIni()).sort((a,b)=>b.id-a.id);
  const show=today.length?today:[...list].sort((a,b)=>b.tanggal.localeCompare(a.tanggal)||b.id-a.id).slice(0,4);
  if(show.length) {
    const sumOut=show.filter(t=>t.tipe==='keluar').reduce((s,t)=>s+t.jumlah,0);
    const label=el('div','', 'day-total'); label.append(el('span',today.length?'Pengeluaran hari ini':'Transaksi terbaru'),el('b','-'+fmt(sumOut),'minus')); isi.append(label);
  }
  show.forEach(t=>{
    const row=el('div','','journal-row');
    const ico=el('div',t.tipe==='masuk'?'↙':t.tipe==='transfer'?'⇄':'▣','journal-icon '+(t.tipe==='masuk'?'income':t.tipe==='transfer'?'transfer':'expense'));
    const info=el('div','','journal-info'); info.append(el('b',t.catatan||t.kategori),el('small',`${t.rekening||'Tunai'} · ${t.kategori} · ${t.tanggal}`));
    const right=el('div','','journal-amount'); right.append(el('b',(t.tipe==='masuk'?'+':t.tipe==='transfer'?'⇄ ':'-')+fmt(t.jumlah),t.tipe==='masuk'?'plus':t.tipe==='keluar'?'minus':''),M.hapus(db.trx,t));
    row.append(ico,info,right); isi.append(row);
  });
  if(!show.length)isi.append(el('p','Belum ada transaksi. Catat transaksi pertamamu melalui kolom di bawah.'));
  window.MiTa.showPageMode('home');
  $('ringkas').hidden=false; $('welcomePanel').hidden=true;
  $('transactionPanel').classList.add('journal-panel');
};
