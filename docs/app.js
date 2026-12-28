(function () {
  const worlds = window.ARCHIVE_WORLDS || [];
  if (!worlds.length) return;

  const TAB_STYLES = {
    '01': { short: '01 ABO', cls: 'bg-light-primary text-light-on-primary' },
    '02': { short: '02 里特', cls: 'bg-band-teal text-on-band-teal' },
    '03': { short: '03 藍天', cls: 'bg-light-surface-bright text-light-on-surface border border-light-outline-variant' },
    '04': { short: '04 DRAMA', cls: 'bg-band-plum text-on-band-plum' },
    '05': { short: '05 相遇', cls: 'bg-band-sage text-on-band-sage' },
    '06': { short: '06 獨立', cls: 'bg-band-sand text-on-band-sand border border-light-outline-variant' },
  };

  let worldIdx = 0;
  let charIdx = 0;

  const el = {
    pageIndicator: document.getElementById('page-indicator'),
    worldNumeral: document.getElementById('world-numeral'),
    worldTag: document.getElementById('world-tag'),
    worldTitle: document.getElementById('world-title'),
    worldDesc: document.getElementById('world-desc'),
    worldMediaWrap: document.getElementById('world-media-wrap'),
    worldCharPills: document.getElementById('world-char-pills'),
    leftPageNum: document.getElementById('left-page-num'),
    rightPage: document.getElementById('right-page'),
    charRole: document.getElementById('char-role'),
    charIndex: document.getElementById('char-index'),
    charMediaWrap: document.getElementById('char-media-wrap'),
    charCaption: document.getElementById('char-caption'),
    charName: document.getElementById('char-name'),
    charQuote: document.getElementById('char-quote'),
    charTags: document.getElementById('char-tags'),
    charDesc: document.getElementById('char-desc'),
    charGallery: document.getElementById('char-gallery'),
    charLinks: document.getElementById('char-links'),
    prevBtn: document.getElementById('prev-page-btn'),
    nextBtn: document.getElementById('next-page-btn'),
    desktopTabs: document.getElementById('desktop-world-tabs'),
    mobileTabs: document.getElementById('mobile-world-tabs'),
    aboutBtn: document.getElementById('open-about-btn'),
    aboutDialog: document.getElementById('about-dialog'),
  };

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function createMediaElement(media, fallbackStyle) {
    const style = fallbackStyle || media.style || '';
    if (media.type === 'video') {
      const video = document.createElement('video');
      video.src = media.src;
      if (media.poster) video.poster = media.poster;
      video.muted = true;
      video.autoplay = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.setAttribute('aria-label', media.alt || '');
      video.className = 'w-full h-full object-cover';
      if (style) video.setAttribute('style', style);
      return video;
    }
    const img = document.createElement('img');
    img.src = media.src;
    img.alt = media.alt || '';
    img.className = 'w-full h-full object-cover';
    if (style) img.setAttribute('style', style);
    return img;
  }

  function buildTabs() {
    el.desktopTabs.innerHTML = '';
    el.mobileTabs.innerHTML = '';

    worlds.forEach((world, idx) => {
      const meta = TAB_STYLES[world.num] || { short: `${world.num} ${world.title}`, cls: 'bg-band-sand text-on-band-sand' };

      const desktopBtn = document.createElement('button');
      desktopBtn.type = 'button';
      desktopBtn.dataset.worldIdx = String(idx);
      desktopBtn.className = `world-tab ${meta.cls} px-gutter-md py-gutter-sm rounded-r-md shadow-sm text-left transition-transform duration-state-change ease-state-change hover:translate-x-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary`;
      desktopBtn.innerHTML = `<span class="font-label text-label-sm whitespace-nowrap">${meta.short}</span>`;
      desktopBtn.addEventListener('click', () => selectWorld(idx, 0));
      el.desktopTabs.appendChild(desktopBtn);

      const mobileBtn = document.createElement('button');
      mobileBtn.type = 'button';
      mobileBtn.dataset.worldIdx = String(idx);
      mobileBtn.className = `world-tab ${meta.cls} px-gutter-sm py-gutter-xs rounded-sm shadow-sm text-center transition-transform duration-state-change ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary`;
      mobileBtn.innerHTML = `<span class="font-label text-label-sm whitespace-nowrap">${meta.short}</span>`;
      mobileBtn.addEventListener('click', () => selectWorld(idx, 0));
      el.mobileTabs.appendChild(mobileBtn);
    });
  }

  function updateTabSelection() {
    document.querySelectorAll('.world-tab').forEach((btn) => {
      const active = Number(btn.dataset.worldIdx) === worldIdx;
      btn.setAttribute('aria-selected', String(active));
    });
  }

  function renderWorld(w) {
    el.worldNumeral.textContent = w.num;
    el.worldTag.textContent = w.eyebrow;
    el.worldTitle.textContent = w.title;
    el.worldDesc.textContent = w.desc;
    el.leftPageNum.textContent = `W. ${w.num}`;

    // Pinned world cover uses the first character's media
    const coverChar = w.characters[0];
    el.worldMediaWrap.innerHTML = '';
    if (coverChar) {
      const mediaEl = createMediaElement(coverChar.media, coverChar.cardStyle || coverChar.media.style);
      el.worldMediaWrap.appendChild(mediaEl);
      if (mediaEl.tagName === 'VIDEO') {
        mediaEl.play().catch(() => {});
      }
    }

    // Character quick-select pills
    el.worldCharPills.innerHTML = '';
    w.characters.forEach((c, idx) => {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.dataset.charIdx = String(idx);
      pill.textContent = c.name;
      pill.className = 'char-pill font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm border transition-colors duration-state-change ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary';
      pill.addEventListener('click', () => {
        charIdx = idx;
        renderCharacter(true);
      });
      el.worldCharPills.appendChild(pill);
    });
  }

  function updatePillSelection() {
    el.worldCharPills.querySelectorAll('.char-pill').forEach((pill) => {
      const active = Number(pill.dataset.charIdx) === charIdx;
      if (active) {
        pill.className = 'char-pill font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm border border-light-primary bg-light-primary text-light-on-primary transition-colors duration-state-change ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary';
      } else {
        pill.className = 'char-pill font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary';
      }
    });
  }

  function renderCharacter(animate) {
    const w = worlds[worldIdx];
    const c = w.characters[charIdx];
    if (!c) return;

    el.charRole.textContent = c.eyebrow || c.cardBadge || w.title;
    el.charIndex.textContent = `CHARACTER ${pad2(charIdx + 1)} / ${pad2(w.characters.length)}`;
    el.pageIndicator.textContent = `PAGE ${pad2(charIdx + 1)} / ${pad2(w.characters.length)}`;

    el.charMediaWrap.innerHTML = '';
    const mediaEl = createMediaElement(c.media, c.cardStyle || c.media.style);
    el.charMediaWrap.appendChild(mediaEl);
    if (mediaEl.tagName === 'VIDEO') {
      mediaEl.play().catch(() => {});
    }

    el.charCaption.textContent = `${c.name} · 檔案照`;
    el.charName.textContent = c.name;
    el.charQuote.textContent = `「${c.lead}」`;

    el.charTags.innerHTML = '';
    (c.tags || []).forEach((tag) => {
      const span = document.createElement('span');
      span.className = 'font-label text-label-sm bg-light-surface-container px-gutter-sm py-gutter-xs rounded-sm text-light-on-surface-variant';
      span.textContent = tag;
      el.charTags.appendChild(span);
    });

    el.charDesc.innerHTML = '';
    (c.paras || []).forEach((htmlText) => {
      const p = document.createElement('p');
      p.innerHTML = htmlText;
      el.charDesc.appendChild(p);
    });

    // Optional brothers gallery (e.g. 分配協議)
    el.charGallery.innerHTML = '';
    if (c.gallery && c.gallery.length) {
      el.charGallery.hidden = false;
      c.gallery.forEach((item) => {
        const fig = document.createElement('figure');
        fig.className = 'flex flex-col gap-gutter-xs';
        const v = document.createElement('video');
        v.src = item.src;
        v.muted = true;
        v.loop = true;
        v.playsInline = true;
        v.controls = true;
        v.preload = 'none';
        v.setAttribute('aria-label', item.label || item.caption);
        v.className = 'w-full aspect-[3/4] object-cover rounded-sm border border-light-outline-variant bg-light-inverse-surface';
        const cap = document.createElement('figcaption');
        cap.className = 'font-label text-label-sm text-center text-light-on-surface-variant';
        cap.textContent = item.caption;
        fig.appendChild(v);
        fig.appendChild(cap);
        el.charGallery.appendChild(fig);
      });
    } else {
      el.charGallery.hidden = true;
    }

    // External platform CTA links
    el.charLinks.innerHTML = '';
    (c.links || []).forEach((link) => {
      const a = document.createElement('a');
      a.href = link.href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      if (link.variant === 'secondary') {
        a.className = 'shrink-0 whitespace-nowrap inline-flex items-center gap-gutter-xs border border-light-primary text-light-primary px-gutter-md py-gutter-sm rounded-sm hover:bg-light-primary hover:text-light-on-primary transition-colors duration-state-change ease-state-change';
      } else {
        a.className = 'shrink-0 whitespace-nowrap inline-flex items-center gap-gutter-sm bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-sm rounded-sm hover:bg-light-primary hover:text-light-on-primary transition-colors duration-state-change ease-state-change';
      }
      a.innerHTML = `<span class="font-label text-label-lg whitespace-nowrap">${link.label}</span><span class="material-symbols-outlined text-body-lg" aria-hidden="true">arrow_forward</span>`;
      el.charLinks.appendChild(a);
    });

    updatePillSelection();

    if (animate && el.rightPage) {
      el.rightPage.classList.remove('page-flip-enter');
      void el.rightPage.offsetWidth;
      el.rightPage.classList.add('page-flip-enter');
    }
  }

  function selectWorld(newWorldIdx, newCharIdx) {
    worldIdx = (newWorldIdx + worlds.length) % worlds.length;
    charIdx = newCharIdx || 0;
    const w = worlds[worldIdx];
    renderWorld(w);
    renderCharacter(true);
    updateTabSelection();
    if (history.replaceState) {
      history.replaceState(null, '', `#${w.id}`);
    }
  }

  el.nextBtn.addEventListener('click', () => {
    const w = worlds[worldIdx];
    charIdx = (charIdx + 1) % w.characters.length;
    renderCharacter(true);
  });

  el.prevBtn.addEventListener('click', () => {
    const w = worlds[worldIdx];
    charIdx = (charIdx - 1 + w.characters.length) % w.characters.length;
    renderCharacter(true);
  });

  document.addEventListener('keydown', (event) => {
    if (el.aboutDialog && el.aboutDialog.open) return;
    if (event.key === 'ArrowRight') {
      const w = worlds[worldIdx];
      charIdx = (charIdx + 1) % w.characters.length;
      renderCharacter(true);
    } else if (event.key === 'ArrowLeft') {
      const w = worlds[worldIdx];
      charIdx = (charIdx - 1 + w.characters.length) % w.characters.length;
      renderCharacter(true);
    }
  });

  if (el.aboutBtn && el.aboutDialog) {
    el.aboutBtn.addEventListener('click', () => el.aboutDialog.showModal());
    el.aboutDialog.addEventListener('click', (event) => {
      if (event.target === el.aboutDialog) el.aboutDialog.close();
    });
  }

  // Initialize from hash if present
  buildTabs();
  const initialHash = window.location.hash.replace('#', '');
  const hashWorldIdx = worlds.findIndex((w) => w.id === initialHash);
  selectWorld(hashWorldIdx >= 0 ? hashWorldIdx : 0, 0);
})();
