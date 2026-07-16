/* VIKING STORE — catalog page: hero, category chips, product grid. */
(function () {
  'use strict';

  var state = { activeCat: null, searchQ: '' };

  var params = new URLSearchParams(window.location.search);
  state.searchQ = params.get('q') || '';
  var catParam = params.get('cat');
  if (catParam) state.activeCat = catParam;

  function renderSkeletons() {
    var grid = document.getElementById('grid');
    if (!grid) return;
    var html = '';
    for (var i = 0; i < 6; i++) html += '<div class="card--skel"></div>';
    grid.innerHTML = html;
  }
  renderSkeletons();

  function renderStatic() {
    document.getElementById('heroEyebrow').textContent = HN.t('eyebrow');
    document.getElementById('heroTitle').innerHTML = HN.t('hero_h1');
    document.getElementById('heroP').textContent = HN.t('hero_p');
    document.getElementById('heroCta').innerHTML = '<span>' + HN.t('hero_cta') + '</span>' + HN.icon('arrow');
    document.getElementById('statAuthentic').innerHTML = HN.icon('shield') + '<span>' + HN.t('stat_authentic') + '</span>';
    document.getElementById('statWilayas').innerHTML = HN.icon('truck') + '<span>' + HN.t('stat_wilayas') + '</span>';
  }

  function localized(p, field) {
    if (HN.currentLang === 'ar' && p[field + '_ar']) return p[field + '_ar'];
    return p[field];
  }

  function buildChips() {
    var chipsEl = document.getElementById('chips');
    if (!chipsEl) return;
    var cats = DB.categories();

    var html = '<button type="button" class="chip" data-cat="" aria-pressed="' + (!state.activeCat) + '">' + HN.t('cat_all') + '</button>';
    cats.forEach(function (c) {
      html += '<button type="button" class="chip" data-cat="' + HN.escape(c) + '" aria-pressed="' + (state.activeCat === c) + '">' + HN.escape(c) + '</button>';
    });
    chipsEl.innerHTML = html;

    chipsEl.querySelectorAll('.chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.activeCat = btn.getAttribute('data-cat') || null;
        state.searchQ = '';
        buildChips();
        render();
      });
    });
  }

  function card(p, isFirst) {
    var name = localized(p, 'name');
    var brand = localized(p, 'brand');
    var flavors = p.flavors || [];
    var img = flavors[0] ? flavors[0].image : 'assets/img/logo.png';
    var min = DB.minPrice(p);
    var vCount = DB.variantCount(p);

    var dotsHtml = flavors.slice(0, 3).map(function (f) {
      return '<img class="card__dot" src="' + HN.escape(f.image) + '" alt="" style="object-fit:cover">';
    }).join('');
    var overflow = flavors.length > 3 ? '<span class="card__dot-more">+' + (flavors.length - 3) + '</span>' : '';

    var imgAttr = isFirst ? 'fetchpriority="high"' : 'loading="lazy"';
    var href = 'product.html?id=' + encodeURIComponent(p.id);

    return '' +
      '<div class="card">' +
        '<a href="' + href + '" class="card__media">' +
          (p.badge ? '<span class="card__badge">' + HN.escape(p.badge) + '</span>' : '') +
          (p.category ? '<span class="card__cat">' + HN.escape(p.category) + '</span>' : '') +
          '<img src="' + HN.escape(img) + '" alt="' + HN.escape(name) + '" ' + imgAttr + '>' +
        '</a>' +
        '<div class="card__body">' +
          '<span class="card__brand">' + HN.escape(brand || '') + '</span>' +
          '<a href="' + href + '" class="card__name">' + HN.escape(name) + '</a>' +
          '<div class="card__meta">' +
            '<div class="card__dots">' + dotsHtml + overflow + '</div>' +
            '<span class="card__pill">' + vCount + ' ' + HN.t('sizes') + '</span>' +
          '</div>' +
          '<div class="card__price"><small>' + HN.t('price_from') + '</small>' + HN.money(min) + '</div>' +
        '</div>' +
      '</div>';
  }

  function render() {
    var all = DB.products();
    var filtered = all;

    if (state.searchQ) {
      var q = state.searchQ.toLowerCase();
      filtered = all.filter(function (p) {
        return (p.name || '').toLowerCase().indexOf(q) > -1 ||
          (p.brand || '').toLowerCase().indexOf(q) > -1 ||
          (p.category || '').toLowerCase().indexOf(q) > -1 ||
          (p.name_ar || '').indexOf(state.searchQ) > -1;
      });
    } else if (state.activeCat) {
      filtered = all.filter(function (p) { return p.category === state.activeCat; });
    }

    var titleEl = document.getElementById('catalogTitle');
    var subEl = document.getElementById('catalogSub');
    if (state.searchQ) {
      titleEl.textContent = HN.t('catalog_search');
      subEl.textContent = HN.t('catalog_search_sub', { q: state.searchQ });
    } else if (state.activeCat) {
      titleEl.textContent = state.activeCat;
      subEl.textContent = HN.t('catalog_cat_sub', { cat: state.activeCat });
    } else {
      titleEl.textContent = HN.t('catalog_all');
      subEl.textContent = HN.t('catalog_all_sub');
    }
    document.getElementById('catalogCount').textContent =
      filtered.length + ' ' + (filtered.length === 1 ? HN.t('product') : HN.t('products'));

    var grid = document.getElementById('grid');
    if (!filtered.length) {
      grid.innerHTML =
        '<div class="empty">' +
          '<h3>' + HN.t('empty_title') + '</h3>' +
          '<p>' + HN.t('empty_p') + '</p>' +
          '<button type="button" class="btn btn--outline" id="emptyClear">' + HN.t('empty_btn') + '</button>' +
        '</div>';
      var clearBtn = document.getElementById('emptyClear');
      if (clearBtn) {
        clearBtn.addEventListener('click', function () {
          state.activeCat = null;
          state.searchQ = '';
          buildChips();
          render();
        });
      }
      return;
    }

    grid.innerHTML = filtered.map(function (p, i) { return card(p, i === 0); }).join('');
  }

  renderStatic();

  DB.init().then(function () {
    buildChips();
    render();
  });

  document.addEventListener('hn:langchange', function () {
    renderStatic();
    buildChips();
    render();
  });
})();
