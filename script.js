'use strict';

/* =========================================================
   PENGATURAN (ubah sesuai kebutuhan)
   ========================================================= */
const CONFIG = {
  // Email tujuan form kontak
  email: 'emailkamu@example.com',
  // Opsional: daftar di https://formspree.io lalu tempel URL-nya di sini
  // supaya pesan terkirim langsung. Jika kosong, aplikasi email akan dibuka.
  formEndpoint: '',
  // Teks yang diketik otomatis di Hero
  roles: ['Web Developer', 'Mahasiswa Teknik Informatika', 'UI/UX Enthusiast']
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Loading animation ---------- */
const hideLoader = () => $('#loader').classList.add('hidden');
window.addEventListener('load', () => setTimeout(hideLoader, 400));
setTimeout(hideLoader, 3000); // cadangan jika koneksi lambat

/* ---------- Menu mobile ---------- */
const navToggle = $('#navToggle');
const navMenu = $('#navMenu');

function setMenu(open) {
  navMenu.classList.toggle('open', open);
  navToggle.setAttribute('aria-expanded', open);
  navToggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
  navToggle.innerHTML = `<i class="fa-solid fa-${open ? 'xmark' : 'bars'}"></i>`;
}
navToggle.addEventListener('click', () => setMenu(!navMenu.classList.contains('open')));
$$('.nav-link').forEach((link) => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

/* ---------- Navbar aktif & tombol ke atas ---------- */
const sections = $$('main section[id]');
const navLinks = $$('.nav-link');
const header = $('#header');
const toTop = $('#toTop');

function onScroll() {
  header.classList.toggle('scrolled', window.scrollY > 30);
  toTop.classList.toggle('show', window.scrollY > 500);

  let current = sections[0].id;
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= window.innerHeight * 0.35) current = section.id;
  });
  // Di dasar halaman, aktifkan menu terakhir
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
    current = sections[sections.length - 1].id;
  }
  navLinks.forEach((link) => link.classList.toggle('active', link.hash === `#${current}`));
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
onScroll();
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

/* ---------- Animasi saat scroll (termasuk progress bar) ---------- */
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });
  $$('.reveal').forEach((el) => observer.observe(el));
} else {
  $$('.reveal').forEach((el) => el.classList.add('visible'));
}

/* ---------- Efek mengetik ---------- */
const typing = $('#typing');
let roleIndex = 0;
let charIndex = CONFIG.roles[0].length;
let deleting = true;

function type() {
  const word = CONFIG.roles[roleIndex];
  charIndex += deleting ? -1 : 1;
  typing.textContent = word.slice(0, charIndex);
  let delay = deleting ? 45 : 90;

  if (!deleting && charIndex === word.length) {
    deleting = true;
    delay = 1800;
  } else if (deleting && charIndex === 0) {
    deleting = false;
    roleIndex = (roleIndex + 1) % CONFIG.roles.length;
    delay = 350;
  }
  setTimeout(type, delay);
}
if (!reduceMotion) setTimeout(type, 2200);

/* ---------- Notifikasi kecil ---------- */
let toastTimer;
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}
// Tombol yang linknya masih "#"
$$('.project-links a[href="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    showToast('Link project belum tersedia.');
  });
});

/* ---------- Form kontak ---------- */
const form = $('#contactForm');
const statusText = $('#formStatus');

function setStatus(message, isError = false) {
  statusText.textContent = message;
  statusText.classList.toggle('error', isError);
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  let valid = true;
  ['name', 'email', 'message'].forEach((id) => {
    const field = form.elements[id];
    const ok = field.value.trim() !== '' && field.checkValidity();
    field.classList.toggle('invalid', !ok);
    if (!ok) valid = false;
  });
  if (!valid) return setStatus('Lengkapi semua kolom dengan email yang valid.', true);

  const data = new FormData(form);

  if (!CONFIG.formEndpoint) {
    const subject = encodeURIComponent(`Pesan portofolio dari ${data.get('name')}`);
    const body = encodeURIComponent(`${data.get('message')}\n\nDari: ${data.get('name')} (${data.get('email')})`);
    window.location.href = `mailto:${CONFIG.email}?subject=${subject}&body=${body}`;
    return setStatus('Membuka aplikasi email. Tekan "Kirim" di sana untuk mengirim pesan.');
  }

  const button = $('#submitBtn');
  button.disabled = true;
  setStatus('Mengirim...');
  try {
    const response = await fetch(CONFIG.formEndpoint, {
      method: 'POST',
      body: data,
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) throw new Error(response.status);
    form.reset();
    setStatus('Pesan berhasil dikirim. Terima kasih!');
  } catch (error) {
    setStatus('Pesan gagal dikirim. Coba lagi nanti.', true);
  } finally {
    button.disabled = false;
  }
});

$('#year').textContent = new Date().getFullYear();
