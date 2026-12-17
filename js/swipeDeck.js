import {
  buildGoogleMapsUrl,
  distanceKm,
  formatDistanceLabel,
  getCuisineMeta,
} from './data.js';
import { escapeHTML } from './render.js';

/**
 * Big Poster-Style Swipe Deck for "食咩好？" (Eat What Ho?)
 * Implements Tinder-style right (Want) / left (Pass) drag physics,
 * threshold snap-back, clear text+color stamps, Undo stack, and Save-for-Later.
 */
export class SwipeDeckController {
  constructor({
    deckEl,
    ambientEl,
    counterEl,
    undoBtn,
    passBtn,
    laterBtn,
    wantBtn,
    onInterested,
    onDecideTap,
    onSaveLater,
    onPass,
    onUndo,
    onDeckEmpty,
  }) {
    this.deckEl = deckEl;
    this.ambientEl = ambientEl;
    this.counterEl = counterEl;
    this.undoBtn = undoBtn;
    this.passBtn = passBtn;
    this.laterBtn = laterBtn;
    this.wantBtn = wantBtn;
    this.onInterested = onInterested || (() => {});
    this.onDecideTap = onDecideTap || (() => {});
    this.onSaveLater = onSaveLater || (() => {});
    this.onPass = onPass || (() => {});
    this.onUndo = onUndo || (() => {});
    this.onDeckEmpty = onDeckEmpty || (() => {});

    this.items = [];
    this.currentIndex = 0;
    this.history = [];
    this.anchorLocation = { name: '啟德 Kai Tak', lat: 22.3304, lng: 114.1995 };
    this.animating = false;

    this._bindButtons();
  }

  setAnchor(loc) {
    if (loc) this.anchorLocation = loc;
  }

  setItems(items, reset = true) {
    this.items = items || [];
    if (reset) {
      this.currentIndex = 0;
      this.history = [];
    } else if (this.currentIndex > this.items.length) {
      this.currentIndex = this.items.length;
    }
    this.render();
  }

  getCurrentItem() {
    return this.items[this.currentIndex] || null;
  }

  _updateAmbient() {
    const cur = this.getCurrentItem();
    if (!cur) {
      this.ambientEl.style.backgroundImage = 'none';
      this.ambientEl.style.backgroundColor = '#1c1512';
      return;
    }
    const c = getCuisineMeta(cur.cuisine);
    if (cur.photo) {
      this.ambientEl.style.backgroundImage = `url("${cur.photo}")`;
      this.ambientEl.style.backgroundColor = '#140f0d';
    } else {
      this.ambientEl.style.backgroundImage = `radial-gradient(circle at 50% 35%, ${c.color}, #140f0d 75%)`;
    }
  }

  _updateMetaControls() {
    const remaining = Math.max(0, this.items.length - this.currentIndex);
    const hasCurrent = remaining > 0;
    this.counterEl.textContent = hasCurrent
      ? `${this.currentIndex + 1} / ${this.items.length}`
      : `0 / ${this.items.length}`;

    this.undoBtn.disabled = this.history.length === 0;
    this.passBtn.disabled = !hasCurrent;
    this.laterBtn.disabled = !hasCurrent;
    this.wantBtn.disabled = !hasCurrent;
  }

  _buildCardHTML(item, stackClass) {
    const c = getCuisineMeta(item.cuisine);
    const km = distanceKm(this.anchorLocation.lat, this.anchorLocation.lng, item.lat, item.lng);
    const distLabel = formatDistanceLabel(km);
    const score = Number(item.rating || item.avgScore || 4.5).toFixed(1);
    const gmapsUrl = buildGoogleMapsUrl(item);
    const dishes = (item.dishes || []).slice(0, 3);
    const vibe = item.vibe || item.notes || `${item.district} 人氣${c.label}`;

    const media = item.photo
      ? `<img src="${escapeHTML(item.photo)}" alt="${escapeHTML(item.name)}" draggable="false" />`
      : `
        <div class="swipe-poster-fallback" style="background:linear-gradient(155deg, ${c.color} 0%, #191310 92%);">
          <span style="font-size:66px;filter:drop-shadow(0 10px 20px rgba(0,0,0,0.4));">${c.emoji}</span>
          <span style="font-family:var(--font-mono);font-size:11px;letter-spacing:0.14em;opacity:0.75;text-transform:uppercase;">${escapeHTML(c.en)}</span>
        </div>
      `;

    return `
      <article class="swipe-poster-card ${stackClass}" data-swipe-card>
        ${media}
        <div class="swipe-poster-scrim"></div>

        <div class="swipe-stamp is-want">有興趣 ♥</div>
        <div class="swipe-stamp is-pass">略過 PASS</div>

        <div class="swipe-card-top">
          <span class="swipe-glass-tag">📍 ${distLabel ? distLabel : escapeHTML(item.district || '香港')}</span>
          <span class="swipe-glass-tag">★ ${score} · ${escapeHTML(item.price || '$$')}</span>
        </div>

        <div class="swipe-card-info">
          <div class="swipe-card-kicker">${c.emoji} ${c.label} · ${escapeHTML(item.district || '')}</div>
          <h3 class="swipe-card-title">${escapeHTML(item.name)}</h3>
          <p class="swipe-card-vibe">${escapeHTML(vibe)}</p>
          ${
            dishes.length
              ? `<div class="swipe-card-dishes">${dishes.map((d) => `<span class="swipe-dish-chip">${escapeHTML(d)}</span>`).join('')}</div>`
              : ''
          }
          <div class="swipe-card-foot">
            <span style="font-size:11px;color:rgba(248,242,234,0.68);">點擊決定 · 左滑略過 · 右滑放入心水</span>
            <a class="gmaps-link-btn" href="${escapeHTML(gmapsUrl)}" target="_blank" rel="noopener noreferrer" data-stop-swipe="1">
              <span>Google Map ↗</span>
            </a>
          </div>
        </div>
      </article>
    `;
  }

  render() {
    this._updateAmbient();
    this._updateMetaControls();

    const slice = this.items.slice(this.currentIndex, this.currentIndex + 3);
    if (!slice.length) {
      this.deckEl.innerHTML = `
        <div class="swipe-empty-card">
          <div style="font-size:42px;">🍜</div>
          <h3 style="margin:0;font-family:var(--font-serif);font-size:21px;">呢批附近餐廳睇晒喇！</h3>
          <p style="margin:0;font-size:13px;color:var(--text-soft);">可以重新再抽一次，或者切換去「全港推介 / 想去清單」繼續揀！</p>
          <button type="button" class="ios-btn-primary" style="max-width:220px;margin-top:8px;" id="btn-deck-restart">↺ 重新洗牌再揀</button>
        </div>
      `;
      const restartBtn = this.deckEl.querySelector('#btn-deck-restart');
      if (restartBtn) {
        restartBtn.addEventListener('click', () => {
          this.currentIndex = 0;
          this.history = [];
          this.render();
        });
      }
      return;
    }

    const classes = ['is-top', 'is-next', 'is-behind'];
    // Render back-to-front so top card sits on top in DOM stacking
    this.deckEl.innerHTML = slice
      .map((item, i) => this._buildCardHTML(item, classes[i]))
      .reverse()
      .join('');

    const topCard = this.deckEl.querySelector('.swipe-poster-card.is-top');
    if (topCard) this._attachDrag(topCard);
  }

  _attachDrag(card) {
    let dragging = false;
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let dx = 0;
    let lockedHorizontal = false;
    let lastX = 0;
    let lastTime = 0;
    let vx = 0;

    const wantStamp = card.querySelector('.swipe-stamp.is-want');
    const passStamp = card.querySelector('.swipe-stamp.is-pass');

    const onDown = (e) => {
      if (this.animating) return;
      if (e.button !== undefined && e.button !== 0) return;
      if (e.target.closest('[data-stop-swipe], a, button')) return;
      // Avoid OS edge-back swipe conflict near screen edges
      if (e.clientX < 14 || e.clientX > window.innerWidth - 14) return;

      dragging = true;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastTime = performance.now();
      dx = 0;
      vx = 0;
      lockedHorizontal = false;
      card.classList.add('is-dragging');
      if (card.setPointerCapture) {
        try { card.setPointerCapture(pointerId); } catch {}
      }
    };

    const onMove = (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      const moveX = e.clientX - startX;
      const moveY = e.clientY - startY;

      if (!lockedHorizontal) {
        if (Math.abs(moveY) > 14 && Math.abs(moveY) > Math.abs(moveX)) {
          // Vertical scroll intent -> cancel horizontal card drag
          onCancel();
          return;
        }
        if (Math.abs(moveX) > 6) {
          lockedHorizontal = true;
        } else {
          return;
        }
      }

      dx = moveX;
      const now = performance.now();
      const dt = Math.max(1, now - lastTime);
      vx = (e.clientX - lastX) / dt;
      lastX = e.clientX;
      lastTime = now;

      const rot = dx * 0.055;
      card.style.transform = `translate3d(${dx}px, ${Math.min(28, Math.abs(dx) * 0.08)}px, 0) rotate(${rot}deg)`;

      const progress = Math.min(1, Math.abs(dx) / 95);
      if (dx > 0) {
        wantStamp.style.opacity = String(progress.toFixed(2));
        passStamp.style.opacity = '0';
        card.style.borderColor = `rgba(94, 227, 155, ${(0.2 + progress * 0.65).toFixed(2)})`;
      } else {
        passStamp.style.opacity = String(progress.toFixed(2));
        wantStamp.style.opacity = '0';
        card.style.borderColor = `rgba(255, 139, 123, ${(0.2 + progress * 0.65).toFixed(2)})`;
      }
    };

    const onCancel = () => {
      if (!dragging) return;
      dragging = false;
      pointerId = null;
      card.classList.remove('is-dragging');
      card.style.transform = '';
      card.style.borderColor = '';
      wantStamp.style.opacity = '0';
      passStamp.style.opacity = '0';
    };

    const onUp = (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      pointerId = null;
      card.classList.remove('is-dragging');

      const totalMove = Math.hypot(e.clientX - startX, e.clientY - startY);
      // Clean tap on card (not a drag) -> user has decided on this restaurant!
      if (!lockedHorizontal && totalMove < 10) {
        const cur = this.getCurrentItem();
        if (cur) this.onDecideTap(cur);
        return;
      }

      const passedRight = dx > 95 || (dx > 45 && vx > 0.45);
      const passedLeft = dx < -95 || (dx < -45 && vx < -0.45);

      if (passedRight) {
        this._flyOut(card, 'right');
      } else if (passedLeft) {
        this._flyOut(card, 'left');
      } else {
        // Below threshold -> spring cleanly back!
        card.style.transform = '';
        card.style.borderColor = '';
        wantStamp.style.opacity = '0';
        passStamp.style.opacity = '0';
      }
    };

    card.addEventListener('pointerdown', onDown);
    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerup', onUp);
    card.addEventListener('pointercancel', onCancel);
  }

  _flyOut(card, direction, customAction = null) {
    const item = this.getCurrentItem();
    if (!item || this.animating) return;
    this.animating = true;

    const wantStamp = card.querySelector('.swipe-stamp.is-want');
    const passStamp = card.querySelector('.swipe-stamp.is-pass');

    if (direction === 'right') {
      if (wantStamp) wantStamp.style.opacity = '1';
      card.style.transform = 'translate3d(460px, 28px, 0) rotate(22deg)';
      card.style.opacity = '0';
    } else if (direction === 'up') {
      card.style.transform = 'translate3d(0, -340px, 0) scale(0.9)';
      card.style.opacity = '0';
    } else {
      if (passStamp) passStamp.style.opacity = '1';
      card.style.transform = 'translate3d(-460px, 28px, 0) rotate(-22deg)';
      card.style.opacity = '0';
    }

    setTimeout(() => {
      const action = customAction || (direction === 'right' ? 'interested' : 'pass');
      this.history.push({ index: this.currentIndex, action, item });
      this.currentIndex += 1;
      this.animating = false;
      this.render();

      if (action === 'interested') this.onInterested(item);
      else if (action === 'later') this.onSaveLater(item);
      else this.onPass(item);

      if (this.currentIndex >= this.items.length) {
        this.onDeckEmpty();
      }
    }, 220);
  }

  triggerSwipe(direction) {
    const topCard = this.deckEl.querySelector('.swipe-poster-card.is-top');
    if (!topCard) return;
    if (direction === 'later') {
      this._flyOut(topCard, 'up', 'later');
    } else {
      this._flyOut(topCard, direction);
    }
  }

  undo() {
    if (!this.history.length || this.animating) return null;
    const prev = this.history.pop();
    this.currentIndex = prev.index;
    this.render();
    this.onUndo(prev);
    return prev.item;
  }

  _bindButtons() {
    this.undoBtn.addEventListener('click', () => this.undo());
    this.passBtn.addEventListener('click', () => this.triggerSwipe('left'));
    this.laterBtn.addEventListener('click', () => this.triggerSwipe('later'));
    this.wantBtn.addEventListener('click', () => this.triggerSwipe('right'));
  }
}
