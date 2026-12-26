(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const tm = $('.tombol-menu'); tm?.addEventListener('click', () => tm.setAttribute('aria-expanded', String(document.body.classList.toggle('menu-buka'))));

  const cari = $('.cari');
  if (cari) { cari.hidden = false; $('input', cari).addEventListener('input', ev => { const v = ev.target.value.toLowerCase(); $$('.daftar tbody tr').forEach(r => r.hidden = !r.textContent.toLowerCase().includes(v)); }); }

  $$('.alat').forEach(a => { a.hidden = false; const t = document.getElementById(a.dataset.untuk);
    a.addEventListener('click', ev => { const w = ev.target.dataset.awal; if (!w) return; const i = t.value.lastIndexOf('\n', t.selectionStart - 1) + 1; t.focus(); t.setRangeText(w, i, i, 'end'); t.dispatchEvent(new Event('input', { bubbles: true })); }); });

  $$('[data-tabel]').forEach(tb => { const isi = $('tbody', tb), tambah = tb.closest('.isian').querySelector('[data-tambah]'); let n = isi.rows.length;
    $$('[data-buang]', tb).forEach(b => b.hidden = false); tambah.hidden = false;
    tambah.addEventListener('click', () => { const r = isi.rows[0].cloneNode(true); $$('input,textarea', r).forEach(i => { i.value = ''; i.name = i.name.replace(/\[\d+\]/, `[${n}]`); }); n++; isi.append(r); $('input,textarea', r).focus(); });
    tb.addEventListener('click', ev => { if (!ev.target.matches('[data-buang]')) return; const r = ev.target.closest('tr'); if (isi.rows.length > 1) r.remove(); else $$('input,textarea', r).forEach(i => i.value = ''); isi.dispatchEvent(new Event('input', { bubbles: true })); }); });

  // Foto besar dikecilkan di browser: situs tetap ringan, dan data lokasi dari kamera HP tidak ikut terunggah.
  const kecilkan = async file => {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
    try {
      const b = await createImageBitmap(file), s = Math.min(1, 2000 / Math.max(b.width, b.height));
      if (s === 1 && file.size < 700000) return file;
      const k = document.createElement('canvas'); k.width = Math.round(b.width * s); k.height = Math.round(b.height * s); k.getContext('2d').drawImage(b, 0, 0, k.width, k.height);
      const h = await new Promise(r => k.toBlob(r, file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp', .86));
      return h && h.size < file.size ? new File([h], file.name, { type: h.type }) : file;
    } catch { return file; }
  };
  $$('input[type=file]').forEach(f => f.addEventListener('change', async () => {
    f.parentNode.querySelector('.pratinjau')?.remove(); f.setCustomValidity('');
    let file = f.files[0]; if (!file) return;
    const gambar = f.accept.includes('image'), maks = gambar ? 4 : 20;
    if (gambar) { f.setCustomValidity('Foto sedang disiapkan. Coba lagi sebentar.'); const h = await kecilkan(file); if (f.files[0] !== file) return; if (h !== file) { const d = new DataTransfer(); d.items.add(h); f.files = d.files; file = h; } }
    f.setCustomValidity(file.size > maks * 1048576 ? `Ukuran file lebih dari ${maks} MB. Pilih file yang lebih kecil.` : ''); f.reportValidity();
    if (file.type.startsWith('image/')) { const g = new Image(); g.className = 'pratinjau'; g.alt = 'Pratinjau gambar baru'; g.src = URL.createObjectURL(file); f.after(g); }
  }));

  const form = $('[data-isi]');
  if (form) { let ubah = !!$('.kabar-galat'); form.addEventListener('input', () => ubah = true); form.addEventListener('submit', () => ubah = false); addEventListener('beforeunload', ev => { if (ubah) ev.preventDefault(); }); $('[aria-invalid=true]')?.focus(); }
})();
