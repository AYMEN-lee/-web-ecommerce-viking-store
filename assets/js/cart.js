/* VIKING STORE — cart review page. */
(function () {
  'use strict';

  function render() {
    document.getElementById('cartTitle').textContent = HN.t('cart_label');
    var items = DB.cart();
    var root = document.getElementById('cartRoot');

    if (!items.length) {
      root.innerHTML =
        '<div class="empty">' +
          '<h3>' + HN.t('cart_empty_title') + '</h3>' +
          '<p>' + HN.t('cart_empty_p') + '</p>' +
          '<a href="index.html" class="btn btn--accent">' + HN.t('cart_start_shop') + '</a>' +
        '</div>';
      return;
    }

    var itemsHtml = items.map(function (item) {
      return '' +
        '<div class="cart-item" data-key="' + HN.escape(item.key) + '">' +
          '<img class="cart-item__img" src="' + HN.escape(item.image) + '" alt="' + HN.escape(item.name) + '">' +
          '<div class="cart-item__info">' +
            '<div class="cart-item__brand">' + HN.escape(item.brand || '') + '</div>' +
            '<div class="cart-item__name">' + HN.escape(item.name) + '</div>' +
            '<div class="cart-item__variant">' + HN.escape(item.flavor) + ' · ' + HN.escape(item.weight) + '</div>' +
            '<div class="stepper mt-24">' +
              '<button type="button" class="stepper__btn" data-action="minus">−</button>' +
              '<input type="text" class="stepper__input" value="' + item.qty + '" inputmode="numeric" data-action="input">' +
              '<button type="button" class="stepper__btn" data-action="plus">+</button>' +
            '</div>' +
          '</div>' +
          '<div class="cart-item__side">' +
            '<div class="cart-item__price">' + HN.money(item.price * item.qty) + '</div>' +
            '<button type="button" class="cart-item__remove" data-action="remove">' + HN.icon('trash') + '<span>' + HN.t('cart_remove') + '</span></button>' +
          '</div>' +
        '</div>';
    }).join('');

    var total = DB.cartTotal();

    root.innerHTML =
      '<div class="two-col">' +
        '<div class="cart__items">' + itemsHtml + '</div>' +
        '<div class="summary">' +
          '<h3>' + HN.t('cart_summary') + '</h3>' +
          '<div class="summary__total"><span>' + HN.t('co_total') + '</span><b class="price">' + HN.money(total) + '</b></div>' +
          '<div class="summary__note">' + HN.icon('truck') + '<span>' + HN.t('cart_cod') + '</span></div>' +
          '<a href="checkout.html" class="btn btn--accent btn--block btn--lg mt-24">' + HN.t('co_place_order') + '</a>' +
        '</div>' +
      '</div>';

    wire();
  }

  function wire() {
    document.querySelectorAll('.cart-item').forEach(function (row) {
      var key = row.getAttribute('data-key');
      var item = DB.cart().find(function (i) { return i.key === key; });
      if (!item) return;

      row.querySelector('[data-action="minus"]').addEventListener('click', function () {
        DB.updateQty(key, item.qty - 1);
        refreshAll();
      });
      row.querySelector('[data-action="plus"]').addEventListener('click', function () {
        DB.updateQty(key, item.qty + 1);
        refreshAll();
      });
      row.querySelector('[data-action="input"]').addEventListener('change', function () {
        var v = parseInt(this.value, 10) || 1;
        DB.updateQty(key, v);
        refreshAll();
      });
      row.querySelector('[data-action="remove"]').addEventListener('click', function () {
        DB.removeFromCart(key);
        HN.toast(HN.t('cart_item_removed'));
        refreshAll();
      });
    });
  }

  function refreshAll() {
    render();
    HN.updateCartBadge();
  }

  render();
  HN.updateCartBadge();
  document.addEventListener('hn:langchange', render);
})();
