/* RuangAman - logika website. Data disimpan di localStorage browser (mode demo). */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const M = 60000, H = 60 * M, now = Date.now();
const R = (sender, ago, text) => ({ sender, at: now - ago, text });
const P = (id, alias, cat, mood, ago, hugs, title, body, replies = [], extra = {}) =>
  ({ id, alias, cat, mood, at: now - ago, hugs, title, body, replies, allow: true, ...extra });

function seed() {
  return [
    P('t1','Bintang-Redup-02','Sekolah','Takut',12*M,0,'Takut masuk sekolah besok karena diancam di chat','Malam ini ada kakak kelas yang nge-DM aku dan ngancem mau nyamperin ke kelas besok istirahat gara-gara aku nggak sengaja nabrak dia di koridor tadi siang. Aku udah minta maaf berkali-kali tapi dia tetap marah. Aku takut banget buat berangkat sekolah besok, belum berani cerita ke orang tua karena takut mereka malah kepikiran.',[],{urgent:true,private:true}),
    P('t2','Langit-Sore-21','Sekolah','Lelah',45*M,42,'Tas sekolahku sering disembunyikan saat jam olahraga','Awalnya aku kira cuma bercanda, tapi udah tiga minggu berturut-turut tas dan bukuku dipindah ke belakang gedung. Kalau aku marah, mereka malah bilang aku nggak asyik dan terlalu serius. Rasanya tiap hari Senin pengin pura-pura sakit aja biar nggak usah masuk.',[R('Bintang-Kecil',20*M,'Kamu berhak merasa aman di sekolah. Itu bukan bercandaan, apalagi udah berulang. Coba foto kondisi barangmu dan cerita ke wali kelas atau guru BK ya.'),R('Kopi-Susu-04',10*M,'Peluk jauh buat kamu! Aku pernah ngalamin hal yang mirip waktu SMP. Kamu nggak salah sama sekali.')]),
    P('t3','Awan-Biru-09','Cyberbullying','Cemas',3*H,65,'Stiker WhatsApp pakai mukaku disebar di grup jurusan','Aku udah bilang di grup kalau aku nggak nyaman fotoku dijadiin stiker meme, tapi mereka malah ngatain aku terlalu sensitif. Sekarang tiap notifikasi grup bunyi, jantungku langsung deg-degan.',[R('Teh-Hangat',1*H,'Kamu berhak nolak fotomu dipakai tanpa izin! Mute dulu grupnya biar pikiranmu tenang, lalu screenshot chat saat kamu udah menegur mereka sebagai bukti.')]),
    P('t4','Senja-Kampus-17','Kampus','Tertekan',24*H,89,'Dipaksa ikut kumpul malam panitia padahal lagi sakit','Senior di divisi terus-terusan nyindir aku “lemah” dan ngancem nggak bakal dilulusin kaderisasi kalau nggak datang jam 11 malam. Aku bingung harus bertahan atau keluar aja dari kepanitiaan.',[R('Kakak-Tingkat-Baik',12*H,'Kesehatanmu jauh lebih penting daripada sertifikat panitia. Sekarang tiap kampus punya Satgas PPKS atau kemahasiswaan yang bisa bantu menindak intimidasi seperti ini.'),{...R('Konselor Maya (Admin Resmi)',20*H,'Terima kasih sudah berani cerita. Kesehatan fisik dan mentalmu jauh lebih penting daripada kegiatan panitia. Kamu bisa mendokumentasikan chat ancaman tersebut dan menghubungi Satgas PPKS atau bagian kemahasiswaan kampus untuk perlindungan.'),adminOnly:true}])
  ];
}
let posts = load('ra_posts', null);
if (!posts) save('ra_posts', posts = seed());
const persist = () => save('ra_posts', posts);
const ago = t => { const d = Date.now() - t; return d < M ? 'Baru saja' : d < H ? `${d/M|0} menit lalu` : d < 24*H ? `${d/H|0} jam lalu` : `${d/(24*H)|0} hari lalu`; };
const CAT = { Sekolah: 'Sekolah & SMA', Kampus: 'Kampus & Ospek', Cyberbullying: 'Cyberbullying', Pertemanan: 'Pertemanan' };
const me = () => load('ra_user', null);
const page = document.body.dataset.page;

/* ---------- Forum ---------- */
if (page === 'forum') {
  const list = $('#feedList'), tpl = $('article', list).cloneNode(true);
  let cat = new URLSearchParams(location.search).get('k') || 'all', query = '';
  const apply = () => $$('.feed-card').forEach(c => c.hidden = !((cat === 'all' || c.dataset.category === cat) && c.textContent.toLowerCase().includes(query)));
  function card(p, open) {
    const el = tpl.cloneNode(true); el.dataset.category = p.cat;
    const head = $$('header span', el);
    head[0].textContent = p.alias; head[1].textContent = '· ' + ago(p.at); head[2].textContent = p.cat;
    $('h2', el).textContent = p.title; $('h2 + p', el).textContent = p.body;
    $('footer > span', el).textContent = 'Perasaan: ' + p.mood;
    const [hug, rep] = $$('footer button', el);
    const hugged = load('ra_hugs', []).includes(p.id);
    hug.dataset.hugged = false; hug.dataset.count = p.hugs - (hugged ? 1 : 0);
    hug.lastElementChild.textContent = p.hugs + ' peluk';
    if (hugged) { paint(hug, true); hug.dataset.hugged = true; hug.dataset.count = p.hugs; }
    hug.onclick = () => {
      const h = load('ra_hugs', []), on = !h.includes(p.id);
      p.hugs += on ? 1 : -1; persist(); save('ra_hugs', on ? [...h, p.id] : h.filter(x => x !== p.id));
      paint(hug, on); hug.lastElementChild.textContent = p.hugs + ' peluk';
    };
    rep.lastElementChild.textContent = p.replies.filter(r => !r.adminOnly).length + ' balasan';
    const box = $('.replies-box', el), item = box.firstElementChild.cloneNode(true);
    const addReply = r => {
      const d = item.cloneNode(true);
      if (box.querySelector('[data-reply]')) d.className = box.dataset.next;
      d.dataset.reply = 1; $('span', d).textContent = `${r.sender} · ${ago(r.at)}`; $('p', d).textContent = r.text;
      box.insertBefore(d, $('form', box));
    };
    box.dataset.next = (box.children[1] || item).className;
    box.replaceChildren(); const shown = () => p.replies.filter(r => !r.adminOnly);
    shown().forEach(addReply);
    box.hidden = !open;
    rep.onclick = () => {
      if (!p.allow) return alert('Pemilik cerita hanya menerima peluk, bukan komentar.');
      if ($('form', box)) return void (box.hidden = !box.hidden);
      box.hidden = false;
      const f = document.createElement('form');
      f.className = 'flex gap-gutter-sm pt-gutter-sm';
      f.innerHTML = '<input required maxlength="500" aria-label="Tulis balasan" placeholder="Tulis balasan yang menguatkan..." class="flex-1 min-w-0 rounded-full border border-light-outline-variant bg-light-surface px-gutter-md py-2 font-body text-body-md"><button class="rounded-full bg-light-primary-container px-gutter-md py-2 font-label text-label-sm text-light-on-primary-container">Kirim</button>';
      f.onsubmit = e => {
        e.preventDefault(); const text = f.firstChild.value.trim(); if (!text) return;
        const r = { sender: me()?.alias || 'Anonim', at: Date.now(), text };
        p.replies.push(r); persist(); addReply(r); f.reset();
        rep.lastElementChild.textContent = shown().length + ' balasan';
      };
      box.append(f);
    };
    return el;
  }
  function paint(b, on) {
    ['bg-light-primary-container','text-light-on-primary-container'].forEach(c => b.classList.toggle(c, on));
    ['bg-soft-lavender','text-light-primary'].forEach(c => b.classList.toggle(c, !on));
  }
  const visible = posts.filter(p => !p.hidden && !p.private).sort((a, b) => b.at - a.at);
  list.replaceChildren(...visible.map((p, i) => card(p, i === 0 && p.replies.length > 0)));
  const chips = $$('.filter-chip'), base = window.filterFeed;
  window.filterFeed = (c, b) => { base(c, b); cat = c; apply(); };
  window.searchFeed = q => { query = q.trim().toLowerCase(); apply(); };
  const i = ['all','Sekolah','Kampus','Cyberbullying'].indexOf(cat);
  if (i > 0) window.filterFeed(cat, chips[i]);
}

/* ---------- Tulis curhat ---------- */
if (page === 'tulis') {
  if (me()) $('#aliasInput').value = me().alias;
  window.submitCurhat = e => {
    e.preventDefault();
    const pressed = $$('#curhatForm [aria-pressed="true"]').map(b => b.textContent.trim());
    const body = $('#storyInput').value.trim(), alias = $('#aliasInput').value.trim();
    if (!body || !alias) return alert('Nama samaran dan cerita wajib diisi.');
    const urgent = /bunuh diri|mau mati|ingin mati|menyakiti diri|ancam|dipukul|diancam/i.test(body + $('#titleInput').value);
    const cat = Object.keys(CAT).find(k => CAT[k] === pressed[0]) || 'Sekolah';
    posts.push(P('u' + Date.now(), alias, cat, pressed[1] || 'Bingung', 0, 0,
      $('#titleInput').value.trim() || body.slice(0, 60), body, [], { at: Date.now(), urgent, allow: $('#curhatForm input[type=checkbox]').checked }));
    persist();
    $('#curhatForm').hidden = true; $('#successCard').hidden = false;
    if (urgent) {
      const n = $('#successCard p').cloneNode();
      n.textContent = 'Kalau kamu sedang dalam bahaya atau ingin menyakiti diri, jangan menunggu balasan. Hubungi 112, SEJIWA 119 ext. 8, atau SAPA 129, dan beri tahu orang dewasa yang kamu percaya.';
      $('#successCard p').after(n);
    }
    scrollTo(0, 0);
  };
}

/* ---------- Akun (demo) ---------- */
const hash = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
if (page === 'daftar') $('form').addEventListener('submit', async e => {
  e.preventDefault();
  const pw = $('#regPassword').value, email = $('input[type=email]').value.trim().toLowerCase(), alias = $('#regAlias').value.trim();
  if (pw !== $('#regPasswordConfirm').value) return alert('Ulangi kata sandi belum sama.');
  const users = load('ra_users', []);
  if (users.some(u => u.email === email || u.alias.toLowerCase() === alias.toLowerCase())) return alert('Email atau nama samaran sudah dipakai.');
  users.push({ email, alias, pass: await hash(pw) }); save('ra_users', users); save('ra_user', { alias });
  location.href = 'tulis.html';
});
if (page === 'login') $('form').addEventListener('submit', async e => {
  e.preventDefault();
  const id = $('form input[type=text]').value.trim().toLowerCase(), pass = await hash($('#userPassword').value);
  const u = load('ra_users', []).find(u => (u.email === id || u.alias.toLowerCase() === id) && u.pass === pass);
  if (!u) return alert('Akun tidak ditemukan atau kata sandi salah.');
  save('ra_user', { alias: u.alias }); location.href = 'tulis.html';
});
if (page === 'admin-login') {
  localStorage.removeItem('ra_admin'); sessionStorage.removeItem('ra_admin');
  $('form').addEventListener('submit', e => {
    e.preventDefault();
    if ($('input[type=email]').value.trim() !== 'admin@ruangaman.id' || $('#adminPassword').value !== 'admin12345') return alert('Email atau kata sandi admin salah.');
    ($('input[type=checkbox]').checked ? localStorage : sessionStorage).setItem('ra_admin', '1');
    location.href = 'admin.html';
  });
}
$$('a[href="#lupa-sandi"]').forEach(a => a.onclick = e => { e.preventDefault(); alert('Versi demo belum bisa mengirim email reset. Silakan hubungi admin.'); });

/* ---------- Panel admin ---------- */
if (page === 'admin') {
  if (!localStorage.getItem('ra_admin') && !sessionStorage.getItem('ra_admin')) location.replace('admin-login.html');
  const items = $$('.inbox-item'), box = items[0].parentNode;
  const tpl = { urgent: items[0], pending: items[1], replied: items[3] };
  const replyCls = 'rounded-md bg-soft-lavender border border-light-outline-variant p-gutter-md flex flex-col gap-1';
  const official = p => p.replies.some(r => r.sender.startsWith('Konselor') || r.sender === 'Tim RuangAman');
  const status = p => official(p) ? 'replied' : 'pending';
  const label = p => official(p) ? 'Sudah dibalas' : p.urgent ? 'Prioritas' : 'Belum dibalas';
  let active, filter = 'all', query = '';
  const apply = () => $$('.inbox-item').forEach(el => el.hidden = !((filter === 'all' || (filter === 'urgent' ? el.dataset.urgent === 'true' : el.dataset.status === filter)) && el.textContent.toLowerCase().includes(query)));
  function list() {
    box.replaceChildren(...[...posts].sort((a, b) => b.at - a.at).map(p => {
      const el = tpl[official(p) ? 'replied' : p.urgent ? 'urgent' : 'pending'].cloneNode(true);
      el.removeAttribute('onclick'); el.dataset.status = status(p); el.dataset.urgent = !!p.urgent; el.dataset.id = p.id;
      const s = $$('span', el);
      s[0].textContent = p.alias; s[1].textContent = label(p); $('p', el).textContent = p.title;
      s[s.length - 2].textContent = `${CAT[p.cat]} · ${p.mood}`; s[s.length - 1].textContent = ago(p.at);
      el.onclick = () => select(p.id);
      return el;
    }));
    highlight(); apply();
  }
  function highlight() {
    $$('.inbox-item').forEach(el => {
      const on = el.dataset.id === active.id;
      el.classList.toggle('border-2', on); el.classList.toggle('border-light-primary', on);
      el.classList.toggle('border', !on); el.classList.toggle('border-light-outline-variant', !on);
    });
  }
  function select(id) {
    active = posts.find(p => p.id === id);
    const set = (k, v) => { const el = document.getElementById(k); if (el) el.textContent = v; };
    set('detailAuthor', active.alias); set('detailTime', '· ' + ago(active.at)); set('detailTitle', active.title);
    set('detailCategory', CAT[active.cat]); set('detailMood', 'Perasaan: ' + active.mood);
    set('detailBody', active.body); set('detailStatusBadge', label(active));
    $('[onclick^="toggleHideStory"] span:last-child').textContent = active.hidden ? 'Disembunyikan' : 'Sembunyikan';
    const c = $('#threadReplies'); c.replaceChildren();
    if (!active.replies.length) c.innerHTML = '<p class="font-body text-body-md text-light-on-surface-variant">Belum ada balasan admin pada curhatan ini. Jadilah yang pertama merespons dengan hangat.</p>';
    active.replies.forEach(r => {
      const d = document.createElement('div'); d.className = replyCls;
      d.innerHTML = '<div class="flex items-center justify-between gap-gutter-sm"><span class="font-label text-label-sm text-light-primary"></span><span class="font-mono text-mono-sm text-light-on-surface-variant"></span></div><p class="font-body text-body-md text-light-on-surface"></p>';
      const [a, b] = $$('span', d); a.textContent = r.sender; b.textContent = ago(r.at); $('p', d).textContent = r.text;
      c.append(d);
    });
    highlight();
  }
  window.sendAdminReply = e => {
    e.preventDefault(); const i = $('#adminReplyInput'), text = i.value.trim(); if (!text) return;
    active.replies.push({ sender: $('#officialBadgeCheck').checked ? 'Konselor Maya (Admin Resmi)' : 'Tim RuangAman', at: Date.now(), text });
    persist(); i.value = ''; list(); select(active.id);
  };
  window.toggleHideStory = () => { active.hidden = !active.hidden; persist(); select(active.id); };
  const base = window.filterInboxStatus;
  window.filterInboxStatus = (s, b) => { base(s, b); filter = s; apply(); };
  window.filterInboxSearch = q => { query = q.trim().toLowerCase(); apply(); };
  active = posts.find(p => p.id === 't1') || posts[0];
  list(); select(active.id);
}
