/* REKENING — rekening bank dan e-wallet, dikelompokkan dengan saldo aktif. */
window.MiTaPages=window.MiTaPages||{};
window.MiTaPages.rekening=function(){
 const M=MiTa,isi=$('isi');isi.replaceChildren();
 const groups=[
  {title:'Bank',names:['BRI','BNI','SeaBank','Mandiri'],icon:'▤',kind:'Rekening bank'},
  {title:'E-Wallet',names:['DANA','ShopeePay','GoPay','OVO'],icon:'▣',kind:'Dompet digital'},
  {title:'Tunai',names:['Tunai'],icon:'◉',kind:'Uang tunai'},
  {title:'Rekening lainnya',names:Object.keys(db.rek).filter(n=>!['BRI','BNI','SeaBank','Mandiri','DANA','ShopeePay','GoPay','OVO','Tunai'].includes(n)),icon:'◇',kind:'Rekening tambahan'}
 ];
 const names=groups.flatMap(g=>g.names).filter(n=>n in db.rek);
 const total=names.reduce((s,r)=>s+M.saldo(r),0);
 const head=el('div','','account-overview');
 head.append(el('small',`Total saldo · ${names.length} rekening aktif`),el('b',M.rupiah(total),'account-total'),el('p','Saldo gabungan rekening bank, e-wallet, dan tunai.'));
 const add=tombol('+ Rekening baru',()=>document.getElementById('newAccountName')?.focus(),'dark-button');
 head.append(add);isi.append(head);
 groups.forEach(group=>{
  const active=group.names.filter(n=>n in db.rek);
  if(!active.length)return;
  const sh=el('div','','section-heading page-section-head account-group-heading');
  sh.append(el('h3',group.title),el('span',`${active.length} rekening`));isi.append(sh);
  const list=el('div','','account-list');
  active.forEach((r,i)=>{
   const saldo=M.saldo(r),row=el('div','','account-row');
   row.append(el('div',group.icon,'account-icon account-icon-'+group.title.toLowerCase().replace(/[^a-z]/g,'')));
   const info=el('div','','account-main');
   info.append(el('b',r),el('small',group.kind+' · IDR'));
   row.append(info,el('b',M.rupiah(saldo),saldo<0?'minus':''));list.append(row);
  });
  isi.append(list);
 });
 const sh=el('div','','section-heading page-section-head');sh.append(el('h3','Tambah rekening'),el('span','Rekening khusus'));isi.append(sh);
 const form=el('form','','inline-create');
 const name=el('input');name.id='newAccountName';name.placeholder='Nama rekening';name.required=true;
 const amount=el('input');amount.type='number';amount.placeholder='Saldo awal (Rp)';amount.min=0;amount.required=true;
 const btn=el('button','Simpan rekening');btn.type='submit';form.append(name,amount,btn);
 form.onsubmit=e=>{
  e.preventDefault();
  const key=name.value.trim();
  if(!key||key in db.rek){name.setCustomValidity(key in db.rek?'Rekening sudah ada':'Masukkan nama rekening');name.reportValidity();return;}
  db.rek[key]=Number(amount.value);M.refresh();
 };
 isi.append(form);
 window.MiTa.showPageMode('rekening');
};
