/**
 * Native iOS-style Draggable Bottom Sheet Controller
 * Supports dynamic per-view peek height (low on Map for maximum map visibility),
 * dismiss() / restore() when opening Restaurant Info sheets, and touch/mouse drag physics.
 */
export class BottomSheetController {
  constructor({ viewportEl, sheetEl, grabZoneEl, topBarEl, scrollEl, dimmerEl, onStateChange }) {
    this.viewportEl = viewportEl;
    this.sheetEl = sheetEl;
    this.grabZoneEl = grabZoneEl;
    this.topBarEl = topBarEl;
    this.scrollEl = scrollEl;
    this.dimmerEl = dimmerEl;
    this.onStateChange = onStateChange || (() => {});

    this.state = 'peek'; // 'peek' | 'expanded'
    this.peekVisiblePx = 88;
    this.currentY = 0;
    this.peekY = 0;

    this.dismissed = false;
    this.stateBeforeDismiss = 'peek';

    this.dragging = false;
    this.startClientY = 0;
    this.startSheetY = 0;
    this.lastClientY = 0;
    this.lastTime = 0;
    this.velocity = 0;
    this.moved = false;
    this.activePointerId = null;

    this._measure();
    this.setState('peek', false);
    this._bindEvents();
  }

  setPeekHeight(px, animate = true) {
    this.peekVisiblePx = Math.max(78, Math.min(240, px));
    this._measure();
    if (!this.dismissed && this.state === 'peek') {
      this.setState('peek', animate);
    }
  }

  _measure() {
    const sheetH = this.sheetEl.getBoundingClientRect().height || window.innerHeight * 0.92;
    this.peekY = Math.max(120, Math.round(sheetH - this.peekVisiblePx));
  }

  _applyY(y) {
    const clamped = Math.max(-18, Math.min(this.peekY + 24, y));
    this.currentY = clamped;
    this.sheetEl.style.setProperty('--sheet-y', `${clamped}px`);

    const progress = Math.max(0, Math.min(1, 1 - clamped / Math.max(1, this.peekY)));
    if (this.dimmerEl) {
      this.dimmerEl.style.opacity = String((progress * 0.52).toFixed(3));
    }
  }

  setState(nextState, animate = true) {
    this._measure();
    this.state = nextState === 'expanded' ? 'expanded' : 'peek';
    this.sheetEl.dataset.state = this.state;

    if (this.dismissed) return;

    if (!animate) {
      this.sheetEl.classList.add('is-dragging');
    } else {
      this.sheetEl.classList.remove('is-dragging');
    }

    const targetY = this.state === 'expanded' ? 0 : this.peekY;
    this.currentY = targetY;
    this.sheetEl.style.setProperty('--sheet-y', `${targetY}px`);

    if (this.dimmerEl) {
      this.dimmerEl.style.opacity = '';
    }
    this.viewportEl.classList.toggle('is-sheet-expanded', this.state === 'expanded');

    if (!animate) {
      requestAnimationFrame(() => this.sheetEl.classList.remove('is-dragging'));
    }

    if (this.state === 'peek' && this.scrollEl) {
      this.scrollEl.scrollTop = 0;
    }

    this.onStateChange(this.state);
  }

  /**
   * Smoothly slide the bottom search sheet completely out of view (e.g. when restaurant info opens)
   * while remembering its previous state so closing restores it cleanly.
   */
  dismiss() {
    if (this.dismissed) return;
    this.stateBeforeDismiss = this.state;
    this.dismissed = true;
    this.sheetEl.classList.add('is-dismissed');
    this.viewportEl.classList.remove('is-sheet-expanded');
    if (this.dimmerEl) this.dimmerEl.style.opacity = '';
  }

  /**
   * Restore the bottom search sheet back to whatever state it had before dismiss().
   */
  restore() {
    if (!this.dismissed) return;
    this.dismissed = false;
    this.sheetEl.classList.remove('is-dismissed');
    this.setState(this.stateBeforeDismiss, true);
  }

  expand() {
    if (this.dismissed) this.restore();
    this.setState('expanded', true);
  }

  collapse() {
    if (this.dismissed) {
      this.stateBeforeDismiss = 'peek';
      this.restore();
      return;
    }
    this.setState('peek', true);
  }

  toggle() {
    this.setState(this.state === 'expanded' ? 'peek' : 'expanded', true);
  }

  _beginDrag(e) {
    if (this.dismissed) return;
    this._measure();
    this.dragging = true;
    this.moved = false;
    this.activePointerId = e.pointerId;
    this.startClientY = e.clientY;
    this.lastClientY = e.clientY;
    this.lastTime = performance.now();
    this.velocity = 0;
    this.startSheetY = this.state === 'expanded' ? 0 : this.peekY;
    this.sheetEl.classList.add('is-dragging');
  }

  _onPointerMove(e) {
    if (!this.dragging || e.pointerId !== this.activePointerId) return;
    const dy = e.clientY - this.startClientY;
    if (Math.abs(dy) > 5) this.moved = true;

    const now = performance.now();
    const dt = Math.max(1, now - this.lastTime);
    this.velocity = (e.clientY - this.lastClientY) / dt;
    this.lastClientY = e.clientY;
    this.lastTime = now;

    let nextY = this.startSheetY + dy;
    if (nextY < 0) nextY *= 0.25;
    if (nextY > this.peekY) nextY = this.peekY + (nextY - this.peekY) * 0.25;
    this._applyY(nextY);
  }

  _onPointerUp(e) {
    if (!this.dragging || e.pointerId !== this.activePointerId) return;
    this.dragging = false;
    this.activePointerId = null;
    this.sheetEl.classList.remove('is-dragging');
    if (!this.moved) return;

    const travel = Math.max(1, this.peekY);
    const draggedUpFast = this.velocity < -0.35;
    const draggedDownFast = this.velocity > 0.35;

    if (draggedUpFast) {
      this.setState('expanded', true);
    } else if (draggedDownFast) {
      this.setState('peek', true);
    } else {
      const threshold = this.state === 'peek' ? travel * 0.8 : travel * 0.26;
      this.setState(this.currentY < threshold ? 'expanded' : 'peek', true);
    }
  }

  _bindEvents() {
    const headerDragStart = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      const interactive = e.target.closest('input, button, a, select');
      if (interactive && !e.target.closest('.sheet-grab-zone')) return;
      this._beginDrag(e);
      if (e.currentTarget.setPointerCapture) {
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
      }
    };

    this.grabZoneEl.addEventListener('pointerdown', headerDragStart);
    this.topBarEl.addEventListener('pointerdown', headerDragStart);

    this.grabZoneEl.addEventListener('click', () => {
      if (!this.moved) this.toggle();
    });

    let scrollStartY = 0;
    let scrollTracking = false;

    this.scrollEl.addEventListener('pointerdown', (e) => {
      if (this.dismissed || (e.button !== undefined && e.button !== 0)) return;
      if (this.state === 'peek') {
        if (e.target.closest('button')) return;
        this._beginDrag(e);
        return;
      }
      if (this.scrollEl.scrollTop <= 1) {
        scrollTracking = true;
        scrollStartY = e.clientY;
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (scrollTracking && !this.dragging) {
        const dy = e.clientY - scrollStartY;
        if (dy > 10 && this.scrollEl.scrollTop <= 1) {
          scrollTracking = false;
          this._beginDrag(e);
        } else if (dy < -8) {
          scrollTracking = false;
        }
      }
      if (this.dragging) this._onPointerMove(e);
    });

    const endDrag = (e) => {
      scrollTracking = false;
      this._onPointerUp(e);
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    if (this.dimmerEl) {
      this.dimmerEl.addEventListener('click', () => this.collapse());
    }

    window.addEventListener('resize', () => {
      if (!this.dismissed) this.setState(this.state, false);
    });
  }
}
