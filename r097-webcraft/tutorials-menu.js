// Tutorials drop-down: close on Escape, click-away, or after choosing a video (it opens in a new tab).
document.addEventListener('DOMContentLoaded', () => {
  const menus = [...document.querySelectorAll('details.wc-tutorials')];
  document.addEventListener('keydown', e => { if (e.key === 'Escape') menus.forEach(d => { if (d.open) { d.open = false; d.querySelector('summary').focus(); } }); });
  document.addEventListener('pointerdown', e => menus.forEach(d => { if (d.open && !d.contains(e.target)) d.open = false; }));
  menus.forEach(d => d.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { d.open = false; })));
});
