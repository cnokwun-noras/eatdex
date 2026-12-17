/**
 * Native iOS-style Draggable Bottom Sheet Controller
 * Supports touch + mouse drag, velocity flick, scroll-handoff, and live backdrop interpolation.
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
    this.peekVisiblePx = 238; // Handle + search bar + filter chips + peek of golden ticket
    this.currentY = 0;
    this.peekY = 0;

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

  _measure() {
    const sheetH = this.sheetEl.getBoundingClientRect().height || window.innerHeight * 0.92;
    const desiredPeek = Math.min(248, Math.max(210, window.innerHeight * 0.30));
    this.peekVisiblePx = desiredPeek;
    this.peekY = Math.max(120, Math.round(sheetH - this.peekVisiblePx));
  }

  _applyY(y) {
    const clamped = Math.max(-18, Math.min(this.peekY + 24, y));
    this.currentY = clamped;
    this.sheetEl.style.setProperty('--sheet-y', `${clamped}px`);

    // Live progress: 0 = peek, 1 = expanded
    const progress = Math.max(0, Math.min(1, 1 - clamped / Math.max(1, this.peekY)));
    if (this.dimmerEl) {
      this.dimmerEl.style.opacity = String((progress * 0.52).toFixed(3));
    }
  }

  setState(nextState, animate = true) {
    this._measure();
    this.state = nextState === 'expanded' ? 'expanded' : 'peek';
    this.sheetEl.dataset.state = this.state;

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

  expand() {
    this.setState('expanded', true);
  }

  collapse() {
    this.setState('peek', true);
  }

  toggle() {
    this.setState(this.state === 'expanded' ? 'peek' : 'expanded', true);
  }

  _beginDrag(e) {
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
    if (Math.abs(dy) > 5) {
      this.moved = true;
    }

    const now = performance.now();
    const dt = Math.max(1, now - this.lastTime);
    this.velocity = (e.clientY - this.lastClientY) / dt; // px/ms (+ downward, - upward)
    this.lastClientY = e.clientY;
    this.lastTime = now;

    // Slight rubber-band beyond bounds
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
      const threshold = this.state === 'peek' ? travel * 0.78 : travel * 0.26;
      this.setState(this.currentY < threshold ? 'expanded' : 'peek', true);
    }
  }

  _bindEvents() {
    // 1. Grab zone & top header drag (mouse + touch)
    const headerDragStart = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      // Don't hijack direct clicks on input or interactive buttons unless user drags vertically
      const interactive = e.target.closest('input, button, a, select');
      if (interactive && !e.target.closest('.sheet-grab-zone')) return;
      this._beginDrag(e);
      if (e.currentTarget.setPointerCapture) {
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
      }
    };

    this.grabZoneEl.addEventListener('pointerdown', headerDragStart);
    this.topBarEl.addEventListener('pointerdown', headerDragStart);

    // Clicking the grab handle toggles peek <-> expanded
    this.grabZoneEl.addEventListener('click', () => {
      if (!this.moved) this.toggle();
    });

    // 2. Dragging directly on the peeked scroll content (pull up when peek, pull down when at scrollTop 0)
    let scrollStartY = 0;
    let scrollTracking = false;

    this.scrollEl.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      if (this.state === 'peek') {
        // In peek state, dragging anywhere on the peeked ticket pulls the sheet up!
        if (e.target.closest('button')) return;
        this._beginDrag(e);
        return;
      }
      // In expanded state, monitor if user drags down while at top of scroll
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
      if (this.dragging) {
        this._onPointerMove(e);
      }
    });

    const endDrag = (e) => {
      scrollTracking = false;
      this._onPointerUp(e);
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    // 3. Clicking the dimmed backdrop collapses the sheet
    if (this.dimmerEl) {
      this.dimmerEl.addEventListener('click', () => this.collapse());
    }

    // 4. Keep aligned on window resize
    window.addEventListener('resize', () => {
      this.setState(this.state, false);
    });
  }
}
