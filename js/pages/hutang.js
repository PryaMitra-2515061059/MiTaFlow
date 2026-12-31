/* HUTANG & PIUTANG — dua tampilan terpisah dalam satu halaman. */
window.MiTaPages=window.MiTaPages||{};
let tabHutangPiutang=window.tabHutangPiutang||'hutang';
window.MiTaPages.hutang=function(){
 const M=MiTa,isi=$('isi');
 let jenis=tabHutangPiutang;
 db.hutang ||= [];
 db.piutang ||= [];

 function render(){
  isi.replaceChildren();
  const records=jenis==='hutang'?db.hutang:db.piutang;
  const title=jenis==='hutang'?'Hutang':'Piutang';
  const belum=records.filter(x=>!x.lunas).reduce((s,x)=>s+Math.max(0,Number(x.jumlah||0)-Number(x.dibayar||0)),0);
  const lunas=records.filter(x=>x.lunas||Number(x.dibayar||0)>=Number(x.jumlah||0)).length;

  const wrap=el('div','','debt-page');
  const top=el('div','','debt-toolbar');
  const tabs=el('div','','debt-tabs');
  const debtBtn=tombol('Hutang',()=>{jenis='hutang';tabHutangPiutang=jenis;render();},jenis==='hutang'?'selected':'');
  const creditBtn=tombol('Piutang',()=>{jenis='piutang';tabHutangPiutang=jenis;render();},jenis==='piutang'?'selected':'');
  tabs.append(debtBtn,creditBtn);
  const add=tombol('+ Catat baru',()=>{form.hidden=!form.hidden;},'debt-add');
  top.append(tabs,add);wrap.append(top);

  const list=el('div','','debt-cards');
  records.forEach((item,index)=>{
   const total=Math.max(0,Number(item.jumlah||0));
   const paid=item.lunas?total:Math.min(total,Math.max(0,Number(item.dibayar||0)));
   const progress=total?Math.round(paid/total*100):0;
   const remaining=Math.max(0,total-paid);
   const row=el('div','','debt-card');
   const avatar=el('div',jenis==='hutang'?'♙':'♧','debt-avatar');
   const info=el('div','','debt-card-info');
   info.append(el('b',item.nama||'Tanpa nama'));
   let due='Belum ada jatuh tempo';
   if(item.jatuhTempo){
    const d=new Date(item.jatuhTempo+'T00:00:00');
    due='Jatuh tempo '+d.toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
    const today=new Date();today.setHours(0,0,0,0);
    if(d<today && remaining>0)due='Lewat jatuh tempo';
   }
   info.append(el('small',item.lunas||remaining===0?'Sudah lunas':due,item.lunas||remaining===0?'debt-paid':''));
   const track=el('div','','debt-progress');const fill=el('span','','debt-progress-fill');fill.style.width=progress+'%';track.append(fill);
   const pct=el('span',progress+'%','debt-percent');
   const value=el('div','','debt-card-value');
   value.append(el('b',M.rupiah(remaining)),el('small','dari '+M.rupiah(total)));
   row.append(avatar,info,track,pct,value);
   row.title='Klik untuk memperbarui pembayaran';
   row.onclick=()=>{
    const input=prompt('Masukkan total yang sudah '+(jenis==='hutang'?'dibayar':'diterima')+' (Rp):',String(paid));
    if(input===null)return;
    const amount=Number(input);
    if(!Number.isFinite(amount)||amount<0){alert('Masukkan nominal yang valid.');return;}
    item.dibayar=Math.min(total,amount);item.lunas=item.dibayar>=total;M.refresh();
   };
   list.append(row);
  });
  if(!records.length){
   const empty=el('div','','debt-empty');
   empty.append(el('div','♙','debt-empty-icon'),el('b',jenis==='hutang'?'Belum ada hutang':'Belum ada piutang'),
    el('p',jenis==='hutang'?'Catat pinjaman atau kewajiban yang perlu kamu bayarkan.':'Catat uang yang dipinjam orang lain dan perlu kamu terima kembali.'));
   list.append(empty);
  }
  wrap.append(list);
  if(lunas>0)wrap.append(el('div','✓  '+lunas+' sudah lunas','debt-paid-count'));

  const form=el('form','','debt-form');form.hidden=true;
  const formTitle=el('b',jenis==='hutang'?'Catat hutang baru':'Catat piutang baru','debt-form-title');
  const name=el('input');name.placeholder=jenis==='hutang'?'Nama pemberi pinjaman / keterangan':'Nama peminjam / keterangan';name.required=true;
  const amount=el('input');amount.type='number';amount.min='1';amount.placeholder='Jumlah total (Rp)';amount.required=true;
  const paid=el('input');paid.type='number';paid.min='0';paid.placeholder=jenis==='hutang'?'Sudah dibayar (Rp)':'Sudah diterima (Rp)';paid.value='0';
  const due=el('input');due.type='date';due.setAttribute('aria-label','Tanggal jatuh tempo');
  const save=el('button','Simpan catatan');save.type='submit';
  form.append(formTitle,name,amount,paid,due,save);
  form.onsubmit=e=>{
   e.preventDefault();
   const total=Number(amount.value),settled=Math.min(total,Math.max(0,Number(paid.value)||0));
   records.push({id:Date.now(),nama:name.value.trim(),jumlah:total,dibayar:settled,lunas:settled>=total,jatuhTempo:due.value||'',tanggalDibuat:M.hariIni(),dibuatPada:M.waktuSekarang()});
   M.refresh();
  };
  wrap.append(form);
  isi.append(wrap);
  M.showPageMode('hutang');
 }
 render();
};
