/* TABUNGAN MiTaFlow — target, setoran, dan milestone dengan penyimpanan eksplisit. */
window.MiTaPages = window.MiTaPages || {};
window.MiTaPages.tabungan = function () {
  const M = window.MiTa;
  const isi = document.getElementById('isi');
  if (!M || !isi) return;
  isi.replaceChildren();

  // Normalisasi data lama tanpa menghapus riwayat yang sudah tersimpan.
  if (!Array.isArray(db.tabungan)) db.tabungan = [];
  db.tabungan.forEach((g, index) => {
    g.id ||= `saving-${index}-${Date.now()}`;
    g.nama = String(g.nama || 'Target tabungan');
    g.target = Math.max(0, Number(g.target) || 0);
    g.ada = Math.max(0, Number(g.ada) || 0);
    if (!Array.isArray(g.riwayatSetor)) g.riwayatSetor = [];
    if (!Array.isArray(g.milestone)) {
      g.milestone = Array.isArray(g.milestones) ? g.milestones : [];
    }
    g.milestone = g.milestone.map((m, i) => ({
      id: m.id || `${g.id}-milestone-${i}`,
      nama: String(m.nama || m.judul || m.name || `Milestone ${i + 1}`),
      nominal: Math.max(0, Number(m.nominal ?? m.jumlah ?? m.target) || 0),
      selesai: Boolean(m.selesai ?? m.done ?? m.completed)
    }));
  });

  function persist() {
    try {
      localStorage.setItem('catatDuit', JSON.stringify(db));
      return true;
    } catch (err) {
      console.error('Gagal menyimpan data tabungan:', err);
      alert('Data belum berhasil disimpan. Periksa ruang penyimpanan browser dan coba lagi.');
      return false;
    }
  }
  function refresh() {
    if (!persist()) return;
    M.renderCurrent();
  }
  function inputNumber(placeholder) {
    const input = document.createElement('input');
    input.type = 'number'; input.min = '1'; input.step = '1';
    input.inputMode = 'numeric'; input.placeholder = placeholder; input.required = true;
    return input;
  }
  function makeForm(fields, label, handler, className = 'inline-create') {
    const form = document.createElement('form'); form.className = className;
    fields.forEach(f => form.append(f));
    const button = document.createElement('button'); button.type = 'submit'; button.textContent = label;
    form.append(button);
    form.addEventListener('submit', event => { event.preventDefault(); handler(); });
    return form;
  }
  const totalAda = db.tabungan.reduce((sum, g) => sum + g.ada, 0);
  const totalTarget = db.tabungan.reduce((sum, g) => sum + g.target, 0);
  const head = el('div', '', 'saving-head');
  head.append(el('small', `Saldo ditabung · ${db.tabungan.length} target`));
  head.append(el('b', M.rupiah(totalAda), 'saving-total'));
  head.append(el('p', `${M.rupiah(totalTarget)} total target`));
  isi.append(head);

  const targetName = document.createElement('input');
  targetName.placeholder = 'Nama target, misalnya Dana darurat'; targetName.required = true;
  const targetAmount = inputNumber('Nominal target (Rp)');
  isi.append(makeForm([targetName, targetAmount], '+ Tambah target', () => {
    const nama = targetName.value.trim(), target = Number(targetAmount.value);
    if (!nama || !Number.isFinite(target) || target <= 0) return alert('Isi nama dan nominal target yang valid.');
    db.tabungan.push({ id: `saving-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, nama, target, ada: 0, riwayatSetor: [], milestone: [], dibuatPada: new Date().toISOString() });
    refresh();
  }));

  const heading = el('div', '', 'section-heading page-section-head');
  heading.append(el('h3', 'Target tabungan'), el('span', `${db.tabungan.length} target`));
  isi.append(heading);
  const list = el('div', '', 'saving-list');

  if (!db.tabungan.length) list.append(el('p', 'Belum ada target tabungan. Tambahkan target pertamamu di atas.'));

  db.tabungan.forEach(g => {
    const pct = g.target > 0 ? Math.min(100, Math.round(g.ada / g.target * 100)) : 0;
    const row = el('article', '', 'saving-row saving-rebuild-card');
    row.append(el('div', '◎', 'saving-icon'));
    const body = el('div', '', 'saving-main');
    body.append(el('b', g.nama), el('small', `${M.rupiah(g.ada)} terkumpul dari ${M.rupiah(g.target)}`));
    const track = el('div', '', 'saving-track'); const fill = el('span'); fill.style.width = `${pct}%`; track.append(fill);
    body.append(track, el('small', `${pct}% tercapai`));

    const depositAmount = inputNumber('Setor Rp');
    const depositForm = makeForm([depositAmount], 'Setor', () => {
      const amount = Number(depositAmount.value);
      if (!Number.isFinite(amount) || amount <= 0) return alert('Nominal setoran harus lebih dari 0.');
      const now = new Date();
      g.ada += amount;
      g.riwayatSetor.push({ id: `deposit-${Date.now()}`, tanggal: now.toLocaleDateString('en-CA'), jam: now.toLocaleTimeString('id-ID', {hour:'2-digit', minute:'2-digit'}), dibuatPada: now.toISOString(), jumlah: amount });
      refresh();
    }, 'saving-actions saving-deposit-form');
    body.append(depositForm);

    // Milestone: masing-masing target memiliki daftar milestone sendiri.
    body.append(el('b', 'Milestone', 'saving-subheading'));
    const milestones = el('div', '', 'saving-milestones');
    if (!g.milestone.length) milestones.append(el('small', 'Belum ada milestone.'));
    g.milestone.forEach(m => {
      const item = el('div', '', 'saving-milestone-item');
      const check = document.createElement('input'); check.type = 'checkbox'; check.checked = m.selesai;
      check.setAttribute('aria-label', `Tandai ${m.nama} selesai`);
      check.addEventListener('change', () => { m.selesai = check.checked; refresh(); });
      const info = el('span', `${m.nama}${m.nominal ? ` · ${M.rupiah(m.nominal)}` : ''}`);
      if (m.selesai) info.classList.add('milestone-done');
      const remove = tombol('Hapus', () => { g.milestone = g.milestone.filter(x => x.id !== m.id); refresh(); }, 'mini-button');
      item.append(check, info, remove); milestones.append(item);
    });
    const milestoneName = document.createElement('input'); milestoneName.placeholder = 'Nama milestone'; milestoneName.required = true;
    const milestoneAmount = inputNumber('Nominal (Rp), opsional'); milestoneAmount.required = false; milestoneAmount.min = '0';
    body.append(milestones, makeForm([milestoneName, milestoneAmount], '+ Tambah milestone', () => {
      const nama = milestoneName.value.trim();
      const nominal = milestoneAmount.value === '' ? 0 : Number(milestoneAmount.value);
      if (!nama || !Number.isFinite(nominal) || nominal < 0) return alert('Isi nama milestone dan nominal yang valid.');
      g.milestone.push({ id: `milestone-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, nama, nominal, selesai: false });
      refresh();
    }, 'inline-create saving-milestone-form'));

    const history = el('details', '', 'saving-history');
    history.append(el('summary', `Riwayat setoran (${g.riwayatSetor.length})`));
    if (!g.riwayatSetor.length) history.append(el('small', 'Belum ada riwayat setoran.'));
    else g.riwayatSetor.slice().reverse().forEach(r => {
      history.append(el('div', `${M.formatTanggal(r.tanggal) || r.tanggal || '-'} · ${r.jam || ''} — ${M.rupiah(Number(r.jumlah) || 0)}`));
    });
    body.append(history);
    const removeTarget = tombol('Hapus target', () => {
      if (!confirm(`Hapus target "${g.nama}" beserta milestone dan riwayat setoran di dalamnya?`)) return;
      db.tabungan = db.tabungan.filter(x => x.id !== g.id); refresh();
    }, 'mini-button');
    body.append(removeTarget);
    row.append(body); list.append(row);
  });
  isi.append(list);
  window.MiTa.showPageMode('tabungan');
};
