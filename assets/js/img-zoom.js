// Image zoom for infographics (1 Dec 2026).
// Markup: <a class="zoomable" href="big.png"><img src="big.png" alt="..."></a>
// Mouse: a magnifier lens follows the pointer. Click / tap / Enter: opens the image full size
// in a lightbox (arrows step through the images on the page, Esc or the X closes it).
// Without JavaScript the link simply opens the image.
(() => {
  const ZOOM = 2.6;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  let box, boxImg, boxCap, links = [], index = 0, lastFocus = null;

  function buildBox() {
    box = document.createElement('dialog');
    box.className = 'iz-box';
    box.setAttribute('aria-label', 'Enlarged image');
    box.innerHTML =
      '<button type="button" class="iz-close" aria-label="Close">&times;</button>' +
      '<button type="button" class="iz-prev" aria-label="Previous image">&#8249;</button>' +
      '<figure><img alt=""><figcaption></figcaption></figure>' +
      '<button type="button" class="iz-next" aria-label="Next image">&#8250;</button>';
    document.body.appendChild(box);
    boxImg = box.querySelector('img');
    boxCap = box.querySelector('figcaption');
    box.querySelector('.iz-close').addEventListener('click', close);
    box.querySelector('.iz-prev').addEventListener('click', () => show(index - 1));
    box.querySelector('.iz-next').addEventListener('click', () => show(index + 1));
    box.addEventListener('click', e => { if (e.target === box) close(); });
    box.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
    box.addEventListener('close', () => { document.documentElement.classList.remove('iz-open'); if (lastFocus) lastFocus.focus(); });
  }

  function show(i) {
    index = (i + links.length) % links.length;
    const a = links[index], img = a.querySelector('img');
    boxImg.src = a.href;
    boxImg.alt = img ? img.alt : '';
    const cap = a.closest('figure') && a.closest('figure').querySelector('figcaption');
    boxCap.textContent = cap ? cap.textContent : '';
    box.classList.toggle('iz-single', links.length < 2);
  }

  function open(a) {
    if (!box) buildBox();
    lastFocus = a;
    show(links.indexOf(a));
    document.documentElement.classList.add('iz-open');
    if (box.showModal) box.showModal(); else box.setAttribute('open', '');
    box.querySelector('.iz-close').focus();
  }

  function close() { if (box.close) box.close(); else { box.removeAttribute('open'); box.dispatchEvent(new Event('close')); } }

  function addLens(a) {
    const img = a.querySelector('img');
    if (!img) return;
    const lens = document.createElement('span');
    lens.className = 'iz-lens';
    lens.setAttribute('aria-hidden', 'true');
    a.appendChild(lens);
    const move = e => {
      if (!fine.matches) return;
      const r = img.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) { lens.style.opacity = 0; return; }
      const size = lens.offsetWidth || 230;
      lens.style.opacity = 1;
      lens.style.left = (x - size / 2) + 'px';
      lens.style.top = (y - size / 2) + 'px';
      lens.style.backgroundImage = 'url("' + a.href + '")';
      lens.style.backgroundSize = (r.width * ZOOM) + 'px ' + (r.height * ZOOM) + 'px';
      lens.style.backgroundPosition = (-(x * ZOOM - size / 2)) + 'px ' + (-(y * ZOOM - size / 2)) + 'px';
    };
    a.addEventListener('pointermove', move);
    a.addEventListener('pointerleave', () => { lens.style.opacity = 0; });
  }

  document.addEventListener('DOMContentLoaded', () => {
    links = [...document.querySelectorAll('a.zoomable')];
    links.forEach(a => {
      a.setAttribute('aria-label', 'Enlarge image: ' + ((a.querySelector('img') || {}).alt || ''));
      a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); open(a); });
      addLens(a);
    });
  });
})();
