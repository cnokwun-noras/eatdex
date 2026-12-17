import {
  CUISINES,
  DISTRICTS,
  HK_DIRECTORY,
  buildGoogleMapsUrl,
  computeAchievements,
  computeStats,
  distanceKm,
  formatDistanceLabel,
  getCuisineMeta,
  getMealLabel,
  getVerdictMeta,
} from './data.js';

export function escapeHTML(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatDexNumber(n) {
  return `NO.${String(n || 0).padStart(3, '0')}`;
}

export function getLatestVisit(restaurant) {
  if (!restaurant.visits || !restaurant.visits.length) return null;
  return [...restaurant.visits].sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0] || null;
}

export function getLatestVisitDate(restaurant) {
  return getLatestVisit(restaurant)?.date || '';
}

export function formatDateNice(dateStr) {
  if (!dateStr) return '尚未打卡';
  const [y, m, d] = dateStr.split('-');
  if (!y || !m || !d) return dateStr;
  return `${y}年${Number(m)}月${Number(d)}日`;
}

export function filterByScope(restaurants, scope) {
  if (scope === 'wishlist') return restaurants.filter((r) => r.status === 'wishlist');
  if (scope === 'must-return') return restaurants.filter((r) => r.status === 'eaten' && r.verdict === 'must-return');
  if (scope && scope.startsWith('year:')) {
    const year = scope.slice(5);
    return restaurants.filter((r) => (r.visits || []).some((v) => (v.date || '').startsWith(year)));
  }
  return restaurants;
}

const BOOKMARK_SVG = (filled) => `
  <svg viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>
  </svg>
`;

const PLUS_SVG = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
    <path d="M12 5v14M5 12h14"/>
  </svg>
`;

/* ---------------- 1. Category Pills (shared by Dex & Map) ---------------- */

export function renderCategoryPills(container, activeCat) {
  const pills = [
    { id: 'all', label: '🍽️ 全部' },
    { id: 'wishlist', label: '🔖 想去' },
    { id: 'chachaanteng', label: '🧋 茶記' },
    { id: 'japanese', label: '🍜 日料' },
    { id: 'cafe', label: '☕ 咖啡' },
    { id: 'dimsum', label: '🥟 點心' },
    { id: 'noodles', label: '🍲 麵食' },
    { id: 'asian', label: '🍛 東南亞' },
    { id: 'western', label: '🍝 西餐' },
  ];

  container.innerHTML = pills
    .map(
      (p) => `
      <button type="button" class="cat-pill ${activeCat === p.id ? 'is-active' : ''}" data-stage-cat="${p.id}">
        ${p.label}
      </button>
    `
    )
    .join('');
}

/* ---------------- 2. Collectible Restaurant 圖鑒 Grid (Top Stage Default) ---------------- */

export function renderDexCards(gridEl, summaryEl, restaurants, totalCount) {
  const eatenCount = restaurants.filter((r) => r.status === 'eaten').length;
  summaryEl.innerHTML = `
    <span>已解鎖 <strong>${eatenCount}</strong> / ${restaurants.length} 間圖鑒</span>
    <span>點擊卡片詳情 · 點 ＋ 快速打卡</span>
  `;

  if (!restaurants.length) {
    gridEl.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:40px 16px;color:var(--text-muted);">
        <div style="font-size:36px;margin-bottom:8px;">🍽️</div>
        <div style="font-size:15px;font-weight:700;color:var(--text);">此分類暫未有餐廳</div>
        <div style="font-size:12.5px;margin-top:4px;">喺下方搜尋欄輸入餐廳名，即刻打卡解鎖！</div>
      </div>
    `;
    return;
  }

  gridEl.innerHTML = restaurants
    .map((r) => {
      const c = getCuisineMeta(r.cuisine);
      const isWish = r.status === 'wishlist';
      const verdict = getVerdictMeta(r.verdict);
      const visits = (r.visits || []).length;
      const topDish = (r.dishes || [])[0] || c.label;

      const mediaHTML = r.photo
        ? `<img src="${escapeHTML(r.photo)}" alt="${escapeHTML(r.name)}" loading="lazy" />`
        : `
          <div class="dex-card-fallback" style="background:linear-gradient(155deg, ${c.bg} 0%, #15110f 100%);">
            <span>${c.emoji}</span>
            <span style="color:${c.color};">${escapeHTML(c.en)}</span>
          </div>
        `;

      return `
        <article class="dex-card ${isWish ? 'is-wishlist' : ''}" data-open-detail="${escapeHTML(r.id)}">
          <div class="dex-card-media">
            ${mediaHTML}
            <span class="dex-no-badge">${formatDexNumber(r.dexNumber)}</span>
            <span class="dex-visit-pip ${isWish ? 'is-wish' : ''}">${isWish ? '想去' : `食咗 ${Math.max(1, visits)} 次`}</span>
          </div>
          <div class="dex-card-body">
            <h3 class="dex-card-title">${escapeHTML(r.name)}</h3>
            <div class="dex-card-meta">
              <span>📍 ${escapeHTML((r.district || '香港').split(' / ')[0])}</span>
              ${!isWish && r.rating > 0 ? `<span class="dex-card-rating">★ ${Number(r.rating).toFixed(1)}</span>` : `<span>${escapeHTML(r.price || '$$')}</span>`}
            </div>
            <div class="dex-card-dish">${c.emoji} ${escapeHTML(topDish)}</div>
            <div class="dex-card-foot">
              <span class="dex-verdict-mini ${isWish ? 'is-wish' : ''}">${isWish ? '未解鎖' : `${verdict.emoji} ${verdict.label}`}</span>
              <div class="dex-mini-btns">
                <button type="button" class="mini-orb ${isWish ? 'is-saved' : ''}" data-action="toggle-wishlist" data-id="${escapeHTML(r.id)}" title="切換想去清單" aria-label="切換想去清單">
                  ${BOOKMARK_SVG(isWish)}
                </button>
                <button type="button" class="mini-orb is-plus" data-action="open-checkin" data-id="${escapeHTML(r.id)}" title="食咗打卡" aria-label="食咗打卡">
                  ${PLUS_SVG}
                </button>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

/* ---------------- 3. Map Pin Preview Card (Saved OR Nearby Kai Tak Spot + Google Maps) ---------------- */

export function renderMapPinPreview(container, item, anchorLocation) {
  if (!item) {
    container.hidden = true;
    container.innerHTML = '';
    return;
  }

  const c = getCuisineMeta(item.cuisine);
  const isNearby = item._source === 'nearby';
  const isWish = !isNearby && item.status === 'wishlist';
  const visits = (item.visits || []).length;
  const km = anchorLocation ? distanceKm(anchorLocation.lat, anchorLocation.lng, item.lat, item.lng) : 999;
  const distStr = formatDistanceLabel(km);
  const gmapsUrl = buildGoogleMapsUrl(item);

  const thumb = item.photo
    ? `<img src="${escapeHTML(item.photo)}" alt="${escapeHTML(item.name)}" />`
    : `<span>${c.emoji}</span>`;

  const openAttr = isNearby
    ? `data-action="open-checkin-dir" data-dir-id="${escapeHTML(item.dirId)}"`
    : `data-open-detail="${escapeHTML(item.id)}"`;

  const bookmarkAttr = isNearby
    ? `data-action="bookmark-dir" data-dir-id="${escapeHTML(item.dirId)}"`
    : `data-action="toggle-wishlist" data-id="${escapeHTML(item.id)}"`;

  const checkinAttr = isNearby
    ? `data-action="open-checkin-dir" data-dir-id="${escapeHTML(item.dirId)}"`
    : `data-action="open-checkin" data-id="${escapeHTML(item.id)}"`;

  const statusLine = isNearby
    ? `✨ 附近推介 · ★ ${Number(item.avgScore || 4.5).toFixed(1)}`
    : isWish
    ? '🔖 想去清單'
    : `★ ${Number(item.rating || 0).toFixed(1)} · 食咗 ${visits} 次`;

  container.hidden = false;
  container.innerHTML = `
    <div class="mpp-thumb" ${openAttr}>${thumb}</div>
    <div class="mpp-info" ${openAttr}>
      <div class="mpp-name">${escapeHTML(item.name)}</div>
      <div class="mpp-sub">${c.emoji} ${statusLine}</div>
      <div style="display:flex;align-items:center;gap:8px;margin-top:4px;">
        ${distStr ? `<span style="font-size:11px;color:var(--amber);font-weight:700;">📍 ${escapeHTML(distStr)}</span>` : ''}
        <a class="gmaps-link-btn" href="${escapeHTML(gmapsUrl)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation();">Google Map ↗</a>
      </div>
    </div>
    <div class="mpp-actions">
      <button type="button" class="mini-orb ${isWish ? 'is-saved' : ''}" ${bookmarkAttr} aria-label="收藏想去">
        ${BOOKMARK_SVG(isWish)}
      </button>
      <button type="button" class="mini-orb is-plus" ${checkinAttr} aria-label="食咗打卡">
        ${PLUS_SVG}
      </button>
    </div>
  `;
}

/* ---------------- 3B. "食咩好？" Decision Match Overlay ---------------- */

export function renderMatchOverlay(container, item, anchorLocation) {
  if (!item) {
    container.hidden = true;
    container.innerHTML = '';
    return;
  }

  const c = getCuisineMeta(item.cuisine);
  const km = anchorLocation ? distanceKm(anchorLocation.lat, anchorLocation.lng, item.lat, item.lng) : 999;
  const distStr = formatDistanceLabel(km);
  const gmapsUrl = buildGoogleMapsUrl(item);
  const isSaved = Boolean(item.id);

  const checkinAttr = isSaved
    ? `data-action="match-checkin" data-id="${escapeHTML(item.id)}"`
    : `data-action="match-checkin-dir" data-dir-id="${escapeHTML(item.dirId)}"`;

  container.hidden = false;
  container.innerHTML = `
    <div class="match-box">
      <span class="match-kicker">🎉 今餐就係佢！</span>
      <h3 class="match-title">${escapeHTML(item.name)}</h3>
      <div class="match-sub">${c.emoji} ${escapeHTML(item.district || '')}${distStr ? ` · 📍 ${escapeHTML(distStr)}` : ''}</div>
      ${
        item.dishes && item.dishes.length
          ? `<div class="dark-chips" style="justify-content:center;margin-bottom:6px;">${item.dishes.slice(0, 3).map((d) => `<span class="dark-chip">${escapeHTML(d)}</span>`).join('')}</div>`
          : ''
      }
      <div class="match-actions">
        <a class="match-gmaps-btn" href="${escapeHTML(gmapsUrl)}" target="_blank" rel="noopener noreferrer">
          <span>🗺️ 開啟 Google Maps 路線導航</span>
        </a>
        <button type="button" class="ios-btn-primary" ${checkinAttr}>✓ 食完即刻打卡蓋印</button>
        <button type="button" class="ios-btn-secondary" data-action="close-match">繼續睇下其他餐廳</button>
      </div>
    </div>
  `;
}

/* ---------------- 3C. "食咩好？" Shortlist Picker Overlay ---------------- */

export function renderShortlistOverlay(container, items, anchorLocation) {
  if (!items || !items.length) {
    container.hidden = true;
    container.innerHTML = '';
    return;
  }

  const rowsHTML = items
    .map((item, idx) => {
      const c = getCuisineMeta(item.cuisine);
      const km = anchorLocation ? distanceKm(anchorLocation.lat, anchorLocation.lng, item.lat, item.lng) : 999;
      const distStr = formatDistanceLabel(km);
      const thumb = item.photo
        ? `<img src="${escapeHTML(item.photo)}" alt="${escapeHTML(item.name)}" />`
        : `<span>${c.emoji}</span>`;
      return `
        <div class="shortlist-item" data-action="pick-shortlist" data-shortlist-idx="${idx}">
          <div class="shortlist-thumb">${thumb}</div>
          <div style="flex:1;min-width:0;">
            <div style="font-size:14.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHTML(item.name)}</div>
            <div style="font-size:11.5px;color:var(--text-soft);">${c.emoji} ${escapeHTML(item.district || '')}${distStr ? ` · ${escapeHTML(distStr)}` : ''}</div>
          </div>
          <span style="font-size:12px;font-weight:700;color:var(--amber);">揀呢間 ›</span>
        </div>
      `;
    })
    .join('');

  container.hidden = false;
  container.innerHTML = `
    <div class="match-box">
      <span class="match-kicker">♥ 今次心水候選 (${items.length})</span>
      <h3 class="match-title" style="font-size:21px;">邊間最想食？</h3>
      <div class="shortlist-list">${rowsHTML}</div>
      <div class="match-actions">
        ${items.length > 1 ? `<button type="button" class="ios-btn-primary" data-action="random-shortlist">🎲 幫我隨機抽一間！</button>` : ''}
        <button type="button" class="ios-btn-secondary" data-action="close-match">繼續滑卡睇更多</button>
      </div>
    </div>
  `;
}

/* ---------------- 4. Bottom Sheet Filter Row ---------------- */

export function renderFilterRow(container, restaurants, scope) {
  const years = Array.from(
    new Set(
      restaurants
        .flatMap((r) => (r.visits || []).map((v) => (v.date || '').slice(0, 4)))
        .filter((y) => /^\d{4}$/.test(y))
    )
  )
    .sort()
    .reverse();

  const pills = [
    { key: 'wishlist', label: BOOKMARK_SVG(scope === 'wishlist'), title: '想去清單' },
    { key: 'all', label: '全部', title: '全部紀錄' },
    { key: 'must-return', label: '👑 必回訪', title: '必回訪好店' },
    ...years.map((y) => ({ key: `year:${y}`, label: y, title: `${y} 年食過` })),
  ];

  container.innerHTML = pills
    .map(
      (p) => `
      <button type="button" class="filter-chip ${scope === p.key ? 'is-active' : ''}" data-scope="${p.key}" title="${p.title}">
        ${p.label}
      </button>
    `
    )
    .join('');
}

/* ---------------- 5. 🧾 Bistro Thermal Receipt ("食家結帳單 / EAT RECEIPT") ---------------- */

export function renderBistroReceipt(container, profile, restaurants, scope) {
  const scoped = filterByScope(restaurants, scope);
  const stats = computeStats(scoped);
  const heading =
    scope === 'wishlist'
      ? '想去清單落單紙'
      : scope.startsWith('year:')
      ? `${scope.slice(5)} 食家結帳單`
      : '食家結帳單';
  const orderCode = `HK-${String(stats.totalVisits).padStart(3, '0')}-${String(stats.eatenCount).padStart(2, '0')}`;

  container.innerHTML = `
    <div class="receipt-wrap">
      <div class="receipt-paper">
        <div class="receipt-top">
          <div>
            <div class="receipt-brand-row">
              <h2 class="receipt-title">${escapeHTML(heading)}</h2>
            </div>
            <div class="receipt-meta">${escapeHTML(profile.name)} · Lv.${stats.currentRank.level} ${stats.currentRank.title} · ${escapeHTML(profile.city || 'HK')}</div>
          </div>
          <button type="button" class="receipt-share-btn" data-action="open-share" title="匯出食家名片 PNG" aria-label="匯出食家名片">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
              <polyline points="16 6 12 2 8 6"/>
              <line x1="12" y1="2" x2="12" y2="15"/>
            </svg>
          </button>
        </div>

        <div class="receipt-lines">
          <div class="receipt-row">
            <span class="receipt-key">${scope === 'wishlist' ? '想去餐廳' : '已解鎖餐廳'}<span class="receipt-en">SPOTS</span></span>
            <span class="receipt-dots"></span>
            <span class="receipt-val is-accent">${scope === 'wishlist' ? stats.wishlistCount : stats.eatenCount} 間</span>
          </div>
          <div class="receipt-row">
            <span class="receipt-key">累計食咗<span class="receipt-en">VISITS</span></span>
            <span class="receipt-dots"></span>
            <span class="receipt-val">${stats.totalVisits} 次</span>
          </div>
          <div class="receipt-row">
            <span class="receipt-key">踩點地區<span class="receipt-en">DISTRICTS</span></span>
            <span class="receipt-dots"></span>
            <span class="receipt-val">${stats.districtCount} 區</span>
          </div>
          <div class="receipt-row">
            <span class="receipt-key">最愛菜系<span class="receipt-en">TOP TASTE</span></span>
            <span class="receipt-dots"></span>
            <span class="receipt-val">${escapeHTML(stats.topCuisine)}</span>
          </div>
          <div class="receipt-row">
            <span class="receipt-key">平均評分<span class="receipt-en">AVG RATING</span></span>
            <span class="receipt-dots"></span>
            <span class="receipt-val">★ ${stats.avgRating}</span>
          </div>
        </div>

        <div class="receipt-foot">
          <div class="receipt-barcode">
            <div class="barcode-bars" aria-hidden="true"></div>
            <span class="barcode-num">EATDEX · ${orderCode}</span>
          </div>
          <span class="receipt-stamp">食咗 ✓</span>
        </div>
      </div>
    </div>
  `;
}

/* ---------------- 6. 🍽️ Regular Haunts & Signature Dishes ---------------- */

export function renderRegularHaunts(container, restaurants) {
  const eaten = restaurants.filter((r) => r.status === 'eaten');
  if (!eaten.length) {
    container.innerHTML = '';
    return;
  }

  const topSpots = [...eaten]
    .sort((a, b) => (b.visits || []).length - (a.visits || []).length || (b.rating || 0) - (a.rating || 0))
    .slice(0, 5);

  const dishes = Array.from(new Set(eaten.flatMap((r) => r.dishes || []))).slice(0, 8);

  container.innerHTML = `
    <div class="bistro-card">
      <div class="bistro-card-head">
        <h3 class="section-heading">常去飯堂 &amp; 私藏必點</h3>
        <span class="section-kicker-mini">HOUSE FAVS</span>
      </div>
      <div class="haunts-rail">
        ${topSpots
          .map((r) => {
            const c = getCuisineMeta(r.cuisine);
            const thumb = r.photo
              ? `<img src="${escapeHTML(r.photo)}" alt="${escapeHTML(r.name)}" />`
              : `<span>${c.emoji}</span>`;
            return `
              <div class="haunt-chip-card" data-open-detail="${escapeHTML(r.id)}">
                <div class="haunt-thumb">${thumb}</div>
                <div>
                  <div class="haunt-name">${escapeHTML(r.name)}</div>
                  <div class="haunt-sub">食咗 ${Math.max(1, (r.visits || []).length)} 次 · ★ ${Number(r.rating || 0).toFixed(1)}</div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
      ${
        dishes.length
          ? `<div class="dish-tag-cloud">${dishes.map((d) => `<span class="dish-tag-pill"># ${escapeHTML(d)}</span>`).join('')}</div>`
          : ''
      }
    </div>
  `;
}

/* ---------------- 7. District Passport Strip ---------------- */

export function renderDistrictStrip(container, restaurants, activeDistrict) {
  const eaten = restaurants.filter((r) => r.status === 'eaten');
  const counts = {};
  for (const r of eaten) {
    if (r.district) counts[r.district] = (counts[r.district] || 0) + 1;
  }
  const stamped = Object.entries(counts).sort((a, b) => b[1] - a[1]);

  container.innerHTML = `
    <div class="strip-head">
      <h3 class="section-heading">地區踩點印章</h3>
      <button type="button" class="text-link-btn" data-action="open-passport">護照 &amp; 成就 ›</button>
    </div>
    <div class="district-rail">
      <button type="button" class="district-pill ${activeDistrict === 'all' ? 'is-active' : ''}" data-district-filter="all">全部地區</button>
      ${stamped
        .map(
          ([d, cnt]) => `
          <button type="button" class="district-pill is-stamped ${activeDistrict === d ? 'is-active' : ''}" data-district-filter="${escapeHTML(d)}">
            <span>📍 ${escapeHTML(d)}</span>
            <span style="opacity:.75;">${cnt}</span>
          </button>
        `
        )
        .join('')}
    </div>
  `;
}

/* ---------------- 8. Past Eating Log ("過往覓食紀錄") ---------------- */

const SORT_LABELS = { recent: '最近食過', rating: '最高評分', visits: '最常回訪', dex: '圖鑒編號' };

export function renderHistoryList(container, filtered, sortMode) {
  if (!filtered.length) {
    container.innerHTML = `
      <div class="strip-head"><h3 class="section-heading">過往覓食紀錄</h3></div>
      <div style="text-align:center;padding:28px 12px;color:var(--text-muted);font-size:13.5px;">暫無符合條件嘅覓食紀錄</div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="strip-head">
      <h3 class="section-heading">過往覓食紀錄</h3>
      <button type="button" class="text-link-btn" data-action="cycle-sort">排序：${SORT_LABELS[sortMode] || '最近'} ⇅</button>
    </div>
    <div class="list-stack">
      ${filtered
        .map((r) => {
          const c = getCuisineMeta(r.cuisine);
          const isWish = r.status === 'wishlist';
          const latest = getLatestVisit(r);
          const mealStr = latest?.meal ? ` · ${getMealLabel(latest.meal)}` : '';
          const thumb = r.photo
            ? `<img src="${escapeHTML(r.photo)}" alt="${escapeHTML(r.name)}" loading="lazy" />`
            : `<span>${c.emoji}</span>`;

          return `
            <div class="list-row" data-open-detail="${escapeHTML(r.id)}">
              <div class="row-thumb">${thumb}</div>
              <div class="row-info">
                <div class="row-title">${escapeHTML(r.name)}</div>
                <div class="row-sub">${escapeHTML(r.enName || c.label)} · ${escapeHTML(r.district || '')}</div>
                <div class="row-meta">
                  <span>${latest?.date ? formatDateNice(latest.date) : '未到訪'}${mealStr}</span>
                  ${
                    isWish
                      ? `<span class="row-pill is-wish">想去</span>`
                      : `<span class="row-pill">★ ${Number(r.rating || 0).toFixed(1)} · ${(r.visits || []).length}次</span>`
                  }
                </div>
              </div>
              <button type="button" class="mini-orb is-plus" data-action="open-checkin" data-id="${escapeHTML(r.id)}" title="快速打卡" aria-label="快速打卡">
                ${PLUS_SVG}
              </button>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

/* ---------------- 9. Live Search Results (My EatDex + HK Directory, Screenshot 3 UX) ---------------- */

export function renderSearchResults(container, query, restaurants, searchSort) {
  const q = query.trim().toLowerCase();

  // 1. Matches in user's own restaurants
  const myMatches = restaurants
    .filter((r) => {
      const hay = [r.name, r.enName, r.district, r.address, r.notes, ...(r.dishes || [])].join(' ').toLowerCase();
      return hay.includes(q);
    })
    .map((r) => ({ source: 'mine', item: r, score: Number(r.rating || 0), date: getLatestVisitDate(r), popularity: (r.visits || []).length + 5 }));

  // 2. Matches in HK Directory not already saved by user
  const myNames = new Set(restaurants.map((r) => r.name.toLowerCase()));
  const dirMatches = HK_DIRECTORY.filter((d) => {
    if (myNames.has(d.name.toLowerCase())) return false;
    const hay = [d.name, d.enName, d.district, d.address, ...(d.dishes || [])].join(' ').toLowerCase();
    return hay.includes(q);
  }).map((d) => ({ source: 'dir', item: d, score: d.avgScore || 4.4, date: '', popularity: 3 }));

  const combined = [...myMatches, ...dirMatches];
  combined.sort((a, b) => {
    if (searchSort === 'rating') return b.score - a.score;
    if (searchSort === 'date') return (b.date || '').localeCompare(a.date || '');
    return b.popularity - a.popularity || b.score - a.score;
  });

  const rowsHTML = combined
    .map(({ source, item }) => {
      const c = getCuisineMeta(item.cuisine);
      if (source === 'mine') {
        const isWish = item.status === 'wishlist';
        const thumb = item.photo ? `<img src="${escapeHTML(item.photo)}" alt="${escapeHTML(item.name)}" />` : `<span>${c.emoji}</span>`;
        return `
          <div class="list-row" data-open-detail="${escapeHTML(item.id)}">
            <div class="row-thumb">${thumb}</div>
            <div class="row-info">
              <div class="row-title">${escapeHTML(item.name)}</div>
              <div class="row-sub">${escapeHTML(item.enName || c.label)} · ${escapeHTML(item.district)}</div>
              <div class="row-meta">
                <span>${escapeHTML(item.price || '$$')}</span>
                <span>•</span>
                ${isWish ? `<span class="row-pill is-wish">已收藏於想去清單</span>` : `<span class="row-pill">★ ${Number(item.rating || 0).toFixed(1)} / 5 · 食咗 ${(item.visits || []).length} 次</span>`}
              </div>
            </div>
            <div class="search-row-actions">
              <button type="button" class="search-orb ${isWish ? 'is-saved' : ''}" data-action="toggle-wishlist" data-id="${escapeHTML(item.id)}" aria-label="切換想去">${BOOKMARK_SVG(isWish)}</button>
              <button type="button" class="search-orb is-plus" data-action="open-checkin" data-id="${escapeHTML(item.id)}" aria-label="打卡">${PLUS_SVG}</button>
            </div>
          </div>
        `;
      } else {
        return `
          <div class="list-row" data-open-detail="${escapeHTML(item.dirId)}">
            <div class="row-thumb" style="background:${c.bg};"><span>${c.emoji}</span></div>
            <div class="row-info">
              <div class="row-title">${escapeHTML(item.name)}</div>
              <div class="row-sub">${escapeHTML(item.enName)} · ${escapeHTML(item.district)}</div>
              <div class="row-meta">
                <span class="row-pill is-dir">香港美食庫</span>
                <span>★ ${item.avgScore.toFixed(1)} / 5</span>
                <span>• ${(item.dishes || [])[0] || ''}</span>
              </div>
            </div>
            <div class="search-row-actions">
              <button type="button" class="search-orb" data-action="bookmark-dir" data-dir-id="${escapeHTML(item.dirId)}" title="加入想去清單" aria-label="加入想去">${BOOKMARK_SVG(false)}</button>
              <button type="button" class="search-orb is-plus" data-action="open-checkin-dir" data-dir-id="${escapeHTML(item.dirId)}" title="食咗！打卡加入" aria-label="打卡加入">${PLUS_SVG}</button>
            </div>
          </div>
        `;
      }
    })
    .join('');

  container.innerHTML = `
    ${rowsHTML || `<div style="text-align:center;padding:24px 12px;color:var(--text-muted);font-size:13.5px;">香港美食庫暫無「${escapeHTML(query)}」</div>`}
    <div class="quick-add-custom">
      <div>
        <div style="font-size:13.5px;font-weight:700;">自訂新增「${escapeHTML(query)}」</div>
        <div style="font-size:11.5px;color:var(--text-soft);">填寫地址、相片與食評加入你嘅圖鑒</div>
      </div>
      <button type="button" class="ios-btn-secondary" style="background:var(--terra);border-color:var(--terra);" data-action="quick-add-query">＋ 自訂新增</button>
    </div>
  `;
}

/* ---------------- 10. Settings Profile Summary, Detail Sheet, Passport Modal ---------------- */

export function renderSettingsSummary(container, profile, restaurants) {
  const stats = computeStats(restaurants);
  container.innerHTML = `
    <div class="sp-avatar">${escapeHTML(profile.avatar)}</div>
    <div style="min-width:0;flex:1;">
      <div class="sp-name">${escapeHTML(profile.name)} <span style="font-size:12px;color:var(--amber);font-weight:700;">Lv.${stats.currentRank.level} ${stats.currentRank.title}</span></div>
      <div class="sp-sub">${escapeHTML(profile.handle || '')} · 已解鎖 ${stats.eatenCount} 間餐廳 · 食咗 ${stats.totalVisits} 次</div>
    </div>
  `;
}

export function renderDetailModal(container, item, anchorLocation = null) {
  const isNearby = item._source === 'nearby' || (!item.id && Boolean(item.dirId));
  const cuisine = getCuisineMeta(item.cuisine);
  const verdict = getVerdictMeta(item.verdict);
  const isWish = !isNearby && item.status === 'wishlist';
  const visits = [...(item.visits || [])].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const km = anchorLocation ? distanceKm(anchorLocation.lat, anchorLocation.lng, item.lat, item.lng) : 999;
  const distStr = formatDistanceLabel(km);
  const score = Number(isNearby ? item.avgScore || 4.5 : item.rating || 0).toFixed(1);
  const gmapsUrl = buildGoogleMapsUrl(item);

  const heroMedia = item.photo
    ? `<img src="${escapeHTML(item.photo)}" alt="${escapeHTML(item.name)}" />`
    : `<div class="dex-card-fallback" style="background:linear-gradient(155deg,${cuisine.bg},#171310);"><span style="font-size:52px;">${cuisine.emoji}</span></div>`;

  const kickerText = isNearby
    ? `✨ 附近好店${distStr ? ` · 📍 ${distStr}` : ''}`
    : `${formatDexNumber(item.dexNumber)} · ${isWish ? '想去清單' : `${verdict.emoji} ${verdict.label}`}${distStr ? ` · 📍 ${distStr}` : ''}`;

  const checkinAttr = isNearby
    ? `data-action="open-checkin-dir" data-dir-id="${escapeHTML(item.dirId)}"`
    : `data-action="open-checkin" data-id="${escapeHTML(item.id)}"`;

  const bookmarkAttr = isNearby
    ? `data-action="bookmark-dir" data-dir-id="${escapeHTML(item.dirId)}"`
    : `data-action="toggle-wishlist" data-id="${escapeHTML(item.id)}"`;

  const visitsHTML = visits.length
    ? visits
        .map(
          (v) => `
          <div class="visit-row-dark">
            <div>
              <strong style="color:#fff;">${formatDateNice(v.date)}</strong>
              ${v.meal ? `<span class="row-pill" style="margin-left:6px;">${getMealLabel(v.meal)}</span>` : ''}
              ${v.companions ? `<span style="color:var(--text-muted);margin-left:8px;">👥 ${escapeHTML(v.companions)}</span>` : ''}
              ${v.note ? `<div style="color:var(--text-soft);margin-top:3px;">${escapeHTML(v.note)}</div>` : ''}
            </div>
            <button type="button" class="visit-del-btn" data-action="delete-visit" data-id="${escapeHTML(item.id)}" data-visit-id="${escapeHTML(v.id)}" title="刪除此打卡">✕</button>
          </div>
        `
        )
        .join('')
    : `<div style="color:var(--text-muted);font-size:13px;">尚未有打卡紀錄</div>`;

  const notesText = item.notes || item.vibe || '';

  container.innerHTML = `
    <div class="ios-sheet-grabber"></div>
    <button type="button" class="ios-close-btn" data-close-modal="modal-detail" aria-label="關閉">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
    </button>

    <div class="ios-sheet-scroll" style="padding-top:6px;">
      <span class="sheet-kicker">${escapeHTML(kickerText)}</span>
      <h2 class="ios-large-title" id="detail-title" style="margin:2px 0 3px;font-size:24px;padding-right:42px;">${escapeHTML(item.name)}</h2>
      ${item.enName ? `<div style="font-size:13px;color:var(--text-muted);margin-bottom:6px;">${escapeHTML(item.enName)}</div>` : ''}

      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:7px;font-size:13px;color:var(--text-soft);margin-bottom:14px;">
        ${!isWish ? `<span style="color:var(--amber);font-weight:800;">★ ${score}</span><span>•</span>` : ''}
        <span>${cuisine.emoji} ${cuisine.label}</span>
        <span>•</span>
        <span>${escapeHTML(item.price || '$$')}</span>
        <span>•</span>
        <span>📍 ${escapeHTML(item.district || '香港')}</span>
      </div>

      <!-- Google Maps-style Horizontal Action Pills -->
      <div class="info-action-rail">
        <a class="info-pill-btn is-gmaps" href="${escapeHTML(gmapsUrl)}" target="_blank" rel="noopener noreferrer">🗺️ 路線導航</a>
        <button type="button" class="info-pill-btn is-primary" ${checkinAttr}>${isNearby || isWish ? '✓ 食咗打卡' : '＋ 再食打卡'}</button>
        <button type="button" class="info-pill-btn ${isWish ? 'is-saved' : ''}" ${bookmarkAttr}>🔖 ${isWish ? '已收藏' : '想去清單'}</button>
        ${!isNearby ? `<button type="button" class="info-pill-btn" data-action="locate-on-map" data-id="${escapeHTML(item.id)}">📍 地圖</button>` : ''}
      </div>

      <!-- Photo Preview Banner -->
      <div style="border-radius:16px;overflow:hidden;height:175px;margin-bottom:14px;border:1px solid var(--border);background:#221a16;">
        ${heroMedia}
      </div>

      ${item.address ? `<div class="detail-card-box"><div class="detail-box-label">地址 ADDRESS</div><div style="font-size:13.5px;">🗺️ ${escapeHTML(item.address)}</div></div>` : ''}

      ${
        item.dishes && item.dishes.length
          ? `<div class="detail-card-box"><div class="detail-box-label">${isWish || isNearby ? '招牌必試菜式' : '必點菜式 MUST-ORDER'}</div><div class="dark-chips">${item.dishes.map((d) => `<span class="dark-chip">${escapeHTML(d)}</span>`).join('')}</div></div>`
          : ''
      }

      ${
        notesText
          ? `<div class="detail-card-box"><div class="detail-box-label">${isNearby ? '餐廳亮點' : '食評筆記 NOTES'}</div><div style="font-size:13.5px;color:var(--text-soft);white-space:pre-wrap;">${escapeHTML(notesText)}</div></div>`
          : ''
      }

      ${
        !isNearby
          ? `
            <div class="detail-card-box">
              <div class="detail-box-label">打卡足跡 VISIT LOG (${visits.length})</div>
              <div>${visitsHTML}</div>
            </div>
            <div class="detail-footer-actions">
              <button type="button" class="ios-btn-danger" data-action="delete-entry" data-id="${escapeHTML(item.id)}">刪除圖鑒</button>
              <button type="button" class="ios-btn-secondary" data-action="edit-entry" data-id="${escapeHTML(item.id)}">✎ 完整編輯</button>
            </div>
          `
          : ''
      }
    </div>
  `;
}

export function renderPassportModal(container, restaurants) {
  const eaten = restaurants.filter((r) => r.status === 'eaten');
  const stats = computeStats(restaurants);
  const standardDistricts = DISTRICTS.filter((d) => d.id !== '__custom__');
  const customDistricts = Array.from(
    new Set(eaten.map((r) => r.district).filter((d) => d && !standardDistricts.some((sd) => sd.id === d)))
  ).map((d) => ({ id: d, short: d.slice(0, 3) }));

  const allDistricts = [...standardDistricts, ...customDistricts];
  const badges = computeAchievements(restaurants);
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  container.innerHTML = `
    <span class="sheet-kicker">EAT PASSPORT · 踩點印章</span>
    <h2 class="ios-large-title" id="passport-title">地區護照 &amp; 成就</h2>

    <div class="detail-box-label" style="margin-bottom:10px;">已踩點地區 (${stats.districtCount}) — 點擊已蓋印地區篩選</div>
    <div class="passport-grid-dark">
      ${allDistricts
        .map((d) => {
          const count = eaten.filter((r) => r.district === d.id).length;
          const stamped = count > 0;
          return `
            <div class="stamp-box-dark ${stamped ? 'is-stamped' : ''}" ${stamped ? `data-jump-district="${escapeHTML(d.id)}"` : ''}>
              <div class="stamp-circle-dark">${escapeHTML(d.short.slice(0, 3))}</div>
              <div style="font-size:12.5px;font-weight:700;">${escapeHTML(d.short)}</div>
              <div style="font-size:11px;opacity:.7;">${stamped ? `${count} 間已蓋印` : '未踩點'}</div>
            </div>
          `;
        })
        .join('')}
    </div>

    <div class="detail-box-label" style="margin-bottom:10px;">美食成就徽章 (${unlockedCount}/${badges.length})</div>
    <div class="badges-list-dark">
      ${badges
        .map(
          (b) => `
          <div class="badge-row-dark ${b.unlocked ? 'is-unlocked' : ''}">
            <span style="font-size:24px;">${b.icon}</span>
            <div style="flex:1;">
              <div style="font-size:14px;font-weight:700;color:#fff;">${b.title} ${b.unlocked ? '✓' : ''}</div>
              <div style="font-size:12px;color:var(--text-soft);">${b.desc}</div>
            </div>
          </div>
        `
        )
        .join('')}
    </div>
  `;
}
