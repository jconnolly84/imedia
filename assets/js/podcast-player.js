// iMedia Genius chapter podcast player. Reads data/podcast-chapters.json.
(function () {
  const root = document.getElementById('podPlayer');
  if (!root) return;
  const base = root.dataset.base || '';
  const audio = root.querySelector('audio');
  const playBtn = root.querySelector('[data-pod="play"]');
  const prevBtn = root.querySelector('[data-pod="prev"]');
  const nextBtn = root.querySelector('[data-pod="next"]');
  const backBtn = root.querySelector('[data-pod="back"]');
  const fwdBtn = root.querySelector('[data-pod="fwd"]');
  const bar = root.querySelector('.pod-bar');
  const fill = root.querySelector('.pod-fill');
  const ticks = root.querySelector('.pod-ticks');
  const nowEl = root.querySelector('.pod-now');
  const timeEl = root.querySelector('.pod-time');
  const list = root.querySelector('.pod-chapters');
  const speedBtn = root.querySelector('[data-pod="speed"]');
  let chapters = [], total = 0, cur = -1;
  const fmt = s => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
  const idxAt = t => { let i = 0; chapters.forEach((c, k) => { if (t >= c.start - 0.25) i = k; }); return i; };
  function setChapter(i) {
    if (i === cur) return; cur = i;
    list.querySelectorAll('li').forEach((li, k) => { li.classList.toggle('on', k === i); li.querySelector('button').setAttribute('aria-current', k === i ? 'true' : 'false'); });
    nowEl.textContent = chapters[i] ? chapters[i].title : '';
    const li = list.children[i]; if (li && root.dataset.follow === '1') { const top = li.offsetTop - list.offsetTop; if (top < list.scrollTop || top + li.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = top - 8; }
  }
  function seek(t, play) { audio.currentTime = Math.max(0, Math.min(total - 0.5, t)); if (play) audio.play(); }
  fetch(base + 'data/podcast-chapters.json').then(r => r.json()).then(d => {
    chapters = d.chapters; total = d.duration; audio.src = base + d.src; audio.preload = 'metadata';
    list.innerHTML = chapters.map((c, i) => '<li><button type="button" data-i="' + i + '"><span class="pod-ct">' + fmt(c.start) + '</span><span class="pod-cn">' + c.title.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span></button></li>').join('');
    ticks.innerHTML = chapters.slice(1).map(c => '<span style="left:' + (c.start / total * 100).toFixed(3) + '%"></span>').join('');
    timeEl.textContent = '0:00 / ' + fmt(total); setChapter(0);
  });
  list.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (!b) return; root.dataset.follow = '0'; seek(chapters[+b.dataset.i].start, true); });
  playBtn.addEventListener('click', () => { root.dataset.follow = '1'; audio.paused ? audio.play() : audio.pause(); });
  prevBtn.addEventListener('click', () => { const i = idxAt(audio.currentTime); const target = (audio.currentTime - chapters[i].start > 3 || i === 0) ? chapters[i].start : chapters[i - 1].start; seek(target, !audio.paused); });
  nextBtn.addEventListener('click', () => { const i = idxAt(audio.currentTime); if (i < chapters.length - 1) seek(chapters[i + 1].start, !audio.paused); });
  backBtn.addEventListener('click', () => seek(audio.currentTime - 15, !audio.paused));
  fwdBtn.addEventListener('click', () => seek(audio.currentTime + 30, !audio.paused));
  const speeds = [1, 1.25, 1.5, 0.75]; let sp = 0;
  speedBtn.addEventListener('click', () => { sp = (sp + 1) % speeds.length; audio.playbackRate = speeds[sp]; speedBtn.textContent = speeds[sp] + '×'; });
  bar.addEventListener('click', e => { const r = bar.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * total, !audio.paused); });
  bar.addEventListener('keydown', e => { if (e.key === 'ArrowRight') seek(audio.currentTime + 10, !audio.paused); if (e.key === 'ArrowLeft') seek(audio.currentTime - 10, !audio.paused); });
  audio.addEventListener('play', () => { root.classList.add('playing'); playBtn.setAttribute('aria-label', 'Pause'); });
  audio.addEventListener('pause', () => { root.classList.remove('playing'); playBtn.setAttribute('aria-label', 'Play'); });
  audio.addEventListener('timeupdate', () => {
    const t = audio.currentTime; fill.style.width = (t / total * 100) + '%';
    bar.setAttribute('aria-valuenow', Math.round(t)); timeEl.textContent = fmt(t) + ' / ' + fmt(total); setChapter(idxAt(t));
  });
})();

// Whole-spec modals: playlist iframes load on open and unload on close; the podcast pauses on close.
(function () {
  document.querySelectorAll('[data-modal]').forEach(btn => btn.addEventListener('click', () => {
    const d = document.getElementById(btn.dataset.modal); if (!d) return;
    d.querySelectorAll('iframe[data-src]').forEach(f => { if (!f.src) f.src = f.dataset.src; });
    d.showModal(); document.documentElement.classList.add('spec-modal-open');
  }));
  document.querySelectorAll('dialog.spec-modal').forEach(d => {
    d.querySelector('.spec-modal-close').addEventListener('click', () => d.close());
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => {
      document.documentElement.classList.remove('spec-modal-open');
      d.querySelectorAll('iframe[data-src]').forEach(f => f.removeAttribute('src'));
      d.querySelectorAll('audio').forEach(a => a.pause());
    });
  });
})();
