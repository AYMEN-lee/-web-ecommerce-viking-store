/* VIKING STORE — product detail page. */
(function () {
  'use strict';

  var state = { flavorIdx: 0, weightIdx: 0, qty: 1 };
  var product = null;

  function pText(field) {
    var arVal = product[field + '_ar'];
    if (HN.currentLang === 'ar' && arVal) return arVal;
    return product[field];
  }

  function stockTag(stock) {
    if (stock > 0) {
      return '<span class="pd__stock"><span class="pd__stock-dot"></span>' + HN.t('pd_in_stock') + '</span>';
    }
    return '<span class="pd__stock pd__stock--out"><span class="pd__stock-dot"></span>' + HN.t('pd_out_of_stock') + '</span>';
  }

  function currentVariant() {
    var flavor = product.flavors[state.flavorIdx];
    if (!flavor) return null;
    return flavor.variants[state.weightIdx] || flavor.variants[0] || null;
  }

  function build() {
    var id = new URLSearchParams(window.location.search).get('id');
    var pd = document.getElementById('pd');
    product = DB.getProduct(id);

    if (!product) {
      pd.innerHTML =
        '<div class="empty">' +
          '<h3>' + HN.t('pd_not_found') + '</h3>' +
          '<p>' + HN.t('pd_not_found_p') + '</p>' +
          '<a href="index.html" class="btn btn--accent">' + HN.t('pd_back_shop') + '</a>' +
        '</div>';
      return;
    }

    if (state.flavorIdx > product.flavors.length - 1) state.flavorIdx = 0;
    var flavor = product.flavors[state.flavorIdx];
    if (state.weightIdx > (flavor.variants.length - 1)) state.weightIdx = 0;

    pd.innerHTML =
      '<div class="pd">' +
        '<div class="pd__media"><img id="pdImg" src="" alt=""></div>' +
        '<div class="pd__info">' +
          (product.badge ? '<span class="pd__badge">' + HN.escape(product.badge) + '</span>' : '') +
          '<div class="pd__brand">' + HN.escape(pText('brand') || '') + '</div>' +
          '<h1 class="pd__name">' + HN.escape(pText('name')) + '</h1>' +
          '<div class="pd__price" id="pdPrice"></div>' +
          '<p class="pd__tagline">' + HN.escape(pText('tagline') || '') + '</p>' +
          '<div id="pdStockTag"></div>' +
          '<div class="pd__section" id="pdSwatchSection">' +
            '<label>' + HN.t('pd_flavor') + ': <span id="pdFlavorLabel"></span></label>' +
            '<div class="pd__swatches" id="pdSwatches"></div>' +
          '</div>' +
          '<div class="pd__section">' +
            '<label>' + HN.t('pd_size') + ': <span id="pdWeightLabel"></span></label>' +
            '<div class="pd__weights" id="pdWeights"></div>' +
          '</div>' +
          '<div class="pd__qtyrow">' +
            '<div class="stepper">' +
              '<button type="button" class="stepper__btn" id="qtyMinus">−</button>' +
              '<input type="text" class="stepper__input" id="qtyInput" value="1" inputmode="numeric">' +
              '<button type="button" class="stepper__btn" id="qtyPlus">+</button>' +
            '</div>' +
          '</div>' +
          '<div class="pd__actions">' +
            '<button type="button" class="btn btn--outline btn--lg" id="addCartBtn">' + HN.icon('cart') + '<span>' + HN.t('pd_add_cart') + '</span></button>' +
            '<button type="button" class="btn btn--accent btn--lg" id="buyNowBtn"><span id="buyNowLabel">' + HN.t('pd_buy_now') + '</span></button>' +
          '</div>' +
          '<div class="pd__trust">' +
            '<div>' + HN.icon('shield') + '<span>' + HN.t('pd_authentic') + '</span></div>' +
            '<div>' + HN.icon('truck') + '<span>' + HN.t('pd_delivery') + '</span></div>' +
            '<div>' + HN.icon('flask') + '<span>' + HN.t('pd_lab_tested') + '</span></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    renderSwatches();
    renderWeights();
    refresh();
    wire();
  }

  function renderSwatches() {
    var section = document.getElementById('pdSwatchSection');
    var host = document.getElementById('pdSwatches');
    section.style.display = product.flavors.length <= 1 ? 'none' : '';

    host.innerHTML = product.flavors.map(function (f, i) {
      return '<button type="button" class="swatch" data-idx="' + i + '" aria-pressed="' + (i === state.flavorIdx) + '">' + HN.escape(f.name) + '</button>';
    }).join('');

    host.querySelectorAll('.swatch').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.flavorIdx = parseInt(btn.getAttribute('data-idx'), 10);
        state.weightIdx = 0;
        state.qty = 1;
        renderSwatches();
        renderWeights();
        refresh();
      });
    });
  }

  function renderWeights() {
    var flavor = product.flavors[state.flavorIdx];
    var host = document.getElementById('pdWeights');

    host.innerHTML = (flavor.variants || []).map(function (v, i) {
      return '<button type="button" class="weight-btn" data-idx="' + i + '" aria-pressed="' + (i === state.weightIdx) + '" ' + (v.stock <= 0 ? 'disabled' : '') + '>' + HN.escape(v.weight) + '</button>';
    }).join('');

    host.querySelectorAll('.weight-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.weightIdx = parseInt(btn.getAttribute('data-idx'), 10);
        state.qty = 1;
        renderWeights();
        refresh();
      });
    });
  }

  function refresh() {
    var flavor = product.flavors[state.flavorIdx];
    var variant = currentVariant();

    var img = document.getElementById('pdImg');
    img.src = flavor.image;
    img.alt = pText('name');

    document.getElementById('pdFlavorLabel').textContent = flavor.name;
    document.getElementById('pdWeightLabel').textContent = variant ? variant.weight : '';
    document.getElementById('pdPrice').textContent = HN.money(variant ? variant.price : 0);
    document.getElementById('pdStockTag').innerHTML = stockTag(variant ? variant.stock : 0);

    var maxQty = variant ? variant.stock : 0;
    if (state.qty > maxQty) state.qty = Math.max(1, maxQty);
    document.getElementById('qtyInput').value = state.qty;

    var soldOut = !variant || variant.stock <= 0;
    document.getElementById('addCartBtn').disabled = soldOut;
    document.getElementById('buyNowBtn').disabled = soldOut;
    document.getElementById('buyNowLabel').textContent = soldOut ? HN.t('pd_sold_out') : HN.t('pd_buy_now');
  }

  function buildCartItem() {
    var flavor = product.flavors[state.flavorIdx];
    var variant = currentVariant();
    return {
      key: product.id + '|' + flavor.name + '|' + variant.weight,
      productId: product.id,
      name: product.name,
      brand: product.brand,
      flavor: flavor.name,
      weight: variant.weight,
      price: variant.price,
      image: flavor.image,
      qty: state.qty,
      stock: variant.stock,
    };
  }

  function wire() {
    document.getElementById('qtyMinus').addEventListener('click', function () {
      state.qty = Math.max(1, state.qty - 1);
      document.getElementById('qtyInput').value = state.qty;
    });
    document.getElementById('qtyPlus').addEventListener('click', function () {
      var variant = currentVariant();
      var max = variant ? variant.stock : 1;
      state.qty = Math.min(max, state.qty + 1);
      document.getElementById('qtyInput').value = state.qty;
    });
    document.getElementById('qtyInput').addEventListener('change', function () {
      var variant = currentVariant();
      var max = variant ? variant.stock : 1;
      var v = parseInt(this.value, 10) || 1;
      state.qty = Math.max(1, Math.min(max, v));
      this.value = state.qty;
    });

    document.getElementById('addCartBtn').addEventListener('click', function () {
      var item = buildCartItem();
      DB.addToCart(item);
      HN.updateCartBadge();
      HN.toast(HN.t('pd_added_cart', { qty: item.qty, name: pText('name') }));
    });

    document.getElementById('buyNowBtn').addEventListener('click', function () {
      DB.addToCart(buildCartItem());
      window.location.href = 'cart.html';
    });
  }

  DB.init().then(build);
  document.addEventListener('hn:langchange', build);
})();
