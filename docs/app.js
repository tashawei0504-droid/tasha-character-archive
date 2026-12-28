(function () {
  const worlds = window.ARCHIVE_WORLDS || [];
  if (!worlds.length) return;

  const TAB_STYLES = {
    '01': { short: '01 ABO', cls: 'bg-light-primary text-light-on-primary', numColor: 'text-monogram-rose' },
    '02': { short: '02 里特', cls: 'bg-band-teal text-on-band-teal', numColor: 'text-light-secondary' },
    '03': { short: '03 藍天', cls: 'bg-light-surface-bright text-light-on-surface border border-light-outline-variant', numColor: 'text-light-on-surface' },
    '04': { short: '04 DRAMA', cls: 'bg-band-plum text-on-band-plum', numColor: 'text-light-primary' },
    '05': { short: '05 相遇', cls: 'bg-band-sage text-on-band-sage', numColor: 'text-light-secondary' },
    '06': { short: '06 獨立', cls: 'bg-band-sand text-on-band-sand border border-light-outline-variant', numColor: 'text-light-on-surface-variant' },
  };

  let currentView = 'cover'; // 'cover' | 'toc' | 'world'
  let activeWorldIdx = 0;
  let activeCharIdx = 0;
  let flipTimer = null;

  const el = {
    brandHomeLink: document.getElementById('brand-home-link'),
    bookCover: document.getElementById('book-cover'),
    bookSpread: document.getElementById('book-spread'),
    tocLeft: document.getElementById('toc-left-page'),
    tocRight: document.getElementById('toc-right-page'),
    tocChapterList: document.getElementById('toc-chapter-list'),
    worldLeft: document.getElementById('world-left-page'),
    rightPage: document.getElementById('right-page'),
    closeBookBtn: document.getElementById('close-book-btn'),
    tocBackBtn: document.getElementById('toc-back-btn'),
    coverHint: document.getElementById('cover-hint'),
    openTocBtn: document.getElementById('open-toc-btn'),
    flipOverlay: document.getElementById('flip-overlay'),
    pageIndicator: document.getElementById('page-indicator'),
    worldNumeral: document.getElementById('world-numeral'),
    worldTag: document.getElementById('world-tag'),
    worldTitle: document.getElementById('world-title'),
    worldDesc: document.getElementById('world-desc'),
    worldImage: document.getElementById('world-image'),
    worldCharPills: document.getElementById('world-char-pills'),
    leftPageNum: document.getElementById('left-page-num'),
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
    desktopTabs: document.getElementById('desktop-index-tabs'),
    mobileTabs: document.getElementById('mobile-index-tabs'),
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

  function triggerPageFlip(direction) {
    if (!el.flipOverlay) return;
    if (flipTimer) {
      clearTimeout(flipTimer);
      flipTimer = null;
    }
    el.flipOverlay.classList.remove('flip-sheet-right', 'flip-sheet-left', 'is-flipping-forward', 'is-flipping-backward');
    el.flipOverlay.removeAttribute('hidden');
    void el.flipOverlay.offsetWidth;
    if (direction === 'backward') {
      el.flipOverlay.classList.add('flip-sheet-left', 'is-flipping-backward');
    } else {
      el.flipOverlay.classList.add('flip-sheet-right', 'is-flipping-forward');
    }
    flipTimer = setTimeout(() => {
      el.flipOverlay.setAttribute('hidden', '');
      el.flipOverlay.classList.remove('is-flipping-forward', 'is-flipping-backward');
    }, 680);
  }

  function buildTocChapters() {
    el.tocChapterList.innerHTML = '';
    worlds.forEach((w, idx) => {
      const meta = TAB_STYLES[w.num] || { numColor: 'text-monogram-rose' };
      const namesPreview = w.characters.map((c) => c.name).join(' · ');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'py-gutter-sm sm:py-gutter-md flex items-center justify-between gap-gutter-md text-left hover:bg-light-surface-container-low px-gutter-sm -mx-gutter-sm rounded-sm transition-colors duration-state-change ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary group';
      btn.innerHTML = `
        <div class="flex items-center gap-gutter-md min-w-0">
          <span class="font-numeral text-numeral-md ${meta.numColor} tabular-nums shrink-0">${w.num}</span>
          <div class="flex flex-col min-w-0">
            <span class="font-body font-bold text-title-md text-light-on-surface group-hover:text-light-primary transition-colors duration-state-change ease-state-change">${w.title}</span>
            <span class="font-body text-body-md text-light-on-surface-variant truncate">${namesPreview}</span>
          </div>
        </div>
        <span class="font-label text-label-sm text-light-on-surface-variant tabular-nums shrink-0">${w.characters.length} 位</span>
      `;
      btn.addEventListener('click', () => openWorld(idx, 0));
      el.tocChapterList.appendChild(btn);
    });
  }

  function buildTabs() {
    el.desktopTabs.innerHTML = '';
    el.mobileTabs.innerHTML = '';

    const items = [
      { key: 'cover', label: '封面介紹', cls: 'bg-light-inverse-surface text-light-inverse-on-surface', onClick: showCover },
      { key: 'toc', label: '世界觀目錄', cls: 'bg-light-surface-container text-light-on-surface border border-light-outline-variant', onClick: showToc },
      ...worlds.map((w, idx) => {
        const meta = TAB_STYLES[w.num] || { short: `${w.num} ${w.title}`, cls: 'bg-band-sand text-on-band-sand' };
        return { key: w.num, label: meta.short, cls: meta.cls, onClick: () => openWorld(idx, 0) };
      }),
    ];

    items.forEach((item) => {
      const dBtn = document.createElement('button');
      dBtn.type = 'button';
      dBtn.dataset.tabKey = item.key;
      dBtn.className = `index-tab ${item.cls} px-gutter-md py-gutter-sm rounded-r-md shadow-sm text-left transition-transform duration-state-change ease-state-change hover:translate-x-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary`;
      dBtn.innerHTML = `<span class="font-label text-label-sm whitespace-nowrap">${item.label}</span>`;
      dBtn.addEventListener('click', item.onClick);
      el.desktopTabs.appendChild(dBtn);

      const mBtn = document.createElement('button');
      mBtn.type = 'button';
      mBtn.dataset.tabKey = item.key;
      mBtn.className = `index-tab ${item.cls} px-gutter-sm py-gutter-xs rounded-sm shadow-sm text-center transition-transform duration-state-change ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary`;
      mBtn.innerHTML = `<span class="font-label text-label-sm whitespace-nowrap">${item.label}</span>`;
      mBtn.addEventListener('click', item.onClick);
      el.mobileTabs.appendChild(mBtn);
    });
  }

  function setActiveTab(stateKey) {
    document.querySelectorAll('.index-tab').forEach((tab) => {
      const isMatch = tab.dataset.tabKey === stateKey;
      tab.classList.toggle('translate-x-1', isMatch);
      tab.classList.toggle('ring-2', isMatch);
      tab.classList.toggle('ring-kingdom-gold', isMatch);
    });
  }

  function showCover() {
    currentView = 'cover';
    el.bookSpread.setAttribute('hidden', '');
    el.bookCover.removeAttribute('hidden');
    el.bookCover.classList.remove('page-flip-enter', 'cover-close-enter');
    void el.bookCover.offsetWidth;
    el.bookCover.classList.add('cover-close-enter');
    el.closeBookBtn.setAttribute('hidden', '');
    el.tocBackBtn.setAttribute('hidden', '');
    el.coverHint.removeAttribute('hidden');
    el.pageIndicator.textContent = 'COVER';
    setActiveTab('cover');
    if (history.replaceState) history.replaceState(null, '', '#cover');
  }

  function showToc() {
    const wasClosed = !el.bookCover.hasAttribute('hidden');
    currentView = 'toc';
    el.bookCover.setAttribute('hidden', '');
    el.bookSpread.removeAttribute('hidden');
    el.worldLeft.setAttribute('hidden', '');
    el.rightPage.setAttribute('hidden', '');
    el.tocLeft.removeAttribute('hidden');
    el.tocRight.removeAttribute('hidden');
    el.closeBookBtn.removeAttribute('hidden');
    el.tocBackBtn.setAttribute('hidden', '');
    el.coverHint.setAttribute('hidden', '');
    el.pageIndicator.textContent = 'INDEX · P.01';
    setActiveTab('toc');
    if (history.replaceState) history.replaceState(null, '', '#toc');

    if (wasClosed) {
      el.bookSpread.classList.remove('book-open-enter');
      void el.bookSpread.offsetWidth;
      el.bookSpread.classList.add('book-open-enter');
      triggerPageFlip('forward');
    } else {
      triggerPageFlip('backward');
    }
  }

  function renderWorldPills(w) {
    el.worldCharPills.innerHTML = '';
    w.characters.forEach((c, idx) => {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.dataset.charIdx = String(idx);
      pill.textContent = c.name;
      pill.addEventListener('click', () => {
        const dir = idx >= activeCharIdx ? 'forward' : 'backward';
        activeCharIdx = idx;
        renderCharacter(dir);
      });
      el.worldCharPills.appendChild(pill);
    });
  }

  function updatePillSelection() {
    el.worldCharPills.querySelectorAll('button').forEach((pill) => {
      const active = Number(pill.dataset.charIdx) === activeCharIdx;
      pill.className = active
        ? 'font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm border border-light-primary bg-light-primary text-light-on-primary transition-colors duration-state-change ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
        : 'font-label text-label-sm px-gutter-sm py-gutter-xs rounded-sm border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary';
    });
  }

  function openWorld(worldIdx, charIdx) {
    const w = worlds[worldIdx];
    if (!w) return;
    const wasClosed = !el.bookCover.hasAttribute('hidden');
    currentView = 'world';
    activeWorldIdx = worldIdx;
    activeCharIdx = charIdx || 0;

    el.bookCover.setAttribute('hidden', '');
    el.bookSpread.removeAttribute('hidden');
    el.tocLeft.setAttribute('hidden', '');
    el.tocRight.setAttribute('hidden', '');
    el.worldLeft.removeAttribute('hidden');
    el.rightPage.removeAttribute('hidden');
    el.closeBookBtn.removeAttribute('hidden');
    el.tocBackBtn.removeAttribute('hidden');
    el.coverHint.setAttribute('hidden', '');

    el.worldNumeral.textContent = w.num;
    el.worldTag.textContent = w.eyebrow;
    el.worldTitle.textContent = w.title;
    el.worldDesc.textContent = w.desc;
    el.worldImage.src = w.coverImage;
    el.worldImage.alt = `${w.title} 世界觀封面插圖`;
    el.leftPageNum.textContent = `W. ${w.num}`;

    renderWorldPills(w);
    setActiveTab(w.num);
    if (history.replaceState) history.replaceState(null, '', `#${w.id}`);

    if (wasClosed) {
      el.bookSpread.classList.remove('book-open-enter');
      void el.bookSpread.offsetWidth;
      el.bookSpread.classList.add('book-open-enter');
      renderCharacter('forward');
    } else {
      renderCharacter('forward');
    }
  }

  function renderCharacter(direction) {
    const w = worlds[activeWorldIdx];
    const c = w.characters[activeCharIdx];
    if (!c) return;

    el.charRole.textContent = c.eyebrow || c.cardBadge || w.title;
    el.charIndex.textContent = `CHARACTER ${pad2(activeCharIdx + 1)} / ${pad2(w.characters.length)}`;
    el.pageIndicator.textContent = `WORLD ${w.num} · P.${pad2(activeCharIdx + 2)}`;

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

    el.charGallery.innerHTML = '';
    if (c.gallery && c.gallery.length) {
      el.charGallery.hidden = false;
      c.gallery.forEach((item) => {
        const fig = document.createElement('figure');
        fig.className = 'flex flex-col gap-gutter-xs';
        const v = document.createElement('video');
        v.src = item.src;
        v.muted = true;
        v.autoplay = true;
        v.loop = true;
        v.playsInline = true;
        v.controls = true;
        v.preload = 'metadata';
        v.setAttribute('aria-label', item.label || item.caption);
        v.className = 'w-full aspect-[3/4] object-cover rounded-sm border border-light-outline-variant bg-light-inverse-surface';
        const cap = document.createElement('figcaption');
        cap.className = 'font-label text-label-sm text-center text-light-on-surface-variant';
        cap.textContent = item.caption;
        fig.appendChild(v);
        fig.appendChild(cap);
        el.charGallery.appendChild(fig);
        v.play().catch(() => {});
      });
    } else {
      el.charGallery.hidden = true;
    }

    el.charLinks.innerHTML = '';
    (c.links || []).forEach((link) => {
      const a = document.createElement('a');
      a.href = link.href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = link.variant === 'secondary'
        ? 'shrink-0 whitespace-nowrap inline-flex items-center gap-gutter-xs border border-light-primary text-light-primary px-gutter-md py-gutter-sm rounded-sm hover:bg-light-primary hover:text-light-on-primary transition-colors duration-state-change ease-state-change'
        : 'shrink-0 whitespace-nowrap inline-flex items-center gap-gutter-sm bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-sm rounded-sm hover:bg-light-primary hover:text-light-on-primary transition-colors duration-state-change ease-state-change';
      a.innerHTML = `<span class="font-label text-label-lg whitespace-nowrap">${link.label}</span><span class="material-symbols-outlined text-body-lg" aria-hidden="true">arrow_forward</span>`;
      el.charLinks.appendChild(a);
    });

    updatePillSelection();

    if (direction !== 'none') {
      triggerPageFlip(direction || 'forward');
      if (el.rightPage) {
        el.rightPage.classList.remove('page-flip-enter');
        void el.rightPage.offsetWidth;
        el.rightPage.classList.add('page-flip-enter');
      }
    }
  }

  buildTocChapters();
  buildTabs();

  document.querySelectorAll('[data-open-world]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const num = btn.getAttribute('data-open-world');
      const idx = worlds.findIndex((w) => w.num === num);
      if (idx >= 0) openWorld(idx, 0);
    });
  });

  if (el.openTocBtn) el.openTocBtn.addEventListener('click', showToc);
  if (el.tocBackBtn) el.tocBackBtn.addEventListener('click', showToc);
  if (el.closeBookBtn) el.closeBookBtn.addEventListener('click', showCover);
  if (el.brandHomeLink) {
    el.brandHomeLink.addEventListener('click', (e) => {
      e.preventDefault();
      showCover();
    });
  }

  el.nextBtn.addEventListener('click', () => {
    const chars = worlds[activeWorldIdx].characters;
    activeCharIdx = (activeCharIdx + 1) % chars.length;
    renderCharacter('forward');
  });

  el.prevBtn.addEventListener('click', () => {
    const chars = worlds[activeWorldIdx].characters;
    activeCharIdx = (activeCharIdx - 1 + chars.length) % chars.length;
    renderCharacter('backward');
  });

  document.addEventListener('keydown', (event) => {
    if (currentView !== 'world') return;
    if (event.key === 'ArrowRight') {
      const chars = worlds[activeWorldIdx].characters;
      activeCharIdx = (activeCharIdx + 1) % chars.length;
      renderCharacter('forward');
    } else if (event.key === 'ArrowLeft') {
      const chars = worlds[activeWorldIdx].characters;
      activeCharIdx = (activeCharIdx - 1 + chars.length) % chars.length;
      renderCharacter('backward');
    }
  });

  // Initial state from hash (defaults to Cover)
  const initialHash = window.location.hash.replace('#', '');
  if (initialHash === 'toc') {
    showToc();
  } else {
    const matchIdx = worlds.findIndex((w) => w.id === initialHash);
    if (matchIdx >= 0) {
      openWorld(matchIdx, 0);
    } else {
      showCover();
    }
  }
})();
