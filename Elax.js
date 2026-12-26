/**
 * moustache — Virtual Clothing Rail Interaction Engine
 * Features:
 *  - Physics-based rail scrolling/dragging with inertia & pendulum garment sway
 *  - Hover parting & studio hang-tag reveal
 *  - Category filtering & live rail position scrubber
 *  - 3D Front <-> Technical Spec Blueprint flip modal with dynamic size diagrams & zoom
 *  - Persistent shopping bag drawer with currency conversion, promo codes & demo checkout
 */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
   * State
   * --------------------------------------------------------------------- */
  const STORAGE_KEY = 'moustache_bag_v2';

  const state = {
    currency: 'MAD',
    filter: 'all',
    activeIndex: 0,
    modalProductId: null,
    modalSide: 'front',
    selectedSize: 'M',
    zoomed: false,
    drawerMode: 'bag', // 'bag' | 'checkout' | 'done'
    lastOrder: null,
    promo: null,
    bag: loadBag()
  };

  /* ------------------------------------------------------------------------
   * Physics Rail Variables
   * --------------------------------------------------------------------- */
  const rail = {
    x: 0,
    targetX: 0,
    velocity: 0,
    minX: 0,
    maxX: 0,
    isDragging: false,
    dragStartX: 0,
    dragStartRailX: 0,
    dragMoved: 0,
    lastPointerX: 0,
    lastPointerTime: 0,
    swayAngle: 0,
    swayVelocity: 0,
    hoveredIdx: -1
  };

  const slotStates = NORV_PRODUCTS.map(() => ({
    angle: 0,
    vel: 0,
    offsetX: 0,
    targetOffsetX: 0
  }));

  /* ------------------------------------------------------------------------
   * DOM References
   * --------------------------------------------------------------------- */
  const el = {
    railStage: document.getElementById('rail-stage'),
    railTrack: document.getElementById('rail-track'),
    railBackdrop: document.getElementById('rail-backdrop-type'),
    railPrev: document.getElementById('rail-prev-btn'),
    railNext: document.getElementById('rail-next-btn'),
    scrubberTrack: document.getElementById('scrubber-track'),
    scrubberFill: document.getElementById('scrubber-fill'),
    scrubberThumb: document.getElementById('scrubber-thumb'),
    scrubberCurrent: document.getElementById('scrubber-current'),
    scrubberName: document.getElementById('scrubber-active-name'),
    filterBar: document.getElementById('filter-bar'),
    currencySwitch: document.getElementById('currency-switch'),
    lookbookGrid: document.getElementById('lookbook-grid'),
    archiveTbody: document.getElementById('archive-tbody'),
    // Modal
    inspectModal: document.getElementById('inspect-modal'),
    inspectClose: document.getElementById('inspect-close-btn'),
    flipScene: document.getElementById('flip-scene'),
    flipCard: document.getElementById('flip-card'),
    viewFrontBtn: document.getElementById('view-front-btn'),
    viewBackBtn: document.getElementById('view-back-btn'),
    flipActionBtn: document.getElementById('flip-action-btn'),
    zoomToggleBtn: document.getElementById('zoom-toggle-btn'),
    zoomLabel: document.getElementById('zoom-label'),
    inspectImgWrap: document.getElementById('inspect-img-wrap'),
    inspectImg: document.getElementById('inspect-img'),
    stageIndex: document.getElementById('stage-index'),
    modalPrev: document.getElementById('modal-prev-btn'),
    modalNext: document.getElementById('modal-next-btn'),
    detailCategory: document.getElementById('detail-category'),
    detailEdition: document.getElementById('detail-edition'),
    detailTitle: document.getElementById('detail-title'),
    detailPrice: document.getElementById('detail-price'),
    detailStock: document.getElementById('detail-stock'),
    detailDesc: document.getElementById('detail-desc'),
    detailColorName: document.getElementById('detail-color-name'),
    detailColorDot: document.getElementById('detail-color-dot'),
    detailGsm: document.getElementById('detail-gsm'),
    sizeGrid: document.getElementById('size-grid'),
    modalAddBagBtn: document.getElementById('modal-add-bag-btn'),
    addBtnPrice: document.getElementById('add-btn-price'),
    detailHighlights: document.getElementById('detail-highlights'),
    detailSpecs: document.getElementById('detail-specs'),
    // Spec plate
    plateTitle: document.getElementById('plate-title'),
    plateSizeBadge: document.getElementById('plate-size-badge'),
    blueprintWrap: document.getElementById('blueprint-svg-wrap'),
    macroSwatchImg: document.getElementById('macro-swatch-img'),
    macroSwatchLabel: document.getElementById('macro-swatch-label'),
    careLabelCard: document.getElementById('care-label-card'),
    plateDimsRow: document.getElementById('plate-dims-row'),
    // Size Guide
    openSizeGuideBtn: document.getElementById('open-size-guide-btn'),
    sizeGuideModal: document.getElementById('size-guide-modal'),
    sgCloseBtn: document.getElementById('sg-close-btn'),
    sgSubtitle: document.getElementById('sg-subtitle'),
    sgTbody: document.getElementById('sg-tbody'),
    // Bag Drawer
    openBagBtn: document.getElementById('open-bag-btn'),
    bagCount: document.getElementById('bag-count'),
    bagOverlay: document.getElementById('bag-overlay'),
    bagDrawer: document.getElementById('bag-drawer'),
    bagCloseBtn: document.getElementById('bag-close-btn'),
    drawerTitle: document.getElementById('drawer-title'),
    shippingWrap: document.getElementById('shipping-progress-wrap'),
    shippingText: document.getElementById('shipping-progress-text'),
    shippingFill: document.getElementById('shipping-bar-fill'),
    drawerBody: document.getElementById('drawer-body'),
    drawerFoot: document.getElementById('drawer-foot'),
    // Toast
    toast: document.getElementById('toast')
  };

  let slotEls = [];
  let toastTimer = null;

  /* ------------------------------------------------------------------------
   * Utilities
   * --------------------------------------------------------------------- */
  function loadBag() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveBag() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.bag));
    } catch {
      // ignore quota errors
    }
  }

  function formatPrice(madAmount) {
    const cur = BRAND_CONFIG.currencies[state.currency];
    const converted = Math.round(madAmount * cur.rate);
    const numStr = converted.toLocaleString('en-US');
    return cur.position === 'before' ? `${cur.symbol}${numStr}` : `${numStr} ${cur.symbol}`;
  }

  function getProduct(id) {
    return NORV_PRODUCTS.find((p) => p.id === id);
  }

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2500);
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  /* ------------------------------------------------------------------------
   * Render: Hanging Clothing Rail
   * --------------------------------------------------------------------- */
  function renderRail() {
    el.railTrack.innerHTML = NORV_PRODUCTS.map(
      (p, idx) => `
      <div class="garment-slot" data-index="${idx}" data-id="${p.id}" data-filter="${p.filterKey}">
        <button class="garment-hit" type="button" aria-label="Inspect ${p.name} in ${p.colorway}">
          <span class="hook-clasp" aria-hidden="true"></span>
          <div class="garment-media">
            <img src="${p.image}" alt="${p.name} — ${p.colorway}" loading="eager" draggable="false" />
          </div>
          <div class="garment-tag">
            <div class="tag-row">
              <span class="tag-index">${p.index} / ${NORV_PRODUCTS.length}</span>
              <span class="tag-price" data-price-mad="${p.priceMAD}">${formatPrice(p.priceMAD)}</span>
            </div>
            <div class="tag-name">${p.name}</div>
            <div class="tag-meta">
              <span>${p.colorway} · ${p.gsm}</span>
              <span class="tag-inspect">Inspect ↗</span>
            </div>
          </div>
        </button>
      </div>`
    ).join('');

    slotEls = Array.from(el.railTrack.querySelectorAll('.garment-slot'));

    slotEls.forEach((slotEl, idx) => {
      const btn = slotEl.querySelector('.garment-hit');

      slotEl.addEventListener('pointerenter', () => {
        if (rail.isDragging) return;
        rail.hoveredIdx = idx;
        slotEl.classList.add('is-hovered');
        // Gentle pendulum kick when brushing past a garment
        slotStates[idx].vel += (Math.random() > 0.5 ? 1 : -1) * 0.42;
        updateHoverParting();
      });

      slotEl.addEventListener('pointerleave', () => {
        slotEl.classList.remove('is-hovered');
        if (rail.hoveredIdx === idx) {
          rail.hoveredIdx = -1;
          updateHoverParting();
        }
      });

      btn.addEventListener('click', (e) => {
        if (rail.dragMoved > 7) {
          e.preventDefault();
          return;
        }
        const id = slotEl.dataset.id;
        openInspectModal(id);
      });
    });

    computeRailBounds();
    // Start centered slightly into the collection showing garments 1–4 nicely
    rail.x = rail.targetX = 0;
    updateScrubberUI();
  }

  function updateHoverParting() {
    slotStates.forEach((st, i) => {
      if (rail.hoveredIdx === -1) {
        st.targetOffsetX = 0;
      } else if (i === rail.hoveredIdx) {
        st.targetOffsetX = 0;
      } else if (i < rail.hoveredIdx) {
        st.targetOffsetX = -18 / Math.max(1, rail.hoveredIdx - i);
      } else {
        st.targetOffsetX = 18 / Math.max(1, i - rail.hoveredIdx);
      }
    });
  }

  function computeRailBounds() {
    const stageW = el.railStage.clientWidth || window.innerWidth;
    const trackW = el.railTrack.scrollWidth;
    rail.maxX = 0;
    rail.minX = Math.min(0, stageW - trackW);
    rail.targetX = clamp(rail.targetX, rail.minX, rail.maxX);
    rail.x = clamp(rail.x, rail.minX, rail.maxX);
  }

  function slideToIndex(index) {
    const idx = clamp(index, 0, slotEls.length - 1);
    const slot = slotEls[idx];
    if (!slot) return;
    const stageW = el.railStage.clientWidth;
    const targetCenter = slot.offsetLeft + slot.offsetWidth / 2;
    rail.targetX = clamp(stageW / 2 - targetCenter, rail.minX, rail.maxX);
  }

  function updateScrubberUI() {
    const span = Math.abs(rail.minX - rail.maxX);
    const pct = span > 0 ? clamp((rail.maxX - rail.x) / span, 0, 1) : 0;
    el.scrubberFill.style.width = `${pct * 100}%`;
    el.scrubberThumb.style.left = `${pct * 100}%`;
    el.scrubberTrack.setAttribute('aria-valuenow', String(Math.round(pct * 100)));

    // Find closest garment to viewport center
    const stageCenter = el.railStage.clientWidth / 2 - rail.x;
    let closestIdx = 0;
    let minDist = Infinity;
    slotEls.forEach((slot, i) => {
      const c = slot.offsetLeft + slot.offsetWidth / 2;
      const d = Math.abs(c - stageCenter);
      if (d < minDist) {
        minDist = d;
        closestIdx = i;
      }
    });

    if (closestIdx !== state.activeIndex) {
      state.activeIndex = closestIdx;
    }
    const p = NORV_PRODUCTS[state.activeIndex];
    el.scrubberCurrent.textContent = `${p.index} / ${NORV_PRODUCTS.length}`;
    el.scrubberName.textContent = p.name;

    slotEls.forEach((s, i) => s.classList.toggle('is-active', i === state.activeIndex));

    el.railPrev.disabled = rail.targetX >= -2;
    el.railNext.disabled = rail.targetX <= rail.minX + 2;
  }

  /* ------------------------------------------------------------------------
   * Animation Loop: Rail Inertia + Pendulum Garment Sway + Parallax
   * --------------------------------------------------------------------- */
  let lastFrameTime = performance.now();

  function tick(now) {
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    const prevX = rail.x;

    if (!rail.isDragging) {
      // Smooth spring lerp towards targetX
      rail.x += (rail.targetX - rail.x) * Math.min(1, dt * 8.5);
    } else {
      rail.x = rail.targetX;
    }

    const vx = (rail.x - prevX) / Math.max(dt, 0.001); // px/sec

    // Apply track transform
    el.railTrack.style.transform = `translate3d(${rail.x.toFixed(2)}px, 0, 0)`;

    // Subtle opposite parallax on editorial background typography
    const parallax = rail.x * 0.22;
    el.railBackdrop.style.transform = `translate3d(${parallax.toFixed(1)}px, -48%, 0)`;

    // Pendulum physics per garment with slight index phase lag
    const stiffness = 36;
    const damping = 5.4;
    const maxTilt = 12.5;

    for (let i = 0; i < slotEls.length; i++) {
      const st = slotStates[i];
      // Rail dragging right -> bottoms lag slightly left (positive rotation)
      const lagFactor = 0.0042 + (i % 3) * 0.0007;
      const force = clamp(-vx * lagFactor, -maxTilt * 1.4, maxTilt * 1.4);

      const accel = (force - st.angle) * stiffness - st.vel * damping;
      st.vel += accel * dt;
      st.angle += st.vel * dt;
      st.angle = clamp(st.angle, -maxTilt, maxTilt);

      // Smooth parting offset when neighboring hanger is hovered
      st.offsetX += (st.targetOffsetX - st.offsetX) * Math.min(1, dt * 10);

      slotEls[i].style.transform = `translate3d(${st.offsetX.toFixed(2)}px, 0, 0) rotate(${st.angle.toFixed(2)}deg)`;
    }

    updateScrubberUI();
    requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------
   * Rail Pointer / Wheel / Scrubber Listeners
   * --------------------------------------------------------------------- */
  function bindRailControls() {
    el.railStage.addEventListener('pointerdown', (e) => {
      // Ignore clicks on floating nav arrows
      if (e.target.closest('.rail-arrow')) return;
      rail.isDragging = true;
      rail.dragStartX = e.clientX;
      rail.dragStartRailX = rail.targetX;
      rail.dragMoved = 0;
      rail.lastPointerX = e.clientX;
      rail.lastPointerTime = performance.now();
      rail.velocity = 0;
      el.railStage.classList.add('dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!rail.isDragging) return;
      const dx = e.clientX - rail.dragStartX;
      rail.dragMoved = Math.max(rail.dragMoved, Math.abs(dx));

      const rawTarget = rail.dragStartRailX + dx;
      // Elastic resistance past ends
      if (rawTarget > rail.maxX) {
        rail.targetX = rail.maxX + (rawTarget - rail.maxX) * 0.2;
      } else if (rawTarget < rail.minX) {
        rail.targetX = rail.minX + (rawTarget - rail.minX) * 0.2;
      } else {
        rail.targetX = rawTarget;
      }

      const now = performance.now();
      const dt = Math.max(8, now - rail.lastPointerTime);
      rail.velocity = (e.clientX - rail.lastPointerX) / dt; // px/ms
      rail.lastPointerX = e.clientX;
      rail.lastPointerTime = now;
    });

    window.addEventListener('pointerup', () => {
      if (!rail.isDragging) return;
      rail.isDragging = false;
      el.railStage.classList.remove('dragging');
      // Momentum glide release
      const projected = rail.targetX + rail.velocity * 260;
      rail.targetX = clamp(projected, rail.minX, rail.maxX);
    });

    // Horizontal trackpad wheel or Shift+Wheel moves the rail smoothly without hijacking vertical scroll
    el.railStage.addEventListener(
      'wheel',
      (e) => {
        const horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY);
        if (horiz || e.shiftKey) {
          e.preventDefault();
          const delta = horiz ? e.deltaX : e.deltaY;
          rail.targetX = clamp(rail.targetX - delta * 1.15, rail.minX, rail.maxX);
        }
      },
      { passive: false }
    );

    // Floating arrow buttons
    el.railPrev.addEventListener('click', () => {
      const step = (slotEls[0]?.offsetWidth || 280) + 48;
      rail.targetX = clamp(rail.targetX + step, rail.minX, rail.maxX);
    });
    el.railNext.addEventListener('click', () => {
      const step = (slotEls[0]?.offsetWidth || 280) + 48;
      rail.targetX = clamp(rail.targetX - step, rail.minX, rail.maxX);
    });

    // Scrubber bar dragging
    let scrubbing = false;
    function scrubTo(clientX) {
      const rect = el.scrubberTrack.getBoundingClientRect();
      const pct = clamp((clientX - rect.left) / rect.width, 0, 1);
      rail.targetX = rail.maxX - pct * (rail.maxX - rail.minX);
    }
    el.scrubberTrack.addEventListener('pointerdown', (e) => {
      scrubbing = true;
      el.scrubberTrack.setPointerCapture(e.pointerId);
      scrubTo(e.clientX);
    });
    el.scrubberTrack.addEventListener('pointermove', (e) => {
      if (scrubbing) scrubTo(e.clientX);
    });
    el.scrubberTrack.addEventListener('pointerup', () => {
      scrubbing = false;
    });

    window.addEventListener('resize', () => {
      computeRailBounds();
    });
  }

  /* ------------------------------------------------------------------------
   * Render: Lookbook Grid & Archive Table
   * --------------------------------------------------------------------- */
  function renderLookbook() {
    // 14 pieces, first one featured (15 cells in a 3-col grid)
    const lookbookOrder = NORV_PRODUCTS.map((p, i) => ({ id: p.id, featured: i === 0 }));

    el.lookbookGrid.innerHTML = lookbookOrder
      .map(({ id, featured }) => {
        const p = getProduct(id);
        return `
      <article class="look-card reveal ${featured ? 'featured' : ''}" data-open-id="${p.id}" tabindex="0" role="button" aria-label="Open ${p.name}">
        <div class="look-card-media">
          <span class="look-badge">${p.index} · ${p.gsm}</span>
          <img src="${p.image}" alt="${p.name} in ${p.colorway}" loading="eager" />
        </div>
        <div class="look-card-body">
          <div class="look-card-top">
            <span>${p.category}</span>
            <span>${p.colorway}</span>
          </div>
          <h3 class="look-card-name">${p.name}</h3>
          <p class="look-card-desc">${p.description}</p>
          <div class="look-card-foot">
            <span class="look-card-price" data-price-mad="${p.priceMAD}">${formatPrice(p.priceMAD)}</span>
            <span class="look-card-cta">Inspect Piece ↗</span>
          </div>
        </div>
      </article>`;
      })
      .join('');

    el.lookbookGrid.querySelectorAll('.look-card').forEach((card) => {
      card.addEventListener('click', () => openInspectModal(card.dataset.openId));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openInspectModal(card.dataset.openId);
        }
      });
    });
  }

  function renderArchive() {
    el.archiveTbody.innerHTML = NORV_PRODUCTS.map(
      (p) => `
      <tr class="archive-row" data-open-id="${p.id}">
        <td class="mono-cell">${p.index}</td>
        <td>
          <div style="display:flex; align-items:center; gap:14px;">
            <div class="archive-thumb"><img src="${p.image}" alt="" loading="eager" /></div>
            <div>
              <div style="font-family:var(--font-display); font-weight:500;">${p.name}</div>
              <div class="mono-cell" style="font-size:10px; margin-top:2px;">
                <span class="swatch-dot" style="background:${p.colorHex};"></span>${p.colorway}
              </div>
            </div>
          </div>
        </td>
        <td class="mono-cell archive-hide-sm">${p.category}</td>
        <td class="mono-cell archive-hide-sm">${p.gsm}</td>
        <td class="mono-cell archive-hide-sm">${p.origin}</td>
        <td class="mono-cell" style="color:var(--ink); font-weight:500;" data-price-mad="${p.priceMAD}">${formatPrice(p.priceMAD)}</td>
        <td>
          <button class="quick-add-btn" type="button" data-quick-add="${p.id}">+ Bag (M)</button>
        </td>
      </tr>`
    ).join('');

    el.archiveTbody.querySelectorAll('.archive-row').forEach((row) => {
      row.addEventListener('click', (e) => {
        const qa = e.target.closest('[data-quick-add]');
        if (qa) {
          e.stopPropagation();
          addToBag(qa.dataset.quickAdd, 'M', true);
          return;
        }
        openInspectModal(row.dataset.openId);
      });
    });
  }

  /* ------------------------------------------------------------------------
   * Dynamic SVG Garment Measurement Blueprint (Back Face of 3D Flip Card)
   * --------------------------------------------------------------------- */
  function buildBlueprintSVG(type, dims) {
    const shapes = {
      pants: `
        <path d="M108 40 L172 40 L190 214 L150 214 L140 100 L130 214 L90 214 Z" fill="#FAF8F4" stroke="#141413" stroke-width="1.6"/>
        <line x1="107" y1="54" x2="173" y2="54" stroke="#141413" stroke-width="1.1"/>
      `,
      coat: `
        <path d="M110 44 L88 58 L64 140 L82 144 L96 86 L96 220 L184 220 L184 86 L198 144 L216 140 L192 58 L170 44 L154 54 L126 54 Z" fill="#FAF8F4" stroke="#141413" stroke-width="1.6"/>
        <path d="M120 46 Q140 66 160 46" fill="none" stroke="#141413" stroke-width="1.2"/>
        <line x1="140" y1="58" x2="140" y2="220" stroke="#141413" stroke-width="0.9" stroke-dasharray="3 3"/>
      `,
      hoodie: `
        <path d="M114 34 Q140 18 166 34 L172 52 L200 68 L216 156 L196 162 L184 102 L184 202 L96 202 L96 102 L84 162 L64 156 L80 68 L108 52 Z" fill="#FAF8F4" stroke="#141413" stroke-width="1.6"/>
        <path d="M116 52 Q140 74 164 52" fill="none" stroke="#141413" stroke-width="1.2"/>
        <path d="M114 154 L166 154 L172 184 L108 184 Z" fill="none" stroke="#141413" stroke-width="1.1"/>
      `,
      tee: `
        <path d="M112 46 L80 60 L56 114 L84 126 L96 98 L96 206 L184 206 L184 98 L196 126 L224 114 L200 60 L168 46 Q140 64 112 46 Z" fill="#FAF8F4" stroke="#141413" stroke-width="1.6"/>
        <path d="M112 46 Q140 72 168 46" fill="none" stroke="#141413" stroke-width="1.2"/>
      `,
      knit: `
        <path d="M118 38 L162 38 L168 54 L198 66 L216 160 L196 166 L184 102 L184 202 L96 202 L96 102 L84 166 L64 160 L82 66 L112 54 Z" fill="#FAF8F4" stroke="#141413" stroke-width="1.6"/>
        <line x1="140" y1="38" x2="140" y2="98" stroke="#141413" stroke-width="1.5"/>
      `,
      overshirt: `
        <path d="M114 40 L140 52 L166 40 L196 58 L216 162 L196 168 L184 100 L184 208 L96 208 L96 100 L84 168 L64 162 L84 58 Z" fill="#FAF8F4" stroke="#141413" stroke-width="1.6"/>
        <rect x="106" y="94" width="24" height="28" fill="none" stroke="#141413" stroke-width="1.1"/>
        <rect x="150" y="94" width="24" height="28" fill="none" stroke="#141413" stroke-width="1.1"/>
        <line x1="140" y1="52" x2="140" y2="208" stroke="#141413" stroke-width="1"/>
      `,
      jacket: `
        <path d="M114 44 L140 56 L166 44 L198 60 L216 158 L196 164 L184 102 L184 192 L96 192 L96 102 L84 164 L64 158 L82 60 Z" fill="#FAF8F4" stroke="#141413" stroke-width="1.6"/>
        <line x1="140" y1="56" x2="140" y2="192" stroke="#141413" stroke-width="1.4"/>
        <line x1="96" y1="182" x2="184" y2="182" stroke="#141413" stroke-width="1"/>
      `
    };

    const yChest = type === 'coat' ? 118 : 122;
    const yLenBottom = type === 'coat' ? 220 : type === 'pants' ? 214 : type === 'overshirt' ? 208 : type === 'tee' ? 206 : type === 'jacket' ? 192 : 202;
    const yLenMid = (48 + yLenBottom) / 2;

    return `
      <svg viewBox="0 0 280 246" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Blueprint diagram">
        ${shapes[type] || shapes.jacket}
        <!-- A: Chest width -->
        <line x1="98" y1="${yChest}" x2="182" y2="${yChest}" stroke="#8B4A2B" stroke-width="1.1" stroke-dasharray="3 2"/>
        <circle cx="98" cy="${yChest}" r="2.2" fill="#8B4A2B"/>
        <circle cx="182" cy="${yChest}" r="2.2" fill="#8B4A2B"/>
        <rect x="111" y="${yChest - 9}" width="58" height="18" rx="2" fill="#FAF8F4" stroke="#8B4A2B" stroke-width="0.6"/>
        <text x="140" y="${yChest + 3}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="500" fill="#8B4A2B">A · ${dims.chest}cm</text>

        <!-- B: Body length (right margin with pill cutout) -->
        <line x1="248" y1="48" x2="248" y2="${yLenBottom}" stroke="#141413" stroke-width="1"/>
        <line x1="242" y1="48" x2="254" y2="48" stroke="#141413" stroke-width="1"/>
        <line x1="242" y1="${yLenBottom}" x2="254" y2="${yLenBottom}" stroke="#141413" stroke-width="1"/>
        <rect x="234" y="${yLenMid - 28}" width="28" height="56" rx="2" fill="#F4F1EB"/>
        <text x="251" y="${yLenMid}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="500" fill="#141413" transform="rotate(-90 248 ${yLenMid})">B · ${dims.length}cm</text>

        <!-- C: Shoulder (top) -->
        <line x1="88" y1="22" x2="192" y2="22" stroke="#5D5A54" stroke-width="0.9"/>
        <line x1="88" y1="18" x2="88" y2="26" stroke="#5D5A54" stroke-width="0.9"/>
        <line x1="192" y1="18" x2="192" y2="26" stroke="#5D5A54" stroke-width="0.9"/>
        <rect x="111" y="6" width="58" height="14" rx="2" fill="#F4F1EB"/>
        <text x="140" y="16" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#5D5A54">C · ${dims.shoulder}cm</text>

        <!-- D: Sleeve (clean left margin outside sleeve) -->
        <line x1="36" y1="74" x2="36" y2="156" stroke="#5D5A54" stroke-width="0.9" stroke-dasharray="2 2"/>
        <rect x="8" y="106" width="50" height="18" rx="2" fill="#F4F1EB" stroke="rgba(20,20,19,0.22)" stroke-width="0.6"/>
        <text x="33" y="118" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#5D5A54">D · ${dims.sleeve}</text>
      </svg>`;
  }

  /* ------------------------------------------------------------------------
   * Garment Inspection Modal (3D Flip + Zoom Loupe + Size Switch)
   * --------------------------------------------------------------------- */
  function openInspectModal(productId) {
    const p = getProduct(productId);
    if (!p) return;

    state.modalProductId = productId;
    state.modalSide = 'front';
    state.zoomed = false;

    populateInspectModal(p);
    el.inspectModal.classList.add('open');
    document.body.classList.add('modal-open');
    updateFlipUI();
    updateZoomUI();
  }

  function closeInspectModal() {
    el.inspectModal.classList.remove('open');
    document.body.classList.remove('modal-open');
    state.modalProductId = null;
    state.zoomed = false;
    updateZoomUI();
  }

  function populateInspectModal(p) {
    el.stageIndex.textContent = `${p.index} / ${NORV_PRODUCTS.length}`;
    el.inspectImg.src = p.image;
    el.inspectImg.alt = `${p.name} — ${p.colorway}`;

    el.detailCategory.textContent = p.category;
    el.detailEdition.textContent = p.edition;
    el.detailTitle.textContent = p.name;
    el.detailPrice.textContent = formatPrice(p.priceMAD);
    el.addBtnPrice.textContent = formatPrice(p.priceMAD);

    el.detailStock.textContent = p.stockLeft <= 8 ? `Only ${p.stockLeft} left` : `${p.stockLeft} in stock`;
    el.detailStock.classList.toggle('healthy', p.stockLeft > 8);

    el.detailDesc.textContent = p.description;
    el.detailColorName.textContent = p.colorway;
    el.detailColorDot.style.background = p.colorHex;
    el.detailGsm.textContent = p.gsm;

    el.detailHighlights.innerHTML = p.highlights.map((h) => `<li>${h}</li>`).join('');
    el.detailSpecs.innerHTML = `
      <div class="spec-row"><span class="spec-key">Fabric</span><span class="spec-val">${p.fabric}</span></div>
      <div class="spec-row"><span class="spec-key">Origin</span><span class="spec-val">${p.origin}</span></div>
      <div class="spec-row"><span class="spec-key">Fit</span><span class="spec-val">${p.fit}</span></div>
      <div class="spec-row"><span class="spec-key">Care</span><span class="spec-val">${p.care}</span></div>
    `;

    // Sync size buttons
    el.sizeGrid.querySelectorAll('.size-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.size === state.selectedSize);
    });

    updateSpecPlate(p);
  }

  function dimLabels(p) {
    return p.silhouetteType === 'pants' ? ['Waist', 'Length', 'Hip', 'Inseam'] : ['Chest', 'Length', 'Shoulder', 'Sleeve'];
  }

  function updateSpecPlate(p) {
    const dims = p.measurements[state.selectedSize];
    const L = dimLabels(p);
    el.plateTitle.textContent = `Pattern Blueprint · Piece ${p.index}`;
    el.plateSizeBadge.textContent = `SIZE ${state.selectedSize}`;
    el.blueprintWrap.innerHTML = buildBlueprintSVG(p.silhouetteType, dims);
    el.macroSwatchImg.src = p.swatch;
    el.macroSwatchLabel.textContent = `${p.gsm} Macro`;
    el.careLabelCard.innerHTML = `
      <strong>moustache · AIN CHOCK</strong>
      ${p.fabric}<br />
      ${p.origin}<br />
      ${p.care}
    `;
    el.plateDimsRow.innerHTML = `
      <div class="dim-cell"><div class="dim-val">${dims.chest} cm</div><div class="dim-key">A · ${L[0]}</div></div>
      <div class="dim-cell"><div class="dim-val">${dims.length} cm</div><div class="dim-key">B · ${L[1]}</div></div>
      <div class="dim-cell"><div class="dim-val">${dims.shoulder} cm</div><div class="dim-key">C · ${L[2]}</div></div>
      <div class="dim-cell"><div class="dim-val">${dims.sleeve} cm</div><div class="dim-key">D · ${L[3]}</div></div>
    `;
  }

  function setModalSide(side) {
    state.modalSide = side;
    if (side === 'back' && state.zoomed) {
      state.zoomed = false;
      updateZoomUI();
    }
    updateFlipUI();
  }

  function updateFlipUI() {
    const isBack = state.modalSide === 'back';
    el.flipCard.classList.toggle('is-flipped', isBack);
    el.viewFrontBtn.classList.toggle('active', !isBack);
    el.viewBackBtn.classList.toggle('active', isBack);
  }

  function updateZoomUI() {
    el.inspectImgWrap.classList.toggle('zoomed', state.zoomed);
    el.zoomToggleBtn.classList.toggle('active', state.zoomed);
    el.zoomLabel.textContent = state.zoomed ? 'Reset Zoom' : 'Zoom 1.8×';
    if (!state.zoomed) {
      el.inspectImg.style.transform = 'scale(1)';
      el.inspectImg.style.transformOrigin = 'center center';
    }
  }

  function stepModalProduct(dir) {
    const idx = NORV_PRODUCTS.findIndex((p) => p.id === state.modalProductId);
    if (idx === -1) return;
    const nextIdx = (idx + dir + NORV_PRODUCTS.length) % NORV_PRODUCTS.length;
    state.zoomed = false;
    updateZoomUI();
    state.modalProductId = NORV_PRODUCTS[nextIdx].id;
    populateInspectModal(NORV_PRODUCTS[nextIdx]);
    slideToIndex(nextIdx);
  }

  /* ------------------------------------------------------------------------
   * Size Guide Modal
   * --------------------------------------------------------------------- */
  function openSizeGuide() {
    const p = getProduct(state.modalProductId) || NORV_PRODUCTS[0];
    el.sgSubtitle.textContent = `${p.name} (${p.fit}) — measured flat in centimeters.`;
    document.querySelectorAll('#sg-table th').forEach((th, i) => {
      if (i > 0) th.textContent = `${dimLabels(p)[i - 1]} (${'ABCD'[i - 1]})`;
    });
    el.sgTbody.innerHTML = Object.entries(p.measurements)
      .map(
        ([size, d]) => `
        <tr style="${size === state.selectedSize ? 'background:#EFEBE3; font-weight:500;' : ''}">
          <td>${size}</td>
          <td>${d.chest}</td>
          <td>${d.length}</td>
          <td>${d.shoulder}</td>
          <td>${d.sleeve}</td>
        </tr>`
      )
      .join('');
    el.sizeGuideModal.classList.add('open');
  }

  /* ------------------------------------------------------------------------
   * Shopping Bag State & Slide-Over Drawer
   * --------------------------------------------------------------------- */
  function getTotalItems() {
    return state.bag.reduce((sum, item) => sum + item.qty, 0);
  }

  function updateBagCounter(bump = false) {
    el.bagCount.textContent = String(getTotalItems());
    if (bump) {
      el.bagCount.classList.remove('bump');
      void el.bagCount.offsetWidth;
      el.bagCount.classList.add('bump');
      setTimeout(() => el.bagCount.classList.remove('bump'), 260);
    }
  }

  function addToBag(productId, size, openDrawer = false) {
    const p = getProduct(productId);
    if (!p) return;
    const existing = state.bag.find((i) => i.id === productId && i.size === size);
    if (existing) {
      existing.qty += 1;
    } else {
      state.bag.push({ id: productId, size, qty: 1 });
    }
    saveBag();
    updateBagCounter(true);
    showToast(`Added ${p.name} (${size}) to bag`);
    if (state.drawerMode !== 'bag') state.drawerMode = 'bag';
    renderDrawer();
    if (openDrawer) {
      openBagDrawer();
    }
  }

  function openBagDrawer() {
    renderDrawer();
    el.bagOverlay.classList.add('open');
    el.bagDrawer.classList.add('open');
    document.body.classList.add('modal-open');
  }

  function closeBagDrawer() {
    el.bagOverlay.classList.remove('open');
    el.bagDrawer.classList.remove('open');
    if (!state.modalProductId) {
      document.body.classList.remove('modal-open');
    }
  }

  function computeTotals() {
    const subtotalMAD = state.bag.reduce((sum, item) => {
      const p = getProduct(item.id);
      return sum + (p ? p.priceMAD * item.qty : 0);
    }, 0);
    const discountMAD = state.promo ? Math.round(subtotalMAD * state.promo.discount) : 0;
    const afterDiscount = subtotalMAD - discountMAD;
    const freeShip = afterDiscount >= BRAND_CONFIG.freeShippingMAD;
    const shippingMAD = state.bag.length === 0 || freeShip ? 0 : 90;
    const totalMAD = afterDiscount + shippingMAD;
    return { subtotalMAD, discountMAD, shippingMAD, totalMAD, freeShip };
  }

  function renderDrawer() {
    const count = getTotalItems();
    const totals = computeTotals();

    // Header title
    if (state.drawerMode === 'checkout') {
      el.drawerTitle.textContent = 'Checkout (Demo)';
    } else if (state.drawerMode === 'done') {
      el.drawerTitle.textContent = 'Order Confirmed';
    } else {
      el.drawerTitle.textContent = `Your Bag (${count})`;
    }

    // Shipping progress bar
    if (state.drawerMode === 'bag') {
      el.shippingWrap.style.display = 'block';
      const pct = clamp((totals.subtotalMAD - totals.discountMAD) / BRAND_CONFIG.freeShippingMAD, 0, 1) * 100;
      el.shippingFill.style.width = `${pct}%`;
      if (totals.freeShip && count > 0) {
        el.shippingText.textContent = 'Complimentary express shipping unlocked ✓';
      } else {
        const rem = Math.max(0, BRAND_CONFIG.freeShippingMAD - (totals.subtotalMAD - totals.discountMAD));
        el.shippingText.textContent = `Add ${formatPrice(rem)} for complimentary express shipping`;
      }
    } else {
      el.shippingWrap.style.display = 'none';
    }

    // Confirmation view
    if (state.drawerMode === 'done' && state.lastOrder) {
      el.drawerFoot.style.display = 'none';
      el.drawerBody.innerHTML = `
        <div class="order-confirmation">
          <div class="confirm-check">✓</div>
          <p class="section-eyebrow" style="margin:0;">Order ${state.lastOrder.number}</p>
          <h3 class="bag-empty-title">Thank you, ${state.lastOrder.name}</h3>
          <p style="font-size:13.5px; color:var(--ink-secondary); line-height:1.6;">
            This is a local demo confirmation for <strong>${formatPrice(state.lastOrder.totalMAD)}</strong> shipping to <strong>${state.lastOrder.city}</strong>. No payment was charged.
          </p>
          <button class="checkout-btn" style="margin-top:12px;" id="done-continue-btn">Return to Rail</button>
        </div>
      `;
      document.getElementById('done-continue-btn').addEventListener('click', () => {
        state.drawerMode = 'bag';
        closeBagDrawer();
      });
      return;
    }

    // Checkout form view
    if (state.drawerMode === 'checkout') {
      el.drawerFoot.style.display = 'none';
      el.drawerBody.innerHTML = `
        <form class="checkout-form" id="demo-checkout-form">
          <div class="demo-note">
            Local demo storefront — submitting creates a simulated order receipt and does not charge any card or send data externally.
          </div>
          <div class="form-field">
            <label for="co-name">Full Name</label>
            <input id="co-name" type="text" required placeholder="Youssef Benali" />
          </div>
          <div class="form-field">
            <label for="co-phone">Phone / WhatsApp</label>
            <input id="co-phone" type="tel" required placeholder="+212 6 00 00 00 00" />
          </div>
          <div class="form-field">
            <label for="co-city">City</label>
            <select id="co-city">
              <option>Casablanca</option>
              <option>Rabat</option>
              <option>Marrakech</option>
              <option>Tangier</option>
              <option>Agadir</option>
              <option>Fes</option>
              <option>International</option>
            </select>
          </div>
          <div class="form-field">
            <label for="co-address">Delivery Address</label>
            <input id="co-address" type="text" required placeholder="Maarif, Rue Jean Jaurès..." />
          </div>
          <div class="summary-row total" style="margin-top:8px;">
            <span>Total Due (Cash on Delivery)</span>
            <span>${formatPrice(totals.totalMAD)}</span>
          </div>
          <button type="submit" class="checkout-btn">Place Demo Order</button>
          <button type="button" class="remove-btn" id="back-to-bag-btn" style="align-self:center; margin-top:4px;">← Back to Bag</button>
        </form>
      `;

      document.getElementById('back-to-bag-btn').addEventListener('click', () => {
        state.drawerMode = 'bag';
        renderDrawer();
      });

      document.getElementById('demo-checkout-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('co-name').value.trim() || 'Guest';
        const city = document.getElementById('co-city').value;
        state.lastOrder = {
          number: `MST-${Math.floor(10000 + Math.random() * 90000)}`,
          name,
          city,
          totalMAD: totals.totalMAD
        };
        state.bag = [];
        state.promo = null;
        saveBag();
        updateBagCounter();
        state.drawerMode = 'done';
        renderDrawer();
      });
      return;
    }

    // Empty bag view
    if (state.bag.length === 0) {
      el.drawerFoot.style.display = 'none';
      el.drawerBody.innerHTML = `
        <div class="bag-empty">
          <div class="bag-empty-title">The rail is waiting.</div>
          <p style="font-size:13.5px; max-width:260px;">Select any garment from the hanging rail or archive to inspect its fit and add it to your bag.</p>
          <button class="filter-btn active" id="empty-browse-btn" style="margin-top:8px;">Explore Rail</button>
        </div>
      `;
      document.getElementById('empty-browse-btn').addEventListener('click', closeBagDrawer);
      return;
    }

    // Populated bag list
    el.drawerBody.innerHTML = state.bag
      .map((item, idx) => {
        const p = getProduct(item.id);
        if (!p) return '';
        return `
        <div class="bag-item">
          <div class="bag-item-thumb"><img src="${p.image}" alt="${p.name}" /></div>
          <div class="bag-item-info">
            <div class="bag-item-top">
              <div>
                <div class="bag-item-name">${p.name}</div>
                <div class="bag-item-color">${p.colorway} · ${p.gsm}</div>
              </div>
              <div class="bag-item-price">${formatPrice(p.priceMAD * item.qty)}</div>
            </div>
            <div class="bag-item-controls">
              <div style="display:flex; align-items:center; gap:8px;">
                <select class="size-select-inline" data-size-idx="${idx}" aria-label="Change size for ${p.name}">
                  ${['XS', 'S', 'M', 'L', 'XL']
                    .map((s) => `<option value="${s}" ${s === item.size ? 'selected' : ''}>${s}</option>`)
                    .join('')}
                </select>
                <div class="qty-stepper">
                  <button class="qty-btn" data-dec="${idx}" aria-label="Decrease quantity">−</button>
                  <span class="qty-val">${item.qty}</span>
                  <button class="qty-btn" data-inc="${idx}" aria-label="Increase quantity">+</button>
                </div>
              </div>
              <button class="remove-btn" data-rem="${idx}">Remove</button>
            </div>
          </div>
        </div>`;
      })
      .join('');

    // Footer summary + promo
    el.drawerFoot.style.display = 'flex';
    el.drawerFoot.innerHTML = `
      <form class="promo-form" id="promo-form">
        <input class="promo-input" id="promo-input" type="text" placeholder="Promo code (MOUSTACHE10)" value="${state.promo ? state.promo.code : ''}" />
        <button class="promo-apply-btn" type="submit">${state.promo ? 'Applied' : 'Apply'}</button>
      </form>
      <div class="promo-msg" id="promo-msg">${state.promo ? `${state.promo.label} applied` : ''}</div>
      <div class="summary-row"><span>Subtotal</span><span>${formatPrice(totals.subtotalMAD)}</span></div>
      ${state.promo ? `<div class="summary-row" style="color:var(--accent-ok);"><span>Discount (${state.promo.code})</span><span>−${formatPrice(totals.discountMAD)}</span></div>` : ''}
      <div class="summary-row"><span>Express Shipping</span><span>${totals.shippingMAD === 0 ? 'Complimentary' : formatPrice(totals.shippingMAD)}</span></div>
      <div class="summary-row total"><span>Total</span><span>${formatPrice(totals.totalMAD)}</span></div>
      <button class="checkout-btn" id="proceed-checkout-btn">Proceed to Checkout</button>
    `;

    // Bind item controls
    el.drawerBody.querySelectorAll('[data-size-idx]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const idx = Number(sel.dataset.sizeIdx);
        state.bag[idx].size = sel.value;
        saveBag();
        renderDrawer();
      });
    });

    el.drawerBody.querySelectorAll('[data-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.dec);
        state.bag[idx].qty -= 1;
        if (state.bag[idx].qty <= 0) state.bag.splice(idx, 1);
        saveBag();
        updateBagCounter();
        renderDrawer();
      });
    });

    el.drawerBody.querySelectorAll('[data-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.inc);
        state.bag[idx].qty += 1;
        saveBag();
        updateBagCounter();
        renderDrawer();
      });
    });

    el.drawerBody.querySelectorAll('[data-rem]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.rem);
        state.bag.splice(idx, 1);
        saveBag();
        updateBagCounter();
        renderDrawer();
      });
    });

    document.getElementById('promo-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const code = document.getElementById('promo-input').value.trim().toUpperCase();
      const match = BRAND_CONFIG.promoCodes[code];
      const msgEl = document.getElementById('promo-msg');
      if (match) {
        state.promo = { code, ...match };
        renderDrawer();
        showToast(`Code ${code} applied`);
      } else {
        state.promo = null;
        msgEl.textContent = 'Invalid code. Try MOUSTACHE10 or DROP04.';
        msgEl.classList.add('error');
      }
    });

    document.getElementById('proceed-checkout-btn').addEventListener('click', () => {
      state.drawerMode = 'checkout';
      renderDrawer();
    });
  }

  /* ------------------------------------------------------------------------
   * Global Filters, Currency Switch & Keyboard Shortcuts
   * --------------------------------------------------------------------- */
  function refreshAllPrices() {
    document.querySelectorAll('[data-price-mad]').forEach((node) => {
      node.textContent = formatPrice(Number(node.dataset.priceMad));
    });
    if (state.modalProductId) {
      const p = getProduct(state.modalProductId);
      el.detailPrice.textContent = formatPrice(p.priceMAD);
      el.addBtnPrice.textContent = formatPrice(p.priceMAD);
    }
    if (el.bagDrawer.classList.contains('open')) {
      renderDrawer();
    }
  }

  function bindGlobalEvents() {
    // Category filters
    el.filterBar.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.dataset.filter;
        el.filterBar.querySelectorAll('.filter-btn').forEach((b) => b.classList.toggle('active', b === btn));

        let firstMatchIdx = -1;
        slotEls.forEach((slot, i) => {
          const matches = state.filter === 'all' || slot.dataset.filter === state.filter;
          slot.classList.toggle('filtered-out', !matches);
          if (matches && firstMatchIdx === -1) firstMatchIdx = i;
        });
        if (firstMatchIdx !== -1) {
          slideToIndex(firstMatchIdx);
        }
      });
    });

    // Currency switcher
    el.currencySwitch.querySelectorAll('.currency-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.currency = btn.dataset.currency;
        el.currencySwitch.querySelectorAll('.currency-btn').forEach((b) => b.classList.toggle('active', b === btn));
        refreshAllPrices();
      });
    });

    // Modal controls
    el.inspectClose.addEventListener('click', closeInspectModal);
    el.inspectModal.addEventListener('click', (e) => {
      if (e.target === el.inspectModal) closeInspectModal();
    });

    el.viewFrontBtn.addEventListener('click', () => setModalSide('front'));
    el.viewBackBtn.addEventListener('click', () => setModalSide('back'));
    el.flipActionBtn.addEventListener('click', () => {
      setModalSide(state.modalSide === 'front' ? 'back' : 'front');
    });

    el.flipScene.addEventListener('click', (e) => {
      // Do not flip when clicking zoom out while zoomed
      if (state.zoomed && state.modalSide === 'front') {
        state.zoomed = false;
        updateZoomUI();
        return;
      }
      if (e.target.closest('.spec-plate') || e.target.closest('.flip-front')) {
        setModalSide(state.modalSide === 'front' ? 'back' : 'front');
      }
    });

    el.zoomToggleBtn.addEventListener('click', () => {
      if (state.modalSide !== 'front') setModalSide('front');
      state.zoomed = !state.zoomed;
      updateZoomUI();
    });

    el.inspectImgWrap.addEventListener('pointermove', (e) => {
      if (!state.zoomed || state.modalSide !== 'front') return;
      const rect = el.inspectImgWrap.getBoundingClientRect();
      const ox = clamp(((e.clientX - rect.left) / rect.width) * 100, 0, 100);
      const oy = clamp(((e.clientY - rect.top) / rect.height) * 100, 0, 100);
      el.inspectImg.style.transformOrigin = `${ox}% ${oy}%`;
      el.inspectImg.style.transform = 'scale(1.85)';
    });

    el.modalPrev.addEventListener('click', () => stepModalProduct(-1));
    el.modalNext.addEventListener('click', () => stepModalProduct(1));

    el.sizeGrid.querySelectorAll('.size-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedSize = btn.dataset.size;
        el.sizeGrid.querySelectorAll('.size-btn').forEach((b) => b.classList.toggle('active', b === btn));
        const p = getProduct(state.modalProductId);
        if (p) updateSpecPlate(p);
      });
    });

    el.modalAddBagBtn.addEventListener('click', () => {
      if (!state.modalProductId) return;
      addToBag(state.modalProductId, state.selectedSize, false);
      el.modalAddBagBtn.classList.add('added');
      const prevHTML = el.modalAddBagBtn.innerHTML;
      el.modalAddBagBtn.innerHTML = '<span>Added to Bag ✓</span>';
      setTimeout(() => {
        el.modalAddBagBtn.classList.remove('added');
        el.modalAddBagBtn.innerHTML = prevHTML;
        const p = getProduct(state.modalProductId);
        if (p) {
          const priceSpan = document.getElementById('add-btn-price');
          if (priceSpan) priceSpan.textContent = formatPrice(p.priceMAD);
        }
      }, 1100);
    });

    // Size guide
    el.openSizeGuideBtn.addEventListener('click', openSizeGuide);
    el.sgCloseBtn.addEventListener('click', () => el.sizeGuideModal.classList.remove('open'));
    el.sizeGuideModal.addEventListener('click', (e) => {
      if (e.target === el.sizeGuideModal) el.sizeGuideModal.classList.remove('open');
    });

    // Bag drawer
    el.openBagBtn.addEventListener('click', openBagDrawer);
    el.bagCloseBtn.addEventListener('click', closeBagDrawer);
    el.bagOverlay.addEventListener('click', closeBagDrawer);

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.target.matches('input, select, textarea')) return;

      if (e.key === 'Escape') {
        if (el.sizeGuideModal.classList.contains('open')) {
          el.sizeGuideModal.classList.remove('open');
        } else if (el.bagDrawer.classList.contains('open')) {
          closeBagDrawer();
        } else if (state.modalProductId) {
          closeInspectModal();
        }
        return;
      }

      if (state.modalProductId) {
        if (e.key === 'f' || e.key === 'F' || e.key === ' ') {
          e.preventDefault();
          setModalSide(state.modalSide === 'front' ? 'back' : 'front');
        } else if (e.key === 'ArrowRight') {
          stepModalProduct(1);
        } else if (e.key === 'ArrowLeft') {
          stepModalProduct(-1);
        }
        return;
      }

      if (e.key === 'ArrowRight') {
        const step = (slotEls[0]?.offsetWidth || 280) + 48;
        rail.targetX = clamp(rail.targetX - step, rail.minX, rail.maxX);
      } else if (e.key === 'ArrowLeft') {
        const step = (slotEls[0]?.offsetWidth || 280) + 48;
        rail.targetX = clamp(rail.targetX + step, rail.minX, rail.maxX);
      }
    });

    // Smooth scroll reveal observer
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal').forEach((n) => io.observe(n));
  }

  /* ------------------------------------------------------------------------
   * Init
   * --------------------------------------------------------------------- */
  function init() {
    renderRail();
    renderLookbook();
    renderArchive();
    bindRailControls();
    bindGlobalEvents();
    updateBagCounter();
    // Preload fabric macro swatches silently for instant flip-card inspection
    NORV_PRODUCTS.forEach((p) => {
      const pre = new Image();
      pre.src = p.swatch;
    });
    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
