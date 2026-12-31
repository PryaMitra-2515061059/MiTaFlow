/* TABUNGAN — saldo terkumpul dan milestone setiap tujuan. */
window.MiTaPages=window.MiTaPages||{};
window.MiTaPages.tabungan=function(){
 const M=MiTa,isi=$('isi');isi.replaceChildren();
 const terkumpul=db.tabungan.reduce((s,g)=>s+Number(g.ada||0),0),target=db.tabungan.reduce((s,g)=>s+Number(g.target||0),0);
 const head=el('div','','saving-head');head.append(el('small',`Saldo ditabung · ${db.tabungan.length} target`),el('b',M.rupiah(terkumpul),'saving-total'),el('p',`${M.rupiah(target)} total target`));
 const add=tombol('+ Tambah target',()=>document.getElementById('newSavingName')?.focus(),'dark-button');head.append(add);isi.append(head);
 const chart=el('div','','saving-chart');
 const deposits=db.tabungan.flatMap(g=>(Array.isArray(g.riwayatSetor)?g.riwayatSetor:[]).map(r=>({tanggal:r.tanggal||'',jumlah:Number(r.jumlah||0)}))).filter(r=>r.jumlah>0).sort((a,b)=>new Date(a.tanggal)-new Date(b.tanggal));
 if(deposits.length){
  let running=0;const values=[0,...deposits.map(r=>(running+=r.jumlah))],max=Math.max(...values,1),w=900,h=145,pad=12;
  const pts=values.map((v,i)=>`${pad+i*(w-2*pad)/(values.length-1)},${h-25-(v/max)*(h-42)}`),area=`${pad},${h-25} ${pts.join(' ')} ${w-pad},${h-25}`;
  const fmtDate=v=>M.formatTanggal(v,{day:'numeric',month:'short'})||'Setoran';
  chart.innerHTML=`<svg class="saving-flow-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="Grafik perkembangan setoran tabungan"><defs><linearGradient id="savingFlowFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#56836d" stop-opacity=".22"/><stop offset="100%" stop-color="#56836d" stop-opacity="0"/></linearGradient></defs><polygon points="${area}" fill="url(#savingFlowFill)"/><polyline points="${pts.join(' ')}" fill="none" stroke="#56836d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>${pts.slice(1).map(pt=>{const [x,y]=pt.split(',');return `<circle cx="${x}" cy="${y}" r="4" fill="#56836d" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/>`;}).join('')}</svg><div class="chart-caption"><span>Awal</span><span>${fmtDate(deposits[0].tanggal)}</span><span>${fmtDate(deposits[deposits.length-1].tanggal)}</span></div>`;
 }else{
  chart.classList.add('saving-chart-empty');
  chart.innerHTML='<div class="saving-empty-state"><span>◎</span><b>Belum ada setoran</b><small>Grafik akan terbentuk setelah kamu mulai menabung.</small></div>';
 }
 isi.append(chart);
 const sh=el('div','','section-heading page-section-head');sh.append(el('h3','Target tabungan'),el('span',`${db.tabungan.length} target`));isi.append(sh);
 const list=el('div','','saving-list');
 db.tabungan.forEach(g=>{
  const pct=g.target?Math.min(100,Math.round(g.ada/g.target*100)):0,row=el('div','','saving-row');
  row.append(el('div','◎','saving-icon'));const body=el('div','','saving-main');body.append(el('b',g.nama),el('small',`${M.rupiah(g.ada)} terkumpul dari ${M.rupiah(g.target)}`));
  const track=el('div','','saving-track');track.append(el('span'));track.firstChild.style.width=pct+'%';body.append(track,el('small',pct+'% tercapai'));
  const actions=el('div','','saving-actions');const inp=el('input');inp.type='number';inp.min=1;inp.placeholder='Setor Rp';const pay=tombol('Setor',()=>{const n=Number(inp.value);if(n>0){g.ada=Number(g.ada||0)+n;g.riwayatSetor=Array.isArray(g.riwayatSetor)?g.riwayatSetor:[];g.riwayatSetor.push({tanggal:M.hariIni(),jam:M.jamSekarang(),dibuatPada:M.waktuSekarang(),jumlah:n});M.refresh();}},'mini-dark');
  actions.append(inp,pay,M.hapus(db.tabungan,g));row.append(body,actions);list.append(row);
 });
 if(!db.tabungan.length)list.append(el('p','Belum ada target tabungan. Buat target pertamamu.'));
 isi.append(list);
 const form=el('form','','inline-create');const name=el('input');name.id='newSavingName';name.placeholder='Nama target, misalnya Dana darurat';name.required=true;
 const amount=el('input');amount.type='number';amount.min=1;amount.placeholder='Target (Rp)';amount.required=true;
 const btn=el('button','+ Tambah milestone');btn.type='submit';form.append(name,amount,btn);
 form.onsubmit=e=>{e.preventDefault();db.tabungan.push({nama:name.value.trim(),target:Number(amount.value),ada:0,dibuatPada:M.waktuSekarang(),tanggalDibuat:M.hariIni()});M.refresh();};isi.append(form);
 window.MiTa.showPageMode('tabungan');
};
