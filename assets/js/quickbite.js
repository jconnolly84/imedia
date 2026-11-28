/* iMedia Quick Bite: podcast player + mind map connectors (shared by topic pages).
   Player markup: <div class="qb-player" data-ep="01" data-topic="Traditional Media">
                    <audio src="..." controls preload="metadata"></audio>
                    <details class="qb-transcript">…</details>
                  </div>
   Without JS the plain <audio controls> still works. */
(function () {
  const ICON = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.2" height="14" rx="1.2"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/></svg>',
    fwd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v4h-4"/></svg>'
  };
  const SPEEDS = [1, 1.25, 1.5, 0.75];
  const fmt = (s) => {
    if (!isFinite(s) || s < 0) s = 0;
    const m = Math.floor(s / 60), r = Math.floor(s % 60);
    return m + ':' + String(r).padStart(2, '0');
  };

  function buildPlayer(root) {
    const audio = root.querySelector('audio');
    if (!audio) return;
    const ep = root.dataset.ep || '';
    const topic = root.dataset.topic || '';
    audio.removeAttribute('controls');
    audio.hidden = true;

    const cover = document.createElement('div');
    cover.className = 'qb-cover';
    cover.setAttribute('aria-hidden', 'true');
    cover.innerHTML = '<span class="qb-cover-brand">iMedia<br>Quick Bite</span>' +
      '<span class="qb-cover-ep"></span><span class="qb-cover-topic"></span>';
    cover.querySelector('.qb-cover-ep').textContent = ep;
    cover.querySelector('.qb-cover-topic').textContent = topic;

    const meta = document.createElement('div');
    meta.className = 'qb-meta';
    meta.innerHTML =
      '<p class="qb-kicker">iMedia Quick Bite · Episode <span class="qb-ep"></span></p>' +
      '<h3 class="qb-title"></h3>' +
      '<p class="qb-hosts">with George &amp; Emma · R093 revision</p>' +
      '<div class="qb-controls">' +
        '<button type="button" class="qb-btn qb-skip" data-skip="-15" aria-label="Back 15 seconds">' + ICON.back + '<span>15</span></button>' +
        '<button type="button" class="qb-btn qb-play" aria-label="Play episode">' + ICON.play + '</button>' +
        '<button type="button" class="qb-btn qb-skip" data-skip="15" aria-label="Forward 15 seconds">' + ICON.fwd + '<span>15</span></button>' +
        '<button type="button" class="qb-speed" aria-label="Playback speed">1×</button>' +
      '</div>';
    meta.querySelector('.qb-ep').textContent = ep;
    meta.querySelector('.qb-title').textContent = topic;

    const progress = document.createElement('div');
    progress.className = 'qb-progress';
    progress.innerHTML = '<span class="qb-cur">0:00</span>' +
      '<input class="qb-seek" type="range" min="0" max="1000" value="0" step="1" aria-label="Seek">' +
      '<span class="qb-dur">-:--</span>';

    root.prepend(cover, meta, progress);

    const playBtn = meta.querySelector('.qb-play');
    const speedBtn = meta.querySelector('.qb-speed');
    const seek = progress.querySelector('.qb-seek');
    const cur = progress.querySelector('.qb-cur');
    const dur = progress.querySelector('.qb-dur');
    let dragging = false;

    const paint = () => {
      const d = audio.duration || 0;
      const pct = d ? (audio.currentTime / d) * 100 : 0;
      if (!dragging) seek.value = Math.round(pct * 10);
      seek.style.setProperty('--pct', (seek.value / 10) + '%');
      cur.textContent = fmt(audio.currentTime);
      dur.textContent = d ? fmt(d) : '-:--';
      seek.setAttribute('aria-valuetext', fmt(audio.currentTime) + ' of ' + fmt(d));
    };
    const setPlaying = (on) => {
      root.classList.toggle('is-playing', on);
      playBtn.innerHTML = on ? ICON.pause : ICON.play;
      playBtn.setAttribute('aria-label', on ? 'Pause episode' : 'Play episode');
    };

    playBtn.addEventListener('click', () => {
      if (audio.paused) {
        document.querySelectorAll('.qb-player audio').forEach(a => { if (a !== audio) a.pause(); });
        audio.play().catch(() => {});
      } else audio.pause();
    });
    meta.querySelectorAll('[data-skip]').forEach(b => b.addEventListener('click', () => {
      audio.currentTime = Math.max(0, Math.min((audio.duration || 0), audio.currentTime + Number(b.dataset.skip)));
    }));
    speedBtn.addEventListener('click', () => {
      const i = (SPEEDS.indexOf(audio.playbackRate) + 1) % SPEEDS.length;
      audio.playbackRate = SPEEDS[i];
      speedBtn.textContent = SPEEDS[i] + '×';
    });
    seek.addEventListener('input', () => {
      dragging = true;
      seek.style.setProperty('--pct', (seek.value / 10) + '%');
      if (audio.duration) cur.textContent = fmt((seek.value / 1000) * audio.duration);
    });
    seek.addEventListener('change', () => {
      if (audio.duration) audio.currentTime = (seek.value / 1000) * audio.duration;
      dragging = false;
    });
    audio.addEventListener('play', () => setPlaying(true));
    audio.addEventListener('pause', () => setPlaying(false));
    audio.addEventListener('ended', () => setPlaying(false));
    ['timeupdate', 'loadedmetadata', 'durationchange', 'seeked'].forEach(e => audio.addEventListener(e, paint));
    paint();
  }

  /* Mind map: draw curved connectors from the centre to each branch (wide screens only). */
  function buildMindMap(map) {
    const centre = map.querySelector('.qb-mm-centre');
    const branches = Array.from(map.querySelectorAll('.qb-mm-branch'));
    if (!centre || !branches.length) return;
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'qb-mm-lines');
    svg.setAttribute('aria-hidden', 'true');
    map.prepend(svg);

    const draw = () => {
      svg.innerHTML = '';
      if (getComputedStyle(svg).display === 'none') return;
      const box = map.getBoundingClientRect();
      const c = centre.getBoundingClientRect();
      const cx = c.left + c.width / 2 - box.left, cy = c.top + c.height / 2 - box.top;
      branches.forEach(b => {
        const r = b.getBoundingClientRect();
        const left = r.left + r.width / 2 < c.left + c.width / 2;
        const bx = (left ? r.right : r.left) - box.left;
        const by = r.top + r.height / 2 - box.top;
        const sx = cx + (left ? -1 : 1) * c.width * 0.42;
        const mid = (sx + bx) / 2;
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', `M${sx},${cy} C${mid},${cy} ${mid},${by} ${bx},${by}`);
        p.setAttribute('stroke', getComputedStyle(b).getPropertyValue('--c').trim() || '#386b51');
        svg.appendChild(p);
      });
    };
    draw();
    if ('ResizeObserver' in window) new ResizeObserver(draw).observe(map);
    else window.addEventListener('resize', draw);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);

    const toggle = document.querySelector(`[data-mm-toggle="${map.id}"]`);
    if (toggle) {
      toggle.addEventListener('click', () => {
        const on = !map.classList.contains('is-testing');
        map.classList.toggle('is-testing', on);
        toggle.setAttribute('aria-pressed', String(on));
        toggle.textContent = on ? 'Show everything' : 'Test yourself: hide the details';
        map.querySelectorAll('.qb-mm-leaves li').forEach(li => {
          li.classList.remove('is-revealed');
          if (on) { li.tabIndex = 0; li.setAttribute('role', 'button'); }
          else { li.removeAttribute('tabindex'); li.removeAttribute('role'); }
        });
      });
      const reveal = (e) => {
        const li = e.target.closest('.qb-mm-leaves li');
        if (li && map.classList.contains('is-testing')) li.classList.toggle('is-revealed');
      };
      map.addEventListener('click', reveal);
      map.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { if (e.target.closest('.qb-mm-leaves li')) { e.preventDefault(); reveal(e); } }
      });
    }
  }

  function init() {
    document.querySelectorAll('.qb-player').forEach(buildPlayer);
    document.querySelectorAll('.qb-mm').forEach(buildMindMap);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
