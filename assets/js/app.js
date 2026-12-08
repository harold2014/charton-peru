/* ==========================================================================
   Charton Perú — Interacciones del sitio (JavaScript sin dependencias)
   Requiere: data.js. Opcional: GSAP + ScrollTrigger para animaciones.
   ========================================================================== */
(function () {
  'use strict';

  const D = window.CHARTON;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const money = (n) => 'S/ ' + Number(n).toFixed(2);
  const byId = (id) => D.productos.find((p) => p.id === id);
  const productHref = (id) => 'producto.html?id=' + encodeURIComponent(id);
  const store = {
    get(k, def) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* almacenamiento no disponible */ } }
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Íconos (línea, 24px) ---------- */
  const P = {
    heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
    eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6',
    bag: 'M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8zM9 8V6a3 3 0 0 1 6 0v2',
    check: 'M5 12l5 5 9-10',
    trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
    minus: 'M5 12h14',
    plus: 'M12 5v14M5 12h14',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    tag: 'M3 12V4h8l9 9-8 8zM7.5 6.5v2',
    spark: 'M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z',
    trend: 'M3 17l6-6 4 4 7-7M14 8h6v6',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',
    star: 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z'
  };
  const ico = (name, extra = '') => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}><path d="${P[name]}"></path></svg>`;
  const starsHtml = (n = 5) => `<span class="stars" role="img" aria-label="${n} de 5 estrellas">${Array(n).fill(`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${P.star}"></path></svg>`).join('')}</span>`;

  /* ==========================================================================
     CARRITO (se guarda en el navegador y se comparte entre páginas)
     ========================================================================== */
  const Cart = {
    items: store.get('charton_cart', [
      { id: 'reynald', qty: 1, variant: 'Color: Azul marino' },
      { id: 'camille', qty: 1, variant: 'Color: Gris oxford' }
    ]),
    save() { store.set('charton_cart', this.items); document.dispatchEvent(new CustomEvent('cart:change')); },
    add(id) {
      const ex = this.items.find((i) => i.id === id);
      if (ex) ex.qty += 1; else this.items.push({ id, qty: 1, variant: 'Color: ' + (byId(id)?.color || 'único') });
      this.save();
    },
    setQty(id, d) { const it = this.items.find((i) => i.id === id); if (it) { it.qty = Math.max(1, it.qty + d); this.save(); } },
    remove(id) { this.items = this.items.filter((i) => i.id !== id); this.save(); },
    lines() { return this.items.map((i) => ({ ...byId(i.id), ...i })).filter((l) => l.nombre); },
    count() { return this.items.reduce((s, i) => s + i.qty, 0); },
    subtotal() { return this.lines().reduce((s, l) => s + l.precio * l.qty, 0); }
  };
  window.ChartonCart = Cart;

  const favs = new Set(store.get('charton_favs', []));
  function toggleFav(id, btn) {
    favs.has(id) ? favs.delete(id) : favs.add(id);
    store.set('charton_favs', [...favs]);
    btn.classList.toggle('is-fav', favs.has(id));
    btn.setAttribute('aria-pressed', favs.has(id));
  }

  /* ---------- Tarjeta de producto (inicio y catálogo) ---------- */
  function productCard(p, i = 0) {
    const tagCls = p.tag === 'Oferta' ? 'badge--oferta' : p.tag === 'Nuevo' ? 'badge--nuevo' : 'badge--top';
    const tagIco = p.tag === 'Oferta' ? 'tag' : p.tag === 'Nuevo' ? 'spark' : 'trend';
    const fav = favs.has(p.id);
    return `<article class="pcard" data-product="${p.id}" style="animation-delay:${i * 0.05}s">
      <div class="pcard__img">
        <a class="pcard__open" href="${productHref(p.id)}" aria-label="Ver ${esc(p.nombre)}"></a>
        <img src="${p.img}" alt="${esc(p.nombre)}" draggable="false" loading="lazy">
        ${p.tag ? `<span class="badge ${tagCls}">${ico(tagIco)}${esc(p.tag)}</span>` : ''}
        <div class="pcard__qa">
          <button type="button" class="qa-btn ${fav ? 'is-fav' : ''}" data-fav="${p.id}" aria-pressed="${fav}" aria-label="Guardar ${esc(p.nombre)} en favoritos">${ico('heart')}</button>
          <a href="${productHref(p.id)}" class="qa-btn qa-btn--hide" aria-label="Ver ${esc(p.nombre)}">${ico('eye')}</a>
        </div>
      </div>
      <div class="pcard__body">
        <span class="pcard__meta">${esc(p.tipo)}<span class="pcard__color"><span class="swatch" style="background:${p.hex}"></span>${esc(p.color)}</span></span>
        <a class="pcard__name" href="${productHref(p.id)}">${esc(p.nombre)}</a>
        <span class="pcard__desc">${esc(p.desc)}</span>
        <div class="pcard__foot">
          <span class="pcard__price"><small>Precio</small><span>${money(p.precio)}</span></span>
          <button type="button" class="add-btn" data-add="${p.id}" aria-label="Agregar ${esc(p.nombre)} al carrito">${ico('bag')}<span>Agregar</span></button>
        </div>
      </div>
    </article>`;
  }

  // Botones de favoritos y "agregar" (delegación de eventos para todo el sitio)
  document.addEventListener('click', (e) => {
    const fav = e.target.closest('[data-fav]');
    if (fav) { e.preventDefault(); toggleFav(fav.dataset.fav, fav); return; }
    const add = e.target.closest('[data-add]');
    if (add) {
      Cart.add(add.dataset.add);
      if (add.classList.contains('add-btn') || add.classList.contains('pdp-add')) {
        const back = add.classList.contains('pdp-add') ? ico('bag') + '<span>Agregar al carrito</span>' : ico('bag') + '<span>Agregar</span>';
        add.classList.add('is-added');
        add.innerHTML = ico('check') + '<span>Agregado</span>';
        setTimeout(() => { add.classList.remove('is-added'); add.innerHTML = back; }, 1600);
      }
      return;
    }
    if (e.target.closest('a, button, input, select, textarea, label')) return;
    const card = e.target.closest('[data-product]');
    if (card) location.href = productHref(card.dataset.product);
  });

  /* ==========================================================================
     HEADER: megamenú, buscador, menú móvil y carrito lateral
     ========================================================================== */
  function initHeader() {
    const header = $('.site-header');
    if (!header) return;

    // Megamenú
    const megaBtns = $$('[data-mega]', header);
    const closeMega = () => { megaBtns.forEach((b) => b.setAttribute('aria-expanded', 'false')); $$('.mega', header).forEach((m) => (m.hidden = true)); };
    megaBtns.forEach((btn) => {
      const panel = $('#mega-' + btn.dataset.mega);
      const open = () => { closeMega(); closeSearch(); btn.setAttribute('aria-expanded', 'true'); panel.hidden = false; };
      btn.addEventListener('mouseenter', open);
      btn.addEventListener('click', () => (btn.getAttribute('aria-expanded') === 'true' ? closeMega() : open()));
    });
    $$('.nav a', header).forEach((a) => a.addEventListener('mouseenter', closeMega));
    header.addEventListener('mouseleave', closeMega);

    // Buscador con resultados en vivo
    const form = $('.search', header);
    const input = $('#q', header);
    const panel = $('.search-panel', header);
    const results = $('#sp-results', header);
    const title = $('#sp-title', header);
    const recent = $('#sp-recent', header);
    function renderResults() {
      const q = input.value.trim().toLowerCase();
      const list = (q ? D.productos.filter((p) => (p.nombre + ' ' + p.tipo + ' ' + p.cat).toLowerCase().includes(q)) : D.productos).slice(0, 6);
      recent.hidden = !!q;
      title.textContent = q ? `PRODUCTOS PARA “${input.value.trim().toUpperCase()}” (${list.length})` : 'PRODUCTOS POPULARES';
      results.innerHTML = list.length
        ? `<div class="sp-results">${list.map((p) => `<a href="${productHref(p.id)}" class="sp-res"><span class="thumb"><img src="${p.img}" alt=""></span><span class="sp-res__txt"><small>${esc(p.tipo)}</small><strong>${esc(p.nombre)}</strong><span>${money(p.precio)}</span></span></a>`).join('')}</div>
           <a href="catalogo.html" class="link-line" style="margin-top:16px">Ver todos los resultados ${ico('arrow')}</a>`
        : `<div class="sp-empty">No encontramos “${esc(input.value.trim())}”. Prueba con “mochila”, “bolso” o “viaje”, o <a href="#" data-wa-open>escríbenos por WhatsApp</a>.</div>`;
    }
    function openSearch() { closeMega(); closeMobile(); form?.classList.add('is-open'); panel.hidden = false; renderResults(); }
    function closeSearch() { form?.classList.remove('is-open'); if (panel) panel.hidden = true; }
    if (input) {
      input.addEventListener('focus', openSearch);
      input.addEventListener('input', openSearch);
      form.addEventListener('submit', (e) => { e.preventDefault(); openSearch(); });
      $$('[data-q]', header).forEach((b) => b.addEventListener('click', () => { input.value = b.dataset.q; openSearch(); input.focus(); }));
      $('#sp-close', header).addEventListener('click', closeSearch);
      $$('[data-open-search]', header).forEach((b) => b.addEventListener('click', () => { openSearch(); input.focus(); }));
      document.addEventListener('click', (e) => { if (!panel.hidden && !e.target.closest('.search-panel, .search, [data-open-search]')) closeSearch(); });
    }

    // Menú móvil
    const mBtn = $('#menu-btn', header);
    const mMenu = $('#mobile-menu', header);
    function closeMobile() { if (mMenu) { mMenu.hidden = true; mBtn.setAttribute('aria-expanded', 'false'); } }
    mBtn?.addEventListener('click', () => { const open = mMenu.hidden; mMenu.hidden = !open; mBtn.setAttribute('aria-expanded', String(open)); });

    // Carrito lateral
    const drawer = $('#cart-drawer');
    const openCart = () => { closeSearch(); closeMega(); renderDrawer(); drawer.hidden = false; document.body.style.overflow = 'hidden'; $('.drawer__head button', drawer).focus(); };
    const closeCart = () => { drawer.hidden = true; document.body.style.overflow = ''; };
    $$('[data-open-cart]').forEach((b) => b.addEventListener('click', openCart));
    $$('[data-close-cart]', drawer).forEach((b) => b.addEventListener('click', closeCart));

    function renderDrawer() {
      const lines = Cart.lines();
      $('#drawer-count').textContent = `(${Cart.count()})`;
      $('#drawer-sub').textContent = money(Cart.subtotal());
      $('#drawer-items').innerHTML = lines.length ? lines.map((l) => `
        <div class="line">
          <a class="thumb" href="${productHref(l.id)}"><img src="${l.img}" alt="${esc(l.nombre)}"></a>
          <div class="line__info">
            <div class="line__top"><a class="line__name" href="${productHref(l.id)}">${esc(l.nombre)}</a><button type="button" class="trash" data-rm="${l.id}" aria-label="Quitar ${esc(l.nombre)}">${ico('trash')}</button></div>
            <span class="line__var">${esc(l.variant)}</span>
            <div class="line__bottom">
              <div class="qty"><button type="button" data-dec="${l.id}" aria-label="Quitar uno">${ico('minus')}</button><span>${l.qty}</span><button type="button" data-inc="${l.id}" aria-label="Agregar uno">${ico('plus')}</button></div>
              <span class="line__price">${money(l.precio * l.qty)}</span>
            </div>
          </div>
        </div>`).join('') : '<div class="empty-note">Tu carrito está vacío.<br><a href="catalogo.html">Ver productos</a></div>';
      const ups = ['elie', 'angie'].filter((id) => !Cart.items.find((i) => i.id === id)).map(byId);
      $('#drawer-upsell').innerHTML = ups.length ? `<span class="sp-label" style="margin-top:20px">COMBÍNALO CON</span>` + ups.map((u) => `
        <div class="upsell"><a class="thumb" href="${productHref(u.id)}"><img src="${u.img}" alt=""></a><span class="upsell__txt"><a href="${productHref(u.id)}"><strong>${esc(u.nombre)}</strong></a><span>${money(u.precio)}</span></span><button type="button" class="btn-sm" data-add="${u.id}">Agregar</button></div>`).join('') : '';
    }
    drawer.addEventListener('click', (e) => {
      const t = e.target.closest('[data-inc],[data-dec],[data-rm]');
      if (!t) return;
      if (t.dataset.inc) Cart.setQty(t.dataset.inc, 1);
      if (t.dataset.dec) Cart.setQty(t.dataset.dec, -1);
      if (t.dataset.rm) Cart.remove(t.dataset.rm);
    });

    function renderBadge() {
      $$('[data-cart-count]').forEach((el) => (el.textContent = Cart.count()));
      $$('[data-cart-sub]').forEach((el) => (el.textContent = money(Cart.subtotal())));
      if (!drawer.hidden) renderDrawer();
    }
    document.addEventListener('cart:change', renderBadge);
    renderBadge();

    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeSearch(); closeMega(); if (!drawer.hidden) closeCart(); } });
  }

  /* ==========================================================================
     HERO: slider automático con barra de progreso
     ========================================================================== */
  function initHero() {
    const hero = $('.hero');
    if (!hero) return;
    const slides = $$('.slide', hero);
    const dots = $$('.hero__dot', hero);
    const count = $('.hero__count', hero);
    const SECS = Number(hero.dataset.seconds || 6);
    let idx = 0, progress = 0, paused = false;
    function go(i) {
      idx = (i + slides.length) % slides.length; progress = 0;
      slides.forEach((s, k) => { s.classList.toggle('is-active', k === idx); s.setAttribute('aria-hidden', String(k !== idx)); });
      dots.forEach((d, k) => { d.classList.toggle('is-active', k === idx); $('b', d).style.width = '0%'; });
      count.textContent = `0${idx + 1} / 0${slides.length}`;
    }
    dots.forEach((d, k) => d.addEventListener('click', () => go(k)));
    $('[data-prev]', hero).addEventListener('click', () => go(idx - 1));
    $('[data-next]', hero).addEventListener('click', () => go(idx + 1));
    hero.addEventListener('mouseenter', () => (paused = true));
    hero.addEventListener('mouseleave', () => (paused = false));
    setInterval(() => {
      if (paused || document.hidden) return;
      progress += (80 / (SECS * 1000)) * 100;
      if (progress >= 100) go(idx + 1); else $('b', dots[idx]).style.width = progress + '%';
    }, 80);
    go(0);
  }

  /* ==========================================================================
     CARRUSEL "MÁS VENDIDOS" (arrastrable con mouse y dedo)
     ========================================================================== */
  function initCarousel() {
    const root = $('[data-carousel]');
    if (!root) return;
    const vp = $('.carousel', root.parentElement) || $('.carousel');
    const track = $('.carousel__track', vp);
    const bar = $('.carousel__bar b');
    const STEP = 312; // ancho de tarjeta (288) + separación (24)
    let filter = 'todos', offset = 0, drag = null;
    const list = () => D.productos.filter((p) => filter === 'todos' || p.genero === filter || p.genero === 'unisex');
    const maxOff = () => Math.max(0, list().length * STEP - 24 - vp.clientWidth + 16);
    const snap = (o) => Math.min(0, Math.max(-maxOff(), -Math.round(-o / STEP) * STEP));
    function paint() {
      track.style.transform = `translateX(${offset}px)`;
      const vis = Math.min(1, vp.clientWidth / (list().length * STEP));
      const pos = maxOff() ? -offset / maxOff() : 0;
      bar.style.width = vis * 100 + '%';
      bar.style.left = pos * (1 - vis) * 100 + '%';
    }
    function render() { track.innerHTML = list().map((p) => productCard(p)).join(''); offset = 0; paint(); }
    $$('[data-filter]', root).forEach((b) => b.addEventListener('click', () => {
      filter = b.dataset.filter;
      $$('[data-filter]', root).forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      render();
    }));
    $('[data-car-prev]').addEventListener('click', () => { offset = snap(offset + STEP); paint(); });
    $('[data-car-next]').addEventListener('click', () => { offset = snap(offset - STEP); paint(); });
    vp.addEventListener('pointerdown', (e) => { if (e.target.closest('button, a')) return; drag = { x: e.clientX, start: offset, moved: false }; });
    vp.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 4) return;
      drag.moved = true; vp.classList.add('is-dragging');
      let o = drag.start + dx; const m = maxOff();
      if (o > 0) o *= 0.35; if (-o > m) o = -m + (o + m) * 0.35;
      offset = o; paint();
    });
    const end = () => { if (!drag) return; drag = null; vp.classList.remove('is-dragging'); offset = snap(offset); paint(); };
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => vp.addEventListener(ev, end));
    window.addEventListener('resize', () => { offset = snap(offset); paint(); });
    render();
  }

  /* ==========================================================================
     CATÁLOGO: Mujer / Hombre, categorías y orden
     ========================================================================== */
  function initCatalog() {
    const grid = $('#catalog-grid');
    if (!grid) return;
    const banner = $('.cat-banner');
    const seg = $('.seg');
    const cats = {
      mujer: [['todas', 'Todas'], ['bolsos', 'Bolsos'], ['mochilas', 'Mochilas'], ['viaje', 'Viaje']],
      hombre: [['todas', 'Todas'], ['mochilas', 'Mochilas'], ['laptop', 'Porta laptop'], ['viaje', 'Viaje']]
    };
    const textos = {
      mujer: { t: 'Mujer', p: 'Bolsos de mano, totes, bandoleras, mochilas y neceseres para el día a día.', img: 'assets/img/hero-mujer.jpg', pos: '70% 40%' },
      hombre: { t: 'Hombre', p: 'Mochilas urbanas, porta laptop, maletines y maletas para el trabajo y los viajes.', img: 'assets/img/hero-hombre.jpg', pos: '30% 35%' }
    };
    const params = new URLSearchParams(location.search);
    let gender = params.get('g') === 'hombre' ? 'hombre' : 'mujer', cat = 'todas', sort = 'pop';
    const ofGender = () => D.productos.filter((p) => p.genero === gender || p.genero === 'unisex');
    function render() {
      const t = textos[gender];
      $('h1', banner).textContent = t.t; $('[data-crumb]', banner).textContent = t.t; $('p', banner).textContent = t.p;
      const img = $('img', banner); img.src = t.img; img.style.objectPosition = t.pos;
      seg.classList.toggle('is-right', gender === 'hombre');
      $$('button', seg).forEach((b) => b.setAttribute('aria-selected', String(b.dataset.g === gender)));
      const all = ofGender();
      $('#f-cats').innerHTML = cats[gender].map(([k, l]) => `<button type="button" class="f-cat" data-cat="${k}" aria-pressed="${cat === k}"><span>${l}</span><small>${k === 'todas' ? all.length : all.filter((p) => p.cat === k).length}</small></button>`).join('');
      let items = all.filter((p) => cat === 'todas' || p.cat === cat);
      if (sort !== 'pop') items = items.slice().sort((a, b) => (a.precio - b.precio) * (sort === 'asc' ? 1 : -1));
      $('#r-count').textContent = items.length;
      $('#r-cat').textContent = (cats[gender].find(([k]) => k === cat) || ['', 'Todas'])[1];
      grid.innerHTML = items.map(productCard).join('');
    }
    $$('button', seg).forEach((b) => b.addEventListener('click', () => { gender = b.dataset.g; cat = 'todas'; render(); }));
    $('#f-cats').addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (b) { cat = b.dataset.cat; render(); } });
    $('#sort').addEventListener('change', (e) => { sort = e.target.value; render(); });
    render();
  }

  /* ==========================================================================
     BLOG: filtro por tema
     ========================================================================== */
  function initBlog() {
    const grid = $('#blog-grid');
    if (!grid) return;
    let tab = 'todos';
    function render() {
      grid.innerHTML = D.blog.filter((p) => tab === 'todos' || p.k === tab).map((p, i) => `
        <a href="#" class="post" style="animation-delay:${i * 0.07}s">
          <span class="post__cover"><img src="${p.img}" alt="" loading="lazy"></span>
          <span class="post__meta"><b>${p.tag}</b><i></i><span>${p.read} de lectura</span></span>
          <span class="post__title">${esc(p.titulo)}</span>
          <span class="post__text">${esc(p.texto)}</span>
        </a>`).join('');
    }
    $$('[data-tab]').forEach((b) => b.addEventListener('click', () => {
      tab = b.dataset.tab;
      $$('[data-tab]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      render();
    }));
    render();
  }

  /* ==========================================================================
     NOSOTROS: línea de tiempo
     ========================================================================== */
  function initTimeline() {
    const panel = $('.timeline__panel');
    if (!panel) return;
    const btns = $$('.timeline__nav button');
    function show(i) {
      const s = D.historia[i];
      btns.forEach((b, k) => b.setAttribute('aria-selected', String(k === i)));
      panel.innerHTML = `<img src="${s.img}" alt=""><span class="timeline__year">${s.year}</span><span class="timeline__title">${esc(s.titulo)}</span><span class="timeline__text">${esc(s.texto)}</span>`;
      panel.classList.remove('is-swap'); void panel.offsetWidth; panel.classList.add('is-swap');
    }
    btns.forEach((b, i) => b.addEventListener('click', () => show(i)));
    show(0);
  }

  /* ==========================================================================
     RESEÑAS: muro filtrable y selector de estrellas
     ========================================================================== */
  function initReviews() {
    const wall = $('#wall');
    if (!wall) return;
    let cat = 'todas', stars = null;
    function render() {
      const list = D.resenas.filter((r) => cat === 'todas' || r.c === cat);
      $('#rv-summary').textContent = list.length + ' reseñas' + (stars ? ' · ' + stars + ' estrellas' : '');
      wall.innerHTML = list.map((r, i) => `
        <article class="wcard ${i % 4 === 1 ? 'wcard--dark' : ''}" style="animation-delay:${i * 0.06}s">
          <div class="rcard__top">${starsHtml()}<span class="verified">${ico('check')}Compra verificada</span></div>
          ${r.img ? `<div class="wcard__img"><img src="${r.img}" alt="" loading="lazy"></div>` : ''}
          <p>[Texto real de la reseña del cliente sobre ${esc(r.producto)}.]</p>
          <div class="wcard__who"><span class="wcard__av">${String.fromCharCode(65 + i)}</span><span><strong>[Nombre del cliente]</strong><small>${esc(r.producto)}</small></span></div>
        </article>`).join('');
    }
    $$('[data-rcat]').forEach((b) => b.addEventListener('click', () => {
      cat = b.dataset.rcat;
      $$('[data-rcat]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      render();
    }));
    $$('[data-stars]').forEach((b) => b.addEventListener('click', () => {
      const n = Number(b.dataset.stars);
      stars = stars === n ? null : n;
      $$('[data-stars]').forEach((x) => x.setAttribute('aria-pressed', String(Number(x.dataset.stars) === stars)));
      render();
    }));
    // Selector de calificación del formulario
    const pick = $$('.star-pick button');
    const label = $('#pick-label');
    const names = ['', 'Mala', 'Regular', 'Buena', 'Muy buena', 'Excelente'];
    let rating = 0;
    const paintPick = (n) => { pick.forEach((b, i) => b.classList.toggle('is-on', i < n)); label.textContent = n ? names[n] : 'elige de 1 a 5'; };
    pick.forEach((b, i) => {
      b.addEventListener('mouseenter', () => paintPick(i + 1));
      b.addEventListener('mouseleave', () => paintPick(rating));
      b.addEventListener('click', () => { rating = i + 1; pick.forEach((x, k) => x.setAttribute('aria-checked', String(k === i))); paintPick(rating); });
    });
    render();
  }

  /* ==========================================================================
     PÁGINA DEL CARRITO
     ========================================================================== */
  function initCartPage() {
    const rows = $('#cart-rows');
    if (!rows) return;
    let ship = 'lima';
    function render() {
      const lines = Cart.lines();
      $$('[data-count]').forEach((el) => (el.textContent = Cart.count()));
      rows.innerHTML = lines.length ? lines.map((l) => `
        <div class="krow">
          <a class="thumb" href="${productHref(l.id)}"><img src="${l.img}" alt="${esc(l.nombre)}"></a>
          <div class="krow__info"><small>${esc(l.tipo)}</small><strong><a href="${productHref(l.id)}">${esc(l.nombre)}</a></strong><span>${esc(l.variant)} · <span class="mono">${money(l.precio)}</span> c/u</span><em>${ico('check')}En stock</em></div>
          <div class="qty"><button type="button" data-dec="${l.id}" aria-label="Quitar uno">${ico('minus')}</button><span>${l.qty}</span><button type="button" data-inc="${l.id}" aria-label="Agregar uno">${ico('plus')}</button></div>
          <span class="krow__total">${money(l.precio * l.qty)}</span>
          <button type="button" class="trash" data-rm="${l.id}" aria-label="Quitar ${esc(l.nombre)}">${ico('trash')}</button>
        </div>`).join('') : '<div class="empty-note">Tu carrito está vacío. <a href="catalogo.html">Ver productos</a></div>';
      const sub = Cart.subtotal();
      $('#k-sub').textContent = money(sub);
      $('#k-ship').textContent = ship === 'tienda' ? 'Gratis' : 'S/ [monto]';
      $('#k-total').textContent = ship === 'tienda' ? money(sub) : money(sub) + ' + envío';
      $$('.ship-opt').forEach((o) => o.setAttribute('aria-checked', String(o.dataset.ship === ship)));
    }
    rows.addEventListener('click', (e) => {
      const t = e.target.closest('[data-inc],[data-dec],[data-rm]');
      if (!t) return;
      if (t.dataset.inc) Cart.setQty(t.dataset.inc, 1);
      if (t.dataset.dec) Cart.setQty(t.dataset.dec, -1);
      if (t.dataset.rm) Cart.remove(t.dataset.rm);
    });
    $$('.ship-opt').forEach((o) => o.addEventListener('click', () => { ship = o.dataset.ship; render(); }));
    $('.coupon-form')?.addEventListener('submit', (e) => e.preventDefault());
    $('#recs').innerHTML = ['elie', 'lydie', 'adam', 'alizee'].map(byId).map((r) => `
      <article class="rec" data-product="${r.id}">
        <a class="rec__img" href="${productHref(r.id)}"><img src="${r.img}" alt="${esc(r.nombre)}" loading="lazy"></a>
        <a href="${productHref(r.id)}"><strong>${esc(r.nombre)}</strong></a>
        <div class="rec__foot"><span>${money(r.precio)}</span><button type="button" class="btn-sm" data-add="${r.id}">${ico('plus')}Agregar</button></div>
      </article>`).join('');
    document.addEventListener('cart:change', render);
    render();
  }

  /* ==========================================================================
     WHATSAPP MULTIAGENTE
     ========================================================================== */
  function initWhatsApp() {
    const wa = $('.wa');
    if (!wa) return;
    const panel = $('.wa-panel', wa);
    const launch = $('.wa-launch', wa);
    const bubble = $('.wa-bubble', wa);
    const input = $('#wa-msg', wa);
    const link = (t) => `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(t)}`;
    const greet = bubble.innerHTML;
    let timer;
    function open() {
      wa.classList.add('is-open'); panel.hidden = false; launch.setAttribute('aria-expanded', 'true'); launch.setAttribute('aria-label', 'Cerrar chat de WhatsApp');
      bubble.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
      clearTimeout(timer); timer = setTimeout(() => (bubble.innerHTML = greet), 1100);
    }
    function close() { wa.classList.remove('is-open'); panel.hidden = true; launch.setAttribute('aria-expanded', 'false'); launch.setAttribute('aria-label', 'Abrir chat de WhatsApp'); }
    launch.addEventListener('click', () => (panel.hidden ? open() : close()));
    $$('[data-wa-close]', wa).forEach((b) => b.addEventListener('click', close));
    $('.wa-teaser .open', wa)?.addEventListener('click', open);
    $('.wa-teaser .x', wa)?.addEventListener('click', () => ($('.wa-teaser', wa).hidden = true));
    document.addEventListener('click', (e) => { if (e.target.closest('[data-wa-open]')) { e.preventDefault(); open(); } });
    $$('[data-wa-text]', wa).forEach((a) => (a.href = link(a.dataset.waText)));
    $('.wa-form', wa).addEventListener('submit', (e) => {
      e.preventDefault();
      window.open(link(input.value.trim() || 'Hola Charton, quiero hacer una consulta'), '_blank', 'noopener');
    });
  }

  /* ==========================================================================
     POP-UP DE BIENVENIDA
     data-once="true" en .popup → solo una vez por visitante (localStorage)
     ========================================================================== */
  function initPopup() {
    const pop = $('.popup');
    if (!pop) return;
    const KEY = 'charton_popup_v1';
    const once = pop.dataset.once === 'true';
    const seen = store.get(KEY, false);
    if (once && seen) return;
    const delay = Number(pop.dataset.delay || 1.5) * 1000;
    setTimeout(() => { pop.hidden = false; document.body.style.overflow = 'hidden'; $('#p-mail', pop)?.focus({ preventScroll: true }); }, delay);
    function close() {
      store.set(KEY, true);
      pop.classList.add('is-closing');
      setTimeout(() => { pop.hidden = true; pop.classList.remove('is-closing'); document.body.style.overflow = ''; }, 350);
    }
    $$('[data-p-close]', pop).forEach((b) => b.addEventListener('click', close));
    pop.addEventListener('click', (e) => { if (e.target === pop) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pop.hidden) close(); });
    const form = $('form', pop);
    const mail = $('#p-mail', pop);
    const err = $('.popup__error', pop);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim());
      err.hidden = ok; mail.parentElement.classList.toggle('is-error', !ok);
      if (!ok) return;
      store.set(KEY, true);
      $('#p-email-out', pop).textContent = mail.value.trim();
      $('.popup__form', pop).hidden = true;
      $('.popup__done', pop).hidden = false;
      // Aquí conectar con tu lista de correos (Mailchimp, Brevo, endpoint Laravel, etc.)
    });
    mail.addEventListener('input', () => { err.hidden = true; mail.parentElement.classList.remove('is-error'); });
    $('[data-copy]', pop)?.addEventListener('click', (e) => {
      const b = e.currentTarget;
      navigator.clipboard?.writeText(b.dataset.copy).catch(() => {});
      b.classList.add('is-done'); $('span', b).textContent = 'Copiado';
    });
  }

  /* ==========================================================================
     ANIMACIONES DE SCROLL (GSAP + ScrollTrigger) e indicador lateral
     ========================================================================== */
  function initAnimations() {
    if (!window.gsap || !window.ScrollTrigger) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const g = window.gsap;
    g.registerPlugin(window.ScrollTrigger);
    const trig = (el, start = 'top 82%') => ({ trigger: el, start, once: true });
    const CLEAR = 'transform,opacity,clipPath,visibility';

    $$('section:not([data-noanim]), footer').forEach((sec) => {
      $$('h1, h2', sec).forEach((h) => g.from(h, { y: 46, opacity: 0, clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'power4.out', clearProps: CLEAR, scrollTrigger: trig(h, 'top 88%') }));
      $$('.kicker', sec).forEach((k) => g.from(k, { x: -16, opacity: 0, duration: .7, ease: 'power3.out', clearProps: CLEAR, scrollTrigger: trig(k, 'top 90%') }));
      $$('[data-anim="fade"]', sec).forEach((p) => g.from(p, { y: 24, opacity: 0, duration: .8, delay: .15, ease: 'power3.out', clearProps: CLEAR, scrollTrigger: trig(p, 'top 90%') }));
      $$('[data-anim="stagger"]', sec).forEach((grp) => { const kids = Array.from(grp.children); if (kids.length) g.from(kids, { y: 60, opacity: 0, scale: .96, duration: .9, ease: 'power3.out', stagger: .09, clearProps: CLEAR, scrollTrigger: trig(grp, 'top 85%') }); });
      const trackX = window.matchMedia('(max-width: 700px)').matches ? 0 : 120;
      $$('[data-anim="track"]', sec).forEach((tr) => g.from(Array.from(tr.children).slice(0, 6), { x: trackX, y: trackX ? 0 : 24, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08, clearProps: CLEAR, scrollTrigger: trig(tr, 'top 85%') }));
      $$('[data-anim="reveal"]', sec).forEach((el, i) => g.from(el, { clipPath: 'inset(18% 10% 18% 10% round 8px)', opacity: 0, duration: 1.3, delay: i * .12, ease: 'expo.out', clearProps: CLEAR, scrollTrigger: trig(el, 'top 85%') }));
      $$('[data-anim="parallax"]', sec).forEach((img) => g.fromTo(img, { '--par': '-7%' }, { '--par': '7%', ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
      $$('[data-anim="float"]', sec).forEach((el) => g.fromTo(el, { '--fy': '40px' }, { '--fy': '-40px', ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
    });
    const hero = $('.hero');
    if (hero) g.to(hero, { '--hy': '18%', '--ho': .35, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    window.addEventListener('load', () => window.ScrollTrigger.refresh());
  }

  function initRail() {
    const secs = $$('[data-nav-label]');
    if (secs.length < 2) return;
    const ICONS = {
      'Inicio': 'M7 9a5 5 0 0 1 10 0v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zM10 9V6a2 2 0 0 1 4 0v3M9.5 14h5v4h-5z',
      'Colecciones': 'M5 9h14l-1.4 11H6.4zM9 9a3 3 0 0 1 6 0M9 13h6',
      'Más vendidos': 'M4 8h16v11H4zM9 8V5h6v3M4 13h16M11 13v2h2v-2',
      'Ofertas': 'M3 11c3-1 6-1.5 9-1.5s6 .5 9 1.5M6 10.5v4a4 4 0 0 0 4 4h4a4 4 0 0 0 4-4v-4M11 14h2',
      'Reseñas': 'M4 10h16v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4M9 6V4.5h6V6',
      'Blog': 'M5 9h14v10H5zM9 9V6h6v3M5 13h14',
      'Nosotros': 'M7 6h10v14H7zM10 6V3h4v3M10.5 10v6M13.5 10v6M9 20v1.5M15 20v1.5',
      'Contacto': 'M7 9a5 5 0 0 1 10 0v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zM10 9V6a2 2 0 0 1 4 0v3M7 13h10'
    };
    const rail = document.createElement('nav');
    rail.className = 'rail';
    rail.setAttribute('aria-label', 'Progreso de la página');
    rail.innerHTML = '<span class="rail__pc">00%</span><div class="rail__list"><span class="rail__track"><span class="rail__fill"></span></span></div>';
    const list = $('.rail__list', rail);
    const btns = secs.map((sec) => {
      const lab = sec.dataset.navLabel;
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Ir a ' + lab);
      b.innerHTML = `<span class="rail__ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[lab] || ICONS.Inicio}"></path></svg></span><span class="rail__lb">${esc(lab)}</span>`;
      b.addEventListener('click', () => window.scrollTo({ top: sec.getBoundingClientRect().top + window.scrollY - 140, behavior: 'smooth' }));
      list.appendChild(b);
      return b;
    });
    document.body.appendChild(rail);
    const pc = $('.rail__pc', rail), fill = $('.rail__fill', rail);
    function update() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1;
      pc.textContent = String(Math.round(p * 100)).padStart(2, '0') + '%';
      fill.style.transform = `scaleY(${p})`;
      rail.classList.toggle('is-on', window.scrollY > 160);
      let act = -1; const mid = window.innerHeight * 0.45;
      secs.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) act = i; });
      btns.forEach((b, i) => { b.classList.toggle('is-active', i === act); b.classList.toggle('is-past', i < act); });
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ==========================================================================
     FICHA DE PRODUCTO (producto.html?id=)
     ========================================================================== */
  function initProduct() {
    const root = $('#pdp');
    if (!root) return;
    const id = new URLSearchParams(location.search).get('id');
    const p = byId(id);
    const crumbs = $('#pdp-crumbs');
    const more = $('#pdp-more');
    const chev = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"></path></svg>';
    if (!p) {
      document.title = 'Producto no encontrado | Charton Perú';
      crumbs.innerHTML = `<a href="index.html">Inicio</a>${chev}<a href="catalogo.html">Catálogo</a>`;
      root.innerHTML = `<div class="pdp-empty"><h1>No encontramos ese producto</h1><p>El enlace no corresponde a un modelo del catálogo.</p><a class="btn btn--rojo" href="catalogo.html">Ir al catálogo</a></div>`;
      return;
    }
    const genero = { hombre: 'Hombre', mujer: 'Mujer', unisex: 'Unisex' }[p.genero] || p.genero;
    const cat = { mochilas: 'Mochilas', bolsos: 'Bolsos', viaje: 'Viaje', laptop: 'Porta laptop' }[p.cat] || p.cat;
    const catalog = p.genero === 'hombre' ? 'catalogo.html?g=hombre' : p.genero === 'mujer' ? 'catalogo.html?g=mujer' : 'catalogo.html';
    const cut = p.id === 'elie';
    const src = cut ? 'assets/img/mochila-elie.png' : p.img;
    const msg = encodeURIComponent('Hola, quiero información de ' + p.nombre + ' (' + money(p.precio) + ').');
    document.title = p.nombre + ' | Charton Perú';
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', p.nombre + '. ' + p.desc);
    crumbs.innerHTML = `<a href="index.html">Inicio</a>${chev}<a href="${catalog}">Catálogo</a>${chev}<strong>${esc(p.nombre)}</strong>`;
    root.innerHTML = `
      <div class="pdp">
        <div class="pdp__stage">
          ${p.tag ? `<span class="badge ${p.tag === 'Oferta' ? 'badge--oferta' : p.tag === 'Nuevo' ? 'badge--nuevo' : 'badge--top'}">${esc(p.tag)}</span>` : ''}
          <img class="${cut ? 'is-cut' : ''}" src="${src}" alt="${esc(p.nombre)}">
        </div>
        <div class="pdp__info">
          <span class="pdp__type">${esc(p.tipo)}</span>
          <h1 class="pdp__title">${esc(p.nombre)}</h1>
          <span class="pdp__price">${money(p.precio)}</span>
          <p class="pdp__desc">${esc(p.desc)}</p>
          <span class="pdp__color"><span class="swatch" style="background:${p.hex}"></span>${esc(p.color)}</span>
          <div class="pdp__actions">
            <button type="button" class="btn btn--rojo btn--lg pdp-add" data-add="${p.id}">${ico('bag')}<span>Agregar al carrito</span></button>
            <a class="btn btn--outline btn--lg" target="_blank" rel="noopener" href="https://wa.me/${D.whatsapp}?text=${msg}">Consultar por WhatsApp</a>
          </div>
          <dl class="pdp__facts">
            <div><dt>Tipo</dt><dd>${esc(p.tipo)}</dd></div>
            <div><dt>Para</dt><dd>${esc(genero)}</dd></div>
            <div><dt>Línea</dt><dd>${esc(cat)}</dd></div>
            <div><dt>Color</dt><dd>${esc(p.color)}</dd></div>
          </dl>
        </div>
      </div>`;
    const related = D.productos
      .filter((x) => x.id !== p.id)
      .map((x) => ({ x, s: (x.cat === p.cat ? 2 : 0) + (x.genero === p.genero ? 1 : 0) }))
      .sort((a, b) => b.s - a.s)
      .slice(0, 4)
      .map((o) => o.x);
    $('#pdp-grid').innerHTML = related.map(productCard).join('');
    more.hidden = false;
  }

  /* ---------- Inicio ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    initHeader();
    initHero();
    initCarousel();
    initCatalog();
    initProduct();
    initBlog();
    initTimeline();
    initReviews();
    initCartPage();
    initWhatsApp();
    initPopup();
    initAnimations();
    initRail();
  });
})();
