/* =========================================================
   AURA — core engine
   Data layer (localStorage), auth, cart, notifications,
   shared UI (navbar, toast, ambience, sound)
   ========================================================= */
(function () {
  'use strict';

  /* ---------- tiny helpers ---------- */
  const K = { users: 'aura_users', products: 'aura_products', orders: 'aura_orders', session: 'aura_session', seeded: 'aura_seeded_v1', sound: 'aura_sound', cartPrefix: 'aura_cart_', notePrefix: 'aura_notes_' };
  const read = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
  const fmtDate = (t, long) => new Date(t).toLocaleString('en-IN', long ? { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short', year: 'numeric' });
  const ago = (t) => { const s = (Date.now() - t) / 1000; if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' hr ago'; return Math.floor(s / 86400) + ' d ago'; };
  const DAY = 86400000;

  /* ---------- icons ---------- */
  const I = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const ICON = {
    cart: I('<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.7 12.4a1.6 1.6 0 0 0 1.6 1.2h8.4a1.6 1.6 0 0 0 1.6-1.2L21 7H6"/>'),
    bell: I('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>'),
    plus: I('<path d="M12 5v14M5 12h14"/>'),
    search: I('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'),
    box: I('<path d="M21 8 12 3 3 8v8l9 5 9-5Z"/><path d="m3 8 9 5 9-5M12 13v8"/>'),
    users: I('<path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M21 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>'),
    grid: I('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
    list: I('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),
    logout: I('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'),
    rupee: I('<path d="M6 3h12M6 8h12M6 13h5a4 4 0 0 0 0-5M8 13l8 8"/>'),
    shield: I('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>'),
    truck: I('<path d="M1 3h13v13H1zM14 8h4l4 4v4h-8"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/>'),
    gift: I('<path d="M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7ZM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7Z"/>'),
    refresh: I('<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>'),
    eye: I('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>'),
    eyeoff: I('<path d="M17.9 17.9A10.1 10.1 0 0 1 12 19c-6.4 0-10-7-10-7a18 18 0 0 1 5.1-5.9M9.9 4.2A9.7 9.7 0 0 1 12 5c6.4 0 10 7 10 7a18 18 0 0 1-2.2 3.2M1 1l22 22"/>'),
    check: I('<path d="m5 12 5 5 9-10"/>'),
    trash: I('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>'),
    edit: I('<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
    cash: I('<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/>'),
    menu: I('<path d="M3 6h18M3 12h18M3 18h18"/>'),
    home: I('<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>'),
    star: I('<path d="m12 2 3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8Z"/>'),
    clock: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    trend: I('<path d="m3 17 6-6 4 4 8-8M15 7h6v6"/>')
  };

  /* ---------- product art (self-contained SVG, no downloads needed) ---------- */
  const ART = {
    headphones: '<path d="M45 125V100a55 55 0 0 1 110 0v25"/><rect x="33" y="115" width="30" height="52" rx="13"/><rect x="137" y="115" width="30" height="52" rx="13"/>',
    watch: '<rect x="75" y="18" width="50" height="42" rx="9"/><rect x="75" y="140" width="50" height="42" rx="9"/><circle cx="100" cy="100" r="46"/><path d="M100 100V74M100 100l18 11"/><circle cx="100" cy="100" r="3"/>',
    sneaker: '<path d="M22 128c0-32 28-26 40-42l16-22c6 12 22 24 44 28 24 5 54 10 56 36v14H22Z"/><path d="M22 142h156M84 74l10 12M100 82l10 12M116 88l9 11"/>',
    bag: '<rect x="52" y="52" width="96" height="116" rx="32"/><path d="M80 52V42a20 20 0 0 1 40 0v10"/><rect x="74" y="110" width="52" height="36" rx="11"/><path d="M74 92h52"/>',
    camera: '<rect x="28" y="64" width="144" height="92" rx="17"/><path d="M74 64l10-17h32l10 17"/><circle cx="100" cy="110" r="29"/><circle cx="100" cy="110" r="12"/><circle cx="150" cy="84" r="4"/>',
    speaker: '<rect x="54" y="28" width="92" height="144" rx="24"/><circle cx="100" cy="66" r="14"/><circle cx="100" cy="123" r="30"/><circle cx="100" cy="123" r="10"/>',
    sunglasses: '<rect x="26" y="84" width="66" height="46" rx="20"/><rect x="108" y="84" width="66" height="46" rx="20"/><path d="M92 100q8-9 16 0M26 96 12 82M174 96l14-14"/>',
    lamp: '<path d="M62 30h76l20 62H42Z"/><path d="M100 92v62"/><ellipse cx="100" cy="162" rx="42" ry="11"/><path d="M84 60h32"/>',
    perfume: '<rect x="52" y="84" width="96" height="88" rx="17"/><rect x="80" y="55" width="40" height="29" rx="6"/><rect x="87" y="32" width="26" height="23" rx="5"/><circle cx="100" cy="128" r="17"/>',
    phone: '<rect x="60" y="22" width="80" height="156" rx="18"/><path d="M90 36h20"/><circle cx="100" cy="162" r="4"/><rect x="72" y="56" width="56" height="84" rx="6"/>',
    laptop: '<rect x="42" y="48" width="116" height="78" rx="9"/><path d="M22 142h156l-10-16H32Z"/><path d="M90 136h20"/>',
    bottle: '<rect x="72" y="56" width="56" height="118" rx="16"/><rect x="84" y="28" width="32" height="28" rx="6"/><path d="M72 98h56M72 130h56"/>',
    notebook: '<rect x="54" y="28" width="96" height="144" rx="9"/><path d="M76 28v144M96 62h40M96 82h40"/>',
    generic: '<path d="M170 60 100 22 30 60v80l70 38 70-38Z"/><path d="m30 60 70 38 70-38M100 98v80"/>'
  };
  const ART_TYPES = Object.keys(ART);
  const artSvg = (t) => `<svg viewBox="0 0 200 200" fill="rgba(255,255,255,.13)" stroke="rgba(255,255,255,.95)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ART[t] || ART.generic}</svg>`;
  const pimg = (p, extra = '') => `<span class="pimg" style="--h:${p.hue ?? 260}">${p.img ? `<img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" onerror="this.remove()">` : ''}${artSvg(p.art)}${extra}</span>`;

  /* ---------- seed data ---------- */
  const SEED_PRODUCTS = [
    { id: 'p1', name: 'Aurora Pro Wireless Headphones', category: 'Audio', price: 7999, mrp: 11999, stock: 24, art: 'headphones', hue: 262, rating: 4.7, reviews: 1284, desc: 'Studio-grade wireless headphones with hybrid active noise cancellation, 40-hour battery life and plush memory-foam cushions. Tuned for deep, detailed sound that makes every track feel like a live session.', specs: { Battery: '40 hours', Connectivity: 'Bluetooth 5.3', Driver: '40mm Neodymium', Weight: '254 g' } },
    { id: 'p2', name: 'Chronos Steel Smartwatch', category: 'Wearables', price: 12499, mrp: 15999, stock: 15, art: 'watch', hue: 38, rating: 4.6, reviews: 842, desc: 'A refined stainless-steel smartwatch with AMOLED sapphire glass, 14-day battery life, GPS, heart-rate and sleep tracking. Elegant enough for the boardroom, tough enough for the trail.', specs: { Display: '1.4" AMOLED', Battery: '14 days', Water: '5 ATM', Sensors: 'HR · SpO2 · GPS' } },
    { id: 'p3', name: 'Stride Runner Sneakers', category: 'Fashion', price: 4599, mrp: 6499, stock: 40, art: 'sneaker', hue: 12, rating: 4.4, reviews: 2210, desc: 'Featherweight knit sneakers with responsive foam midsole and breathable mesh upper. Engineered for daily miles and effortless street style.', specs: { Upper: 'Knit mesh', Sole: 'Responsive foam', Fit: 'True to size', Weight: '240 g' } },
    { id: 'p4', name: 'Nomad Travel Backpack 30L', category: 'Fashion', price: 3299, mrp: 4499, stock: 32, art: 'bag', hue: 168, rating: 4.5, reviews: 976, desc: 'Weather-resistant 30-litre backpack with a padded laptop sleeve, hidden anti-theft pocket and USB pass-through. Built for commutes, carry-ons and everything in between.', specs: { Capacity: '30 L', Laptop: 'Up to 16"', Material: 'Ripstop nylon', Warranty: '2 years' } },
    { id: 'p5', name: 'Lumen Mirrorless Camera', category: 'Photography', price: 54999, mrp: 62999, stock: 6, art: 'camera', hue: 200, rating: 4.8, reviews: 412, desc: '26MP mirrorless camera with 4K/60 video, in-body stabilization and lightning-fast hybrid autofocus. Capture cinematic stills and footage in any light.', specs: { Sensor: '26 MP APS-C', Video: '4K / 60fps', Stabilization: '5-axis IBIS', Battery: '420 shots' } },
    { id: 'p6', name: 'Pulse 360° Bluetooth Speaker', category: 'Audio', price: 5499, mrp: 6999, stock: 28, art: 'speaker', hue: 320, rating: 4.5, reviews: 1530, desc: 'Room-filling 360° sound in a rugged waterproof body. 20 hours of playtime, party-mode pairing and punchy, balanced bass.', specs: { Playtime: '20 hours', Rating: 'IP67', Output: '30 W', Pairing: 'Up to 2 speakers' } },
    { id: 'p7', name: 'Noir Aviator Sunglasses', category: 'Fashion', price: 2199, mrp: 3299, stock: 3, art: 'sunglasses', hue: 28, rating: 4.3, reviews: 689, desc: 'Timeless aviators with polarised UV400 lenses and a lightweight titanium-blend frame. Cuts glare, adds attitude.', specs: { Lens: 'Polarised UV400', Frame: 'Titanium blend', Fit: 'Unisex', Case: 'Included' } },
    { id: 'p8', name: 'Halo Smart Desk Lamp', category: 'Home', price: 1899, mrp: 2599, stock: 50, art: 'lamp', hue: 48, rating: 4.6, reviews: 755, desc: 'Minimal LED desk lamp with five colour temperatures, touch dimming and a wireless charging base. Soft light that is kind to your eyes.', specs: { Light: '2700K – 6500K', Control: 'Touch dimmer', Charging: '10 W Qi', Power: 'USB-C' } },
    { id: 'p9', name: 'Oud Royale Eau de Parfum', category: 'Beauty', price: 3799, mrp: 4999, stock: 18, art: 'perfume', hue: 330, rating: 4.7, reviews: 534, desc: 'A rich, smoky blend of oud, amber and saffron with a warm vanilla dry-down. Long-lasting and unforgettable, in a hand-finished glass flacon.', specs: { Volume: '100 ml', Family: 'Woody · Amber', Longevity: '10+ hours', Type: 'Eau de Parfum' } },
    { id: 'p10', name: 'Zenith X 5G Smartphone', category: 'Electronics', price: 32999, mrp: 38999, stock: 12, art: 'phone', hue: 225, rating: 4.6, reviews: 3120, desc: 'Flagship 5G smartphone with a 120Hz LTPO display, triple 50MP camera system and all-day battery with 67W fast charging.', specs: { Display: '6.7" 120Hz', Storage: '256 GB', Camera: '50 MP Triple', Charging: '67 W' } },
    { id: 'p11', name: 'Slate Ultrabook 14', category: 'Electronics', price: 78999, mrp: 89999, stock: 8, art: 'laptop', hue: 190, rating: 4.8, reviews: 298, desc: 'Ultra-thin 14-inch laptop with a 3K OLED display, 16GB unified memory and 18-hour battery. Power and portability, perfectly balanced.', specs: { Display: '14" 3K OLED', Memory: '16 GB', Storage: '512 GB SSD', Weight: '1.2 kg' } },
    { id: 'p12', name: 'Glacier Insulated Bottle 750ml', category: 'Home', price: 899, mrp: 1299, stock: 80, art: 'bottle', hue: 150, rating: 4.5, reviews: 1890, desc: 'Double-wall vacuum steel bottle keeps drinks ice-cold for 24 hours or piping hot for 12. Leak-proof, BPA-free and built to last.', specs: { Capacity: '750 ml', Cold: '24 hours', Hot: '12 hours', Material: '18/8 steel' } }
  ];

  function seed() {
    if (read(K.seeded, false)) return;
    const now = Date.now();
    write(K.products, SEED_PRODUCTS);
    const mk = (id, name, email, phone, pass, d) => ({ id, name, email, phone, password: pass, joined: now - d * DAY });
    const users = [
      mk('u1', 'Demo Customer', 'demo@aura.com', '9876543210', 'demo123', 14),
      mk('u2', 'Aarav Sharma', 'aarav@example.com', '9811122233', 'pass1234', 12),
      mk('u3', 'Priya Nair', 'priya@example.com', '9822233344', 'pass1234', 9),
      mk('u4', 'Rohan Mehta', 'rohan@example.com', '9833344455', 'pass1234', 6),
      mk('u5', 'Sneha Iyer', 'sneha@example.com', '9844455566', 'pass1234', 3)
    ];
    write(K.users, users);
    const P = (id) => SEED_PRODUCTS.find((p) => p.id === id);
    const line = (id, q) => { const p = P(id); return { id: p.id, name: p.name, price: p.price, qty: q, art: p.art, hue: p.hue, category: p.category }; };
    const addr = (u, line1, city, pin) => ({ name: u.name, phone: u.phone, line: line1, city, pin });
    const mkOrder = (n, u, items, daysAgo, status, a) => {
      const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0); const shipping = subtotal >= 999 ? 0 : 49;
      return { id: 'AUR-' + n, userId: u.id, userName: u.name, userEmail: u.email, items, subtotal, shipping, total: subtotal + shipping, address: a, payment: 'Cash on Delivery', status, date: now - daysAgo * DAY - n * 977 };
    };
    const orders = [
      mkOrder(10001, users[1], [line('p1', 1), line('p12', 2)], 9, 'Delivered', addr(users[1], '12, Lake View Apartments, MG Road', 'Bengaluru', '560001')),
      mkOrder(10002, users[2], [line('p3', 1)], 7, 'Delivered', addr(users[2], '45, Marine Drive', 'Kochi', '682031')),
      mkOrder(10003, users[3], [line('p10', 1)], 5, 'Shipped', addr(users[3], '7, Palm Grove Society, Andheri West', 'Mumbai', '400053')),
      mkOrder(10004, users[0], [line('p6', 1), line('p8', 1)], 4, 'Shipped', addr(users[0], '221B, Residency Road', 'Chennai', '600002')),
      mkOrder(10005, users[4], [line('p9', 2)], 3, 'Confirmed', addr(users[4], '88, Gandhi Nagar', 'Hyderabad', '500003')),
      mkOrder(10006, users[2], [line('p2', 1), line('p7', 1)], 2, 'Confirmed', addr(users[2], '45, Marine Drive', 'Kochi', '682031')),
      mkOrder(10007, users[1], [line('p11', 1)], 1, 'Placed', addr(users[1], '12, Lake View Apartments, MG Road', 'Bengaluru', '560001')),
      mkOrder(10008, users[3], [line('p4', 1), line('p12', 1)], 0.4, 'Placed', addr(users[3], '7, Palm Grove Society, Andheri West', 'Mumbai', '400053')),
      mkOrder(10009, users[4], [line('p5', 1)], 0.1, 'Placed', addr(users[4], '88, Gandhi Nagar', 'Hyderabad', '500003'))
    ];
    write(K.orders, orders);
    write(K.notePrefix + 'u1', [{ id: 'n0', title: 'Welcome to AURA ✦', text: 'Browse the collection and enjoy free delivery on orders above ₹999.', time: now - 3600000, read: false, type: 'info' }]);
    write(K.seeded, true);
  }

  /* ---------- data API ---------- */
  const ADMIN = { email: 'admin@aura.com', password: 'admin123', name: 'Store Admin' };
  const A = {
    esc, money, fmtDate, ago, $, $$, ICON, ART_TYPES, artSvg, pimg, ADMIN, DAY,
    users: () => read(K.users, []),
    saveUsers: (u) => write(K.users, u),
    products: () => read(K.products, []),
    saveProducts: (p) => write(K.products, p),
    product: (id) => A.products().find((p) => p.id === id),
    orders: () => read(K.orders, []),
    saveOrders: (o) => write(K.orders, o),
    session: () => read(K.session, null),
    categories: () => ['All', ...new Set(A.products().map((p) => p.category))],

    /* auth */
    register(d) {
      const users = A.users();
      if (users.some((u) => u.email.toLowerCase() === d.email.toLowerCase())) return { ok: false, error: 'An account with this email already exists.' };
      const u = { id: 'u' + Date.now().toString(36), name: d.name.trim(), email: d.email.trim().toLowerCase(), phone: d.phone.trim(), password: d.password, joined: Date.now() };
      users.push(u); A.saveUsers(users);
      A.notify(u.id, 'Welcome to AURA ✦', 'Your account is ready. Explore the collection and enjoy free delivery above ₹999.', 'info');
      return { ok: true, user: u };
    },
    login(email, password) {
      const u = A.users().find((x) => x.email.toLowerCase() === email.trim().toLowerCase() && x.password === password);
      if (!u) return { ok: false, error: 'Incorrect email or password.' };
      write(K.session, { role: 'user', id: u.id }); return { ok: true, user: u };
    },
    adminLogin(email, password) {
      if (email.trim().toLowerCase() === ADMIN.email && password === ADMIN.password) { write(K.session, { role: 'admin', email: ADMIN.email }); return { ok: true }; }
      return { ok: false, error: 'Invalid administrator credentials.' };
    },
    logout(role) { try { localStorage.removeItem(K.session); } catch (e) { /* ignore */ } location.href = (role === 'admin' ? 'admin-login.html' : 'login.html') + '?out=1'; },
    currentUser() { const s = A.session(); return s && s.role === 'user' ? A.users().find((u) => u.id === s.id) || null : null; },
    requireUser() { const u = A.currentUser(); if (!u) { location.replace('login.html?need=1'); return null; } return u; },
    requireAdmin() { const s = A.session(); if (!s || s.role !== 'admin') { location.replace('admin-login.html?need=1'); return null; } return s; },

    /* cart */
    cart(uid) { return read(K.cartPrefix + uid, []); },
    saveCart(uid, c) { write(K.cartPrefix + uid, c); A.refreshBadge(); },
    cartCount(uid) { return A.cart(uid).reduce((s, i) => s + i.qty, 0); },
    addToCart(uid, pid, qty = 1) {
      const p = A.product(pid); if (!p) return { ok: false, error: 'Product not found.' };
      const cart = A.cart(uid); const ex = cart.find((i) => i.id === pid); const have = ex ? ex.qty : 0;
      if (p.stock <= 0) return { ok: false, error: 'Sorry, this item is out of stock.' };
      if (have + qty > p.stock) return { ok: false, error: `Only ${p.stock} unit${p.stock > 1 ? 's' : ''} available.` };
      if (ex) ex.qty += qty; else cart.push({ id: pid, qty });
      A.saveCart(uid, cart); return { ok: true, product: p };
    },
    cartDetailed(uid) {
      return A.cart(uid).map((c) => { const p = A.product(c.id); return p ? { ...p, qty: Math.min(c.qty, Math.max(p.stock, 0)) || c.qty } : null; }).filter(Boolean);
    },
    totals(items) { const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0); const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 49; return { subtotal, shipping, total: subtotal + shipping }; },

    /* notifications */
    notes: (uid) => read(K.notePrefix + uid, []),
    notify(uid, title, text, type = 'ok') { const n = A.notes(uid); n.unshift({ id: 'n' + Date.now(), title, text, time: Date.now(), read: false, type }); write(K.notePrefix + uid, n.slice(0, 30)); },
    markRead(uid) { const n = A.notes(uid).map((x) => ({ ...x, read: true })); write(K.notePrefix + uid, n); },

    /* orders */
    placeOrder(user, address) {
      const items = A.cartDetailed(user.id); if (!items.length) return { ok: false, error: 'Your cart is empty.' };
      const products = A.products();
      for (const it of items) { const p = products.find((x) => x.id === it.id); if (!p || p.stock < it.qty) return { ok: false, error: `“${it.name}” no longer has enough stock.` }; }
      items.forEach((it) => { products.find((x) => x.id === it.id).stock -= it.qty; });
      A.saveProducts(products);
      const orders = A.orders(); const max = orders.reduce((m, o) => Math.max(m, parseInt(o.id.split('-')[1], 10) || 0), 10000);
      const t = A.totals(items);
      const order = { id: 'AUR-' + (max + 1), userId: user.id, userName: user.name, userEmail: user.email, items: items.map((i) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty, art: i.art, hue: i.hue, img: i.img, category: i.category })), subtotal: t.subtotal, shipping: t.shipping, total: t.total, address, payment: 'Cash on Delivery', status: 'Placed', date: Date.now() };
      orders.unshift(order); A.saveOrders(orders);
      A.saveCart(user.id, []);
      A.notify(user.id, 'Order placed successfully 🎉', `Your order ${order.id} of ${money(order.total)} has been placed. Pay cash on delivery.`, 'ok');
      return { ok: true, order };
    },
    cancelOrder(id) {
      const orders = A.orders(); const o = orders.find((x) => x.id === id); if (!o || o.status !== 'Placed') return false;
      o.status = 'Cancelled'; A.saveOrders(orders);
      const ps = A.products(); o.items.forEach((i) => { const p = ps.find((x) => x.id === i.id); if (p) p.stock += i.qty; }); A.saveProducts(ps);
      A.notify(o.userId, 'Order cancelled', `Your order ${id} has been cancelled.`, 'err'); return true;
    },
    setStatus(id, status) {
      const orders = A.orders(); const o = orders.find((x) => x.id === id); if (!o) return;
      const was = o.status; o.status = status; A.saveOrders(orders);
      if (was !== status) A.notify(o.userId, 'Order ' + status.toLowerCase(), `Your order ${id} is now ${status.toLowerCase()}.`, status === 'Cancelled' ? 'err' : 'ok');
    },
    statusBadge(s) { const m = { Placed: 'info', Confirmed: 'gold', Shipped: 'warn', Delivered: 'ok', Cancelled: 'bad' }; return `<span class="badge ${m[s] || 'info'}">${esc(s)}</span>`; },

    /* product card */
    stars(r) { const f = Math.round(r); return '★'.repeat(f) + '☆'.repeat(5 - f); },
    card(p, i = 0) {
      const off = p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
      const badge = p.stock <= 0 ? '<span class="badge bad">Sold out</span>' : p.stock <= 5 ? `<span class="badge warn">Only ${p.stock} left</span>` : off ? `<span class="badge gold">−${off}%</span>` : '';
      return `<article class="pcard" style="animation-delay:${Math.min(i, 12) * 50}ms">
        <a href="product.html?id=${esc(p.id)}" aria-label="${esc(p.name)}">${pimg(p, badge)}</a>
        <div class="pbody"><span class="cat">${esc(p.category)}</span>
          <h3><a href="product.html?id=${esc(p.id)}">${esc(p.name)}</a></h3>
          <div class="rating"><i>${A.stars(p.rating || 4)}</i> ${p.rating || '4.0'} · ${(p.reviews || 0).toLocaleString('en-IN')}</div>
          <div class="prow"><span class="price">${money(p.price)}${off ? `<s>${money(p.mrp)}</s>` : ''}</span>
          <button class="add-btn" data-add="${esc(p.id)}" aria-label="Add ${esc(p.name)} to cart" ${p.stock <= 0 ? 'disabled style="opacity:.4"' : ''}>${ICON.plus}</button></div></div></article>`;
    },
    bindCards(root, user) {
      $$('[data-add]', root).forEach((b) => b.addEventListener('click', (e) => {
        e.preventDefault(); const r = A.addToCart(user.id, b.dataset.add, 1);
        if (r.ok) { A.toast('Added to cart', r.product.name, 'ok'); A.sfx('add'); } else A.toast('Could not add', r.error, 'err');
      }));
      $$('.pcard', root).forEach((c) => {
        c.addEventListener('mousemove', (e) => { const r = c.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateY(-6px)`; });
        c.addEventListener('mouseleave', () => { c.style.transform = ''; });
      });
    },

    /* ---------- toast ---------- */
    toast(title, text = '', type = 'ok') {
      let box = $('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
      const t = document.createElement('div'); t.className = 'toast ' + type;
      t.innerHTML = `<div class="ti">${type === 'ok' ? '✓' : type === 'err' ? '!' : '✦'}</div><div><b>${esc(title)}</b><span>${esc(text)}</span></div>`;
      box.appendChild(t); setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 350); }, 3800);
    },

    /* ---------- layout builders ---------- */
    logo(href = 'index.html') { return `<a class="logo" href="${href}"><span class="mark">✦</span>AURA</a>`; },
    soundBtn() { return `<button class="icon-btn sound" id="soundBtn" title="Ambient music" aria-label="Toggle ambient music"><span class="bars"><i></i><i></i><i></i><i></i></span></button>`; },
    userNav(active) {
      const u = A.currentUser(); const nav = $('#nav'); if (!nav || !u) return;
      const L = (href, label, key) => `<a class="link ${active === key ? 'active' : ''}" href="${href}">${label}</a>`;
      nav.innerHTML = `<header class="nav"><div class="container">${A.logo('dashboard.html')}
        <nav class="nav-links" id="navLinks">${L('dashboard.html', 'Shop', 'shop')}${L('orders.html', 'My Orders', 'orders')}${L('cart.html', 'Cart', 'cart')}<a class="link mobile-only" href="#" id="logoutLink">Logout</a></nav>
        <div class="nav-right">${A.soundBtn()}
          <div style="position:relative"><button class="icon-btn" id="bellBtn" aria-label="Notifications">${ICON.bell}<span class="dot" id="bellDot" style="display:none">0</span></button><div class="dropdown glass" id="noteBox"></div></div>
          <a class="icon-btn" href="cart.html" aria-label="Cart">${ICON.cart}<span class="dot" id="cartDot" style="display:none">0</span></a>
          <div class="user-chip"><span class="avatar">${esc(u.name[0].toUpperCase())}</span><span>${esc(u.name.split(' ')[0])}</span></div>
          <button class="btn ghost sm nav-logout" id="logoutBtn">Logout</button>
          <button class="icon-btn menu-toggle" id="menuBtn" aria-label="Menu">${ICON.menu}</button></div></div></header>`;
      $('#logoutBtn').onclick = () => A.logout('user');
      $('#logoutLink').onclick = (e) => { e.preventDefault(); A.logout('user'); };
      $('#menuBtn').onclick = () => $('#navLinks').classList.toggle('open');
      const box = $('#noteBox');
      const drawNotes = () => {
        const n = A.notes(u.id);
        box.innerHTML = n.length ? n.map((x) => `<div class="note-item ${x.read ? '' : 'unread'}"><div class="note-ico">${x.type === 'err' ? '!' : x.type === 'info' ? '✦' : '✓'}</div><div><b>${esc(x.title)}</b><p>${esc(x.text)}</p><small>${ago(x.time)}</small></div></div>`).join('') : '<div class="empty" style="padding:2rem 1rem">No notifications yet</div>';
      };
      $('#bellBtn').onclick = (e) => { e.stopPropagation(); drawNotes(); box.classList.toggle('open'); if (box.classList.contains('open')) { A.markRead(u.id); setTimeout(A.refreshBadge, 50); } };
      document.addEventListener('click', (e) => { if (!box.contains(e.target)) box.classList.remove('open'); });
      A.refreshBadge();
    },
    guestNav() {
      const nav = $('#nav'); if (!nav) return; const s = A.session();
      nav.innerHTML = `<header class="nav"><div class="container">${A.logo()}
        <nav class="nav-links" id="navLinks"><a class="link" href="#collection">Collection</a><a class="link" href="#why">Why AURA</a><a class="link" href="admin-login.html">Admin</a></nav>
        <div class="nav-right">${A.soundBtn()}${s && s.role === 'user' ? '<a class="btn primary sm" href="dashboard.html">Go to Shop</a>' : '<a class="btn ghost sm" href="login.html">Login</a><a class="btn primary sm" href="register.html">Sign up</a>'}
        <button class="icon-btn menu-toggle" id="menuBtn" aria-label="Menu">${ICON.menu}</button></div></div></header>`;
      $('#menuBtn').onclick = () => $('#navLinks').classList.toggle('open');
    },
    refreshBadge() {
      const u = A.currentUser(); if (!u) return;
      const c = A.cartCount(u.id); const cd = $('#cartDot'); if (cd) { cd.textContent = c; cd.style.display = c ? 'grid' : 'none'; }
      const un = A.notes(u.id).filter((n) => !n.read).length; const bd = $('#bellDot'); if (bd) { bd.textContent = un; bd.style.display = un ? 'grid' : 'none'; }
    },
    footer() {
      const f = $('#footer'); if (!f) return;
      f.innerHTML = `<footer class="footer"><div class="container"><div>${A.logo()}<p style="margin-top:.5rem">Objects of desire, delivered to your door.</p></div><div>© ${new Date().getFullYear()} AURA Store · Web Development Major Project</div></div></footer>`;
    },
    adminShell(active, title, sub, actionHtml = '') {
      const s = A.requireAdmin(); if (!s) return null;
      const L = (href, label, key, ic) => `<a class="side-link ${active === key ? 'active' : ''}" href="${href}">${ICON[ic]}${label}</a>`;
      const root = $('#shell');
      const content = root.innerHTML;
      root.innerHTML = `<div class="admin-mobile-bar">${A.logo('admin-dashboard.html')}<button class="icon-btn" id="sideBtn" aria-label="Menu">${ICON.menu}</button></div>
      <div class="admin"><aside class="sidebar" id="sidebar">${A.logo('admin-dashboard.html')}<span class="badge gold role">ADMIN CONSOLE</span>
        ${L('admin-dashboard.html', 'Dashboard', 'dash', 'grid')}${L('admin-add-product.html', 'Add Product', 'add', 'plus')}${L('admin-orders.html', 'Orders', 'orders', 'box')}${L('admin-customers.html', 'Customers', 'customers', 'users')}
        <div class="side-bottom">${A.soundBtn().replace('class="icon-btn sound"', 'class="icon-btn sound" style="width:100%;border-radius:14px;height:46px;display:flex;align-items:center;justify-content:center"').replace('</span></button>', '</span><span class="lbl">Ambient music</span></button>')}<button class="btn danger" id="logoutBtn">${ICON.logout.replace('<svg', '<svg style="width:18px"')} Logout</button></div></aside>
      <main class="main"><div class="topbar"><div><h1>${title}</h1><p>${sub}</p></div><div>${actionHtml}</div></div><div id="page">${content}</div></main></div>`;
      $('#logoutBtn').onclick = () => A.logout('admin');
      $('#sideBtn').onclick = () => $('#sidebar').classList.toggle('open');
      return s;
    },
    confetti() {
      const cols = ['#e9c46f', '#8b7cff', '#ff7ab6', '#5eead4', '#f7e2a8'];
      for (let i = 0; i < 90; i++) { const c = document.createElement('i'); c.className = 'confetti'; c.style.left = Math.random() * 100 + 'vw'; c.style.background = cols[i % cols.length]; c.style.animationDuration = 2.2 + Math.random() * 2.2 + 's'; c.style.animationDelay = Math.random() * .6 + 's'; c.style.borderRadius = Math.random() > .5 ? '50%' : '2px'; document.body.appendChild(c); setTimeout(() => c.remove(), 5500); }
    },
    reveal() {
      const els = $$('.reveal'); if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
      const io = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .12 });
      els.forEach((e) => io.observe(e));
    },
    /* form helpers */
    fieldErr(input, msg) { const f = input.closest('.field'); if (!f) return; f.classList.toggle('err', !!msg); const m = $('.msg', f); if (m && msg) m.textContent = msg; },
    pwToggle() { $$('.pw button').forEach((b) => { b.innerHTML = ICON.eye; b.type = 'button'; b.setAttribute('aria-label', 'Show or hide password'); b.onclick = () => { const i = b.parentElement.querySelector('input'); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.innerHTML = show ? ICON.eyeoff : ICON.eye; b.firstElementChild.style.cssText = 'width:20px;height:20px'; }; b.firstElementChild.style.cssText = 'width:20px;height:20px'; }); }
  };

  /* ---------- ambient background ---------- */
  function ambience() {
    const wrap = document.createElement('div'); wrap.className = 'ambient'; wrap.innerHTML = '<div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>';
    const cv = document.createElement('canvas'); cv.id = 'particles';
    const grain = document.createElement('div'); grain.className = 'grain';
    const glow = document.createElement('div'); glow.className = 'cursor-glow';
    document.body.prepend(glow); document.body.prepend(grain); document.body.prepend(cv); document.body.prepend(wrap);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = cv.getContext('2d'); let W, H, pts = [], mx = -999, my = -999;
    const resize = () => { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx.setTransform(d, 0, 0, d, 0, 0); const n = Math.min(70, Math.floor(W * H / 22000)); pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.8 + .4, vx: (Math.random() - .5) * .25, vy: -Math.random() * .35 - .08, a: Math.random() * .6 + .2, g: Math.random() > .55 })); };
    resize(); addEventListener('resize', resize);
    addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; glow.style.left = mx + 'px'; glow.style.top = my + 'px'; });
    (function loop() {
      ctx.clearRect(0, 0, W, H);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy; if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; } if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10;
        const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy); if (d < 120) { p.x += dx / d * 1.2; p.y += dy / d * 1.2; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fillStyle = p.g ? `rgba(233,196,111,${p.a})` : `rgba(160,150,255,${p.a * .8})`; ctx.shadowBlur = 8; ctx.shadowColor = p.g ? '#e9c46f' : '#8b7cff'; ctx.fill();
      }
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- ambient music (WebAudio, generated live — no files) ---------- */
  const Snd = { ctx: null, master: null, rev: null, on: false, timer: null, step: 0 };
  const CH = [[110, 164.81, 261.63, 392, 493.88], [87.31, 130.81, 220, 329.63, 440], [130.81, 196, 329.63, 392, 587.33], [98, 146.83, 246.94, 329.63, 493.88]];
  const PENT = [440, 493.88, 587.33, 659.25, 783.99, 880];
  function build() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    const c = (Snd.ctx = new AC()); Snd.master = c.createGain(); Snd.master.gain.value = 0;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; Snd.master.connect(lp);
    const len = c.sampleRate * 3.2, buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    Snd.rev = c.createConvolver(); Snd.rev.buffer = buf; const wet = c.createGain(); wet.gain.value = .75; Snd.rev.connect(wet); wet.connect(c.destination);
    const dry = c.createGain(); dry.gain.value = .55; lp.connect(dry); dry.connect(c.destination); lp.connect(Snd.rev);
    return true;
  }
  function note(f, t0, dur, type, vol, atk) {
    const c = Snd.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; o.detune.value = (Math.random() - .5) * 8;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + atk); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(g); g.connect(Snd.master); o.start(t0); o.stop(t0 + dur + .1);
  }
  function chord() {
    const c = Snd.ctx, t = c.currentTime, ch = CH[Snd.step++ % CH.length];
    ch.forEach((f, i) => { note(f, t, 9.5, i < 2 ? 'sine' : 'triangle', i < 2 ? .13 : .045, 3); });
    for (let k = 0; k < 3; k++) { const f = PENT[Math.floor(Math.random() * PENT.length)]; note(f, t + 1.5 + k * 2.2 + Math.random(), 3.2, 'sine', .05, .02); }
  }
  A.sound = {
    start() { if (Snd.on) return; if (!Snd.ctx && !build()) return; Snd.ctx.resume(); Snd.on = true; Snd.master.gain.cancelScheduledValues(0); Snd.master.gain.setTargetAtTime(.55, Snd.ctx.currentTime, 1.5); chord(); Snd.timer = setInterval(chord, 8000); },
    stop() { if (!Snd.on) return; Snd.on = false; clearInterval(Snd.timer); Snd.master.gain.setTargetAtTime(0, Snd.ctx.currentTime, .5); },
    isOn: () => Snd.on
  };
  A.sfx = (kind) => {
    if (!Snd.on) return; const c = Snd.ctx, t = c.currentTime;
    const seq = kind === 'success' ? [523.25, 659.25, 783.99, 1046.5] : kind === 'add' ? [783.99, 1174.66] : [660];
    seq.forEach((f, i) => note(f, t + i * .09, 1.1, 'sine', .12, .01));
  };
  function soundUI() {
    const pref = read(K.sound, false);
    const sync = () => $$('#soundBtn').forEach((b) => b.classList.toggle('on', A.sound.isOn()));
    document.addEventListener('click', (e) => {
      const b = e.target.closest('#soundBtn');
      if (b) { if (A.sound.isOn()) { A.sound.stop(); write(K.sound, false); A.toast('Ambience off', 'Music muted', 'info'); } else { A.sound.start(); write(K.sound, true); A.toast('Ambience on', 'Soft generative ambient music playing', 'info'); } sync(); return; }
    });
    if (pref) { const go = () => { if (read(K.sound, false)) { A.sound.start(); sync(); } removeEventListener('pointerdown', go); removeEventListener('keydown', go); }; addEventListener('pointerdown', go); addEventListener('keydown', go); }
    new MutationObserver(sync).observe(document.body, { childList: true, subtree: true });
  }

  /* ---------- boot ---------- */
  seed();
  document.addEventListener('DOMContentLoaded', () => { ambience(); soundUI(); A.footer(); });
  document.addEventListener('input', (e) => { const f = e.target.closest && e.target.closest('.field.err'); if (f) f.classList.remove('err'); });
  window.Aura = A;
})();
