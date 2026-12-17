import { DEFAULT_LOCATION, getCuisineMeta, getDistrictCoords } from './data.js';
import { escapeHTML } from './render.js';

/**
 * Interactive Dark Bistro Photo-Pin Map Controller
 * Defaults to Kai Tak (啟德), renders pulsing location beacon,
 * user's saved EatDex pins, AND nearby discoverable restaurant pins.
 */
export class EatMapController {
  constructor({ containerEl, onSelectPin, onClearSelection }) {
    this.containerEl = containerEl;
    this.onSelectPin = onSelectPin || (() => {});
    this.onClearSelection = onClearSelection || (() => {});

    this.map = null;
    this.markers = new Map();
    this.beaconMarker = null;
    this.pins = [];
    this.selectedKey = null;
    this.anchor = { ...DEFAULT_LOCATION };
    this.isFallback = false;
    this.initialized = false;
  }

  init() {
    if (this.initialized) {
      if (this.map) setTimeout(() => this.map.invalidateSize(), 60);
      return;
    }
    this.initialized = true;

    if (typeof window.L !== 'undefined') {
      this._initLeaflet();
    } else {
      this.isFallback = true;
      this._renderFallbackMap();
    }
  }

  _initLeaflet() {
    const L = window.L;
    // Slight southward offset so Kai Tak center sits cleanly above the peeking bottom sheet
    this.map = L.map(this.containerEl, {
      center: [this.anchor.lat - 0.0008, this.anchor.lng - 0.001],
      zoom: 15,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(this.map);

    this.map.on('click', () => {
      this.selectPin(null);
      this.onClearSelection();
    });

    this._renderBeacon();
    this.updatePins(this.pins);
    setTimeout(() => this.map.invalidateSize(), 100);
  }

  setAnchor(loc, fly = true) {
    this.anchor = { ...loc };
    if (!this.initialized) return;
    if (this.isFallback) {
      this._renderFallbackMap();
      return;
    }
    this._renderBeacon();
    if (fly && this.map) {
      this.map.flyTo([this.anchor.lat - 0.0008, this.anchor.lng - 0.001], 15, { duration: 0.55 });
    }
  }

  _renderBeacon() {
    if (!this.map || this.isFallback) return;
    const L = window.L;
    if (this.beaconMarker) this.beaconMarker.remove();

    const beaconIcon = L.divIcon({
      className: 'eat-map-marker',
      html: `
        <div class="loc-beacon" title="${escapeHTML(this.anchor.name)}">
          <div class="loc-beacon-pulse"></div>
          <div class="loc-beacon-core"></div>
        </div>
      `,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });

    this.beaconMarker = L.marker([this.anchor.lat, this.anchor.lng], {
      icon: beaconIcon,
      zIndexOffset: 50,
      interactive: false,
    }).addTo(this.map);
  }

  _pinKey(item) {
    return item.id || item.dirId;
  }

  _buildPinHTML(item, isSelected) {
    const c = getCuisineMeta(item.cuisine);
    const isNearby = item._source === 'nearby';
    const isWish = !isNearby && item.status === 'wishlist';
    const visits = (item.visits || []).length;

    const inner = item.photo
      ? `<img src="${escapeHTML(item.photo)}" alt="${escapeHTML(item.name)}" />`
      : `<span>${c.emoji}</span>`;

    let countPip = '';
    if (isNearby) {
      countPip = `<span class="pin-count-dot is-nearby">★</span>`;
    } else if (isWish) {
      countPip = `<span class="pin-count-dot" style="background:#4f8cff;">☆</span>`;
    } else if (visits > 0) {
      countPip = `<span class="pin-count-dot">${visits}</span>`;
    }

    const classes = [
      'map-photo-pin',
      isNearby ? 'is-nearby' : '',
      isWish ? 'is-wishlist' : '',
      isSelected ? 'is-selected' : '',
    ]
      .filter(Boolean)
      .join(' ');

    return `
      <div class="${classes}" data-pin-key="${escapeHTML(this._pinKey(item))}">
        <div class="pin-avatar-wrap">
          <div class="pin-ring">${inner}</div>
          ${countPip}
        </div>
        <span class="pin-label">${escapeHTML(item.name)}</span>
      </div>
    `;
  }

  updatePins(pins) {
    this.pins = pins || [];
    if (!this.initialized) return;

    if (this.isFallback) {
      this._renderFallbackMap();
      return;
    }

    const L = window.L;
    for (const marker of this.markers.values()) marker.remove();
    this.markers.clear();

    this.pins.forEach((item, idx) => {
      const key = this._pinKey(item);
      const coords =
        typeof item.lat === 'number' && typeof item.lng === 'number'
          ? { lat: item.lat, lng: item.lng }
          : getDistrictCoords(item.district, idx + 1);

      const icon = L.divIcon({
        className: 'eat-map-marker',
        html: this._buildPinHTML(item, key === this.selectedKey),
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const zOffset = key === this.selectedKey ? 700 : item._source === 'nearby' ? 250 : 350;
      const marker = L.marker([coords.lat, coords.lng], { icon, zIndexOffset: zOffset }).addTo(this.map);

      marker.on('click', (ev) => {
        L.DomEvent.stopPropagation(ev);
        this.selectPin(key);
        this.onSelectPin(item);
      });

      this.markers.set(key, marker);
    });
  }

  selectPin(key) {
    this.selectedKey = key;
    if (!this.initialized) return;

    if (this.isFallback) {
      this._renderFallbackMap();
      return;
    }

    this.updatePins(this.pins);

    if (key && this.map) {
      const target = this.pins.find((p) => this._pinKey(p) === key);
      if (target && typeof target.lat === 'number' && typeof target.lng === 'number') {
        // Offset pin upward into the top ~42% of the map so it sits cleanly above the half-height Info Sheet!
        this.map.flyTo([target.lat - 0.0042, target.lng], Math.max(this.map.getZoom(), 15), { duration: 0.42 });
      }
    }
  }

  focusAnchor() {
    this.setAnchor(this.anchor, true);
  }

  fitAll(animate = true) {
    if (!this.initialized || this.isFallback || !this.map) return;
    const pts = this.pins
      .filter((r) => typeof r.lat === 'number' && typeof r.lng === 'number')
      .map((r) => [r.lat, r.lng]);

    if (!pts.length) {
      this.focusAnchor();
      return;
    }
    const L = window.L;
    this.map.fitBounds(L.latLngBounds(pts), {
      paddingTopLeft: [44, 64],
      paddingBottomRight: [44, 290],
      maxZoom: 15,
      animate,
    });
  }

  _renderFallbackMap() {
    const minLat = 22.318;
    const maxLat = 22.338;
    const minLng = 114.184;
    const maxLng = 114.206;

    const pinsHTML = this.pins
      .slice(0, 12)
      .map((item, idx) => {
        const c = typeof item.lat === 'number' ? { lat: item.lat, lng: item.lng } : getDistrictCoords(item.district, idx + 1);
        const x = Math.max(10, Math.min(90, ((c.lng - minLng) / (maxLng - minLng)) * 100));
        const y = Math.max(14, Math.min(58, (1 - (c.lat - minLat) / (maxLat - minLat)) * 54 + 10));
        return `
          <div style="position:absolute;left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;" data-fallback-pin="${escapeHTML(this._pinKey(item))}">
            ${this._buildPinHTML(item, this._pinKey(item) === this.selectedKey)}
          </div>
        `;
      })
      .join('');

    this.containerEl.innerHTML = `
      <div class="fallback-hk-map">
        <svg class="fallback-hk-svg" viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice">
          <g stroke="rgba(255,240,224,0.06)" stroke-width="1">
            <line x1="0" y1="140" x2="400" y2="140"/>
            <line x1="0" y1="260" x2="400" y2="260"/>
            <line x1="120" y1="0" x2="120" y2="600"/>
            <line x1="260" y1="0" x2="260" y2="600"/>
          </g>
          <text x="200" y="190" text-anchor="middle" fill="rgba(248,242,234,0.18)" font-size="13" letter-spacing="5">啟德 KAI TAK · AIRSIDE</text>
          <text x="95" y="250" text-anchor="middle" fill="rgba(248,242,234,0.14)" font-size="11" letter-spacing="3">九龍城</text>
        </svg>
        ${pinsHTML}
      </div>
    `;

    this.containerEl.querySelectorAll('[data-fallback-pin]').forEach((el) => {
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const key = el.dataset.fallbackPin;
        const target = this.pins.find((p) => this._pinKey(p) === key);
        if (target) {
          this.selectPin(key);
          this.onSelectPin(target);
        }
      });
    });
  }
}
