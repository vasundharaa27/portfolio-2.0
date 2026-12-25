const root = document.documentElement;
const themeBtn = document.getElementById('theme-toggle');
const menuBtn = document.getElementById('menu-toggle');
const menu = document.getElementById('menu');
const topBtn = document.getElementById('top');

root.classList.add('js');

// Theme: the button shows the mode you will switch to
function setTheme(theme) {
  root.dataset.theme = theme;
  themeBtn.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
}

let saved = null;
try { saved = localStorage.getItem('theme'); } catch (e) {}
setTheme(saved === 'light' ? 'light' : 'dark');

themeBtn.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(next);
  try { localStorage.setItem('theme', next); } catch (e) {}
});

// Mobile menu
function setMenu(open) {
  menu.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menuBtn.textContent = open ? '✕' : '☰';
}
menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    menuBtn.focus();
  }
});

// Back to top
const onScroll = () => topBtn.classList.toggle('show', window.scrollY > 500);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Animated background
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('bg');
const ctx = canvas.getContext('2d');
let dots = [];

function resize() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  dots = Array.from({ length: innerWidth < 760 ? 45 : 110 }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: Math.random() * 1.8 + 0.4,
    dx: (Math.random() - 0.5) * 0.35,
    dy: (Math.random() - 0.5) * 0.35
  }));
}

function draw(time) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#a855f7';
  for (const d of dots) {
    if (!calm) {
      d.x = (d.x + d.dx + canvas.width) % canvas.width;
      d.y = (d.y + d.dy + canvas.height) % canvas.height;
    }
    ctx.globalAlpha = 0.45 + 0.35 * Math.sin(time / 900 + d.r * 9); // twinkle
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Slow waves along the bottom
  ctx.globalAlpha = 0.07;
  for (let w = 0; w < 2; w++) {
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    for (let x = 0; x <= canvas.width + 20; x += 20) {
      ctx.lineTo(x, canvas.height - 80 - w * 30 + Math.sin(x / 180 + time / (2500 + w * 1500)) * 30);
    }
    ctx.lineTo(canvas.width, canvas.height);
    ctx.fill();
  }
  if (!calm) requestAnimationFrame(draw);
}

resize();
addEventListener('resize', () => { resize(); if (calm) draw(0); });
draw(0);

// Mouse light
if (!calm) {
  addEventListener('pointermove', e => {
    root.style.setProperty('--x', e.clientX + 'px');
    root.style.setProperty('--y', e.clientY + 'px');
  }, { passive: true });
}

// Scroll reveal
if (!calm && 'IntersectionObserver' in window) {
  const watcher = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.replace('hide', 'seen');
    watcher.unobserve(entry.target);
  }));
  document.querySelectorAll('main section:not(.hero)').forEach(el => {
    el.classList.add('hide');
    watcher.observe(el);
  });
}

// Screenshot lightbox
const box = document.getElementById('lightbox');
if (typeof box.showModal === 'function') {
  document.querySelectorAll('.gallery a').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const img = box.querySelector('img');
      img.src = link.getAttribute('href');
      img.alt = link.querySelector('img').alt;
      box.querySelector('p').textContent = link.dataset.title;
      box.showModal();
    });
  });
  box.querySelector('button').addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
}
