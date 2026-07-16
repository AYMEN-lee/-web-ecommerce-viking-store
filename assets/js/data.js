/* VIKING STORE — data layer: product cache, cart, admin auth, order API calls. */
(function () {
  'use strict';

  var API_BASE = 'api';
  var PRODUCTS_KEY = 'hn_products_v2';
  var CACHE_TTL = 5 * 60 * 1000; // 5 minutes
  var CART_KEY = 'hn_cart';
  var ADMIN_KEY = 'hn_admin_ok';

  var _cache = { products: [] };

  function readProductCache() {
    try {
      var raw = localStorage.getItem(PRODUCTS_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.ts || !Array.isArray(parsed.data)) return null;
      if (Date.now() - parsed.ts > CACHE_TTL) return null;
      return parsed.data;
    } catch (e) {
      return null;
    }
  }

  function writeProductCache(data) {
    try {
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify({ ts: Date.now(), data: data }));
    } catch (e) {}
  }

  function fetchProducts() {
    return fetch(API_BASE + '/products.php')
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.error || 'Failed to load products');
        _cache.products = res.data;
        writeProductCache(res.data);
        return _cache.products;
      });
  }

  function init() {
    var cached = readProductCache();
    if (cached) {
      _cache.products = cached;
      return Promise.resolve(_cache.products);
    }
    return fetchProducts();
  }

  function products() {
    return _cache.products;
  }

  function categories() {
    var seen = {};
    var out = [];
    _cache.products.forEach(function (p) {
      if (p.category && !seen[p.category]) {
        seen[p.category] = true;
        out.push(p.category);
      }
    });
    return out.sort();
  }

  function getProduct(id) {
    for (var i = 0; i < _cache.products.length; i++) {
      if (_cache.products[i].id === id) return _cache.products[i];
    }
    return null;
  }

  function minPrice(p) {
    var min = null;
    (p.flavors || []).forEach(function (f) {
      (f.variants || []).forEach(function (v) {
        if (min === null || v.price < min) min = v.price;
      });
    });
    return min === null ? 0 : min;
  }

  function totalStock(p) {
    var total = 0;
    (p.flavors || []).forEach(function (f) {
      (f.variants || []).forEach(function (v) { total += v.stock || 0; });
    });
    return total;
  }

  function variantCount(p) {
    var count = 0;
    (p.flavors || []).forEach(function (f) { count += (f.variants || []).length; });
    return count;
  }

  // ---------------------------------------------------------------- cart --

  function readCart() {
    try {
      var items = JSON.parse(localStorage.getItem(CART_KEY));
      return Array.isArray(items) ? items : [];
    } catch (e) {
      return [];
    }
  }

  function writeCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }

  function cart() {
    return readCart();
  }

  function cartCount() {
    return readCart().reduce(function (sum, i) { return sum + i.qty; }, 0);
  }

  function cartTotal() {
    return readCart().reduce(function (sum, i) { return sum + i.qty * i.price; }, 0);
  }

  function addToCart(item) {
    var items = readCart();
    var existing = null;
    for (var i = 0; i < items.length; i++) {
      if (items[i].key === item.key) { existing = items[i]; break; }
    }
    if (existing) {
      existing.qty = Math.min(existing.stock, existing.qty + item.qty);
    } else {
      items.push(item);
    }
    writeCart(items);
    return items;
  }

  function updateQty(key, qty) {
    var items = readCart();
    for (var i = 0; i < items.length; i++) {
      if (items[i].key === key) {
        items[i].qty = Math.max(1, Math.min(items[i].stock, qty));
        break;
      }
    }
    writeCart(items);
    return items;
  }

  function removeFromCart(key) {
    var items = readCart().filter(function (i) { return i.key !== key; });
    writeCart(items);
    return items;
  }

  function clearCart() {
    writeCart([]);
  }

  // --------------------------------------------------------- admin auth --

  function isAdmin() {
    return sessionStorage.getItem(ADMIN_KEY) === '1';
  }

  function login(password) {
    return fetch(API_BASE + '/auth.php?action=login', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: password }),
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res.ok) sessionStorage.setItem(ADMIN_KEY, '1');
        return res;
      });
  }

  function logout() {
    return fetch(API_BASE + '/auth.php?action=logout', {
      method: 'POST',
      credentials: 'include',
    }).then(function () {
      sessionStorage.removeItem(ADMIN_KEY);
    });
  }

  // ----------------------------------------------------- admin products --

  function save(product) {
    return fetch(API_BASE + '/products.php', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.error || 'Save failed');
        localStorage.removeItem(PRODUCTS_KEY);
        return init();
      });
  }

  // Forces a fresh fetch, bypassing the 5-minute cache. Call this after any
  // server-side action that can change stock/products behind the client's
  // back (e.g. confirming/cancelling/deleting an order), so admin views
  // relying on DB.products() don't keep showing stale numbers.
  function refreshProducts() {
    localStorage.removeItem(PRODUCTS_KEY);
    return init();
  }

  function remove(id) {
    return fetch(API_BASE + '/products.php?id=' + encodeURIComponent(id), {
      method: 'DELETE',
      credentials: 'include',
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.error || 'Delete failed');
        localStorage.removeItem(PRODUCTS_KEY);
        return init();
      });
  }

  // -------------------------------------------------------------- orders --

  function placeOrder(order) {
    return fetch(API_BASE + '/orders.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.error || 'Order failed');
        clearCart();
        return res.data;
      });
  }

  function orders() {
    return fetch(API_BASE + '/orders.php', { credentials: 'include' })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.error || 'Failed to load orders');
        return res.data;
      });
  }

  function updateOrderStatus(ref, status) {
    return fetch(API_BASE + '/orders.php', {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ref: ref, status: status }),
    }).then(function (r) { return r.json(); });
  }

  function removeOrder(ref) {
    return fetch(API_BASE + '/orders.php?ref=' + encodeURIComponent(ref), {
      method: 'DELETE',
      credentials: 'include',
    }).then(function (r) { return r.json(); });
  }

  function clearCancelledOrders() {
    return fetch(API_BASE + '/orders.php?action=clear_cancelled', {
      method: 'DELETE',
      credentials: 'include',
    }).then(function (r) { return r.json(); });
  }

  window.DB = {
    API_BASE: API_BASE,
    init: init,
    refreshProducts: refreshProducts,
    products: products,
    categories: categories,
    getProduct: getProduct,
    minPrice: minPrice,
    totalStock: totalStock,
    variantCount: variantCount,

    cart: cart,
    cartCount: cartCount,
    cartTotal: cartTotal,
    addToCart: addToCart,
    updateQty: updateQty,
    removeFromCart: removeFromCart,
    clearCart: clearCart,

    isAdmin: isAdmin,
    login: login,
    logout: logout,

    save: save,
    remove: remove,

    placeOrder: placeOrder,
    orders: orders,
    updateOrderStatus: updateOrderStatus,
    removeOrder: removeOrder,
    clearCancelledOrders: clearCancelledOrders,
  };
})();
