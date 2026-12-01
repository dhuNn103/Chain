/* Extracted from the original application bundle. Global classic-script scope is intentional for legacy inline handlers. */


function hpApplyPosMemberDiscount(phone) {
  const badge = document.getElementById('pos-cust-tier-badge');
  const dcInput = document.getElementById('dc');
  if (!phone || phone.length < 9) {
    if (badge) badge.textContent = '';
    return;
  }
  const prof = hpGetMemberProfileByPhone(phone);
  if (prof) {
    if (prof.discountRate > 0) {
      if (dcInput) {
        dcInput.value = prof.discountRate;
        if (typeof upd === 'function') upd();
      }
      if (badge) badge.innerHTML = '<span style="color:#16a34a"><i class="fa-solid fa-circle-check"></i> ' + prof.tier + ' (-' + prof.discountRate + '%)</span>';
    } else {
      if (badge) badge.innerHTML = '<span style="color:#cd7f32"><i class="fa-solid fa-award"></i> ' + prof.tier + ' (Tích 3% điểm)</span>';
    }
  } else {
    if (badge) badge.textContent = '';
  }
}


function hpGetCatIcon(cat) {
  const norm = String(cat || '').toLowerCase().trim();
  if (norm.includes('khai vị') || norm.includes('starter') || norm.includes('appetizer')) return 'fa-plate-wheat';
  if (norm.includes('chính') || norm.includes('main') || norm.includes('cơm') || norm.includes('phở') || norm.includes('bún')) return 'fa-bowl-rice';
  if (norm.includes('lẩu') || norm.includes('nướng') || norm.includes('hotpot') || norm.includes('bbq')) return 'fa-fire-burner';
  if (norm.includes('hải sản') || norm.includes('seafood')) return 'fa-shrimp';
  if (norm.includes('uống') || norm.includes('drink') || norm.includes('beverage') || norm.includes('cà phê') || norm.includes('trà')) return 'fa-mug-hot';
  if (norm.includes('tráng miệng') || norm.includes('dessert') || norm.includes('chè') || norm.includes('bánh')) return 'fa-ice-cream';
  if (norm.includes('canh') || norm.includes('soup')) return 'fa-bowl-food';
  if (norm.includes('rượu') || norm.includes('bia') || norm.includes('wine')) return 'fa-wine-glass';
  return 'fa-utensils';
}


function hpGetCatOrderIndex(catName) {
  const norm = String(catName || '').trim().toLowerCase();
  if (norm === 'khai vị' || norm.includes('khai vị') || norm.includes('starter') || norm.includes('appetizer')) return 1;
  if (norm === 'món chính' || norm.includes('chính') || norm.includes('main')) return 2;
  if (norm === 'món nướng & lẩu' || norm.includes('lẩu') || norm.includes('nướng') || norm.includes('hotpot') || norm.includes('bbq')) return 3;
  if (norm === 'món phụ' || norm.includes('phụ') || norm.includes('side')) return 4;
  if (norm === 'tráng miệng' || norm.includes('tráng miệng') || norm.includes('dessert') || norm.includes('chè')) return 5;
  if (norm === 'đồ uống' || norm.includes('uống') || norm.includes('drink') || norm.includes('beverage') || norm.includes('nước') || norm.includes('cà phê') || norm.includes('trà')) return 6;
  // "Khác" bao giờ cũng ở cuối cùng kể cả khi thêm mới
  if (norm === 'khác' || norm === 'khac' || norm === 'other' || norm === 'others' || norm.includes('khác') || norm.includes('khac') || norm.includes('other')) return 999999;
  return 50; // Mọi danh mục thêm mới đều đứng trước "Khác", và "Khác" luôn luôn ở vị trí cuối cùng
}


function hpSortCategories(catList) {
  return [...catList].sort((a, b) => {
    const nameA = typeof a === 'string' ? a : (a?.name || '');
    const nameB = typeof b === 'string' ? b : (b?.name || '');
    const ordA = hpGetCatOrderIndex(nameA);
    const ordB = hpGetCatOrderIndex(nameB);
    if (ordA !== ordB) return ordA - ordB;
    return nameA.localeCompare(nameB, 'vi');
  });
}


function hpGetCategoryStats() {
  const menu = (S && Array.isArray(S.menu)) ? S.menu : [];
  const catMap = new Map();

  // First register canonical categories in exact requested order
  HP_CANONICAL_CATS.forEach(c => {
    catMap.set(c, { name: c, count: 0 });
  });

  // Count items from active menu
  menu.forEach(m => {
    if (!m) return;
    const c = (m.cat || 'Món chính').trim();
    if (c) {
      if (!catMap.has(c)) {
        catMap.set(c, { name: c, count: 0 });
      }
      if (m.st !== 'hide') {
        catMap.get(c).count++;
      }
    }
  });

  // Also include custom categories if configured
  const extraCats = [
    ...(Array.isArray(S?.categories) ? S.categories : []),
    ...(Array.isArray(S?.cfg?.categories) ? S.cfg.categories : [])
  ];
  extraCats.forEach(c => {
    const trimmed = (c || '').trim();
    if (trimmed && !catMap.has(trimmed)) {
      catMap.set(trimmed, { name: trimmed, count: 0 });
    }
  });

  // Sort strictly by: Khai vị, Món chính, Món nướng & Lẩu, Món phụ, Tráng miệng, Đồ uống, Khác
  const sorted = hpSortCategories(Array.from(catMap.values()));
  const activeCats = sorted.filter(c => c.count > 0);
  const result = activeCats.length > 0 ? activeCats : sorted;

  return result.map(c => ({
    name: c.name,
    count: c.count,
    icon: hpGetCatIcon(c.name)
  }));
}


function hpToggleMobileNav(e) {
  if (e) {
    if (e.preventDefault) e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
  }
  hpNavOpen = !hpNavOpen;
  document.body.classList.toggle('hp-menu-opened', hpNavOpen);
  const nav = document.querySelector('.hp-nav-links');
  if (nav) nav.classList.toggle('open', hpNavOpen);
  const toggleBtn = document.querySelector('.hp-menu-toggle');
  if (toggleBtn) {
    toggleBtn.innerHTML = hpNavOpen ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
    toggleBtn.setAttribute('aria-expanded', hpNavOpen ? 'true' : 'false');
  }
  render();
}


function hpCloseAllDropdowns() {
  hpSubMenuOpen = false;
  hpOtherMenuOpen = false;

  // [FIX] Tuyệt đối không gọi blur() ở đây để tránh làm mất con trỏ/focus khi người dùng click vào ô input

  const dropdowns = document.querySelectorAll('.hp-nav-item-dropdown');
  dropdowns.forEach(d => {
    d.classList.add('hp-dropdown-force-close');
    d.classList.remove('open');
  });

  const submenus = document.querySelectorAll('.hp-nav-submenu');
  submenus.forEach(s => {
    s.classList.add('hp-closed');
    s.classList.remove('show');
  });

  dropdowns.forEach(d => {
    const handleMouseLeave = () => {
      d.classList.remove('hp-dropdown-force-close');
      d.querySelectorAll('.hp-nav-submenu').forEach(s => s.classList.remove('hp-closed'));
      d.removeEventListener('mouseleave', handleMouseLeave);
    };
    d.addEventListener('mouseleave', handleMouseLeave);
  });

  setTimeout(() => {
    document.querySelectorAll('.hp-nav-item-dropdown').forEach(d => d.classList.remove('hp-dropdown-force-close'));
    document.querySelectorAll('.hp-nav-submenu').forEach(s => s.classList.remove('hp-closed'));
  }, 350);
}


function hpCloseOtherMenu() {
  hpOtherMenuOpen = false;
  const wrap = document.getElementById('hp-other-nav-wrap');
  if (wrap) {
    wrap.classList.remove('open');
    const sub = wrap.querySelector('.hp-other-submenu');
    if (sub) sub.classList.remove('show');
    const btn = wrap.querySelector('.hp-mobile-submenu-toggle');
    if (btn) {
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('title', hpLang === 'en' ? 'Open menu' : 'Mở menu');
      btn.setAttribute('aria-label', hpLang === 'en' ? 'Open More menu' : 'Mở menu Khác');
    }
  }
}


function hpCloseSubMenu() {
  hpSubMenuOpen = false;
  const wrap = document.getElementById('hp-menu-nav-wrap');
  if (wrap) {
    wrap.classList.remove('open');
    const sub = wrap.querySelector('.hp-nav-submenu');
    if (sub) sub.classList.remove('show');
    const btn = wrap.querySelector('.hp-mobile-submenu-toggle');
    if (btn) {
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('title', hpLang === 'en' ? 'Open category' : 'Mở danh mục');
      btn.setAttribute('aria-label', hpLang === 'en' ? 'Open menu categories' : 'Mở danh mục thực đơn');
    }
  }
}


function hpToggleOtherMenu(e) {
  if (e) {
    if (e.preventDefault) e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
  }
  const willOpen = !hpOtherMenuOpen;
  if (willOpen) {
    // Tuyệt đối không để 2 menu con hiện cùng lúc: đóng menu Thực đơn trước khi mở Khác
    hpCloseSubMenu();
  }
  hpOtherMenuOpen = willOpen;
  const wrap = document.getElementById('hp-other-nav-wrap');
  if (wrap) {
    wrap.classList.toggle('open', hpOtherMenuOpen);
    const sub = wrap.querySelector('.hp-other-submenu');
    if (sub) sub.classList.toggle('show', hpOtherMenuOpen);
    const btn = wrap.querySelector('.hp-mobile-submenu-toggle');
    if (btn) {
      btn.setAttribute('aria-expanded', hpOtherMenuOpen ? 'true' : 'false');
      btn.setAttribute('title', hpOtherMenuOpen ? (hpLang === 'en' ? 'Collapse menu' : 'Thu gọn menu') : (hpLang === 'en' ? 'Open menu' : 'Mở menu'));
      btn.setAttribute('aria-label', hpOtherMenuOpen ? (hpLang === 'en' ? 'Collapse More menu' : 'Thu gọn menu Khác') : (hpLang === 'en' ? 'Open More menu' : 'Mở menu Khác'));
    }
  }
}


function hpToggleSubMenu(e) {
  if (e) {
    if (e.preventDefault) e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
  }
  const willOpen = !hpSubMenuOpen;
  if (willOpen) {
    // Tuyệt đối không để 2 menu con hiện cùng lúc: đóng menu Khác trước khi mở Thực đơn
    hpCloseOtherMenu();
  }
  hpSubMenuOpen = willOpen;
  const wrap = document.getElementById('hp-menu-nav-wrap');
  if (wrap) {
    wrap.classList.toggle('open', hpSubMenuOpen);
    const sub = wrap.querySelector('.hp-nav-submenu');
    if (sub) sub.classList.toggle('show', hpSubMenuOpen);
    const btn = wrap.querySelector('.hp-mobile-submenu-toggle');
    if (btn) {
      btn.setAttribute('aria-expanded', hpSubMenuOpen ? 'true' : 'false');
      btn.setAttribute('title', hpSubMenuOpen ? (hpLang === 'en' ? 'Collapse category' : 'Thu gọn danh mục') : (hpLang === 'en' ? 'Open category' : 'Mở danh mục'));
      btn.setAttribute('aria-label', hpSubMenuOpen ? (hpLang === 'en' ? 'Collapse menu categories' : 'Thu gọn danh mục thực đơn') : (hpLang === 'en' ? 'Open menu categories' : 'Mở danh mục thực đơn'));
    }
  }
}


function hpSyncHdrHeight() {
  const pb = document.querySelector('.hp-preview-banner');
  if (pb) {
    const pbH = Math.round(pb.offsetHeight);
    document.documentElement.style.setProperty('--hp-pb-h', pbH + 'px');
  } else {
    document.documentElement.style.setProperty('--hp-pb-h', '0px');
  }
  const hdr = document.querySelector('.hp-header');
  if (hdr) {
    const r = hdr.getBoundingClientRect();
    const h = Math.max(48, Math.round(r.bottom));
    document.documentElement.style.setProperty('--hp-hdr-h', h + 'px');
  }
}


function hpCloseMobileNav() {
  hpNavOpen = false;
  hpSubMenuOpen = false;
  hpOtherMenuOpen = false;
  document.body.classList.remove('hp-menu-opened');
  const nav = document.querySelector('.hp-nav-links');
  if (nav) nav.classList.remove('open');
  const toggleBtn = document.querySelector('.hp-menu-toggle');
  if (toggleBtn) toggleBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
  render();
}


function removeVietnameseTones(str) {
  if (!str) return '';
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}


/** Return accent-stripped text when public UI is in English, or original text in Vietnamese. */
function hpEnNoTone(val) {
  return (typeof hpLang !== 'undefined' && hpLang === 'en') ? removeVietnameseTones(val) : val;
}


function hpT(key, fallback = '') {
  const dict = HP_TRANSLATIONS[hpLang] || HP_TRANSLATIONS.vi;
  return (dict && dict[key] !== undefined) ? dict[key] : (fallback || key);
}


function hpTranslateCat(cat) {
  if (hpLang !== 'en') return cat;
  const map = {
    'all': 'All Menu',
    'Tất cả': 'All Dishes',
    'Tất cả thực đơn': 'All Menu',
    'Khai vị': 'Appetizers',
    'Món chính': 'Main Courses',
    'Món nướng & Lẩu': 'BBQ & Hotpot',
    'Món phụ': 'Side Dishes',
    'Tráng miệng': 'Desserts',
    'Đồ uống': 'Beverages',
    'Khác': 'Other',
    'Đồ Trung': 'Chinese Cuisine',
    'Đồ Á': 'Asian Cuisine',
    'Đồ Âu': 'Western Cuisine',
    'Hải sản': 'Seafood',
    'Ăn vặt': 'Snacks',
    'Đặc sản': 'Specialties'
  };
  return map[cat] || cat;
}


function hpTranslateDish(name) {
  if (!name) return '';
  const key = name.trim().toLowerCase();
  if (hpLang !== 'en') {
    if (HP_DISH_NAMES_EN_TO_VI[key]) return HP_DISH_NAMES_EN_TO_VI[key];
    return name;
  }
  if (HP_DISH_NAMES[key]) return HP_DISH_NAMES[key];
  for (const [k, v] of Object.entries(HP_DISH_NAMES)) {
    if (key.includes(k)) return v;
  }
  return name;
}


function hpToggleLang() {
  const prevScrollY = window.scrollY;
  hpLang = (hpLang === 'en') ? 'vi' : 'en';
  hpNavOpen = false;
  document.body.classList.remove('hp-menu-opened');
  try {
    localStorage.setItem('nh_lang', hpLang);
  } catch(e) {}
  render();
  if (prevScrollY > 0) {
    requestAnimationFrame(() => window.scrollTo(0, prevScrollY));
  }
}


function hpRenderLangBtn() {
  const isEn = (hpLang === 'en');
  const tip = isEn ? hpT('switchLangTooltipVi', 'Chuyển sang Tiếng Việt') : hpT('switchLangTooltipEn', 'Switch to English');
  return `<button type="button" class="hp-lang-btn" onclick="hpToggleLang()" title="${tip}" aria-label="${tip}">
    ${isEn ? hpFlagVnSvg : hpFlagUkSvg}
  </button>`;
}


function hpCheckHashRoute() {
  const h = location.hash || '';
  if (['#full-menu', '#about-us', '#about-page', '#membership', '#promotions', '#recruitment', '#home'].some(x => h.startsWith(x))) {
    page = 'home';
  }
  if (h.startsWith('#full-menu')) {
    hpSubPage = 'fullmenu';
    const match = h.match(/cat=([^&]+)/);
    if (match) {
      try { hpFullMenuSelectedCat = decodeURIComponent(match[1]); } catch(_) {}
    } else {
      hpFullMenuSelectedCat = 'all';
    }
  } else if (h === '#about-us' || h === '#about-page') {
    hpSubPage = 'about';
  } else if (h === '#membership') {
    hpSubPage = 'membership';
  } else if (h === '#promotions') {
    hpSubPage = 'promotions';
  } else if (h === '#recruitment') {
    hpSubPage = 'recruitment';
  } else {
    hpSubPage = 'home';
  }
}


function hpNavToFullMenu(cat = 'all', e) {
  hpCloseAllDropdowns();
  if (e) {
    if (e.preventDefault) e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
  }
  hpNavOpen = false;
  document.body.classList.remove('hp-menu-opened');
  hpActiveNav = 'menu';
  hpSubPage = 'fullmenu';
  hpFullMenuSelectedCat = cat || 'all';
  hpFullMenuSearchKeyword = '';
  try {
    const hashStr = (cat && cat !== 'all') ? ('#full-menu?cat=' + encodeURIComponent(cat)) : '#full-menu';
    history.pushState ? history.pushState(null, '', hashStr) : (location.hash = hashStr);
  } catch(_) {}
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (typeof hpInitStatsCounters === 'function') setTimeout(hpInitStatsCounters, 60);
  if (typeof hpInitQuoteTypewriter === 'function') setTimeout(hpInitQuoteTypewriter, 70);
  if (typeof hpInitAboutUsStoryAnimation === 'function') setTimeout(hpInitAboutUsStoryAnimation, 80);
  if (typeof hpInitAboutUsPillarsAnimation === 'function') setTimeout(hpInitAboutUsPillarsAnimation, 90);
}


function hpNavToMenuCat(cat, e) {
  if (typeof hpOnCategoryClick === 'function') {
    hpOnCategoryClick(cat || 'all', e);
  } else {
    hpNavToFullMenu(cat || 'all', e);
  }
}


function hpNavToAboutUs(e) {
  hpCloseAllDropdowns();
  if (e) {
    if (e.preventDefault) e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
  }
  hpNavOpen = false;
  document.body.classList.remove('hp-menu-opened');
  hpActiveNav = 'about';
  hpSubPage = 'about';
  try {
    history.pushState ? history.pushState(null, '', '#about-us') : (location.hash = '#about-us');
  } catch(_) {}
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (typeof hpInitStatsCounters === 'function') setTimeout(hpInitStatsCounters, 60);
  if (typeof hpInitQuoteTypewriter === 'function') setTimeout(hpInitQuoteTypewriter, 70);
}


function hpNavToMembership(e) {
  hpCloseAllDropdowns();
  if (e) {
    if (e.preventDefault) e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
  }
  hpNavOpen = false;
  hpSubMenuOpen = false;
  hpOtherMenuOpen = false;
  document.body.classList.remove('hp-menu-opened');
  hpActiveNav = 'membership';
  hpSubPage = 'membership';
  try {
    history.pushState ? history.pushState(null, '', '#membership') : (location.hash = '#membership');
  } catch(_) {}
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}


function hpNavToPromotions(e) {
  hpCloseAllDropdowns();
  if (e) {
    if (e.preventDefault) e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
  }
  hpNavOpen = false;
  hpSubMenuOpen = false;
  hpOtherMenuOpen = false;
  document.body.classList.remove('hp-menu-opened');
  hpActiveNav = 'promotions';
  hpSubPage = 'promotions';
  try {
    history.pushState ? history.pushState(null, '', '#promotions') : (location.hash = '#promotions');
  } catch(_) {}
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}


function hpNavToRecruitment(e) {
  hpCloseAllDropdowns();
  if (e) {
    if (e.preventDefault) e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
  }
  hpNavOpen = false;
  hpSubMenuOpen = false;
  hpOtherMenuOpen = false;
  document.body.classList.remove('hp-menu-opened');
  hpActiveNav = 'recruitment';
  hpSubPage = 'recruitment';
  try {
    history.pushState ? history.pushState(null, '', '#recruitment') : (location.hash = '#recruitment');
  } catch(_) {}
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}


function hpNavTo(targetId, e) {
  if (e) {
    if (e.preventDefault) e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
  }
  if (!targetId) return;
  const cleanId = String(targetId).replace(/^#/, '').trim();
  if (!cleanId) return;

  if (cleanId === 'membership') {
    hpNavToMembership(e);
    return;
  }
  if (cleanId === 'promotions') {
    hpNavToPromotions(e);
    return;
  }
  if (cleanId === 'recruitment') {
    hpNavToRecruitment(e);
    return;
  }
  if (cleanId === 'full-menu' || cleanId === 'fullmenu') {
    hpNavToFullMenu('all', e);
    return;
  }
  if (cleanId === 'about-us' || cleanId === 'about-page') {
    hpNavToAboutUs(e);
    return;
  }

  if (cleanId.startsWith('http://') || cleanId.startsWith('https://') || cleanId.startsWith('tel:') || cleanId.startsWith('mailto:')) {
    window.open(cleanId, '_blank');
    return;
  }

  hpNavOpen = false;
  hpSubMenuOpen = false;
  hpOtherMenuOpen = false;
  document.body.classList.remove('hp-menu-opened');
  hpActiveNav = cleanId;

  const nav = document.querySelector('.hp-nav-links');
  if (nav) nav.classList.remove('open');
  const toggleBtn = document.querySelector('.hp-menu-toggle');
  if (toggleBtn) toggleBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';

  document.querySelectorAll('.hp-nav-links a[data-nav]').forEach(a => {
    a.classList.toggle('active', a.dataset.nav === cleanId);
  });

  const isSubPage = ['fullmenu', 'about', 'membership', 'promotions', 'recruitment'].includes(hpSubPage);

  if (isSubPage) {
    if (hpSubPage === 'about' && cleanId === 'about') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (hpSubPage === 'fullmenu' && cleanId === 'menu') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (hpSubPage === 'membership' && cleanId === 'membership') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (hpSubPage === 'promotions' && cleanId === 'promotions') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (hpSubPage === 'recruitment' && cleanId === 'recruitment') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (cleanId === 'menu') {
      hpNavToFullMenu('all', e);
      return;
    }
    hpSubPage = 'home';
    render();
    if (cleanId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      try { history.replaceState(null, '', location.pathname + '#home'); } catch(_) {}
    } else {
      setTimeout(() => {
        const sec = document.getElementById(cleanId);
        if (sec) {
          sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          try { history.replaceState(null, '', '#' + cleanId); } catch(_) {}
        }
      }, 60);
    }
    return;
  }

  if (cleanId === 'home') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try { history.replaceState(null, '', location.pathname); } catch(_) {}
    return;
  }

  const sec = document.getElementById(cleanId);
  if (sec) {
    sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    try { history.replaceState(null, '', '#' + cleanId); } catch(_) {}
  }
}


function hpInitScrollspy() {
  const sections = [
    { id: 'home', el: document.querySelector('.hp-banner-sec') },
    { id: 'about', el: document.getElementById('about') },
    { id: 'space', el: document.getElementById('space') },
    { id: 'menu', el: document.getElementById('menu') },
    { id: 'booking', el: document.getElementById('booking') },
    { id: 'contact', el: document.getElementById('contact') }
  ];

  let scrollTimeout;
  window.addEventListener('scroll', () => {
    if (!document.body.classList.contains('home-page') || ['fullmenu', 'about', 'membership', 'promotions', 'recruitment'].includes(hpSubPage)) return;
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      const scrollPos = window.scrollY + 120;
      let currentId = 'home';

      for (const s of sections) {
        if (s.el) {
          const top = s.el.offsetTop;
          const height = s.el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            currentId = s.id;
          }
        }
      }

      if ((window.innerHeight + window.scrollY) >= (document.body.offsetHeight - 90)) {
        currentId = 'contact';
      }

      hpActiveNav = currentId;
      document.querySelectorAll('.hp-nav-links a[data-nav]').forEach(a => {
        a.classList.toggle('active', a.dataset.nav === currentId);
      });
    }, 50);
  }, { passive: true });
}


function hpInitFullMenuScrollspy() {
  if (window._hpFullMenuScrollspyAttached) return;
  window._hpFullMenuScrollspyAttached = true;

  let fmScrollTimeout;
  window.addEventListener('scroll', () => {
    if (hpSubPage !== 'fullmenu') return;
    clearTimeout(fmScrollTimeout);
    fmScrollTimeout = setTimeout(() => {
      const blocks = document.querySelectorAll('.hp-fullmenu-cat-block');
      if (!blocks || !blocks.length) return;
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;
      const headerH = (document.querySelector('.hp-header')?.offsetHeight) || 75;
      const offset = headerH + 130;

      const firstBlock = blocks[0];
      if (firstBlock && (firstBlock.getBoundingClientRect().top + scrollY > scrollY + offset)) {
        hpSyncCatDropdownActive('all');
        return;
      }

      let activeCat = null;
      for (let i = 0; i < blocks.length; i++) {
        const b = blocks[i];
        const top = b.getBoundingClientRect().top + scrollY;
        if (scrollY + offset >= top) {
          activeCat = b.getAttribute('data-cat-raw') || decodeURIComponent(b.getAttribute('data-cat-block') || '');
        } else {
          break;
        }
      }

      if (activeCat) {
        hpSyncCatDropdownActive(activeCat);
      }
    }, 60);
  }, { passive: true });
}


function hpSyncCatDropdownActive(cat) {
  hpFullMenuSelectedCat = cat;
  document.querySelectorAll('[data-menu-cat]').forEach(a => {
    const c = a.getAttribute('data-menu-cat');
    a.classList.toggle('active', c === cat || (cat === 'all' && c === 'all'));
  });
}


function getHpFeatures(forEditor = false) {
  const saved = (Array.isArray(S.cfg.hpFeatures) && S.cfg.hpFeatures.length === 4) ? S.cfg.hpFeatures : null;
  if (!forEditor && hpLang === 'en') {
    return HP_DEFAULT_FEATURES_EN.map((enItem, i) => {
      if (!saved) return { ...enItem };
      const viDef = HP_DEFAULT_FEATURES_VI[i];
      const cur = saved[i] || {};
      const t = (cur.title || '').trim();
      const d = (cur.desc || '').trim();
      const isDefaultTitle = !t || t === viDef.title || t === enItem.title;
      const isDefaultDesc = !d || d === viDef.desc || d === enItem.desc;
      return {
        title: isDefaultTitle ? enItem.title : t,
        desc: isDefaultDesc ? enItem.desc : d
      };
    });
  }
  if (!saved) return HP_DEFAULT_FEATURES_VI.map(f => ({ ...f }));
  return saved.map((cur, i) => {
    const viDef = HP_DEFAULT_FEATURES_VI[i];
    const enDef = HP_DEFAULT_FEATURES_EN[i];
    const t = (cur && cur.title ? cur.title : '').trim();
    const d = (cur && cur.desc ? cur.desc : '').trim();
    return {
      title: (!t || t === enDef.title) ? viDef.title : t,
      desc: (!d || d === enDef.desc) ? viDef.desc : d
    };
  });
}


function getHpServices(forEditor = false) {
  const saved = (Array.isArray(S.cfg.hpServices) && S.cfg.hpServices.length === 4) ? S.cfg.hpServices : null;
  if (!forEditor && hpLang === 'en') {
    return HP_DEFAULT_SERVICES_EN.map((enItem, i) => {
      if (!saved) return { ...enItem };
      const viDef = HP_DEFAULT_SERVICES_VI[i];
      const cur = saved[i] || {};
      const t = (cur.title || '').trim();
      const d = (cur.desc || '').trim();
      const lt = (cur.linkText || '').trim();
      return {
        ...enItem,
        img: cur.img || enItem.img,
        icon: cur.icon || enItem.icon,
        link: cur.link || enItem.link,
        title: (!t || t === viDef.title || t === enItem.title) ? enItem.title : t,
        desc: (!d || d === viDef.desc || d === enItem.desc) ? enItem.desc : d,
        linkText: (!lt || lt === viDef.linkText || lt === enItem.linkText) ? enItem.linkText : lt
      };
    });
  }
  if (!saved) return HP_DEFAULT_SERVICES_VI.map(s => ({ ...s }));
  return saved.map((cur, i) => {
    const viDef = HP_DEFAULT_SERVICES_VI[i];
    const enDef = HP_DEFAULT_SERVICES_EN[i];
    const t = (cur && cur.title ? cur.title : '').trim();
    const d = (cur && cur.desc ? cur.desc : '').trim();
    const lt = (cur && cur.linkText ? cur.linkText : '').trim();
    return {
      ...viDef,
      ...cur,
      title: (!t || t === enDef.title) ? viDef.title : t,
      desc: (!d || d === enDef.desc) ? viDef.desc : d,
      linkText: (!lt || lt === enDef.linkText) ? viDef.linkText : lt
    };
  });
}


function getHpDishes(forEditor = false) {
  const saved = (Array.isArray(S.cfg.hpDishes) && S.cfg.hpDishes.length === 4) ? S.cfg.hpDishes : null;
  if (!forEditor && hpLang === 'en') {
    return HP_DEFAULT_DISHES_EN.map((enItem, i) => {
      if (!saved) return { ...enItem };
      const viDef = HP_DEFAULT_DISHES_VI[i];
      const cur = saved[i] || {};
      const n = (cur.name || '').trim();
      const rev = (cur.reviews || enItem.reviews).replace(/đánh giá/gi, 'reviews');
      return {
        ...enItem,
        price: cur.price || enItem.price,
        rating: cur.rating || enItem.rating,
        img: cur.img || enItem.img,
        name: (!n || n === viDef.name || n === enItem.name) ? enItem.name : hpTranslateDish(n),
        reviews: rev
      };
    });
  }
  if (!saved) return HP_DEFAULT_DISHES_VI.map(d => ({ ...d }));
  return saved.map((cur, i) => {
    const viDef = HP_DEFAULT_DISHES_VI[i];
    const enDef = HP_DEFAULT_DISHES_EN[i];
    const n = (cur && cur.name ? cur.name : '').trim();
    const rev = ((cur && cur.reviews) ? cur.reviews : viDef.reviews).replace(/\breviews?\b/gi, 'đánh giá');
    return {
      ...viDef,
      ...cur,
      name: (!n || n === enDef.name) ? viDef.name : (HP_DISH_NAMES_EN_TO_VI[n.toLowerCase()] || n),
      reviews: rev
    };
  });
}


function getHpRecPerks(forEditor = false) {
  const saved = (Array.isArray(S.cfg.hpRecPerks) && S.cfg.hpRecPerks.length === 4) ? S.cfg.hpRecPerks : null;
  if (!saved) {
    const def = (!forEditor && hpLang === 'en') ? HP_DEFAULT_REC_PERKS_EN : HP_DEFAULT_REC_PERKS;
    return def.map(p => ({ ...p }));
  }
  return saved.map((p, i) => ({
    icon: p.icon || HP_DEFAULT_REC_PERKS[i].icon,
    title: (!forEditor && hpLang === 'en' && HP_DEFAULT_REC_PERKS_EN[i]) ? HP_DEFAULT_REC_PERKS_EN[i].title : (p.title || HP_DEFAULT_REC_PERKS[i].title),
    desc: (!forEditor && hpLang === 'en' && HP_DEFAULT_REC_PERKS_EN[i]) ? HP_DEFAULT_REC_PERKS_EN[i].desc : (p.desc || HP_DEFAULT_REC_PERKS[i].desc)
  }));
}


function getHpRecJobs(forEditor = false) {
  if (Array.isArray(S.cfg.hpRecJobs) && S.cfg.hpRecJobs.length > 0) {
    if (!forEditor && hpLang === 'en') {
      return HP_DEFAULT_REC_JOBS_EN.map(j => ({ ...j }));
    }
    return S.cfg.hpRecJobs;
  }
  const def = (!forEditor && hpLang === 'en') ? HP_DEFAULT_REC_JOBS_EN : HP_DEFAULT_REC_JOBS;
  return def.map(j => ({ ...j }));
}


function getHpPromos(forEditor = false) {
  if (Array.isArray(S.cfg.hpPromos) && S.cfg.hpPromos.length > 0) {
    if (!forEditor && hpLang === 'en') {
      return HP_DEFAULT_PROMOS_EN.map(p => ({ ...p }));
    }
    return S.cfg.hpPromos;
  }
  const def = (!forEditor && hpLang === 'en') ? HP_DEFAULT_PROMOS_EN : HP_DEFAULT_PROMOS;
  return def.map(p => ({ ...p }));
}


function getHpMemPerks(forEditor = false) {
  const saved = (Array.isArray(S.cfg.hpMemPerks) && S.cfg.hpMemPerks.length === 3) ? S.cfg.hpMemPerks : null;
  if (!saved) {
    const def = (!forEditor && hpLang === 'en') ? HP_DEFAULT_MEM_PERKS_EN : HP_DEFAULT_MEM_PERKS;
    return def.map(p => ({ ...p }));
  }
  return saved.map((p, i) => ({
    icon: p.icon || HP_DEFAULT_MEM_PERKS[i].icon,
    title: (!forEditor && hpLang === 'en' && HP_DEFAULT_MEM_PERKS_EN[i]) ? HP_DEFAULT_MEM_PERKS_EN[i].title : (p.title || HP_DEFAULT_MEM_PERKS[i].title),
    desc: (!forEditor && hpLang === 'en' && HP_DEFAULT_MEM_PERKS_EN[i]) ? HP_DEFAULT_MEM_PERKS_EN[i].desc : (p.desc || HP_DEFAULT_MEM_PERKS[i].desc)
  }));
}


function getHpMemTiers(forEditor = false) {
  const saved = (Array.isArray(S.cfg.hpMemTiers) && S.cfg.hpMemTiers.length === 4) ? S.cfg.hpMemTiers : null;
  if (!saved) {
    const def = (!forEditor && hpLang === 'en') ? HP_DEFAULT_MEM_TIERS_EN : HP_DEFAULT_MEM_TIERS;
    return def.map(t => ({ ...t, perks: [...t.perks] }));
  }
  return saved.map((t, i) => {
    const def = (!forEditor && hpLang === 'en' && HP_DEFAULT_MEM_TIERS_EN[i]) ? HP_DEFAULT_MEM_TIERS_EN[i] : HP_DEFAULT_MEM_TIERS[i];
    return {
      ...def,
      ...t,
      name: (!forEditor && hpLang === 'en' && HP_DEFAULT_MEM_TIERS_EN[i]) ? HP_DEFAULT_MEM_TIERS_EN[i].name : (t.name || def.name),
      spend: (!forEditor && hpLang === 'en' && HP_DEFAULT_MEM_TIERS_EN[i]) ? HP_DEFAULT_MEM_TIERS_EN[i].spend : (t.spend || def.spend),
      badge: (!forEditor && hpLang === 'en' && HP_DEFAULT_MEM_TIERS_EN[i]) ? HP_DEFAULT_MEM_TIERS_EN[i].badge : (t.badge || def.badge),
      perks: (!forEditor && hpLang === 'en' && HP_DEFAULT_MEM_TIERS_EN[i]) ? [...HP_DEFAULT_MEM_TIERS_EN[i].perks] : (Array.isArray(t.perks) ? [...t.perks] : [...def.perks])
    };
  });
}


function getHpMemFaqs(forEditor = false) {
  if (Array.isArray(S.cfg.hpMemFaqs) && S.cfg.hpMemFaqs.length > 0) {
    if (!forEditor && hpLang === 'en') {
      return HP_DEFAULT_MEM_FAQS_EN.map(f => ({ ...f }));
    }
    return S.cfg.hpMemFaqs;
  }
  const def = (!forEditor && hpLang === 'en') ? HP_DEFAULT_MEM_FAQS_EN : HP_DEFAULT_MEM_FAQS;
  return def.map(f => ({ ...f }));
}


function initHpEdTemp() {
  hpEdTemp.promos = JSON.parse(JSON.stringify(getHpPromos(true)));
  hpEdTemp.jobs = JSON.parse(JSON.stringify(getHpRecJobs(true)));
  hpEdTemp.faqs = JSON.parse(JSON.stringify(getHpMemFaqs(true)));
}


// Promos List helpers
function readCurrentPromosFromForm() {
  if (!hpEdTemp.promos) hpEdTemp.promos = JSON.parse(JSON.stringify(getHpPromos(true)));
  hpEdTemp.promos.forEach((p, i) => {
    const titleEl = document.getElementById("hp_ed_pr_title_" + i);
    const badgeEl = document.getElementById("hp_ed_pr_badge_" + i);
    const codeEl = document.getElementById("hp_ed_pr_code_" + i);
    const catEl = document.getElementById("hp_ed_pr_cat_" + i);
    const descEl = document.getElementById("hp_ed_pr_desc_" + i);
    const imgEl = document.getElementById("hp_ed_pr_img_" + i);
    if (titleEl) p.title = titleEl.value.trim();
    if (badgeEl) p.badge = badgeEl.value.trim();
    if (codeEl) p.code = codeEl.value.trim();
    if (catEl) p.cat = catEl.value.trim();
    if (descEl) p.desc = descEl.value.trim();
    if (imgEl) p.img = imgEl.value.trim();
  });
  return hpEdTemp.promos;
}


function renderHpEdPromosList() {
  const promos = hpEdTemp.promos || getHpPromos(true);
  return promos.map((p, i) => UiKit.subCard({
    title: "Ưu đãi #" + (i + 1) + ": " + esc(p.title || "Ưu đãi mới"),
    badge: p.code || ("Voucher #" + (i + 1)),
    headerRight: UiKit.button({
      text: "Xóa ưu đãi",
      icon: "fa-solid fa-trash-can",
      variant: "danger",
      onclick: "hpRemovePromoItem(" + i + ")",
      style: "padding:5px 12px;font-size:12px"
    }),
    content: UiKit.grid({
      cols: 2,
      gap: 12,
      content: UiKit.input({
        id: "hp_ed_pr_title_" + i,
        label: "Tiêu đề ưu đãi",
        value: p.title,
        placeholder: "VD: Đại Tiệc Mùa Lễ Hội - Giảm 20%",
        icon: "fa-solid fa-heading"
      }) + UiKit.input({
        id: "hp_ed_pr_badge_" + i,
        label: "Nhãn nổi bật (Ribbon Badge)",
        value: p.badge,
        placeholder: "VD: GIẢM 20%, HOT, TẶNG MÓN",
        icon: "fa-solid fa-tag"
      })
    }) + UiKit.grid({
      cols: 2,
      gap: 12,
      content: UiKit.input({
        id: "hp_ed_pr_code_" + i,
        label: "Mã Voucher",
        value: p.code,
        placeholder: "VD: LEHOI20",
        icon: "fa-solid fa-ticket"
      }) + UiKit.select({
        id: "hp_ed_pr_cat_" + i,
        label: "Danh mục lọc ưu đãi",
        icon: "fa-solid fa-filter",
        value: (p.cat && p.cat.includes("happyhour")) ? "ongoing happyhour" :
               (p.cat && p.cat.includes("party")) ? "ongoing party" :
               (p.cat && p.cat.includes("birthday")) ? "birthday member" :
               (p.cat && p.cat.includes("member")) ? "member ongoing" : "ongoing",
        options: [
          { value: "ongoing", text: "Đang diễn ra (ongoing)" },
          { value: "ongoing happyhour", text: "Giờ vàng Happy Hour (happyhour)" },
          { value: "ongoing party", text: "Tiệc & Sự kiện (party)" },
          { value: "birthday member", text: "Sinh nhật & Hội viên (birthday)" },
          { value: "member ongoing", text: "Khách mới / Hội viên (member)" }
        ]
      })
    }) + UiKit.textarea({
      id: "hp_ed_pr_desc_" + i,
      label: "Mô tả chi tiết điều kiện ưu đãi",
      value: p.desc,
      rows: 2,
      placeholder: "Mô tả thời gian áp dụng, số lượng người, quà tặng kèm..."
    }) + UiKit.imageUpload({
      id: "hp_ed_pr_img_" + i,
      label: "Hình ảnh ưu đãi / voucher",
      value: p.img,
      previewId: "hp_ed_pr_prv_" + i,
      fileId: "hp_ed_pr_f_" + i,
      placeholder: "URL hình ảnh ưu đãi"
    })
  })).join("");
}


function hpAddPromoItem() {
  readCurrentPromosFromForm();
  hpEdTemp.promos.push({
    id: "p" + Date.now(),
    cat: "ongoing",
    badge: "ƯU ĐÃI MỚI",
    title: "Tiêu đề ưu đãi mới",
    desc: "Mô tả điều kiện và quyền lợi áp dụng cho voucher mới.",
    code: "KM" + Math.floor(1000 + Math.random() * 9000),
    img: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=700&auto=format&fit=crop&q=80"
  });
  const cont = document.getElementById("hp-ed-promos-container");
  if (cont) cont.innerHTML = renderHpEdPromosList();
}


function hpRemovePromoItem(index) {
  readCurrentPromosFromForm();
  if (hpEdTemp.promos.length <= 1) {
    toast("Cần giữ ít nhất 1 khuyến mãi trên trang.", "warn");
    return;
  }
  hpEdTemp.promos.splice(index, 1);
  const cont = document.getElementById("hp-ed-promos-container");
  if (cont) cont.innerHTML = renderHpEdPromosList();
}


// Jobs List helpers
function readCurrentJobsFromForm() {
  if (!hpEdTemp.jobs) hpEdTemp.jobs = JSON.parse(JSON.stringify(getHpRecJobs(true)));
  hpEdTemp.jobs.forEach((j, i) => {
    const titleEl = document.getElementById("hp_ed_jb_title_" + i);
    const deptEl = document.getElementById("hp_ed_jb_dept_" + i);
    const typeEl = document.getElementById("hp_ed_jb_type_" + i);
    const salEl = document.getElementById("hp_ed_jb_salary_" + i);
    const reqEl = document.getElementById("hp_ed_jb_reqs_" + i);
    if (titleEl) j.title = titleEl.value.trim();
    if (deptEl) j.dept = deptEl.value.trim();
    if (typeEl) j.type = typeEl.value.trim();
    if (salEl) j.salary = salEl.value.trim();
    if (reqEl) j.reqs = reqEl.value.trim();
  });
  return hpEdTemp.jobs;
}


function renderHpEdJobsList() {
  const jobs = hpEdTemp.jobs || getHpRecJobs(true);
  return jobs.map((j, i) => UiKit.subCard({
    title: "Vị trí #" + (i + 1) + ": " + esc(j.title || "Vị trí mới"),
    badge: j.dept || "Tuyển dụng",
    headerRight: UiKit.button({
      text: "Xóa vị trí",
      icon: "fa-solid fa-trash-can",
      variant: "danger",
      onclick: "hpRemoveJobItem(" + i + ")",
      style: "padding:5px 12px;font-size:12px"
    }),
    content: UiKit.grid({
      cols: 2,
      gap: 12,
      content: UiKit.input({
        id: "hp_ed_jb_title_" + i,
        label: "Tên vị trí việc làm",
        value: j.title,
        placeholder: "VD: Nhân Viên Phục Vụ Bàn",
        icon: "fa-solid fa-user-tie"
      }) + UiKit.input({
        id: "hp_ed_jb_dept_" + i,
        label: "Bộ phận trực thuộc",
        value: j.dept,
        placeholder: "VD: Bộ phận Dịch vụ",
        icon: "fa-solid fa-sitemap"
      })
    }) + UiKit.grid({
      cols: 2,
      gap: 12,
      content: UiKit.input({
        id: "hp_ed_jb_type_" + i,
        label: "Hình thức làm việc",
        value: j.type,
        placeholder: "VD: Full-time / Part-time",
        icon: "fa-solid fa-business-time"
      }) + UiKit.input({
        id: "hp_ed_jb_salary_" + i,
        label: "Mức thu nhập / Lương",
        value: j.salary,
        placeholder: "VD: 7.000.000đ - 10.000.000đ / tháng",
        icon: "fa-solid fa-money-bill-wave"
      })
    }) + UiKit.textarea({
      id: "hp_ed_jb_reqs_" + i,
      label: "Yêu cầu & Mô tả công việc ngắn",
      value: j.reqs,
      rows: 2,
      placeholder: "Yêu cầu kỹ năng, kinh nghiệm hoặc không cần kinh nghiệm..."
    })
  })).join("");
}


function hpAddJobItem() {
  readCurrentJobsFromForm();
  hpEdTemp.jobs.push({
    id: "job" + Date.now(),
    title: "Vị Trí Mới",
    dept: "Bộ phận Vận hành",
    type: "Full-time",
    salary: "Thoả thuận theo năng lực",
    reqs: "Nhanh nhẹn, chăm chỉ, có tinh thần trách nhiệm trong công việc."
  });
  const cont = document.getElementById("hp-ed-jobs-container");
  if (cont) cont.innerHTML = renderHpEdJobsList();
}


function hpRemoveJobItem(index) {
  readCurrentJobsFromForm();
  if (hpEdTemp.jobs.length <= 1) {
    toast("Cần giữ ít nhất 1 vị trí việc làm trên trang.", "warn");
    return;
  }
  hpEdTemp.jobs.splice(index, 1);
  const cont = document.getElementById("hp-ed-jobs-container");
  if (cont) cont.innerHTML = renderHpEdJobsList();
}


// FAQs List helpers
function readCurrentFaqsFromForm() {
  if (!hpEdTemp.faqs) hpEdTemp.faqs = JSON.parse(JSON.stringify(getHpMemFaqs(true)));
  hpEdTemp.faqs.forEach((f, i) => {
    const qEl = document.getElementById("hp_ed_faq_q_" + i);
    const aEl = document.getElementById("hp_ed_faq_a_" + i);
    if (qEl) f.q = qEl.value.trim();
    if (aEl) f.a = aEl.value.trim();
  });
  return hpEdTemp.faqs;
}


function renderHpEdFaqsList() {
  const faqs = hpEdTemp.faqs || getHpMemFaqs(true);
  return faqs.map((f, i) => UiKit.subCard({
    title: "Câu hỏi #" + (i + 1),
    badge: "FAQ",
    headerRight: UiKit.button({
      text: "Xóa câu hỏi",
      icon: "fa-solid fa-trash-can",
      variant: "danger",
      onclick: "hpRemoveFaqItem(" + i + ")",
      style: "padding:5px 12px;font-size:12px"
    }),
    content: UiKit.input({
      id: "hp_ed_faq_q_" + i,
      label: "Nội dung câu hỏi",
      value: f.q,
      placeholder: "VD: 1. Tôi có cần nhớ mật khẩu không?",
      icon: "fa-solid fa-circle-question"
    }) + UiKit.textarea({
      id: "hp_ed_faq_a_" + i,
      label: "Nội dung giải đáp thắc mắc",
      value: f.a,
      rows: 3,
      placeholder: "Giải đáp chi tiết cho khách hàng..."
    })
  })).join("");
}


function hpAddFaqItem() {
  readCurrentFaqsFromForm();
  hpEdTemp.faqs.push({
    q: (hpEdTemp.faqs.length + 1) + ". Câu hỏi thường gặp mới?",
    a: "Nội dung giải đáp thắc mắc chi tiết cho thực khách."
  });
  const cont = document.getElementById("hp-ed-faqs-container");
  if (cont) cont.innerHTML = renderHpEdFaqsList();
}


function hpRemoveFaqItem(index) {
  readCurrentFaqsFromForm();
  if (hpEdTemp.faqs.length <= 1) {
    toast("Cần giữ ít nhất 1 câu hỏi FAQ trên trang.", "warn");
    return;
  }
  hpEdTemp.faqs.splice(index, 1);
  const cont = document.getElementById("hp-ed-faqs-container");
  if (cont) cont.innerHTML = renderHpEdFaqsList();
}


function getHpEditorModalHtml() {
  return `
    <div id="hp-editor-modal" class="hp-modal-overlay" onclick="if(event.target===this)closeHpEditor()" style="z-index:999999!important">
      <div class="hp-editor-box">
        <div class="hp-editor-head">
          <div>
            <h3><i class="fa-solid fa-pen-to-square" style="color:#b8863b"></i> Chỉnh Sửa Thông Tin Trang Chủ</h3>
            <p>Cập nhật nội dung, tiêu đề, hình ảnh và liên kết hiển thị trên trang chủ</p>
          </div>
          <button type="button" class="ib x" onclick="closeHpEditor()" title="Đóng" aria-label="Đóng"><i class="fa-solid fa-xmark"></i></button>
        </div>

        <div class="hp-editor-tabs-bar">
          <button type="button" class="hp-ed-tab-btn ${hpEditorTab==='general'?'active':''}" data-tab="general" onclick="switchHpEditorTab('general')"><i class="fa-solid fa-store"></i> Thông tin chung</button>
          <button type="button" class="hp-ed-tab-btn ${hpEditorTab==='features'?'active':''}" data-tab="features" onclick="switchHpEditorTab('features')"><i class="fa-solid fa-wand-magic-sparkles"></i> 4 Tiêu chí</button>
          <button type="button" class="hp-ed-tab-btn ${hpEditorTab==='about'?'active':''}" data-tab="about" onclick="switchHpEditorTab('about')"><i class="fa-solid fa-book-open"></i> Về chúng tôi</button>
          <button type="button" class="hp-ed-tab-btn ${hpEditorTab==='services'?'active':''}" data-tab="services" onclick="switchHpEditorTab('services')"><i class="fa-solid fa-concierge-bell"></i> 4 Dịch vụ</button>
          <button type="button" class="hp-ed-tab-btn ${hpEditorTab==='dishes'?'active':''}" data-tab="dishes" onclick="switchHpEditorTab('dishes')"><i class="fa-solid fa-utensils"></i> 4 Món nổi bật</button>
          <button type="button" class="hp-ed-tab-btn ${hpEditorTab==='booking'?'active':''}" data-tab="booking" onclick="switchHpEditorTab('booking')"><i class="fa-solid fa-calendar-check"></i> Đặt bàn</button>
          <button type="button" class="hp-ed-tab-btn ${hpEditorTab==='membership'?'active':''}" data-tab="membership" onclick="switchHpEditorTab('membership')"><i class="fa-solid fa-id-card"></i> Ưu đãi hội viên</button>
          <button type="button" class="hp-ed-tab-btn ${hpEditorTab==='promotions'?'active':''}" data-tab="promotions" onclick="switchHpEditorTab('promotions')"><i class="fa-solid fa-tags"></i> Khuyến mãi</button>
          <button type="button" class="hp-ed-tab-btn ${hpEditorTab==='recruitment'?'active':''}" data-tab="recruitment" onclick="switchHpEditorTab('recruitment')"><i class="fa-solid fa-briefcase"></i> Tuyển dụng</button>
          <button type="button" class="hp-ed-tab-btn ${hpEditorTab==='social'?'active':''}" data-tab="social" onclick="switchHpEditorTab('social')"><i class="fa-solid fa-share-nodes"></i> Mạng xã hội & Chân trang</button>
        </div>

        <div class="hp-editor-body" id="hp-ed-tab-content">
          ${renderHpEditorTabPanes()}
        </div>

        <div class="hp-editor-foot">
          ${UiKit.button({
            text: 'Khôi phục mặc định',
            icon: 'fa-solid fa-rotate-left',
            variant: 'danger',
            onclick: 'resetHpCfg()',
            style: 'padding:8px 14px;font-size:13px;font-weight:600'
          })}
          <div style="display:flex;gap:8px">
            ${UiKit.button({
              text: 'Hủy bỏ',
              variant: 'secondary',
              onclick: 'closeHpEditor()',
              style: 'padding:8px 16px;font-size:13.5px'
            })}
            ${UiKit.button({
              text: 'Lưu thay đổi',
              icon: 'fa-solid fa-floppy-disk',
              variant: 'primary',
              onclick: 'saveHpEditor()',
              style: 'padding:8px 20px;font-size:14px;font-weight:700'
            })}
          </div>
        </div>
      </div>
    </div>`;
}


function renderHpEditorTabPanes() {
  const tabs = ['general', 'features', 'about', 'services', 'dishes', 'booking', 'membership', 'promotions', 'recruitment', 'social'];
  return tabs.map(t => `
    <div class="hp-ed-tab-pane" id="hp-ed-tab-${t}" style="display:${hpEditorTab === t ? 'block' : 'none'}">
      ${renderHpEditorTabContent(t)}
    </div>
  `).join('');
}


function viewHomePage(e) {
  closeHpEditor();
  if (e && (e.ctrlKey || e.metaKey || e.button === 1)) {
    return true;
  }
  if (e && e.preventDefault) e.preventDefault();
  page = 'home';
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (typeof hpInitStatsCounters === 'function') setTimeout(hpInitStatsCounters, 60);
  if (typeof hpInitQuoteTypewriter === 'function') setTimeout(hpInitQuoteTypewriter, 70);
  return false;
}


function hpPickLocalImg(fileInput, targetInputId, previewImgId) {
  if (!fileInput.files || !fileInput.files[0]) return;
  rz(fileInput.files[0], 'image/jpeg', 1000, dataUrl => {
    const inp = document.getElementById(targetInputId);
    if (inp) {
      inp.value = dataUrl;
      inp.dispatchEvent(new Event('input'));
    }
    const prv = document.getElementById(previewImgId);
    if (prv) prv.src = dataUrl;
  });
}


function hpPickMenuDish(dishId, index) {
  if (!dishId) return;
  const m = (S.menu || []).find(x => x.id === dishId);
  if (!m) return;
  const nameEl = document.getElementById('hp_ed_d_name_' + index);
  const priceEl = document.getElementById('hp_ed_d_price_' + index);
  const imgEl = document.getElementById('hp_ed_d_img_' + index);
  const prvEl = document.getElementById('hp_ed_d_prv_' + index);

  if (nameEl) nameEl.value = m.name;
  if (priceEl) priceEl.value = money(m.price);
  if (imgEl && m.img) {
    imgEl.value = m.img;
    if (prvEl) prvEl.src = m.img;
  }
}


function renderHpEditorTabContent(tab = hpEditorTab) {
  const c = S.cfg;
  const feats = getHpFeatures(true);
  const servs = getHpServices(true);
  const dishes = getHpDishes(true);

  if (tab === 'general') {
    return `
      ${UiKit.alert({
        type: 'sync',
        title: 'Thông tin cơ bản nhà hàng (Đồng bộ tự động từ "Thông tin nhà hàng")',
        message: 'Tên nhà hàng, Logo, Hotline, Email, Giờ mở cửa và Địa chỉ được <b>dùng chung thống nhất</b> cho toàn bộ hệ thống (Hóa đơn, POS, Order QR và Trang chủ). Để tránh trùng lặp dữ liệu, bạn có thể chỉnh sửa tập trung tại mục <b>Thông tin nhà hàng</b> trong Cài đặt.',
        action: UiKit.button({
          text: 'Chỉnh sửa tại Cài đặt',
          icon: 'fa-solid fa-pen-to-square',
          variant: 'outline',
          onclick: 'editRestaurantInfoFromModal()'
        })
      })}

      ${UiKit.card({
        icon: 'fa-solid fa-store',
        title: 'Xem nhanh thông tin hiện tại',
        desc: 'Các trường thông tin hệ thống đang sử dụng trên trang chủ',
        content: `
          <div class="uikit-info-grid">
            <div class="uikit-info-logo-box">
              ${c.logo ? `<img src="${imgSrc(c.logo)}" class="uikit-info-logo">` : `<span style="width:34px;height:34px;color:#b8863b;display:flex">${lotusSvg}</span>`}
            </div>
            <div class="uikit-info-details">
              <div><span class="uikit-info-lbl">Tên nhà hàng:</span> <b class="uikit-info-val">${esc(c.name || 'Hương Vị Việt')}</b></div>
              <div><span class="uikit-info-lbl">Hotline:</span> <b class="uikit-info-val">${esc(c.phone || 'Chưa cập nhật')}</b></div>
              <div><span class="uikit-info-lbl">Email:</span> <b class="uikit-info-val">${esc(c.email || 'Chưa cập nhật')}</b></div>
              <div><span class="uikit-info-lbl">Giờ hoạt động:</span> <b class="uikit-info-val">${esc(c.open || '08:00')} – ${esc(c.close || '22:00')}</b></div>
              <div style="grid-column: 1 / -1"><span class="uikit-info-lbl">Địa chỉ:</span> <b class="uikit-info-val">${esc(c.addr || 'Chưa cập nhật')}</b></div>
            </div>
          </div>
        `
      })}

      ${UiKit.card({
        icon: 'fa-solid fa-bullhorn',
        title: 'Khẩu hiệu thương hiệu (Slogan)',
        desc: 'Câu khẩu hiệu nổi bật hiển thị dưới tên nhà hàng ở Header, Banner và chân trang website.',
        content: UiKit.input({
          id: 'hp_ed_slogan',
          label: 'Slogan / Khẩu hiệu thương hiệu',
          value: c.slogan || 'Tinh Hoa Ẩm Thực Việt',
          placeholder: 'VD: Tinh Hoa Ẩm Thực Việt',
          icon: 'fa-solid fa-quote-left',
          hint: 'Hiển thị dưới logo tại Header và trong phần giới thiệu thương hiệu.'
        })
      })}
    `;
  }

  if (tab === 'features') {
    return UiKit.card({
      icon: 'fa-solid fa-wand-magic-sparkles',
      title: '4 Tiêu chí nổi bật (Thanh trắng đầu trang)',
      desc: 'Tùy biến 4 tiêu chí chất lượng cam kết với khách hàng dưới banner chính.',
      content: UiKit.grid({
        cols: 2,
        gap: 14,
        content: feats.map((f, i) => UiKit.subCard({
          title: `Tiêu chí ${i + 1}`,
          badge: `Vị trí ${i + 1}`,
          content: `
            ${UiKit.input({
              id: `hp_ed_feat_t_${i}`,
              label: 'Tiêu đề tiêu chí',
              value: f.title,
              placeholder: 'Tiêu đề tiêu chí',
              icon: 'fa-solid fa-heading'
            })}
            ${UiKit.input({
              id: `hp_ed_feat_d_${i}`,
              label: 'Mô tả phụ',
              value: f.desc,
              placeholder: 'Mô tả ngắn',
              icon: 'fa-solid fa-align-left'
            })}
          `
        })).join('')
      })
    });
  }

  if (tab === 'about') {
    return UiKit.card({
      icon: 'fa-solid fa-book-open',
      title: 'Khu vực "Về chúng tôi" (About Us)',
      desc: 'Nội dung câu chuyện thương hiệu, hình ảnh nhà hàng và ảnh nền trang Giới thiệu.',
      content: `
        ${UiKit.grid({
          cols: 2,
          gap: 14,
          content: `
            ${UiKit.input({
              id: 'hp_ed_about_badge',
              label: 'Huy hiệu (Tag)',
              value: c.hpAboutBadge || 'VỀ CHÚNG TÔI',
              icon: 'fa-solid fa-tag'
            })}
            ${UiKit.input({
              id: 'hp_ed_about_btn',
              label: 'Chữ trên nút bấm',
              value: c.hpAboutBtnText || 'Tìm hiểu thêm',
              icon: 'fa-solid fa-arrow-pointer'
            })}
          `
        })}
        ${UiKit.input({
          id: 'hp_ed_about_title',
          label: 'Tiêu đề lớn',
          value: c.hpAboutTitle || (c.name || 'Hương Vị Việt') + ' – Nơi hội tụ tinh hoa ẩm thực Việt',
          icon: 'fa-solid fa-heading'
        })}
        ${UiKit.textarea({
          id: 'hp_ed_about_desc',
          label: 'Đoạn văn giới thiệu nhà hàng',
          value: c.desc || c.heroDesc || c.storyDesc || 'Chúng tôi mang đến những món ăn truyền thống Việt Nam được chế biến từ nguyên liệu tươi ngon, cùng không gian tinh tế và dịch vụ chuyên nghiệp, nhằm mang lại trải nghiệm ẩm thực tuyệt vời nhất cho bạn.',
          rows: 4,
          icon: 'fa-solid fa-paragraph'
        })}
        ${UiKit.imageUpload({
          id: 'hp_ed_about_img',
          label: 'Hình ảnh Về chúng tôi (Story Image)',
          value: c.hpAboutImg || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&auto=format&fit=crop&q=80',
          previewId: 'hp_ed_about_prv',
          fileId: 'hp_ed_about_f',
          hint: 'Hình ảnh đại diện không gian hoặc câu chuyện thương hiệu trên trang chủ.'
        })}
        ${UiKit.imageUpload({
          id: 'hp_ed_about_hero_bg',
          label: 'Ảnh nền banner Về chúng tôi (Hero Background)',
          value: c.hpAboutHeroBg || 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=1600&auto=format&fit=crop&q=80',
          previewId: 'hp_ed_about_hero_bg_prv',
          fileId: 'hp_ed_about_hero_bg_f',
          hint: 'Ảnh nền đầu trang cho trang con Giới thiệu (#about-us).'
        })}
      `
    });
  }

  if (tab === 'services') {
    return UiKit.card({
      icon: 'fa-solid fa-concierge-bell',
      title: '4 Thẻ Dịch vụ của chúng tôi',
      desc: 'Quản lý 4 dịch vụ tiêu biểu hiển thị trên trang chủ.',
      content: `
        ${UiKit.grid({
          cols: 2,
          gap: 14,
          content: `
            ${UiKit.input({
              id: 'hp_ed_serv_sub',
              label: 'Tiêu đề phụ',
              value: c.hpServicesSub || '— DỊCH VỤ CỦA CHÚNG TÔI —',
              icon: 'fa-solid fa-tag'
            })}
            ${UiKit.input({
              id: 'hp_ed_serv_title',
              label: 'Tiêu đề chính',
              value: c.hpServicesTitle || 'Trải nghiệm ẩm thực trọn vẹn',
              icon: 'fa-solid fa-heading'
            })}
          `
        })}
        <div style="display:flex;flex-direction:column;gap:14px;margin-top:14px">
          ${servs.map((s, i) => UiKit.subCard({
            title: `Dịch vụ ${i + 1}`,
            badge: `Thẻ ${i + 1}`,
            content: `
              ${UiKit.grid({
                cols: 2,
                gap: 12,
                content: `
                  ${UiKit.input({
                    id: `hp_ed_s_title_${i}`,
                    label: 'Tên dịch vụ',
                    value: s.title,
                    placeholder: 'VD: Thực đơn đa dạng',
                    icon: 'fa-solid fa-bell-concierge'
                  })}
                  ${UiKit.input({
                    id: `hp_ed_s_btn_${i}`,
                    label: 'Chữ nút liên kết',
                    value: s.linkText || 'Xem thêm',
                    placeholder: 'VD: Xem thực đơn',
                    icon: 'fa-solid fa-arrow-pointer'
                  })}
                `
              })}
              ${UiKit.input({
                id: `hp_ed_s_desc_${i}`,
                label: 'Mô tả dịch vụ',
                value: s.desc,
                placeholder: 'Mô tả ngắn dịch vụ',
                icon: 'fa-solid fa-align-left'
              })}
              ${UiKit.imageUpload({
                id: `hp_ed_s_img_${i}`,
                label: 'Hình ảnh dịch vụ',
                value: s.img,
                previewId: `hp_ed_s_prv_${i}`,
                fileId: `hp_ed_s_f_${i}`,
                placeholder: 'URL hình ảnh dịch vụ'
              })}
            `
          })).join('')}
        </div>
      `
    });
  }

  if (tab === 'dishes') {
    return UiKit.card({
      icon: 'fa-solid fa-utensils',
      title: '4 Món ăn nổi bật (Thực đơn nổi bật)',
      desc: 'Quản lý danh sách 4 món ngon đặc sắc giới thiệu tới khách hàng ngay trên trang chủ.',
      content: `
        ${UiKit.grid({
          cols: 2,
          gap: 14,
          content: `
            ${UiKit.input({
              id: 'hp_ed_dish_badge',
              label: 'Huy hiệu',
              value: c.hpDishesBadge || 'THỰC ĐƠN NỔI BẬT',
              icon: 'fa-solid fa-tag'
            })}
            ${UiKit.input({
              id: 'hp_ed_dish_title',
              label: 'Tiêu đề chính',
              value: c.hpDishesTitle || 'Những món ăn được yêu thích',
              icon: 'fa-solid fa-heading'
            })}
          `
        })}
        ${UiKit.imageUpload({
          id: 'hp_ed_menu_hero_bg',
          label: 'Ảnh nền banner trang Thực đơn (Menu Hero Background)',
          value: c.hpMenuHeroBg || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600&auto=format&fit=crop&q=80',
          previewId: 'hp_ed_menu_hero_bg_prv',
          fileId: 'hp_ed_menu_hero_bg_f',
          hint: 'Ảnh nền đầu trang cho trang Thực đơn đầy đủ (#full-menu).'
        })}
        <div style="display:flex;flex-direction:column;gap:14px;margin-top:14px">
          ${dishes.map((d, i) => UiKit.subCard({
            title: `Món nổi bật ${i + 1}`,
            badge: `Món ${i + 1}`,
            headerRight: `
              <select class="uikit-select uikit-select-sm" onchange="hpPickMenuDish(this.value, ${i})">
                <option value="">-- Chọn nhanh từ Menu nhà hàng --</option>
                ${(S.menu || []).map(m => `<option value="${m.id}">${esc(m.name)} - ${money(m.price)}</option>`).join('')}
              </select>
            `,
            content: `
              ${UiKit.grid({
                cols: 2,
                gap: 12,
                content: `
                  ${UiKit.input({
                    id: `hp_ed_d_name_${i}`,
                    label: 'Tên món',
                    value: d.name,
                    placeholder: 'VD: Phở Bò',
                    icon: 'fa-solid fa-bowl-food'
                  })}
                  ${UiKit.input({
                    id: `hp_ed_d_price_${i}`,
                    label: 'Giá hiển thị',
                    value: d.price,
                    placeholder: 'VD: 89.000đ',
                    icon: 'fa-solid fa-tag'
                  })}
                `
              })}
              ${UiKit.grid({
                cols: 2,
                gap: 12,
                content: `
                  ${UiKit.input({
                    id: `hp_ed_d_rate_${i}`,
                    label: 'Số sao đánh giá (1-5)',
                    value: d.rating || '4.8',
                    placeholder: '4.8',
                    icon: 'fa-solid fa-star'
                  })}
                  ${UiKit.input({
                    id: `hp_ed_d_rev_${i}`,
                    label: 'Lượt đánh giá',
                    value: d.reviews || '1.2k đánh giá',
                    placeholder: '1.2k đánh giá',
                    icon: 'fa-solid fa-comment-dots'
                  })}
                `
              })}
              ${UiKit.imageUpload({
                id: `hp_ed_d_img_${i}`,
                label: 'Hình ảnh món ăn',
                value: d.img,
                previewId: `hp_ed_d_prv_${i}`,
                fileId: `hp_ed_d_f_${i}`,
                placeholder: 'URL hình ảnh món'
              })}
            `
          })).join('')}
        </div>
      `
    });
  }

  if (tab === 'booking') {
    return UiKit.card({
      icon: 'fa-solid fa-calendar-check',
      title: 'Khu vực Đặt bàn (Reservation Banner)',
      desc: 'Quản lý thông điệp kêu gọi đặt bàn và hình ảnh bàn tiệc minh họa trên trang chủ.',
      content: `
        ${UiKit.grid({
          cols: 2,
          gap: 14,
          content: `
            ${UiKit.input({
              id: 'hp_ed_bk_badge',
              label: 'Huy hiệu',
              value: c.hpBookingBadge || 'ĐẶT BÀN NGAY',
              icon: 'fa-solid fa-tag'
            })}
            ${UiKit.input({
              id: 'hp_ed_bk_btn',
              label: 'Chữ trên nút đặt bàn',
              value: c.hpBookingBtnText || 'Đặt bàn ngay',
              icon: 'fa-solid fa-arrow-pointer'
            })}
          `
        })}
        ${UiKit.input({
          id: 'hp_ed_bk_title',
          label: 'Tiêu đề đặt bàn',
          value: (c.hpBookingTitle || 'Đặt bàn dễ dàng, thưởng thức trọn vẹn').replace(/\n/g, ' - '),
          icon: 'fa-solid fa-heading'
        })}
        ${UiKit.textarea({
          id: 'hp_ed_bk_desc',
          label: 'Mô tả hướng dẫn đặt bàn',
          value: c.hpBookingDesc || 'Chọn thời gian, số lượng khách và để chúng tôi chuẩn bị một trải nghiệm tuyệt vời nhất cho bạn.',
          rows: 3,
          icon: 'fa-solid fa-paragraph'
        })}
        ${UiKit.imageUpload({
          id: 'hp_ed_bk_img',
          label: 'Hình ảnh bàn tiệc (Bên phải khung đặt bàn)',
          value: c.hpBookingImg || 'https://images.unsplash.com/photo-1578474846511-04ba529f0b88?w=800&auto=format&fit=crop&q=80',
          previewId: 'hp_ed_bk_prv',
          fileId: 'hp_ed_bk_f',
          placeholder: 'URL hình ảnh bàn tiệc'
        })}
      `
    });
  }

  if (tab === 'membership') {
    const memPerks = getHpMemPerks(true);
    const tiers = getHpMemTiers(true);
    return UiKit.card({
      icon: 'fa-solid fa-id-card',
      title: 'Trang con "Ưu đãi hội viên" (#membership) – Tiêu đề & Giới thiệu',
      desc: 'Mô hình Hybrid: Tích điểm tự động theo Số Điện Thoại khi đặt bàn và giảm giá trực tiếp tại quầy thu ngân.',
      content: UiKit.grid({
        cols: 2,
        gap: 14,
        content: UiKit.input({
          id: 'hp_ed_mem_badge',
          label: 'Huy hiệu (Tag đầu trang)',
          value: c.hpMemBadge || 'CHƯƠNG TRÌNH KHÁCH HÀNG THÂN THIẾT',
          placeholder: 'VD: CHƯƠNG TRÌNH KHÁCH HÀNG THÂN THIẾT',
          icon: 'fa-solid fa-tag'
        }) + UiKit.input({
          id: 'hp_ed_mem_title',
          label: 'Tiêu đề trang',
          value: c.hpMemTitle || 'Đặc Quyền Hội Viên Hương Vị Việt',
          placeholder: 'Đặc Quyền Hội Viên',
          icon: 'fa-solid fa-heading'
        })
      }) + UiKit.editorBox({
        id: 'hp_ed_mem_desc',
        label: 'Mô tả mô hình hội viên (Hiển thị đầu trang)',
        value: c.hpMemDesc || 'Mô hình Hybrid thông minh: Tích điểm tự động qua Số Điện Thoại – Không cần tạo tài khoản hay ghi nhớ mật khẩu.',
        rows: 3,
        helpText: 'Tùy biến lời giới thiệu mô hình hội viên Hybrid thân thiện với thực khách.'
      })
    }) + UiKit.card({
      icon: 'fa-solid fa-bolt',
      title: '3 Trụ Cột Mô Hình Hybrid (#membership)',
      desc: '3 tiện ích nổi bật giải thích tại sao thực khách yêu thích mô hình tích điểm qua SĐT.',
      content: UiKit.grid({
        cols: 3,
        gap: 12,
        content: UiKit.input({
          id: 'hp_ed_mem_perks_badge',
          label: 'Huy hiệu khối',
          value: c.hpMemPerksBadge || 'TRẢI NGHIỆM TIỆN LỢI TỐI ĐA',
          icon: 'fa-solid fa-tag'
        }) + UiKit.input({
          id: 'hp_ed_mem_perks_title',
          label: 'Tiêu đề khối',
          value: c.hpMemPerksTitle || 'Tại Sao Chọn Mô Hình Hội Viên Hybrid?',
          icon: 'fa-solid fa-heading'
        }) + UiKit.input({
          id: 'hp_ed_mem_perks_desc',
          label: 'Mô tả ngắn',
          value: c.hpMemPerksDesc || 'Giữ trọn vẹn sự tinh gọn cho thực khách, loại bỏ 100% rào cản đăng nhập phức tạp mà vẫn hưởng trọn đặc quyền cao cấp nhất.',
          icon: 'fa-solid fa-align-left'
        })
      }) + '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:14px">' +
      memPerks.map((p, i) => UiKit.subCard({
        title: 'Trụ cột #' + (i + 1),
        badge: 'Ưu điểm',
        content: UiKit.input({
          id: 'hp_ed_mem_pk_title_' + i,
          label: 'Tiêu đề',
          value: p.title,
          icon: 'fa-solid fa-heading'
        }) + UiKit.textarea({
          id: 'hp_ed_mem_pk_desc_' + i,
          label: 'Mô tả chi tiết',
          value: p.desc,
          rows: 3
        }) + UiKit.input({
          id: 'hp_ed_mem_pk_icon_' + i,
          label: 'FontAwesome Icon class',
          value: p.icon || 'fa-solid fa-star',
          icon: 'fa-solid fa-icons'
        })
      })).join('') + '</div>'
    }) + UiKit.card({
      icon: 'fa-solid fa-gem',
      title: '4 Hạng Thẻ Hội Viên & Chính Sách Đãi Ngộ',
      desc: 'Cấu hình mức chi tiêu, quyền lợi giảm giá và tích điểm của 4 hạng thẻ.',
      content: UiKit.grid({
        cols: 3,
        gap: 12,
        content: UiKit.input({
          id: 'hp_ed_mem_tiers_badge',
          label: 'Huy hiệu khối',
          value: c.hpMemTiersBadge || 'CHÍNH SÁCH ĐÃI NGỘ',
          icon: 'fa-solid fa-tag'
        }) + UiKit.input({
          id: 'hp_ed_mem_tiers_title',
          label: 'Tiêu đề khối',
          value: c.hpMemTiersTitle || '4 Hạng Thẻ Hội Viên & Đặc Quyền',
          icon: 'fa-solid fa-heading'
        }) + UiKit.input({
          id: 'hp_ed_mem_tiers_desc',
          label: 'Mô tả ngắn',
          value: c.hpMemTiersDesc || 'Chi tiêu càng nhiều, quyền lợi càng lớn. Điểm thưởng có thể quy đổi thành món ăn hoặc khấu trừ trực tiếp vào hóa đơn.',
          icon: 'fa-solid fa-align-left'
        })
      }) + '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin-top:14px">' +
      tiers.map((t, i) => UiKit.subCard({
        title: 'Thẻ: ' + esc(t.name),
        badge: 'Hạng #' + (i + 1),
        content: UiKit.grid({
          cols: 3,
          gap: 12,
          content: UiKit.input({
            id: 'hp_ed_mem_tier_name_' + i,
            label: 'Tên hạng thẻ',
            value: t.name,
            icon: 'fa-solid fa-id-card'
          }) + UiKit.input({
            id: 'hp_ed_mem_tier_spend_' + i,
            label: 'Điều kiện chi tiêu',
            value: t.spend,
            icon: 'fa-solid fa-coins'
          }) + UiKit.input({
            id: 'hp_ed_mem_tier_badge_' + i,
            label: 'Nhãn ưu đãi (% giảm/% tích)',
            value: t.badge,
            icon: 'fa-solid fa-percent'
          })
        }) + UiKit.checkbox({
          id: 'hp_ed_mem_tier_hl_' + i,
          label: 'Đánh dấu thẻ nổi bật / Phổ biến nhất (Viền vàng highlight)',
          checked: !!t.highlight
        }) +
        UiKit.textarea({
          id: 'hp_ed_mem_tier_perks_' + i,
          label: 'Danh sách quyền lợi (Mỗi dòng là 1 đặc quyền gạch đầu dòng)',
          value: (t.perks || []).join('\n'),
          rows: 4,
          placeholder: 'Mỗi quyền lợi trên một dòng riêng...'
        })
      })).join('') + '</div>'
    }) + UiKit.card({
      icon: 'fa-solid fa-circle-question',
      title: 'Bộ Câu Hỏi Thường Gặp (FAQ Hội Viên)',
      desc: 'Giải đáp những thắc mắc phổ biến nhất của thực khách về cách tích điểm và sử dụng quyền lợi.',
      headerRight: UiKit.button({
        text: 'Thêm câu hỏi FAQ',
        icon: 'fa-solid fa-plus',
        variant: 'primary',
        onclick: 'hpAddFaqItem()'
      }),
      content: UiKit.grid({
        cols: 2,
        gap: 12,
        content: UiKit.input({
          id: 'hp_ed_mem_faq_title',
          label: 'Tiêu đề phần FAQ',
          value: c.hpMemFaqTitle || 'Câu Hỏi Thường Gặp Về Hội Viên Hybrid',
          icon: 'fa-solid fa-heading'
        }) + UiKit.input({
          id: 'hp_ed_mem_faq_desc',
          label: 'Mô tả phụ FAQ',
          value: c.hpMemFaqDesc || 'Giải đáp thắc mắc để bạn an tâm tận hưởng trọn vẹn đặc quyền ẩm thực.',
          icon: 'fa-solid fa-align-left'
        })
      }) + '<div id="hp-ed-faqs-container" style="display:flex;flex-direction:column;gap:12px;margin-top:14px">' +
      renderHpEdFaqsList() + '</div>'
    });
  }

  if (tab === 'promotions') {
    return UiKit.card({
      icon: 'fa-solid fa-tags',
      title: 'Trang con "Khuyến mãi" (#promotions) – Tiêu đề & Giới thiệu',
      desc: 'Quản lý banner và tiêu đề trang khuyến mãi & voucher ưu đãi ẩm thực.',
      content: UiKit.grid({
        cols: 2,
        gap: 14,
        content: UiKit.input({
          id: 'hp_ed_promo_badge',
          label: 'Huy hiệu (Tag đầu trang)',
          value: c.hpPromoBadge || 'CHƯƠNG TRÌNH KHUYẾN MÃI & ƯU ĐÃI',
          placeholder: 'VD: CHƯƠNG TRÌNH KHUYẾN MÃI & ƯU ĐÃI',
          icon: 'fa-solid fa-tag'
        }) + UiKit.input({
          id: 'hp_ed_promo_title',
          label: 'Tiêu đề trang',
          value: c.hpPromoTitle || 'Khuyến Mãi Độc Quyền Hương Vị Việt',
          placeholder: 'Khuyến Mãi Độc Quyền',
          icon: 'fa-solid fa-heading'
        })
      }) + UiKit.editorBox({
        id: 'hp_ed_promo_desc',
        label: 'Mô tả chương trình khuyến mãi (Nội dung chi tiết)',
        value: c.hpPromoDesc || 'Tận hưởng các ưu đãi ẩm thực hấp dẫn nhất trong tháng: từ giảm giá giờ vàng, combo tiệc hội ngộ đến voucher quà tặng sinh nhật dành riêng cho bạn.',
        rows: 3,
        helpText: 'Mô tả tổng quan các chương trình ưu đãi đang áp dụng tại quán.'
      })
    }) + UiKit.card({
      icon: 'fa-solid fa-ticket',
      title: 'Danh Sách Thẻ Ưu Đãi & Voucher Ẩm Thực (#promotions)',
      desc: 'Chỉnh sửa hình ảnh, mã giảm giá, nhãn nổi bật, danh mục bộ lọc và điều kiện áp dụng của từng voucher.',
      headerRight: UiKit.button({
        text: 'Thêm ưu đãi mới',
        icon: 'fa-solid fa-plus',
        variant: 'primary',
        onclick: 'hpAddPromoItem()'
      }),
      content: '<div id="hp-ed-promos-container" style="display:flex;flex-direction:column;gap:16px">' +
        renderHpEdPromosList() + '</div>'
    });
  }

  if (tab === 'recruitment') {
    const recPerks = getHpRecPerks(true);
    return UiKit.card({
      icon: 'fa-solid fa-briefcase',
      title: 'Trang con "Tuyển dụng" (#recruitment) – Tiêu đề & Thông tin Liên hệ',
      desc: 'Tùy biến tiêu đề trang tuyển dụng, hotline và email nhân sự tiếp nhận hồ sơ.',
      content: UiKit.grid({
        cols: 2,
        gap: 14,
        content: UiKit.input({
          id: 'hp_ed_rec_badge',
          label: 'Huy hiệu (Tag đầu trang)',
          value: c.hpRecBadge || 'CƠ HỘI NGHỀ NGHIỆP',
          placeholder: 'VD: CƠ HỘI NGHỀ NGHIỆP',
          icon: 'fa-solid fa-tag'
        }) + UiKit.input({
          id: 'hp_ed_rec_title',
          label: 'Tiêu đề trang',
          value: c.hpRecTitle || 'Gia Nhập Đội Ngũ Hương Vị Việt',
          placeholder: 'Gia Nhập Đội Ngũ',
          icon: 'fa-solid fa-heading'
        })
      }) + UiKit.editorBox({
        id: 'hp_ed_rec_desc',
        label: 'Mô tả giới thiệu môi trường làm việc',
        value: c.hpRecDesc || 'Môi trường làm việc văn minh, chế độ đãi ngộ vượt trội, lộ trình thăng tiến rộng mở và đồng nghiệp thân thiện luôn chào đón bạn.',
        rows: 3,
        helpText: 'Thông điệp chào đón ứng viên tiềm năng gia nhập nhà hàng.'
      }) + UiKit.grid({
        cols: 2,
        gap: 14,
        content: UiKit.input({
          id: 'hp_ed_rec_phone',
          label: 'Hotline tuyển dụng',
          value: c.hpRecPhone || c.phone || '0123 456 789',
          placeholder: '0123 456 789',
          icon: 'fa-solid fa-phone'
        }) + UiKit.input({
          id: 'hp_ed_rec_email',
          label: 'Email HR tiếp nhận CV',
          value: c.hpRecEmail || 'tuyendung@huongviviet.vn',
          placeholder: 'tuyendung@huongviviet.vn',
          icon: 'fa-solid fa-envelope'
        })
      })
    }) + UiKit.card({
      icon: 'fa-solid fa-heart',
      title: '4 Quyền Lợi Đãi Ngộ Cốt Lõi (#recruitment)',
      desc: '4 thẻ đãi ngộ thuyết phục ứng viên (Thu nhập, đào tạo, lộ trình thăng tiến, phúc lợi).',
      content: UiKit.grid({
        cols: 3,
        gap: 12,
        content: UiKit.input({
          id: 'hp_ed_rec_perks_badge',
          label: 'Huy hiệu khối',
          value: c.hpRecPerksBadge || 'QUYỀN LỢI ĐÃI NGỘ',
          icon: 'fa-solid fa-tag'
        }) + UiKit.input({
          id: 'hp_ed_rec_perks_title',
          label: 'Tiêu đề khối',
          value: c.hpRecPerksTitle || 'Vì Sao Bạn Sẽ Yêu Thích Làm Việc Tại Đây?',
          icon: 'fa-solid fa-heading'
        }) + UiKit.input({
          id: 'hp_ed_rec_perks_desc',
          label: 'Mô tả ngắn',
          value: c.hpRecPerksDesc || 'Chúng tôi coi trọng từng cá nhân và cam kết mang lại sự phát triển vững chắc nhất cho sự nghiệp của bạn.',
          icon: 'fa-solid fa-align-left'
        })
      }) + '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin-top:14px">' +
      recPerks.map((p, i) => UiKit.subCard({
        title: 'Đãi ngộ #' + (i + 1),
        badge: 'Phúc lợi',
        content: UiKit.input({
          id: 'hp_ed_rec_pk_title_' + i,
          label: 'Tiêu đề đãi ngộ',
          value: p.title,
          icon: 'fa-solid fa-heading'
        }) + UiKit.textarea({
          id: 'hp_ed_rec_pk_desc_' + i,
          label: 'Mô tả chi tiết',
          value: p.desc,
          rows: 2
        }) + UiKit.input({
          id: 'hp_ed_rec_pk_icon_' + i,
          label: 'FontAwesome Icon class',
          value: p.icon || 'fa-solid fa-heart',
          icon: 'fa-solid fa-icons'
        })
      })).join('') + '</div>'
    }) + UiKit.card({
      icon: 'fa-solid fa-user-plus',
      title: 'Danh Sách Vị Trí Việc Làm Đang Tuyển (#recruitment)',
      desc: 'Quản lý các vị trí tuyển dụng, bộ phận, mức lương, hình thức làm việc và yêu cầu.',
      headerRight: UiKit.button({
        text: 'Thêm vị trí việc làm',
        icon: 'fa-solid fa-plus',
        variant: 'primary',
        onclick: 'hpAddJobItem()'
      }),
      content: UiKit.grid({
        cols: 2,
        gap: 12,
        content: UiKit.input({
          id: 'hp_ed_rec_jobs_badge',
          label: 'Huy hiệu khối việc làm',
          value: c.hpRecJobsBadge || 'VỊ TRÍ ĐANG TUYỂN',
          icon: 'fa-solid fa-tag'
        }) + UiKit.input({
          id: 'hp_ed_rec_jobs_title',
          label: 'Tiêu đề khối việc làm',
          value: c.hpRecJobsTitle || 'Các Cơ Hội Việc Làm Đang Mở',
          icon: 'fa-solid fa-heading'
        })
      }) + '<div id="hp-ed-jobs-container" style="display:flex;flex-direction:column;gap:16px;margin-top:14px">' +
      renderHpEdJobsList() + '</div>'
    });
  }

  if (tab === 'social') {
    return UiKit.card({
      icon: 'fa-solid fa-share-nodes',
      title: 'Liên kết mạng xã hội & Nội dung chân trang (Footer)',
      desc: 'Cập nhật các kênh mạng xã hội chính thức, lời giới thiệu và thông tin bản quyền cuối website.',
      content: `
        ${UiKit.grid({
          cols: 2,
          gap: 14,
          content: `
            ${UiKit.input({
              id: 'hp_ed_soc_fb',
              label: 'Link Facebook',
              value: c.socialFb || '',
              placeholder: 'https://facebook.com/nhahang',
              icon: 'fa-brands fa-facebook'
            })}
            ${UiKit.input({
              id: 'hp_ed_soc_zalo',
              label: 'Link / Số Zalo',
              value: c.socialZalo || '',
              placeholder: 'https://zalo.me/0123456789',
              icon: 'fa-solid fa-comment'
            })}
          `
        })}
        ${UiKit.grid({
          cols: 2,
          gap: 14,
          content: `
            ${UiKit.input({
              id: 'hp_ed_soc_yt',
              label: 'Link YouTube',
              value: c.socialYoutube || '',
              placeholder: 'https://youtube.com/@nhahang',
              icon: 'fa-brands fa-youtube'
            })}
            ${UiKit.input({
              id: 'hp_ed_soc_tt',
              label: 'Link TikTok',
              value: c.socialTiktok || '',
              placeholder: 'https://tiktok.com/@nhahang',
              icon: 'fa-brands fa-tiktok'
            })}
          `
        })}
        ${UiKit.textarea({
          id: 'hp_ed_footerBio',
          label: 'Lời giới thiệu ngắn chân trang (Footer Bio)',
          value: c.hpFooterBio || 'Mang đến những món ăn ngon và trải nghiệm tuyệt vời nhất cho bạn.',
          rows: 2,
          placeholder: 'Mang đến những món ăn ngon và trải nghiệm tuyệt vời nhất cho bạn...',
          icon: 'fa-solid fa-feather'
        })}
        ${UiKit.input({
          id: 'hp_ed_copyright',
          label: 'Dòng chữ bản quyền chân trang',
          value: c.hpCopyright || ('© 2025 ' + (c.name || 'Hương Vị Việt') + '. All rights reserved.'),
          icon: 'fa-regular fa-copyright'
        })}
      `
    });
  }

  return '';
}


function isRestOpenNow(){
  try{
    const now = new Date();
    const cur = now.getHours() * 60 + now.getMinutes();
    const [oh, om] = (S.cfg.open || '08:00').split(':').map(Number);
    const [ch, cm] = (S.cfg.close || '23:00').split(':').map(Number);
    const oMin = (oh || 8) * 60 + (om || 0);
    const cMin = (ch || 23) * 60 + (cm || 0);
    return cur >= oMin && cur <= cMin;
  }catch(e){
    return true;
  }
}


function hpOpenAdminLogin(e){
  if (e) {
    if (e.preventDefault) e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
  }
  if (window.me) {
    const savedAdminPage = localStorage.getItem('nh_admin_page');
    const isValidAdminPage = (p) => {
      if (!p || p === 'home') return false;
      if (typeof NAV !== 'undefined' && NAV[p]) return NAV[p][1].split(',').includes(me.role);
      return ['shift', 'log', 'staff'].includes(p) && (me.role === 'admin' || me.role === 'manager');
    };
    if (savedAdminPage && isValidAdminPage(savedAdminPage === 'staff' ? 'attendance' : savedAdminPage)) {
      page = (savedAdminPage === 'staff' ? 'attendance' : savedAdminPage);
    } else {
      page = (can('admin', 'manager') || me.role === 'admin' || me.role === 'manager') ? 'overview' : (Object.keys(NAV).find(k=>k!='home'&&NAV[k][1].includes(me.role))||'pos');
    }
    try { localStorage.setItem('nh_in_admin', '1'); localStorage.setItem('nh_admin_page', page); } catch(_) {}
    render();
  } else {
    openLoginModal();
  }
}


function hpSetCat(c){
  hpCat = c;
  const list = document.getElementById('hp-menu-list');
  const tabs = document.getElementById('hp-cat-tabs');
  if (list && tabs){
    tabs.querySelectorAll('.hp-tab-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.cat === c);
    });
    list.innerHTML = hpRenderDishes();
  } else {
    render();
  }
}


function hpRenderDishes(){
  const av = (S.menu || []).filter(m => m.st !== 'hide');
  const filtered = hpCat === 'all' ? av : av.filter(m => m.cat === hpCat);
  if (!filtered.length){
    return `<div class="hp-empty-menu"><i class="fa-solid fa-utensils"></i><p>${hpLang === 'en' ? 'No dishes available in this category yet.' : 'Hiện chưa có món ăn trong danh mục này.'}</p></div>`;
  }
  const hotList = S.hot || [];
  return filtered.map((m, idx) => {
    const isHot = hotList.includes(m.id) || idx < 3;
    const catIcons = {
      'Món chính': 'fa-bowl-rice',
      'Khai vị': 'fa-plate-wheat',
      'Đồ uống': 'fa-mug-hot',
      'Tráng miệng': 'fa-ice-cream'
    };
    const icon = catIcons[m.cat] || 'fa-utensils';
    const isOut = m.st === 'out';
    return `<div class="hp-dish-card ${isOut ? 'out' : ''}">
      <div class="hp-dish-media">
        ${m.img ? `<img src="${imgSrc(m.img)}" alt="${esc(m.name)}" class="hp-dish-img" loading="lazy" decoding="async">` : `<div class="hp-dish-fallback"><i class="fa-solid ${icon}"></i></div>`}
        <div class="hp-dish-badges">
          ${isHot ? `<span class="hp-dish-tag hot"><i class="fa-solid fa-fire"></i> ${hpLang === 'en' ? 'Featured' : 'Món nổi bật'}</span>` : ''}
          ${isOut ? `<span class="hp-dish-tag out">${hpLang === 'en' ? 'Sold Out' : 'Tạm hết'}</span>` : ''}
        </div>
      </div>
      <div class="hp-dish-body">
        <div class="hp-dish-meta"><span class="hp-dish-cat">${esc(hpTranslateCat(m.cat))}</span><span class="hp-dish-area">${esc(m.area || (hpLang === 'en' ? 'Kitchen' : 'Bếp'))}</span></div>
        <h4 class="hp-dish-name">${esc(m.name)}</h4>
        <div class="hp-dish-foot">
          <div class="hp-dish-price">${money(m.price)}</div>
          <button type="button" class="hp-dish-btn" onclick="alert('${hpLang === 'en' ? 'Please scan the table QR code to order directly or inform our staff!' : 'Quý khách vui lòng quét mã QR tại bàn để gọi món trực tiếp vào bếp hoặc thông báo cho nhân viên phục vụ!' }')" title="${hpLang === 'en' ? 'Order guide' : 'Hướng dẫn gọi món'}"><i class="fa-solid fa-qrcode"></i> ${hpLang === 'en' ? 'Order' : 'Gọi món'}</button>
        </div>
      </div>
    </div>`;
  }).join('');
}


/* ===== Chính sách đặt cọc theo quy tắc đặt bàn ===== */
function hpGetDepositPolicy(guests, space = 'Bàn chung', date = '', isHoliday = false) {
  guests = parseInt(guests, 10) || 2;
  space = String(space || 'Bàn chung');
  date = String(date || '');

  // Kiểm tra Lễ Tết qua cờ, ngày hoặc từ khóa
  if (!isHoliday && date) {
    const md = date.slice(5);
    const holidays = ['01-01', '02-14', '03-08', '04-30', '05-01', '09-02', '09-03', '10-20', '12-24', '12-25', '12-31'];
    if (holidays.includes(md)) isHoliday = true;
  }

  const isEvent = /tiệc|sự kiện|event|liên hoan|sinh nhật/i.test(space);
  const isVip = /vip|phòng riêng/i.test(space);

  // 1. Đặt tiệc, sự kiện: Nên yêu cầu cọc
  if (isEvent) {
    return {
      level: 'required',
      badge: 'Nên yêu cầu cọc',
      label: 'Nên yêu cầu cọc',
      badgeClass: 'red',
      icon: 'fa-champagne-glasses',
      title: 'Đặt tiệc & sự kiện',
      desc: 'Cần chuẩn bị không gian tiệc riêng, trang trí và lên thực đơn bàn tiệc chu đáo.',
      amountFixed: '1.000.000đ – 3.000.000đ',
      amountPercent: '30% – 50% giá trị dự kiến',
      suggested: 1000000,
      note: 'Nhà hàng sẽ gửi thực đơn tiệc và thông báo rõ số tiền cọc trước khi xác nhận giữ chỗ.'
    };
  }

  // 2. Dịp Lễ, Tết: Nên yêu cầu cọc
  if (isHoliday) {
    return {
      level: 'required',
      badge: 'Nên yêu cầu cọc',
      label: 'Nên yêu cầu cọc',
      badgeClass: 'red',
      icon: 'fa-gift',
      title: 'Dịp Lễ, Tết cao điểm',
      desc: 'Ngày cao điểm lễ tết, nhà hàng cần giữ chỗ ưu tiên để đảm bảo có bàn đón tiếp Quý khách.',
      amountFixed: '500.000đ – 1.000.000đ',
      amountPercent: '20% – 30% giá trị dự kiến',
      suggested: 500000,
      note: 'Nhân viên sẽ liên hệ thông báo rõ mức tiền cọc cần chuyển trước khi chốt bàn.'
    };
  }

  // 3. Trên 15 khách: Nên yêu cầu cọc
  if (guests > 15) {
    return {
      level: 'required',
      badge: 'Nên yêu cầu cọc',
      label: 'Nên yêu cầu cọc',
      badgeClass: 'red',
      icon: 'fa-users-rectangle',
      title: `Đoàn đông (${guests} khách)`,
      desc: 'Đoàn từ trên 15 khách cần sắp xếp dãy bàn dài và nhân sự phục vụ riêng chu đáo.',
      amountFixed: '1.000.000đ – 2.000.000đ',
      amountPercent: '30% giá trị dự kiến',
      suggested: 1000000,
      note: 'Mức cọc là khoản cố định từ 1.000.000đ hoặc 30% dự kiến. Nhân viên sẽ thông báo rõ trước khi xác nhận.'
    };
  }

  // 4. Phòng VIP riêng: Có thể yêu cầu cọc
  if (isVip) {
    return {
      level: 'recommended',
      badge: 'Có thể yêu cầu cọc',
      label: 'Có thể yêu cầu cọc',
      badgeClass: 'orange',
      icon: 'fa-crown',
      title: 'Phòng VIP riêng tư',
      desc: 'Không gian riêng tư, sang trọng. Nhà hàng có thể yêu cầu cọc để giữ phòng.',
      amountFixed: '500.000đ',
      amountPercent: '20% giá trị dự kiến',
      suggested: 500000,
      note: 'Mức cọc cố định 500.000đ hoặc 20% dự tính. Nhân viên sẽ thông báo rõ trước khi xác nhận đặt phòng.'
    };
  }

  // 5. 9 - 15 khách: Có thể yêu cầu cọc
  if (guests >= 9 && guests <= 15) {
    return {
      level: 'recommended',
      badge: 'Có thể yêu cầu cọc',
      label: 'Có thể yêu cầu cọc',
      badgeClass: 'orange',
      icon: 'fa-users',
      title: `Nhóm 9 – 15 khách (${guests} người)`,
      desc: 'Nhóm đông cần giữ khu vực bàn liền kề và chuẩn bị chỗ ngồi chu đáo.',
      amountFixed: '300.000đ – 500.000đ',
      amountPercent: '20% giá trị dự kiến',
      suggested: 300000,
      note: 'Có thể yêu cầu cọc 300.000đ - 500.000đ hoặc 20% dự kiến. Nhân viên sẽ thông báo rõ trước khi chốt đơn.'
    };
  }

  // 6. 5 - 8 khách: Không cần cọc hoặc tùy thời điểm
  if (guests >= 5 && guests <= 8) {
    return {
      level: 'flexible',
      badge: 'Không cần cọc hoặc tùy thời điểm',
      label: 'Không cần cọc hoặc tùy thời điểm',
      badgeClass: 'yellow',
      icon: 'fa-user-group',
      title: `Nhóm 5 – 8 khách (${guests} người)`,
      desc: 'Ngày thường không cần cọc. Khung giờ cao điểm cuối tuần có thể linh hoạt yêu cầu cọc nhẹ.',
      amountFixed: '0đ (hoặc 200.000đ giờ cao điểm)',
      amountPercent: '10% – 15% (chỉ khi vào giờ cao điểm)',
      suggested: 0,
      note: 'Thông thường miễn phí đặt cọc. Nếu vào khung giờ cao điểm đặc biệt đông, nhân viên sẽ trao đổi rõ trước.'
    };
  }

  // 7. 1 - 4 khách: ko cần cọc
  return {
    level: 'none',
    badge: 'Không cần cọc',
    label: 'Không cần cọc',
    badgeClass: 'green',
    icon: 'fa-circle-check',
    title: `Nhóm 1 – 4 khách (${guests} người)`,
    desc: 'Hoàn toàn miễn phí đặt cọc! Nhà hàng giữ bàn ưu tiên trong 15 phút tính từ giờ hẹn.',
    amountFixed: '0đ (Miễn phí cọc)',
    amountPercent: '0%',
    suggested: 0,
    note: 'Miễn phí đặt cọc 100%. Quý khách không cần thanh toán bất kỳ khoản nào trước khi đến.'
  };
}


function hpUpdateDepositNotice() {
  const box = document.getElementById('hp-deposit-notice');
  if (!box) return;
  const guests = document.getElementById('hp-bk-guests')?.value || '2';
  const space = document.getElementById('hp-bk-space')?.value || 'Bàn chung';
  const date = document.getElementById('hp-bk-date')?.value || '';
  const isHoliday = !!document.getElementById('hp-bk-holiday')?.checked;

  const p = hpGetDepositPolicy(guests, space, date, isHoliday);

  box.className = 'hp-res-deposit-box lvl-' + p.level;
  box.innerHTML = `
    <div class="hp-dp-top">
      <span class="hp-dp-title"><i class="fa-solid ${p.icon}"></i> ${esc(p.title)}</span>
      <span class="hp-dp-badge ${p.badgeClass}" style="background:transparent!important;color:#ef4444!important;font-size:13px!important;font-weight:700!important;padding:0!important;border:none!important;box-shadow:none!important;white-space:nowrap!important;text-transform:uppercase!important">${esc(p.badge)}</span>
    </div>
    <div style="font-size:12px;color:rgba(255,255,255,0.85);margin-bottom:6px">${esc(p.desc)}</div>
    <div class="hp-dp-pills">
      <div class="hp-dp-pill"><i class="fa-solid fa-money-bill-wave"></i> Cố định: <b>${esc(p.amountFixed)}</b></div>
      <div class="hp-dp-pill"><i class="fa-solid fa-percent"></i> Hoặc theo % dự kiến: <b>${esc(p.amountPercent)}</b></div>
    </div>
    <div class="hp-dp-note">
      <i class="fa-solid fa-circle-info"></i>
      <span><b>Thông báo rõ trước khi xác nhận:</b> ${esc(p.note)}</span>
    </div>
  `;
}


async function hpBookTable(e){
  if (e && e.preventDefault) e.preventDefault();
  const nameInput = $('#hp-bk-name');
  const phoneInput = $('#hp-bk-phone');
  const guestsInput = $('#hp-bk-guests');
  const dateInput = $('#hp-bk-date');
  const timeInput = $('#hp-bk-time');
  const spaceInput = $('#hp-bk-space');
  const holidayInput = $('#hp-bk-holiday');
  const noteInput = $('#hp-bk-note');
  const submitBtn = document.querySelector('.hp-btn-res-submit');

  const name = (nameInput?.value || '').trim();
  const phone = (phoneInput?.value || '').trim();
  const guests = guestsInput?.value || '2';
  const date = dateInput?.value || ymd(Date.now());
  const time = timeInput?.value || '18:30';
  const space = spaceInput?.value || 'Bàn chung';
  const isHoliday = !!holidayInput?.checked;
  const note = (noteInput?.value || '').trim();

  if (!name) return alert('Quý khách vui lòng nhập Họ và tên.');
  if (!phone || !/^[0-9+() -]{9,15}$/.test(phone)) return alert('Quý khách vui lòng nhập số điện thoại hợp lệ (9 - 15 chữ số) để nhà hàng liên hệ xác nhận.');
  if (!date) return alert('Quý khách vui lòng chọn ngày đặt bàn.');
  if (!time) return alert('Quý khách vui lòng chọn giờ đến.');

  const policy = hpGetDepositPolicy(guests, space, date, isHoliday);

  const oldBtnHtml = submitBtn ? submitBtn.innerHTML : 'Đặt bàn ngay';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang gửi yêu cầu...';
  }

  try {
    const res = await fetch('/api/reservation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone, guests, date, time, space, isHoliday, note })
    });
    const data = await res.json().catch(() => ({}));

    if (res.ok && data.success) {
      const resId = data.id || 'DB';
      dlg(`<div class="hp-book-success">
        <div class="hp-bs-icon"><i class="fa-solid fa-circle-check"></i></div>
        <h3 style="margin:8px 0;color:var(--pri)">Đặt Bàn Thành Công!</h3>
        <p style="margin:0 0 14px;color:var(--fg);font-size:14px">Mã đặt bàn: <b style="color:var(--hp-gold,#b8863b);font-size:16px">${esc(resId)}</b><br>Cảm ơn Quý khách <b>${esc(name)}</b> đã lựa chọn <b>${esc(S.cfg.name)}</b>.</p>
        
        <div class="hp-bs-details">
          <div class="hp-bs-row"><span><i class="fa-solid fa-users"></i> Số lượng khách:</span><b>${esc(guests)} người</b></div>
          <div class="hp-bs-row"><span><i class="fa-solid fa-calendar-day"></i> Ngày đến:</span><b>${dmy(date)}</b></div>
          <div class="hp-bs-row"><span><i class="fa-solid fa-clock"></i> Giờ đến:</span><b>${esc(time)}</b></div>
          <div class="hp-bs-row"><span><i class="fa-solid fa-chair"></i> Khu vực:</span><b>${esc(space)}</b></div>
          <div class="hp-bs-row"><span><i class="fa-solid fa-phone"></i> Điện thoại:</span><b>${esc(phone)}</b></div>
          ${isHoliday ? '<div class="hp-bs-row"><span><i class="fa-solid fa-gift"></i> Thời điểm:</span><b>Dịp Lễ, Tết cao điểm</b></div>' : ''}
          ${note ? `<div class="hp-bs-row"><span><i class="fa-solid fa-note-sticky"></i> Ghi chú:</span><em>${esc(note)}</em></div>` : ''}
        </div>

        <!-- Thông báo chính sách tiền cọc rõ ràng trước khi nhận đơn -->
        <div style="background:#fffcf7;border:1px solid #ebd8c0;border-radius:10px;padding:12px;margin:12px 0;text-align:left">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:8px;flex-wrap:wrap">
            <span style="font-size:12px;font-weight:700;color:#786650"><i class="fa-solid fa-shield-halved"></i> CHÍNH SÁCH TIỀN CỌC</span>
            <span class="hp-dp-badge ${policy.badgeClass}" style="background:transparent!important;color:#ef4444!important;font-size:13px!important;font-weight:700!important;padding:0!important;border:none!important;box-shadow:none!important;white-space:nowrap!important;text-transform:uppercase!important">${esc(policy.badge)}</span>
          </div>
          <div style="font-weight:700;color:#231d17;font-size:13.5px;margin-bottom:4px"><i class="fa-solid ${policy.icon}"></i> ${esc(policy.title)}</div>
          <div style="font-size:12px;color:#554838;margin-bottom:8px">${esc(policy.desc)}</div>
          <div style="background:#ffffff;border:1px solid #e7ded0;border-radius:8px;padding:8px 10px;font-size:12px;color:#231d17">
            <div style="margin-bottom:3px">• <b>Mức cọc cố định:</b> <span style="color:#b8863b;font-weight:700">${esc(policy.amountFixed)}</span></div>
            <div>• <b>Hoặc phần trăm dự kiến:</b> <span style="color:#b8863b;font-weight:700">${esc(policy.amountPercent)}</span></div>
          </div>
          <div style="font-size:11.5px;color:#856404;margin-top:7px;display:flex;align-items:flex-start;gap:6px">
            <i class="fa-solid fa-circle-exclamation" style="margin-top:2px;flex-shrink:0"></i>
            <span>${esc(policy.note)}</span>
          </div>
        </div>

        <div class="hp-bs-alert"><i class="fa-solid fa-headset"></i> Yêu cầu đặt bàn đã lưu vào máy chủ nhà hàng. Nhân viên sẽ gọi điện xác nhận trong vòng 5-10 phút.</div>
        <button class="p" style="width:100%;padding:12px;font-size:15px;margin-top:14px;border-radius:10px" onclick="dx()">Đã hiểu & Đóng</button>
      </div>`);

      if (nameInput) nameInput.value = '';
      if (phoneInput) phoneInput.value = '';
      if (noteInput) noteInput.value = '';
      if (typeof toast === 'function') toast('Đặt bàn thành công! Mã: ' + resId, 'ok');
    } else {
      alert(data.error || 'Không thể gửi yêu cầu đặt bàn lúc này. Quý khách vui lòng gọi hotline để được phục vụ.');
    }
  } catch (_) {
    alert('Không thể kết nối đến máy chủ nhà hàng, vui lòng thử lại sau hoặc gọi hotline.');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = oldBtnHtml;
    }
  }
}


async function hpSubscribe(e) {
  if (e && e.preventDefault) e.preventDefault();
  const input = document.getElementById('hp-sub-email');
  const btn = document.getElementById('hp-sub-btn');
  const email = (input?.value || '').trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return alert('Quý khách vui lòng nhập địa chỉ email hợp lệ.');
  }

  const oldBtnHtml = btn ? btn.innerHTML : 'Đăng ký';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
  }

  try {
    const res = await fetch('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success) {
      alert(data.message || 'Cảm ơn Quý khách đã đăng ký nhận thông tin ưu đãi!');
      if (input) input.value = '';
    } else {
      alert(data.error || 'Không thể đăng ký nhận tin lúc này, vui lòng thử lại sau.');
    }
  } catch (_) {
    alert('Lỗi kết nối máy chủ, vui lòng thử lại sau.');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = oldBtnHtml;
    }
  }
}


function getDefaultBanners() {
  return [
    {
      id: 'bn_1',
      tag: '— Hương Vị Việt —',
      title: 'Tinh Hoa\nẨm Thực Việt',
      sub: 'Khám phá hương vị truyền thống trong không gian sang trọng, ấm cúng và hiện đại.',
      img: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=1600&auto=format&fit=crop&q=85',
      btn: 'Đặt bàn ngay',
      link: '#booking'
    },
    {
      id: 'bn_2',
      tag: '— Hương Vị Việt —',
      title: 'Không Gian\nSang Trọng & Ấm Cúng',
      sub: 'Điểm hẹn lý tưởng cho sum họp gia đình, hẹn hò lãng mạn và tiệc chiêu đãi đối tác quan trọng.',
      img: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1600&auto=format&fit=crop&q=85',
      btn: 'Xem không gian',
      link: '#services'
    },
    {
      id: 'bn_3',
      tag: '— Hương Vị Việt —',
      title: 'Ẩm Thực\nĐặc Sắc Việt Nam',
      sub: 'Thưởng thức những tuyệt tác ẩm thực đậm đà bản sắc Việt được chế biến từ nguồn nguyên liệu tươi sạch mỗi ngày.',
      img: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1600&auto=format&fit=crop&q=85',
      btn: 'Xem thực đơn',
      link: '#menu'
    }
  ];
}


function getHpBanners() {
  if (S.cfg && Array.isArray(S.cfg.banners) && S.cfg.banners.length > 0) {
    return S.cfg.banners;
  }
  return getDefaultBanners();
}


function hpSlideItemHtml(b, realIndex, isClone) {
  const isEn = (hpLang === 'en');
  const enB = isEn ? (HP_EN_BANNERS[b.id] || {
    tag: '— Huong Vi Viet —',
    title: 'Essence of\nVietnamese Cuisine',
    sub: 'Discover authentic traditional flavors in an elegant, cozy, and contemporary setting.'
  }) : null;

  const slideTag = enB ? enB.tag : (b.tag || '— Hương Vị Việt —');
  const slideTitle = enB ? enB.title : (b.title || 'Tinh Hoa\nẨm Thực Việt');
  const slideSub = enB ? enB.sub : (b.sub || 'Khám phá hương vị truyền thống trong không gian sang trọng, ấm cúng và hiện đại.');
  const btnBook = hpT('bookTableBtn', 'Đặt bàn');
  const btnMenu = hpT('exploreMenu', 'Xem thực đơn');

  return `
    <div class="hp-slide ${!isClone && realIndex === hpSliderIdx ? 'active' : ''}${isClone ? ' hp-slide-clone' : ''}" data-real-index="${realIndex}" ${isClone ? 'data-clone="1"' : ''} style="${b.img ? `background-image:${imageCss(b.img)};` : ''}${hpSafeBannerBg(b.bg) ? `background:${hpSafeBannerBg(b.bg)};` : ''}" onclick="hpSlideClick(${esc(JSON.stringify(hpSafeBannerLink(b.link || '#menu')))})">
      <div class="hp-slide-overlay"></div>
      <div class="hp-slide-inner">
        <div class="hp-slide-content">
          <span class="hp-slide-curved-tag">${esc(slideTag)}</span>
          <h1 class="hp-slide-title">${esc(slideTitle).replace(/\n/g, '<br>')}</h1>
          <p class="hp-slide-sub">${esc(slideSub)}</p>
          <div class="hp-slide-actions" onclick="event.stopPropagation()">
            <a href="#booking" class="hp-btn-hero-primary" onclick="hpNavTo('booking', event)"><i class="fa-solid fa-utensils"></i> ${esc(btnBook)} <i class="fa-solid fa-arrow-right"></i></a>
            <a href="#menu" class="hp-btn-hero-secondary" onclick="hpNavTo('menu', event)"><i class="fa-solid fa-play" style="font-size:11px"></i> ${esc(btnMenu)}</a>
          </div>
        </div>
      </div>
    </div>
  `;
}


function hpUpdateSliderUI(idx) {
  const dots = document.querySelectorAll('.hp-slider-dot');
  dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  const track = document.getElementById('hp-slider-track');
  if (track) {
    const slides = track.querySelectorAll('.hp-slide');
    slides.forEach(sl => {
      const realIdx = parseInt(sl.getAttribute('data-real-index'), 10);
      const isClone = sl.hasAttribute('data-clone');
      sl.classList.toggle('active', !isClone && realIdx === idx);
    });
  }
}


function hpResetTimer() {
  if (hpSliderTimer) {
    clearInterval(hpSliderTimer);
    hpSliderTimer = null;
  }
  if (!hpSliderPaused) {
    hpSliderTimer = setInterval(hpSliderNext, 3500);
  }
}


function hpSliderGo(targetRealIdx) {
  const banners = getHpBanners();
  const N = banners.length;
  if (N <= 1) return;
  if (targetRealIdx === hpSliderIdx) return;
  if (hpIsTransitioning) return;

  const track = document.getElementById('hp-slider-track');
  if (!track) return;

  if (hpSliderIdx === N - 1 && targetRealIdx === 0) {
    hpSliderNext();
    return;
  }
  if (hpSliderIdx === 0 && targetRealIdx === N - 1) {
    hpSliderPrev();
    return;
  }

  hpIsTransitioning = true;
  hpSliderIdx = targetRealIdx;
  hpVisualIdx = targetRealIdx + 1;
  hpUpdateSliderUI(hpSliderIdx);

  track.style.transition = 'transform .75s cubic-bezier(.25,1,.5,1)';
  track.style.transform = `translateX(-${hpVisualIdx * 100}%)`;

  const onEnd = () => {
    if (hpTransitionTimer) { clearTimeout(hpTransitionTimer); hpTransitionTimer = null; }
    track.removeEventListener('transitionend', onEnd);
    hpIsTransitioning = false;
  };
  track.addEventListener('transitionend', onEnd, { once: true });
  hpTransitionTimer = setTimeout(onEnd, 850);

  hpResetTimer();
}


function hpSliderNext() {
  const banners = getHpBanners();
  const N = banners.length;
  if (N <= 1) return;
  if (hpIsTransitioning) return;

  const track = document.getElementById('hp-slider-track');
  if (!track) return;

  hpIsTransitioning = true;
  hpVisualIdx++;

  if (hpVisualIdx >= N + 1) {
    hpSliderIdx = 0;
  } else {
    hpSliderIdx = hpVisualIdx - 1;
  }
  hpUpdateSliderUI(hpSliderIdx);

  track.style.transition = 'transform .75s cubic-bezier(.25,1,.5,1)';
  track.style.transform = `translateX(-${hpVisualIdx * 100}%)`;

  const onEnd = () => {
    if (hpTransitionTimer) { clearTimeout(hpTransitionTimer); hpTransitionTimer = null; }
    track.removeEventListener('transitionend', onEnd);
    if (hpVisualIdx >= N + 1) {
      hpVisualIdx = 1;
      track.style.transition = 'none';
      track.style.transform = `translateX(-${hpVisualIdx * 100}%)`;
      track.offsetHeight;
    }
    hpIsTransitioning = false;
  };

  track.addEventListener('transitionend', onEnd, { once: true });
  hpTransitionTimer = setTimeout(onEnd, 850);

  hpResetTimer();
}


function hpSliderPrev() {
  const banners = getHpBanners();
  const N = banners.length;
  if (N <= 1) return;
  if (hpIsTransitioning) return;

  const track = document.getElementById('hp-slider-track');
  if (!track) return;

  hpIsTransitioning = true;
  hpVisualIdx--;

  if (hpVisualIdx <= 0) {
    hpSliderIdx = N - 1;
  } else {
    hpSliderIdx = hpVisualIdx - 1;
  }
  hpUpdateSliderUI(hpSliderIdx);

  track.style.transition = 'transform .75s cubic-bezier(.25,1,.5,1)';
  track.style.transform = `translateX(-${hpVisualIdx * 100}%)`;

  const onEnd = () => {
    if (hpTransitionTimer) { clearTimeout(hpTransitionTimer); hpTransitionTimer = null; }
    track.removeEventListener('transitionend', onEnd);
    if (hpVisualIdx <= 0) {
      hpVisualIdx = N;
      track.style.transition = 'none';
      track.style.transform = `translateX(-${hpVisualIdx * 100}%)`;
      track.offsetHeight;
    }
    hpIsTransitioning = false;
  };

  track.addEventListener('transitionend', onEnd, { once: true });
  hpTransitionTimer = setTimeout(onEnd, 850);

  hpResetTimer();
}


function hpSliderPause() {
  hpSliderPaused = true;
  if (hpSliderTimer) {
    clearInterval(hpSliderTimer);
    hpSliderTimer = null;
  }
}


function hpSliderResume() {
  hpSliderPaused = false;
  if (!hpSliderTimer) {
    hpSliderTimer = setInterval(hpSliderNext, 3500);
  }
}


function hpSafeBannerLink(value) {
  const link = String(value || '').trim();
  if (/^#[a-zA-Z0-9_-]+$/.test(link)) return link;
  try {
    const parsed = new URL(link);
    if ((parsed.protocol === 'https:' || parsed.protocol === 'http:') && parsed.hostname && !parsed.username && !parsed.password) return parsed.href;
  } catch (_) {}
  return '';
}

function hpSafeBannerBg(value) {
  const color = String(value || '').trim();
  if (/^#[0-9a-f]{3,8}$/i.test(color)) return color;
  if (/^(?:rgba?|hsla?)\([0-9.% ,/+\-]+\)$/i.test(color)) return color;
  if (/^(?:transparent|black|white|red|green|blue|gold|orange|purple|navy|teal)$/i.test(color)) return color;
  return '';
}

function hpSlideClick(link) {
  const safeLink = hpSafeBannerLink(link);
  if (!safeLink) return;
  if (safeLink.startsWith('#')) {
    hpNavTo(safeLink);
  } else {
    window.open(safeLink, '_blank', 'noopener,noreferrer');
  }
}


function hpSliderInit() {
  const track = document.getElementById('hp-slider-track');
  if (!track) return;

  const banners = getHpBanners();
  const N = banners.length;

  if (hpSliderTimer) clearInterval(hpSliderTimer);
  if (hpTransitionTimer) clearTimeout(hpTransitionTimer);
  hpIsTransitioning = false;
  hpSliderPaused = false;

  if (N <= 1) {
    track.style.transition = 'none';
    track.style.transform = 'translateX(0%)';
    return;
  }

  if (hpSliderIdx < 0 || hpSliderIdx >= N) hpSliderIdx = 0;
  hpVisualIdx = hpSliderIdx + 1;

  track.style.transition = 'none';
  track.style.transform = `translateX(-${hpVisualIdx * 100}%)`;
  track.offsetHeight;
  track.style.transition = 'transform .75s cubic-bezier(.25,1,.5,1)';

  hpUpdateSliderUI(hpSliderIdx);

  hpSliderTimer = setInterval(hpSliderNext, 3500);

  const wrap = document.getElementById('hp-slider-wrap');
  if (wrap && !wrap.dataset.sliderBound) {
    wrap.dataset.sliderBound = '1';
    wrap.addEventListener('mouseenter', hpSliderPause);
    wrap.addEventListener('mouseleave', hpSliderResume);

    let touchStartX = 0;
    let touchEndX = 0;
    wrap.addEventListener('touchstart', e => {
      if (e.changedTouches && e.changedTouches[0]) {
        touchStartX = e.changedTouches[0].screenX;
      }
    }, { passive: true });
    wrap.addEventListener('touchend', e => {
      if (e.changedTouches && e.changedTouches[0]) {
        touchEndX = e.changedTouches[0].screenX;
        if (touchStartX - touchEndX > 45) {
          hpSliderNext();
        } else if (touchEndX - touchStartX > 45) {
          hpSliderPrev();
        }
      }
    }, { passive: true });
  }
}


function pickBannerImg(el) {
  if (!el.files || !el.files[0]) return;
  rz(el.files[0], 'image/jpeg', 1280, d => {
    tmpBannerImg = d;
    const prev = $('#bn-prev');
    if (prev) {
      prev.style.backgroundImage = imageCss(d);
      prev.innerHTML = '';
    }
  });
}


function toggleBannerAdminCollapse() {
  window.bannerAdminCollapsed = !window.bannerAdminCollapsed;
  const list = document.getElementById('hp-banner-list-container');
  const btn = document.getElementById('btn-toggle-banners');
  if (list) {
    list.style.display = window.bannerAdminCollapsed ? 'none' : 'flex';
  }
  if (btn) {
    btn.innerHTML = `<i class="fa-solid ${window.bannerAdminCollapsed ? 'fa-chevron-down' : 'fa-chevron-up'}"></i>`;
    btn.title = window.bannerAdminCollapsed ? 'Mở rộng danh sách slide' : 'Thu gọn danh sách slide';
  }
}


function renderBannerAdminList() {
  const banners = (S.cfg && Array.isArray(S.cfg.banners) && S.cfg.banners.length) ? S.cfg.banners : getDefaultBanners();
  const isCustom = !!(S.cfg && Array.isArray(S.cfg.banners) && S.cfg.banners.length);
  if (!banners.length) {
    return '<p class="mut" style="padding:10px 0;font-size:13px">Chưa có banner nào. Bấm "+ Thêm Slide" để tạo banner mới.</p>';
  }
  return banners.map((b, i) => `
    <div class="hp-bitem-card" style="display:flex;gap:10px;align-items:center;background:var(--bg);border:1px solid var(--bd);border-radius:12px;padding:9px 12px;min-width:0;max-width:100%;box-sizing:border-box;flex-wrap:wrap">
      <div class="hp-bitem-thumb" style="width:84px;height:52px;border-radius:8px;background-size:cover;background-position:center;background-color:#1e293b;flex-shrink:0;${b.img ? `background-image:${imageCss(b.img)};` : ''}border:1px solid var(--bd);display:flex;align-items:center;justify-content:center;color:#fff;font-size:15px">
        ${!b.img ? '<i class="fa-solid fa-image" style="opacity:.6"></i>' : ''}
      </div>
      <div style="flex:1 1 120px;min-width:0;overflow:hidden">
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:2px;flex-wrap:wrap">
          <span style="font-size:11px;font-weight:700;padding:2px 7px;border-radius:999px;background:color-mix(in srgb,var(--w) 18%,var(--card));color:var(--w);flex-shrink:0">${esc(b.tag || 'Slide ' + (i + 1))}</span>
          <b style="font-size:13px;color:var(--fg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${esc(b.title || '')}">${esc(b.title || 'Slide không tên')}</b>
          ${!isCustom ? '<span style="font-size:10.5px;color:var(--mut);font-style:italic;white-space:nowrap">(Mặc định)</span>' : ''}
        </div>
        <div style="font-size:11.5px;color:var(--mut);line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${esc(b.sub || b.desc || '')}">${esc(b.sub || b.desc || 'Chưa có mô tả')}</div>
        <div style="font-size:11px;color:var(--w);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><i class="fa-solid fa-link"></i> Nút: <b>${esc(b.btn || 'Xem')}</b> (${esc(b.link || '#menu')})</div>
      </div>
      <div style="display:flex;gap:4px;align-items:center;margin-left:auto;flex-shrink:0">
        <button type="button" class="ib" title="Chuyển lên" onclick="moveBanner(${i}, -1)" ${i === 0 ? 'disabled style="opacity:.4"' : ''} style="width:28px;height:28px;padding:0;min-height:0;font-size:11.5px"><i class="fa-solid fa-arrow-up"></i></button>
        <button type="button" class="ib" title="Chuyển xuống" onclick="moveBanner(${i}, 1)" ${i === banners.length - 1 ? 'disabled style="opacity:.4"' : ''} style="width:28px;height:28px;padding:0;min-height:0;font-size:11.5px"><i class="fa-solid fa-arrow-down"></i></button>
        <button type="button" class="ib" title="Chỉnh sửa slide này" style="width:28px;height:28px;padding:0;min-height:0;font-size:11.5px" onclick="openBannerModal(${i})"><i class="fa-solid fa-pen"></i></button>
        <button type="button" class="ib x" title="Xóa slide này" style="width:28px;height:28px;padding:0;min-height:0;font-size:11.5px" onclick="delBanner(${i})"><i class="fa-solid fa-trash-can"></i></button>
      </div>
    </div>
  `).join('');
}


function openBannerModal(idx = null) {
  const banners = (S.cfg && Array.isArray(S.cfg.banners) && S.cfg.banners.length) ? S.cfg.banners : getDefaultBanners();
  const isEdit = idx !== null && banners[idx];
  const cur = isEdit ? banners[idx] : { tag: 'MÓN NGON MỚI', title: '', sub: '', btn: 'Xem thực đơn', link: '#menu', img: '' };
  tmpBannerImg = cur.img || '';

  dlg(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;border-bottom:1px solid var(--bd);padding-bottom:10px">
      <h3 style="margin:0;font-size:18px;display:flex;align-items:center;gap:8px"><i class="fa-solid fa-images" style="color:var(--w)"></i> ${isEdit ? 'Chỉnh sửa Banner Slide' : 'Thêm Banner Slide mới'}</h3>
      <button type="button" class="ib x" onclick="dx()" title="Đóng"><i class="fa-solid fa-xmark"></i></button>
    </div>

    ${UiKit.field({
      label: 'Hình ảnh Banner Slide (*)',
      icon: 'fa-solid fa-image',
      hint: 'Khuyên dùng ảnh ngang tỷ lệ 16:9 hoặc 21:9 (kích thước tối ưu 1280x540px hoặc lớn hơn). Hệ thống tự động nén tối ưu hiển thị nhanh.',
      required: true,
      controlHtml: `
        <div style="width:100%;display:flex;flex-direction:column;gap:10px">
          <div id="bn-prev" style="width:100%;height:220px;border-radius:12px;background:#1e293b;background-size:cover;background-position:center;border:1px dashed var(--bd);display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;${tmpBannerImg ? `background-image:${imageCss(tmpBannerImg)};` : ''}">
            ${!tmpBannerImg ? '<span class="mut" style="font-size:13px"><i class="fa-solid fa-cloud-arrow-up"></i> Chưa có ảnh · Bấm nút dưới để tải ảnh lên</span>' : ''}
          </div>
          <div class="uikit-img-actions">
            <button type="button" class="uikit-btn uikit-btn-upload" onclick="$('#bnf').click()"><i class="fa-solid fa-cloud-arrow-up"></i> Tải ảnh từ máy tính</button>
            <input id="bnf" type="file" accept="image/png,image/jpeg,image/webp" hidden onchange="pickBannerImg(this)">
            <button type="button" class="uikit-btn uikit-btn-clear" onclick="tmpBannerImg='';$('#bn-prev').style.backgroundImage='none';$('#bn-prev').innerHTML='<span class=mut style=font-size:13px><i class=\\'fa-solid fa-cloud-arrow-up\\'></i> Chưa có ảnh · Bấm nút dưới để tải ảnh lên</span>'"><i class="fa-solid fa-trash-can"></i> Xóa ảnh</button>
          </div>
        </div>
      `
    })}

    ${UiKit.grid({
      cols: 2,
      gap: 14,
      content: UiKit.input({
        id: 'bn-tag',
        label: 'Huy hiệu / Tag',
        value: cur.tag || '',
        placeholder: 'VD: Món Ngon Tinh Hoa',
        icon: 'fa-solid fa-tag'
      }) + UiKit.input({
        id: 'bn-btn',
        label: 'Chữ trên nút bấm',
        value: cur.btn || 'Xem thực đơn',
        placeholder: 'VD: Xem thực đơn, Đặt bàn ngay',
        icon: 'fa-solid fa-arrow-pointer'
      })
    })}

    ${UiKit.input({
      id: 'bn-title',
      label: 'Tiêu đề nổi bật (*)',
      value: cur.title || '',
      placeholder: 'VD: Hương Vị Ẩm Thực Tinh Hoa',
      icon: 'fa-solid fa-heading',
      required: true
    })}

    ${UiKit.textarea({
      id: 'bn-sub',
      label: 'Mô tả ngắn / Lời dẫn',
      value: cur.sub || cur.desc || '',
      placeholder: 'VD: Thưởng thức những tuyệt tác ẩm thực tinh tế mỗi ngày...',
      icon: 'fa-solid fa-align-left',
      rows: 2
    })}

    ${UiKit.grid({
      cols: 2,
      gap: 14,
      content: UiKit.field({
        label: 'Đích liên kết mẫu',
        icon: 'fa-solid fa-compass',
        controlHtml: `
          <select id="bn-link-sel" class="uikit-select" onchange="if(this.value!=='custom')$('#bn-link').value=this.value">
            <option value="#menu" ${cur.link === '#menu' ? 'selected' : ''}>Xem thực đơn (#menu)</option>
            <option value="#booking" ${cur.link === '#booking' ? 'selected' : ''}>Đặt bàn trực tuyến (#booking)</option>
            <option value="#space" ${cur.link === '#space' ? 'selected' : ''}>Không gian nhà hàng (#space)</option>
            <option value="#about" ${cur.link === '#about' ? 'selected' : ''}>Về chúng tôi (#about)</option>
            <option value="#hours" ${cur.link === '#hours' ? 'selected' : ''}>Giờ mở cửa & Liên hệ (#hours)</option>
            <option value="custom" ${cur.link && !cur.link.startsWith('#') ? 'selected' : ''}>Liên kết tùy chỉnh...</option>
          </select>
        `
      }) + UiKit.input({
        id: 'bn-link',
        label: 'URL liên kết chi tiết',
        value: cur.link || '#menu',
        placeholder: '#menu hoặc liên kết web',
        icon: 'fa-solid fa-link'
      })
    })}

    <div style="display:flex;justify-content:flex-end;gap:10px;border-top:1px solid var(--bd);padding-top:14px;margin-top:14px">
      ${UiKit.button({
        text: 'Hủy bỏ',
        variant: 'secondary',
        onclick: 'dx()'
      })}
      ${UiKit.button({
        text: 'Lưu Slide',
        icon: 'fa-solid fa-floppy-disk',
        variant: 'primary',
        onclick: `saveBannerSlide(${idx !== null ? idx : 'null'})`
      })}
    </div>
  `, 'min(866px, 96vw)');

  const bx = $('#dlg>.box');
  if (bx) {
    bx.style.width = 'min(866px, 96vw)';
    bx.style.maxHeight = '92vh';
    bx.style.overflowY = 'auto';
  }
}


function saveBannerSlide(idx) {
  const title = ($('#bn-title') ? $('#bn-title').value.trim() : '');
  if (!title) {
    alert('Vui lòng nhập tiêu đề cho Banner Slide.');
    $('#bn-title')?.focus();
    return;
  }
  const tag = ($('#bn-tag') ? $('#bn-tag').value.trim() : '');
  const sub = ($('#bn-sub') ? $('#bn-sub').value.trim() : '');
  const btn = ($('#bn-btn') ? $('#bn-btn').value.trim() : 'Xem thực đơn');
  const rawLink = ($('#bn-link') ? $('#bn-link').value.trim() : '#menu');
  const link = hpSafeBannerLink(rawLink);
  if (!link) { alert('Liên kết banner chỉ được dùng neo nội bộ (#menu) hoặc URL HTTP/HTTPS hợp lệ.'); return; }

  if (!Array.isArray(S.cfg.banners) || !S.cfg.banners.length) {
    S.cfg.banners = JSON.parse(JSON.stringify(getDefaultBanners()));
  }

  const slide = {
    id: idx !== null && S.cfg.banners[idx] && S.cfg.banners[idx].id ? S.cfg.banners[idx].id : ('bn_' + Date.now()),
    img: tmpBannerImg || '',
    tag,
    title,
    sub,
    btn,
    link
  };

  if (idx !== null && idx >= 0 && idx < S.cfg.banners.length) {
    S.cfg.banners[idx] = slide;
  } else {
    S.cfg.banners.push(slide);
  }

  save();
  dx();
  render();
  alert('Đã lưu Banner Slide thành công!');
}


function delBanner(idx) {
  if (!Array.isArray(S.cfg.banners) || !S.cfg.banners.length) {
    S.cfg.banners = JSON.parse(JSON.stringify(getDefaultBanners()));
  }
  if (!confirm('Bạn có chắc chắn muốn xóa Banner Slide này?')) return;
  S.cfg.banners.splice(idx, 1);
  save();
  render();
}


function moveBanner(idx, dir) {
  if (!Array.isArray(S.cfg.banners) || !S.cfg.banners.length) {
    S.cfg.banners = JSON.parse(JSON.stringify(getDefaultBanners()));
  }
  const target = idx + dir;
  if (target < 0 || target >= S.cfg.banners.length) return;
  const temp = S.cfg.banners[idx];
  S.cfg.banners[idx] = S.cfg.banners[target];
  S.cfg.banners[target] = temp;
  save();
  render();
}


function resetDefaultBanners() {
  if (!confirm('Bạn có muốn khôi phục lại bộ 3 Banner Slide mặc định được thiết kế sẵn không?')) return;
  S.cfg.banners = JSON.parse(JSON.stringify(getDefaultBanners()));
  save();
  render();
  alert('Đã khôi phục bộ Banner Slide mặc định!');
}


function openSubscribersModal() {
  const subs = Array.isArray(S.subscribers) ? S.subscribers : [];
  window.PG.subs = 0;
  dlg(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;border-bottom:1px solid var(--bd);padding-bottom:10px">
      <h3 style="margin:0;font-size:18px"><i class="fa-solid fa-envelope-open-text" style="color:var(--hp-gold,#b8863b)"></i> Danh sách khách đăng ký nhận ưu đãi (<span id="sub-modal-count">${subs.length}</span>)</h3>
      <button class="ib x" onclick="dx()" title="Đóng"><i class="fa-solid fa-xmark"></i></button>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;flex-wrap:wrap">
      <div style="position:relative;flex:1 1 240px;min-width:180px">
        <input id="sub-q" placeholder="Tìm theo địa chỉ email..." value="${esc(subSearchQ)}" oninput="subSearchQ=this.value;PG.subs=0;renderSubTable()" class="uikit-input" style="width:100%;box-sizing:border-box">
      </div>
      <div class="sub-modal-acts" style="display:flex;gap:8px;flex-wrap:wrap">
        ${UiKit.button({
          text: 'Sao chép toàn bộ email',
          icon: 'fa-solid fa-copy',
          variant: 'secondary',
          onclick: 'copyAllSubEmails()'
        })}
        ${UiKit.button({
          text: 'Xuất file Excel / CSV',
          icon: 'fa-solid fa-file-excel',
          variant: 'primary',
          onclick: 'exportSubCsv()'
        })}
      </div>
    </div>
    <div id="sub-table-container" style="overflow-x:auto;-webkit-overflow-scrolling:touch;width:100%">
      ${renderSubscribersTableHtml()}
    </div>
  `, '850px');
}


function renderSubscribersTableHtml() {
  const subs = Array.isArray(S.subscribers) ? S.subscribers : [];
  const q = (subSearchQ || '').trim().toLowerCase();
  const filtered = q ? subs.filter(s => (s.email && s.email.toLowerCase().includes(q)) || (s.id && s.id.toLowerCase().includes(q))) : subs;

  if (!filtered.length) {
    return `<div style="text-align:center;padding:40px 20px;color:var(--mut)">
      <div style="font-size:36px;margin-bottom:10px;color:var(--mut)"><i class="fa-solid fa-inbox"></i></div>
      <p style="margin:0;font-size:15px;font-weight:600">${q ? 'Không tìm thấy email nào khớp với từ khóa.' : 'Chưa có khách hàng nào đăng ký nhận ưu đãi.'}</p>
      <small style="color:var(--mut)">Các email khách đăng ký từ chân trang chủ sẽ xuất hiện tại đây.</small>
    </div>`;
  }

  const pageSize = 6;
  const pc = Math.max(1, Math.ceil(filtered.length / pageSize));
  PG.subs = Math.max(0, Math.min(PG.subs || 0, pc - 1));
  const start = PG.subs * pageSize;
  const pageRows = filtered.slice(start, start + pageSize);

  return `
    <table class="sub-table" style="width:100%;border-collapse:collapse;font-size:13.5px">
      <thead>
        <tr style="border-bottom:2px solid var(--bd);text-align:left">
          <th class="sub-col-stt" style="padding:10px 8px;width:46px;text-align:center">STT</th>
          <th class="sub-col-email" style="padding:10px 8px">Email khách hàng</th>
          <th class="sub-hide-mobile" style="padding:10px 8px;width:160px">Thời gian đăng ký</th>
          <th class="sub-hide-mobile" style="padding:10px 8px;width:110px">Địa chỉ IP</th>
          <th class="sub-col-actions" style="padding:10px 8px;text-align:center;width:90px">Thao tác</th>
        </tr>
      </thead>
      <tbody>
        ${pageRows.map((s, idx) => {
          const globalIdx = start + idx + 1;
          const timeStr = s.t ? new Date(s.t).toLocaleString('vi-VN') : '—';
          return `
            <tr style="border-bottom:1px solid var(--bd)">
              <td class="sub-col-stt" style="padding:10px 8px;text-align:center;color:var(--mut)">${globalIdx}</td>
              <td class="sub-col-email" style="padding:10px 8px;font-weight:600;min-width:0">
                <a href="mailto:${esc(s.email)}" style="color:inherit;text-decoration:none;word-break:break-all" title="Nhấp để soạn email gửi cho khách">
                  <i class="fa-regular fa-envelope" style="margin-right:6px;color:var(--hp-gold,#b8863b)"></i>${esc(s.email)}
                </a>
                <div class="sub-meta-mobile" style="font-size:12px;color:var(--mut);margin-top:3px;font-weight:400;line-height:1.3">
                  <i class="fa-regular fa-clock" style="margin-right:3px"></i>${timeStr}<span style="margin:0 5px">·</span>IP: ${esc(s.ip || '—')}
                </div>
              </td>
              <td class="sub-hide-mobile" style="padding:10px 8px;color:var(--mut);white-space:nowrap">${timeStr}</td>
              <td class="sub-hide-mobile" style="padding:10px 8px;font-size:12.5px;color:var(--mut);white-space:nowrap">${esc(s.ip || '—')}</td>
              <td class="sub-col-actions" style="padding:10px 8px;text-align:center;white-space:nowrap">
                <a href="mailto:${esc(s.email)}" class="ib" title="Gửi email cho khách" style="margin-right:4px"><i class="fa-solid fa-paper-plane" style="color:#1565c0"></i></a>
                <button type="button" class="ib x" onclick="delSubscriber('${esc(s.email)}')" title="Xóa email này"><i class="fa-solid fa-trash-can"></i></button>
              </td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
    <div style="margin-top:8px">
      ${pgBarF(filtered.length, pageSize, PG.subs, 'khách', 'PG.subs', 'renderSubTable()')}
    </div>
  `;
}


function renderSubTable() {
  const container = document.getElementById('sub-table-container');
  if (container) container.innerHTML = renderSubscribersTableHtml();
  const countEl = document.getElementById('sub-modal-count');
  if (countEl && Array.isArray(S.subscribers)) countEl.textContent = S.subscribers.length;
}


async function delSubscriber(email) {
  if (!confirm(`Bạn có chắc muốn xóa email "${email}" khỏi danh sách nhận ưu đãi?`)) return;
  try {
    const res = await jf('/api/subscribers?email=' + encodeURIComponent(email), {
      method: 'DELETE',
      headers: { 'x-token': tok }
    });
    if (res.ok) {
      if (Array.isArray(S.subscribers)) {
        S.subscribers = S.subscribers.filter(s => s.email !== email);
      }
      save();
      renderSubTable();
      toast('Đã xóa ' + email, 'ok');
    } else {
      alert((res.j && res.j.error) || 'Không thể xóa email này.');
    }
  } catch (_) {
    alert('Lỗi kết nối máy chủ khi xóa.');
  }
}


function copyAllSubEmails() {
  const subs = Array.isArray(S.subscribers) ? S.subscribers : [];
  if (!subs.length) return alert('Danh sách hiện đang trống.');
  const emails = subs.map(s => s.email).filter(Boolean).join(', ');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(emails).then(() => {
      toast(`Đã sao chép ${subs.length} địa chỉ email vào bộ nhớ tạm!`, 'ok', 6000);
    }).catch(() => {
      prompt('Sao chép danh sách email bên dưới:', emails);
    });
  } else {
    prompt('Sao chép danh sách email bên dưới:', emails);
  }
}


async function exportSubCsv() {
  try {
    const res = await fetch('/api/subscribers/export', {
      headers: { 'x-token': tok || '' }
    });
    if (!res.ok) return alert('Không thể xuất file lúc này.');
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `danh_sach_nhan_uu_dai_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
    toast('Đã tải xuống tệp danh sách Excel/CSV thành công.', 'ok');
  } catch (_) {
    alert('Lỗi tải tệp.');
  }
}


function applySmtpPreset(preset) {
  const hostEl = $('#cs_smtp_host');
  const portEl = $('#cs_smtp_port');
  if (!preset || !hostEl || !portEl) return;
  if (preset === 'gmail') {
    hostEl.value = 'smtp.gmail.com';
    portEl.value = '465';
  } else if (preset === 'outlook') {
    hostEl.value = 'smtp-mail.outlook.com';
    portEl.value = '587';
  } else if (preset === 'hostinger') {
    hostEl.value = 'smtp.hostinger.com';
    portEl.value = '465';
  }
}


function toggleSmtpGuide() {
  const box = $('#smtp-guide-box');
  if (!box) return;
  box.style.display = box.style.display === 'none' ? 'block' : 'none';
}


async function testSmtp() {
  const host = ($('#cs_smtp_host')?.value || '').trim() || 'smtp.gmail.com';
  const port = parseInt($('#cs_smtp_port')?.value || '465', 10) || 465;
  const user = ($('#cs_smtp_user')?.value || '').trim();
  const pass = ($('#cs_smtp_pass')?.value || '').trim();
  const fromName = ($('#cs_smtp_from')?.value || '').trim() || (S.cfg.name || 'Hương Vị Việt');
  const adminEmail = ($('#cs_smtp_admin')?.value || '').trim() || (S.cfg.email || user);

  if (!user) return alert('Vui lòng nhập Email gửi / Tài khoản SMTP (VD: nhahang@gmail.com).');
  if (!pass) return alert('Vui lòng nhập Mật khẩu ứng dụng (App Password) của email gửi.');
  if (!adminEmail) return alert('Vui lòng nhập Email Admin nhận thông báo.');

  const btn = $('#btn-test-smtp');
  const oldBtnHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang gửi thử email...';
  }

  try {
    const res = await jf('/api/email/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-token': tok },
      body: JSON.stringify({
        smtp: {
          host,
          port,
          secure: port === 465,
          user,
          pass,
          fromName,
          adminEmail
        },
        targetEmail: adminEmail
      })
    });

    if (res.ok && res.j && res.j.success) {
      alert(res.j.message);
      toast(res.j.message, 'ok', 9000);
    } else {
      const err = (res.j && res.j.error) || 'Gửi email thử nghiệm thất bại.';
      alert('Kiểm tra email thất bại:\n' + err + '\n\nLưu ý: Với Gmail, bạn cần bật Xác minh 2 bước và tạo Mật khẩu ứng dụng (App Password) 16 ký tự để điền vào ô Mật khẩu.');
      toast(err, 'err', 10000);
    }
  } catch (e) {
    alert('Lỗi kết nối máy chủ: ' + e.message);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = oldBtnHtml;
    }
  }
}


function hpOpenSearchModal() {
  const overlay = ensureHpSearchModal();
  const input = document.getElementById('hp-search-input-field');
  const ftr = document.getElementById('hp-search-ftr-content');

  if (input) {
    input.placeholder = hpT('searchPlaceholderSpotlight', 'Tìm món ăn, ưu đãi, khuyến mãi, tuyển dụng, trang...');
    input.value = '';
  }
  if (ftr) {
    ftr.innerHTML = `
      <div style="display:flex;align-items:center;gap:4px">
        <kbd class="hp-spotlight-kbd">↑</kbd>
        <kbd class="hp-spotlight-kbd">↓</kbd>
        <span class="hp-spotlight-hint-txt">${hpT('searchFooterSelect', 'chọn')}</span>
        <span class="hp-spotlight-dot">·</span>
        <kbd class="hp-spotlight-kbd">↵</kbd>
        <span class="hp-spotlight-hint-txt">${hpT('searchFooterOpen', 'mở')}</span>
        <span class="hp-spotlight-dot">·</span>
        <kbd class="hp-spotlight-kbd">Esc</kbd>
        <span class="hp-spotlight-hint-txt">${hpT('searchFooterClose', 'đóng')}</span>
      </div>
    `;
  }

  hpSpotlightItems = [];
  hpSpotlightIndex = 0;
  hpRenderSearchResults('');

  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';

  setTimeout(() => {
    if (input) input.focus();
  }, 50);
}


function hpCloseSearchModal() {
  const overlay = document.getElementById('hp-search-overlay');
  if (overlay) overlay.classList.remove('active');
  document.body.style.overflow = '';
}


function hpOnSearchInput(val) {
  hpSpotlightIndex = 0;
  hpRenderSearchResults(val);
}


function hpClearSearchInput() {
  const input = document.getElementById('hp-search-input-field');
  const clearBtn = document.getElementById('hp-search-clear-btn');
  if (input) {
    input.value = '';
    input.focus();
  }
  if (clearBtn) clearBtn.style.display = 'none';
  hpSpotlightIndex = 0;
  hpRenderSearchResults('');
}


function hpOnSearchKeyDown(e) {
  if (e.key === 'ArrowDown') {
    if (hpSpotlightItems.length > 0) {
      e.preventDefault();
      hpSpotlightIndex = (hpSpotlightIndex + 1) % hpSpotlightItems.length;
      hpUpdateSpotlightHighlight();
    }
  } else if (e.key === 'ArrowUp') {
    if (hpSpotlightItems.length > 0) {
      e.preventDefault();
      hpSpotlightIndex = (hpSpotlightIndex - 1 + hpSpotlightItems.length) % hpSpotlightItems.length;
      hpUpdateSpotlightHighlight();
    }
  } else if (e.key === 'Enter') {
    if (hpSpotlightItems.length > 0) {
      e.preventDefault();
      hpActivateSpotlightItem(hpSpotlightIndex);
    }
  } else if (e.key === 'Escape') {
    hpCloseSearchModal();
  }
}


function hpUpdateSpotlightHighlight() {
  const container = document.getElementById('hp-search-body-content');
  if (!container) return;
  const items = container.querySelectorAll('.hp-spotlight-item');
  items.forEach((it, idx) => {
    if (idx === hpSpotlightIndex) {
      it.classList.add('selected');
      it.scrollIntoView({ block: 'nearest' });
    } else {
      it.classList.remove('selected');
    }
  });
}


function hpActivateSpotlightItem(index) {
  const item = hpSpotlightItems[index];
  if (!item) return;
  hpCloseSearchModal();
  if (typeof item.action === 'function') {
    item.action();
  }
}


function hpRenderSearchResults(query) {
  const body = document.getElementById('hp-search-body-content');
  if (!body) return;

  const rawQ = (query || '').trim();

  // If query is empty -> render exact empty state from the reference screenshot
  if (!rawQ) {
    hpSpotlightItems = [];
    hpSpotlightIndex = 0;
    body.innerHTML = `
      <div class="hp-spotlight-empty-state">
        <div class="hp-spotlight-empty-title">${hpT('searchEmptyTitle', 'Tìm gì trên website?')}</div>
        <div class="hp-spotlight-empty-desc">${hpT('searchEmptyDesc', 'Gõ tên món ăn, ưu đãi hội viên, khuyến mãi, tuyển dụng...')}</div>
      </div>
    `;
    return;
  }

  // Parse exact quotes if present e.g. "lò đốt" or "phở bò"
  let cleanQ = rawQ;
  let isExactQuote = false;
  if ((cleanQ.startsWith('"') && cleanQ.endsWith('"') && cleanQ.length >= 2) ||
      (cleanQ.startsWith('“') && cleanQ.endsWith('”') && cleanQ.length >= 2)) {
    cleanQ = cleanQ.slice(1, -1).trim();
    isExactQuote = true;
  }

  const qLower = cleanQ.toLowerCase();
  const qNoTone = typeof removeVietnameseTones === 'function' ? removeVietnameseTones(qLower) : qLower;

  const matchItem = (nameVi, nameEn, descVi, descEn, extraKeywords = '') => {
    const nVi = (nameVi || '').toLowerCase();
    const nEn = (nameEn || '').toLowerCase();
    const dVi = (descVi || '').toLowerCase();
    const dEn = (descEn || '').toLowerCase();
    const ext = (extraKeywords || '').toLowerCase();
    const nViNoTone = typeof removeVietnameseTones === 'function' ? removeVietnameseTones(nVi) : nVi;
    const dViNoTone = typeof removeVietnameseTones === 'function' ? removeVietnameseTones(dVi) : dVi;
    const extNoTone = typeof removeVietnameseTones === 'function' ? removeVietnameseTones(ext) : ext;

    return nVi.includes(qLower) || nViNoTone.includes(qNoTone) ||
           nEn.includes(qLower) ||
           dVi.includes(qLower) || dViNoTone.includes(qNoTone) ||
           dEn.includes(qLower) ||
           ext.includes(qLower) || extNoTone.includes(qNoTone);
  };

  // 1. Site pages & Subpages & Menu sections
  const sitePages = [
    { type: 'page', id: 'hero', nameVi: 'Trang chủ', nameEn: 'Homepage', descVi: 'Trang chủ và giới thiệu tổng quan nhà hàng', descEn: 'Main welcome page and restaurant overview', icon: 'fa-house', keywords: 'trang chu home', action: () => hpNavTo('hero') },
    { type: 'page', id: 'about', nameVi: 'Giới thiệu', nameEn: 'About Us', descVi: 'Câu chuyện thương hiệu và tinh hoa ẩm thực', descEn: 'Brand story and culinary heritage', icon: 'fa-circle-info', keywords: 'gioi thieu about story lich su', action: () => hpNavTo('about') },
    { type: 'page', id: 'menu', nameVi: 'Thực đơn trọn vị', nameEn: 'Full Menu', descVi: 'Toàn bộ mục thực đơn món ăn, đồ uống đặc sắc', descEn: 'Browse all menu sections and specialty drinks', icon: 'fa-utensils', keywords: 'thuc don mon an do uong full menu', action: () => hpNavToFullMenu('all') },
    { type: 'category', id: 'cat-main', nameVi: 'Thực đơn: Món chính', nameEn: 'Menu: Main Dishes', descVi: 'Các món ăn chính đậm đà hương vị truyền thống', descEn: 'Traditional Vietnamese main courses', icon: 'fa-bowl-rice', keywords: 'mon chinh com pho bun ca thit', action: () => hpNavToFullMenu('Món chính') },
    { type: 'category', id: 'cat-app', nameVi: 'Thực đơn: Khai vị', nameEn: 'Menu: Appetizers', descVi: 'Các món khai vị thanh tao, kích thích vị giác', descEn: 'Appetizers and starters', icon: 'fa-plate-wheat', keywords: 'khai vi appetizer starter goi salad nem', action: () => hpNavToFullMenu('Khai vị') },
    { type: 'category', id: 'cat-drink', nameVi: 'Thực đơn: Đồ uống', nameEn: 'Menu: Drinks & Beverages', descVi: 'Cà phê, trà đá, nước ép và đồ uống giải khát', descEn: 'Coffee, teas and fresh fruit juices', icon: 'fa-glass-water', keywords: 'do uong drink nuoc tra cafe ca phe ep sinh to', action: () => hpNavToFullMenu('Đồ uống') },
    { type: 'category', id: 'cat-dessert', nameVi: 'Thực đơn: Tráng miệng', nameEn: 'Menu: Desserts', descVi: 'Chè sen, hoa quả tráng miệng thanh mát', descEn: 'Traditional desserts and sweet soups', icon: 'fa-ice-cream', keywords: 'trang mieng dessert che hoa qua kem', action: () => hpNavToFullMenu('Tráng miệng') },
    { type: 'page', id: 'membership', nameVi: 'Ưu đãi hội viên', nameEn: 'Membership Privileges', descVi: 'Chính sách thẻ thành viên, tích điểm SĐT và đặc quyền khách hàng thân thiết', descEn: 'Loyalty membership program, phone points and tier perks', icon: 'fa-id-card', keywords: 'hoi vien uu dai member loyalty tich diem the thanh vien sdt bac vang kim cuong giam gia', action: () => hpNavToMembership() },
    { type: 'page', id: 'promotions', nameVi: 'Khuyến mãi & Ưu đãi', nameEn: 'Promotions & Special Offers', descVi: 'Tổng hợp các chương trình ưu đãi, voucher giảm giá đặc biệt', descEn: 'Special offers, discount vouchers and seasonal promotions', icon: 'fa-tags', keywords: 'khuyen mai uu dai voucher giam gia deal sale giam 20% sinh nhat tiec le hoi doan vien', action: () => hpNavToPromotions() },
    { type: 'page', id: 'recruitment', nameVi: 'Tuyển dụng & Cơ hội việc làm', nameEn: 'Careers & Recruitment', descVi: 'Cơ hội nghề nghiệp, việc làm nhà hàng và chế độ đãi ngộ hấp dẫn', descEn: 'Job openings, restaurant career opportunities and benefits', icon: 'fa-briefcase', keywords: 'tuyen dung viec lam career job ung tuyen phuc vu thu ngan pha che dau bep quan ly luong thuong', action: () => hpNavToRecruitment() },
    { type: 'page', id: 'space', nameVi: 'Không gian quán', nameEn: 'Restaurant Space', descVi: 'Không gian ấm cúng, bàn tiệc, phòng VIP', descEn: 'Cozy dining space, private VIP rooms', icon: 'fa-image', keywords: 'khong gian san vuon phong vip ngoai troi am cung', action: () => hpNavTo('space') },
    { type: 'page', id: 'booking', nameVi: 'Đặt bàn ngay', nameEn: 'Reservation', descVi: 'Thông tin đặt bàn trước tiện lợi, chọn số lượng khách', descEn: 'Reservation information, table bookings and party size', icon: 'fa-calendar-check', keywords: 'dat ban reservation giu cho ban tiec', action: () => hpNavTo('booking') },
    { type: 'page', id: 'contact', nameVi: 'Liên hệ', nameEn: 'Contact & Location', descVi: 'Thông tin liên hệ, hotline, địa chỉ nhà hàng và bản đồ', descEn: 'Contact info, hotline, restaurant address and directions', icon: 'fa-location-dot', keywords: 'lien he contact dia chi hotline sdt dien thoai email ban do', action: () => hpNavTo('contact') }
  ];

  const matchedPages = sitePages.filter(p => matchItem(p.nameVi, p.nameEn, p.descVi, p.descEn, p.keywords));

  // 2. Specific Promotions
  const sitePromos = [
    {
      type: 'promo',
      id: 'promo-lehoi20',
      nameVi: 'Đại Tiệc Mùa Lễ Hội - Giảm 20% Toàn Thực Đơn',
      nameEn: 'Holiday Feast - 20% Off Full Menu',
      code: 'LEHOI20',
      descVi: 'Mã LEHOI20: Giảm 20% cho đoàn từ 4 khách đặt bàn trước qua website',
      descEn: 'Code LEHOI20: 20% discount for groups of 4+ booking online',
      icon: 'fa-gift',
      keywords: 'le hoi giam 20% khuyen mai uu dai voucher sale giam gia lehoi20 dat ban',
      action: () => hpNavToPromotions()
    },
    {
      type: 'promo',
      id: 'promo-doanvien6',
      nameVi: 'Tiệc Đoàn Viên - Tặng 1 Suất Cho Nhóm Từ 6 Khách',
      nameEn: 'Reunion Party - Free 1 Set for Group of 6',
      code: 'DOANVIEN6',
      descVi: 'Mã DOANVIEN6: Đi 6 tính 5 hoặc tặng 01 set khai vị đặc sản',
      descEn: 'Code DOANVIEN6: Buy 5 get 1 free or complimentary appetizer set',
      icon: 'fa-users',
      keywords: 'doan vien nhom 6 khach di 6 tinh 5 tang set khai vi khuyen mai uu dai doanvien6 tiec gia dinh',
      action: () => hpNavToPromotions()
    },
    {
      type: 'promo',
      id: 'promo-hpbd15',
      nameVi: 'Ưu Đãi Sinh Nhật - Tặng Bánh Kem & Giảm 15%',
      nameEn: 'Birthday Special - Free Cake & 15% Off',
      code: 'HPBD15',
      descVi: 'Mã HPBD15: Tặng bánh sinh nhật nghệ thuật và giảm 15% tổng hóa đơn',
      descEn: 'Code HPBD15: Free birthday cake and 15% off total bill',
      icon: 'fa-cake-candles',
      keywords: 'sinh nhat birthday banh kem giam 15% hpbd15 uu dai hoi vien tang banh',
      action: () => hpNavToPromotions()
    },
    {
      type: 'promo',
      id: 'promo-happyhour',
      nameVi: 'Giờ Vàng Trà Chiều - Mua 2 Tặng 1 Toàn Bộ Đồ Uống',
      nameEn: 'Happy Hour - Buy 2 Get 1 Free on All Drinks',
      code: 'HAPPYHOUR',
      descVi: 'Mã HAPPYHOUR: Khung giờ vàng 14:00 - 17:00 từ Thứ 2 đến Thứ 6',
      descEn: 'Code HAPPYHOUR: 14:00 - 17:00 Monday to Friday tea & beverage deal',
      icon: 'fa-mug-hot',
      keywords: 'gio vang happy hour mua 2 tang 1 tra ca phe do uong happyhour khuyen mai',
      action: () => hpNavToPromotions()
    },
    {
      type: 'promo',
      id: 'promo-welcome100',
      nameVi: 'Chào Bạn Mới - Tặng Voucher 100.000đ Lần Đầu Đặt Bàn',
      nameEn: 'Welcome Gift - 100,000 VND Voucher for 1st Booking',
      code: 'WELCOME100',
      descVi: 'Mã WELCOME100: Voucher 100k cho khách hàng lần đầu trải nghiệm',
      descEn: 'Code WELCOME100: 100k VND instant discount for first-time guests',
      icon: 'fa-ticket',
      keywords: 'chao ban moi khach moi voucher 100k welcome100 giam gia khuyen mai uu dai',
      action: () => hpNavToPromotions()
    },
    {
      type: 'promo',
      id: 'promo-eventvip',
      nameVi: 'Tiệc Doanh Nghiệp & Hội Thảo - Miễn Phí Phòng VIP',
      nameEn: 'Corporate Events & Banquets - Free VIP Room',
      code: 'EVENTVIP',
      descVi: 'Mã EVENTVIP: Miễn phí phòng VIP riêng cho đoàn khách từ 12 người',
      descEn: 'Code EVENTVIP: Free private VIP room for groups from 12 guests',
      icon: 'fa-champagne-glasses',
      keywords: 'tiec doanh nghiep hoi thao mien phi phong vip eventvip dat tiec su kien',
      action: () => hpNavToPromotions()
    }
  ];

  const matchedPromos = sitePromos.filter(p => matchItem(p.nameVi, p.nameEn, p.descVi, p.descEn, (p.keywords || '') + ' ' + (p.code || '')));

  // 3. Recruitment Jobs
  const siteJobs = [
    {
      type: 'job',
      id: 'job-server',
      nameVi: 'Tuyển dụng: Nhân Viên Phục Vụ Bàn',
      nameEn: 'Job Opening: Server / Waitstaff',
      descVi: 'Bộ phận Dịch vụ · Lương 7 - 10 triệu/tháng (hoặc 28k - 35k/h) · Không yêu cầu kinh nghiệm',
      descEn: 'Service Dept · 7 - 10M VND/mo · Friendly communication, training provided',
      icon: 'fa-bell-concierge',
      keywords: 'phuc vu waitstaff server ban tiec chay ban tuyen dung viec lam service',
      action: () => hpNavToRecruitment()
    },
    {
      type: 'job',
      id: 'job-cashier',
      nameVi: 'Tuyển dụng: Nhân Viên Thu Ngân',
      nameEn: 'Job Opening: Cashier',
      descVi: 'Bộ phận Kế toán - Thu ngân · Lương 7.5 - 9.5 triệu/tháng · Thưởng doanh số + cơm ca',
      descEn: 'Cashier Dept · 7.5 - 9.5M VND/mo · Careful, basic computer skills',
      icon: 'fa-cash-register',
      keywords: 'thu ngan cashier ke toan tinh tien may pos tuyen dung viec lam',
      action: () => hpNavToRecruitment()
    },
    {
      type: 'job',
      id: 'job-barista',
      nameVi: 'Tuyển dụng: Nhân Viên Pha Chế / Bartender',
      nameEn: 'Job Opening: Barista / Bartender',
      descVi: 'Quầy Bar Đồ uống · Lương 8.5 - 12 triệu/tháng · Pha chế trà, cà phê & mocktail',
      descEn: 'Bar Dept · 8.5 - 12M VND/mo · Traditional coffee, tea and mocktail recipes',
      icon: 'fa-martini-glass-citrus',
      keywords: 'pha che bartender barista bar do uong tra cafe mocktail tuyen dung viec lam',
      action: () => hpNavToRecruitment()
    },
    {
      type: 'job',
      id: 'job-cook',
      nameVi: 'Tuyển dụng: Đầu Bếp / Phụ Bếp Món Việt',
      nameEn: 'Job Opening: Vietnamese Cuisine Cook',
      descVi: 'Bếp nóng truyền thống · Lương 9 - 15 triệu/tháng · Nắm vững kỹ thuật nấu món Việt',
      descEn: 'Kitchen Dept · 9 - 15M VND/mo · Vietnamese traditional cooking skills',
      icon: 'fa-fire-burner',
      keywords: 'dau bep phu bep cook chef bep nong mon viet nau an tuyen dung viec lam',
      action: () => hpNavToRecruitment()
    },
    {
      type: 'job',
      id: 'job-manager',
      nameVi: 'Tuyển dụng: Quản Lý Ca / Giám Sát Nhà Hàng',
      nameEn: 'Job Opening: Shift Supervisor / Restaurant Manager',
      descVi: 'Ban Quản trị Cơ sở · Lương 14 - 20 triệu/tháng + Thưởng KPI · Kinh nghiệm từ 1 năm',
      descEn: 'Management · 14 - 20M VND/mo + KPI bonus · F&B management experience',
      icon: 'fa-user-tie',
      keywords: 'quan ly ca giam sat nha hang manager supervisor quan tri fb tuyen dung viec lam',
      action: () => hpNavToRecruitment()
    }
  ];

  const matchedJobs = siteJobs.filter(j => matchItem(j.nameVi, j.nameEn, j.descVi, j.descEn, j.keywords));

  // 4. Membership Specific Items
  const siteMembershipItems = [
    {
      type: 'membership',
      id: 'mem-lookup',
      nameVi: 'Tra cứu điểm & hạng thẻ thành viên theo SĐT',
      nameEn: 'Check Member Points & Tier by Phone Number',
      descVi: 'Mô hình Hybrid: Tích điểm tự động qua SĐT, giảm giá trực tiếp không cần thẻ cứng',
      descEn: 'Smart Hybrid: Earn points by phone number, instant discounts at checkout',
      icon: 'fa-id-badge',
      keywords: 'tra cuu diem so dien thoai sdt hang the thanh vien hoi vien hybrid loyalty points check',
      action: () => {
        hpNavToMembership();
        setTimeout(() => {
          const inp = document.getElementById('hp-mem-phone-input');
          if (inp) {
            inp.focus();
            inp.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 150);
      }
    },
    {
      type: 'membership',
      id: 'mem-tiers',
      nameVi: 'Quyền lợi các hạng thẻ: Bạc, Vàng, Kim Cương',
      nameEn: 'Membership Tier Benefits: Silver, Gold, Diamond',
      descVi: 'Chiết khấu từ 5% đến 15%, tặng quà sinh nhật độc quyền, tích lũy điểm thưởng',
      descEn: 'Discounts 5% to 15%, VIP birthday gifts and cumulative bonus points',
      icon: 'fa-crown',
      keywords: 'quyen loi hang the bac vang kim cuong silver gold diamond discount giam gia uu dai hoi vien',
      action: () => {
        hpNavToMembership();
        setTimeout(() => {
          const tiersSec = document.querySelector('.hp-tiers-grid');
          if (tiersSec) tiersSec.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 150);
      }
    }
  ];

  const matchedMembership = siteMembershipItems.filter(m => matchItem(m.nameVi, m.nameEn, m.descVi, m.descEn, m.keywords));

  // 5. Menu dishes
  const rawMenu = (S.menu || []).filter(m => m && m.st !== 'hide');
  const matchedDishes = rawMenu.filter(m => {
    const nameVi = (m.name || '').toLowerCase();
    const nameViNoTone = typeof removeVietnameseTones === 'function' ? removeVietnameseTones(nameVi) : nameVi;
    const nameEn = (typeof hpTranslateDish === 'function' ? hpTranslateDish(m.name || '') : '').toLowerCase();
    const cat = (m.cat || '').toLowerCase();
    const catEn = (typeof hpTranslateCat === 'function' ? hpTranslateCat(m.cat || '') : '').toLowerCase();

    if (isExactQuote) {
      return nameVi.includes(qLower) || nameViNoTone.includes(qNoTone) || nameEn.includes(qLower);
    }
    return nameVi.includes(qLower) || nameViNoTone.includes(qNoTone) || nameEn.includes(qLower) || cat.includes(qLower) || catEn.includes(qLower);
  }).map(m => {
    const dishDisplayName = (typeof hpTranslateDish === 'function') ? hpTranslateDish(m.name) : m.name;
    const catDisplayName = (typeof hpTranslateCat === 'function') ? hpTranslateCat(m.cat || 'Món chính') : (m.cat || 'Món chính');
    return {
      type: 'dish',
      id: m.id,
      dish: m,
      nameVi: m.name,
      nameEn: dishDisplayName,
      catVi: m.cat || 'Món chính',
      catEn: catDisplayName,
      price: m.price,
      img: (typeof hpGetDishImg === 'function') ? hpGetDishImg(m) : (m.img || ''),
      action: () => hpOnSelectSearchDish(m.name, m.cat || 'all')
    };
  });

  // Combine items: Pages & Categories, Promos, Jobs, Membership, then Dishes
  hpSpotlightItems = [...matchedPages, ...matchedPromos, ...matchedJobs, ...matchedMembership, ...matchedDishes];

  if (!hpSpotlightItems.length) {
    body.innerHTML = `
      <div class="hp-spotlight-not-found">
        <div class="hp-spotlight-not-found-icon"><i class="fa-solid fa-magnifying-glass"></i></div>
        <div class="hp-spotlight-not-found-title">${hpLang === 'en' ? 'No results found' : 'Không tìm thấy kết quả phù hợp'}</div>
        <div class="hp-spotlight-not-found-desc">${hpLang === 'en' ? `No results found matching "${esc(cleanQ)}". Try searching for dishes (e.g. Pho, Bun cha), deals, or careers.` : `Không tìm thấy kết quả nào khớp với "${esc(cleanQ)}". Quý khách có thể thử tìm món ăn (Phở, Bún chả...), ưu đãi, hoặc tuyển dụng.`}</div>
        <button type="button" class="hp-spotlight-esc-btn" style="padding:7px 16px;border-radius:8px;background:var(--hp-gold,#b8863b);color:#fff;border:none;font-weight:600;display:inline-flex;align-items:center;gap:6px" onclick="hpCloseSearchModal();hpNavToFullMenu('all')"><i class="fa-solid fa-utensils"></i> ${hpT('searchExploreAll', 'Xem toàn bộ menu')}</button>
      </div>
    `;
    return;
  }

  if (hpSpotlightIndex >= hpSpotlightItems.length) {
    hpSpotlightIndex = 0;
  }

  let html = `
    <div class="hp-spotlight-list" id="hp-spotlight-list">
      ${hpSpotlightItems.map((item, idx) => {
        const isSel = idx === hpSpotlightIndex;
        const isDish = item.type === 'dish';
        const title = hpLang === 'en' ? (item.nameEn || item.nameVi) : item.nameVi;
        let badgeText = '';
        if (isDish) {
          badgeText = hpLang === 'en' ? item.catEn : item.catVi;
        } else if (item.type === 'page') {
          if (item.id === 'membership') badgeText = hpLang === 'en' ? 'Membership' : 'Hội viên';
          else if (item.id === 'promotions') badgeText = hpLang === 'en' ? 'Promotion' : 'Khuyến mãi';
          else if (item.id === 'recruitment') badgeText = hpLang === 'en' ? 'Careers' : 'Tuyển dụng';
          else badgeText = hpLang === 'en' ? 'Page' : 'Trang web';
        } else if (item.type === 'category') {
          badgeText = hpLang === 'en' ? 'Menu' : 'Thực đơn';
        } else if (item.type === 'promo') {
          badgeText = hpLang === 'en' ? 'Promotion' : 'Khuyến mãi';
        } else if (item.type === 'job') {
          badgeText = hpLang === 'en' ? 'Careers' : 'Tuyển dụng';
        } else if (item.type === 'membership') {
          badgeText = hpLang === 'en' ? 'Membership' : 'Hội viên';
        } else {
          badgeText = hpLang === 'en' ? 'Page' : 'Trang web';
        }

        let subText = '';
        if (isDish) {
          subText = item.dish?.st === 'out' ? (hpLang === 'en' ? 'Sold Out' : 'Tạm hết') : (hpLang === 'en' ? 'Available' : 'Còn món');
        } else {
          subText = hpLang === 'en' ? (item.descEn || item.descVi) : item.descVi;
        }

        return `
          <div class="hp-spotlight-item ${isSel ? 'selected' : ''}" id="hp-spotlight-item-${idx}" onclick="hpActivateSpotlightItem(${idx})">
            <div class="hp-spotlight-item-icon">
              ${isDish && item.img ? `<img src="${imgSrc(item.img)}" alt="${esc(title)}" loading="lazy">` : `<i class="fa-solid ${item.icon || 'fa-utensils'}"></i>`}
            </div>
            <div class="hp-spotlight-item-content">
              <div class="hp-spotlight-item-name">${esc(title)}</div>
              <div class="hp-spotlight-item-meta">
                <span class="hp-spotlight-item-badge">${esc(badgeText)}</span>
                <span style="${isDish && item.dish?.st === 'out' ? 'color:#dc2626' : ''}">${esc(subText)}</span>
              </div>
            </div>
            <div class="hp-spotlight-item-right">
              ${isDish && item.price ? `<div class="hp-spotlight-item-price">${money(item.price)}</div>` : (item.code ? `<div class="hp-spotlight-item-price" style="font-size:12px;background:rgba(184,134,59,0.1);color:var(--hp-gold,#b8863b);padding:2px 8px;border-radius:4px;font-family:monospace">${esc(item.code)}</div>` : '')}
              <div class="hp-spotlight-item-enter"><kbd class="hp-spotlight-kbd" style="font-size:10.5px">↵</kbd></div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;

  body.innerHTML = html;
}


function hpOnSelectSearchDish(dishName, cat) {
  hpCloseSearchModal();
  hpFullMenuSearchKeyword = dishName;
  hpNavToFullMenu(cat || 'all');
}


function hpShowAllMenuModal(initialCat = 'all') {
  hpNavToFullMenu(initialCat || 'all');
}


function hpGetDishImg(m) {
  if (m && m.img && !m.img.startsWith('data:')) return m.img;
  const n = (m && m.name ? m.name.toLowerCase() : '');
  const id = (m && m.id ? m.id.toUpperCase() : '');
  if (id === 'M1' || n.includes('phở') || n.includes('pho')) return 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=800&auto=format&fit=crop&q=80';
  if (id === 'M2' || n.includes('bún chả') || n.includes('bun cha')) return 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800&auto=format&fit=crop&q=80';
  if (id === 'M3' || n.includes('cơm rang') || n.includes('com rang')) return 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=800&auto=format&fit=crop&q=80';
  if (id === 'M4' || n.includes('gỏi cuốn') || n.includes('goi cuon')) return 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=800&auto=format&fit=crop&q=80';
  if (id === 'M5' || n.includes('nem rán') || n.includes('nem ran') || n.includes('chả giò')) return 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=80';
  if (id === 'M6' || n.includes('cà phê') || n.includes('ca phe') || n.includes('coffee')) return 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80';
  if (id === 'M7' || n.includes('trà đá') || n.includes('tra da') || n.includes('trà')) return 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800&auto=format&fit=crop&q=80';
  if (id === 'M8' || n.includes('cam') || n.includes('orange')) return 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=800&auto=format&fit=crop&q=80';
  if (id === 'M9' || n.includes('chè') || n.includes('che')) return 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=800&auto=format&fit=crop&q=80';
  if (n.includes('lẩu') || n.includes('lau')) return 'https://images.unsplash.com/photo-1547928576-a4a33237cbc3?w=800&auto=format&fit=crop&q=80';
  if (m && m.img) return m.img;
  return 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=80';
}


function hpGetDishDesc(m) {
  if (m && m.desc) return m.desc;
  const n = (m && m.name ? m.name.toLowerCase() : '');
  const id = (m && m.id ? m.id.toUpperCase() : '');
  if (id === 'M1' || n.includes('phở') || n.includes('pho')) return 'Nước dùng ninh xương ống 24h thơm hương quế hồi, thịt bò mềm ngọt cùng bánh phở tươi tráng tay.';
  if (id === 'M2' || n.includes('bún chả') || n.includes('bun cha')) return 'Chả thịt nướng than hoa thơm lừng đậm đà, nước mắm tỏi ớt chua ngọt chuẩn vị Hà Thành kèm bún và rau thơm.';
  if (id === 'M3' || n.includes('cơm rang') || n.includes('com rang')) return 'Cơm đảo lửa lớn hạt tơi giòn rụm kết hợp rau củ thanh ngọt, lạp xưởng và trứng gà thơm phức.';
  if (id === 'M4' || n.includes('gỏi cuốn') || n.includes('goi cuon')) return 'Tôm tươi chắc thịt, thịt ba chỉ luộc cuộn cùng bún và hẹ trong bánh tráng dẻo, chấm sốt tương đậu phộng.';
  if (id === 'M5' || n.includes('nem rán') || n.includes('nem ran') || n.includes('chả giò')) return 'Vỏ ram giòn tan vàng ruộm, nhân thịt băm mộc nhĩ thơm lừng, chấm nước mắm đu đủ giòn.';
  if (id === 'M6' || n.includes('cà phê') || n.includes('ca phe')) return 'Cà phê Robusta Buôn Ma Thuột rang xay nguyên chất pha phin truyền thống hòa quyện cùng sữa đặc béo ngậy.';
  if (id === 'M7' || n.includes('trà đá') || n.includes('tra da')) return 'Trà xanh Tân Cương ướp hương hoa nhài thanh mát giải nhiệt, đậm đà phong vị dân dã Việt.';
  if (id === 'M8' || n.includes('cam')) return 'Cam sành tươi mọng nước vắt nguyên chất tại chỗ, vị ngọt thanh tự nhiên và dồi dào vitamin C.';
  if (id === 'M9' || n.includes('chè') || n.includes('che')) return 'Chè hạt sen long nhãn nấu đường phèn thanh mát, điểm thạch dừa giòn ngọt ngào tươi mát.';
  if (n.includes('lẩu') || n.includes('lau')) return 'Nước dùng ninh củ quả thanh ngọt tự nhiên, ăn kèm các loại nấm quý tươi ngon và thịt bò thượng hạng.';
  return 'Món ăn đặc sắc mang đậm phong vị truyền thống Việt Nam, nguyên liệu tươi ngon chọn lọc mỗi ngày.';
}


function hpGetDishRating(m) {
  const n = (m && m.name ? m.name.toLowerCase() : '');
  const id = (m && m.id ? m.id.toUpperCase() : '');
  if (id === 'M1' || n.includes('phở')) return { star: '4.9', reviews: '1.2k', badge: 'Signature' };
  if (id === 'M2' || n.includes('bún chả')) return { star: '4.8', reviews: '980', badge: 'Bán chạy' };
  if (id === 'M3' || n.includes('cơm rang')) return { star: '4.7', reviews: '650', badge: '' };
  if (id === 'M4' || n.includes('gỏi cuốn')) return { star: '4.8', reviews: '820', badge: 'Thanh đạm' };
  if (id === 'M5' || n.includes('nem rán')) return { star: '4.9', reviews: '1.1k', badge: 'Yêu thích' };
  if (id === 'M6' || n.includes('cà phê')) return { star: '4.8', reviews: '540', badge: 'Đậm đà' };
  if (id === 'M7' || n.includes('trà đá')) return { star: '4.6', reviews: '320', badge: '' };
  if (id === 'M8' || n.includes('cam')) return { star: '4.7', reviews: '410', badge: 'Tươi mới' };
  if (id === 'M9' || n.includes('chè')) return { star: '4.8', reviews: '580', badge: 'Ngọt thanh' };
  if (n.includes('lẩu')) return { star: '4.9', reviews: '890', badge: 'Bếp trưởng chọn' };
  return { star: '4.8', reviews: '500+', badge: '' };
}


function hpChangeFullMenuCatPage(cat, page, e) {
  if (e) {
    if (e.preventDefault) e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
  }
  hpFullMenuCatPages[cat] = page;
  hpUpdateFullMenuDishesDom();
  const block = document.querySelector(`[data-cat-block="${encodeURIComponent(cat)}"]`);
  if (block) {
    block.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}


function hpRenderFullMenuPaginationButtons(cat, cur, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => `
      <button type="button" class="hp-pg-btn ${i === cur ? 'active' : ''}" onclick="hpChangeFullMenuCatPage('${esc(cat)}', ${i}, event)" title="Trang ${i + 1}">
        ${i + 1}
      </button>
    `).join('');
  }
  let pages = [];
  if (cur <= 3) {
    pages = [0, 1, 2, 3, 4, '...', total - 1];
  } else if (cur >= total - 4) {
    pages = [0, '...', total - 5, total - 4, total - 3, total - 2, total - 1];
  } else {
    pages = [0, '...', cur - 1, cur, cur + 1, '...', total - 1];
  }
  return pages.map(p => {
    if (p === '...') {
      return `<span class="hp-pg-ellipsis" style="display:inline-flex;align-items:center;justify-content:center;width:32px;height:40px;color:#766a5c;font-weight:600">...</span>`;
    }
    return `
      <button type="button" class="hp-pg-btn ${p === cur ? 'active' : ''}" onclick="hpChangeFullMenuCatPage('${esc(cat)}', ${p}, event)" title="Trang ${p + 1}">
        ${p + 1}
      </button>
    `;
  }).join('');
}


function hpRenderFullMenuDishesHtml() {
  const av = (S.menu || []).filter(m => m.st !== 'hide');
  const kw = (hpFullMenuSearchKeyword || '').trim().toLowerCase();
  
  let filtered = av;
  if (kw) {
    filtered = filtered.filter(m => 
      (m.name && m.name.toLowerCase().includes(kw)) ||
      (hpLang === 'en' && hpTranslateDish(m.name).toLowerCase().includes(kw)) ||
      (m.cat && m.cat.toLowerCase().includes(kw)) ||
      (hpLang === 'en' && hpTranslateCat(m.cat).toLowerCase().includes(kw)) ||
      (m.area && m.area.toLowerCase().includes(kw))
    );
  }

  // Keep all categories rendered for seamless multi-category navigation & smooth scrolling

  if (filtered.length === 0) {
    return `
      <div class="hp-fullmenu-empty">
        <i class="fa-solid fa-magnifying-glass"></i>
        <h3>${hpT('emptyMenuTitle', 'Không tìm thấy món ăn nào phù hợp')}</h3>
        <p>${kw ? (hpLang === 'en' ? `No dishes found matching "<b>${esc(kw)}</b>".` : `Không có món ăn nào khớp với từ khóa "<b>${esc(kw)}</b>".`) : hpT('emptyMenuDesc', 'Chưa có món ăn nào trong danh mục này.')}</p>
        <button type="button" class="hp-btn-nav-book" style="padding:9px 20px;display:inline-flex;align-items:center;gap:6px" onclick="hpResetFullMenuFilter()">
          <i class="fa-solid fa-rotate-left"></i> <span>${hpT('emptyMenuBtn', 'Xem tất cả món ăn')}</span>
        </button>
      </div>
    `;
  }

  const cats = hpSortCategories([...new Set(filtered.map(m => m.cat || 'Món chính'))]);

  return `
    ${kw ? `
      <div style="margin-bottom:24px;font-size:15px;color:#766a5c;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;background:#ffffff;padding:12px 20px;border-radius:12px;border:1px solid #ebdccb;box-shadow:0 2px 8px rgba(0,0,0,0.03)">
        <div><i class="fa-solid fa-magnifying-glass" style="color:var(--hp-gold);margin-right:6px"></i> ${hpLang === 'en' ? `Search results for: "<b>${esc(kw)}</b>" — <b>${filtered.length}</b> dishes` : `Kết quả tìm kiếm cho: "<b>${esc(kw)}</b>" — <b>${filtered.length}</b> món`}</div>
        <button type="button" onclick="hpClearFullMenuSearch()" style="background:none;border:none;color:var(--hp-gold);font-weight:600;cursor:pointer;padding:0;text-decoration:underline">${hpLang === 'en' ? 'Clear search' : 'Xóa tìm kiếm'}</button>
      </div>
    ` : ''}

    ${cats.map(cat => {
      const items = filtered.filter(m => (m.cat || 'Món chính') === cat);
      const totalPages = Math.max(1, Math.ceil(items.length / HP_FULLMENU_PAGE_SIZE));
      let curPage = hpFullMenuCatPages[cat] || 0;
      if (curPage >= totalPages) curPage = totalPages - 1;
      if (curPage < 0) curPage = 0;
      hpFullMenuCatPages[cat] = curPage;

      const pageItems = items.slice(curPage * HP_FULLMENU_PAGE_SIZE, (curPage + 1) * HP_FULLMENU_PAGE_SIZE);
      const showPg = items.length >= 8 || totalPages > 1 || hpFullMenuSelectedCat !== 'all' || cat === 'Khai vị';

      return `
        <div class="hp-fullmenu-cat-block" id="hp-cat-${encodeURIComponent(cat)}" data-cat-block="${encodeURIComponent(cat)}" data-cat-raw="${esc(cat)}">
          <div class="hp-fullmenu-cat-header">
            <div class="hp-fullmenu-cat-title-row">
              <div class="hp-badge-gold"><i class="fa-solid ${hpGetCatIcon(cat)}"></i> ${esc(hpTranslateCat(cat)).toUpperCase()}</div>
              <span class="hp-cat-count">${items.length} ${items.length === 1 && hpLang === 'en' ? 'specialty dish' : hpT('specialDishesSuffix', 'món ăn đặc sắc')}</span>
            </div>
            <div class="hp-fullmenu-cat-divider-left"></div>
          </div>

          <div class="hp-fullmenu-grid">
            ${pageItems.map(m => {
              const imgUrl = hpGetDishImg(m);
              const meta = hpGetDishRating(m);
              const dishName = hpTranslateDish(m.name);
              return `
                <div class="hp-dish-box hp-fullmenu-dish-box" onclick="hpNavTo('booking', event)" style="cursor:pointer" title="${hpLang === 'en' ? `Click to book a table to enjoy ${esc(dishName)}` : `Nhấp để đặt bàn thưởng thức ${esc(m.name)}`}">
                  <div class="hp-dish-img-wrap">
                    <img src="${imgSrc(imgUrl)}" alt="${esc(dishName)}" loading="lazy">
                    ${m.st === 'out' ? `<span class="hp-fullmenu-status-badge out-of-stock"><i class="fa-solid fa-circle-exclamation"></i> ${hpT('soldOut', 'Tạm hết')}</span>` : ''}
                  </div>
                  <div class="hp-dish-info">
                    <div class="hp-dish-row-top">
                      <div class="hp-dish-title">${esc(dishName)}</div>
                      <div class="hp-dish-price-badge">${money(m.price)}</div>
                    </div>
                    <div class="hp-dish-rating">
                      <i class="fa-solid fa-star"></i> <b>${meta.star}</b>
                      <span class="hp-rev-count">(${meta.reviews} ${hpT('reviews', 'đánh giá')})</span>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          ${showPg ? `
            <div class="hp-fullmenu-pagination" aria-label="Phân trang danh mục ${esc(cat)}">
              <button type="button" class="hp-pg-btn hp-pg-prev" ${curPage <= 0 ? 'disabled' : ''} onclick="hpChangeFullMenuCatPage('${esc(cat)}', ${curPage - 1}, event)" title="${hpT('pagePrev', 'Trang trước')}" aria-label="${hpT('pagePrev', 'Trang trước')}">
                <i class="fa-solid fa-chevron-left"></i>
              </button>
              ${hpRenderFullMenuPaginationButtons(cat, curPage, totalPages)}
              <button type="button" class="hp-pg-btn hp-pg-next" ${curPage >= totalPages - 1 ? 'disabled' : ''} onclick="hpChangeFullMenuCatPage('${esc(cat)}', ${curPage + 1}, event)" title="${hpT('pageNext', 'Trang sau')}" aria-label="${hpT('pageNext', 'Trang sau')}">
                <i class="fa-solid fa-chevron-right"></i>
              </button>
            </div>
          ` : ''}
        </div>
      `;
    }).join('')}
  `;
}


function hpFilterFullMenuCat(cat, e) {
  hpOnCategoryClick(cat, e);
}


function hpOnFullMenuSearch(kw) {
  hpFullMenuSearchKeyword = kw;
  hpFullMenuCatPages = {};
  hpUpdateFullMenuDishesDom();
}


function hpClearFullMenuSearch() {
  hpFullMenuSearchKeyword = '';
  hpFullMenuCatPages = {};
  const inp = document.getElementById('hp-fullmenu-search-input');
  if (inp) {
    inp.value = '';
    inp.focus();
  }
  hpUpdateFullMenuDishesDom();
}


function hpResetFullMenuFilter() {
  hpFullMenuSelectedCat = 'all';
  hpFullMenuSearchKeyword = '';
  hpFullMenuCatPages = {};
  const inp = document.getElementById('hp-fullmenu-search-input');
  if (inp) inp.value = '';
  try {
    history.replaceState ? history.replaceState(null, '', '#full-menu') : (location.hash = '#full-menu');
  } catch(_) {}
  hpUpdateFullMenuDishesDom();
  document.querySelectorAll('.hp-fullmenu-cat-btn').forEach(btn => {
    btn.classList.toggle('active', !!btn.getAttribute('onclick')?.includes("'all'"));
  });
}


function hpUpdateFullMenuDishesDom() {
  const container = document.getElementById('hp-fullmenu-dishes-container');
  if (container) {
    container.innerHTML = hpRenderFullMenuDishesHtml();
  }
}



/* ==========================================================================
   SHARED HEADER & FOOTER COMPONENTS FOR ALL HOMEPAGE & SUBPAGES
   ========================================================================== */
function hpScrollToCategory(cat) {
  if (!cat || cat === 'all') {
    if (typeof hpSyncCatDropdownActive === 'function') hpSyncCatDropdownActive('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  // 1. Direct ID match
  let target = document.getElementById('hp-cat-' + encodeURIComponent(cat));

  // 2. data-cat-block match
  if (!target) {
    target = document.querySelector(`[data-cat-block="${encodeURIComponent(cat)}"]`);
  }

  // 3. Loose/fuzzy match across all blocks
  if (!target) {
    const blocks = document.querySelectorAll('.hp-fullmenu-cat-block');
    const cNorm = String(cat).toLowerCase().trim();
    for (const b of blocks) {
      const bCat = decodeURIComponent(b.getAttribute('data-cat-block') || '').toLowerCase().trim();
      const bRaw = (b.getAttribute('data-cat-raw') || '').toLowerCase().trim();
      if (bCat === cNorm || bRaw === cNorm ||
          (cNorm.includes('khai') && (bCat.includes('khai') || bRaw.includes('khai'))) ||
          (cNorm.includes('chính') && (bCat.includes('chính') || bRaw.includes('chính'))) ||
          ((cNorm.includes('lẩu') || cNorm.includes('nướng')) && (bCat.includes('lẩu') || bCat.includes('nướng') || bRaw.includes('lẩu') || bRaw.includes('nướng'))) ||
          (cNorm.includes('tráng') && (bCat.includes('tráng') || bRaw.includes('tráng'))) ||
          (cNorm.includes('uống') && (bCat.includes('uống') || bRaw.includes('uống'))) ||
          (cNorm.includes('trung') && (bCat.includes('trung') || bRaw.includes('trung')))) {
        target = b;
        break;
      }
    }
  }

  if (target) {
    const rawCat = target.getAttribute('data-cat-raw') || decodeURIComponent(target.getAttribute('data-cat-block') || '') || cat;
    if (typeof hpSyncCatDropdownActive === 'function') hpSyncCatDropdownActive(rawCat);
    const headerH = (document.querySelector('.hp-header')?.offsetHeight) || 75;
    const top = target.getBoundingClientRect().top + window.pageYOffset - headerH - 15;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: 'smooth'
    });
  }
}


function hpOnCategoryClick(cat, e) {
  if (e) {
    if (e.preventDefault) e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
  }

  // Immediately close and hide dropdown menus
  hpCloseAllDropdowns();

  // Close mobile drawer if open
  hpNavOpen = false;
  document.body.classList.remove('hp-menu-opened');
  const navEl = document.querySelector('.hp-nav-links');
  if (navEl) navEl.classList.remove('open');

  hpFullMenuSelectedCat = cat || 'all';

  // Update active state on all category dropdown links
  document.querySelectorAll('[data-menu-cat]').forEach(a => {
    const c = a.getAttribute('data-menu-cat');
    a.classList.toggle('active', c === cat || (cat === 'all' && c === 'all'));
  });

  const hashStr = (cat && cat !== 'all') ? ('#full-menu?cat=' + encodeURIComponent(cat)) : '#full-menu';

  if (hpSubPage === 'fullmenu') {
    try {
      history.replaceState ? history.replaceState(null, '', hashStr) : (location.hash = hashStr);
    } catch(_) {}
    if (hpFullMenuSearchKeyword) {
      hpFullMenuSearchKeyword = '';
      hpUpdateFullMenuDishesDom();
    }
    hpScrollToCategory(cat);
  } else {
    hpActiveNav = 'menu';
    hpSubPage = 'fullmenu';
    hpFullMenuSearchKeyword = '';
    try {
      history.pushState ? history.pushState(null, '', hashStr) : (location.hash = hashStr);
    } catch(_) {}
    render();
    setTimeout(() => {
      hpScrollToCategory(cat);
    }, 120);
  }
}


function hpRenderSharedHeader(opts) {
  opts = opts || {};
  const activeNav = opts.activeNav || '';
  const subPage = opts.subPage || '';
  const isStaffPreview = !!opts.isStaffPreview;
  const previewTitle = opts.previewTitle || (hpLang === 'en' ? 'Customer restaurant view.' : 'Trang nhà hàng dành cho thực khách.');

  const restName = (S.cfg && S.cfg.name && S.cfg.name !== 'Nhà hàng Demo') ? S.cfg.name : 'Hương Vị Việt';
  const slogan = (S.cfg && S.cfg.slogan && S.cfg.slogan !== 'Hương Vị Ẩm Thực Tinh Hoa') ? S.cfg.slogan : 'Tinh Hoa Ẩm Thực Việt';
  const phone = (S.cfg && S.cfg.phone) || '0123 456 789';
  const openTime = (S.cfg && S.cfg.open) || '8:00';
  const closeTime = (S.cfg && S.cfg.close) || '22:00';

  const restNameDisplay = (hpLang === 'en') ? (S.cfg && S.cfg.name && S.cfg.name !== 'Nhà hàng Demo' && S.cfg.name !== 'Hương Vị Việt' ? S.cfg.name : hpT('restName', 'Huong Vi Viet')) : restName;
  const sloganDisplay = (hpLang === 'en') ? hpT('slogan', 'Vietnamese Culinary Essence') : slogan;
  const hpLogoHtml = (S.cfg && S.cfg.logo) ? `<img src="${imgSrc(S.cfg.logo)}" alt="${esc(restNameDisplay)}" class="hp-brand-logo-img">` : (typeof lotusSvg !== 'undefined' ? lotusSvg : '');

  const catStats = typeof hpGetCategoryStats === 'function' ? hpGetCategoryStats() : [];

  const previewBanner = isStaffPreview ? `
    <div class="hp-preview-banner">
      <div class="hp-pb-info"><i class="fa-solid fa-eye"></i> <span><b>${hpLang === 'en' ? 'Staff Preview:' : 'Chế độ xem trước:'}</b> ${previewTitle}</span></div>
      <div class="hp-pb-acts">
        <button type="button" class="p" onclick="openHpEditor('${subPage || 'general'}')"><i class="fa-solid fa-pen-to-square"></i> <span class="hp-pb-txt-full">${hpLang === 'en' ? 'Edit Page' : 'Chỉnh sửa trang'}</span><span class="hp-pb-txt-short">${hpLang === 'en' ? 'Edit' : 'Sửa'}</span></button>
        <button type="button" onclick="page='set';render()" style="background:#fff;color:#1e293b;border:1px solid #cbd5e1"><i class="fa-solid fa-gear"></i> ${hpLang === 'en' ? 'Settings' : 'Cài đặt'}</button>
        <button type="button" onclick="backToApp()"><i class="fa-solid fa-arrow-left"></i> <span class="hp-pb-txt-full">${hpLang === 'en' ? 'Back to Admin' : 'Về trang quản trị'}</span><span class="hp-pb-txt-short">Quản trị</span></button>
      </div>
    </div>` : '';

  const isOtherActive = (['membership','promotions','recruitment'].includes(subPage) || ['membership','promotions','recruitment'].includes(activeNav));
  const isMenuActive = (subPage === 'fullmenu' || (!subPage && activeNav === 'menu'));
  const isAboutActive = (subPage === 'about' || (!subPage && activeNav === 'about'));
  const isHomeActive = (!subPage && (activeNav === 'home' || !activeNav));
  const isSpaceActive = (!subPage && activeNav === 'space');
  const isContactActive = (!subPage && activeNav === 'contact');
  const curMenuCat = (typeof hpFullMenuSelectedCat !== 'undefined' && hpFullMenuSelectedCat) ? hpFullMenuSelectedCat : 'all';

  return `
    ${previewBanner}
    <!-- Header / Navbar -->
    <header class="hp-header">
      <div class="hp-nav-container">
        <a href="#home" class="hp-brand" onclick="hpNavTo('home', event)">
          ${hpLogoHtml}
          <div class="hp-brand-text">
            <span class="hp-brand-title">${esc(restNameDisplay)}</span>
            <span class="hp-brand-sub">${esc(sloganDisplay)}</span>
          </div>
        </a>

        <nav class="hp-nav-links ${hpNavOpen ? 'open' : ''}">
          <!-- Header layout bên trong menu khi mở trên mobile / iPad -->
          <div class="hp-nav-drawer-header">
            <a href="#home" class="hp-brand" onclick="hpNavTo('home', event)">
              ${hpLogoHtml}
              <div class="hp-brand-text">
                <span class="hp-brand-title">${esc(restNameDisplay)}</span>
                <span class="hp-brand-sub">${esc(sloganDisplay)}</span>
              </div>
            </a>
            <div style="display:flex;align-items:center;gap:8px">
              <button type="button" class="hp-nav-drawer-close" onclick="hpCloseMobileNav()" aria-label="${hpT('close', 'Đóng menu')}" title="${hpT('close', 'Đóng menu')}">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>

          <div class="hp-nav-drawer-content">
            <a href="#home" data-nav="home" class="${isHomeActive ? 'active' : ''}" onclick="hpNavTo('home', event)">${hpT('home', 'Trang chủ')}</a>
            <a href="#about" data-nav="about" class="${isAboutActive ? 'active' : ''}" onclick="hpNavToAboutUs(event)">${hpT('about', 'Giới thiệu')}</a>
            
            <div class="hp-nav-item-dropdown ${hpSubMenuOpen ? 'open' : ''}" id="hp-menu-nav-wrap">
              <div class="hp-nav-dropdown-trigger">
                <a href="#full-menu" data-nav="menu" class="hp-nav-link-menu ${isMenuActive ? 'active' : ''}" onclick="hpNavToFullMenu('all', event)">
                  <span>${hpT('menu', 'Thực đơn')}</span>
                  <i class="fa-solid fa-chevron-down hp-nav-caret"></i>
                </a>
                <button type="button" class="hp-mobile-submenu-toggle" onclick="hpToggleSubMenu(event)" aria-label="${hpSubMenuOpen ? 'Thu gọn danh mục thực đơn' : 'Mở danh mục thực đơn'}" title="${hpSubMenuOpen ? 'Thu gọn danh mục' : 'Mở danh mục'}" aria-expanded="${hpSubMenuOpen ? 'true' : 'false'}">
                  <i class="fa-solid fa-chevron-down"></i>
                </button>
              </div>
              <div class="hp-nav-submenu ${hpSubMenuOpen ? 'show' : ''}">
                <a href="#full-menu" class="hp-submenu-item ${(isMenuActive && (curMenuCat === 'all' || !curMenuCat)) ? 'active' : ''}" data-menu-cat="all" onclick="hpOnCategoryClick('all', event)">
                  <span>${hpT('allMenu', 'Tất cả thực đơn')}</span>
                </a>
                ${catStats.map(cs => `
                  <a href="#full-menu" class="hp-submenu-item ${(isMenuActive && curMenuCat === cs.name) ? 'active' : ''}" data-menu-cat="${esc(cs.name)}" onclick="hpOnCategoryClick('${esc(cs.name)}', event)">
                    <span>${esc(hpTranslateCat(cs.name))}</span>
                  </a>
                `).join('')}
              </div>
            </div>

            <a href="#space" data-nav="space" class="${isSpaceActive ? 'active' : ''}" onclick="hpNavTo('space', event)">${hpT('space', 'Không gian')}</a>
            <a href="#contact" data-nav="contact" class="${isContactActive ? 'active' : ''}" onclick="hpNavTo('contact', event)">${hpT('contact', 'Liên hệ')}</a>
            <div class="hp-nav-item-dropdown ${hpOtherMenuOpen ? 'open' : ''}" id="hp-other-nav-wrap">
              <div class="hp-nav-dropdown-trigger">
                <a href="javascript:void(0)" data-nav="other" class="hp-nav-link-menu ${isOtherActive ? 'active' : ''}" onclick="hpToggleOtherMenu(event)">
                  <span>${hpT('otherNav', 'Khác')}</span>
                  <i class="fa-solid fa-chevron-down hp-nav-caret"></i>
                </a>
                <button type="button" class="hp-mobile-submenu-toggle" onclick="hpToggleOtherMenu(event)" aria-label="${hpOtherMenuOpen ? 'Thu gọn menu Khác' : 'Mở menu Khác'}" title="${hpOtherMenuOpen ? 'Thu gọn menu' : 'Mở menu'}" aria-expanded="${hpOtherMenuOpen ? 'true' : 'false'}">
                  <i class="fa-solid fa-chevron-down"></i>
                </button>
              </div>
              <div class="hp-nav-submenu hp-other-submenu ${hpOtherMenuOpen ? 'show' : ''}">
                <a href="#membership" class="hp-submenu-item ${subPage==='membership'?'active':''}" data-nav="membership" onclick="hpNavToMembership(event)">
                  <span>${hpT('membership', 'Ưu đãi hội viên')}</span>
                </a>
                <a href="#promotions" class="hp-submenu-item ${subPage==='promotions'?'active':''}" data-nav="promotions" onclick="hpNavToPromotions(event)">
                  <span>${hpT('promotions', 'Khuyến mãi')}</span>
                </a>
                <a href="#recruitment" class="hp-submenu-item ${subPage==='recruitment'?'active':''}" data-nav="recruitment" onclick="hpNavToRecruitment(event)">
                  <span>${hpT('recruitment', 'Tuyển dụng')}</span>
                </a>
              </div>
            </div>

            <div class="hp-nav-mobile-acts">
              <a href="#booking" class="hp-btn-nav-book" onclick="hpNavTo('booking', event)"><i class="fa-solid fa-calendar-check"></i> ${hpT('bookTableBtn', 'Đặt bàn')}</a>
              <div style="display:flex;align-items:center;gap:10px;margin-top:12px;padding-top:12px;border-top:1px solid #f0eae1">
                ${hpRenderLangBtn()}
                <span onclick="hpToggleLang()" style="font-size:13.5px;color:#4a4034;font-weight:500;cursor:pointer">${hpLang === 'en' ? 'Switch language' : 'Chuyển ngôn ngữ'}</span>
              </div>
            </div>

            <div class="hp-nav-mobile-info">
              <div class="hp-nav-mobile-info-item"><i class="fa-solid fa-phone"></i> <span>${hpT('hotline', 'Hotline:')} <b>${esc(phone)}</b></span></div>
              <div class="hp-nav-mobile-info-item"><i class="fa-solid fa-clock"></i> <span>${hpT('openingHours', 'Mở cửa: ' + esc(openTime) + ' - ' + esc(closeTime) + ' hàng ngày')}</span></div>
            </div>
          </div>
        </nav>

        <div class="hp-nav-actions">
          <button type="button" class="hp-search-btn" onclick="hpOpenSearchModal()" title="${hpT('searchTitle', 'Tìm kiếm món ăn')}" aria-label="${hpT('searchTitle', 'Tìm kiếm món ăn')}"><i class="fa-solid fa-magnifying-glass"></i></button>
          ${hpRenderLangBtn()}
          <a href="#booking" class="hp-btn-nav-book" onclick="hpNavTo('booking', event)"><i class="fa-solid fa-calendar-check"></i> ${hpT('bookTableBtn', 'Đặt bàn')}</a>
          <button type="button" class="hp-menu-toggle" onclick="hpToggleMobileNav(event)" aria-label="Menu" title="Menu"><i class="fa-solid fa-bars"></i></button>
        </div>
      </div>
    </header>
  `;
}


function hpRenderSharedFooter() {
  const restName = (S.cfg && S.cfg.name && S.cfg.name !== 'Nhà hàng Demo') ? S.cfg.name : 'Hương Vị Việt';
  const slogan = (S.cfg && S.cfg.slogan && S.cfg.slogan !== 'Hương Vị Ẩm Thực Tinh Hoa') ? S.cfg.slogan : 'Tinh Hoa Ẩm Thực Việt';
  const phone = (S.cfg && S.cfg.phone) || '0123 456 789';
  const addr = (S.cfg && S.cfg.addr) || 'Số 123 Nguyễn Văn Cừ, Long Biên, Hà Nội';
  const email = (S.cfg && S.cfg.email) || 'info@huongviviet.vn';
  const openTime = (S.cfg && S.cfg.open) || '8:00';
  const closeTime = (S.cfg && S.cfg.close) || '22:00';
  const restNameDisplay = (hpLang === 'en') ? (S.cfg && S.cfg.name && S.cfg.name !== 'Nhà hàng Demo' && S.cfg.name !== 'Hương Vị Việt' ? S.cfg.name : hpT('restName', 'Huong Vi Viet')) : restName;
  const sloganDisplay = (hpLang === 'en') ? hpT('slogan', 'Vietnamese Culinary Essence') : slogan;
  const addrDisplay = hpEnNoTone(addr);
  const hpFooterLogoHtml = (S.cfg && S.cfg.logo) ? `<img src="${imgSrc(S.cfg.logo)}" alt="${esc(restNameDisplay)}" class="hp-footer-logo-img">` : (typeof lotusSvg !== 'undefined' ? lotusSvg : '');
  const hpFb = (S.cfg && S.cfg.socialFb) || '#';
  const hpZalo = (S.cfg && S.cfg.socialZalo) || '#';
  const hpYt = (S.cfg && S.cfg.socialYoutube) || '#';
  const hpTt = (S.cfg && S.cfg.socialTiktok) || '#';
  const hpBio = hpLang === 'en' ? hpT('footerBio', 'Delivering exquisite Vietnamese flavors and memorable dining experiences.') : ((S.cfg && S.cfg.hpFooterBio) || 'Mang đến những món ăn ngon và trải nghiệm tuyệt vời nhất cho bạn.');
  const hpCopy = (S.cfg && S.cfg.hpCopyright) || ('© 2025 ' + restName + '. All rights reserved.');
  const hpCopyDisplay = hpEnNoTone(hpCopy);

  return `
    <!-- Footer -->
    <footer class="hp-footer" id="contact">
      <div class="hp-footer-container">
        <div class="hp-footer-grid">
          <div class="hp-footer-col">
            <div class="hp-footer-brand">
              ${hpFooterLogoHtml}
              <div>
                <div class="hp-footer-brand-title">${esc(restNameDisplay)}</div>
                <div class="hp-footer-brand-sub">${esc(sloganDisplay)}</div>
              </div>
            </div>
            <p class="hp-footer-bio">${esc(hpBio)}</p>
            <div class="hp-footer-socials">
              <a href="${esc(hpFb)}" target="_blank" class="hp-footer-soc-link" title="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
              <a href="${esc(hpZalo)}" target="_blank" class="hp-footer-soc-link" title="Zalo"><svg viewBox="0 0 24 24" style="width:14px;height:14px;fill:currentColor;display:inline-block;vertical-align:middle" xmlns="http://www.w3.org/2000/svg"><path d="M12.49 10.272v-.45h1.347v6.322h-.77a.576.576 0 0 1-.577-.573v.001a3.27 3.27 0 0 1-1.938.632a3.284 3.284 0 0 1-3.284-3.282a3.284 3.284 0 0 1 3.284-3.282a3.27 3.27 0 0 1 1.937.632zM6.919 7.79v.205c0 .382-.051.694-.3 1.06l-.03.034a8 8 0 0 0-.242.285L2.024 14.8h4.895v.768a.576.576 0 0 1-.577.576H0v-.362c0-.443.11-.641.25-.847L4.858 9.23H.192V7.79zm8.551 8.354a.48.48 0 0 1-.48-.48V7.79h1.441v8.354zM20.693 9.6a3.306 3.306 0 1 1 .002 6.612a3.306 3.306 0 0 1-.002-6.612m-10.14 5.253a1.932 1.932 0 1 0 0-3.863a1.932 1.932 0 0 0 0 3.863m10.14-.003a1.945 1.945 0 1 0 0-3.89a1.945 1.945 0 0 0 0 3.89"/></svg></a>
              <a href="${esc(hpYt)}" target="_blank" class="hp-footer-soc-link" title="YouTube"><i class="fa-brands fa-youtube"></i></a>
              <a href="${esc(hpTt)}" target="_blank" class="hp-footer-soc-link" title="TikTok"><i class="fa-brands fa-tiktok"></i></a>
            </div>
          </div>

          <div class="hp-footer-col">
            <div class="hp-footer-title">${hpT('footerQuickLinks', 'Liên kết nhanh')}</div>
            <ul class="hp-footer-links">
              <li><a href="#home" onclick="hpNavTo('home', event)">${hpT('home', 'Trang chủ')}</a></li>
              <li><a href="#about-us" onclick="hpNavToAboutUs(event)">${hpT('about', 'Giới thiệu')}</a></li>
              <li><a href="#full-menu" onclick="hpNavToFullMenu('all', event)">${hpT('viewFullMenu', 'Thực đơn')}</a></li>
              <li><a href="#space" onclick="hpNavTo('space', event)">${hpT('space', 'Không gian')}</a></li>
              <li><a href="#membership" onclick="hpNavToMembership(event)">${hpT('membership', 'Ưu đãi hội viên')}</a></li>
              <li><a href="#promotions" onclick="hpNavToPromotions(event)">${hpT('promotions', 'Khuyến mãi')}</a></li>
              <li><a href="#recruitment" onclick="hpNavToRecruitment(event)">${hpT('recruitment', 'Tuyển dụng')}</a></li>
              <li><a href="#booking" onclick="hpNavTo('booking', event)">${hpT('bookTableBtn', 'Đặt bàn')}</a></li>
              <li><a href="#contact" onclick="hpNavTo('contact', event)">${hpT('contact', 'Liên hệ')}</a></li>
            </ul>
          </div>

          <div class="hp-footer-col">
            <div class="hp-footer-title">${hpT('footerContact', 'Thông tin liên hệ')}</div>
            <ul class="hp-footer-contact-list">
              <li><i class="fa-solid fa-location-dot"></i> <span>${esc(addrDisplay)}</span></li>
              <li><i class="fa-solid fa-phone"></i> <span>${esc(phone)}</span></li>
              <li><i class="fa-solid fa-envelope"></i> <span>${esc(email)}</span></li>
              <li><i class="fa-solid fa-clock"></i> <span>${esc(openTime)} – ${esc(closeTime)} (${hpT('footerAllDays', 'Tất cả các ngày')})</span></li>
            </ul>
          </div>

          <div class="hp-footer-col">
            <div class="hp-footer-title">${hpT('footerNewsletter', 'Đăng ký nhận ưu đãi')}</div>
            <p style="font-size:13.5px;color:#8fa096;margin:0 0 12px">${hpT('footerNewsletterSub', 'Nhận thông tin khuyến mãi mới nhất')}</p>
            <form class="hp-footer-sub-form" onsubmit="hpSubscribe(event);return false;">
              <div style="position:relative;flex:1 1 auto;min-width:0">
                <i class="fa-regular fa-envelope" style="position:absolute;left:13px;top:50%;transform:translateY(-50%);color:#88988e;font-size:14px;pointer-events:none"></i>
                <input id="hp-sub-email" type="email" placeholder="${hpT('footerEmailPlaceholder', 'Nhập email của bạn')}" style="padding-left:36px;width:100%" required>
              </div>
              <button id="hp-sub-btn" type="submit" class="hp-footer-sub-btn">${hpT('footerSubscribeBtn', 'Đăng ký')}</button>
            </form>
            <div class="hp-footer-admin-wrap">
              <a href="#login" onclick="hpOpenAdminLogin(event);return false;" class="hp-footer-admin-link" title="${hpT('footerStaffLogin', 'Đăng nhập')}">
                <i class="fa-solid fa-user-shield"></i> <span>${hpT('footerStaffLogin', 'Đăng nhập')}</span>
              </a>
            </div>
          </div>
        </div>

        <div class="hp-footer-bottom">
          <div onclick="if(event.detail===2||event.ctrlKey)openLoginModal()" style="cursor:default" title="">${esc(hpCopyDisplay)}</div>
          <div class="hp-footer-bottom-links">
            <a href="#" onclick="alert(hpT('privacyAlert', 'Chính sách bảo mật thông tin khách hàng tuyệt đối.'));return false;">${hpT('footerPrivacy', 'Chính sách bảo mật')}</a>
            <span>|</span>
            <a href="#" onclick="alert(hpT('termsAlert', 'Điều khoản sử dụng dịch vụ.'));return false;">${hpT('footerTerms', 'Điều khoản sử dụng')}</a>
            <span>|</span>
            <a href="#" onclick="alert(hpT('sitemapAlert', 'Sitemap hệ thống website Hương Vị Việt.'));return false;">${hpT('footerSitemap', 'Sitemap')}</a>
          </div>
        </div>
      </div>
    </footer>
  `;
}


function hpRenderLoginModal(isStaffPreview) {
  if (isStaffPreview) return '';
  return `
    <div id="hp-login-modal" class="login-modal-overlay ${loginModalOpen ? 'on' : ''}" onclick="if(event.target===this)closeLoginModal()">
      <div class="login-modal-box">
        <button type="button" class="login-modal-close" onclick="closeLoginModal()" title="${hpT('close', 'Đóng')}" aria-label="${hpT('close', 'Đóng')}"><i class="fa-solid fa-xmark"></i></button>
        ${loginView()}
      </div>
    </div>`;
}


function hpFullMenuView(isStaffPreview = false) {
  const lg = logo();
  const restName = (S.cfg.name && S.cfg.name !== 'Nhà hàng Demo') ? S.cfg.name : 'Hương Vị Việt';
  const slogan = (S.cfg.slogan && S.cfg.slogan !== 'Hương Vị Ẩm Thực Tinh Hoa') ? S.cfg.slogan : 'Tinh Hoa Ẩm Thực Việt';
  const phone = S.cfg.phone || '0123 456 789';
  const addr = S.cfg.addr || 'Số 123 Nguyễn Văn Cừ, Long Biên, Hà Nội';
  const email = S.cfg.email || 'info@huongviviet.vn';
  const openTime = S.cfg.open || '8:00';
  const closeTime = S.cfg.close || '22:00';
  const desc = S.cfg.desc || S.cfg.heroDesc || S.cfg.storyDesc || 'Chúng tôi mang đến những món ăn truyền thống Việt Nam được chế biến từ nguyên liệu tươi ngon, cùng không gian tinh tế và dịch vụ chuyên nghiệp, nhằm mang lại trải nghiệm ẩm thực tuyệt vời nhất cho bạn.';
  const hpCopy = S.cfg.hpCopyright || ('© 2025 ' + restName + '. All rights reserved.');
  
  const restNameDisplay = (hpLang === 'en') ? (S.cfg.name && S.cfg.name !== 'Nhà hàng Demo' && S.cfg.name !== 'Hương Vị Việt' ? S.cfg.name : hpT('restName', 'Huong Vi Viet')) : restName;
  const sloganDisplay = (hpLang === 'en') ? hpT('slogan', 'Vietnamese Culinary Essence') : slogan;
  const addrDisplay = hpEnNoTone(addr);
  const hpCopyDisplay = hpEnNoTone(hpCopy);
  const descDisplay = (hpLang === 'en') ? hpT('aboutDesc', 'We bring authentic traditional Vietnamese cuisine crafted from the freshest ingredients, paired with an elegant ambiance and dedicated service to deliver the ultimate culinary experience for you.') : desc;

  const hpLogoHtml = S.cfg.logo ? `<img src="${imgSrc(S.cfg.logo)}" alt="${esc(restNameDisplay)}" class="hp-brand-logo-img">` : lotusSvg;
  const hpFooterLogoHtml = S.cfg.logo ? `<img src="${imgSrc(S.cfg.logo)}" alt="${esc(restNameDisplay)}" class="hp-footer-logo-img">` : lotusSvg;
  const hpFb = S.cfg.socialFb || '#';
  const hpZalo = S.cfg.socialZalo || '#';
  const hpYt = S.cfg.socialYoutube || '#';
  const hpTt = S.cfg.socialTiktok || '#';
  const hpMenuHeroBg = S.cfg.hpMenuHeroBg || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600&auto=format&fit=crop&q=80';

  const catStats = hpGetCategoryStats();
  const totalDishes = (S && S.menu ? S.menu : []).filter(m => m.st !== 'hide').length;

  const previewBanner = isStaffPreview ? `
    <div class="hp-preview-banner">
      <div class="hp-pb-info"><i class="fa-solid fa-eye"></i> <span><b>${hpLang === 'en' ? 'Staff Preview:' : 'Chế độ xem trước:'}</b> ${hpLang === 'en' ? 'Customer restaurant menu view.' : 'Thực đơn nhà hàng dành cho thực khách.'}</span></div>
      <div class="hp-pb-acts">
        <button type="button" class="p" onclick="hpNavTo('home')"><i class="fa-solid fa-house"></i> <span>${hpLang === 'en' ? 'Home' : 'Về Trang chủ'}</span></button>
        <button type="button" onclick="page='set';render()" style="background:#fff;color:#1e293b;border:1px solid #cbd5e1"><i class="fa-solid fa-gear"></i> ${hpLang === 'en' ? 'Settings' : 'Cài đặt'}</button>
        <button type="button" onclick="backToApp()"><i class="fa-solid fa-arrow-left"></i> <span class="hp-pb-txt-full">${hpLang === 'en' ? 'Back to Admin' : 'Về trang quản trị'}</span><span class="hp-pb-txt-short">Quản trị</span></button>
      </div>
    </div>` : '';

  const loginModalHtml = (!isStaffPreview) ? `
    <div id="hp-login-modal" class="login-modal-overlay ${loginModalOpen ? 'on' : ''}" onclick="if(event.target===this)closeLoginModal()">
      <div class="login-modal-box">
        <button type="button" class="login-modal-close" onclick="closeLoginModal()" title="${hpT('close', 'Đóng')}" aria-label="${hpT('close', 'Đóng')}"><i class="fa-solid fa-xmark"></i></button>
        ${loginView()}
      </div>
    </div>` : '';

  return `<div class="hp-wrapper hp-fullmenu-page">
    ${previewBanner}

    <!-- Header / Navbar -->
    <header class="hp-header">
      <div class="hp-nav-container">
        <a href="#home" class="hp-brand" onclick="hpNavTo('home', event)">
          ${hpLogoHtml}
          <div class="hp-brand-text">
            <span class="hp-brand-title">${esc(restNameDisplay)}</span>
            <span class="hp-brand-sub">${esc(sloganDisplay)}</span>
          </div>
        </a>

        <nav class="hp-nav-links ${hpNavOpen ? 'open' : ''}">
          <!-- Header layout bên trong menu khi mở trên mobile / iPad -->
          <div class="hp-nav-drawer-header">
            <a href="#home" class="hp-brand" onclick="hpNavTo('home', event)">
              ${hpLogoHtml}
              <div class="hp-brand-text">
                <span class="hp-brand-title">${esc(restNameDisplay)}</span>
                <span class="hp-brand-sub">${esc(sloganDisplay)}</span>
              </div>
            </a>
            <div style="display:flex;align-items:center;gap:8px">
              <button type="button" class="hp-nav-drawer-close" onclick="hpCloseMobileNav()" aria-label="${hpT('close', 'Đóng menu')}" title="${hpT('close', 'Đóng menu')}">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>

          <div class="hp-nav-drawer-content">
            <a href="#home" data-nav="home" onclick="hpNavTo('home', event)">${hpT('home', 'Trang chủ')}</a>
            <a href="#about" data-nav="about" onclick="hpNavTo('about', event)">${hpT('about', 'Giới thiệu')}</a>
            
            <div class="hp-nav-item-dropdown ${hpSubMenuOpen ? 'open' : ''}" id="hp-menu-nav-wrap">
              <div class="hp-nav-dropdown-trigger">
                <a href="#full-menu" data-nav="menu" class="hp-nav-link-menu active" onclick="hpNavTo('menu', event)">
                  <span>${hpT('menu', 'Thực đơn')}</span>
                  <i class="fa-solid fa-chevron-down hp-nav-caret"></i>
                </a>
                <button type="button" class="hp-mobile-submenu-toggle" onclick="hpToggleSubMenu(event)" aria-label="${hpSubMenuOpen ? 'Thu gọn danh mục thực đơn' : 'Mở danh mục thực đơn'}" title="${hpSubMenuOpen ? 'Thu gọn danh mục' : 'Mở danh mục'}" aria-expanded="${hpSubMenuOpen ? 'true' : 'false'}">
                  <i class="fa-solid fa-chevron-down"></i>
                </button>
              </div>
              <div class="hp-nav-submenu ${hpSubMenuOpen ? 'show' : ''}">
                <a href="#full-menu" class="hp-submenu-item ${(hpFullMenuSelectedCat === 'all' || !hpFullMenuSelectedCat) ? 'active' : ''}" data-menu-cat="all" onclick="hpFilterFullMenuCat('all', event)">
                  <span>${hpT('allMenu', 'Tất cả thực đơn')}</span>
                </a>
                ${catStats.map(cs => `
                  <a href="#full-menu" class="hp-submenu-item ${(hpFullMenuSelectedCat === cs.name) ? 'active' : ''}" data-menu-cat="${esc(cs.name)}" onclick="hpFilterFullMenuCat('${esc(cs.name)}', event)">
                    <span>${esc(hpTranslateCat(cs.name))}</span>
                  </a>
                `).join('')}
              </div>
            </div>

            <a href="#space" data-nav="space" onclick="hpNavTo('space', event)">${hpT('space', 'Không gian')}</a>
            <a href="#contact" data-nav="contact" onclick="hpNavTo('contact', event)">${hpT('contact', 'Liên hệ')}</a>
            <div class="hp-nav-item-dropdown ${hpOtherMenuOpen ? 'open' : ''}" id="hp-other-nav-wrap">
              <div class="hp-nav-dropdown-trigger">
                <a href="javascript:void(0)" data-nav="other" class="hp-nav-link-menu ${(['membership','promotions','recruitment'].includes(hpSubPage) || ['membership','promotions','recruitment'].includes(hpActiveNav)) ? 'active' : ''}" onclick="hpToggleOtherMenu(event)">
                  <span>${hpT('otherNav', 'Khác')}</span>
                  <i class="fa-solid fa-chevron-down hp-nav-caret"></i>
                </a>
                <button type="button" class="hp-mobile-submenu-toggle" onclick="hpToggleOtherMenu(event)" aria-label="${hpOtherMenuOpen ? 'Thu gọn menu Khác' : 'Mở menu Khác'}" title="${hpOtherMenuOpen ? 'Thu gọn menu' : 'Mở menu'}" aria-expanded="${hpOtherMenuOpen ? 'true' : 'false'}">
                  <i class="fa-solid fa-chevron-down"></i>
                </button>
              </div>
              <div class="hp-nav-submenu hp-other-submenu ${hpOtherMenuOpen ? 'show' : ''}">
                <a href="#membership" class="hp-submenu-item ${hpSubPage==='membership'?'active':''}" data-nav="membership" onclick="hpNavToMembership(event)">
                  <span>${hpT('membership', 'Ưu đãi hội viên')}</span>
                </a>
                <a href="#promotions" class="hp-submenu-item ${hpSubPage==='promotions'?'active':''}" data-nav="promotions" onclick="hpNavToPromotions(event)">
                  <span>${hpT('promotions', 'Khuyến mãi')}</span>
                </a>
                <a href="#recruitment" class="hp-submenu-item ${hpSubPage==='recruitment'?'active':''}" data-nav="recruitment" onclick="hpNavToRecruitment(event)">
                  <span>${hpT('recruitment', 'Tuyển dụng')}</span>
                </a>
              </div>
            </div>

            <div class="hp-nav-mobile-acts">
              <a href="#booking" class="hp-btn-nav-book" onclick="hpNavTo('booking', event)"><i class="fa-solid fa-calendar-check"></i> ${hpT('bookTableBtn', 'Đặt bàn')}</a>
              <div style="display:flex;align-items:center;gap:10px;margin-top:12px;padding-top:12px;border-top:1px solid #f0eae1">
                ${hpRenderLangBtn()}
                <span onclick="hpToggleLang()" style="font-size:13.5px;color:#4a4034;font-weight:500;cursor:pointer">${hpLang === 'en' ? 'Switch language' : 'Chuyển ngôn ngữ'}</span>
              </div>
            </div>

            <div class="hp-nav-mobile-info">
              <div class="hp-nav-mobile-info-item"><i class="fa-solid fa-phone"></i> <span>${hpT('hotline', 'Hotline:')} <b>${esc(phone)}</b></span></div>
              <div class="hp-nav-mobile-info-item"><i class="fa-solid fa-clock"></i> <span>${hpT('openingHours', 'Mở cửa: ' + esc(openTime) + ' - ' + esc(closeTime) + ' hàng ngày')}</span></div>
            </div>
          </div>
        </nav>

        <div class="hp-nav-actions">
          <button type="button" class="hp-search-btn" onclick="hpOpenSearchModal()" title="${hpT('searchTitle', 'Tìm kiếm món ăn')}" aria-label="${hpT('searchTitle', 'Tìm kiếm món ăn')}"><i class="fa-solid fa-magnifying-glass"></i></button>
          ${hpRenderLangBtn()}
          <a href="#booking" class="hp-btn-nav-book" onclick="hpNavTo('booking', event)"><i class="fa-solid fa-calendar-check"></i> ${hpT('bookTableBtn', 'Đặt bàn')}</a>
          <button type="button" class="hp-menu-toggle" onclick="hpToggleMobileNav(event)" aria-label="Menu" title="Menu"><i class="fa-solid fa-bars"></i></button>
        </div>
      </div>
    </header>

    <!-- Hero Header Section -->
    <section class="hp-fullmenu-hero" style="background: linear-gradient(rgba(14, 27, 21, 0.78), rgba(18, 36, 29, 0.88)), ${imageCss(hpMenuHeroBg)} center/cover no-repeat;">
      <div class="hp-fullmenu-hero-content">
        <div class="hp-badge-gold" style="margin:0 0 10px 0"><i class="fa-solid fa-utensils"></i> ${hpT('fullMenuHeroBadge', 'THỰC ĐƠN NHÀ HÀNG')}</div>
        <h1>${hpT('fullMenuHeroTitle', 'Danh Sách Món Ăn Nhà Hàng')}</h1>
        <p>${hpT('fullMenuHeroDesc', 'Khám phá trọn vẹn tinh hoa ẩm thực truyền thống và hiện đại của ' + esc(restNameDisplay) + ' với nguyên liệu tươi ngon được chế biến tỉ mỉ mỗi ngày.')}</p>
      </div>
    </section>

    <!-- Food Menu Grid Section -->
    <section class="hp-fullmenu-content-sec" id="hp-fullmenu-content-sec">
      <div id="hp-fullmenu-dishes-container">
        ${hpRenderFullMenuDishesHtml()}
      </div>
    </section>

    <!-- Bottom CTA Reservation Section -->
    <section class="hp-fullmenu-cta">
      <div class="hp-fullmenu-cta-inner">
        <div class="hp-badge-gold" style="margin:0 auto 8px"><i class="fa-solid fa-calendar-check"></i> ${hpT('bookingBadge', 'ĐẶT BÀN NGAY')}</div>
        <h2>${hpT('fullMenuCtaTitle', 'Quý khách đã chọn được món ăn ưng ý?')}</h2>
        <p>${hpT('fullMenuCtaDesc', 'Đặt bàn ngay hôm nay để nhận chỗ ngồi đẹp nhất cùng các ưu đãi đặc quyền từ nhà hàng. Gọi món nhanh chóng qua mã QR tại bàn.')}</p>
        <a href="#booking" onclick="hpNavTo('booking', event)" class="hp-btn-nav-book" style="padding:12px 28px;font-size:15px;display:inline-flex;align-items:center;gap:8px">
          <i class="fa-solid fa-utensils"></i> ${hpT('bookOnlineBtn', 'Đặt bàn trực tuyến ngay')}
        </a>
      </div>
    </section>

    <!-- Footer -->
    <footer id="contact" class="hp-footer">
      <div class="hp-footer-container">
        <div class="hp-footer-grid">
          <div class="hp-footer-col hp-footer-about">
            <div class="hp-footer-brand">
              ${hpFooterLogoHtml}
              <div class="hp-footer-brand-text">
                <span class="hp-footer-brand-title">${esc(restNameDisplay)}</span>
                <span class="hp-footer-brand-sub">${esc(sloganDisplay)}</span>
              </div>
            </div>
            <p class="hp-footer-desc">${esc(descDisplay)}</p>
            <div class="hp-footer-socials">
              <a href="${esc(hpFb)}" target="_blank" class="hp-footer-soc-link" title="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
              <a href="${esc(hpZalo)}" target="_blank" class="hp-footer-soc-link" title="Zalo"><svg viewBox="0 0 24 24" style="width:14px;height:14px;fill:currentColor;display:inline-block;vertical-align:middle" xmlns="http://www.w3.org/2000/svg"><path d="M12.49 10.272v-.45h1.347v6.322h-.77a.576.576 0 0 1-.577-.573v.001a3.27 3.27 0 0 1-1.938.632a3.284 3.284 0 0 1-3.284-3.282a3.284 3.284 0 0 1 3.284-3.282a3.27 3.27 0 0 1 1.937.632zM6.919 7.79v.205c0 .382-.051.694-.3 1.06l-.03.034a8 8 0 0 0-.242.285L2.024 14.8h4.895v.768a.576.576 0 0 1-.577.576H0v-.362c0-.443.11-.641.25-.847L4.858 9.23H.192V7.79zm8.551 8.354a.48.48 0 0 1-.48-.48V7.79h1.441v8.354zM20.693 9.6a3.306 3.306 0 1 1 .002 6.612a3.306 3.306 0 0 1-.002-6.612m-10.14 5.253a1.932 1.932 0 1 0 0-3.863a1.932 1.932 0 0 0 0 3.863m10.14-.003a1.945 1.945 0 1 0 0-3.89a1.945 1.945 0 0 0 0 3.89"/></svg></a>
              <a href="${esc(hpYt)}" target="_blank" class="hp-footer-soc-link" title="YouTube"><i class="fa-brands fa-youtube"></i></a>
              <a href="${esc(hpTt)}" target="_blank" class="hp-footer-soc-link" title="TikTok"><i class="fa-brands fa-tiktok"></i></a>
            </div>
          </div>

          <div class="hp-footer-col">
            <div class="hp-footer-title">${hpT('footerQuickLinks', 'Liên kết nhanh')}</div>
            <ul class="hp-footer-links">
              <li><a href="#home" onclick="hpNavTo('home', event)">${hpT('home', 'Trang chủ')}</a></li>
              <li><a href="#about-us" onclick="hpNavToAboutUs(event)">${hpT('about', 'Giới thiệu')}</a></li>
              <li><a href="#full-menu" onclick="hpNavToFullMenu('all', event)">${hpT('viewFullMenu', 'Thực đơn')}</a></li>
              <li><a href="#space" onclick="hpNavTo('space', event)">${hpT('space', 'Không gian')}</a></li>
              <li><a href="#membership" onclick="hpNavToMembership(event)">${hpT('membership', 'Ưu đãi hội viên')}</a></li>
              <li><a href="#promotions" onclick="hpNavToPromotions(event)">${hpT('promotions', 'Khuyến mãi')}</a></li>
              <li><a href="#recruitment" onclick="hpNavToRecruitment(event)">${hpT('recruitment', 'Tuyển dụng')}</a></li>
              <li><a href="#booking" onclick="hpNavTo('booking', event)">${hpT('bookTableBtn', 'Đặt bàn')}</a></li>
              <li><a href="#contact" onclick="hpNavTo('contact', event)">${hpT('contact', 'Liên hệ')}</a></li>
            </ul>
          </div>

          <div class="hp-footer-col">
            <div class="hp-footer-title">${hpT('footerContact', 'Thông tin liên hệ')}</div>
            <ul class="hp-footer-contact-list">
              <li><i class="fa-solid fa-location-dot"></i> <span>${esc(addrDisplay)}</span></li>
              <li><i class="fa-solid fa-phone"></i> <span>${esc(phone)}</span></li>
              <li><i class="fa-solid fa-envelope"></i> <span>${esc(email)}</span></li>
              <li><i class="fa-solid fa-clock"></i> <span>${esc(openTime)} – ${esc(closeTime)} (${hpT('footerAllDays', 'Tất cả các ngày')})</span></li>
            </ul>
          </div>

          <div class="hp-footer-col">
            <div class="hp-footer-title">${hpT('footerNewsletter', 'Đăng ký nhận ưu đãi')}</div>
            <p style="font-size:13.5px;color:#8fa096;margin:0 0 12px">${hpT('footerNewsletterSub', 'Nhận thông tin khuyến mãi mới nhất')}</p>
            <form class="hp-footer-sub-form" onsubmit="hpSubscribe(event);return false;">
              <div style="position:relative;flex:1 1 auto;min-width:0">
                <i class="fa-regular fa-envelope" style="position:absolute;left:13px;top:50%;transform:translateY(-50%);color:#88988e;font-size:14px;pointer-events:none"></i>
                <input id="hp-sub-email" type="email" placeholder="${hpT('footerEmailPlaceholder', 'Nhập email của bạn')}" style="padding-left:36px;width:100%" required>
              </div>
              <button id="hp-sub-btn" type="submit" class="hp-footer-sub-btn">${hpT('footerSubscribeBtn', 'Đăng ký')}</button>
            </form>
            <div class="hp-footer-admin-wrap">
              <a href="#login" onclick="hpOpenAdminLogin(event);return false;" class="hp-footer-admin-link" title="${hpT('footerStaffLogin', 'Đăng nhập')}">
                <i class="fa-solid fa-user-shield"></i> <span>${hpT('footerStaffLogin', 'Đăng nhập')}</span>
              </a>
            </div>
          </div>
        </div>

        <div class="hp-footer-bottom">
          <div onclick="if(event.detail===2||event.ctrlKey)openLoginModal()" style="cursor:default">${esc(hpCopyDisplay)}</div>
          <div class="hp-footer-bottom-links">
            <a href="#" onclick="alert(hpT('privacyAlert', 'Chính sách bảo mật thông tin khách hàng tuyệt đối.'));return false;">${hpT('footerPrivacy', 'Chính sách bảo mật')}</a>
            <span>|</span>
            <a href="#" onclick="alert(hpT('termsAlert', 'Điều khoản sử dụng dịch vụ.'));return false;">${hpT('footerTerms', 'Điều khoản sử dụng')}</a>
            <span>|</span>
            <a href="#" onclick="alert(hpT('sitemapAlert', 'Sitemap hệ thống website Hương Vị Việt.'));return false;">${hpT('footerSitemap', 'Sitemap')}</a>
          </div>
        </div>
      </div>
    </footer>

    ${loginModalHtml}
  </div>`;
}


function hpAboutUsView(isStaffPreview = false) {
  const lg = logo();
  const restName = (S.cfg.name && S.cfg.name !== 'Nhà hàng Demo') ? S.cfg.name : 'Hương Vị Việt';
  const slogan = (S.cfg.slogan && S.cfg.slogan !== 'Hương Vị Ẩm Thực Tinh Hoa') ? S.cfg.slogan : 'Tinh Hoa Ẩm Thực Việt';
  const phone = S.cfg.phone || '0123 456 789';
  const addr = S.cfg.addr || 'Số 123 Nguyễn Văn Cừ, Long Biên, Hà Nội';
  const email = S.cfg.email || 'info@huongviviet.vn';
  const openTime = S.cfg.open || '8:00';
  const closeTime = S.cfg.close || '22:00';
  const desc = S.cfg.desc || S.cfg.heroDesc || S.cfg.storyDesc || 'Chúng tôi mang đến những món ăn truyền thống Việt Nam được chế biến từ nguyên liệu tươi ngon, cùng không gian tinh tế và dịch vụ chuyên nghiệp, nhằm mang lại trải nghiệm ẩm thực tuyệt vời nhất cho bạn.';
  const hpAboutImg = S.cfg.hpAboutImg || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&auto=format&fit=crop&q=80';
  const hpAboutHeroBg = S.cfg.hpAboutHeroBg || 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=1600&auto=format&fit=crop&q=80';
  const hpCopy = S.cfg.hpCopyright || ('© 2025 ' + restName + '. All rights reserved.');
  
  const restNameDisplay = (hpLang === 'en') ? (S.cfg.name && S.cfg.name !== 'Nhà hàng Demo' && S.cfg.name !== 'Hương Vị Việt' ? S.cfg.name : hpT('restName', 'Huong Vi Viet')) : restName;
  const sloganDisplay = (hpLang === 'en') ? hpT('slogan', 'Vietnamese Culinary Essence') : slogan;
  const addrDisplay = hpEnNoTone(addr);
  const hpCopyDisplay = hpEnNoTone(hpCopy);
  const descDisplay = (hpLang === 'en') ? hpT('aboutDesc', 'We bring authentic traditional Vietnamese cuisine crafted from the freshest ingredients, paired with an elegant ambiance and dedicated service to deliver the ultimate culinary experience for you.') : desc;

  const hpLogoHtml = S.cfg.logo ? `<img src="${imgSrc(S.cfg.logo)}" alt="${esc(restNameDisplay)}" class="hp-brand-logo-img">` : lotusSvg;
  const hpFooterLogoHtml = S.cfg.logo ? `<img src="${imgSrc(S.cfg.logo)}" alt="${esc(restNameDisplay)}" class="hp-footer-logo-img">` : lotusSvg;
  const hpFb = S.cfg.socialFb || '#';
  const hpZalo = S.cfg.socialZalo || '#';
  const hpYt = S.cfg.socialYoutube || '#';
  const hpTt = S.cfg.socialTiktok || '#';
  const hpMenuHeroBg = S.cfg.hpMenuHeroBg || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600&auto=format&fit=crop&q=80';

  const catStats = hpGetCategoryStats();

  const previewBanner = isStaffPreview ? `
    <div class="hp-preview-banner">
      <div class="hp-pb-info"><i class="fa-solid fa-eye"></i> <span><b>${hpLang === 'en' ? 'Staff Preview:' : 'Chế độ xem trước:'}</b> ${hpLang === 'en' ? 'About restaurant view for customers.' : 'Giới thiệu về nhà hàng dành cho thực khách.'}</span></div>
      <div class="hp-pb-acts">
        <button type="button" class="p" onclick="hpNavTo('home')"><i class="fa-solid fa-house"></i> <span>${hpLang === 'en' ? 'Home' : 'Về Trang chủ'}</span></button>
        <button type="button" onclick="page='set';render()" style="background:#fff;color:#1e293b;border:1px solid #cbd5e1"><i class="fa-solid fa-gear"></i> ${hpLang === 'en' ? 'Settings' : 'Cài đặt'}</button>
        <button type="button" onclick="backToApp()"><i class="fa-solid fa-arrow-left"></i> <span class="hp-pb-txt-full">${hpLang === 'en' ? 'Back to Admin' : 'Về trang quản trị'}</span><span class="hp-pb-txt-short">Quản trị</span></button>
      </div>
    </div>` : '';

  const loginModalHtml = (!isStaffPreview) ? `
    <div id="hp-login-modal" class="login-modal-overlay ${loginModalOpen ? 'on' : ''}" onclick="if(event.target===this)closeLoginModal()">
      <div class="login-modal-box">
        <button type="button" class="login-modal-close" onclick="closeLoginModal()" title="${hpT('close', 'Đóng')}" aria-label="${hpT('close', 'Đóng')}"><i class="fa-solid fa-xmark"></i></button>
        ${loginView()}
      </div>
    </div>` : '';

  return `<div class="hp-wrapper hp-aboutpage">
    ${previewBanner}

    <!-- Header / Navbar -->
    <header class="hp-header">
      <div class="hp-nav-container">
        <a href="#home" class="hp-brand" onclick="hpNavTo('home', event)">
          ${hpLogoHtml}
          <div class="hp-brand-text">
            <span class="hp-brand-title">${esc(restNameDisplay)}</span>
            <span class="hp-brand-sub">${esc(sloganDisplay)}</span>
          </div>
        </a>

        <nav class="hp-nav-links ${hpNavOpen ? 'open' : ''}">
          <div class="hp-nav-drawer-header">
            <a href="#home" class="hp-brand" onclick="hpNavTo('home', event)">
              ${hpLogoHtml}
              <div class="hp-brand-text">
                <span class="hp-brand-title">${esc(restNameDisplay)}</span>
                <span class="hp-brand-sub">${esc(sloganDisplay)}</span>
              </div>
            </a>
            <div style="display:flex;align-items:center;gap:8px">
              <button type="button" class="hp-nav-drawer-close" onclick="hpCloseMobileNav()" aria-label="${hpT('close', 'Đóng menu')}" title="${hpT('close', 'Đóng menu')}">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>

          <div class="hp-nav-drawer-content">
            <a href="#home" data-nav="home" onclick="hpNavTo('home', event)">${hpT('home', 'Trang chủ')}</a>
            <a href="#about-us" data-nav="about" class="active" onclick="window.scrollTo({top:0,behavior:'smooth'});return false;">${hpT('about', 'Giới thiệu')}</a>
            
            <div class="hp-nav-item-dropdown ${hpSubMenuOpen ? 'open' : ''}" id="hp-menu-nav-wrap">
              <div class="hp-nav-dropdown-trigger">
                <a href="#full-menu" data-nav="menu" class="hp-nav-link-menu" onclick="hpNavToFullMenu('all', event)">
                  <span>${hpT('menu', 'Thực đơn')}</span>
                  <i class="fa-solid fa-chevron-down hp-nav-caret"></i>
                </a>
                <button type="button" class="hp-mobile-submenu-toggle" onclick="hpToggleSubMenu(event)" aria-label="${hpSubMenuOpen ? 'Thu gọn danh mục thực đơn' : 'Mở danh mục thực đơn'}" title="${hpSubMenuOpen ? 'Thu gọn danh mục' : 'Mở danh mục'}" aria-expanded="${hpSubMenuOpen ? 'true' : 'false'}">
                  <i class="fa-solid fa-chevron-down"></i>
                </button>
              </div>
              <div class="hp-nav-submenu ${hpSubMenuOpen ? 'show' : ''}">
                <a href="#full-menu" class="hp-submenu-item ${(hpSubPage === 'fullmenu' && (hpFullMenuSelectedCat === 'all' || !hpFullMenuSelectedCat)) ? 'active' : ''}" data-menu-cat="all" onclick="hpNavToMenuCat('all', event)">
                  <span>${hpT('allMenu', 'Tất cả thực đơn')}</span>
                </a>
                ${catStats.map(cs => `
                  <a href="#full-menu" class="hp-submenu-item ${(hpSubPage === 'fullmenu' && hpFullMenuSelectedCat === cs.name) ? 'active' : ''}" data-menu-cat="${esc(cs.name)}" onclick="hpNavToMenuCat('${esc(cs.name)}', event)">
                    <span>${esc(hpTranslateCat(cs.name))}</span>
                  </a>
                `).join('')}
              </div>
            </div>

            <a href="#space" data-nav="space" onclick="hpNavTo('space', event)">${hpT('space', 'Không gian')}</a>
            <a href="#contact" data-nav="contact" onclick="hpNavTo('contact', event)">${hpT('contact', 'Liên hệ')}</a>
            <div class="hp-nav-item-dropdown ${hpOtherMenuOpen ? 'open' : ''}" id="hp-other-nav-wrap">
              <div class="hp-nav-dropdown-trigger">
                <a href="javascript:void(0)" data-nav="other" class="hp-nav-link-menu ${(['membership','promotions','recruitment'].includes(hpSubPage) || ['membership','promotions','recruitment'].includes(hpActiveNav)) ? 'active' : ''}" onclick="hpToggleOtherMenu(event)">
                  <span>${hpT('otherNav', 'Khác')}</span>
                  <i class="fa-solid fa-chevron-down hp-nav-caret"></i>
                </a>
                <button type="button" class="hp-mobile-submenu-toggle" onclick="hpToggleOtherMenu(event)" aria-label="${hpOtherMenuOpen ? 'Thu gọn menu Khác' : 'Mở menu Khác'}" title="${hpOtherMenuOpen ? 'Thu gọn menu' : 'Mở menu'}" aria-expanded="${hpOtherMenuOpen ? 'true' : 'false'}">
                  <i class="fa-solid fa-chevron-down"></i>
                </button>
              </div>
              <div class="hp-nav-submenu hp-other-submenu ${hpOtherMenuOpen ? 'show' : ''}">
                <a href="#membership" class="hp-submenu-item ${hpSubPage==='membership'?'active':''}" data-nav="membership" onclick="hpNavToMembership(event)">
                  <span>${hpT('membership', 'Ưu đãi hội viên')}</span>
                </a>
                <a href="#promotions" class="hp-submenu-item ${hpSubPage==='promotions'?'active':''}" data-nav="promotions" onclick="hpNavToPromotions(event)">
                  <span>${hpT('promotions', 'Khuyến mãi')}</span>
                </a>
                <a href="#recruitment" class="hp-submenu-item ${hpSubPage==='recruitment'?'active':''}" data-nav="recruitment" onclick="hpNavToRecruitment(event)">
                  <span>${hpT('recruitment', 'Tuyển dụng')}</span>
                </a>
              </div>
            </div>

            <div class="hp-nav-mobile-acts">
              <a href="#booking" class="hp-btn-nav-book" onclick="hpNavTo('booking', event)"><i class="fa-solid fa-calendar-check"></i> ${hpT('bookTableBtn', 'Đặt bàn')}</a>
              <div style="display:flex;align-items:center;gap:10px;margin-top:12px;padding-top:12px;border-top:1px solid #f0eae1">
                ${hpRenderLangBtn()}
                <span onclick="hpToggleLang()" style="font-size:13.5px;color:#4a4034;font-weight:500;cursor:pointer">${hpLang === 'en' ? 'Switch language' : 'Chuyển ngôn ngữ'}</span>
              </div>
            </div>

            <div class="hp-nav-mobile-info">
              <div class="hp-nav-mobile-info-item"><i class="fa-solid fa-phone"></i> <span>${hpT('hotline', 'Hotline:')} <b>${esc(phone)}</b></span></div>
              <div class="hp-nav-mobile-info-item"><i class="fa-solid fa-clock"></i> <span>${hpT('openingHours', 'Mở cửa: ' + esc(openTime) + ' - ' + esc(closeTime) + ' hàng ngày')}</span></div>
            </div>
          </div>
        </nav>

        <div class="hp-nav-actions">
          <button type="button" class="hp-search-btn" onclick="hpOpenSearchModal()" title="${hpT('searchTitle', 'Tìm kiếm món ăn')}" aria-label="${hpT('searchTitle', 'Tìm kiếm món ăn')}"><i class="fa-solid fa-magnifying-glass"></i></button>
          ${hpRenderLangBtn()}
          <a href="#booking" class="hp-btn-nav-book" onclick="hpNavTo('booking', event)"><i class="fa-solid fa-calendar-check"></i> ${hpT('bookTableBtn', 'Đặt bàn')}</a>
          <button type="button" class="hp-menu-toggle" onclick="hpToggleMobileNav(event)" aria-label="Menu" title="Menu"><i class="fa-solid fa-bars"></i></button>
        </div>
      </div>
    </header>

    <!-- Hero Header Section -->
    <section class="hp-aboutpage-hero" style="background: linear-gradient(rgba(14, 27, 21, 0.78), rgba(18, 36, 29, 0.88)), ${imageCss(hpAboutHeroBg)} center/cover no-repeat;">
      <div class="hp-aboutpage-hero-inner">
        <div class="hp-badge-gold" style="margin:0 0 10px 0"><i class="fa-solid fa-book-open"></i> ${hpT('aboutBadge', 'VỀ CHÚNG TÔI')}</div>
        <h1>${hpLang === 'en' ? hpT('aboutPageHeroTitle', 'Huong Vi Viet – Essence of Vietnamese Cuisine') : `${esc(restName)} – Tinh Hoa Ẩm Thực Việt`}</h1>
        <p>${hpT('aboutPageHeroDesc', 'Hơn cả một bữa ăn, chúng tôi mang đến không gian sum vầy ấm cúng cùng những phong vị truyền thống thuần khiết, đánh thức trọn vẹn mọi giác quan của thực khách.')}</p>
        <div style="display:flex;justify-content:flex-start;gap:12px;flex-wrap:wrap">
          <a href="#booking" onclick="hpNavTo('booking', event)" class="hp-btn-nav-book" style="padding:11px 24px;font-size:14.5px"><i class="fa-solid fa-calendar-check"></i> ${hpT('bookExp', 'Đặt bàn trải nghiệm')}</a>
          <a href="#full-menu" onclick="hpNavToFullMenu('all', event)" class="hp-fullmenu-btn-order" style="display:inline-flex;align-items:center;gap:8px;padding:11px 24px;font-size:14.5px;font-weight:600;color:#ffffff!important;text-decoration:none!important;background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.4);border-radius:8px;backdrop-filter:blur(8px);box-shadow:0 4px 12px rgba(0,0,0,0.12);cursor:pointer"><i class="fa-solid fa-utensils"></i> ${hpT('exploreMenu', 'Khám phá thực đơn')}</a>
        </div>
      </div>
    </section>

    <!-- Brand Story Section -->
    <section class="hp-aboutpage-story-sec">
      <div class="hp-aboutpage-story-grid">
        <div class="hp-aboutpage-story-media">
          <img src="${imgSrc(hpAboutImg)}" alt="Không gian nhà hàng ${esc(restNameDisplay)}" class="hp-aboutpage-story-img-main" loading="lazy" decoding="async">
          <div class="hp-aboutpage-story-badge-exp">
            <b>15+</b>
            <span>${hpT('expBadgeText', 'Năm gìn giữ<br>tinh hoa ẩm thực')}</span>
          </div>
        </div>
        <div class="hp-aboutpage-story-text">
          <div class="hp-badge-gold"><i class="fa-solid fa-feather-pointed"></i> ${hpT('brandStoryBadge', 'CÂU CHUYỆN THƯƠNG HIỆU')}</div>
          <h2>${hpT('brandStoryTitle', 'Khởi Nguồn Từ Tình Yêu Với Nền Ẩm Thực Quê Hương')}</h2>
          <p>${hpT('brandStoryP1', 'Nhà hàng <b>' + esc(restNameDisplay) + '</b> được thành lập với khát khao lưu giữ và lan tỏa những phong vị truyền thống mộc mạc nhưng tinh tế của dải đất hình chữ S. Trong nhịp sống hiện đại vội vã, chúng tôi mong muốn tạo nên một chốn dừng chân bình yên, nơi thực khách được tìm về với những bữa cơm nhà chuẩn vị, thơm nồng và ngập tràn ký ức.')}</p>
          <p>${hpT('brandStoryP2', 'Mỗi món ăn tại nhà hàng là kết tinh từ sự am hiểu sâu sắc về văn hóa ẩm thực từng vùng miền — từ nét thanh tao của đất Bắc, vị đậm đà sâu lắng của miền Trung cho đến sự hào sảng, tươi mới của miền Nam ruột thịt.')}</p>
          <div class="hp-aboutpage-story-acts">
            <a href="#full-menu" onclick="hpNavToFullMenu('all', event)" class="hp-btn-nav-book" style="padding:10px 22px;font-size:14px"><i class="fa-solid fa-utensils"></i> ${hpT('viewFullMenuBtn', 'Xem toàn bộ menu')}</a>
            <a href="#space" onclick="hpNavTo('space', event)" class="hp-fullmenu-back-link" style="padding:10px 20px;font-size:14px"><i class="fa-solid fa-image"></i> ${hpT('viewSpace', 'Xem không gian quán')}</a>
          </div>
        </div>
      </div>
    </section>

    <!-- Core Pillars / Values Section -->
    <section class="hp-aboutpage-pillars-sec">
      <div class="hp-aboutpage-pillars-inner">
        <div style="text-align:center;max-width:700px;margin:0 auto">
          <div class="hp-badge-gold" style="margin:0 auto 10px"><i class="fa-solid fa-shield-halved"></i> ${hpT('pillarsBadge', 'NỀN TẢNG CHẤT LƯỢNG')}</div>
          <h2 style="font-family:var(--hp-font-serif);font-size:32px;color:#182d24;margin:0 0 12px">${hpT('pillarsTitle', '4 Giá Trị Cốt Lõi Tạo Nên Uy Tín')}</h2>
          <p style="color:#766a5c;font-size:15px;margin:0">${hpT('pillarsSubtitle', 'Chúng tôi cam kết mang lại sự an tâm tuyệt đối và trải nghiệm hài lòng nhất cho từng thực khách khi đặt chân đến quán.')}</p>
        </div>

        <div class="hp-aboutpage-pillars-grid">
          <div class="hp-aboutpage-pillar-card">
            <div class="hp-aboutpage-pillar-icon"><i class="fa-solid fa-leaf"></i></div>
            <h3>${hpT('pillar1Title', 'Nguyên Liệu Tươi Sạch')}</h3>
            <p>${hpT('pillar1Desc', '100% nguyên liệu tự nhiên được tuyển chọn khắt khe mỗi sớm, nguồn gốc rõ ràng, nói không với phụ gia độc hại.')}</p>
          </div>
          <div class="hp-aboutpage-pillar-card">
            <div class="hp-aboutpage-pillar-icon"><i class="fa-solid fa-fire-burner"></i></div>
            <h3>${hpT('pillar2Title', 'Nghệ Nhân Ẩm Thực')}</h3>
            <p>${hpT('pillar2Desc', 'Bếp trưởng hơn 15 năm kinh nghiệm, lưu giữ trọn vẹn công thức gia truyền và kỹ thuật chế biến chuẩn chỉ.')}</p>
          </div>
          <div class="hp-aboutpage-pillar-card">
            <div class="hp-aboutpage-pillar-icon"><i class="fa-solid fa-house-chimney"></i></div>
            <h3>${hpT('pillar3Title', 'Không Gian Ấm Cúng')}</h3>
            <p>${hpT('pillar3Desc', 'Thiết kế sang trọng kết hợp vật liệu gỗ truyền thống, tạo cảm giác thân mật, thư thái cho mọi cuộc gặp gỡ.')}</p>
          </div>
          <div class="hp-aboutpage-pillar-card">
            <div class="hp-aboutpage-pillar-icon"><i class="fa-solid fa-heart"></i></div>
            <h3>${hpT('pillar4Title', 'Phục Vụ Tận Tâm')}</h3>
            <p>${hpT('pillar4Desc', 'Đội ngũ nhân viên nồng hậu, chuyên nghiệp, phục vụ chu đáo như đón tiếp những người thân trở về nhà.')}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Chef & Philosophy Section -->
    <section class="hp-aboutpage-chef-sec">
      <div class="hp-aboutpage-chef-grid">
        <div class="hp-aboutpage-chef-info">
          <div class="hp-badge-gold"><i class="fa-solid fa-utensils"></i> ${hpT('chefBadge', 'TRIẾT LÝ NẤU ĂN')}</div>
          <h2 style="font-family:var(--hp-font-serif);font-size:32px;color:#182d24;margin:12px 0 16px;line-height:1.3">${hpT('chefTitle', 'Tâm Huyết Gửi Gắm Trong Từng Đĩa Ăn')}</h2>
          <p style="font-size:15.5px;line-height:1.8;color:#4a4034;text-align:justify">${hpT('chefDesc', 'Người xưa có câu "Bát ngát phong vị là bởi người đầu bếp có tâm". Tại ' + esc(restNameDisplay) + ', mỗi món ăn từ nồi nước dùng hầm xương trên 12 tiếng đến đĩa rau ghém giòn mát đều trải qua quá trình nêm nếm nghiêm ngặt, giữ trọn vị ngọt tự nhiên không phụ thuộc mì chính hay hương liệu nhân tạo.')}</p>
          <div class="hp-aboutpage-chef-quote">
            <p id="hp-chef-quote-text" data-full-text="${esc(hpT('chefQuote', '"Ẩm thực không đơn thuần là bữa ăn no, mà là phương tiện chuyên chở tình cảm, kết nối con người và lưu giữ văn hóa nguồn cội."'))}">${esc(hpT('chefQuote', '"Ẩm thực không đơn thuần là bữa ăn no, mà là phương tiện chuyên chở tình cảm, kết nối con người và lưu giữ văn hóa nguồn cội."'))}</p>
            <span class="hp-chef-quote-author">${hpT('chefAuthor', '— Bếp Trưởng Nhà Hàng ' + esc(restNameDisplay))}</span>
          </div>
        </div>
        <div>
          <img src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=900&auto=format&fit=crop&q=80" alt="Đội ngũ đầu bếp ${esc(restNameDisplay)}" class="hp-aboutpage-chef-img" loading="lazy" decoding="async">
        </div>
      </div>
    </section>

    <!-- Stats counter strip (4 Layout riêng & Bộ đếm số chạy từ 0) -->
    <section class="hp-aboutpage-stats-sec">
      <div class="hp-aboutpage-stats-inner">
        <div class="hp-aboutpage-stat-item">
          <div class="hp-aboutpage-stat-icon"><i class="fa-solid fa-award"></i></div>
          <b class="hp-stat-counter" data-target="15" data-suffix="+">0+</b>
          <span>${hpT('stat1', 'Năm phát triển & phục vụ')}</span>
        </div>
        <div class="hp-aboutpage-stat-item">
          <div class="hp-aboutpage-stat-icon"><i class="fa-solid fa-utensils"></i></div>
          <b class="hp-stat-counter" data-target="100" data-suffix="+">0+</b>
          <span>${hpT('stat2', 'Món ăn truyền thống chuẩn vị')}</span>
        </div>
        <div class="hp-aboutpage-stat-item">
          <div class="hp-aboutpage-stat-icon"><i class="fa-solid fa-users"></i></div>
          <b class="hp-stat-counter" data-target="50000" data-suffix="+" data-dots="true">0+</b>
          <span>${hpT('stat3', 'Lượt thực khách hài lòng mỗi năm')}</span>
        </div>
        <div class="hp-aboutpage-stat-item">
          <div class="hp-aboutpage-stat-icon"><i class="fa-solid fa-star"></i></div>
          <b class="hp-stat-counter" data-target="4.9" data-decimals="1" data-suffix=" ★">0.0 ★</b>
          <span>${hpT('stat4', 'Đánh giá từ khách hàng')}</span>
        </div>
      </div>
    </section>

    <!-- Bottom Reservation CTA Section -->
    <section class="hp-fullmenu-cta">
      <div class="hp-fullmenu-cta-inner">
        <div class="hp-badge-gold" style="margin:0 auto 8px"><i class="fa-solid fa-calendar-check"></i> ${hpT('bookingBadge', 'ĐẶT BÀN NGAY')}</div>
        <h2>${hpT('aboutCtaTitle', 'Trải nghiệm bữa tiệc đầm ấm tại ' + esc(restNameDisplay))}</h2>
        <p>${hpT('aboutCtaDesc', 'Hãy để chúng tôi đồng hành cùng Quý khách và người thân trong những phút giây sum vầy ý nghĩa nhất.')}</p>
        <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap">
          <a href="#booking" onclick="hpNavTo('booking', event)" class="hp-btn-nav-book" style="padding:12px 28px;font-size:15px;display:inline-flex;align-items:center;gap:8px">
            <i class="fa-solid fa-calendar-check"></i> ${hpT('bookOnlineBtn', 'Đặt bàn trực tuyến ngay')}
          </a>
          <a href="#full-menu" onclick="hpNavToFullMenu('all', event)" class="hp-fullmenu-btn-order" style="display:inline-flex;align-items:center;gap:8px;padding:12px 26px;font-size:15px;font-weight:600;color:#182d24!important;text-decoration:none!important;background:#ffffff;border:1.5px solid #ebdccb;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.04);cursor:pointer"><i class="fa-solid fa-utensils"></i> ${hpT('viewMenuDishesBtn', 'Xem thực đơn món ăn')}</a>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer id="contact" class="hp-footer">
      <div class="hp-footer-container">
        <div class="hp-footer-grid">
          <div class="hp-footer-col hp-footer-about">
            <div class="hp-footer-brand">
              ${hpFooterLogoHtml}
              <div class="hp-footer-brand-text">
                <span class="hp-footer-brand-title">${esc(restNameDisplay)}</span>
                <span class="hp-footer-brand-sub">${esc(sloganDisplay)}</span>
              </div>
            </div>
            <p class="hp-footer-desc">${esc(descDisplay)}</p>
            <div class="hp-footer-socials">
              <a href="${esc(hpFb)}" target="_blank" class="hp-footer-soc-link" title="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
              <a href="${esc(hpZalo)}" target="_blank" class="hp-footer-soc-link" title="Zalo"><svg viewBox="0 0 24 24" style="width:14px;height:14px;fill:currentColor;display:inline-block;vertical-align:middle" xmlns="http://www.w3.org/2000/svg"><path d="M12.49 10.272v-.45h1.347v6.322h-.77a.576.576 0 0 1-.577-.573v.001a3.27 3.27 0 0 1-1.938.632a3.284 3.284 0 0 1-3.284-3.282a3.284 3.284 0 0 1 3.284-3.282a3.27 3.27 0 0 1 1.937.632zM6.919 7.79v.205c0 .382-.051.694-.3 1.06l-.03.034a8 8 0 0 0-.242.285L2.024 14.8h4.895v.768a.576.576 0 0 1-.577.576H0v-.362c0-.443.11-.641.25-.847L4.858 9.23H.192V7.79zm8.551 8.354a.48.48 0 0 1-.48-.48V7.79h1.441v8.354zM20.693 9.6a3.306 3.306 0 1 1 .002 6.612a3.306 3.306 0 0 1-.002-6.612m-10.14 5.253a1.932 1.932 0 1 0 0-3.863a1.932 1.932 0 0 0 0 3.863m10.14-.003a1.945 1.945 0 1 0 0-3.89a1.945 1.945 0 0 0 0 3.89"/></svg></a>
              <a href="${esc(hpYt)}" target="_blank" class="hp-footer-soc-link" title="YouTube"><i class="fa-brands fa-youtube"></i></a>
              <a href="${esc(hpTt)}" target="_blank" class="hp-footer-soc-link" title="TikTok"><i class="fa-brands fa-tiktok"></i></a>
            </div>
          </div>

          <div class="hp-footer-col">
            <div class="hp-footer-title">${hpT('footerQuickLinks', 'Liên kết nhanh')}</div>
            <ul class="hp-footer-links">
              <li><a href="#home" onclick="hpNavTo('home', event)">${hpT('home', 'Trang chủ')}</a></li>
              <li><a href="#about-us" onclick="hpNavToAboutUs(event)">${hpT('about', 'Giới thiệu')}</a></li>
              <li><a href="#full-menu" onclick="hpNavToFullMenu('all', event)">${hpT('viewFullMenu', 'Thực đơn')}</a></li>
              <li><a href="#space" onclick="hpNavTo('space', event)">${hpT('space', 'Không gian')}</a></li>
              <li><a href="#membership" onclick="hpNavToMembership(event)">${hpT('membership', 'Ưu đãi hội viên')}</a></li>
              <li><a href="#promotions" onclick="hpNavToPromotions(event)">${hpT('promotions', 'Khuyến mãi')}</a></li>
              <li><a href="#recruitment" onclick="hpNavToRecruitment(event)">${hpT('recruitment', 'Tuyển dụng')}</a></li>
              <li><a href="#booking" onclick="hpNavTo('booking', event)">${hpT('bookTableBtn', 'Đặt bàn')}</a></li>
              <li><a href="#contact" onclick="hpNavTo('contact', event)">${hpT('contact', 'Liên hệ')}</a></li>
            </ul>
          </div>

          <div class="hp-footer-col">
            <div class="hp-footer-title">${hpT('footerContact', 'Thông tin liên hệ')}</div>
            <ul class="hp-footer-contact-list">
              <li><i class="fa-solid fa-location-dot"></i> <span>${esc(addrDisplay)}</span></li>
              <li><i class="fa-solid fa-phone"></i> <span>${esc(phone)}</span></li>
              <li><i class="fa-solid fa-envelope"></i> <span>${esc(email)}</span></li>
              <li><i class="fa-solid fa-clock"></i> <span>${esc(openTime)} – ${esc(closeTime)} (${hpT('footerAllDays', 'Tất cả các ngày')})</span></li>
            </ul>
          </div>

          <div class="hp-footer-col">
            <div class="hp-footer-title">${hpT('footerNewsletter', 'Đăng ký nhận ưu đãi')}</div>
            <p style="font-size:13.5px;color:#8fa096;margin:0 0 12px">${hpT('footerNewsletterSub', 'Nhận thông tin khuyến mãi mới nhất')}</p>
            <form class="hp-footer-sub-form" onsubmit="hpSubscribe(event);return false;">
              <div style="position:relative;flex:1 1 auto;min-width:0">
                <i class="fa-regular fa-envelope" style="position:absolute;left:13px;top:50%;transform:translateY(-50%);color:#88988e;font-size:14px;pointer-events:none"></i>
                <input id="hp-sub-email" type="email" placeholder="${hpT('footerEmailPlaceholder', 'Nhập email của bạn')}" style="padding-left:36px;width:100%" required>
              </div>
              <button id="hp-sub-btn" type="submit" class="hp-footer-sub-btn">${hpT('footerSubscribeBtn', 'Đăng ký')}</button>
            </form>
            <div class="hp-footer-admin-wrap">
              <a href="#login" onclick="hpOpenAdminLogin(event);return false;" class="hp-footer-admin-link" title="${hpT('footerStaffLogin', 'Đăng nhập')}">
                <i class="fa-solid fa-user-shield"></i> <span>${hpT('footerStaffLogin', 'Đăng nhập')}</span>
              </a>
            </div>
          </div>
        </div>

        <div class="hp-footer-bottom">
          <div onclick="if(event.detail===2||event.ctrlKey)openLoginModal()" style="cursor:default">${esc(hpCopyDisplay)}</div>
          <div class="hp-footer-bottom-links">
            <a href="#" onclick="alert(hpT('privacyAlert', 'Chính sách bảo mật thông tin khách hàng tuyệt đối.'));return false;">${hpT('footerPrivacy', 'Chính sách bảo mật')}</a>
            <span>|</span>
            <a href="#" onclick="alert(hpT('termsAlert', 'Điều khoản sử dụng dịch vụ.'));return false;">${hpT('footerTerms', 'Điều khoản sử dụng')}</a>
            <span>|</span>
            <a href="#" onclick="alert(hpT('sitemapAlert', 'Sitemap hệ thống website Hương Vị Việt.'));return false;">${hpT('footerSitemap', 'Sitemap')}</a>
          </div>
        </div>
      </div>
    </footer>

    ${loginModalHtml}
  </div>`;
}


function hpInitQuoteTypewriter() {
  const quoteSec = document.querySelector('.hp-aboutpage-chef-quote');
  const quoteEl = document.getElementById('hp-chef-quote-text') || (quoteSec ? quoteSec.querySelector('p') : null);
  if (!quoteSec || !quoteEl) return;

  const fullText = quoteEl.getAttribute('data-full-text') || quoteEl.textContent.trim();
  quoteEl.setAttribute('data-full-text', fullText);

  let animFrameId = null;
  let isTyping = false;
  let hideCursorTimer = null;

  const renderText = (currentText, showCursor) => {
    const cursorHtml = showCursor ? '<span class="hp-typewriter-cursor">|</span>' : '';
    if (!currentText) {
      quoteEl.innerHTML = cursorHtml;
      return;
    }
    const lastSpaceIdx = currentText.lastIndexOf(' ');
    if (lastSpaceIdx === -1) {
      quoteEl.innerHTML = `<span class="hp-typewriter-glue">${esc(currentText)}${cursorHtml}</span>`;
      return;
    }
    const lead = currentText.slice(0, lastSpaceIdx + 1);
    const trail = currentText.slice(lastSpaceIdx + 1);
    if (trail.length === 0) {
      // Kết thúc bằng dấu cách: gắn từ liền trước, dấu cách và con trỏ thành một khối không ngắt dòng
      const prevText = lead.slice(0, -1);
      const prevSpaceIdx = prevText.lastIndexOf(' ');
      const prevWord = prevSpaceIdx === -1 ? prevText : prevText.slice(prevSpaceIdx + 1);
      const beforePrev = prevSpaceIdx === -1 ? '' : prevText.slice(0, prevSpaceIdx + 1);
      quoteEl.innerHTML = `${esc(beforePrev)}<span class="hp-typewriter-glue">${esc(prevWord)} ${cursorHtml}</span>`;
      return;
    }
    quoteEl.innerHTML = `${esc(lead)}<span class="hp-typewriter-glue">${esc(trail)}${cursorHtml}</span>`;
  };

  const startTyping = () => {
    if (isTyping) return;
    isTyping = true;
    if (animFrameId) cancelAnimationFrame(animFrameId);
    if (hideCursorTimer) clearTimeout(hideCursorTimer);

    quoteSec.classList.add('hp-typing');
    quoteSec.classList.remove('hp-typed');

    renderText('', true);

    let charIdx = 0;
    let lastTime = performance.now();
    const charInterval = 22; // 22ms mỗi ký tự: nhịp gõ êm ái, sắc nét, con trỏ bám sát từng chữ

    const typeStep = (now) => {
      const delta = now - lastTime;
      if (delta >= charInterval) {
        const steps = Math.floor(delta / charInterval);
        charIdx = Math.min(charIdx + steps, fullText.length);
        lastTime = now;

        const currentText = fullText.slice(0, charIdx);
        const isDone = charIdx >= fullText.length;

        if (!isDone) {
          renderText(currentText, true);
        } else {
          isTyping = false;
          quoteSec.classList.remove('hp-typing');
          quoteSec.classList.add('hp-typed');
          // Giữ cursor nhấp nháy ở cuối câu trọn vẹn 1.5s rồi nhẹ nhàng ẩn đi
          renderText(fullText, true);
          hideCursorTimer = setTimeout(() => {
            if (quoteEl) quoteEl.textContent = fullText;
          }, 1800);
          return;
        }
      }
      animFrameId = requestAnimationFrame(typeStep);
    };

    animFrameId = requestAnimationFrame(typeStep);
  };

  const resetTyping = () => {
    if (animFrameId) cancelAnimationFrame(animFrameId);
    if (hideCursorTimer) clearTimeout(hideCursorTimer);
    isTyping = false;
    quoteSec.classList.remove('hp-typing', 'hp-typed');
    renderText('', true);
  };

  if ('IntersectionObserver' in window) {
    if (window._hpQuoteObserver) {
      try { window._hpQuoteObserver.disconnect(); } catch (_) {}
    }
    window._hpQuoteObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          startTyping();
        } else {
          // Khi cuộn ra khỏi vùng nhìn thấy thì reset để khi cuộn lại sẽ gõ lại từ đầu
          resetTyping();
        }
      });
    }, { threshold: 0.2 });
    window._hpQuoteObserver.observe(quoteSec);
  } else {
    const onScroll = () => {
      const rect = quoteSec.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.85 && rect.bottom > 50;
      if (inView) {
        startTyping();
      } else {
        resetTyping();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
}


function hpInitStatsCounters() {
  const container = document.querySelector('.hp-aboutpage-stats-sec');
  if (!container) return;

  const items = container.querySelectorAll('.hp-stat-counter');
  if (!items.length) return;

  const runAnimation = () => {
    items.forEach(el => {
      if (el.dataset.animating === 'true') return;
      el.dataset.animating = 'true';

      const target = parseFloat(el.getAttribute('data-target')) || 0;
      const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      const suffix = el.getAttribute('data-suffix') || '';
      const prefix = el.getAttribute('data-prefix') || '';
      const useDots = el.getAttribute('data-dots') === 'true';
      const duration = 1800; // 1.8s mượt mà
      const startTime = performance.now();

      const formatVal = (num) => {
        if (decimals > 0) return num.toFixed(decimals);
        const rounded = Math.round(num);
        if (useDots) {
          return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        }
        return rounded.toString();
      };

      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease-out cubic: chuyển động chạy nhanh lúc đầu và hãm phanh êm ái khi về đích
        const ease = 1 - Math.pow(1 - progress, 3);
        const current = ease * target;

        el.textContent = prefix + formatVal(current) + suffix;

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = prefix + formatVal(target) + suffix;
          el.dataset.animating = 'done';
        }
      };

      requestAnimationFrame(step);
    });
  };

  const resetAnimation = () => {
    items.forEach(el => {
      el.dataset.animating = 'false';
      const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      const suffix = el.getAttribute('data-suffix') || '';
      const prefix = el.getAttribute('data-prefix') || '';
      const initial = decimals > 0 ? (0).toFixed(decimals) : '0';
      el.textContent = prefix + initial + suffix;
    });
  };

  // Khởi tạo ban đầu hiển thị số 0
  items.forEach(el => {
    if (!el.dataset.animating || el.dataset.animating === 'false') {
      const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      const suffix = el.getAttribute('data-suffix') || '';
      const prefix = el.getAttribute('data-prefix') || '';
      const initial = decimals > 0 ? (0).toFixed(decimals) : '0';
      el.textContent = prefix + initial + suffix;
    }
  });

  if ('IntersectionObserver' in window) {
    if (window._hpStatsObserver) {
      try { window._hpStatsObserver.disconnect(); } catch(_) {}
    }
    window._hpStatsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          runAnimation();
        } else {
          // Khi cuộn ra khỏi vùng nhìn thấy thì reset về 0 để khi cuộn lại sẽ chạy lại từ 0
          resetAnimation();
        }
      });
    }, { threshold: 0.15 });
    window._hpStatsObserver.observe(container);
  } else {
    // Fallback khi không hỗ trợ IntersectionObserver
    const onScroll = () => {
      const rect = container.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.85 && rect.bottom > 50;
      if (inView) {
        runAnimation();
      } else if (rect.top > window.innerHeight || rect.bottom < 0) {
        resetAnimation();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
}


function hpInitAboutUsStoryAnimation() {
  const sec = document.querySelector('.hp-aboutpage-story-sec');
  if (!sec) return;

  sec.classList.add('hp-story-scroll-ready');

  if (window._hpAboutUsStoryObserver) {
    try { window._hpAboutUsStoryObserver.disconnect(); } catch (_) {}
  }

  const handleIntersect = (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        sec.classList.add('hp-in-view');
      } else {
        // Reset khi cuộn ra khỏi vùng nhìn thấy để khi cuộn lại sẽ chạy lại lần lượt từ ngoài vào
        sec.classList.remove('hp-in-view');
      }
    });
  };

  if ('IntersectionObserver' in window) {
    window._hpAboutUsStoryObserver = new IntersectionObserver(handleIntersect, {
      threshold: 0.15
    });
    window._hpAboutUsStoryObserver.observe(sec);
  } else {
    const onScroll = () => {
      const rect = sec.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.85 && rect.bottom > 60;
      if (inView) {
        sec.classList.add('hp-in-view');
      } else {
        sec.classList.remove('hp-in-view');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
}


function hpInitAboutUsPillarsAnimation() {
  const sec = document.querySelector('.hp-aboutpage-pillars-sec');
  if (!sec) return;

  sec.classList.add('hp-pillars-scroll-ready');

  if (window._hpAboutUsPillarsObserver) {
    try { window._hpAboutUsPillarsObserver.disconnect(); } catch (_) {}
  }

  const handleIntersect = (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        sec.classList.add('hp-in-view');
      } else {
        sec.classList.remove('hp-in-view');
      }
    });
  };

  if ('IntersectionObserver' in window) {
    window._hpAboutUsPillarsObserver = new IntersectionObserver(handleIntersect, {
      threshold: 0.15
    });
    window._hpAboutUsPillarsObserver.observe(sec);
  } else {
    const onScroll = () => {
      const rect = sec.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.85 && rect.bottom > 60;
      if (inView) {
        sec.classList.add('hp-in-view');
      } else {
        sec.classList.remove('hp-in-view');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
}


function hpInitAboutAnimation() {
  const sec = document.getElementById('about');
  if (!sec) return;

  sec.classList.add('hp-about-scroll-ready');

  if (window._hpAboutObserver) {
    try { window._hpAboutObserver.disconnect(); } catch (_) {}
  }

  const handleIntersect = (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        sec.classList.add('hp-in-view');
      } else {
        // Reset khi cuộn ra khỏi vùng nhìn thấy để khi cuộn lại sẽ chạy lại lần lượt từ ngoài vào
        sec.classList.remove('hp-in-view');
      }
    });
  };

  if ('IntersectionObserver' in window) {
    window._hpAboutObserver = new IntersectionObserver(handleIntersect, {
      threshold: 0.15
    });
    window._hpAboutObserver.observe(sec);
  } else {
    const onScroll = () => {
      const rect = sec.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.85 && rect.bottom > 60;
      if (inView) {
        sec.classList.add('hp-in-view');
      } else {
        sec.classList.remove('hp-in-view');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
}


function hpInitServicesAnimation() {
  const sec = document.getElementById('space') || document.querySelector('.hp-services-sec');
  if (!sec) return;

  sec.classList.add('hp-services-scroll-ready');

  if (window._hpServicesObserver) {
    try { window._hpServicesObserver.disconnect(); } catch (_) {}
  }

  const handleIntersect = (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        sec.classList.add('hp-in-view');
      } else {
        // Reset khi cuộn ra khỏi vùng nhìn thấy để khi cuộn lại sẽ chạy lại lần lượt
        sec.classList.remove('hp-in-view');
      }
    });
  };

  if ('IntersectionObserver' in window) {
    window._hpServicesObserver = new IntersectionObserver(handleIntersect, {
      threshold: 0.15
    });
    window._hpServicesObserver.observe(sec);
  } else {
    const onScroll = () => {
      const rect = sec.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.85 && rect.bottom > 60;
      if (inView) {
        sec.classList.add('hp-in-view');
      } else {
        sec.classList.remove('hp-in-view');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
}


function hpInitFeaturedAnimation() {
  const sec = document.getElementById('menu') || document.querySelector('.hp-featured-sec');
  if (!sec) return;

  sec.classList.add('hp-featured-scroll-ready');

  if (window._hpFeaturedObserver) {
    try { window._hpFeaturedObserver.disconnect(); } catch (_) {}
  }

  const handleIntersect = (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        sec.classList.add('hp-in-view');
      } else {
        // Reset khi cuộn ra khỏi vùng nhìn thấy để khi cuộn lại sẽ chạy lại lần lượt
        sec.classList.remove('hp-in-view');
      }
    });
  };

  if ('IntersectionObserver' in window) {
    window._hpFeaturedObserver = new IntersectionObserver(handleIntersect, {
      threshold: 0.15
    });
    window._hpFeaturedObserver.observe(sec);
  } else {
    const onScroll = () => {
      const rect = sec.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.85 && rect.bottom > 60;
      if (inView) {
        sec.classList.add('hp-in-view');
      } else {
        sec.classList.remove('hp-in-view');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
}


function hpInitFooterSocialAnimation() {
  const socWrappers = document.querySelectorAll('.hp-footer-socials');
  if (!socWrappers.length) return;

  socWrappers.forEach(wrap => {
    wrap.classList.add('hp-social-ready');
  });

  if (window._hpFooterSocialObserver) {
    try { window._hpFooterSocialObserver.disconnect(); } catch (_) {}
  }

  const handleIntersect = (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('hp-in-view');
      } else {
        // Reset khi cuộn ra khỏi vùng nhìn thấy để khi cuộn lại sẽ chạy từ bên trái vào
        entry.target.classList.remove('hp-in-view');
      }
    });
  };

  if ('IntersectionObserver' in window) {
    window._hpFooterSocialObserver = new IntersectionObserver(handleIntersect, {
      threshold: 0.1,
      rootMargin: '0px 0px 50px 0px'
    });
    socWrappers.forEach(wrap => window._hpFooterSocialObserver.observe(wrap));
  } else {
    const onScroll = () => {
      socWrappers.forEach(wrap => {
        const rect = wrap.getBoundingClientRect();
        const inView = rect.top < window.innerHeight && rect.bottom > 0;
        if (inView) {
          wrap.classList.add('hp-in-view');
        } else {
          wrap.classList.remove('hp-in-view');
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
}



/* ==========================================================================
   VIEW 1: TRANG ƯU ĐÃI HỘI VIÊN (MÔ HÌNH HYBRID KHÔNG CẦN ĐĂNG NHẬP)
   ========================================================================== */
function hpGetMemberProfileByPhone(phone) {
  const p = String(phone || '').replace(/[^0-9]/g, '');
  if (!p || p.length < 9) return null;

  let totalSpent = 0;
  let visitCount = 0;
  let custName = '';

  (S.inv || []).forEach(iv => {
    const ivPhone = String(iv.phone || iv.customerPhone || '').replace(/[^0-9]/g, '');
    if (ivPhone && (ivPhone.endsWith(p.slice(-9)) || p.endsWith(ivPhone.slice(-9)))) {
      totalSpent += (iv.tot || iv.total || 0);
      visitCount++;
      if (!custName && iv.customerName) custName = iv.customerName;
    }
  });

  if (!custName) {
    const res = (S.reservations || []).find(r => String(r.phone || '').replace(/[^0-9]/g, '').endsWith(p.slice(-9)));
    if (res) {
      custName = res.name;
      visitCount = Math.max(visitCount, 1);
    }
  }

  let tier = 'Thành viên Mới';
  let tierEn = 'New Member';
  let tierColor = '#cd7f32';
  let tierBg = 'rgba(205, 127, 50, 0.15)';
  let discountRate = 0;
  let pointRate = 3;
  let nextTier = 'Hạng Bạc';
  let nextTierEn = 'Silver Member';
  let nextTierSpend = 3000000;

  if (totalSpent >= 25000000) {
    tier = 'Hạng Kim Cương';
    tierEn = 'Diamond Member';
    tierColor = '#0284c7';
    tierBg = 'rgba(2, 132, 199, 0.2)';
    discountRate = 15;
    pointRate = 10;
    nextTier = 'Đã đạt hạng cao nhất';
    nextTierEn = 'Highest Tier Achieved';
    nextTierSpend = 0;
  } else if (totalSpent >= 10000000) {
    tier = 'Hạng Vàng';
    tierEn = 'Gold Member';
    tierColor = '#d97706';
    tierBg = 'rgba(217, 119, 6, 0.2)';
    discountRate = 10;
    pointRate = 8;
    nextTier = 'Hạng Kim Cương';
    nextTierEn = 'Diamond Member';
    nextTierSpend = 25000000;
  } else if (totalSpent >= 3000000) {
    tier = 'Hạng Bạc';
    tierEn = 'Silver Member';
    tierColor = '#64748b';
    tierBg = 'rgba(100, 116, 139, 0.2)';
    discountRate = 5;
    pointRate = 5;
    nextTier = 'Hạng Vàng';
    nextTierEn = 'Gold Member';
    nextTierSpend = 10000000;
  }

  const points = Math.floor(totalSpent * (pointRate / 100) / 1000);

  return {
    phone: phone,
    name: custName || (hpLang === 'en' ? 'Valued Guest' : 'Quý khách hàng'),
    tier,
    tierEn,
    tierColor,
    tierBg,
    discountRate,
    pointRate,
    points,
    totalSpent,
    visitCount,
    nextTier,
    nextTierEn,
    nextTierSpend: Math.max(0, nextTierSpend - totalSpent)
  };
}


function hpLookupMembership() {
  const input = document.getElementById('hp-mem-phone-input');
  const resultContainer = document.getElementById('hp-mem-lookup-result');
  if (!input || !resultContainer) return;
  const rawPhone = input.value.trim();
  if (!rawPhone || !/^[0-9+() -]{9,15}$/.test(rawPhone)) {
    alert(hpLang === 'en' ? 'Please enter a valid phone number (9-15 digits).' : 'Vui lòng nhập số điện thoại hợp lệ (9 - 15 chữ số).');
    return;
  }

  const prof = hpGetMemberProfileByPhone(rawPhone);
  if (prof && prof.visitCount > 0) {
    resultContainer.innerHTML = `
      <div class="hp-virtual-card">
        <div class="hp-vcard-header">
          <div class="hp-vcard-chip"></div>
          <div class="hp-vcard-tier" style="background:${prof.tierBg};color:${prof.tierColor};border:1px solid ${prof.tierColor}">
            <i class="fa-solid fa-crown"></i> ${hpLang === 'en' ? prof.tierEn : prof.tier}
          </div>
        </div>
        <div class="hp-vcard-num">VIP •••• •••• ${esc(prof.phone.slice(-4))}</div>
        <div class="hp-vcard-info">
          <div>
            <div class="hp-vcard-holder">${esc(prof.name)}</div>
            <div class="hp-vcard-phone"><i class="fa-solid fa-phone"></i> ${esc(prof.phone)}</div>
          </div>
          <div class="hp-vcard-stats">
            <div>
              <div class="hp-vcard-stat-val">${prof.discountRate}%</div>
              <div class="hp-vcard-stat-lbl">${hpLang === 'en' ? 'Discount Rate' : 'Giảm tại quầy'}</div>
            </div>
            <div>
              <div class="hp-vcard-stat-val">${prof.points.toLocaleString('vi-VN')}</div>
              <div class="hp-vcard-stat-lbl">${hpLang === 'en' ? 'Points' : 'Điểm tích lũy'}</div>
            </div>
          </div>
        </div>
        ${prof.nextTierSpend > 0 ? `
          <div style="margin-top:16px;padding-top:12px;border-top:1px dashed rgba(255,255,255,0.15);font-size:12.5px;color:#d1c7bc;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <span><i class="fa-solid fa-arrow-trend-up" style="color:#b8863b"></i> ${hpLang === 'en' ? `Spend an additional <b>${money(prof.nextTierSpend)}</b> to reach <b>${prof.nextTierEn || prof.nextTier}</b>` : `Tiêu thêm <b>${money(prof.nextTierSpend)}</b> để nâng lên <b>${prof.nextTier}</b>`}</span>
            <button type="button" class="hp-btn-nav-book" style="padding:6px 14px;font-size:12px;margin:0;width:auto;border-radius:6px" onclick="hpNavTo('booking')"><i class="fa-solid fa-calendar-check"></i> ${hpLang === 'en' ? 'Book & Earn Points' : 'Đặt bàn tích điểm'}</button>
          </div>
        ` : ''}
      </div>
    `;
  } else {
    resultContainer.innerHTML = `
      <div style="background:#ffffff;border:1px solid #b8863b;border-radius:14px;padding:22px;box-shadow:0 8px 24px rgba(0,0,0,0.08);text-align:center">
        <div style="width:48px;height:48px;border-radius:50%;background:#fcf6eb;color:#b8863b;display:flex;align-items:center;justify-content:center;margin:0 auto 12px;font-size:22px">
          <i class="fa-solid fa-id-card"></i>
        </div>
        <h4 style="font-family:'Noto Sans', system-ui, -apple-system, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;font-size:17px;color:#231d17;margin:0 0 6px">${hpLang === 'en' ? 'Phone Number Ready to Activate!' : 'Số Điện Thoại Đã Sẵn Sàng Kích Hoạt!'}</h4>
        <p style="font-size:13.5px;color:#635747;line-height:1.5;margin:0 0 14px">${hpLang === 'en' ? `Phone number <b>${esc(rawPhone)}</b> has no previous dining history. Simply <b>book a table online</b> or mention your phone number at checkout to automatically create your member profile and start earning points immediately!` : `Số điện thoại <b>${esc(rawPhone)}</b> chưa phát sinh lịch sử dùng bữa trước đây. Quý khách chỉ cần <b>Đặt bàn trực tuyến</b> hoặc đọc SĐT khi ăn tại quầy thu ngân, hệ thống sẽ tự động tạo hồ sơ thành viên và cộng điểm ngay lập tức!`}</p>
        <button type="button" class="hp-btn-nav-book" style="display:inline-flex;align-items:center;gap:6px;padding:10px 22px;font-size:13.5px" onclick="hpNavTo('booking')">
          <i class="fa-solid fa-calendar-check"></i> ${hpLang === 'en' ? 'Book & Earn Points Now' : 'Đặt bàn tích điểm ngay'}
        </button>
      </div>
    `;
  }
}


function hpToggleFaq(idx) {
  const ans = document.getElementById('hp-faq-ans-' + idx);
  const icon = document.getElementById('hp-faq-icon-' + idx);
  if (!ans || !icon) return;
  const isHidden = ans.style.display === 'none';
  ans.style.display = isHidden ? 'block' : 'none';
  icon.className = isHidden ? 'fa-solid fa-chevron-up' : 'fa-solid fa-chevron-down';
}


function hpMembershipView(isStaffPreview = false) {
  const restName = (S.cfg && S.cfg.name && S.cfg.name !== 'Nhà hàng Demo') ? S.cfg.name : 'Hương Vị Việt';
  const slogan = (S.cfg && S.cfg.slogan && S.cfg.slogan !== 'Hương Vị Ẩm Thực Tinh Hoa') ? S.cfg.slogan : 'Tinh Hoa Ẩm Thực Việt';
  const phone = (S.cfg && S.cfg.phone) || '0123 456 789';
  const addr = (S.cfg && S.cfg.addr) || 'Số 123 Nguyễn Văn Cừ, Long Biên, Hà Nội';
  const email = (S.cfg && S.cfg.email) || 'info@huongviviet.vn';
  const openTime = (S.cfg && S.cfg.open) || '8:00';
  const closeTime = (S.cfg && S.cfg.close) || '22:00';
  const restNameDisplay = (hpLang === 'en') ? (S.cfg && S.cfg.name && S.cfg.name !== 'Nhà hàng Demo' && S.cfg.name !== 'Hương Vị Việt' ? S.cfg.name : hpT('restName', 'Huong Vi Viet')) : restName;
  const sloganDisplay = (hpLang === 'en') ? hpT('slogan', 'Vietnamese Culinary Essence') : slogan;
  const addrDisplay = hpEnNoTone(addr);

  return `
  <div class="hp-wrapper">
    ${hpRenderSharedHeader({
      activeNav: 'other',
      subPage: 'membership',
      isStaffPreview,
      previewTitle: hpLang === 'en' ? 'Customer loyalty & membership view.' : 'Trang Ưu Đãi Hội Viên dành cho thực khách.'
    })}

    ${`<!-- Hero Section -->
    <section class="hp-subpage-hero">
      <div class="hp-subpage-hero-inner">
        <div class="hp-subpage-badge"><i class="fa-solid fa-crown"></i> ${esc(S.cfg && S.cfg.hpMemBadge ? S.cfg.hpMemBadge : (hpLang === 'en' ? 'LOYALTY & MEMBERSHIP PROGRAM' : 'CHƯƠNG TRÌNH KHÁCH HÀNG THÂN THIẾT'))}</div>
        <h1 class="hp-subpage-title">${hpLang === 'en' ? (esc(restNameDisplay) + ' Member Privileges') : ('Đặc Quyền Hội Viên ' + esc(restNameDisplay))}</h1>
        <p class="hp-subpage-desc">${hpLang === 'en' ? 'Smart <b>Hybrid Model</b>: Automatic points accumulation via <b>Phone Number</b> – No tedious account registration or password memory. Booking earns points, reading phone number gets instant discounts at checkout!' : 'Mô hình <b>Hybrid thông minh</b>: Tích điểm tự động qua <b>Số Điện Thoại</b> – Tuyệt đối không cần tạo tài khoản rườm rà hay ghi nhớ mật khẩu. Đặt bàn là tích điểm, đọc SĐT là được giảm giá ngay tại thu ngân!'}</p>
        
        <!-- Tra cứu hội viên theo SĐT -->
        <div class="hp-member-lookup-wrap">
          <i class="fa-solid fa-phone" style="color:#b8863b;margin-left:14px;font-size:16px"></i>
          <input id="hp-mem-phone-input" class="hp-member-lookup-input" type="tel" placeholder="${hpLang === 'en' ? 'Enter Phone Number to check points & tier...' : 'Nhập Số Điện Thoại để tra cứu điểm & hạng thẻ...'}" onkeydown="if(event.key==='Enter')hpLookupMembership()">
          <button type="button" class="hp-member-lookup-btn" onclick="hpLookupMembership()"><i class="fa-solid fa-magnifying-glass"></i> ${hpLang === 'en' ? 'Check Now' : 'Tra cứu ngay'}</button>
        </div>
        <div id="hp-mem-lookup-result" class="hp-lookup-result-box"></div>
      </div>
    </section>

    <!-- 3 Trụ Cột Mô Hình Hybrid -->
    <section class="hp-subpage-sec">
      <div class="hp-sec-head-center">
        <div class="hp-badge-gold" style="margin-bottom:8px"><i class="fa-solid fa-bolt"></i> ${esc(S.cfg && S.cfg.hpMemPerksBadge ? S.cfg.hpMemPerksBadge : (hpLang === 'en' ? 'MAXIMUM CONVENIENCE' : 'TRẢI NGHIỆM TIỆN LỢI TỐI ĐA'))}</div>
        <h2>${esc(S.cfg && S.cfg.hpMemPerksTitle ? S.cfg.hpMemPerksTitle : (hpLang === 'en' ? 'Why Choose Our Hybrid Membership?' : 'Tại Sao Chọn Mô Hình Hội Viên Hybrid?'))}</h2>
        <p>${esc(S.cfg && S.cfg.hpMemPerksDesc ? S.cfg.hpMemPerksDesc : (hpLang === 'en' ? 'Enjoy seamless dining without cumbersome login steps while receiving top-tier VIP privileges.' : 'Giữ trọn vẹn sự tinh gọn cho thực khách, loại bỏ 100% rào cản đăng nhập phức tạp mà vẫn hưởng trọn đặc quyền cao cấp nhất.'))}</p>
      </div>

      <div class="hp-hybrid-grid">
        ${getHpMemPerks().map(pk => `
          <div class="hp-hybrid-card">
            <div class="hp-hybrid-icon"><i class="${esc(pk.icon || 'fa-solid fa-star')}"></i></div>
            <h3>${esc(pk.title)}</h3>
            <p>${esc(pk.desc)}</p>
          </div>
        `).join('')}
      </div>
    </section>

    <!-- Bảng 4 Hạng Thẻ & Đặc Quyền -->
    <section class="hp-subpage-sec hp-subpage-sec-alt">
      <div class="hp-sec-head-center">
        <div class="hp-badge-gold" style="margin-bottom:8px"><i class="fa-solid fa-gem"></i> ${esc(S.cfg && S.cfg.hpMemTiersBadge ? S.cfg.hpMemTiersBadge : (hpLang === 'en' ? 'REWARDS POLICY' : 'CHÍNH SÁCH ĐÃI NGỘ'))}</div>
        <h2>${esc(S.cfg && S.cfg.hpMemTiersTitle ? S.cfg.hpMemTiersTitle : (hpLang === 'en' ? '4 Membership Tiers & Privileges' : '4 Hạng Thẻ Hội Viên & Đặc Quyền'))}</h2>
        <p>${esc(S.cfg && S.cfg.hpMemTiersDesc ? S.cfg.hpMemTiersDesc : (hpLang === 'en' ? 'The more you spend, the greater the rewards. Points can be redeemed for dishes or deducted directly from your bill.' : 'Chi tiêu càng nhiều, quyền lợi càng lớn. Điểm thưởng có thể quy đổi thành món ăn hoặc khấu trừ trực tiếp vào hóa đơn.'))}</p>
      </div>

      <div class="hp-tiers-grid">
        ${getHpMemTiers().map(t => `
          <div class="hp-tier-card ${t.highlight ? 'highlight' : ''}">
            <div class="hp-tier-head">
              <div class="hp-tier-icon" style="background:${t.iconBg || '#fcf6eb'};color:${t.iconColor || '#cd7f32'}"><i class="${t.icon || 'fa-solid fa-crown'}"></i></div>
              <div class="hp-tier-name">${esc(t.name)}</div>
              <div class="hp-tier-spend">${esc(t.spend)}</div>
              <div class="hp-tier-discount-badge" style="background:${t.iconBg || '#fcf6eb'};color:${t.iconColor || '#cd7f32'}">${esc(t.badge)}</div>
            </div>
            <div class="hp-tier-body">
              <ul class="hp-tier-perks">
                ${(t.perks || []).map(pk => `<li><i class="fa-solid fa-circle-check"></i> ${esc(pk)}</li>`).join('')}
              </ul>
            </div>
          </div>
        `).join('')}
      </div>
    </section>

    <!-- FAQ Section -->
    <section class="hp-subpage-sec">
      <div class="hp-sec-head-center">
        <h2>${esc(S.cfg && S.cfg.hpMemFaqTitle ? S.cfg.hpMemFaqTitle : (hpLang === 'en' ? 'Frequently Asked Questions About Hybrid Membership' : 'Câu Hỏi Thường Gặp Về Hội Viên Hybrid'))}</h2>
        <p>${esc(S.cfg && S.cfg.hpMemFaqDesc ? S.cfg.hpMemFaqDesc : (hpLang === 'en' ? 'Answers to common questions so you can comfortably enjoy all dining privileges.' : 'Giải đáp thắc mắc để bạn an tâm tận hưởng trọn vẹn đặc quyền ẩm thực.'))}</p>
      </div>

      <div style="max-width:800px;margin:0 auto">
        ${getHpMemFaqs().map((f, i) => `
          <div class="hp-faq-item">
            <div class="hp-faq-question" onclick="hpToggleFaq(${i + 1})">
              <span>${esc(f.q)}</span>
              <i class="fa-solid fa-chevron-down" id="hp-faq-icon-${i + 1}"></i>
            </div>
            <div class="hp-faq-answer" id="hp-faq-ans-${i + 1}" style="display:none">
              ${esc(f.a)}
            </div>
          </div>
        `).join('')}
      </div>

      <!-- CTA -->
      <div style="text-align:center;margin-top:40px">
        <a href="#booking" class="hp-btn-nav-book" onclick="hpNavTo('booking', event)" style="display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:12px 30px;font-size:15px;text-decoration:none;border-radius:10px;width:auto;max-width:max-content;margin:0 auto;box-shadow:0 6px 18px rgba(184,134,59,0.28)">
          <i class="fa-solid fa-calendar-check"></i> ${hpLang === 'en' ? 'Book a Table & Earn Points Today' : 'Đặt bàn tích điểm ngay hôm nay'}
        </a>
      </div>
    </section>

    <!-- Footer -->`}

    ${hpRenderSharedFooter()}
    ${hpRenderLoginModal(isStaffPreview)}
  </div>`;
}


function hpPromotionsView(isStaffPreview = false) {
  const restName = (S.cfg && S.cfg.name && S.cfg.name !== 'Nhà hàng Demo') ? S.cfg.name : 'Hương Vị Việt';
  const slogan = (S.cfg && S.cfg.slogan && S.cfg.slogan !== 'Hương Vị Ẩm Thực Tinh Hoa') ? S.cfg.slogan : 'Tinh Hoa Ẩm Thực Việt';
  const phone = (S.cfg && S.cfg.phone) || '0123 456 789';
  const addr = (S.cfg && S.cfg.addr) || 'Số 123 Nguyễn Văn Cừ, Long Biên, Hà Nội';
  const email = (S.cfg && S.cfg.email) || 'info@huongviviet.vn';
  const openTime = (S.cfg && S.cfg.open) || '8:00';
  const closeTime = (S.cfg && S.cfg.close) || '22:00';
  const restNameDisplay = (hpLang === 'en') ? (S.cfg && S.cfg.name && S.cfg.name !== 'Nhà hàng Demo' && S.cfg.name !== 'Hương Vị Việt' ? S.cfg.name : hpT('restName', 'Huong Vi Viet')) : restName;
  const sloganDisplay = (hpLang === 'en') ? hpT('slogan', 'Vietnamese Culinary Essence') : slogan;
  const addrDisplay = hpEnNoTone(addr);

  const promos = getHpPromos();

  return `
  <div class="hp-wrapper">
    ${hpRenderSharedHeader({
      activeNav: 'other',
      subPage: 'promotions',
      isStaffPreview,
      previewTitle: hpLang === 'en' ? 'Customer promotions view.' : 'Trang Khuyến Mãi & Ưu Đãi.'
    })}

    ${`<!-- Hero Section -->
    <section class="hp-subpage-hero">
      <div class="hp-subpage-hero-inner">
        <div class="hp-subpage-badge"><i class="fa-solid fa-tags"></i> ${esc(S.cfg && S.cfg.hpPromoBadge ? S.cfg.hpPromoBadge : (hpLang === 'en' ? 'SPECIAL OFFERS & PROMOTIONS' : 'CHƯƠNG TRÌNH KHUYẾN MÃI & ƯU ĐÃI'))}</div>
        <h1 class="hp-subpage-title">${hpLang === 'en' ? ('Exclusive Offers at ' + esc(restNameDisplay)) : ('Khuyến Mãi Độc Quyền ' + esc(restNameDisplay))}</h1>
        <p class="hp-subpage-desc">${hpLang === 'en' ? 'Enjoy our most attractive culinary offers this month: from happy hour discounts and banquet combos to birthday vouchers made just for you.' : 'Tận hưởng các ưu đãi ẩm thực hấp dẫn nhất trong tháng: từ giảm giá giờ vàng, combo tiệc hội ngộ đến voucher quà tặng sinh nhật dành riêng cho bạn.'}</p>
      </div>
    </section>

    <!-- Content Section -->
    <section class="hp-subpage-sec">
      <!-- Filter Bar -->
      <div class="hp-promo-filter-bar">
        <button type="button" class="hp-promo-filter-btn active" data-cat="all" onclick="hpFilterPromos('all')">${hpLang === 'en' ? 'All Offers' : 'Tất cả ưu đãi'}</button>
        <button type="button" class="hp-promo-filter-btn" data-cat="ongoing" onclick="hpFilterPromos('ongoing')">${hpLang === 'en' ? 'Ongoing' : 'Đang diễn ra'}</button>
        <button type="button" class="hp-promo-filter-btn" data-cat="party" onclick="hpFilterPromos('party')">${hpLang === 'en' ? 'Parties & Events' : 'Tiệc & Sự kiện'}</button>
        <button type="button" class="hp-promo-filter-btn" data-cat="happyhour" onclick="hpFilterPromos('happyhour')">${hpLang === 'en' ? 'Happy Hour' : 'Giờ vàng Happy Hour'}</button>
        <button type="button" class="hp-promo-filter-btn" data-cat="birthday" onclick="hpFilterPromos('birthday')">${hpLang === 'en' ? 'Birthday & Members' : 'Sinh nhật & Hội viên'}</button>
      </div>

      <!-- Promo Grid -->
      <div class="hp-promo-grid">
        ${promos.map(p => `
          <div class="hp-promo-card" data-cat="${esc(p.cat)}">
            <div class="hp-promo-img-wrap">
              <img src="${imgSrc(p.img)}" alt="${esc(p.title)}" loading="lazy">
              <div class="hp-promo-ribbon"><i class="fa-solid fa-fire"></i> ${esc(p.badge)}</div>
            </div>
            <div class="hp-promo-body">
              <h3 class="hp-promo-title">${esc(p.title)}</h3>
              <p class="hp-promo-desc">${esc(p.desc)}</p>
              <div class="hp-promo-code-box">
                <div>
                  <small style="color:#786650;display:block;font-size:11px">${hpLang === 'en' ? 'VOUCHER CODE:' : 'MÃ VOUCHER:'}</small>
                  <span class="hp-promo-code">${esc(p.code)}</span>
                </div>
                <button type="button" class="hp-btn-copy-code" onclick="hpCopyPromoCode('${esc(p.code)}')"><i class="fa-regular fa-copy"></i> ${hpLang === 'en' ? 'Copy' : 'Sao chép'}</button>
              </div>
              <a href="#booking" class="hp-promo-btn-book" onclick="hpNavTo('booking')">
                <i class="fa-solid fa-calendar-check"></i> ${hpLang === 'en' ? 'Book a Table & Apply' : 'Đặt bàn áp dụng ngay'}
              </a>
            </div>
          </div>
        `).join('')}
      </div>
    </section>

    <!-- Footer -->`}

    ${hpRenderSharedFooter()}
    ${hpRenderLoginModal(isStaffPreview)}
  </div>`;
}


function hpFilterPromos(cat) {
  hpCurrentPromoFilter = cat || 'all';

  // 1. Update filter tab button active styling
  const btns = document.querySelectorAll('.hp-promo-filter-btn');
  btns.forEach(btn => {
    const btnCat = btn.getAttribute('data-cat');
    btn.classList.toggle('active', btnCat === hpCurrentPromoFilter);
  });

  // 2. Filter promotional cards
  const cards = document.querySelectorAll('.hp-promo-card');
  let visibleCount = 0;
  cards.forEach(card => {
    const cardCat = (card.getAttribute('data-cat') || '').toLowerCase();
    let isVisible = false;
    if (hpCurrentPromoFilter === 'all') {
      isVisible = true;
    } else if (hpCurrentPromoFilter === 'birthday') {
      isVisible = cardCat.includes('birthday') || cardCat.includes('member');
    } else {
      isVisible = cardCat.includes(hpCurrentPromoFilter.toLowerCase());
    }

    if (isVisible) {
      card.style.display = '';
      visibleCount++;
    } else {
      card.style.display = 'none';
    }
  });

  // 3. Gentle empty state if no matching promotions
  let emptyMsg = document.getElementById('hp-promo-empty-msg');
  if (visibleCount === 0) {
    if (!emptyMsg) {
      emptyMsg = document.createElement('div');
      emptyMsg.id = 'hp-promo-empty-msg';
      emptyMsg.style.cssText = 'grid-column: 1 / -1; text-align: center; padding: 48px 20px; color: #786650; font-size: 15px; background: #fff; border-radius: 14px; border: 1px dashed #dcd1c1;';
      const grid = document.querySelector('.hp-promo-grid');
      if (grid) grid.appendChild(emptyMsg);
    }
    emptyMsg.innerHTML = `<i class="fa-solid fa-gift" style="font-size:36px;color:#c4b5a0;margin-bottom:12px;display:block"></i>` +
      (hpLang === 'en' ? 'Currently no active promotions in this category.' : 'Hiện chưa có chương trình ưu đãi nào thuộc nhóm này.');
    emptyMsg.style.display = '';
  } else if (emptyMsg) {
    emptyMsg.style.display = 'none';
  }
}


function hpCopyPromoCode(code) {
  if (!code) return;
  const msg = (hpLang === 'en' ? 'Voucher copied: ' : 'Đã sao chép mã ưu đãi: ') + code;
  
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).then(() => {
      if (typeof toast === 'function') toast(msg);
      else alert(msg);
    }).catch(() => {
      hpFallbackCopyCode(code, msg);
    });
  } else {
    hpFallbackCopyCode(code, msg);
  }
}


function hpFallbackCopyCode(text, msg) {
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.style.position = 'fixed';
    el.style.left = '-9999px';
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    if (typeof toast === 'function') toast(msg || ('Đã sao chép: ' + text));
    else alert(msg || ('Đã sao chép: ' + text));
  } catch(e) {
    prompt(hpLang === 'en' ? 'Copy voucher code:' : 'Sao chép mã ưu đãi:', text);
  }
}


function hpOpenApplyJobModal(title) {
  const isEn = (hpLang === 'en');
  const restName = (S.cfg && S.cfg.name && S.cfg.name !== 'Nhà hàng Demo') ? S.cfg.name : (isEn ? 'Huong Vi Viet' : 'Hương Vị Việt');
  const defaultTitle = title || (isEn ? 'Server / Waitstaff' : 'Nhân Viên Phục Vụ Bàn');
  const curJobs = getHpRecJobs();
  const jobsList = curJobs.map(j => ({ vi: j.title, en: j.title }));

  modal(`
    <div class="row" style="align-items:center;border-bottom:1px solid #ebd8c0;padding-bottom:14px;margin-bottom:18px">
      <div style="display:flex;align-items:center;gap:10px">
        <div style="width:38px;height:38px;border-radius:10px;background:linear-gradient(135deg, #b8863b, #8c5812);color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px">
          <i class="fa-solid fa-paper-plane"></i>
        </div>
        <div>
          <h3 style="margin:0;font-size:18px;color:#231d17;font-family:"Noto Sans", system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif">${isEn ? 'Online Job Application' : 'Ứng Tuyển Trực Tuyến'}</h3>
          <p style="margin:2px 0 0;font-size:12.5px;color:#786650">${isEn ? ('Join the team of ' + esc(restName)) : ('Gia nhập đội ngũ ' + esc(restName))}</p>
        </div>
      </div>
      <button type="button" onclick="closeM()" style="background:transparent;border:none;font-size:18px;color:#8c7b68;cursor:pointer"><i class="fa-solid fa-xmark"></i></button>
    </div>

    <form onsubmit="hpSubmitJobApplication(event, true); return false;">
      <div style="background:#fcf9f4;border:1px solid #ebd8c0;border-radius:10px;padding:12px 14px;margin-bottom:16px">
        <label style="display:block;font-size:12px;font-weight:700;color:#786650;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.5px">${isEn ? 'Applying Position' : 'Vị trí ứng tuyển'} <span style="color:#dc2626">*</span></label>
        <select id="hp-modal-rec-position" required style="width:100%;padding:10px 12px;border:1.5px solid #d5c4af;border-radius:8px;font-size:14px;background:#fff;font-weight:600;color:#231d17">
          ${jobsList.map(j => {
            const val = isEn ? j.en : j.vi;
            const isSel = (val === defaultTitle || j.vi === defaultTitle || j.en === defaultTitle);
            return `<option value="${esc(val)}" ${isSel ? 'selected' : ''}>${esc(val)}</option>`;
          }).join('')}
        </select>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px">
        <div>
          <label style="display:block;font-size:13px;font-weight:600;color:#3d332a;margin-bottom:4px">${isEn ? 'Full Name' : 'Họ và tên'} <span style="color:#dc2626">*</span></label>
          <input id="hp-modal-rec-name" type="text" placeholder="${isEn ? 'John Doe' : 'Nguyễn Văn A'}" required style="width:100%;padding:10px 12px;border:1.5px solid #d5c4af;border-radius:8px;font-size:14px;box-sizing:border-box">
        </div>
        <div>
          <label style="display:block;font-size:13px;font-weight:600;color:#3d332a;margin-bottom:4px">${isEn ? 'Phone Number' : 'Số điện thoại'} <span style="color:#dc2626">*</span></label>
          <input id="hp-modal-rec-phone" type="tel" placeholder="${isEn ? '0912 345 678' : '0912 345 678'}" required style="width:100%;padding:10px 12px;border:1.5px solid #d5c4af;border-radius:8px;font-size:14px;box-sizing:border-box">
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px">
        <div>
          <label style="display:block;font-size:13px;font-weight:600;color:#3d332a;margin-bottom:4px">${isEn ? 'Email' : 'Email liên hệ'}</label>
          <input id="hp-modal-rec-email" type="email" placeholder="email@gmail.com" style="width:100%;padding:10px 12px;border:1.5px solid #d5c4af;border-radius:8px;font-size:14px;box-sizing:border-box">
        </div>
        <div>
          <label style="display:block;font-size:13px;font-weight:600;color:#3d332a;margin-bottom:4px">${isEn ? 'Preferred Shift' : 'Ca làm việc mong muốn'}</label>
          <select id="hp-modal-rec-shift" style="width:100%;padding:10px 12px;border:1.5px solid #d5c4af;border-radius:8px;font-size:14px;box-sizing:border-box;background:#fff">
            <option value="${isEn ? 'Full-time' : 'Toàn thời gian (Full-time)'}">${isEn ? 'Full-time' : 'Toàn thời gian (Full-time)'}</option>
            <option value="${isEn ? 'Part-time Morning' : 'Bán thời gian ca sáng (Part-time Sáng)'}">${isEn ? 'Part-time Morning' : 'Bán thời gian ca sáng (Part-time Sáng)'}</option>
            <option value="${isEn ? 'Part-time Evening' : 'Bán thời gian ca tối (Part-time Tối)'}">${isEn ? 'Part-time Evening' : 'Bán thời gian ca tối (Part-time Tối)'}</option>
            <option value="${isEn ? 'Flexible' : 'Linh hoạt theo lịch học'}">${isEn ? 'Flexible' : 'Linh hoạt theo lịch học'}</option>
          </select>
        </div>
      </div>

      <div style="margin-bottom:12px">
        <label style="display:block;font-size:13px;font-weight:600;color:#3d332a;margin-bottom:4px">${isEn ? 'Work Experience' : 'Kinh nghiệm làm việc'}</label>
        <select id="hp-modal-rec-exp" style="width:100%;padding:10px 12px;border:1.5px solid #d5c4af;border-radius:8px;font-size:14px;box-sizing:border-box;background:#fff">
          <option value="${isEn ? 'No experience (ready to learn)' : 'Chưa có kinh nghiệm (sẵn sàng học hỏi)'}">${isEn ? 'No experience (ready to learn)' : 'Chưa có kinh nghiệm (sẵn sàng học hỏi)'}</option>
          <option value="${isEn ? 'Under 1 year F&B experience' : 'Dưới 1 năm kinh nghiệm F&B'}">${isEn ? 'Under 1 year F&B experience' : 'Dưới 1 năm kinh nghiệm F&B'}</option>
          <option value="${isEn ? '1 - 2 years experience' : '1 - 2 năm kinh nghiệm'}">${isEn ? '1 - 2 years experience' : '1 - 2 năm kinh nghiệm'}</option>
          <option value="${isEn ? 'Over 2 years experience' : 'Trên 2 năm kinh nghiệm'}">${isEn ? 'Over 2 years experience' : 'Trên 2 năm kinh nghiệm'}</option>
        </select>
      </div>

      <div style="margin-bottom:18px">
        <label style="display:block;font-size:13px;font-weight:600;color:#3d332a;margin-bottom:4px">${isEn ? 'Self Introduction & Notes / CV link' : 'Giới thiệu bản thân & Ghi chú thêm'}</label>
        <textarea id="hp-modal-rec-note" rows="3" placeholder="${isEn ? 'A few words about yourself, goals or link to CV...' : 'Đôi nét về tính cách, mục tiêu hoặc link CV nếu có...'}" style="width:100%;padding:10px 12px;border:1.5px solid #d5c4af;border-radius:8px;font-size:14px;box-sizing:border-box;resize:vertical"></textarea>
      </div>

      <button type="submit" class="hp-btn-res-submit" style="width:100%;padding:13px;font-size:15px;border-radius:10px;font-weight:700">
        <i class="fa-solid fa-paper-plane"></i> ${isEn ? 'Submit Application Now' : 'Gửi hồ sơ ứng tuyển ngay'}
      </button>
    </form>
  `);

  setTimeout(() => {
    const inp = document.getElementById('hp-modal-rec-name');
    if (inp) inp.focus();
  }, 100);
}


function hpApplyJobPosition(title) {
  // 1. Open quick modal apply so user sees immediate interactive feedback
  hpOpenApplyJobModal(title);

  // 2. Also update dropdown on page bottom form
  const posSelect = document.getElementById('hp-rec-position-select');
  if (posSelect && title) {
    posSelect.value = title;
  }
}


function hpSubmitJobApplication(e, fromModal = false) {
  if (e && e.preventDefault) e.preventDefault();
  const isEn = (hpLang === 'en');
  const pfx = fromModal ? 'hp-modal-rec-' : 'hp-rec-';
  const name = document.getElementById(pfx + 'name')?.value?.trim() || '';
  const phone = document.getElementById(pfx + 'phone')?.value?.trim() || '';
  const posSelect = document.getElementById(fromModal ? 'hp-modal-rec-position' : 'hp-rec-position-select');
  const pos = posSelect?.value || (isEn ? 'Position' : 'Vị trí');

  if (!name || !phone) {
    const warn = isEn ? 'Please enter your full name and contact phone number.' : 'Vui lòng nhập họ tên và số điện thoại liên hệ.';
    if (typeof toast === 'function') toast(warn);
    else alert(warn);
    return;
  }

  const restName = (S.cfg && S.cfg.name && S.cfg.name !== 'Nhà hàng Demo') ? S.cfg.name : (isEn ? 'Huong Vi Viet' : 'Hương Vị Việt');
  const hotLine = (S.cfg && S.cfg.phone) || '0123 456 789';

  modal(`
    <div class="row">
      <h3><i class="fa-solid fa-circle-check" style="color:var(--hp-gold)"></i> ${isEn ? 'Application Submitted Successfully!' : 'Nộp Hồ Sơ Thành Công!'}</h3>
      <button onclick="closeM()"><i class="fa-solid fa-xmark"></i></button>
    </div>
    <div style="padding:16px 0;line-height:1.6">
      <p>${isEn ? `Thank you <b>${esc(name)}</b> for applying for the position of <b>${esc(pos)}</b> at <b>${esc(restName)}</b>!` : `Cảm ơn <b>${esc(name)}</b> đã nộp hồ sơ ứng tuyển vị trí <b>${esc(pos)}</b> tại <b>${esc(restName)}</b>!`}</p>
      <div style="background:#f9f6f0;border:1px solid #e8dec8;padding:14px;border-radius:10px;margin:12px 0;font-size:13.5px">
        <p style="margin:0 0 6px">${isEn ? `Our HR Department has received your information and will contact you via phone <b>${esc(phone)}</b> within 24 - 48 business hours.` : `Phòng Nhân sự đã tiếp nhận thông tin và sẽ liên hệ với bạn qua số điện thoại <b>${esc(phone)}</b> trong vòng 24 - 48 giờ làm việc.`}</p>
        <p style="margin:0;color:#786650">${isEn ? 'Candidate Support Hotline: ' : 'Hotline hỗ trợ ứng viên: '}<b>${esc(hotLine)}</b></p>
      </div>
    </div>
    <div style="text-align:right">
      <button class="p" onclick="closeM()">${isEn ? 'Close' : 'Đóng'}</button>
    </div>
  `);

  const form = document.querySelector(fromModal ? '#modal form' : '#hp-rec-form-section form');
  if (form) form.reset();
}


function hpRecruitmentView(isStaffPreview = false) {
  const isEn = (hpLang === 'en');
  const restName = (S.cfg && S.cfg.name && S.cfg.name !== 'Nhà hàng Demo') ? S.cfg.name : 'Hương Vị Việt';
  const slogan = (S.cfg && S.cfg.slogan && S.cfg.slogan !== 'Hương Vị Ẩm Thực Tinh Hoa') ? S.cfg.slogan : 'Tinh Hoa Ẩm Thực Việt';
  const phone = (S.cfg && S.cfg.phone) || '0123 456 789';
  const addr = (S.cfg && S.cfg.addr) || 'Số 123 Nguyễn Văn Cừ, Long Biên, Hà Nội';
  const email = (S.cfg && S.cfg.email) || 'info@huongviviet.vn';
  const openTime = (S.cfg && S.cfg.open) || '8:00';
  const closeTime = (S.cfg && S.cfg.close) || '22:00';
  const restNameDisplay = isEn ? (S.cfg && S.cfg.name && S.cfg.name !== 'Nhà hàng Demo' && S.cfg.name !== 'Hương Vị Việt' ? S.cfg.name : hpT('restName', 'Huong Vi Viet')) : restName;
  const sloganDisplay = isEn ? hpT('slogan', 'Vietnamese Culinary Essence') : slogan;
  const addrDisplay = hpEnNoTone(addr);

  const jobs = getHpRecJobs();
  const perks = getHpRecPerks();
  const emailHr = (S.cfg && S.cfg.hpRecEmail) || 'tuyendung@huongviviet.vn';

  return `
  <div class="hp-wrapper">
    ${hpRenderSharedHeader({
      activeNav: 'other',
      subPage: 'recruitment',
      isStaffPreview,
      previewTitle: isEn ? 'Customer career & recruitment view.' : 'Trang Tuyển Dụng dành cho ứng viên.'
    })}

    ${`<!-- Hero Section -->
    <section class="hp-subpage-hero">
      <div class="hp-subpage-hero-inner">
        <div class="hp-subpage-badge"><i class="fa-solid fa-briefcase"></i> ${esc(S.cfg && S.cfg.hpRecBadge ? S.cfg.hpRecBadge : (isEn ? 'CAREER OPPORTUNITIES' : 'CƠ HỘI NGHỀ NGHIỆP'))}</div>
        <h1 class="hp-subpage-title">${isEn ? ('Join The ' + esc(restNameDisplay) + ' Team') : ('Gia Nhập Đội Ngũ ' + esc(restNameDisplay))}</h1>
        <p class="hp-subpage-desc">${isEn ? 'Professional work environment, competitive remuneration, clear career paths, and welcoming colleagues are waiting for you.' : 'Môi trường làm việc văn minh, chế độ đãi ngộ vượt trội, lộ trình thăng tiến rộng mở và đồng nghiệp thân thiện luôn chào đón bạn.'}</p>
      </div>
    </section>

    <!-- 4 Phúc Lợi Cốt Lõi -->
    <section class="hp-subpage-sec">
      <div class="hp-sec-head-center">
        <div class="hp-badge-gold" style="margin-bottom:8px"><i class="fa-solid fa-heart"></i> ${esc(S.cfg && S.cfg.hpRecPerksBadge ? S.cfg.hpRecPerksBadge : (isEn ? 'BENEFITS & PERKS' : 'QUYỀN LỢI ĐÃI NGỘ'))}</div>
        <h2>${esc(S.cfg && S.cfg.hpRecPerksTitle ? S.cfg.hpRecPerksTitle : (isEn ? 'Why You Will Love Working With Us?' : 'Vì Sao Bạn Sẽ Yêu Thích Làm Việc Tại Đây?'))}</h2>
        <p>${esc(S.cfg && S.cfg.hpRecPerksDesc ? S.cfg.hpRecPerksDesc : (isEn ? 'We value every individual and commit to providing the most solid foundation for your career.' : 'Chúng tôi coi trọng từng cá nhân và cam kết mang lại sự phát triển vững chắc nhất cho sự nghiệp của bạn.'))}</p>
      </div>

      <div class="hp-rec-perks-grid">
        ${perks.map(pk => `
          <div class="hp-rec-perk-card">
            <div class="hp-rec-perk-icon"><i class="${esc(pk.icon || 'fa-solid fa-star')}"></i></div>
            <h4>${esc(pk.title)}</h4>
            <p>${esc(pk.desc)}</p>
          </div>
        `).join('')}
      </div>
    </section>

    <!-- Danh Sách Vị Trí Tuyển Dụng -->
      <div class="hp-sec-head-center" style="margin-top:60px;margin-bottom:32px">
        <div class="hp-badge-gold" style="margin-bottom:8px"><i class="fa-solid fa-user-plus"></i> ${esc(S.cfg && S.cfg.hpRecJobsBadge ? S.cfg.hpRecJobsBadge : (isEn ? 'OPEN POSITIONS' : 'VỊ TRÍ ĐANG TUYỂN'))}</div>
        <h2>${esc(S.cfg && S.cfg.hpRecJobsTitle ? S.cfg.hpRecJobsTitle : (isEn ? 'Current Career Opportunities' : 'Các Cơ Hội Việc Làm Đang Mở'))}</h2>
      </div>

      <div class="hp-jobs-list">
        ${jobs.map(j => `
          <div class="hp-job-item">
            <div class="hp-job-main">
              <div class="hp-job-tags">
                <span class="hp-job-tag">${esc(j.dept)}</span>
                <span class="hp-job-tag" style="background:#f1f5f9;color:#475569;border-color:#cbd5e1">${esc(j.type)}</span>
              </div>
              <h3 class="hp-job-title">${esc(j.title)}</h3>
              <div class="hp-job-salary"><i class="fa-solid fa-money-bill-wave"></i> ${esc(j.salary)}</div>
              <p class="hp-job-reqs">${esc(j.reqs)}</p>
            </div>
            <button type="button" class="hp-job-apply-btn" onclick="hpApplyJobPosition('${esc(j.title)}')">
              <i class="fa-solid fa-paper-plane"></i> ${isEn ? 'Apply Now' : 'Ứng tuyển ngay'}
            </button>
          </div>
        `).join('')}
      </div>

      <!-- Form Nộp Hồ Sơ Trực Tuyến -->
      <div class="hp-rec-form-card" id="hp-rec-form-section">
        <div style="text-align:center;margin-bottom:28px">
          <h3 style="font-family:"Noto Sans", system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif;font-size:22px;color:#231d17;margin:0 0 8px">${isEn ? 'Quick Application Form' : 'Nộp Hồ Sơ Ứng Tuyển Nhanh'}</h3>
          <p style="font-size:14px;color:#6a5d4d;margin:0">${isEn ? 'Fill out your details below to apply in 1 minute. Our HR team will reach out promptly.' : 'Điền thông tin bên dưới để ứng tuyển chỉ trong 1 phút. Phòng Nhân sự sẽ phản hồi nhanh chóng.'}</p>
        </div>

        <form onsubmit="hpSubmitJobApplication(event, false);return false;">
          <div class="hp-rec-form-grid-2">
            <div class="hp-rec-field">
              <label>${isEn ? 'Full Name' : 'Họ và tên'} <span style="color:#dc2626">*</span></label>
              <input id="hp-rec-name" type="text" placeholder="${isEn ? 'John Doe' : 'Nguyễn Văn A'}" required>
            </div>
            <div class="hp-rec-field">
              <label>${isEn ? 'Phone Number' : 'Số điện thoại'} <span style="color:#dc2626">*</span></label>
              <input id="hp-rec-phone" type="tel" placeholder="${isEn ? '0912 345 678' : '0912 345 678'}" required>
            </div>
          </div>

          <div class="hp-rec-form-grid-2">
            <div class="hp-rec-field">
              <label>${isEn ? 'Email' : 'Email liên hệ'}</label>
              <input id="hp-rec-email" type="email" placeholder="email@gmail.com">
            </div>
            <div class="hp-rec-field">
              <label>${isEn ? 'Target Position' : 'Vị trí ứng tuyển'} <span style="color:#dc2626">*</span></label>
              <select id="hp-rec-position-select" required>
                ${jobs.map(j => `<option value="${esc(j.title)}">${esc(j.title)} (${esc(j.type)})</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="hp-rec-form-grid-2">
            <div class="hp-rec-field">
              <label>${isEn ? 'Preferred Shift' : 'Ca làm việc mong muốn'}</label>
              <select id="hp-rec-shift">
                <option value="${isEn ? 'Full-time' : 'Toàn thời gian (Full-time)'}">${isEn ? 'Full-time' : 'Toàn thời gian (Full-time)'}</option>
                <option value="${isEn ? 'Part-time Morning' : 'Bán thời gian ca sáng (Part-time Sáng)'}">${isEn ? 'Part-time Morning' : 'Bán thời gian ca sáng (Part-time Sáng)'}</option>
                <option value="${isEn ? 'Part-time Evening' : 'Bán thời gian ca tối (Part-time Tối)'}">${isEn ? 'Part-time Evening' : 'Bán thời gian ca tối (Part-time Tối)'}</option>
                <option value="${isEn ? 'Flexible' : 'Linh hoạt theo lịch học'}">${isEn ? 'Flexible' : 'Linh hoạt theo lịch học'}</option>
              </select>
            </div>
            <div class="hp-rec-field">
              <label>${isEn ? 'Work Experience' : 'Kinh nghiệm làm việc'}</label>
              <select id="hp-rec-exp">
                <option value="${isEn ? 'No experience (ready to learn)' : 'Chưa có kinh nghiệm (sẵn sàng học hỏi)'}">${isEn ? 'No experience (ready to learn)' : 'Chưa có kinh nghiệm (sẵn sàng học hỏi)'}</option>
                <option value="${isEn ? 'Under 1 year F&B experience' : 'Dưới 1 năm kinh nghiệm F&B'}">${isEn ? 'Under 1 year F&B experience' : 'Dưới 1 năm kinh nghiệm F&B'}</option>
                <option value="${isEn ? '1 - 2 years experience' : '1 - 2 năm kinh nghiệm'}">${isEn ? '1 - 2 years experience' : '1 - 2 năm kinh nghiệm'}</option>
                <option value="${isEn ? 'Over 2 years experience' : 'Trên 2 năm kinh nghiệm'}">${isEn ? 'Over 2 years experience' : 'Trên 2 năm kinh nghiệm'}</option>
              </select>
            </div>
          </div>

          <div class="hp-rec-field">
            <label>${isEn ? 'Self Introduction & Notes / CV link' : 'Giới thiệu bản thân & Ghi chú thêm'}</label>
            <textarea id="hp-rec-note" rows="3" placeholder="${isEn ? 'A few words about yourself, goals or link to CV...' : 'Đôi nét về tính cách, mục tiêu hoặc link CV nếu có...'}"></textarea>
          </div>

          <button type="submit" class="hp-btn-res-submit" style="width:100%;padding:14px;font-size:15px;border-radius:10px;margin-top:8px">
            <i class="fa-solid fa-paper-plane"></i> ${isEn ? 'Submit Application Now' : 'Gửi hồ sơ ứng tuyển ngay'}
          </button>
        </form>

        <div style="margin-top:24px;padding-top:20px;border-top:1px dashed #ebd8c0;text-align:center;font-size:13px;color:#786650">
          <span><i class="fa-solid fa-headset" style="color:#b8863b"></i> ${isEn ? 'HR Hotline: ' : 'Hotline tuyển dụng: '}<b>${esc(phone)}</b> | Email HR: <b>${esc(emailHr)}</b></span>
        </div>
      </div>
    </section>

    <!-- Footer -->`}

    ${hpRenderSharedFooter()}
    ${hpRenderLoginModal(isStaffPreview)}
  </div>`;
}



function homeView(isStaffPreview = false){
  const lg = logo();
  const restName = (S.cfg.name && S.cfg.name !== 'Nhà hàng Demo') ? S.cfg.name : 'Hương Vị Việt';
  const slogan = (S.cfg.slogan && S.cfg.slogan !== 'Hương Vị Ẩm Thực Tinh Hoa') ? S.cfg.slogan : 'Tinh Hoa Ẩm Thực Việt';
  const phone = S.cfg.phone || '0123 456 789';
  const addr = S.cfg.addr || 'Số 123 Nguyễn Văn Cừ, Long Biên, Hà Nội';
  const email = S.cfg.email || 'info@huongviviet.vn';
  const openTime = S.cfg.open || '8:00';
  const closeTime = S.cfg.close || '22:00';
  const desc = S.cfg.desc || S.cfg.heroDesc || S.cfg.storyDesc || 'Chúng tôi mang đến những món ăn truyền thống Việt Nam được chế biến từ nguyên liệu tươi ngon, cùng không gian tinh tế và dịch vụ chuyên nghiệp, nhằm mang lại trải nghiệm ẩm thực tuyệt vời nhất cho bạn.';
  const todayYmd = ymd(Date.now());
  const bannerSlides = getHpBanners();
  
  const restNameDisplay = (hpLang === 'en') ? (S.cfg.name && S.cfg.name !== 'Nhà hàng Demo' && S.cfg.name !== 'Hương Vị Việt' ? S.cfg.name : hpT('restName', 'Huong Vi Viet')) : restName;
  const sloganDisplay = (hpLang === 'en') ? hpT('slogan', 'Vietnamese Culinary Essence') : slogan;
  const addrDisplay = hpEnNoTone(addr);
  const descDisplay = (hpLang === 'en') ? hpT('aboutDesc', 'We bring authentic traditional Vietnamese cuisine crafted from the freshest ingredients, paired with an elegant ambiance and dedicated service to deliver the ultimate culinary experience for you.') : desc;

  const hpLogoHtml = S.cfg.logo ? `<img src="${imgSrc(S.cfg.logo)}" alt="${esc(restNameDisplay)}" class="hp-brand-logo-img">` : lotusSvg;
  const hpFooterLogoHtml = S.cfg.logo ? `<img src="${imgSrc(S.cfg.logo)}" alt="${esc(restNameDisplay)}" class="hp-footer-logo-img">` : lotusSvg;
  const hpFb = S.cfg.socialFb || '#';
  const hpZalo = S.cfg.socialZalo || '#';
  const hpYt = S.cfg.socialYoutube || '#';
  const hpTt = S.cfg.socialTiktok || '#';
  const hpMenuHeroBg = S.cfg.hpMenuHeroBg || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600&auto=format&fit=crop&q=80';

  // Dynamic sections
  const hpFeaturesList = getHpFeatures();
  const hpServicesList = getHpServices();
  const hpDishesList = getHpDishes();

  const hpAboutBadge = hpLang === 'en' ? hpT('aboutBadge', 'ABOUT US') : (S.cfg.hpAboutBadge || 'VỀ CHÚNG TÔI');
  const hpAboutTitle = (hpLang === 'en' ? hpT('aboutTitle', 'Huong Vi Viet – Where Vietnamese\nCulinary Essence Gathers') : (S.cfg.hpAboutTitle || (restName + ' – Nơi hội tụ\ntinh hoa ẩm thực Việt'))).replace(/\n/g, '<br>');
  const hpAboutImg = S.cfg.hpAboutImg || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&auto=format&fit=crop&q=80';
  const hpAboutHeroBg = S.cfg.hpAboutHeroBg || 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=1600&auto=format&fit=crop&q=80';
  const hpAboutBtnText = hpLang === 'en' ? hpT('learnMore', 'Learn More') : (S.cfg.hpAboutBtnText || 'Tìm hiểu thêm');

  const hpServicesSub = hpLang === 'en' ? hpT('servicesBadge', '— OUR SERVICES —') : (S.cfg.hpServicesSub || '— DỊCH VỤ CỦA CHÚNG TÔI —');
  const hpServicesTitle = hpLang === 'en' ? hpT('servicesTitle', 'A Complete Culinary Experience') : (S.cfg.hpServicesTitle || 'Trải nghiệm ẩm thực trọn vẹn');

  const hpDishesBadge = hpLang === 'en' ? hpT('featuredBadge', 'FEATURED MENU') : (S.cfg.hpDishesBadge || 'THỰC ĐƠN NỔI BẬT');
  const hpDishesTitle = hpLang === 'en' ? hpT('featuredTitle', 'Our Signature Dishes') : (S.cfg.hpDishesTitle || 'Những món ăn được yêu thích');
  const hpDishesBtnText = hpLang === 'en' ? hpT('viewFullMenu', 'View Full Menu') : (S.cfg.hpDishesBtnText || 'Xem tất cả menu');

  const hpBookingBadge = hpLang === 'en' ? hpT('bookingBadge', 'RESERVATION') : (S.cfg.hpBookingBadge || 'ĐẶT BÀN NGAY');
  const hpBookingTitle = (hpLang === 'en' ? hpT('bookingTitle', 'Easy Reservation,\nMemorable Dining') : (S.cfg.hpBookingTitle || 'Đặt bàn dễ dàng,\nthưởng thức trọn vẹn')).replace(/\n/g, '<br>');
  const hpBookingDesc = hpLang === 'en' ? hpT('bookingDesc', 'Select your preferred time and party size, and let us prepare an unforgettable dining experience for you.') : (S.cfg.hpBookingDesc || 'Chọn thời gian, số lượng khách và để chúng tôi chuẩn bị một trải nghiệm tuyệt vời nhất cho bạn.');
  const hpBookingImg = S.cfg.hpBookingImg || 'https://images.unsplash.com/photo-1578474846511-04ba529f0b88?w=800&auto=format&fit=crop&q=80';
  const hpBookingBtnText = hpLang === 'en' ? hpT('bookTableBtn', 'Book a Table') : (S.cfg.hpBookingBtnText || 'Đặt bàn');

  const hpBio = hpLang === 'en' ? hpT('footerBio', 'Delivering exquisite Vietnamese flavors and memorable dining experiences.') : (S.cfg.hpFooterBio || 'Mang đến những món ăn ngon và trải nghiệm tuyệt vời nhất cho bạn.');
  const hpCopy = S.cfg.hpCopyright || ('© 2025 ' + restName + '. All rights reserved.');
  const hpCopyDisplay = hpEnNoTone(hpCopy);

  const previewBanner = isStaffPreview ? `
    <div class="hp-preview-banner">
      <div class="hp-pb-info"><i class="fa-solid fa-eye"></i> <span><b>${hpLang === 'en' ? 'Staff Preview:' : 'Chế độ xem trước:'}</b> ${hpLang === 'en' ? 'Customer restaurant homepage view.' : 'Trang chủ giới thiệu nhà hàng dành cho thực khách.'}</span></div>
      <div class="hp-pb-acts">
        <button type="button" class="p" onclick="openHpEditor()"><i class="fa-solid fa-pen-to-square"></i> <span class="hp-pb-txt-full">${hpLang === 'en' ? 'Edit Homepage' : 'Chỉnh sửa trang chủ'}</span><span class="hp-pb-txt-short">${hpLang === 'en' ? 'Edit' : 'Sửa'}</span></button>
        <button type="button" onclick="page='set';render()" style="background:#fff;color:#1e293b;border:1px solid #cbd5e1"><i class="fa-solid fa-gear"></i> ${hpLang === 'en' ? 'Settings' : 'Cài đặt'}</button>
        <button type="button" onclick="backToApp()"><i class="fa-solid fa-arrow-left"></i> <span class="hp-pb-txt-full">${hpLang === 'en' ? 'Back to Admin' : 'Về trang quản trị'}</span><span class="hp-pb-txt-short">Quản trị</span></button>
      </div>
    </div>` : '';

  const loginModalHtml = (!isStaffPreview) ? `
    <div id="hp-login-modal" class="login-modal-overlay ${loginModalOpen ? 'on' : ''}" onclick="if(event.target===this)closeLoginModal()">
      <div class="login-modal-box">
        <button type="button" class="login-modal-close" onclick="closeLoginModal()" title="${hpT('close', 'Đóng')}" aria-label="${hpT('close', 'Đóng')}"><i class="fa-solid fa-xmark"></i></button>
        ${loginView()}
      </div>
    </div>` : '';

  const editorModalHtml = '';

  const featSvgs = [
    `<i class="fa-solid fa-utensils hp-feat-svg"></i>`,
    `<i class="fa-solid fa-leaf hp-feat-svg"></i>`,
    `<i class="fa-solid fa-house-chimney hp-feat-svg"></i>`,
    `<i class="fa-solid fa-heart hp-feat-svg"></i>`
  ];

  const catStats = hpGetCategoryStats();
  const totalDishes = (S && S.menu ? S.menu : []).filter(m => m.st !== 'hide').length;

  return `<div class="hp-wrapper">
    ${previewBanner}

    <!-- Header / Navbar -->
    <header class="hp-header">
      <div class="hp-nav-container">
        <a href="#home" class="hp-brand" onclick="hpNavTo('home', event)">
          ${hpLogoHtml}
          <div class="hp-brand-text">
            <span class="hp-brand-title">${esc(restNameDisplay)}</span>
            <span class="hp-brand-sub">${esc(sloganDisplay)}</span>
          </div>
        </a>

        <nav class="hp-nav-links ${hpNavOpen ? 'open' : ''}">
          <!-- Header layout bên trong menu khi mở trên mobile / iPad -->
          <div class="hp-nav-drawer-header">
            <a href="#home" class="hp-brand" onclick="hpNavTo('home', event)">
              ${hpLogoHtml}
              <div class="hp-brand-text">
                <span class="hp-brand-title">${esc(restNameDisplay)}</span>
                <span class="hp-brand-sub">${esc(sloganDisplay)}</span>
              </div>
            </a>
            <div style="display:flex;align-items:center;gap:8px">
              <button type="button" class="hp-nav-drawer-close" onclick="hpCloseMobileNav()" aria-label="${hpT('close', 'Đóng menu')}" title="${hpT('close', 'Đóng menu')}">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>

          <div class="hp-nav-drawer-content">
            <a href="#home" data-nav="home" class="${hpActiveNav==='home'?'active':''}" onclick="hpNavTo('home', event)">${hpT('home', 'Trang chủ')}</a>
            <a href="#about" data-nav="about" class="${hpActiveNav==='about'?'active':''}" onclick="hpNavTo('about', event)">${hpT('about', 'Giới thiệu')}</a>
            
            <div class="hp-nav-item-dropdown ${hpSubMenuOpen ? 'open' : ''}" id="hp-menu-nav-wrap">
              <div class="hp-nav-dropdown-trigger">
                <a href="#menu" data-nav="menu" class="hp-nav-link-menu ${hpActiveNav==='menu'?'active':''}" onclick="hpNavTo('menu', event)">
                  <span>${hpT('menu', 'Thực đơn')}</span>
                  <i class="fa-solid fa-chevron-down hp-nav-caret"></i>
                </a>
                <button type="button" class="hp-mobile-submenu-toggle" onclick="hpToggleSubMenu(event)" aria-label="${hpSubMenuOpen ? 'Thu gọn danh mục thực đơn' : 'Mở danh mục thực đơn'}" title="${hpSubMenuOpen ? 'Thu gọn danh mục' : 'Mở danh mục'}" aria-expanded="${hpSubMenuOpen ? 'true' : 'false'}">
                  <i class="fa-solid fa-chevron-down"></i>
                </button>
              </div>
              <div class="hp-nav-submenu ${hpSubMenuOpen ? 'show' : ''}">
                <a href="#full-menu" class="hp-submenu-item ${(hpSubPage === 'fullmenu' && (hpFullMenuSelectedCat === 'all' || !hpFullMenuSelectedCat)) ? 'active' : ''}" data-menu-cat="all" onclick="hpNavToMenuCat('all', event)">
                  <span>${hpT('allMenu', 'Tất cả thực đơn')}</span>
                </a>
                ${catStats.map(cs => `
                  <a href="#full-menu" class="hp-submenu-item ${(hpSubPage === 'fullmenu' && hpFullMenuSelectedCat === cs.name) ? 'active' : ''}" data-menu-cat="${esc(cs.name)}" onclick="hpNavToMenuCat('${esc(cs.name)}', event)">
                    <span>${esc(hpTranslateCat(cs.name))}</span>
                  </a>
                `).join('')}
              </div>
            </div>

            <a href="#space" data-nav="space" class="${hpActiveNav==='space'?'active':''}" onclick="hpNavTo('space', event)">${hpT('space', 'Không gian')}</a>
            <a href="#contact" data-nav="contact" class="${hpActiveNav==='contact'?'active':''}" onclick="hpNavTo('contact', event)">${hpT('contact', 'Liên hệ')}</a>
            <div class="hp-nav-item-dropdown ${hpOtherMenuOpen ? 'open' : ''}" id="hp-other-nav-wrap">
              <div class="hp-nav-dropdown-trigger">
                <a href="javascript:void(0)" data-nav="other" class="hp-nav-link-menu ${(['membership','promotions','recruitment'].includes(hpSubPage) || ['membership','promotions','recruitment'].includes(hpActiveNav)) ? 'active' : ''}" onclick="hpToggleOtherMenu(event)">
                  <span>${hpT('otherNav', 'Khác')}</span>
                  <i class="fa-solid fa-chevron-down hp-nav-caret"></i>
                </a>
                <button type="button" class="hp-mobile-submenu-toggle" onclick="hpToggleOtherMenu(event)" aria-label="${hpOtherMenuOpen ? 'Thu gọn menu Khác' : 'Mở menu Khác'}" title="${hpOtherMenuOpen ? 'Thu gọn menu' : 'Mở menu'}" aria-expanded="${hpOtherMenuOpen ? 'true' : 'false'}">
                  <i class="fa-solid fa-chevron-down"></i>
                </button>
              </div>
              <div class="hp-nav-submenu hp-other-submenu ${hpOtherMenuOpen ? 'show' : ''}">
                <a href="#membership" class="hp-submenu-item ${hpSubPage==='membership'?'active':''}" data-nav="membership" onclick="hpNavToMembership(event)">
                  <span>${hpT('membership', 'Ưu đãi hội viên')}</span>
                </a>
                <a href="#promotions" class="hp-submenu-item ${hpSubPage==='promotions'?'active':''}" data-nav="promotions" onclick="hpNavToPromotions(event)">
                  <span>${hpT('promotions', 'Khuyến mãi')}</span>
                </a>
                <a href="#recruitment" class="hp-submenu-item ${hpSubPage==='recruitment'?'active':''}" data-nav="recruitment" onclick="hpNavToRecruitment(event)">
                  <span>${hpT('recruitment', 'Tuyển dụng')}</span>
                </a>
              </div>
            </div>

            <div class="hp-nav-mobile-acts">
              <a href="#booking" class="hp-btn-nav-book" onclick="hpNavTo('booking', event)"><i class="fa-solid fa-calendar-check"></i> ${hpT('bookTableBtn', 'Đặt bàn')}</a>
              <div style="display:flex;align-items:center;gap:10px;margin-top:12px;padding-top:12px;border-top:1px solid #f0eae1">
                ${hpRenderLangBtn()}
                <span onclick="hpToggleLang()" style="font-size:13.5px;color:#4a4034;font-weight:500;cursor:pointer">${hpLang === 'en' ? 'Switch language' : 'Chuyển ngôn ngữ'}</span>
              </div>
            </div>

            <div class="hp-nav-mobile-info">
              <div class="hp-nav-mobile-info-item"><i class="fa-solid fa-phone"></i> <span>${hpT('hotline', 'Hotline:')} <b>${esc(phone)}</b></span></div>
              <div class="hp-nav-mobile-info-item"><i class="fa-solid fa-clock"></i> <span>${hpT('openingHours', 'Mở cửa: ' + esc(openTime) + ' - ' + esc(closeTime) + ' hàng ngày')}</span></div>
            </div>
          </div>
        </nav>

        <div class="hp-nav-actions">
          <button type="button" class="hp-search-btn" onclick="hpOpenSearchModal()" title="${hpT('searchTitle', 'Tìm kiếm món ăn')}" aria-label="${hpT('searchTitle', 'Tìm kiếm món ăn')}"><i class="fa-solid fa-magnifying-glass"></i></button>
          ${hpRenderLangBtn()}
          <a href="#booking" class="hp-btn-nav-book" onclick="hpNavTo('booking', event)"><i class="fa-solid fa-calendar-check"></i> ${hpT('bookTableBtn', 'Đặt bàn')}</a>
          <button type="button" class="hp-menu-toggle" onclick="hpToggleMobileNav(event)" aria-label="Menu" title="Menu"><i class="fa-solid fa-bars"></i></button>
        </div>
      </div>
    </header>

    <!-- Banner Section -->
    <section id="home" class="hp-banner-sec">
      <div class="hp-slider-wrap" id="hp-slider-wrap">
        <div class="hp-slider-track" id="hp-slider-track" style="${bannerSlides.length > 1 ? `transform:translateX(-${hpVisualIdx * 100}%);` : ''}">
          ${bannerSlides.length > 1 ? (
            hpSlideItemHtml(bannerSlides[bannerSlides.length - 1], bannerSlides.length - 1, true) +
            bannerSlides.map((b, i) => hpSlideItemHtml(b, i, false)).join('') +
            hpSlideItemHtml(bannerSlides[0], 0, true)
          ) : bannerSlides.map((b, i) => hpSlideItemHtml(b, i, false)).join('')}
        </div>

        ${bannerSlides.length > 1 ? `
          <div class="hp-slider-dots-bottomleft">
            ${bannerSlides.map((_, i) => `<button type="button" class="hp-slider-dot ${i === hpSliderIdx ? 'active' : ''}" onclick="event.stopPropagation();hpSliderGo(${i})" title="Slide ${i + 1}" aria-label="Chuyển đến Slide ${i + 1}"></button>`).join('')}
          </div>
          <div class="hp-slider-arrows-bottomright">
            <button type="button" class="hp-slider-arrow-btn" onclick="event.stopPropagation();hpSliderPrev()" title="${hpT('pagePrev', 'Slide trước')}" aria-label="${hpT('pagePrev', 'Slide trước')}"><i class="fa-solid fa-chevron-left"></i></button>
            <button type="button" class="hp-slider-arrow-btn" onclick="event.stopPropagation();hpSliderNext()" title="${hpT('pageNext', 'Slide kế tiếp')}" aria-label="${hpT('pageNext', 'Slide kế tiếp')}"><i class="fa-solid fa-chevron-right"></i></button>
          </div>
        ` : ''}
      </div>
    </section>

    <!-- Features Section -->
    <div class="hp-features-strip">
      ${hpFeaturesList.map((f, i) => `
        <div class="hp-feature-item">
          <div class="hp-feature-icon">
            ${featSvgs[i % featSvgs.length]}
          </div>
          <div class="hp-feature-text">
            <div class="hp-feature-title">${esc(f.title)}</div>
            <div class="hp-feature-desc">${esc(f.desc)}</div>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- About Section -->
    <section id="about" class="hp-about-sec">
      <div class="hp-about-container">
        <div class="hp-about-img-wrap">
          <img src="${imgSrc(hpAboutImg)}" alt="Không gian nhà hàng" class="hp-about-img" loading="lazy" decoding="async">
        </div>
        <div class="hp-about-content">
          <div class="hp-badge-gold"><i class="fa-solid fa-tag"></i> ${esc(hpAboutBadge)}</div>
          <h2 class="hp-about-heading">${hpAboutTitle}</h2>
          <p class="hp-about-text">${descDisplay}</p>
          <a href="#about-us" onclick="hpNavToAboutUs(event);return false;" class="hp-btn-gold-pill">${esc(hpAboutBtnText)} <i class="fa-solid fa-arrow-right"></i></a>
        </div>
      </div>
    </section>

    <!-- Services Section -->
    <section id="space" class="hp-services-sec">
      <div class="hp-sec-center-head">
        <span class="hp-sec-subtitle-gold">${esc(hpServicesSub)}</span>
        <h2 class="hp-sec-title-serif">${esc(hpServicesTitle)}</h2>
      </div>

      <div class="hp-services-grid">
        ${hpServicesList.map((s, i) => `
          <div class="hp-service-card" onclick="hpNavTo('${esc((s.link || '#menu').replace(/^#/, ''))}', event)" style="cursor:pointer">
            <img src="${imgSrc(s.img)}" alt="${esc(s.title)}" class="hp-service-img" loading="lazy" decoding="async">
            <div class="hp-service-icon-circle"><i class="fa-solid ${esc(s.icon || 'fa-utensils')}"></i></div>
            <div class="hp-service-body">
              <h3 class="hp-service-title">${esc(s.title)}</h3>
              <p class="hp-service-desc">${esc(s.desc)}</p>
              <a href="${esc(s.link || '#menu')}" class="hp-service-link" onclick="hpNavTo('${esc((s.link || '#menu').replace(/^#/, ''))}', event)">${esc(s.linkText || (hpLang === 'en' ? 'Explore Menu' : 'Xem thực đơn'))} <i class="fa-solid fa-arrow-right"></i></a>
            </div>
          </div>
        `).join('')}
      </div>
    </section>

    <!-- Featured Menu Section -->
    <section id="menu" class="hp-featured-sec">
      <div class="hp-featured-head">
        <div>
          <div class="hp-badge-gold"><i class="fa-solid fa-tag"></i> ${esc(hpDishesBadge)}</div>
          <h2 class="hp-sec-title-serif">${esc(hpDishesTitle)}</h2>
        </div>
        <a href="#full-menu" onclick="hpNavToFullMenu('all', event);return false;" class="hp-btn-view-all">${esc(hpDishesBtnText)} <i class="fa-solid fa-arrow-right"></i></a>
      </div>

      <div class="hp-dishes-row">
        ${hpDishesList.map(d => `
          <div class="hp-dish-box">
            <div class="hp-dish-img-wrap">
              <img src="${imgSrc(d.img)}" alt="${esc(hpTranslateDish(d.name))}" loading="lazy" decoding="async">
            </div>
            <div class="hp-dish-info">
              <div class="hp-dish-row-top">
                <div class="hp-dish-title">${esc(hpTranslateDish(d.name))}</div>
                <div class="hp-dish-price-badge">${esc(d.price)}</div>
              </div>
              <div class="hp-dish-rating"><i class="fa-solid fa-star"></i> <b>${esc(d.rating || '4.8')}</b> <span class="hp-rev-count">(${esc(hpLang === 'en' ? (d.reviews || '1k reviews').replace(/đánh giá/gi, 'reviews') : (d.reviews || '1k đánh giá').replace(/\breviews?\b/gi, 'đánh giá'))})</span></div>
            </div>
          </div>
        `).join('')}
      </div>
    </section>

    <!-- Table Reservation Section -->
    <section id="booking" class="hp-res-card-wrap">
      <div class="hp-res-card">

        <div class="hp-res-card-content">
          <div class="hp-badge-gold"><i class="fa-solid fa-bahai"></i> ${esc(hpBookingBadge)}</div>
          <h3 class="hp-res-heading">${hpBookingTitle}</h3>
          <p class="hp-res-desc">${esc(hpBookingDesc)}</p>
          <div class="hp-res-decor-line">
            <span class="hp-rd-l"></span>
            <span class="hp-rd-diamond">◆</span>
            <span class="hp-rd-l"></span>
          </div>
        </div>

        <div class="hp-res-form-wrap">
          <form class="hp-res-form" onsubmit="hpBookTable(event);return false;">
            <div class="hp-res-row-3">
              <div class="hp-res-input-wrap">
                <i class="fa-regular fa-calendar-days hp-rw-left-icon"></i>
                <input id="hp-bk-date" type="text" placeholder="${hpT('bookFormDatePlaceholder', 'Ngày đặt')}" onfocus="this.type='date';try{this.showPicker()}catch(_){}" onblur="if(!this.value)this.type='text'" onchange="hpUpdateDepositNotice()" required title="${hpT('bookFormDatePlaceholder', 'Ngày đặt')}">
                <i class="fa-solid fa-chevron-down hp-rw-right-icon"></i>
              </div>
              <div class="hp-res-input-wrap">
                <i class="fa-regular fa-clock hp-rw-left-icon"></i>
                <select id="hp-bk-time" title="${hpT('bookFormTimePlaceholder', 'Giờ đến')}" required>
                  <option value="" selected>${hpT('bookFormTimePlaceholder', 'Giờ đến')}</option>
                  <option value="11:00">11:00</option>
                  <option value="11:30">11:30</option>
                  <option value="12:00">12:00</option>
                  <option value="12:30">12:30</option>
                  <option value="18:00">18:00</option>
                  <option value="18:30">18:30</option>
                  <option value="19:00">19:00</option>
                  <option value="19:30">19:30</option>
                  <option value="20:00">20:00</option>
                </select>
                <i class="fa-solid fa-chevron-down hp-rw-right-icon"></i>
              </div>
              <div class="hp-res-input-wrap">
                <i class="fa-solid fa-users hp-rw-left-icon"></i>
                <select id="hp-bk-guests" title="${hpT('bookFormGuestsTitle', 'Số khách')}" onchange="hpUpdateDepositNotice()" required>
                  ${hpLang === 'en' ? `
                    <option value="2" selected>2 guests</option>
                    <option value="1">1 guest</option>
                    <option value="3">3 guests</option>
                    <option value="4">4 guests</option>
                    <option value="5">5 guests</option>
                    <option value="6">6 guests</option>
                    <option value="7">7 guests</option>
                    <option value="8">8 guests</option>
                    <option value="10">10 guests</option>
                    <option value="12">12 guests</option>
                    <option value="15">15 guests</option>
                    <option value="18">18 guests</option>
                    <option value="20">20 guests</option>
                    <option value="30">30 guests</option>
                    <option value="50">50+ guests</option>
                  ` : `
                    <option value="2" selected>2 người</option>
                    <option value="1">1 người</option>
                    <option value="3">3 người</option>
                    <option value="4">4 người</option>
                    <option value="5">5 người</option>
                    <option value="6">6 người</option>
                    <option value="7">7 người</option>
                    <option value="8">8 người</option>
                    <option value="10">10 người</option>
                    <option value="12">12 người</option>
                    <option value="15">15 người</option>
                    <option value="18">18 người</option>
                    <option value="20">20 người</option>
                    <option value="30">30 người</option>
                    <option value="50">50+ người</option>
                  `}
                </select>
                <i class="fa-solid fa-chevron-down hp-rw-right-icon"></i>
              </div>
            </div>

            <div class="hp-res-row-3">
              <div class="hp-res-input-wrap">
                <i class="fa-regular fa-user hp-rw-left-icon"></i>
                <input id="hp-bk-name" type="text" placeholder="${hpT('bookFormNamePlaceholder', 'Họ và tên')}" required>
              </div>
              <div class="hp-res-input-wrap">
                <i class="fa-solid fa-phone hp-rw-left-icon"></i>
                <input id="hp-bk-phone" type="tel" placeholder="${hpT('bookFormPhonePlaceholder', 'Số điện thoại')}" required>
              </div>
              <div class="hp-res-input-wrap">
                <i class="fa-solid fa-chair hp-rw-left-icon"></i>
                <select id="hp-bk-space" title="${hpT('bookFormAreaTitle', 'Khu vực / Loại đặt bàn')}" onchange="hpUpdateDepositNotice()">
                  <option value="Bàn tiêu chuẩn" selected>${hpT('bookFormAreaStandard', 'Bàn tiêu chuẩn')}</option>
                  <option value="Phòng VIP riêng">${hpT('bookFormAreaVip', 'Phòng VIP riêng')}</option>
                  <option value="Khu vực ngoài trời">${hpT('bookFormAreaOutdoor', 'Khu vực ngoài trời')}</option>
                  <option value="Đặt tiệc, sự kiện">${hpT('bookFormAreaParty', 'Đặt tiệc, sự kiện')}</option>
                </select>
                <i class="fa-solid fa-chevron-down hp-rw-right-icon"></i>
              </div>
            </div>

            <div class="hp-res-holiday-row">
              <label class="hp-res-holiday-lbl">
                <input type="checkbox" id="hp-bk-holiday" onchange="hpUpdateDepositNotice()">
                <span><i class="fa-solid fa-gift"></i> ${hpT('bookFormHolidayNote', 'Đặt bàn dịp Lễ, Tết / Sự kiện đặc biệt (Nên đặt cọc giữ chỗ)')}</span>
              </label>
            </div>

            <button type="submit" class="hp-btn-res-submit"><i class="fa-solid fa-paper-plane"></i> ${esc(hpBookingBtnText)}</button>
          </form>
        </div>

        <div class="hp-res-img-wrap">
          <img src="${imgSrc(hpBookingImg)}" alt="Bàn tiệc sang trọng" class="hp-res-img" loading="lazy" decoding="async">
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="hp-footer" id="contact">
      <div class="hp-footer-container">
        <div class="hp-footer-grid">
          <div class="hp-footer-col">
            <div class="hp-footer-brand">
              ${hpFooterLogoHtml}
              <div>
                <div class="hp-footer-brand-title">${esc(restNameDisplay)}</div>
                <div class="hp-footer-brand-sub">${esc(sloganDisplay)}</div>
              </div>
            </div>
            <p class="hp-footer-bio">${esc(hpBio)}</p>
            <div class="hp-footer-socials">
              <a href="${esc(hpFb)}" target="_blank" class="hp-footer-soc-link" title="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
              <a href="${esc(hpZalo)}" target="_blank" class="hp-footer-soc-link" title="Zalo"><svg viewBox="0 0 24 24" style="width:14px;height:14px;fill:currentColor;display:inline-block;vertical-align:middle" xmlns="http://www.w3.org/2000/svg"><path d="M12.49 10.272v-.45h1.347v6.322h-.77a.576.576 0 0 1-.577-.573v.001a3.27 3.27 0 0 1-1.938.632a3.284 3.284 0 0 1-3.284-3.282a3.284 3.284 0 0 1 3.284-3.282a3.27 3.27 0 0 1 1.937.632zM6.919 7.79v.205c0 .382-.051.694-.3 1.06l-.03.034a8 8 0 0 0-.242.285L2.024 14.8h4.895v.768a.576.576 0 0 1-.577.576H0v-.362c0-.443.11-.641.25-.847L4.858 9.23H.192V7.79zm8.551 8.354a.48.48 0 0 1-.48-.48V7.79h1.441v8.354zM20.693 9.6a3.306 3.306 0 1 1 .002 6.612a3.306 3.306 0 0 1-.002-6.612m-10.14 5.253a1.932 1.932 0 1 0 0-3.863a1.932 1.932 0 0 0 0 3.863m10.14-.003a1.945 1.945 0 1 0 0-3.89a1.945 1.945 0 0 0 0 3.89"/></svg></a>
              <a href="${esc(hpYt)}" target="_blank" class="hp-footer-soc-link" title="YouTube"><i class="fa-brands fa-youtube"></i></a>
              <a href="${esc(hpTt)}" target="_blank" class="hp-footer-soc-link" title="TikTok"><i class="fa-brands fa-tiktok"></i></a>
            </div>
          </div>

          <div class="hp-footer-col">
            <div class="hp-footer-title">${hpT('footerQuickLinks', 'Liên kết nhanh')}</div>
            <ul class="hp-footer-links">
              <li><a href="#home" onclick="hpNavTo('home', event)">${hpT('home', 'Trang chủ')}</a></li>
              <li><a href="#about-us" onclick="hpNavToAboutUs(event)">${hpT('about', 'Giới thiệu')}</a></li>
              <li><a href="#full-menu" onclick="hpNavToFullMenu('all', event)">${hpT('viewFullMenu', 'Thực đơn')}</a></li>
              <li><a href="#space" onclick="hpNavTo('space', event)">${hpT('space', 'Không gian')}</a></li>
              <li><a href="#membership" onclick="hpNavToMembership(event)">${hpT('membership', 'Ưu đãi hội viên')}</a></li>
              <li><a href="#promotions" onclick="hpNavToPromotions(event)">${hpT('promotions', 'Khuyến mãi')}</a></li>
              <li><a href="#recruitment" onclick="hpNavToRecruitment(event)">${hpT('recruitment', 'Tuyển dụng')}</a></li>
              <li><a href="#booking" onclick="hpNavTo('booking', event)">${hpT('bookTableBtn', 'Đặt bàn')}</a></li>
              <li><a href="#contact" onclick="hpNavTo('contact', event)">${hpT('contact', 'Liên hệ')}</a></li>
            </ul>
          </div>

          <div class="hp-footer-col">
            <div class="hp-footer-title">${hpT('footerContact', 'Thông tin liên hệ')}</div>
            <ul class="hp-footer-contact-list">
              <li><i class="fa-solid fa-location-dot"></i> <span>${esc(addrDisplay)}</span></li>
              <li><i class="fa-solid fa-phone"></i> <span>${esc(phone)}</span></li>
              <li><i class="fa-solid fa-envelope"></i> <span>${esc(email)}</span></li>
              <li><i class="fa-solid fa-clock"></i> <span>${esc(openTime)} – ${esc(closeTime)} (${hpT('footerAllDays', 'Tất cả các ngày')})</span></li>
            </ul>
          </div>

          <div class="hp-footer-col">
            <div class="hp-footer-title">${hpT('footerNewsletter', 'Đăng ký nhận ưu đãi')}</div>
            <p style="font-size:13.5px;color:#8fa096;margin:0 0 12px">${hpT('footerNewsletterSub', 'Nhận thông tin khuyến mãi mới nhất')}</p>
            <form class="hp-footer-sub-form" onsubmit="hpSubscribe(event);return false;">
              <div style="position:relative;flex:1 1 auto;min-width:0">
                <i class="fa-regular fa-envelope" style="position:absolute;left:13px;top:50%;transform:translateY(-50%);color:#88988e;font-size:14px;pointer-events:none"></i>
                <input id="hp-sub-email" type="email" placeholder="${hpT('footerEmailPlaceholder', 'Nhập email của bạn')}" style="padding-left:36px;width:100%" required>
              </div>
              <button id="hp-sub-btn" type="submit" class="hp-footer-sub-btn">${hpT('footerSubscribeBtn', 'Đăng ký')}</button>
            </form>
            <div class="hp-footer-admin-wrap">
              <a href="#login" onclick="hpOpenAdminLogin(event);return false;" class="hp-footer-admin-link" title="${hpT('footerStaffLogin', 'Đăng nhập')}">
                <i class="fa-solid fa-user-shield"></i> <span>${hpT('footerStaffLogin', 'Đăng nhập')}</span>
              </a>
            </div>
          </div>
        </div>

        <div class="hp-footer-bottom">
          <div onclick="if(event.detail===2||event.ctrlKey)openLoginModal()" style="cursor:default" title="">${esc(hpCopyDisplay)}</div>
          <div class="hp-footer-bottom-links">
            <a href="#" onclick="alert(hpT('privacyAlert', 'Chính sách bảo mật thông tin khách hàng tuyệt đối.'));return false;">${hpT('footerPrivacy', 'Chính sách bảo mật')}</a>
            <span>|</span>
            <a href="#" onclick="alert(hpT('termsAlert', 'Điều khoản sử dụng dịch vụ.'));return false;">${hpT('footerTerms', 'Điều khoản sử dụng')}</a>
            <span>|</span>
            <a href="#" onclick="alert(hpT('sitemapAlert', 'Sitemap hệ thống website Hương Vị Việt.'));return false;">${hpT('footerSitemap', 'Sitemap')}</a>
          </div>
        </div>
      </div>
    </footer>

    ${loginModalHtml}
    ${editorModalHtml}
  </div>`;
}

/* Page template registrations extracted from PAGES in the legacy runtime. */



PAGES.home = () => homeView(true);
