(function () {
  'use strict';
  const body = document.body;
  const course = body.dataset.course;
  if (!course) return;
  // data-studio-mode: unset for course hubs/lessons; 'game', 'guide', 'tools' or 'page' for shell-only pages.
  const mode = body.dataset.studioMode || '';
  const root = body.dataset.root != null ? body.dataset.root : (course === 'r093' ? '' : '../');
  const icons = { arrow: 'ArrowRight', back: 'ArrowLeft', book: 'BookOpen', game: 'Gamepad2', pen: 'Pencil', check: 'Check', download: 'Download', login: 'LogIn', chevron: 'ChevronRight', tools: 'Wrench', external: 'ExternalLink', image: 'Image', vector: 'PenTool', voice: 'AudioLines', shield: 'ShieldCheck', sparkles: 'Sparkles', monitor: 'Monitor', type: 'Type', convert: 'ArrowLeftRight', film: 'Film', template: 'LayoutTemplate', key: 'KeyRound', branch: 'GitBranch' };
  function icon(name) { return window.lucide.createElement(window.lucide.icons[icons[name] || 'ArrowRight'], { 'aria-hidden': 'true', 'stroke-width': 1.7 }).outerHTML; }
  function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
  const nav = document.createElement('nav');
  nav.className = 'studio-nav';
  nav.setAttribute('aria-label', 'Course navigation');
  nav.innerHTML = '<div class="studio-nav-inner"><a class="studio-brand" href="' + root + 'index.html"><img class="studio-mark" src="' + root + 'assets/img/brand/imedia-genius-mark.svg" alt="" width="40" height="40"><span><strong>iMedia Genius<span class="studio-brand-dot">.</span></strong><small>Your creative media toolkit</small></span></a><a class="studio-support" href="https://classfolio.co.uk/?utm_source=imediagenius&amp;utm_medium=header_credit&amp;utm_campaign=supported_by" target="_blank" rel="noopener" title="Classfolio: the teaching platform behind iMedia Genius" aria-label="Supported by Classfolio (opens in a new tab)"><small>Supported by</small><img src="' + root + 'assets/img/brand/classfolio-logo.svg" alt="Classfolio" width="115" height="23"></a><div class="studio-course-tabs">' +
    [['r093', 'Revision', 'index.html'], ['r094', 'Graphics', 'r094/index.html']].map(([id, label, path]) => '<a href="' + root + path + '" title="' + id.toUpperCase() + ' ' + label + '"' + (course === id ? ' aria-current="page"' : '') + '>' + id.toUpperCase() + ' <span>' + label + '</span></a>').join('') +
    (function () {
      const opts = [['r095', 'Characters & Comics', 'r095/index.html', 'Comics'], ['r096', 'Animation with Audio', 'r096/index.html', 'Animation'], ['r097', 'Interactive Digital Media', 'r097/index.html', 'IDMP'], ['r098', 'Visual Imaging', 'r098/index.html', 'Imaging'], ['r099', 'Digital Games', 'r099/index.html', 'Games']];
      const cur = opts.find(o => o[0] === course);
      return '<div class="studio-course-menu"><button type="button" class="studio-course-menu-btn" aria-haspopup="true" aria-expanded="false"' + (cur ? ' aria-current="page"' : '') + '>' + (cur ? cur[0].toUpperCase() + ' <span>' + cur[3] + '</span>' : 'Optional <span>units</span>') + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div class="studio-course-menu-list" hidden><small>Optional units</small>' +
        opts.map(([id, label, path]) => '<a href="' + root + path + '"' + (course === id ? ' aria-current="page"' : '') + '><b>' + id.toUpperCase() + '</b>' + label + '</a>').join('') + '</div></div>';
    })() +
    '</div><a class="studio-tools-link" href="' + root + 'tools/index.html"' + (course === 'tools' ? ' aria-current="page"' : '') + '>' + icon('tools') + '<span>Tools &amp; Guides</span></a><a class="studio-login" href="https://imediagenius.web.app/">Log in ' + icon('login') + '</a></div>';
  body.prepend(nav);
  (function () {
    const menu = nav.querySelector('.studio-course-menu'); if (!menu) return;
    const btn = menu.querySelector('button'), list = menu.querySelector('.studio-course-menu-list');
    function setOpen(open) { btn.setAttribute('aria-expanded', open ? 'true' : 'false'); list.hidden = !open; }
    btn.addEventListener('click', e => { e.stopPropagation(); setOpen(list.hidden); });
    document.addEventListener('click', e => { if (!menu.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !list.hidden) { setOpen(false); btn.focus(); } });
  })();
  const support = document.createElement('div');
  support.className = 'studio-support-footer';
  support.innerHTML = '<a href="https://classfolio.co.uk/?utm_source=imediagenius&amp;utm_medium=footer_credit&amp;utm_campaign=supported_by" target="_blank" rel="noopener" aria-label="Supported by Classfolio (opens in a new tab)"><span>Supported by</span><img src="' + root + 'assets/img/brand/classfolio-logo.svg" alt="Classfolio" width="100" height="20"></a>';
  body.append(support);
  body.classList.add('studio-ready');
  const home = body.classList.contains('studio-home') || body.classList.contains('studio-course-home');
  const breadcrumb = document.createElement('div');
  breadcrumb.className = 'studio-breadcrumb';
  const guideName = body.dataset.guideName || 'Website building guide';
  function crumbs(items) { return items.map(([label, href]) => href ? '<a href="' + href + '">' + escapeHtml(label) + '</a>' : '<span>' + escapeHtml(label) + '</span>').join(icon('chevron')); }

  if (mode) {
    // Shell-only pages: games, the website building guide, iMedia Tools and site information pages.
    const heading = document.querySelector('h1') || document.querySelector('h2');
    const pageTitle = (heading ? heading.textContent : document.title.split('|')[0]).replace(/\s+/g, ' ').trim();
    const trail = [['iMedia Genius', root + 'index.html']];
    if (mode === 'game') {
      const exam = !document.querySelector('body > .app');
      trail.push(['R093', root + 'index.html'], exam ? ['Exam practice', root + 'index.html#miniExamsCollapsible'] : ['Revision games', root + 'index.html#gamesCollapsible'], [pageTitle]);
    }
    else if (mode === 'guide') { trail.push([(course || 'r097').toUpperCase(), root + (course || 'r097') + '/index.html'], [guideName, body.classList.contains('dw-home') ? null : root + (body.dataset.guideHome || 'r097-webcraft/index.html')]); if (!body.classList.contains('dw-home')) trail.push([pageTitle]); }
    else if (mode === 'tools') trail.push(['Tools & Guides']);
    else trail.push([pageTitle]);
    breadcrumb.innerHTML = crumbs(trail);
    nav.after(breadcrumb);
    if (mode === 'guide' && !body.classList.contains('dw-home')) buildGuide();
    return;
  }

  breadcrumb.innerHTML = '<a href="' + root + 'index.html">iMedia Genius</a>' + icon('chevron') + '<a href="index.html">' + course.toUpperCase() + '</a>' + icon('chevron') + '<span>' + (home ? (course === 'r093' ? 'Revision arcade' : 'Project studio') : 'Learning guide') + '</span>';
  (document.querySelector('.page') || document.querySelector('main.container')).prepend(breadcrumb);

  // Website building guide: a step rail generated from the guide's own page menu.
  function buildGuide() {
    const select = document.getElementById('pageSelect');
    const main = document.querySelector('main.container');
    if (!select || !main) return;
    const current = decodeURIComponent(location.pathname.split('/').pop()) || 'index.html';
    const steps = [...select.options].map(o => ({ href: o.value, file: o.value.split('/').pop(), label: o.textContent.trim() }));
    // Step groups: data-guide-stages='[["Name", firstStep, lastStep], ...]' on <body>; defaults to the WebCraft guide.
    let stages = [['Set up your site', 1, 3], ['Add your content', 4, 7], ['Add features, then test', 8, 19]];
    try { if (body.dataset.guideStages) stages = JSON.parse(body.dataset.guideStages); } catch (e) {}
    const stepNo = s => { const m = s.label.match(/^Step (\d+):/); return m ? Number(m[1]) : 0; };
    const groups = [['Start here', s => !/^Step/.test(s.label)]].concat(stages.map(([name, a, b]) => [name, s => stepNo(s) >= a && stepNo(s) <= b]));
    const link = s => {
      const match = s.label.match(/^Step (\d+):\s*(.*)$/);
      const num = match ? String(match[1]).padStart(2, '0') : (s.file === 'index.html' ? icon('book') : icon('sparkles'));
      const title = match ? match[2] : s.label.replace('Home / Overview', 'Guide overview');
      return '<a class="studio-lesson-link" href="' + s.href + '"' + (s.file === current ? ' aria-current="page"' : '') + '><span>' + num + '</span><span>' + escapeHtml(title) + '</span>' + icon('arrow') + '</a>';
    };
    const aside = document.createElement('aside');
    aside.className = 'studio-lesson-sidebar';
    aside.setAttribute('aria-label', 'Build guide steps');
    aside.innerHTML = '<a href="' + root + (course || 'r097') + '/index.html" class="studio-label">' + (course || 'r097').toUpperCase() + ' / Project overview</a>' + groups.map(([name, test]) => '<span class="studio-label">' + name + '</span>' + steps.filter(test).map(link).join('')).join('');
    const content = document.createElement('div');
    content.className = 'studio-lesson-body';
    const footer = main.querySelector(':scope > footer, :scope > .footer');
    [...main.children].filter(el => el !== footer).forEach(el => content.append(el));
    const mobile = select.cloneNode(true);
    mobile.removeAttribute('id'); mobile.removeAttribute('onchange'); mobile.className = 'studio-topic-select';
    mobile.setAttribute('aria-label', 'Choose a build guide step');
    mobile.addEventListener('change', () => { location.href = mobile.value; });
    content.prepend(mobile);
    const stepMatch = (steps.find(s => s.file === current) || {}).label;
    const heading = content.querySelector('.page > h2');
    if (heading) {
      const h1 = document.createElement('h1'); h1.innerHTML = heading.innerHTML.replace(/^Step \d+:\s*/, ''); heading.replaceWith(h1);
      const eyebrow = document.createElement('span'); eyebrow.className = 'studio-eyebrow';
      const n = stepMatch && stepMatch.match(/^Step (\d+)/);
      eyebrow.textContent = guideName + (n ? ' / Step ' + n[1].padStart(2, '0') + ' of ' + steps.filter(x => /^Step \d+:/.test(x.label)).length : '');
      h1.before(eyebrow);
    }
    const layout = document.createElement('div');
    layout.className = 'studio-lesson-layout';
    layout.append(aside, content);
    footer ? footer.before(layout) : main.append(layout);
  }

  if (course === 'r093') {
    const gameShortcut = document.querySelector('.studio-hero a[href="#gamesCollapsible"]');
    if (gameShortcut) gameShortcut.title = 'Jump into a game';
    document.querySelectorAll('a[href="#gamesCollapsible"],a[href="#miniExamsCollapsible"]').forEach(a => a.addEventListener('click', () => { const details = document.querySelector(a.getAttribute('href')); if (details) details.open = true; }));
    // Games link back to index.html#gamesCollapsible: open that section on arrival.
    if (/^#(gamesCollapsible|miniExamsCollapsible)$/.test(location.hash)) { const target = document.querySelector(location.hash); if (target && target.tagName === 'DETAILS') { target.open = true; requestAnimationFrame(() => target.scrollIntoView()); } }
    const tracker = document.querySelector('.revision-tracker');
    if (tracker) tracker.id = 'revisionTracker';
    const topics = document.querySelector('section[aria-label="R093 topic guides"]');
    if (topics) topics.id = 'topicGuides';
    // Keep the original tracker and all its listeners intact, but make it optional to expand.
    const trackerSide = document.querySelector('.tracker-side');
    if (trackerSide) {
      const details = document.createElement('details'); details.className = 'studio-tracker-details';
      const summary = document.createElement('summary'); summary.textContent = 'Revision missions & suggested next moves';
      trackerSide.before(details); details.append(summary, trackerSide);
    }
    return;
  }

  const select = document.getElementById('pageSelect');
  if (!select) return;
  const lessons = [...select.options].filter(o => o.value !== 'index.html').map((o, i) => ({ href: o.value, title: o.textContent.replace(/^\d+\s*[\u2013\u2014-]\s*/, ''), number: i + 1 }));
  const unitConfigs = {
    r094: { boundaries: [8, 14], descriptions: ['Explore the brief, audience and visual direction.', 'Create your identity, develop the product and export.', 'Evaluate the result against the brief and audience.'] },
    r095: { boundaries: [8, 13], descriptions: ['Explore the brief, design your character and plan the comic.', 'Create the character, build the pages and publish.', 'Check, review and improve the comic.'] },
    r096: { boundaries: [9, 15], descriptions: ['Explore the brief, storyboard the animation and plan the sound.', 'Create the assets, animate, add audio and export.', 'Test, review and improve the animation.'] },
    r098: { boundaries: [9, 15], descriptions: ['Explore the brief, plan the shoot and keep everyone safe.', 'Take, process and edit your photos and video, then export.', 'Check, review and improve the portfolio.'] },
    r099: { boundaries: [8, 15], descriptions: ['Explore the brief, design the game and plan the assets.', 'Create the assets, build the game and export it.', 'Test, review and improve the game.'] }
  };
  const config = unitConfigs[course] || {
    boundaries: [9, 14], descriptions: ['Define the audience, plan the experience and assets.', 'Prepare media, build the website and publish.', 'Test, evaluate and make purposeful improvements.']
  };
  const stages = ['Plan & explore', 'Create & develop', 'Review & refine'];
  const stageFor = number => number <= config.boundaries[0] ? 0 : number <= config.boundaries[1] ? 1 : 2;
  const current = decodeURIComponent(location.pathname.split('/').pop());
  const lesson = lessons.find(l => l.href === current);
  const key = 'imediaStudioProgress:' + course + ':v1';
  function readProgress() { try { const value = JSON.parse(localStorage.getItem(key) || '[]'); return new Set(Array.isArray(value) ? value.filter(href => lessons.some(l => l.href === href)) : []); } catch (_) { return new Set(); } }
  let done = readProgress();
  function saveProgress() { try { localStorage.setItem(key, JSON.stringify([...done])); return true; } catch (_) { return false; } }
  function lessonLinks(stage) { return lessons.filter(l => stageFor(l.number) === stage).map(l => '<a class="studio-lesson-link' + (done.has(l.href) ? ' is-done' : '') + '" data-lesson="' + l.href + '" href="' + l.href + '"' + (l.href === current ? ' aria-current="page"' : '') + '><span>' + (done.has(l.href) ? '&#10003;' : String(l.number).padStart(2, '0')) + '</span><span>' + l.title + '</span>' + icon('arrow') + '</a>').join(''); }
  function update() {
    document.querySelectorAll('[data-course-progress]').forEach(el => { el.textContent = done.size + ' / ' + lessons.length + ' guides completed'; });
    document.querySelectorAll('.studio-progress-track').forEach(el => el.style.setProperty('--progress', (done.size / lessons.length * 100) + '%'));
    document.querySelectorAll('[data-lesson]').forEach(el => { const complete = done.has(el.dataset.lesson); el.classList.toggle('is-done', complete); const item = lessons.find(l => l.href === el.dataset.lesson); el.firstElementChild.textContent = complete ? '\u2713' : String(item.number).padStart(2, '0'); });
    const next = lessons.find(l => !done.has(l.href));
    document.querySelectorAll('[data-continue-course]').forEach(el => { el.href = next ? next.href : lessons[0].href; el.innerHTML = (done.size === lessons.length ? 'Revisit the project' : done.size ? 'Continue your project' : 'Start your project') + icon('arrow'); });
    const mark = document.getElementById('studioMarkComplete');
    if (mark && lesson) { mark.innerHTML = icon('check') + (done.has(lesson.href) ? 'Completed' : 'Mark guide complete'); mark.setAttribute('aria-pressed', String(done.has(lesson.href))); }
  }
  const journey = document.querySelector('[data-course-journey]');
  if (journey) journey.innerHTML = stages.map((title, i) => '<section class="studio-stage"><div class="studio-stage-head"><span>0' + (i + 1) + '</span><h3>' + title + '</h3></div><p>' + config.descriptions[i] + '</p>' + lessonLinks(i) + '</section>').join('');

  if (lesson) {
    body.classList.add('studio-course-lesson');
    const main = document.querySelector('main.container');
    const footer = main.querySelector('.site-footer');
    const layout = document.createElement('div'); layout.className = 'studio-lesson-layout';
    const aside = document.createElement('aside'); aside.className = 'studio-lesson-sidebar'; aside.setAttribute('aria-label', 'Project guides');
    aside.innerHTML = '<a href="index.html" class="studio-label">' + course.toUpperCase() + ' / Project overview</a><div data-course-progress></div><div class="studio-progress-track"><span></span></div>' + stages.map((name, i) => '<span class="studio-label">' + name + '</span>' + lessonLinks(i)).join('');
    const content = document.createElement('div'); content.className = 'studio-lesson-body';
    [...main.children].filter(el => el !== footer && el !== breadcrumb).forEach(el => content.append(el));
    const hero = content.querySelector('.hero');
    const infographic = content.querySelector(':scope > .infographic');
    if (hero) {
      content.prepend(hero);
      const heading = hero.querySelector('h2');
      if (heading) { const h1 = document.createElement('h1'); h1.innerHTML = heading.innerHTML; heading.replaceWith(h1); }
      const label = document.createElement('span'); label.className = 'studio-eyebrow'; label.textContent = course.toUpperCase() + ' / Guide ' + String(lesson.number).padStart(2, '0') + ' / ' + stages[stageFor(lesson.number)]; hero.prepend(label);
    }
    if (infographic) {
      const details = document.createElement('details'); details.className = 'studio-overview-image';
      const summary = document.createElement('summary'); summary.textContent = 'Visual guide: ' + lesson.title;
      details.append(summary, infographic); hero ? hero.after(details) : content.prepend(details);
    }
    const mobileSelect = select.cloneNode(true); mobileSelect.removeAttribute('id'); mobileSelect.removeAttribute('onchange'); mobileSelect.className = 'studio-topic-select'; mobileSelect.setAttribute('aria-label', 'Choose a project guide'); mobileSelect.value = current; mobileSelect.addEventListener('change', () => { location.href = mobileSelect.value; }); content.prepend(mobileSelect);
    const practiceNotice = content.querySelector('.practice-notice'); if (practiceNotice) content.prepend(practiceNotice);
    const stage = stageFor(lesson.number);
    const evidence = document.createElement('section'); evidence.className = 'studio-evidence';
    const prompts = [
      ['Capture your research or planning document, including a clear version or date.', 'Identify a specific requirement from the brief and explain how your idea responds to it.', 'Explain what the target audience needs and how that informed one design decision.'],
      ['Capture a meaningful before-and-after stage, including the tools or settings you used.', 'Explain why you chose that technique, format or layout for this product and audience.', 'Record where the finished asset or output is saved, with a clear filename.'],
      ['Record the expected result and the actual result, with a screenshot or other supporting evidence.', 'Explain how the result meets a requirement, or identify a specific shortcoming.', 'Suggest or make a justified improvement, then check whether it solved the problem.']
    ];
    evidence.innerHTML = '<span class="studio-label">Evidence checkpoint</span><h2>Make your decisions visible.</h2><p>Use these prompts when practising this skill.</p><ul>' + prompts[stage].map(p => '<li>' + p + '</li>').join('') + '</ul>';
    content.append(evidence);
    const controls = document.createElement('div'); controls.className = 'studio-lesson-controls';
    const previous = lessons[lesson.number - 2], next = lessons[lesson.number];
    controls.innerHTML = (previous ? '<a class="studio-button secondary" href="' + previous.href + '">Previous guide</a>' : '<a class="studio-button secondary" href="index.html">Project overview</a>') + '<button class="studio-button" id="studioMarkComplete" type="button" aria-pressed="false"></button>' + (next ? '<a class="studio-button secondary" href="' + next.href + '">Next guide ' + icon('arrow') + '</a>' : '<a class="studio-button secondary" href="index.html">Project overview ' + icon('arrow') + '</a>');
    const status = document.createElement('p'); status.className = 'studio-status'; status.setAttribute('role', 'status');
    content.append(controls, status); layout.append(aside, content); footer ? footer.before(layout) : main.append(layout);
    document.getElementById('studioMarkComplete').addEventListener('click', () => { done.has(lesson.href) ? done.delete(lesson.href) : done.add(lesson.href); const saved = saveProgress(); update(); status.textContent = saved ? (done.has(lesson.href) ? 'Guide completed. Your progress is saved in this browser.' : 'Guide marked as still in progress.') : 'This browser could not save your progress. Keep this page open or export your progress from the project overview.'; });
  }

  // Coursework progress exports are separate from the existing R093 revision tracker.
  const exportButton = document.querySelector('[data-export-course]');
  if (exportButton) exportButton.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ version: 1, course, completed: [...done] }, null, 2)], {type:'application/json'});
    const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = course + '-project-progress.json'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  const importInput = document.querySelector('[data-import-course]');
  const importButton = document.querySelector('[data-import-course-button]');
  if (importButton && importInput) importButton.addEventListener('click', () => importInput.click());
  if (importInput) importInput.addEventListener('change', async () => {
    const status = document.querySelector('[data-progress-status]');
    try {
      if (!importInput.files[0]) return;
      const value = JSON.parse(await importInput.files[0].text());
      if (value.course !== course || value.version !== 1 || !Array.isArray(value.completed) || value.completed.some(href => !lessons.some(l => l.href === href))) throw new Error('Choose a valid ' + course.toUpperCase() + ' progress export.');
      done = new Set([...done, ...value.completed]); const saved = saveProgress(); update(); status.textContent = saved ? 'Progress imported and combined with this browser\'s progress.' : 'Progress imported for this visit, but this browser could not save it.';
    } catch (error) { status.textContent = error.message || 'The progress file could not be read.'; }
    importInput.value = '';
  });
  window.addEventListener('storage', event => { if (event.key === key || event.key === null) { done = readProgress(); update(); } });
  update();
})();

// Installable web app: register the service worker and offer "Install the app" where supported.
(function () {
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function () {}); });
  }
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  try { if (sessionStorage.getItem('imgInApp') === '1') standalone = true; } catch (e) {}
  if (standalone) return;
  var actions = document.querySelector('.studio-actions');
  if (!actions) return;
  // Android: the real app is on Google Play, so this button links there and Chrome's web-app install prompt is held back.
  if (/Android/i.test(navigator.userAgent)) {
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); });
    var play = document.createElement('a');
    play.className = 'studio-button secondary studio-install'; play.dataset.store = 'google-play';
    play.href = 'https://play.google.com/store/apps/details?id=uk.co.imediagenius.app'; play.target = '_blank'; play.rel = 'noopener';
    play.setAttribute('aria-label', 'Get the iMedia Genius app on Google Play');
    play.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg><span>Get the app</span>';
    actions.append(play);
    return;
  }
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'studio-button secondary studio-install'; btn.hidden = true;
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg><span>Install the app</span>';
  actions.append(btn);
  var tip = document.createElement('p'); tip.className = 'studio-install-tip'; tip.hidden = true;
  tip.innerHTML = 'On iPhone or iPad: tap <strong>Share</strong> <span aria-hidden="true">&#x2191;</span>, then <strong>Add to Home Screen</strong>.';
  actions.after(tip);
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; btn.hidden = false; });
  window.addEventListener('appinstalled', function () { btn.hidden = true; tip.hidden = true; deferred = null; });
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) { btn.hidden = false; btn.querySelector('span').textContent = 'Add to Home Screen'; }
  btn.addEventListener('click', function () {
    if (deferred) { deferred.prompt(); deferred.userChoice.finally(function () { deferred = null; btn.hidden = true; }); }
    else if (ios) { tip.hidden = !tip.hidden; }
  });
})();

// "This site has an app" banner for phone/tablet browsers (never inside the app itself, never on desktop).
// Android -> Google Play. iPhone/iPad stays off until APP_STORE_URL is filled in. Dismiss hides it for 30 days.
(function () {
  var PLAY_URL = 'https://play.google.com/store/apps/details?id=uk.co.imediagenius.app';
  var APP_STORE_URL = ''; // add the App Store link here when the iOS app is live
  var DISMISS_KEY = 'imgAppBannerDismissed', DISMISS_DAYS = 30;
  try {
    var ref = document.referrer || '';
    if (ref.indexOf('android-app://uk.co.imediagenius.app') === 0 || /[?&]source=pwa(&|$)/.test(location.search)) sessionStorage.setItem('imgInApp', '1');
    var inApp = sessionStorage.getItem('imgInApp') === '1' || document.documentElement.classList.contains('in-app') || navigator.standalone === true ||
      window.matchMedia('(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui)').matches;
    if (inApp) return;
    var ua = navigator.userAgent || '';
    var android = /Android/i.test(ua);
    var ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var url = android ? PLAY_URL : (ios && APP_STORE_URL) ? APP_STORE_URL : '';
    if (!url) return;
    var last = Number(localStorage.getItem(DISMISS_KEY) || 0);
    if (last && Date.now() - last < DISMISS_DAYS * 864e5) return;
  } catch (e) { return; }

  var css = document.createElement('style');
  css.textContent = '.img-app-banner{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:9999;display:flex;align-items:center;gap:12px;padding:10px 10px 10px 12px;background:#202322;color:#f5f6f3;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.28);font:14px/1.35 "DM Sans",system-ui,sans-serif;max-width:560px;margin:0 auto}' +
    '.img-app-banner img{width:40px;height:40px;border-radius:22%;flex-shrink:0;display:block;box-shadow:0 0 0 1px rgba(255,255,255,.22)}' +
    '.img-app-banner-text{flex:1;min-width:0}.img-app-banner-text strong{display:block;font-size:14px}.img-app-banner-text span{display:block;font-size:12px;opacity:.8}' +
    '.img-app-banner a{flex-shrink:0;background:#e5f570;color:#202322;font-weight:700;font-size:13px;text-decoration:none;padding:9px 14px;border-radius:8px;white-space:nowrap}' +
    '.img-app-banner button{flex-shrink:0;width:32px;height:32px;border:0;border-radius:50%;background:transparent;color:#f5f6f3;font-size:22px;line-height:1;cursor:pointer;opacity:.75}' +
    '.img-app-banner button:hover{opacity:1;background:rgba(255,255,255,.1)}' +
    'body.img-has-app-banner{padding-bottom:84px}';
  document.head.appendChild(css);

  var bar = document.createElement('aside');
  bar.className = 'img-app-banner';
  bar.setAttribute('aria-label', 'iMedia Genius app');
  bar.innerHTML = '<img src="/assets/img/brand/icon-192.png" alt="" width="40" height="40">' +
    '<div class="img-app-banner-text"><strong>This site has an app</strong><span>Free on ' + (android ? 'Google Play' : 'the App Store') + '</span></div>' +
    '<a href="' + url + '" target="_blank" rel="noopener" data-store="' + (android ? 'google-play' : 'app-store') + '">Get the app</a>' +
    '<button type="button" aria-label="Dismiss">&times;</button>';
  bar.querySelector('button').addEventListener('click', function () {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch (e) {}
    bar.remove(); document.body.classList.remove('img-has-app-banner');
  });
  document.body.appendChild(bar);
  document.body.classList.add('img-has-app-banner');
})();
