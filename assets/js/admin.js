/* VIKING STORE — admin panel: catalog, orders, stock, settings. */
(function () {
  'use strict';

  var DEFAULT_CATEGORIES = ['Shirts', 'Jeans', 'Jackets', 'Shoes', 'Accessories'];

  var activeTab = 'catalog';
  var searchFilter = '';
  var ordersCache = [];

  // ------------------------------------------------------------- login --

  function renderLogin() {
    var root = document.getElementById('adminRoot');
    root.innerHTML =
      '<div class="admin-login">' +
        '<h1>Admin</h1>' +
        '<p>Enter the admin password to continue.</p>' +
        '<div class="field"><label>Password</label><input type="password" id="adminPw"></div>' +
        '<button type="button" class="btn btn--accent btn--block btn--lg" id="loginBtn">Login</button>' +
        '<p class="err-msg" id="loginErr"></p>' +
      '</div>';

    document.getElementById('loginBtn').addEventListener('click', doLogin);
    document.getElementById('adminPw').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') doLogin();
    });
    document.getElementById('adminPw').focus();
  }

  function doLogin() {
    var pw = document.getElementById('adminPw').value;
    var errEl = document.getElementById('loginErr');
    var btn = document.getElementById('loginBtn');
    btn.disabled = true;
    DB.login(pw).then(function (res) {
      btn.disabled = false;
      if (res.ok) {
        boot();
      } else {
        errEl.textContent = res.error || 'Incorrect password';
      }
    });
  }

  function boot() {
    DB.init().then(renderShell);
  }

  // -------------------------------------------------------------- shell --

  function tabBtn(id, label) {
    return '<button type="button" class="tab' + (activeTab === id ? ' is-active' : '') + '" data-tab="' + id + '">' + label + '</button>';
  }

  function renderShell() {
    var root = document.getElementById('adminRoot');
    root.innerHTML =
      '<div class="admin-head"><h1>Admin — VIKING STORE</h1></div>' +
      '<div class="tabs" id="tabs">' +
        tabBtn('catalog', 'Catalog') + tabBtn('orders', 'Orders') + tabBtn('stock', 'Stock') + tabBtn('settings', 'Settings') +
      '</div>' +
      '<div id="tabContent"></div>';

    document.querySelectorAll('#tabs .tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTab = btn.getAttribute('data-tab');
        renderShell();
      });
    });

    renderTabContent();
  }

  function renderTabContent() {
    if (activeTab === 'catalog') renderCatalogTab();
    else if (activeTab === 'orders') renderOrdersTab();
    else if (activeTab === 'stock') renderStockTab();
    else renderSettingsTab();
  }

  window.__adminSearch = function (q) {
    searchFilter = (q || '').trim();
    activeTab = 'catalog';
    renderShell();
  };

  // ----------------------------------------------------------- catalog --

  function priceRange(p) {
    var prices = [];
    (p.flavors || []).forEach(function (f) { (f.variants || []).forEach(function (v) { prices.push(v.price); }); });
    if (!prices.length) return '—';
    var min = Math.min.apply(null, prices);
    var max = Math.max.apply(null, prices);
    return min === max ? HN.money(min) : HN.money(min) + ' – ' + HN.money(max);
  }

  function renderCatalogTab() {
    var host = document.getElementById('tabContent');
    var products = DB.products();

    if (searchFilter) {
      var q = searchFilter.toLowerCase();
      products = products.filter(function (p) {
        return (p.name || '').toLowerCase().indexOf(q) > -1 ||
          (p.brand || '').toLowerCase().indexOf(q) > -1 ||
          (p.id || '').toLowerCase().indexOf(q) > -1;
      });
    }

    var rows = products.map(function (p) {
      var img = p.flavors[0] ? p.flavors[0].image : 'assets/img/logo.png';
      var stock = DB.totalStock(p);
      return '' +
        '<tr data-id="' + HN.escape(p.id) + '">' +
          '<td><img src="' + HN.escape(img) + '" alt=""></td>' +
          '<td>' + HN.escape(p.name) + '</td>' +
          '<td>' + HN.escape(p.brand || '') + '</td>' +
          '<td>' + HN.escape(p.category || '') + '</td>' +
          '<td>' + p.flavors.length + '</td>' +
          '<td class="price">' + priceRange(p) + '</td>' +
          '<td class="' + (stock <= 5 ? 'stock-low' : '') + '">' + stock + '</td>' +
          '<td class="row-actions">' +
            '<button type="button" data-action="edit">Edit</button>' +
            '<button type="button" data-action="delete">' + HN.icon('trash') + '</button>' +
          '</td>' +
        '</tr>';
    }).join('');

    host.innerHTML =
      '<div class="admin-toolbar">' +
        '<div class="text-ash">' + products.length + ' product' + (products.length === 1 ? '' : 's') + (searchFilter ? ' — filtered by "' + HN.escape(searchFilter) + '"' : '') + '</div>' +
        '<button type="button" class="btn btn--accent" id="addProductBtn">+ Add product</button>' +
      '</div>' +
      '<div class="table-wrap"><table class="admin-table"><thead><tr>' +
        '<th></th><th>Name</th><th>Brand</th><th>Category</th><th>Colors</th><th>Price</th><th>Stock</th><th></th>' +
      '</tr></thead><tbody>' +
      (rows || '<tr><td colspan="8" class="text-ash center" style="padding:30px;">No products found.</td></tr>') +
      '</tbody></table></div>';

    document.getElementById('addProductBtn').addEventListener('click', function () {
      openProductModal(blankDraft());
    });

    host.querySelectorAll('tr[data-id]').forEach(function (row) {
      var id = row.getAttribute('data-id');
      row.querySelector('[data-action="edit"]').addEventListener('click', function () {
        openProductModal(cloneForEdit(DB.getProduct(id)));
      });
      row.querySelector('[data-action="delete"]').addEventListener('click', function () {
        if (!window.confirm('Delete this product? This cannot be undone.')) return;
        DB.remove(id).then(renderTabContent);
      });
    });
  }

  function blankDraft() {
    return {
      id: '', name: '', brand: 'VIKING STORE', category: DEFAULT_CATEGORIES[0], badge: '', tagline: '', description: '',
      name_ar: '', brand_ar: '', tagline_ar: '', description_ar: '',
      flavors: [{ name: '', image: '', variants: [{ weight: '', price: '', stock: '' }] }],
    };
  }

  function cloneForEdit(p) {
    var d = JSON.parse(JSON.stringify(p));
    ['brand', 'category', 'badge', 'tagline', 'description', 'name_ar', 'brand_ar', 'tagline_ar', 'description_ar'].forEach(function (f) {
      if (d[f] == null) d[f] = '';
    });
    return d;
  }

  // -------------------------------------------------------- product modal --

  function categoryOptions(current) {
    var cats = DEFAULT_CATEGORIES.slice();
    if (current && cats.indexOf(current) === -1) cats.unshift(current);
    return cats.map(function (c) {
      return '<option value="' + HN.escape(c) + '"' + (c === current ? ' selected' : '') + '>' + HN.escape(c) + '</option>';
    }).join('');
  }

  function flavorRow(f, i, total) {
    var img = f.image || '';
    var isPreview = img.indexOf('data:') === 0 || img.indexOf('api/image.php') > -1;
    return '' +
      '<div class="flavor-row" data-flavor-idx="' + i + '" data-image="' + HN.escape(img) + '">' +
        '<div class="flavor-row__head">' +
          '<div class="field"><label>Color name</label><input type="text" class="flavorName" value="' + HN.escape(f.name) + '" placeholder="e.g. Slate Grey"></div>' +
          (total > 1 ? '<button type="button" class="btn btn--ghost removeFlavorBtn">Remove color</button>' : '') +
        '</div>' +
        '<div class="flavor-row__img">' +
          (isPreview ? '<img src="' + HN.escape(img) + '" alt="">' : '') +
          '<input type="text" class="flavorImage" value="' + (isPreview ? '' : HN.escape(img)) + '" placeholder="' + (isPreview ? 'Leave blank to keep current' : 'Image URL, or upload below') + '">' +
          '<label class="btn btn--outline" style="cursor:pointer;">Upload<input type="file" accept="image/*" class="flavorUpload" style="display:none"></label>' +
        '</div>' +
        '<div class="variant-head"><span>Size</span><span>Price (DA)</span><span>Stock</span><span></span></div>' +
        '<div class="variantsHost">' + f.variants.map(function (v, vi) { return variantRow(v, vi, f.variants.length); }).join('') + '</div>' +
        '<button type="button" class="btn btn--ghost addVariantBtn">+ Add size</button>' +
      '</div>';
  }

  function variantRow(v, vi, total) {
    return '' +
      '<div class="variant-row" data-variant-idx="' + vi + '">' +
        '<input type="text" class="variantWeight" placeholder="e.g. M" value="' + HN.escape(v.weight) + '">' +
        '<input type="number" class="variantPrice" placeholder="0" value="' + v.price + '" min="0">' +
        '<input type="number" class="variantStock" placeholder="0" value="' + v.stock + '" min="0">' +
        (total > 1 ?
          '<button type="button" class="removeVariantBtn" title="Remove this size" aria-label="Remove this size">' + HN.icon('trash') + '</button>' :
          '<span></span>') +
      '</div>';
  }

  function modalBody(draft) {
    return '' +
      '<div class="modal__head">' +
        '<h3>' + (draft.id ? 'Edit product' : 'Add product') + '</h3>' +
        '<button type="button" class="modal__close" id="modalClose">' + HN.icon('close') + '</button>' +
      '</div>' +
      '<div class="field-grid">' +
        '<div class="field"><label>Product ID' + (draft.id ? ' (locked)' : '') + '</label><input type="text" id="f_id" value="' + HN.escape(draft.id) + '" ' + (draft.id ? 'disabled' : '') + ' placeholder="e.g. raider-oxford-shirt"></div>' +
        '<div class="field"><label>Name</label><input type="text" id="f_name" value="' + HN.escape(draft.name) + '"></div>' +
        '<div class="field"><label>Brand</label><input type="text" id="f_brand" value="' + HN.escape(draft.brand) + '"></div>' +
        '<div class="field"><label>Category</label><select id="f_category">' + categoryOptions(draft.category) + '</select></div>' +
        '<div class="field"><label>Badge</label><input type="text" id="f_badge" value="' + HN.escape(draft.badge) + '" placeholder="e.g. New, Bestseller"></div>' +
        '<div class="field field--full"><label>Tagline</label><input type="text" id="f_tagline" value="' + HN.escape(draft.tagline) + '"></div>' +
        '<div class="field field--full"><label>Description</label><textarea id="f_description">' + HN.escape(draft.description) + '</textarea></div>' +
        '<div class="field"><label>Name (Arabic)</label><input type="text" id="f_name_ar" dir="rtl" value="' + HN.escape(draft.name_ar) + '"></div>' +
        '<div class="field"><label>Brand (Arabic)</label><input type="text" id="f_brand_ar" dir="rtl" value="' + HN.escape(draft.brand_ar) + '"></div>' +
        '<div class="field field--full"><label>Tagline (Arabic)</label><input type="text" id="f_tagline_ar" dir="rtl" value="' + HN.escape(draft.tagline_ar) + '"></div>' +
        '<div class="field field--full"><label>Description (Arabic)</label><textarea id="f_description_ar" dir="rtl">' + HN.escape(draft.description_ar) + '</textarea></div>' +
      '</div>' +
      '<div class="modal__section-title">Colors &amp; sizes</div>' +
      '<div id="flavorsHost">' + draft.flavors.map(function (f, i) { return flavorRow(f, i, draft.flavors.length); }).join('') + '</div>' +
      '<button type="button" class="btn btn--outline" id="addFlavorBtn">+ Add color</button>' +
      '<div class="modal__actions">' +
        '<button type="button" class="btn btn--ghost" id="cancelBtn">Cancel</button>' +
        '<button type="button" class="btn btn--accent" id="saveBtn">Save product</button>' +
      '</div>';
  }

  function readDraftFromDom(overlay) {
    var d = {
      id: overlay.querySelector('#f_id').value.trim(),
      name: overlay.querySelector('#f_name').value.trim(),
      brand: overlay.querySelector('#f_brand').value.trim(),
      category: overlay.querySelector('#f_category').value,
      badge: overlay.querySelector('#f_badge').value.trim(),
      tagline: overlay.querySelector('#f_tagline').value.trim(),
      description: overlay.querySelector('#f_description').value.trim(),
      name_ar: overlay.querySelector('#f_name_ar').value.trim(),
      brand_ar: overlay.querySelector('#f_brand_ar').value.trim(),
      tagline_ar: overlay.querySelector('#f_tagline_ar').value.trim(),
      description_ar: overlay.querySelector('#f_description_ar').value.trim(),
      flavors: [],
    };

    overlay.querySelectorAll('.flavor-row').forEach(function (row) {
      var name = row.querySelector('.flavorName').value.trim();
      var textVal = row.querySelector('.flavorImage').value.trim();
      var pending = row.getAttribute('data-image') || '';
      var image = textVal || pending;

      var variants = [];
      row.querySelectorAll('.variant-row').forEach(function (vrow) {
        variants.push({
          weight: vrow.querySelector('.variantWeight').value.trim(),
          price: parseInt(vrow.querySelector('.variantPrice').value, 10) || 0,
          stock: parseInt(vrow.querySelector('.variantStock').value, 10) || 0,
        });
      });

      d.flavors.push({ name: name, image: image, variants: variants });
    });

    return d;
  }

  function validateAndClean(draft) {
    var id = draft.id.trim();
    var name = draft.name.trim();
    if (!id || !name) {
      window.alert('Product ID and name are required.');
      return null;
    }

    var flavors = [];
    draft.flavors.forEach(function (f) {
      var fname = (f.name || '').trim();
      if (!fname) return;

      var img = (f.image || '').trim();
      if (img.indexOf('api/image.php') > -1) img = '';

      var variants = (f.variants || [])
        .map(function (v) {
          return {
            weight: (v.weight || '').trim(),
            price: Math.max(0, parseInt(v.price, 10) || 0),
            stock: Math.max(0, parseInt(v.stock, 10) || 0),
          };
        })
        .filter(function (v) { return v.weight !== ''; });

      flavors.push({ name: fname, image: img, variants: variants });
    });

    if (!flavors.length) {
      window.alert('Add at least one color with a name.');
      return null;
    }

    return {
      id: id, name: name,
      brand: draft.brand, category: draft.category, badge: draft.badge,
      tagline: draft.tagline, description: draft.description,
      name_ar: draft.name_ar, brand_ar: draft.brand_ar,
      tagline_ar: draft.tagline_ar, description_ar: draft.description_ar,
      flavors: flavors,
    };
  }

  function openProductModal(initialDraft) {
    var overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'productModalOverlay';
    document.body.appendChild(overlay);

    var current = initialDraft;

    function close() { overlay.remove(); }

    function paint() {
      var prevModal = overlay.querySelector('.modal');
      var scrollTop = prevModal ? prevModal.scrollTop : 0;
      overlay.innerHTML = '<div class="modal">' + modalBody(current) + '</div>';
      wire();
      overlay.querySelector('.modal').scrollTop = scrollTop;
    }

    function syncFromDom() { current = readDraftFromDom(overlay); }

    function wire() {
      overlay.querySelector('#modalClose').addEventListener('click', close);
      overlay.querySelector('#cancelBtn').addEventListener('click', close);
      overlay.addEventListener('mousedown', function (e) { if (e.target === overlay) close(); });

      overlay.querySelector('#addFlavorBtn').addEventListener('click', function () {
        syncFromDom();
        current.flavors.push({ name: '', image: '', variants: [{ weight: '', price: '', stock: '' }] });
        paint();
      });

      overlay.querySelectorAll('.removeFlavorBtn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          syncFromDom();
          var i = parseInt(btn.closest('.flavor-row').getAttribute('data-flavor-idx'), 10);
          current.flavors.splice(i, 1);
          paint();
        });
      });

      overlay.querySelectorAll('.addVariantBtn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          syncFromDom();
          var i = parseInt(btn.closest('.flavor-row').getAttribute('data-flavor-idx'), 10);
          current.flavors[i].variants.push({ weight: '', price: '', stock: '' });
          paint();
        });
      });

      overlay.querySelectorAll('.removeVariantBtn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          syncFromDom();
          var i = parseInt(btn.closest('.flavor-row').getAttribute('data-flavor-idx'), 10);
          var vi = parseInt(btn.closest('.variant-row').getAttribute('data-variant-idx'), 10);
          current.flavors[i].variants.splice(vi, 1);
          paint();
        });
      });

      // Select the whole value on focus so typing a new price/stock replaces
      // it immediately instead of appending after the existing digits.
      overlay.querySelectorAll('.variantPrice, .variantStock').forEach(function (input) {
        input.addEventListener('focus', function () { input.select(); });
      });

      overlay.querySelectorAll('.flavorUpload').forEach(function (input) {
        input.addEventListener('change', function () {
          var file = input.files[0];
          if (!file) return;
          if (file.size > 1.2 * 1024 * 1024) {
            window.alert('Image too large — please use a file under 1.2MB.');
            input.value = '';
            return;
          }
          var reader = new FileReader();
          reader.onload = function () {
            syncFromDom();
            var i = parseInt(input.closest('.flavor-row').getAttribute('data-flavor-idx'), 10);
            current.flavors[i].image = reader.result;
            paint();
          };
          reader.readAsDataURL(file);
        });
      });

      overlay.querySelector('#saveBtn').addEventListener('click', function () {
        syncFromDom();
        var cleaned = validateAndClean(current);
        if (!cleaned) return;

        var btn = overlay.querySelector('#saveBtn');
        btn.disabled = true;
        btn.textContent = 'Saving…';

        DB.save(cleaned).then(function () {
          close();
          renderTabContent();
        }).catch(function (err) {
          window.alert(err.message || 'Save failed');
          btn.disabled = false;
          btn.textContent = 'Save product';
        });
      });
    }

    paint();
  }

  // ------------------------------------------------------------- orders --

  var orderStatusFilter = 'all';

  function renderOrdersTab() {
    var host = document.getElementById('tabContent');
    host.innerHTML = '<p class="text-ash">Loading orders…</p>';
    DB.orders().then(function (orders) {
      ordersCache = orders;
      paintOrders();
    });
  }

  // Confirming/cancelling/deleting an order can change variant stock on the
  // server. The Catalog/Stock tabs read from DB.products()'s local cache, so
  // without this they'd keep showing pre-order numbers until the cache
  // naturally expires.
  function refreshOrdersAndProducts() {
    return Promise.all([DB.orders(), DB.refreshProducts()]).then(function (results) {
      ordersCache = results[0];
      paintOrders();
    });
  }

  function paintOrders() {
    var host = document.getElementById('tabContent');

    if (!ordersCache.length) {
      host.innerHTML = '<div class="empty"><h3>No orders yet</h3><p>Orders will appear here once customers check out.</p></div>';
      return;
    }

    var counts = { all: ordersCache.length, pending: 0, confirmed: 0, cancelled: 0 };
    ordersCache.forEach(function (o) { counts[o.status] = (counts[o.status] || 0) + 1; });
    if (['all', 'pending', 'confirmed', 'cancelled'].indexOf(orderStatusFilter) === -1) orderStatusFilter = 'all';

    var filtered = orderStatusFilter === 'all'
      ? ordersCache
      : ordersCache.filter(function (o) { return o.status === orderStatusFilter; });

    var chips = ['all', 'pending', 'confirmed', 'cancelled'].map(function (s) {
      var label = s.charAt(0).toUpperCase() + s.slice(1);
      return '<button type="button" class="chip" data-status="' + s + '" aria-pressed="' + (orderStatusFilter === s) + '">' + label + ' ' + counts[s] + '</button>';
    }).join('');

    var rows = filtered.map(function (o) {
      var itemsHtml = o.items.map(function (it) {
        return '' +
          '<div class="mini-item">' +
            '<img src="' + HN.escape(it.image || 'assets/img/logo.png') + '" alt="">' +
            '<div>' +
              '<div class="mini-item__name">' + HN.escape(it.name) + '</div>' +
              '<div class="mini-item__meta">' + HN.escape(it.flavor || '') + ' · ' + HN.escape(it.weight || '') + ' × ' + it.qty + '</div>' +
            '</div>' +
            '<div class="mini-item__price">' + HN.money(it.price * it.qty) + '</div>' +
          '</div>';
      }).join('');

      return '' +
        '<tr data-ref="' + HN.escape(o.ref) + '">' +
          '<td class="price">' + HN.escape(o.ref) + '</td>' +
          '<td>' + HN.escape(o.firstName + ' ' + o.lastName) + '</td>' +
          '<td>' + HN.escape(o.phone) + '</td>' +
          '<td>' + HN.escape(o.wilaya) + ' / ' + HN.escape(o.city) + '</td>' +
          '<td>' + (o.deliveryType === 'home' ? 'Home delivery' : 'Delivery office') + '</td>' +
          '<td class="price">' + HN.money(o.total) + '</td>' +
          '<td><select class="statusSelect">' +
            ['pending', 'confirmed', 'cancelled'].map(function (s) {
              return '<option value="' + s + '"' + (s === o.status ? ' selected' : '') + '>' + s + '</option>';
            }).join('') +
          '</select></td>' +
          '<td class="row-actions">' +
            '<button type="button" data-action="expand">Items</button>' +
            '<button type="button" data-action="delete">' + HN.icon('trash') + '</button>' +
          '</td>' +
        '</tr>' +
        '<tr class="order-items-row" data-items-for="' + HN.escape(o.ref) + '" style="display:none">' +
          '<td colspan="8"><div class="order-items">' + itemsHtml + '</div></td>' +
        '</tr>';
    }).join('');

    host.innerHTML =
      '<div class="chips" style="padding-top:0;">' + chips + '</div>' +
      '<div class="admin-toolbar">' +
        '<div class="text-ash">' + filtered.length + ' order' + (filtered.length === 1 ? '' : 's') + '</div>' +
        '<button type="button" class="btn btn--outline" id="clearCancelledBtn">Clear cancelled</button>' +
      '</div>' +
      '<div class="table-wrap"><table class="admin-table"><thead><tr>' +
        '<th>Ref</th><th>Customer</th><th>Phone</th><th>Location</th><th>Delivery</th><th>Total</th><th>Status</th><th></th>' +
      '</tr></thead><tbody>' +
      (rows || '<tr><td colspan="8" class="text-ash center" style="padding:30px;">No orders with this status.</td></tr>') +
      '</tbody></table></div>';

    host.querySelectorAll('.chips .chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        orderStatusFilter = btn.getAttribute('data-status');
        paintOrders();
      });
    });

    document.getElementById('clearCancelledBtn').addEventListener('click', function () {
      if (!window.confirm('Delete all cancelled orders?')) return;
      DB.clearCancelledOrders().then(renderOrdersTab);
    });

    host.querySelectorAll('tr[data-ref]').forEach(function (row) {
      var ref = row.getAttribute('data-ref');

      row.querySelector('.statusSelect').addEventListener('change', function () {
        DB.updateOrderStatus(ref, this.value).then(refreshOrdersAndProducts);
      });

      row.querySelector('[data-action="expand"]').addEventListener('click', function () {
        var itemsRow = host.querySelector('tr[data-items-for="' + ref.replace(/"/g, '\\"') + '"]');
        if (itemsRow) itemsRow.style.display = itemsRow.style.display === 'none' ? '' : 'none';
      });

      row.querySelector('[data-action="delete"]').addEventListener('click', function () {
        if (!window.confirm('Delete order ' + ref + '?')) return;
        DB.removeOrder(ref).then(refreshOrdersAndProducts);
      });
    });
  }

  // -------------------------------------------------------------- stock --

  function renderStockTab() {
    var host = document.getElementById('tabContent');
    var products = DB.products();

    var rows = products.map(function (p) {
      var img = p.flavors[0] ? p.flavors[0].image : 'assets/img/logo.png';
      var cells = [];
      p.flavors.forEach(function (f) {
        f.variants.forEach(function (v) {
          cells.push('<span class="' + (v.stock <= 3 ? 'stock-low' : '') + '">' + HN.escape(f.name) + ' ' + HN.escape(v.weight) + ': ' + v.stock + '</span>');
        });
      });
      var total = DB.totalStock(p);
      return '' +
        '<tr>' +
          '<td><img src="' + HN.escape(img) + '" alt=""></td>' +
          '<td>' + HN.escape(p.name) + '</td>' +
          '<td>' + HN.escape(p.brand || '') + '</td>' +
          '<td>' + cells.join('<br>') + '</td>' +
          '<td class="' + (total <= 5 ? 'stock-low' : '') + '">' + total + '</td>' +
        '</tr>';
    }).join('');

    host.innerHTML =
      '<div class="table-wrap"><table class="admin-table"><thead><tr>' +
        '<th></th><th>Product</th><th>Brand</th><th>Stock by variant</th><th>Total</th>' +
      '</tr></thead><tbody>' +
      (rows || '<tr><td colspan="5" class="text-ash center" style="padding:30px;">No products yet.</td></tr>') +
      '</tbody></table></div>';
  }

  // ----------------------------------------------------------- settings --

  function renderSettingsTab() {
    var host = document.getElementById('tabContent');
    host.innerHTML =
      '<div class="section-card">' +
        '<h3 style="margin-top:0;">Session</h3>' +
        '<p class="text-ash mt-24">You are logged in as admin.</p>' +
        '<button type="button" class="btn btn--outline mt-24" id="logoutBtn">Logout</button>' +
      '</div>';

    document.getElementById('logoutBtn').addEventListener('click', function () {
      DB.logout().then(function () { window.location.reload(); });
    });
  }

  // --------------------------------------------------------------- init --

  if (DB.isAdmin()) {
    boot();
  } else {
    renderLogin();
  }
})();
