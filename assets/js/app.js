/* VIKING STORE — global utilities: i18n, header/footer, icons, toast. */
(function () {
  'use strict';

  var CURRENCY = 'DA';

  var STRINGS = {
    en: {
      nav_shop: 'Shop', nav_categories: 'Categories', nav_admin: 'Admin',
      search_label: 'Search', cart_label: 'Cart', menu_label: 'Menu', lang_switch: 'العربية',

      eyebrow: 'New season',
      hero_h1: 'Gear built for the <span>long haul</span>',
      hero_p: 'Rugged everyday clothing — shirts, denim, jackets and more, made to outlast the season.',
      hero_cta: 'Shop the collection',
      stat_wilayas: '69 wilayas delivered',
      stat_authentic: '100% authentic',

      catalog_all: 'All products', catalog_all_sub: 'Everything in the store, one place.',
      catalog_search: 'Search results', catalog_search_sub: 'Showing results for “{q}”',
      catalog_cat_sub: 'Browse {cat}',
      cat_all: 'All', price_from: 'From', sizes: 'sizes', products: 'products', product: 'product',

      empty_title: 'Nothing here yet', empty_p: 'Try a different category or search term.', empty_btn: 'Clear filters',

      footer_tagline: 'Rugged everyday clothing built to outlast the season.',
      footer_shop: 'Shop', footer_help: 'Help', footer_follow: 'Follow',
      footer_shirts: 'Shirts', footer_jeans: 'Jeans', footer_jackets: 'Jackets',
      footer_cart: 'Cart', footer_all: 'All products',
      footer_delivery: 'Delivery info', footer_contact: 'Contact us',
      footer_ig: 'Instagram', footer_fb: 'Facebook', footer_tt: 'TikTok',
      footer_bar: 'Cash on delivery, all 69 wilayas.',

      co_breadcrumb_cart: 'Cart', co_breadcrumb_confirm: 'Confirmation',
      co_title: 'Checkout', co_subtitle: 'Enter your delivery details to place the order.',
      co_fname: 'First name', co_fname_ph: 'e.g. Yanis',
      co_lname: 'Last name', co_lname_ph: 'e.g. Belkacem',
      co_phone: 'Phone number', co_phone_ph: 'e.g. 0555 12 34 56',
      co_wilaya: 'Wilaya', co_wilaya_ph: 'Select your wilaya',
      co_city: 'Commune', co_city_ph: 'Select your commune', co_commune_ph: 'Select a wilaya first',
      co_err_commune: 'Select a commune',
      co_address: 'Home address', co_address_ph: 'Street, building, floor…',
      co_place_order: 'Place order', co_your_order: 'Your order',
      co_total: 'Total', co_cod_note: 'Pay in cash when your order arrives.',
      co_back_cart: 'Back to cart', co_keep_shop: 'Keep shopping',
      co_err_required: 'This field is required', co_err_wilaya: 'Select a wilaya',
      co_empty_title: 'Your cart is empty', co_empty_p: 'Add something to your cart before checking out.', co_go_shop: 'Go to shop',
      co_success_title: 'Order placed!',
      co_success_p1: 'Thanks {name}, we’ve received your order.',
      co_success_p2: 'We’ll call {phone} to confirm delivery to {city}, {wilaya}.',
      co_delivery_type: 'Delivery type', co_delivery_office: 'Pickup point', co_home_delivery: 'Home delivery',
      co_address_home: 'Home address', co_order_failed: 'Could not place your order. Please try again.',

      pd_not_found: 'Product not found', pd_not_found_p: 'This product may have been removed.', pd_back_shop: 'Back to shop',
      pd_in_stock: 'In stock', pd_out_of_stock: 'Out of stock', pd_sold_out: 'Sold out',
      pd_flavor: 'Color', pd_size: 'Size', pd_buy_now: 'Buy now', pd_add_cart: 'Add to cart',
      pd_added_cart: 'Added {qty} × {name} to cart',
      pd_authentic: '100% authentic', pd_delivery: 'Nationwide delivery', pd_lab_tested: 'Quality checked',

      cart_empty_title: 'Your cart is empty', cart_empty_p: 'Looks like you haven’t added anything yet.', cart_start_shop: 'Start shopping',
      cart_summary: 'Order summary', cart_cod: 'Cash on delivery — no extra fees.',
      cart_remove: 'Remove', cart_item_removed: 'Item removed from cart',
    },
    ar: {
      nav_shop: 'المتجر', nav_categories: 'التصنيفات', nav_admin: 'الإدارة',
      search_label: 'بحث', cart_label: 'السلة', menu_label: 'القائمة', lang_switch: 'English',

      eyebrow: 'الموسم الجديد',
      hero_h1: 'ملابس مصممة <span>لتدوم طويلاً</span>',
      hero_p: 'ملابس يومية متينة — قمصان وجينز وجاكيتات وأكثر، مصنوعة لتدوم أطول من الموسم.',
      hero_cta: 'تسوق المجموعة',
      stat_wilayas: 'التوصيل لـ 69 ولاية',
      stat_authentic: 'منتجات أصلية 100%',

      catalog_all: 'كل المنتجات', catalog_all_sub: 'كل ما في المتجر، في مكان واحد.',
      catalog_search: 'نتائج البحث', catalog_search_sub: 'نتائج البحث عن "{q}"',
      catalog_cat_sub: 'تصفح {cat}',
      cat_all: 'الكل', price_from: 'ابتداءً من', sizes: 'مقاسات', products: 'منتجات', product: 'منتج',

      empty_title: 'لا شيء هنا بعد', empty_p: 'جرّب تصنيفاً آخر أو كلمة بحث مختلفة.', empty_btn: 'مسح الفلاتر',

      footer_tagline: 'ملابس يومية متينة مصممة لتدوم أطول من الموسم.',
      footer_shop: 'المتجر', footer_help: 'المساعدة', footer_follow: 'تابعنا',
      footer_shirts: 'قمصان', footer_jeans: 'جينز', footer_jackets: 'جاكيتات',
      footer_cart: 'السلة', footer_all: 'كل المنتجات',
      footer_delivery: 'معلومات التوصيل', footer_contact: 'اتصل بنا',
      footer_ig: 'انستغرام', footer_fb: 'فيسبوك', footer_tt: 'تيك توك',
      footer_bar: 'الدفع عند الاستلام، لكل الولايات الـ69.',

      co_breadcrumb_cart: 'السلة', co_breadcrumb_confirm: 'التأكيد',
      co_title: 'إتمام الطلب', co_subtitle: 'أدخل بيانات التوصيل لإتمام طلبك.',
      co_fname: 'الاسم الأول', co_fname_ph: 'مثال: ياسين',
      co_lname: 'اللقب', co_lname_ph: 'مثال: بلقاسم',
      co_phone: 'رقم الهاتف', co_phone_ph: 'مثال: 0555 12 34 56',
      co_wilaya: 'الولاية', co_wilaya_ph: 'اختر ولايتك',
      co_city: 'البلدية', co_city_ph: 'اختر بلديتك', co_commune_ph: 'اختر الولاية أولاً',
      co_err_commune: 'اختر بلدية',
      co_address: 'عنوان المنزل', co_address_ph: 'الشارع، العمارة، الطابق…',
      co_place_order: 'تأكيد الطلب', co_your_order: 'طلبك',
      co_total: 'المجموع', co_cod_note: 'ادفع نقداً عند استلام طلبك.',
      co_back_cart: 'العودة إلى السلة', co_keep_shop: 'متابعة التسوق',
      co_err_required: 'هذا الحقل مطلوب', co_err_wilaya: 'اختر ولاية',
      co_empty_title: 'سلتك فارغة', co_empty_p: 'أضف منتجاً إلى سلتك قبل إتمام الطلب.', co_go_shop: 'الذهاب إلى المتجر',
      co_success_title: 'تم تأكيد الطلب!',
      co_success_p1: 'شكراً {name}، لقد استلمنا طلبك.',
      co_success_p2: 'سنتصل بـ {phone} لتأكيد التوصيل إلى {city}, {wilaya}.',
      co_delivery_type: 'نوع التوصيل', co_delivery_office: 'نقطة استلام', co_home_delivery: 'توصيل للمنزل',
      co_address_home: 'عنوان المنزل', co_order_failed: 'تعذر إتمام طلبك. حاول مرة أخرى.',

      pd_not_found: 'المنتج غير موجود', pd_not_found_p: 'ربما تمت إزالة هذا المنتج.', pd_back_shop: 'العودة إلى المتجر',
      pd_in_stock: 'متوفر', pd_out_of_stock: 'غير متوفر', pd_sold_out: 'نفدت الكمية',
      pd_flavor: 'اللون', pd_size: 'المقاس', pd_buy_now: 'اشترِ الآن', pd_add_cart: 'أضف إلى السلة',
      pd_added_cart: 'تمت إضافة {qty} × {name} إلى السلة',
      pd_authentic: 'أصلي 100%', pd_delivery: 'توصيل لكل الولايات', pd_lab_tested: 'جودة مضمونة',

      cart_empty_title: 'سلتك فارغة', cart_empty_p: 'يبدو أنك لم تضف شيئاً بعد.', cart_start_shop: 'ابدأ التسوق',
      cart_summary: 'ملخص الطلب', cart_cod: 'الدفع عند الاستلام — بدون رسوم إضافية.',
      cart_remove: 'إزالة', cart_item_removed: 'تمت إزالة المنتج من السلة',
    },
  };

  var HN = {
    currentLang: localStorage.getItem('hn_lang') || 'en',
  };

  if (document.body && document.body.getAttribute('data-page') === 'admin') {
    HN.currentLang = 'en';
  }

  function applyDom(lang) {
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  }
  applyDom(HN.currentLang);

  HN.t = function (key, vars) {
    var dict = STRINGS[HN.currentLang] || STRINGS.en;
    var str = dict[key] != null ? dict[key] : (STRINGS.en[key] != null ? STRINGS.en[key] : key);
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
      });
    }
    return str;
  };

  HN.setLang = function (lang) {
    HN.currentLang = lang;
    localStorage.setItem('hn_lang', lang);
    applyDom(lang);
    document.dispatchEvent(new CustomEvent('hn:langchange'));
  };

  HN.escape = function (str) {
    var div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
  };

  HN.money = function (n) {
    n = Math.round(Number(n) || 0);
    var s = n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return s + ' ' + CURRENCY;
  };

  var ICONS = {
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="1" y="3" width="15" height="13"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="1.5"/><circle cx="18.5" cy="18.5" r="1.5"/></svg>',
    flask: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 2h6M10 2v6l-6 11a1 1 0 0 0 1 1.5h14a1 1 0 0 0 1-1.5L14 8V2"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 6L6 18M6 6l12 12"/></svg>',
  };
  HN.icon = function (name) {
    return ICONS[name] || '';
  };

  HN.toast = function (message) {
    var root = document.getElementById('toastRoot');
    if (!root) {
      root = document.createElement('div');
      root.id = 'toastRoot';
      root.className = 'toast-root';
      document.body.appendChild(root);
    }
    var el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = HN.icon('check') + '<span>' + HN.escape(message) + '</span>';
    root.appendChild(el);
    setTimeout(function () {
      el.classList.add('toast--out');
      setTimeout(function () { el.remove(); }, 300);
    }, 3500);
  };

  HN.updateCartBadge = function () {
    var badge = document.getElementById('cartBadge');
    if (!badge || !window.DB) return;
    var count = DB.cartCount();
    badge.textContent = count;
    badge.classList.toggle('is-visible', count > 0);
  };

  function goShop(query) {
    window.location.href = 'index.html' + (query ? '?q=' + encodeURIComponent(query) : '');
  }

  HN.renderHeader = function () {
    var host = document.getElementById('site-header');
    if (!host) return;
    var isAdminPage = document.body.getAttribute('data-page') === 'admin';

    host.innerHTML =
      '<div class="header__bar container">' +
        '<a href="index.html" class="header__logo">' +
          '<img src="assets/img/logo.png" alt="VIKING STORE">' +
          '<span>VIKING STORE</span>' +
        '</a>' +
        '<nav class="header__nav" id="headerNav">' +
          '<a href="index.html" class="header__link">' + HN.t('nav_shop') + '</a>' +
          '<a href="index.html#categories" class="header__link">' + HN.t('nav_categories') + '</a>' +
          '<a href="admin.html" class="header__link">' + HN.t('nav_admin') + '</a>' +
        '</nav>' +
        '<div class="header__actions">' +
          '<button type="button" class="icon-btn" id="searchBtn" aria-label="' + HN.t('search_label') + '">' + HN.icon('search') + '</button>' +
          (isAdminPage ? '' : '<button type="button" class="icon-btn lang-btn" id="langBtn" aria-label="' + HN.t('lang_switch') + '">' + HN.t('lang_switch') + '</button>') +
          '<a href="cart.html" class="icon-btn header__cart" id="cartBtn" aria-label="' + HN.t('cart_label') + '">' + HN.icon('cart') + '<span class="badge" id="cartBadge">0</span></a>' +
          '<button type="button" class="icon-btn header__burger" id="menuBtn" aria-label="' + HN.t('menu_label') + '">' + HN.icon('menu') + '</button>' +
        '</div>' +
      '</div>';

    var searchBtn = document.getElementById('searchBtn');
    var langBtn = document.getElementById('langBtn');
    var menuBtn = document.getElementById('menuBtn');
    var nav = document.getElementById('headerNav');

    if (searchBtn) {
      searchBtn.addEventListener('click', function () {
        if (isAdminPage) {
          var q = window.prompt(HN.t('search_label') + '…');
          if (q !== null && window.__adminSearch) window.__adminSearch(q.trim());
        } else {
          var params = new URLSearchParams(window.location.search);
          var q2 = window.prompt(HN.t('search_label') + '…', params.get('q') || '');
          if (q2 !== null) goShop(q2.trim());
        }
      });
    }
    if (langBtn) {
      langBtn.addEventListener('click', function () {
        HN.setLang(HN.currentLang === 'en' ? 'ar' : 'en');
      });
    }
    if (menuBtn && nav) {
      menuBtn.addEventListener('click', function () {
        nav.classList.toggle('is-open');
      });
    }

    HN.updateCartBadge();
  };

  HN.renderFooter = function () {
    var host = document.getElementById('site-footer');
    if (!host) return;

    host.innerHTML =
      '<div class="footer__inner container">' +
        '<div class="footer__col footer__brand">' +
          '<img src="assets/img/logo.png" alt="VIKING STORE" class="footer__logo">' +
          '<p>' + HN.t('footer_tagline') + '</p>' +
          '<div class="footer__social">' +
            '<a href="#" aria-label="' + HN.t('footer_ig') + '">' + igIcon() + '</a>' +
            '<a href="#" aria-label="' + HN.t('footer_fb') + '">' + fbIcon() + '</a>' +
            '<a href="#" aria-label="' + HN.t('footer_tt') + '">' + ttIcon() + '</a>' +
          '</div>' +
        '</div>' +
        '<div class="footer__col">' +
          '<h4>' + HN.t('footer_shop') + '</h4>' +
          '<a href="index.html">' + HN.t('footer_all') + '</a>' +
          '<a href="index.html?cat=Shirts">' + HN.t('footer_shirts') + '</a>' +
          '<a href="index.html?cat=Jeans">' + HN.t('footer_jeans') + '</a>' +
          '<a href="index.html?cat=Jackets">' + HN.t('footer_jackets') + '</a>' +
          '<a href="cart.html">' + HN.t('footer_cart') + '</a>' +
        '</div>' +
        '<div class="footer__col">' +
          '<h4>' + HN.t('footer_help') + '</h4>' +
          '<a href="#">' + HN.t('footer_delivery') + '</a>' +
          '<a href="#">' + HN.t('footer_contact') + '</a>' +
        '</div>' +
      '</div>' +
      '<div class="footer__bar">' + HN.icon('truck') + '<span>' + HN.t('footer_bar') + '</span></div>';
  };

  function igIcon() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.5" cy="6.5" r="1"/></svg>'; }
  function fbIcon() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M15 3h-2a5 5 0 0 0-5 5v2H6v4h2v7h4v-7h3l1-4h-4V8a1 1 0 0 1 1-1h3z"/></svg>'; }
  function ttIcon() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M15 3v10.5a3.5 3.5 0 1 1-3-3.46"/><path d="M15 3a5 5 0 0 0 5 5"/></svg>'; }

  document.addEventListener('hn:langchange', function () {
    HN.renderHeader();
    HN.renderFooter();
  });

  document.addEventListener('DOMContentLoaded', function () {
    HN.renderHeader();
    HN.renderFooter();
  });

  window.HN = HN;
})();
