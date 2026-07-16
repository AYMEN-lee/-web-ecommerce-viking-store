/* VIKING STORE — checkout: address form + wilaya/commune cascade + place order. */
(function () {
  'use strict';

  // Algeria has 69 wilayas as of the April 2026 territorial reform (law 26-06),
  // which promoted 11 new wilayas (59-69) out of the former 58. See
  // algeria-communes.js for the matching commune data and source notes.
  var WILAYAS = [
    '01 - Adrar', '02 - Chlef', '03 - Laghouat', '04 - Oum El Bouaghi', '05 - Batna',
    '06 - Béjaïa', '07 - Biskra', '08 - Béchar', '09 - Blida', '10 - Bouira',
    '11 - Tamanrasset', '12 - Tébessa', '13 - Tlemcen', '14 - Tiaret', '15 - Tizi Ouzou',
    '16 - Alger', '17 - Djelfa', '18 - Jijel', '19 - Sétif', '20 - Saïda',
    '21 - Skikda', '22 - Sidi Bel Abbès', '23 - Annaba', '24 - Guelma', '25 - Constantine',
    '26 - Médéa', '27 - Mostaganem', '28 - M\'Sila', '29 - Mascara', '30 - Ouargla',
    '31 - Oran', '32 - El Bayadh', '33 - Illizi', '34 - Bordj Bou Arréridj', '35 - Boumerdès',
    '36 - El Tarf', '37 - Tindouf', '38 - Tissemsilt', '39 - El Oued', '40 - Khenchela',
    '41 - Souk Ahras', '42 - Tipaza', '43 - Mila', '44 - Aïn Defla', '45 - Naâma',
    '46 - Aïn Témouchent', '47 - Ghardaïa', '48 - Relizane', '49 - Timimoun', '50 - Bordj Badji Mokhtar',
    '51 - Ouled Djellal', '52 - Béni Abbès', '53 - In Salah', '54 - In Guezzam', '55 - Touggourt',
    '56 - Djanet', '57 - El Meghaier', '58 - El Menia', '59 - Aflou', '60 - Barika',
    '61 - El Kantara', '62 - Bir El Ater', '63 - El Aricha', '64 - Ksar Chellala', '65 - Aïn Oussera',
    '66 - Messaad', '67 - Ksar El Boukhari', '68 - Bou Saâda', '69 - El Abiodh Sidi Cheikh',
  ];

  var deliveryType = 'office';

  function communeField() {
    return '' +
      '<div class="field" id="cityField" data-field="city">' +
        '<label for="citySelect">' + HN.t('co_city') + '</label>' +
        '<select id="citySelect" data-required disabled>' +
          '<option value="">' + HN.t('co_commune_ph') + '</option>' +
        '</select>' +
        '<span class="err">' + HN.t('co_err_commune') + '</span>' +
      '</div>';
  }

  function render() {
    deliveryType = 'office';
    var items = DB.cart();
    var root = document.getElementById('checkoutRoot');

    if (!items.length) {
      root.innerHTML =
        '<div class="empty">' +
          '<h3>' + HN.t('co_empty_title') + '</h3>' +
          '<p>' + HN.t('co_empty_p') + '</p>' +
          '<a href="index.html" class="btn btn--accent">' + HN.t('co_go_shop') + '</a>' +
        '</div>';
      return;
    }

    var subtotal = DB.cartTotal();
    var wilayaOptions = WILAYAS.map(function (w) { return '<option value="' + w + '">' + w + '</option>'; }).join('');

    var miniItems = items.map(function (item) {
      return '' +
        '<div class="mini-item">' +
          '<img src="' + HN.escape(item.image) + '" alt="">' +
          '<div>' +
            '<div class="mini-item__name">' + HN.escape(item.name) + '</div>' +
            '<div class="mini-item__meta">' + HN.escape(item.flavor) + ' · ' + HN.escape(item.weight) + ' × ' + item.qty + '</div>' +
          '</div>' +
          '<div class="mini-item__price">' + HN.money(item.price * item.qty) + '</div>' +
        '</div>';
    }).join('');

    root.innerHTML =
      '<div class="page-head">' +
        '<div class="breadcrumb" id="breadcrumb">' +
          '<a href="cart.html">' + HN.t('co_breadcrumb_cart') + '</a>' + HN.icon('arrow') +
          '<span>' + HN.t('co_breadcrumb_confirm') + '</span>' +
        '</div>' +
        '<h1>' + HN.t('co_title') + '</h1>' +
        '<p class="text-ash">' + HN.t('co_subtitle') + '</p>' +
      '</div>' +
      '<form class="two-col" id="checkoutForm" novalidate>' +
        '<div class="checkout__form">' +
          '<div class="field-grid">' +
            '<div class="field" data-field="firstName"><label>' + HN.t('co_fname') + '</label><input type="text" id="firstName" data-required placeholder="' + HN.t('co_fname_ph') + '"><span class="err">' + HN.t('co_err_required') + '</span></div>' +
            '<div class="field" data-field="lastName"><label>' + HN.t('co_lname') + '</label><input type="text" id="lastName" data-required placeholder="' + HN.t('co_lname_ph') + '"><span class="err">' + HN.t('co_err_required') + '</span></div>' +
            '<div class="field field--full" data-field="phone"><label>' + HN.t('co_phone') + '</label><input type="tel" id="phone" data-required placeholder="' + HN.t('co_phone_ph') + '"><span class="err">' + HN.t('co_err_required') + '</span></div>' +
            '<div class="field" data-field="wilaya"><label>' + HN.t('co_wilaya') + '</label><select id="wilayaSelect" data-required><option value="">' + HN.t('co_wilaya_ph') + '</option>' + wilayaOptions + '</select><span class="err">' + HN.t('co_err_wilaya') + '</span></div>' +
            communeField() +
            '<div class="field field--full" data-field="deliveryType">' +
              '<label>' + HN.t('co_delivery_type') + '</label>' +
              '<div class="delivery-seg">' +
                '<button type="button" class="delivery-opt" id="deliveryOffice" aria-pressed="true">' + HN.t('co_delivery_office') + '</button>' +
                '<button type="button" class="delivery-opt" id="deliveryHome" aria-pressed="false">' + HN.t('co_home_delivery') + '</button>' +
              '</div>' +
            '</div>' +
            '<div class="field field--full" data-field="address" id="addressField" style="display:none">' +
              '<label>' + HN.t('co_address_home') + '</label>' +
              '<textarea id="address" placeholder="' + HN.t('co_address_ph') + '"></textarea>' +
              '<span class="err">' + HN.t('co_err_required') + '</span>' +
            '</div>' +
          '</div>' +
          '<button type="submit" class="btn btn--accent btn--lg btn--block mt-24" id="placeOrderBtn">' + HN.t('co_place_order') + '</button>' +
          '<p id="orderError" class="mt-24" style="display:none;color:var(--danger);font-size:0.85rem;"></p>' +
        '</div>' +
        '<div class="summary">' +
          '<h3>' + HN.t('co_your_order') + '</h3>' +
          miniItems +
          '<div class="summary__total"><span>' + HN.t('co_total') + '</span><b class="price">' + HN.money(subtotal) + '</b></div>' +
          '<div class="summary__note">' + HN.icon('truck') + '<span>' + HN.t('co_cod_note') + '</span></div>' +
          '<a href="cart.html" class="btn btn--ghost btn--block mt-24">' + HN.t('co_back_cart') + '</a>' +
        '</div>' +
      '</form>';

    wire(subtotal);
  }

  function wire(subtotal) {
    var form = document.getElementById('checkoutForm');
    var wilayaSelect = document.getElementById('wilayaSelect');
    var citySelect = document.getElementById('citySelect');
    var officeBtn = document.getElementById('deliveryOffice');
    var homeBtn = document.getElementById('deliveryHome');
    var addressField = document.getElementById('addressField');

    wilayaSelect.addEventListener('change', function () {
      var code = parseInt(this.value, 10);
      var communes = (window.ALGERIA_COMMUNES && ALGERIA_COMMUNES[code]) || [];
      citySelect.innerHTML = '<option value="">' + HN.t('co_city_ph') + '</option>' + communes.map(function (c) {
        var label = HN.currentLang === 'ar' ? c.ar : c.n;
        return '<option value="' + HN.escape(c.n) + '">' + HN.escape(label) + '</option>';
      }).join('');
      citySelect.disabled = communes.length === 0;
      document.getElementById('cityField').classList.remove('invalid');
    });

    officeBtn.addEventListener('click', function () {
      deliveryType = 'office';
      officeBtn.setAttribute('aria-pressed', 'true');
      homeBtn.setAttribute('aria-pressed', 'false');
      addressField.style.display = 'none';
    });
    homeBtn.addEventListener('click', function () {
      deliveryType = 'home';
      homeBtn.setAttribute('aria-pressed', 'true');
      officeBtn.setAttribute('aria-pressed', 'false');
      addressField.style.display = '';
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;
      var firstInvalid = null;

      form.querySelectorAll('[data-required]').forEach(function (el) {
        var fieldWrap = el.closest('.field');
        var ok;
        if (el.tagName === 'SELECT') {
          ok = !!el.value;
        } else {
          ok = el.value.trim() !== '';
          if (ok && el.id === 'phone') ok = /^[0-9 +]{8,}$/.test(el.value.trim());
        }
        fieldWrap.classList.toggle('invalid', !ok);
        if (!ok) {
          valid = false;
          if (!firstInvalid) firstInvalid = el;
        }
      });

      if (deliveryType === 'home') {
        var addressEl = document.getElementById('address');
        var ok = addressEl.value.trim() !== '';
        addressField.classList.toggle('invalid', !ok);
        if (!ok) {
          valid = false;
          if (!firstInvalid) firstInvalid = addressEl;
        }
      }

      if (!valid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      placeOrder(subtotal);
    });
  }

  function placeOrder(subtotal) {
    var btn = document.getElementById('placeOrderBtn');
    var errEl = document.getElementById('orderError');
    errEl.style.display = 'none';
    btn.disabled = true;

    var order = {
      ref: 'HN-' + Date.now(),
      customer: {
        firstName: document.getElementById('firstName').value.trim(),
        lastName: document.getElementById('lastName').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        wilaya: document.getElementById('wilayaSelect').value,
        city: document.getElementById('citySelect').value,
        address: deliveryType === 'home' ? document.getElementById('address').value.trim() : '',
      },
      deliveryType: deliveryType,
      items: DB.cart(),
      subtotal: subtotal,
      delivery: 0,
      total: subtotal,
      payment: 'Cash on delivery',
      placedAt: new Date().toISOString(),
    };

    DB.placeOrder(order)
      .then(function () {
        HN.updateCartBadge();
        showSuccess(order);
      })
      .catch(function () {
        btn.disabled = false;
        errEl.textContent = HN.t('co_order_failed');
        errEl.style.display = 'block';
      });
  }

  function showSuccess(order) {
    var root = document.getElementById('checkoutRoot');
    var name = order.customer.firstName + ' ' + order.customer.lastName;

    root.innerHTML =
      '<div class="success">' +
        '<div class="success__icon">' + HN.icon('check') + '</div>' +
        '<h2>' + HN.t('co_success_title') + '</h2>' +
        '<div class="ref">' + HN.escape(order.ref) + '</div>' +
        '<p>' + HN.t('co_success_p1', { name: HN.escape(name) }) + '</p>' +
        '<p>' + HN.t('co_success_p2', {
          phone: HN.escape(order.customer.phone),
          city: HN.escape(order.customer.city),
          wilaya: HN.escape(order.customer.wilaya),
        }) + '</p>' +
        '<div class="summary__total" style="width:100%;max-width:320px;"><span>' + HN.t('co_total') + '</span><b class="price">' + HN.money(order.total) + '</b></div>' +
        '<div class="success__actions">' +
          '<a href="index.html" class="btn btn--accent btn--lg">' + HN.t('co_keep_shop') + '</a>' +
        '</div>' +
      '</div>';
  }

  render();
  document.addEventListener('hn:langchange', render);
})();
