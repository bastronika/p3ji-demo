// Membuka halaman admin demo yang terenkripsi. Kunci hanya disimpan selama tab ini terbuka.
(async () => {
  const DASAR = '/p3ji-demo', KUNCI = 'p3ji-demo-admin', $ = s => document.querySelector(s);
  const main = $('main'), galat = $('.kabar-galat'), b = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const beri = t => { galat.textContent = t; galat.hidden = !t; };
  let data;
  const ambil = async () => data ||= await (await fetch(DASAR + '/admin/isi.json', { cache: 'no-cache' })).json();
  const buka = async mentah => {
    const d = await ambil(), k = await crypto.subtle.importKey('raw', mentah, 'AES-GCM', false, ['decrypt']);
    const p = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b(d.iv) }, k, b(d.isi));
    return new Response(new Blob([p]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
  };
  const tampil = hal => {
    const h = new URLSearchParams(location.search).get('h') || '/admin', x = hal[h.split('#')[0]] || hal['/admin'];
    document.title = x.judul; document.body.className = '';
    document.body.replaceChildren(...new DOMParser().parseFromString(x.isi, 'text/html').body.childNodes);
    const kabar = t => { $('.kabar')?.remove(); const p = document.createElement('p'); p.className = 'kabar'; p.setAttribute('role', 'status'); p.textContent = t; $('.admin-isi').prepend(p); p.scrollIntoView({ block: 'center' }); };
    document.addEventListener('submit', ev => { ev.preventDefault(); if (ev.submitter?.matches('[data-keluar]')) { sessionStorage.removeItem(KUNCI); location.href = DASAR + '/admin/'; } else kabar('Ini demo tampilan, jadi perubahan tidak disimpan. Di situs aslinya, perubahan langsung tampil di website.'); });
    document.addEventListener('click', ev => { if (ev.target.closest('a[href*="/berkas/"]')) { ev.preventDefault(); kabar('Dokumen pendaftar tidak disertakan di demo online.'); } });
    const s = document.createElement('script'); s.src = DASAR + '/assets/admin.js'; document.body.append(s);
  };
  const lama = sessionStorage.getItem(KUNCI);
  if (lama) try { tampil(await buka(b(lama))); return; } catch { sessionStorage.removeItem(KUNCI); }
  main.hidden = false; $('#sandi').focus();
  $('form').addEventListener('submit', async ev => {
    ev.preventDefault(); beri(''); const t = $('form button'); t.disabled = true; t.textContent = 'Membuka';
    try {
      const d = await ambil(), p = await crypto.subtle.importKey('raw', new TextEncoder().encode($('#sandi').value), 'PBKDF2', false, ['deriveBits']);
      const k = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: b(d.garam), iterations: d.putaran }, p, 256));
      const hal = await buka(k); sessionStorage.setItem(KUNCI, btoa(String.fromCharCode(...k))); tampil(hal);
    } catch (e) { beri(e.name === 'OperationError' ? 'Kata sandi salah.' : 'Demo admin tidak bisa dibuka. Periksa koneksi, lalu coba lagi.'); t.disabled = false; t.textContent = 'Buka'; $('#sandi').select(); }
  });
})();
