(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Menu
  const tm = $('.tombol-menu');
  tm?.addEventListener('click', () => tm.setAttribute('aria-expanded', String(document.body.classList.toggle('menu-buka'))));
  $$('.buka-sub').forEach(b => b.addEventListener('click', () => { const v = b.getAttribute('aria-expanded') !== 'true'; $$('.buka-sub').forEach(x => x.setAttribute('aria-expanded', 'false')); b.setAttribute('aria-expanded', String(v)); }));
  addEventListener('keydown', ev => { if (ev.key === 'Escape') $$('.buka-sub').forEach(x => x.setAttribute('aria-expanded', 'false')); });

  // Gerakan yang mengikuti guliran. --p bernilai 0 sampai 1 untuk tiap bagian; tanpa JS atau saat gerakan dikurangi, semua tampil utuh.
  const atas = $('.di-banner');
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bagian = $$('[data-gulir]').map(el => ({ el, jenis: el.dataset.gulir, lama: -1 }));
  if (bagian.length && !tenang) {
    document.documentElement.classList.add('gerak');
    const isi = $('[data-isi]');
    let kata = [];
    if (isi) {
      const teks = isi.textContent; isi.textContent = '';
      const baca = document.createElement('span'); baca.className = 'sr'; baca.textContent = teks;
      const lihat = document.createElement('span'); lihat.setAttribute('aria-hidden', 'true');
      kata = teks.split(' ').map(k => { const s = document.createElement('span'); s.textContent = k; lihat.append(s, ' '); return s; });
      isi.append(baca, lihat);
    }
    const hitung = () => {
      const t = innerHeight;
      for (const b of bagian) {
        const r = b.el.getBoundingClientRect();
        let p = b.jenis === 'keluar' ? -r.top / r.height : b.jenis === 'lintas' ? (t - r.top) / (t + r.height) : b.jenis === 'lekat' ? -r.top / Math.max(1, r.height - t) : (t * .85 - r.top) / (t * .45 + r.height * .4);
        p = Math.min(1, Math.max(0, p));
        if (Math.abs(p - b.lama) < .001) continue;
        b.lama = p; b.el.style.setProperty('--p', p.toFixed(3));
        if (isi && b.el.contains(isi)) kata.forEach((k, i) => k.classList.toggle('terisi', (p - .1) / .68 * kata.length > i));
      }
    };
    let antre = false;
    const minta = () => { if (!antre) { antre = true; requestAnimationFrame(() => { antre = false; hitung(); }); } };
    addEventListener('scroll', minta, { passive: true }); addEventListener('resize', minta); addEventListener('load', minta); hitung();
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('tampak'); io.unobserve(x.target); } }), { threshold: .25 });
    $$('[data-muncul]').forEach(x => io.observe(x));
    // Galeri berjalan sendiri, jadi harus bisa dihentikan; di luar layar ia berhenti sendiri
    const pgg = $('.panggung'), diam = $('[data-diam]');
    if (pgg) {
      diam.hidden = false;
      diam.addEventListener('click', () => { diam.textContent = pgg.classList.toggle('diam') ? 'Jalankan galeri' : 'Jeda galeri'; });
      new IntersectionObserver(([x]) => pgg.classList.toggle('jauh', !x.isIntersecting)).observe(pgg);
    }
  }
  if (atas) { const g = () => atas.classList.toggle('bening', scrollY < 40); addEventListener('scroll', g, { passive: true }); g(); }

  // Panel bidang: yang ditunjuk atau difokus melebar. Di layar sentuh, ketukan pertama membuka panel dan ketukan kedua membuka halamannya.
  const panel = $$('.panel-bidang > li');
  if (panel.length) {
    const buka = li => panel.forEach(x => x.classList.toggle('buka', x === li));
    buka(panel[0]);
    let sentuh = false;
    panel.forEach(li => {
      li.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') buka(li); });
      li.addEventListener('pointerdown', ev => { sentuh = ev.pointerType !== 'mouse' && !li.classList.contains('buka'); });
      li.addEventListener('focusin', () => { if (!sentuh) buka(li); });
      li.addEventListener('click', ev => { if (sentuh && innerWidth > 1000) { ev.preventDefault(); buka(li); } sentuh = false; });
    });
  }

  // Banner video: hanya diputar jika pengunjung tidak meminta gerakan dikurangi atau hemat data
  const vid = $('.banner video');
  if (vid) {
    const tb = $('.jeda'), hemat = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
    let henti = hemat;
    const putar = () => { if (!vid.src) vid.src = matchMedia('(max-width: 900px)').matches ? vid.dataset.kecil : vid.dataset.besar; vid.play().catch(() => {}); };
    const label = () => { tb.textContent = vid.paused ? 'Putar video' : 'Jeda video'; };
    vid.addEventListener('play', label); vid.addEventListener('pause', label);
    tb.addEventListener('click', () => { henti = !vid.paused; henti ? vid.pause() : putar(); });
    tb.hidden = false; label();
    new IntersectionObserver(([x]) => { if (!x.isIntersecting) vid.pause(); else if (!henti) putar(); }).observe(vid);
  }

  // Pencarian dan filter; pilihan tercermin di URL agar bisa dibagikan
  const saring = $('[data-saring]');
  if (saring) {
    const jumlah = $('.jumlah'), kosong = $('.kosong'), item = $$('[data-daftar] > li');
    const par = new URLSearchParams(location.search);
    for (const el of saring.elements) if (el.name && par.has(el.name)) el.value = par.get(el.name);
    const jalan = () => {
      const f = Object.fromEntries([...new FormData(saring)].filter(([, v]) => v.trim()));
      let n = 0;
      item.forEach(li => {
        const ok = Object.entries(f).every(([k, v]) => k === 'q' ? v.toLowerCase().trim().split(/\s+/).every(w => (li.dataset.cari || li.dataset.nama).includes(w)) : k === 'bidang' ? li.dataset.bidang.split(' ').includes(v) : li.dataset[k] === v);
        li.hidden = !ok; n += ok;
      });
      jumlah.textContent = `${n} ${jumlah.dataset.satuan}`; kosong.hidden = n > 0;
      $$('[data-t]').forEach(a => a.dataset.t === (f.tingkat || '') ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      try { history.replaceState(null, '', location.pathname + (Object.keys(f).length ? '?' + new URLSearchParams(f) : '')); } catch { /* file:// */ }
    };
    saring.addEventListener('input', jalan);
    saring.addEventListener('submit', ev => { ev.preventDefault(); jalan(); });
    $('[data-reset]').addEventListener('click', () => { for (const el of saring.elements) el.value = ''; jalan(); saring.elements.q.focus(); });
    $$('[data-t]').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); saring.elements.tingkat.value = a.dataset.t; jalan(); }));
    jalan();
  }

  // Kontak: menyusun email, karena belum ada server penerima
  const kontak = $('[data-kontak]');
  kontak?.addEventListener('submit', ev => { ev.preventDefault(); const d = new FormData(kontak); location.href = `mailto:${kontak.dataset.kontak}?subject=${encodeURIComponent(`${d.get('hal')} - ${d.get('nama')}`)}&body=${encodeURIComponent(d.get('pesan'))}`; });

  // Registrasi
  $('[data-salin]')?.addEventListener('click', async ev => { try { await navigator.clipboard.writeText($('#tautan').value); ev.target.textContent = 'Tersalin'; } catch { $('#tautan').select(); } });
  const reg = $('#registrasi');
  if (reg) {
    const KUNCI = 'p3ji-draf-registrasi', bag = $$('fieldset', reg), maju = $('[data-maju]'), mundur = $('[data-mundur]'), pesan = $('.pesan', reg);
    let kini = 0;
    const beri = t => { pesan.textContent = t; pesan.hidden = !t; };
    const cek = el => {
      const g = el.closest('.isian')?.querySelector('.galat'); if (!g) return true;
      const asli = $(`label[for="${el.id}"]`).firstChild.textContent.trim(), label = /^[A-Z]{2}/.test(asli) ? asli : asli[0].toLowerCase() + asli.slice(1); let m = '';
      if (el.validity.valueMissing || (el.required && !el.value.trim())) m = el.type === 'file' ? `Unggah ${label}.` : el.tagName === 'SELECT' ? `Pilih ${label}.` : `Isi ${label}.`;
      else if (!el.validity.valid) m = el.dataset.pesan || 'Periksa kembali isian ini.';
      else if (el.files?.[0]) {
        const file = el.files[0];
        if (file.size > el.dataset.maks * 1048576) m = `Ukuran file lebih dari ${el.dataset.maks} MB. Pilih file yang lebih kecil.`;
        else if (!el.accept.split(',').some(x => file.name.toLowerCase().endsWith(x))) m = 'Jenis file tidak didukung.';
      }
      g.textContent = m; g.hidden = !m; el.setAttribute('aria-invalid', String(!!m)); g.id = el.id + '-g';
      el.setAttribute('aria-describedby', [$(`#${el.id}-b`) && el.id + '-b', m && g.id].filter(Boolean).join(' ')); return !m;
    };
    const cekBagian = i => { const s = $$('input,select,textarea', bag[i]).filter(el => !cek(el)); return s[0]; };
    const ke = (i, fokus = true) => {
      kini = i; bag.forEach((b, n) => b.hidden = n !== i); maju.textContent = i === bag.length - 1 ? 'Kirim Pendaftaran' : 'Lanjut';
      $$('.langkah li').forEach((l, n) => n === i ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current'));
      mundur.hidden = !i; beri(''); if (fokus) { $('legend', bag[i]).focus({ preventScroll: true }); $('.langkah').scrollIntoView({ block: 'start' }); }
    };
    const coba = tujuan => { for (let i = kini; i < tujuan; i++) { const s = cekBagian(i); if (s) { if (i !== kini) ke(i); s.focus(); return false; } } return true; };
    reg.addEventListener('focusout', ev => { if (ev.target.matches('[aria-invalid="true"]')) cek(ev.target); });
    reg.addEventListener('change', ev => { if (ev.target.type === 'file') cek(ev.target); });
    $$('[data-ke]').forEach(b => b.addEventListener('click', () => { const t = +b.dataset.ke; if (coba(t)) ke(t); }));
    mundur.addEventListener('click', () => ke(kini - 1));
    const simpan = $('[data-simpan]'); if (simpan) simpan.hidden = false;
    simpan?.addEventListener('click', () => {
      const o = {}; for (const [k, v] of new FormData(reg)) if (typeof v === 'string') (o[k] ||= []).push(v);
      try { localStorage.setItem(KUNCI, JSON.stringify({ o, kini })); beri('Draf tersimpan di browser ini.'); } catch { beri('Draf tidak bisa disimpan karena penyimpanan browser diblokir.'); }
    });
    reg.addEventListener('submit', ev => {
      ev.preventDefault();
      if (kini < bag.length - 1) { if (coba(kini + 1)) ke(kini + 1); return; }
      for (let i = 0; i < bag.length; i++) { const s = cekBagian(i); if (s) { if (i !== kini) ke(i); s.focus(); return; } }
      kirim();
    });
    // Dikirim tanpa memuat ulang halaman supaya file yang sudah dipilih tidak hilang saat ada isian yang salah.
    const kirim = async () => {
      maju.disabled = true; beri('Mengirim pendaftaran dan dokumen. Jangan tutup halaman ini.');
      try {
        beri('Isian sudah lengkap. Ini demo tampilan, jadi pendaftaran tidak dikirim.'); maju.disabled = false; return;
        const j = {};
        if (j.ke) { if (simpan) try { localStorage.removeItem(KUNCI); } catch { /* diblokir */ } location.href = j.ke; return; }
        const salah = Object.entries(j.galat || {}).map(([k, m]) => { const el = $(`[name="${k}"]`, reg), g = el?.closest('.isian')?.querySelector('.galat'); if (g) { g.textContent = m; g.hidden = false; el.setAttribute('aria-invalid', 'true'); } return el; }).filter(Boolean);
        if (salah[0]) { ke(bag.findIndex(b => b.contains(salah[0]))); salah[0].focus(); }
        beri(j.pesan || 'Belum terkirim. Perbaiki isian yang ditandai.');
      } catch { beri('Belum terkirim karena koneksi terputus. Isian Anda masih ada, coba kirim lagi.'); }
      maju.disabled = false;
    };
    const awalGalat = bag.findIndex(b => $('.galat:not([hidden])', b)); const dariServer = pesan.textContent; ke(Math.max(0, awalGalat), false); beri(dariServer);
    if (simpan && awalGalat < 0) try {
      const d = JSON.parse(localStorage.getItem(KUNCI));
      if (d) { for (const [k, v] of Object.entries(d.o)) $$(`[name="${k}"]`, reg).forEach(el => el.type === 'checkbox' ? el.checked = v.includes(el.value) : el.value = v[0]); ke(d.kini, false); beri('Draf terakhir dimuat. File perlu dipilih ulang.'); }
    } catch { /* tanpa draf */ }
  }
})();
