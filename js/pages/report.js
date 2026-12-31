/* REPORT — dashboard laporan lengkap terinspirasi Money Journal.
   Menggunakan data transaksi, rekening, budget, hutang, dan tabungan MiTaFlow. */
window.MiTaPages=window.MiTaPages||{};
window.MiTaPages.report=function(){
 const M=MiTa, isi=$('isi');
 const selected=$('bulan').value || M.hariIni().slice(0,7);
 const [year,month]=selected.split('-').map(Number);
 const dateLabel=new Date(year,month-1,1).toLocaleDateString('id-ID',{month:'long',year:'numeric'});
 const monthLabel=m=>new Date(year,m-1,1).toLocaleDateString('id-ID',{month:'short'});
 const money=n=>M.rupiah(Math.round(Number(n)||0));
 const all=[...db.trx].filter(t=>t.tanggal && t.tanggal.slice(0,7)<=selected);
 const monthTrx=all.filter(t=>t.tanggal.slice(0,7)===selected);
 const prevKey=month===1?`${year-1}-12`:`${year}-${String(month-1).padStart(2,'0')}`;
 const prevTrx=db.trx.filter(t=>t.tanggal?.startsWith(prevKey));
 const total=(arr,type)=>M.total(arr,type);
 const income=total(monthTrx,'masuk'),expense=total(monthTrx,'keluar'),cashflow=income-expense;
 const prevIncome=total(prevTrx,'masuk'),prevExpense=total(prevTrx,'keluar');
 const pctChange=(now,before)=>before===0?(now===0?0:100):Math.round((now-before)/Math.abs(before)*100);
 const signed=(n)=>`${n>0?'+':n<0?'-':''}${Math.abs(n)}%`;
 const savings=(db.tabungan||[]).reduce((s,g)=>s+Number(g.ada||0),0);
 const debt=(db.hutang||[]).filter(h=>!h.lunas).reduce((s,h)=>s+Number(h.jumlah||0),0);
 const receivable=(db.piutang||[]).filter(h=>!h.lunas).reduce((s,h)=>s+Number(h.jumlah||0),0);
 const accountNames=Object.keys(db.rek||{});
 const accountBalance=(name,upto=selected)=>{
  const base=Number(db.rek[name]||0);
  return db.trx.filter(t=>t.tanggal?.slice(0,7)<=upto).reduce((sum,t)=>{
   if(t.tipe==='transfer')return sum+(t.rekening===name?Number(t.jumlah||0):0)-(name==='Tunai'?Number(t.jumlah||0):0);
   return t.rekening!==name?sum:sum+(t.tipe==='masuk'?Number(t.jumlah||0):-Number(t.jumlah||0));
  },base);
 };
 const accounts=accountNames.map(name=>({name,balance:accountBalance(name)}));
 const accountTotal=accounts.reduce((s,a)=>s+a.balance,0);
 const netWorth=accountTotal-debt+receivable;
 const categories={};
 monthTrx.filter(t=>t.tipe==='keluar').forEach(t=>categories[t.kategori||'Belum dikategorikan']=(categories[t.kategori||'Belum dikategorikan']||0)+Number(t.jumlah||0));
 const incomes={};
 monthTrx.filter(t=>t.tipe==='masuk').forEach(t=>incomes[t.kategori||'Pemasukan lain']=(incomes[t.kategori||'Pemasukan lain']||0)+Number(t.jumlah||0));
 const iconFor=(name)=>({
  'Tempat Tinggal':'⌂','Tagihan':'▤','Belanja':'▧','Belanja Harian':'▧','Transportasi':'▰',
  'Belanja Pribadi':'♧','Makan & Minum':'♨','Langganan':'⇄','Biaya Admin':'◎','Gaji':'▣',
  'Pemasukan lain':'↙','Belum dikategorikan':'◌','Kesehatan':'✚','Hiburan':'♫'
 }[name]||'◌');
 const colorFor=(name)=>({
  'Tempat Tinggal':'gold','Tagihan':'purple','Belanja':'green','Belanja Harian':'green',
  'Transportasi':'blue','Belanja Pribadi':'pink','Makan & Minum':'orange',
  'Langganan':'pink','Biaya Admin':'coral','Gaji':'green'
 }[name]||'gray');
 const node=(tag,text='',cls='')=>el(tag,text,cls);
 const section=(title,sub='')=>{const s=node('section','','report-section');const h=node('div','','report-section-head');h.append(node('h3',title));if(sub)h.append(node('span',sub));s.append(h);return s;};
 const delta=(now,before,reverse=false)=>{
  const d=pctChange(now,before),good=reverse?d<=0:d>=0;
  return {text:`${d>0?'↗':d<0?'↘':'→'} ${Math.abs(d)}%`,cls:good?'trend-good':'trend-bad'};
 };
 const stat=(title,value,sub,cls='')=>{const c=node('article','','report-kpi');const top=node('div','','report-kpi-label');top.append(node('span',title));c.append(top,node('b',value,cls),node('small',sub));return c;};

 isi.replaceChildren();
 /* Pilih bulan: tombol kiri/kanan dan input bulan yang sama dengan aplikasi. */
 const controls=node('div','','report-period');
 const prev=node('button','‹','period-arrow');prev.type='button';prev.title='Bulan sebelumnya';
 prev.onclick=()=>{const d=new Date(year,month-2,1);$('bulan').value=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;MiTa.renderCurrent();};
 const picker=node('input');picker.type='month';picker.value=selected;picker.setAttribute('aria-label','Pilih periode laporan');picker.onchange=()=>{if(picker.value){$('bulan').value=picker.value;MiTa.renderCurrent();}};
 const next=node('button','›','period-arrow');next.type='button';next.title='Bulan berikutnya';
 next.onclick=()=>{const d=new Date(year,month,1);$('bulan').value=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;MiTa.renderCurrent();};
 controls.append(prev,picker,next);isi.append(controls);

 /* KPI utama. Net worth = saldo rekening - hutang + piutang yang memang tersimpan. */
 const kpis=node('div','','report-kpis');
 const prevNet=accountNames.reduce((s,n)=>s+accountBalance(n,prevKey),0)
  -(db.hutang||[]).filter(h=>!h.lunas).reduce((s,h)=>s+Number(h.jumlah||0),0)
  +(db.piutang||[]).filter(h=>!h.lunas).reduce((s,h)=>s+Number(h.jumlah||0),0);
 const netDelta=pctChange(netWorth,prevNet);
 kpis.append(
  stat('↗  Net worth',money(netWorth),`${signed(netDelta)} dari bulan lalu`,netDelta>=0?'report-green':'report-red'),
  stat('⇄  Cashflow',(cashflow>=0?'+':'-')+money(Math.abs(cashflow)),`${signed(pctChange(cashflow,prevIncome-prevExpense))} dari bulan lalu`,cashflow>=0?'report-green':'report-red'),
  stat('◷  Budget',money(Math.max(0,Number(db.budget||0)-expense)),`tersisa dari ${money(db.budget||0)}`,'report-green'),
  stat('♧  Tabungan',money(savings),`di ${db.tabungan.length} target tabungan`,'')
 );
 isi.append(kpis);

 /* Grafik 12 bulan: batang pemasukan/pengeluaran dan garis selisih cashflow. */
 const chartSec=section('Pemasukan vs pengeluaran','Bulanan');
 const legend=node('div','','report-legend');
 [['income','+ Pemasukan'],['expense','− Pengeluaran'],['cash','— Selisih (cashflow)']].forEach(([c,t])=>legend.append(node('span',t,'legend-'+c)));
 chartSec.append(legend);
 const annual=node('div','','report-annual-summary');
 const yearIncome=db.trx.filter(t=>t.tanggal?.startsWith(String(year))&&t.tipe==='masuk').reduce((s,t)=>s+Number(t.jumlah||0),0);
 const yearExpense=db.trx.filter(t=>t.tanggal?.startsWith(String(year))&&t.tipe==='keluar').reduce((s,t)=>s+Number(t.jumlah||0),0);
 annual.append(node('b',dateLabel),node('span','+'+money(income),'report-green'),node('span','-'+money(expense),'report-red'),node('b','Selisih '+(cashflow>=0?'+':'-')+money(Math.abs(cashflow)),cashflow>=0?'report-green':'report-red'));
 chartSec.append(annual);
 const chart=node('div','','report-annual-chart');
 const months=Array.from({length:12},(_,i)=>i+1);
 const maxVal=Math.max(1,...months.flatMap(m=>{const key=`${year}-${String(m).padStart(2,'0')}`;const a=db.trx.filter(t=>t.tanggal?.startsWith(key));return [total(a,'masuk'),total(a,'keluar')];}));
 const plot=node('div','','report-plot');
 [0,.333,.666,1].forEach((v,i)=>{const line=node('div','','plot-gridline');line.style.bottom=(v*100)+'%';line.append(node('span',i===0?'0':money(maxVal*v)));plot.append(line);});
 const groups=[];
 months.forEach(m=>{
  const key=`${year}-${String(m).padStart(2,'0')}`,arr=db.trx.filter(t=>t.tanggal?.startsWith(key));
  const inc=total(arr,'masuk'),out=total(arr,'keluar'),g=node('div','','report-month-group'+(m===month?' selected':''));
  const bars=node('div','','report-bars'),a=node('i','','report-bar income'),b=node('i','','report-bar expense');
  a.style.height=(inc/maxVal*100)+'%';b.style.height=(out/maxVal*100)+'%';
  a.title='Pemasukan '+money(inc);b.title='Pengeluaran '+money(out);bars.append(a,b);
  g.append(bars,node('small',monthLabel(m)));plot.append(g);groups.push({m,flow:inc-out});
 });
 const line=node('div','','cashflow-line');
 const flows=groups.map(g=>g.flow),maxFlow=Math.max(1,...flows.map(Math.abs));
 groups.forEach((g,i)=>{
  const dot=node('i','','cashflow-dot');dot.style.left=((i+.5)/12*100)+'%';
  dot.style.bottom=(50+(g.flow/maxFlow)*38)+'%';dot.title=`${monthLabel(g.m)}: ${money(g.flow)}`;line.append(dot);
  if(i>0){const prev=groups[i-1],seg=node('i','','cashflow-segment');const x1=((i-.5)/12*100),x2=((i+.5)/12*100);
   const y1=50+(prev.flow/maxFlow)*38,y2=50+(g.flow/maxFlow)*38;
   const dx=x2-x1,dy=y2-y1;seg.style.left=x1+'%';seg.style.width=Math.sqrt(dx*dx+dy*dy)+'%';seg.style.bottom=y1+'%';seg.style.transform=`rotate(${Math.atan2(dy,dx)*180/Math.PI}deg)`;line.append(seg);}
 });
 plot.append(line);chart.append(plot);chartSec.append(chart);
 const axis=node('div','','report-y-labels');axis.append(node('span',money(maxVal)),node('span',money(maxVal/2)),node('span','0'));chartSec.append(axis);
 const detailLink=node('button','Lihat statistik  ›','report-text-link');detailLink.type='button';detailLink.onclick=()=>document.getElementById('reportDetails')?.scrollIntoView({behavior:'smooth',block:'start'});chartSec.append(detailLink);
 isi.append(chartSec);

 /* Rincian kategori pengeluaran dan pemasukan. */
 const detailGrid=node('div','','report-details');detailGrid.id='reportDetails';
 const makeCategoryCard=(title,amount,items,type,previous)=>{
  const card=section(title);
  const totalBox=node('div','','report-total-box');const d=delta(amount,previous,type==='expense');
  totalBox.append(node('small',type==='expense'?'Total pengeluaran':'Total pemasukan'),node('b',(type==='expense'?'-':'+')+money(amount),type==='expense'?'report-red':'report-green'),node('span',`${d.text} dari bulan lalu`,d.cls));card.append(totalBox);
  const max=Math.max(1,...Object.values(items));
  Object.entries(items).sort((a,b)=>b[1]-a[1]).forEach(([name,val])=>{
   const row=node('div','','report-category-row');const ico=node('span',iconFor(name),'report-category-icon '+colorFor(name));
   const body=node('div','','report-category-main');const line=node('div','','report-category-title');line.append(node('b',name));
   if(name==='Belum dikategorikan')line.append(node('em',`${monthTrx.filter(t=>t.tipe===type && !t.kategori).length} transaksi`));
   body.append(line);const track=node('div','','report-category-track');const fill=node('i');fill.style.width=(val/max*100)+'%';fill.className=type==='expense'?'expense-fill':'income-fill';track.append(fill);body.append(track);
   row.append(ico,body,node('b',money(val),'report-category-value'),node('span','›','report-chevron'));card.append(row);
  });
  if(!Object.keys(items).length)card.append(node('p',type==='expense'?'Belum ada pengeluaran pada bulan ini.':'Belum ada pemasukan pada bulan ini.','report-empty-note'));
  return card;
 };
 detailGrid.append(makeCategoryCard('Detail pengeluaran',expense,categories,'expense',prevExpense),makeCategoryCard('Detail pemasukan',income,incomes,'income',prevIncome));
 isi.append(detailGrid);

 /* Budget dan milestone tabungan. Kategori hanya menunjukkan porsi pemakaian aktual,
    sebab struktur data MiTaFlow saat ini menyimpan satu batas budget bulanan. */
 const planning=node('div','','report-two-column');
 const budgetSec=section('Budget','Atur  ›');
 const reportBudget=Object.values(db.budgetKategori||{}).reduce((sum,v)=>sum+Number(v||0),0)||Number(db.budget||0);
 const remaining=reportBudget-expense,usedPct=reportBudget?Math.round(expense/reportBudget*100):0;
 const budgetTotal=node('div','','report-total-box');budgetTotal.append(node('small','Tersisa'),node('b',money(remaining),remaining>=0?'report-green':'report-red'),node('span',reportBudget?`${usedPct}% dari budget terpakai`:'Budget belum diatur'));budgetSec.append(budgetTotal);
 Object.entries(categories).sort((a,b)=>b[1]-a[1]).forEach(([name,val])=>{
  const row=node('div','','report-budget-row');row.append(node('span',iconFor(name),'report-category-icon '+colorFor(name)));
  const body=node('div','','report-budget-main');body.append(node('b',name));const tr=node('div','','report-budget-track');const f=node('i');f.style.width=(expense?Math.min(100,val/expense*100):0)+'%';tr.append(f);body.append(tr);row.append(body,node('b',money(val),'report-category-value'));budgetSec.append(row);
 });
 budgetSec.append(node('small','Porsi tiap kategori dari total pengeluaran pada periode ini.','report-footnote'));
 const savingSec=section('Tabungan & milestone','Semua  ›');
 const savingBox=node('div','','report-total-box');savingBox.append(node('small','Saldo tabungan'),node('b',money(savings)),node('span',`di ${db.tabungan.length} target tabungan`));savingSec.append(savingBox);
 (db.tabungan||[]).forEach(g=>{
  const target=Number(g.target||0),saved=Number(g.ada||0),p=target?Math.min(100,saved/target*100):0;
  const row=node('div','','report-saving-row');row.append(node('span','◎','report-category-icon green'));
  const body=node('div','','report-saving-main');body.append(node('b',g.nama),node('small',money(saved)+' dari '+money(target)));
  const track=node('div','','report-milestone-track');[25,50,75,100].forEach(mark=>{const dot=node('i');dot.style.left=mark+'%';if(p>=mark)dot.classList.add('reached');track.append(dot);});
  const fill=node('span');fill.style.width=p+'%';track.append(fill);body.append(track);row.append(body,node('b',money(saved),'report-green'));savingSec.append(row);
 });
 savingSec.append(node('small','Jalur menunjukkan progres setiap milestone menuju targetnya.','report-footnote'));
 if(!(db.tabungan||[]).length)savingSec.append(node('p','Belum ada target tabungan.','report-empty-note'));
 planning.append(budgetSec,savingSec);isi.append(planning);

 /* Ringkasan rekening dan grafik saldo akhir bulan. */
 const accountSec=section('Rekening',`${accountNames.length} rekening aktif`);
 const accountHead=node('div','','report-account-head');accountHead.append(node('small',`Total saldo · ${accountNames.length} rekening aktif`),node('b',money(accountTotal)),node('span',`${money(accountTotal)} saldo gabungan pada ${dateLabel}`));accountSec.append(accountHead);
 const accountChart=node('div','','report-account-chart');
 const balancePoints=months.map(m=>{const key=`${year}-${String(m).padStart(2,'0')}`;return accountNames.reduce((s,n)=>s+accountBalance(n,key),0);});
 const minB=Math.min(0,...balancePoints),maxB=Math.max(1,...balancePoints),range=maxB-minB||1;
 const curve=node('div','','report-account-curve');
 const coords=balancePoints.map((v,i)=>`${(i/11)*100},${88-((v-minB)/range*62)}`).join(' ');
 curve.innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-label="Grafik perubahan saldo rekening"><defs><linearGradient id="accountArea" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#5485a4" stop-opacity=".24"/><stop offset="100%" stop-color="#5485a4" stop-opacity="0"/></linearGradient></defs><polygon points="0,100 ${coords} 100,100" fill="url(#accountArea)"/><polyline points="${coords}" fill="none" stroke="#5485a4" stroke-width=".9" vector-effect="non-scaling-stroke"/></svg>`;
 balancePoints.forEach((v,i)=>{const dot=node('i','','account-point'+(i===month-1?' selected':''));dot.style.left=((i/11)*100)+'%';dot.style.bottom=((v-minB)/range*62+12)+'%';dot.title=`${monthLabel(i+1)} · ${money(v)}`;curve.append(dot);});
 accountChart.append(curve);const labels=node('div','','report-account-labels');[1,3,5,7,9,11,12].forEach(m=>labels.append(node('span',monthLabel(m))));accountChart.append(labels);accountSec.append(accountChart);
 const accountTable=node('div','','report-account-table');
 const th=node('div','','report-account-table-head');['Rekening','Jumlah saldo','Hutang','Piutang','Net worth'].forEach(t=>th.append(node('span',t)));accountTable.append(th);
 accounts.forEach(a=>{
  const debtFor=(db.hutang||[]).filter(h=>!h.lunas&&h.rekening===a.name).reduce((s,h)=>s+Number(h.jumlah||0),0);
  const receivableFor=(db.piutang||[]).filter(h=>!h.lunas&&h.rekening===a.name).reduce((s,h)=>s+Number(h.jumlah||0),0);
  const row=node('div','','report-account-table-row');row.append(node('b',a.name),node('span',money(a.balance)),node('span',debtFor?'-'+money(debtFor):'—',debtFor?'report-red':''),node('span',receivableFor?'+'+money(receivableFor):'—',receivableFor?'report-green':''),node('b',money(a.balance-debtFor+receivableFor)));accountTable.append(row);
 });
 const totalRow=node('div','','report-account-table-row total-row');totalRow.append(node('b','Total'),node('b',money(accountTotal)),node('b',debt?'-'+money(debt):'—','report-red'),node('b',receivable?'+'+money(receivable):'—','report-green'),node('b',money(netWorth)));accountTable.append(totalRow);accountSec.append(accountTable);
 accountSec.append(node('small','Hutang/piutang hanya dialokasikan per rekening jika kolom rekening tersedia pada catatannya.','report-footnote'));isi.append(accountSec);

 /* Insight ringkas dihitung dari penggunaan budget, cashflow, dan progres tabungan. */
 const scoreBudget=db.budget?Math.max(0,100-Math.max(0,usedPct-70)):60;
 const scoreCash=cashflow>=0?100:Math.max(0,100-Math.round(Math.abs(cashflow)/Math.max(1,income+expense)*100));
 const scoreSaving=targetSavingScore();
 const score=Math.round((scoreBudget+scoreCash+scoreSaving)/3);
 const insight=section('Insight');
 const insightRow=node('div','','report-insight-row');insightRow.append(node('span','✧','report-insight-icon'));
 const info=node('div','','report-insight-copy');info.append(node('b','Skor keuangan'),node('small',score>=80?'Kondisi keuanganmu terlihat cukup sehat. Pertahankan kebiasaan mencatat dan menabung.':score>=60?'Kondisi keuanganmu cukup baik, masih ada ruang untuk ditingkatkan.':'Perhatikan pengeluaran dan usahakan menjaga cashflow tetap positif.'));
 insightRow.append(info,node('b',String(score),'report-score'),node('small','dari 100'));insight.append(insightRow);isi.append(insight);
 function targetSavingScore(){const goals=db.tabungan||[];if(!goals.length)return 50;const ratios=goals.map(g=>g.target?Math.min(1,Number(g.ada||0)/Number(g.target)):0);return Math.round(ratios.reduce((s,v)=>s+v,0)/ratios.length*100);}
 window.MiTa.showPageMode('report');
};
