/* BUDGET — kartu ringkasan dan progres pengeluaran per kategori. */
window.MiTaPages=window.MiTaPages||{};
/* Ilustrasi kategori agar nama kategori tidak memenuhi area ikon. */
function iconKategori(nama){
 const s=String(nama||'').toLowerCase();
 const map=[
  [/makan|minum|kuliner|restoran|kopi|jajan/,'🍜'],[/transport|bensin|bbm|parkir|ojek|grab|gojek/,'🚗'],
  [/belanja|pakaian|fashion|aksesoris/,'🛍️'],[/rumah|kos|sewa|listrik|air|internet/,'🏠'],
  [/kesehatan|obat|dokter|medis/,'💊'],[/pendidikan|kuliah|sekolah|buku/,'📚'],
  [/hiburan|film|game|musik|liburan/,'🎬'],[/tagihan|cicilan|pajak/,'🧾'],
  [/gaji|pendapatan|bonus|pemasukan/,'💰'],[/tabungan|investasi/,'🐷']
 ];
 const found=map.find(([re])=>re.test(s));return found?found[1]:'🧩';
}
window.MiTaPages.budget=function(){
 const M=MiTa,isi=$('isi'),list=M.bulanIni().filter(t=>t.tipe==='keluar'),total=list.reduce((s,t)=>s+t.jumlah,0),sisa=(db.budget||0)-total;
 const per={};list.forEach(t=>per[t.kategori]=(per[t.kategori]||0)+t.jumlah);
 isi.replaceChildren();
 const summary=el('div','','budget-overview');
 const left=el('div');left.append(el('small','Tersisa'),el('b',M.rupiah(sisa),sisa>=0?'plus':'minus'));
 const right=el('div');right.append(el('small','Budget bulanan'),el('b',M.rupiah(db.budget||0)));
 const pct=db.budget?Math.round(total/db.budget*100):0;
 const track=el('div','','budget-track');track.append(el('span','',''));track.firstChild.style.width=Math.min(100,pct)+'%';
 summary.append(left,right,track,el('small',`${M.rupiah(total)} terpakai · ${pct}%`));isi.append(summary);
 const head=el('div','','section-heading page-section-head');head.append(el('h3','Rincian budget'),el('span','Berdasarkan kategori'));isi.append(head);
 const cards=el('div','','budget-list');
 Object.entries(per).sort((a,b)=>b[1]-a[1]).forEach(([cat,n])=>{
  const row=el('div','','budget-row');
  const icon=el('div',iconKategori(cat),'category-dot');icon.setAttribute('aria-label',`Kategori ${cat}`);icon.setAttribute('role','img');row.append(icon);
  const body=el('div','','budget-row-main');body.append(el('b',cat),el('small',M.rupiah(n)));
  const p=el('progress');p.max=db.budget||total||1;p.value=n;body.append(p);
  row.append(body,el('b',M.rupiah(n),'budget-value'));cards.append(row);
 });
 if(!Object.keys(per).length)cards.append(el('p','Belum ada pengeluaran pada periode ini.'));
 isi.append(cards);
 const form=el('form','','budget-form');form.append(el('div','Atur batas pengeluaran','form-title'));
 const input=el('input');input.type='number';input.min=0;input.placeholder='Masukkan budget bulanan';input.value=db.budget||'';input.required=true;
 const btn=el('button','Simpan budget');btn.type='submit';form.append(input,btn);
 form.onsubmit=e=>{e.preventDefault();db.budget=Number(input.value);M.refresh();};isi.append(form);
 window.MiTa.showPageMode('budget');
};
