import {
  AVATAR_OPTIONS,
  CUISINES,
  DEFAULT_LOCATION,
  DISTRICTS,
  HK_DIRECTORY,
  MEAL_SLOTS,
  distanceKm,
  getCuisineMeta,
  getDistrictCoords,
} from './data.js';
import {
  clearAllEntries,
  compressImageFile,
  exportBackupJSON,
  loadProfile,
  loadRestaurants,
  resetToDemo,
  saveProfile,
  saveRestaurants,
} from './storage.js';
import {
  escapeHTML,
  filterByScope,
  getLatestVisitDate,
  renderBistroReceipt,
  renderCategoryPills,
  renderDetailModal,
  renderDexCards,
  renderDistrictStrip,
  renderFilterRow,
  renderHistoryList,
  renderMapPinPreview,
  renderMatchOverlay,
  renderPassportModal,
  renderRegularHaunts,
  renderSearchResults,
  renderSettingsSummary,
  renderShortlistOverlay,
} from './render.js';
import { renderShareCard } from './shareCard.js';
import { BottomSheetController } from './sheet.js';
import { EatMapController } from './map.js';
import { SwipeDeckController } from './swipeDeck.js';

const SORT_CYCLE = ['recent', 'rating', 'visits', 'dex'];

const state = {
  restaurants: loadRestaurants(),
  profile: loadProfile(),
  stageMode: 'map', // 'map' (default: Kai Tak!) | 'decide' (食咩好？) | 'dex' (圖鑒)
  stageCat: 'all',
  showNearbyOnMap: true,
  anchorLocation: { ...DEFAULT_LOCATION },
  decidePool: 'kaitak', // 'kaitak' | 'gps' | 'wishlist' | 'all'
  shortlist: [], // items user swiped right ("有興趣") on during this session
  selectedPin: null,
  sheetFilters: {
    search: '',
    searchSort: 'popular',
    scope: 'all',
    district: 'all',
    sort: 'recent',
  },
  editingPhotoData: '',
  shareTheme: 'izakaya',
};

const els = {
  viewport: document.getElementById('app-viewport'),
  paneMap: document.getElementById('pane-map'),
  paneDecide: document.getElementById('pane-decide'),
  paneDex: document.getElementById('pane-dex'),
  dexCuisineStrip: document.getElementById('dex-cuisine-strip'),
  dexSummaryLine: document.getElementById('dex-summary-line'),
  dexCardGrid: document.getElementById('dex-card-grid'),
  mapCanvas: document.getElementById('map-canvas'),
  mapCategoryPills: document.getElementById('map-category-pills'),
  mapPinPreview: document.getElementById('map-pin-preview'),
  btnMapLocation: document.getElementById('btn-map-location'),
  mapLocLabel: document.getElementById('map-loc-label'),
  btnToggleNearby: document.getElementById('btn-toggle-nearby'),
  btnMapRecenter: document.getElementById('btn-map-recenter'),
  sheetDimmer: document.getElementById('sheet-dimmer'),

  // "食咩好？" Swipe Deck
  decideAmbient: document.getElementById('decide-ambient'),
  decidePoolPills: document.getElementById('decide-pool-pills'),
  btnOpenShortlist: document.getElementById('btn-open-shortlist'),
  shortlistCount: document.getElementById('shortlist-count'),
  decideCounter: document.getElementById('decide-counter'),
  swipeDeck: document.getElementById('swipe-deck'),
  btnSwipeUndo: document.getElementById('btn-swipe-undo'),
  btnSwipePass: document.getElementById('btn-swipe-pass'),
  btnSwipeLater: document.getElementById('btn-swipe-later'),
  btnSwipeWant: document.getElementById('btn-swipe-want'),
  decideMatchOverlay: document.getElementById('decide-match-overlay'),

  // Bottom sheet
  bottomSheet: document.getElementById('bottom-sheet'),
  sheetGrabZone: document.getElementById('sheet-grab-zone'),
  sheetTopBar: document.getElementById('sheet-top-bar'),
  sheetScroll: document.getElementById('sheet-scroll'),
  searchInput: document.getElementById('bottom-search-input'),
  searchClear: document.getElementById('bottom-search-clear'),
  btnQuickCamera: document.getElementById('btn-quick-camera'),
  btnSheetRight: document.getElementById('btn-sheet-right'),
  filterRow: document.getElementById('sheet-filter-row'),
  searchSortRow: document.getElementById('search-sort-row'),
  searchResultsSection: document.getElementById('search-results-section'),
  eatProfileSections: document.getElementById('eat-profile-sections'),
  receiptSection: document.getElementById('receipt-section'),
  hauntsSection: document.getElementById('haunts-section'),
  passportStripSection: document.getElementById('passport-strip-section'),
  historySection: document.getElementById('history-section'),

  // Quick Check-in Modal
  modalCheckin: document.getElementById('modal-checkin'),
  checkinForm: document.getElementById('checkin-form'),
  checkinTargetId: document.getElementById('checkin-target-id'),
  checkinDirId: document.getElementById('checkin-dir-id'),
  checkinHead: document.getElementById('checkin-restaurant-head'),
  checkinStarPicker: document.getElementById('checkin-star-picker'),
  checkinRating: document.getElementById('checkin-rating'),
  checkinRatingText: document.getElementById('checkin-rating-text'),
  checkinDate: document.getElementById('checkin-date'),
  checkinMealPills: document.getElementById('checkin-meal-pills'),
  checkinMeal: document.getElementById('checkin-meal'),
  checkinVerdictPicker: document.getElementById('checkin-verdict-picker'),
  checkinVerdict: document.getElementById('checkin-verdict'),
  checkinCompanions: document.getElementById('checkin-companions'),
  checkinNotes: document.getElementById('checkin-notes'),

  // Other Modals
  modalSettings: document.getElementById('modal-settings'),
  settingsProfileSummary: document.getElementById('settings-profile-summary'),
  modalDetail: document.getElementById('modal-detail'),
  detailContent: document.getElementById('detail-content'),
  modalEntry: document.getElementById('modal-entry'),
  modalProfile: document.getElementById('modal-profile'),
  modalPassport: document.getElementById('modal-passport'),
  passportModalContent: document.getElementById('passport-modal-content'),
  modalShare: document.getElementById('modal-share'),

  // Full Entry Form
  entryForm: document.getElementById('entry-form'),
  entryId: document.getElementById('entry-id'),
  entryTitle: document.getElementById('modal-entry-title'),
  entryKicker: document.getElementById('modal-entry-kicker'),
  entryName: document.getElementById('entry-name'),
  entryEnName: document.getElementById('entry-en-name'),
  entryCuisine: document.getElementById('entry-cuisine'),
  entryDistrict: document.getElementById('entry-district'),
  customDistrictWrap: document.getElementById('custom-district-wrap'),
  entryCustomDistrict: document.getElementById('entry-custom-district'),
  entryPrice: document.getElementById('entry-price'),
  entryAddress: document.getElementById('entry-address'),
  eatenFields: document.getElementById('eaten-fields'),
  starPicker: document.getElementById('star-picker'),
  ratingDisplay: document.getElementById('rating-display'),
  entryRating: document.getElementById('entry-rating'),
  verdictPicker: document.getElementById('verdict-picker'),
  entryVerdict: document.getElementById('entry-verdict'),
  entryDate: document.getElementById('entry-date'),
  entryCompanions: document.getElementById('entry-companions'),
  entryDishes: document.getElementById('entry-dishes'),
  entryNotes: document.getElementById('entry-notes'),
  photoFile: document.getElementById('entry-photo-file'),
  photoTrigger: document.getElementById('photo-trigger'),
  photoPreview: document.getElementById('photo-preview'),
  photoPreviewImg: document.getElementById('photo-preview-img'),
  photoRemove: document.getElementById('photo-remove'),

  // Profile Form
  profileForm: document.getElementById('profile-form'),
  avatarPicker: document.getElementById('avatar-picker'),
  profileAvatar: document.getElementById('profile-avatar'),
  profileName: document.getElementById('profile-name'),
  profileHandle: document.getElementById('profile-handle'),
  profileCity: document.getElementById('profile-city'),
  profileFav: document.getElementById('profile-fav'),
  profileBio: document.getElementById('profile-bio'),

  // Share Card
  shareCanvas: document.getElementById('share-canvas'),
  shareThemes: document.getElementById('share-themes'),
  btnDownloadCard: document.getElementById('btn-download-card'),

  // Misc
  jsonImportInput: document.getElementById('json-import-input'),
  toastStack: document.getElementById('toast-stack'),
};

let sheetCtrl = null;
let mapCtrl = null;
let swipeCtrl = null;

/* ---------------- Toast ---------------- */

function showToast(message, icon = '✨') {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>${icon}</span><span>${escapeHTML(message)}</span>`;
  els.toastStack.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-6px)';
    toast.style.transition = 'all 0.2s ease';
    setTimeout(() => toast.remove(), 220);
  }, 2300);
}

/* ---------------- Queries ---------------- */

function getDexFilteredRestaurants() {
  const cat = state.stageCat;
  let list = [...state.restaurants];
  if (cat === 'wishlist') list = list.filter((r) => r.status === 'wishlist');
  else if (cat !== 'all') list = list.filter((r) => r.cuisine === cat);
  return list.sort((a, b) => (a.dexNumber || 0) - (b.dexNumber || 0));
}

function getMapPins() {
  const saved = getDexFilteredRestaurants().map((r) => ({ ...r, _source: 'mine' }));
  if (!state.showNearbyOnMap || state.stageCat === 'wishlist') return saved;

  const savedNames = new Set(state.restaurants.map((r) => r.name.toLowerCase()));
  const nearby = HK_DIRECTORY.filter((d) => {
    if (savedNames.has(d.name.toLowerCase())) return false;
    if (state.stageCat !== 'all' && d.cuisine !== state.stageCat) return false;
    return true;
  }).map((d) => ({ ...d, _source: 'nearby' }));

  return [...saved, ...nearby];
}

function getDecideDeckItems() {
  const anchor = state.anchorLocation;
  const savedNames = new Set(state.restaurants.map((r) => r.name.toLowerCase()));

  if (state.decidePool === 'wishlist') {
    return state.restaurants
      .filter((r) => r.status === 'wishlist')
      .sort((a, b) => distanceKm(anchor.lat, anchor.lng, a.lat, a.lng) - distanceKm(anchor.lat, anchor.lng, b.lat, b.lng));
  }

  // Merge user restaurants + HK directory without duplicates
  const allCandidates = [
    ...state.restaurants,
    ...HK_DIRECTORY.filter((d) => !savedNames.has(d.name.toLowerCase())),
  ];

  // Sort by distance from anchor (default Kai Tak!)
  const sorted = [...allCandidates].sort(
    (a, b) => distanceKm(anchor.lat, anchor.lng, a.lat, a.lng) - distanceKm(anchor.lat, anchor.lng, b.lat, b.lng)
  );

  if (state.decidePool === 'kaitak' || state.decidePool === 'gps') {
    const withinNearby = sorted.filter((r) => distanceKm(anchor.lat, anchor.lng, r.lat, r.lng) <= 2.2);
    return withinNearby.length >= 4 ? withinNearby : sorted.slice(0, 10);
  }

  return sorted;
}

function getSheetHistory() {
  const { scope, district, sort } = state.sheetFilters;
  let list = filterByScope(state.restaurants, scope);
  if (district !== 'all') list = list.filter((r) => r.district === district);
  const copy = [...list];
  copy.sort((a, b) => {
    if (sort === 'rating') return (b.rating || 0) - (a.rating || 0);
    if (sort === 'visits') return (b.visits || []).length - (a.visits || []).length;
    if (sort === 'dex') return (a.dexNumber || 0) - (b.dexNumber || 0);
    return getLatestVisitDate(b).localeCompare(getLatestVisitDate(a)) || (b.dexNumber || 0) - (a.dexNumber || 0);
  });
  return copy;
}

/* ---------------- Location Helper (Kai Tak default + optional GPS) ---------------- */

function requestUserLocation(onDone) {
  if (!navigator.geolocation) {
    showToast('瀏覽器未支援定位，繼續使用啟德中心', '📍');
    if (onDone) onDone(false);
    return;
  }
  showToast('正在偵測你附近位置...', '🧭');
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      state.anchorLocation = {
        name: '你嘅附近',
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
      };
      els.mapLocLabel.textContent = '你嘅附近 (GPS)';
      mapCtrl.setAnchor(state.anchorLocation, true);
      swipeCtrl.setAnchor(state.anchorLocation);
      if (state.stageMode === 'decide') refreshDecideDeck(true);
      showToast('已切換到你附近嘅餐廳！', '📍');
      if (onDone) onDone(true);
    },
    () => {
      state.anchorLocation = { ...DEFAULT_LOCATION };
      els.mapLocLabel.textContent = '啟德附近';
      mapCtrl.setAnchor(state.anchorLocation, true);
      swipeCtrl.setAnchor(state.anchorLocation);
      showToast('未能取得定位，已預設顯示啟德附近', '📍');
      if (onDone) onDone(false);
    },
    { timeout: 4500 }
  );
}

/* ---------------- Stage & Sheet Rendering ---------------- */

function setStageMode(mode) {
  state.stageMode = ['map', 'decide', 'dex'].includes(mode) ? mode : 'map';
  els.viewport.dataset.stage = state.stageMode;

  document.querySelectorAll('[data-stage-tab]').forEach((btn) => {
    const active = btn.dataset.stageTab === state.stageMode;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  els.paneMap.hidden = state.stageMode !== 'map';
  els.paneDecide.hidden = state.stageMode !== 'decide';
  els.paneDex.hidden = state.stageMode !== 'dex';

  // Lower bottom sheet on Map & Swipe Deck for maximum map/poster viewing room; taller peek on 圖鑒
  if (sheetCtrl) {
    const peekPx = state.stageMode === 'map' ? 88 : state.stageMode === 'decide' ? 92 : 206;
    sheetCtrl.setPeekHeight(peekPx, true);
  }

  if (state.stageMode === 'map') {
    mapCtrl.init();
    mapCtrl.updatePins(getMapPins());
  } else if (state.stageMode === 'decide') {
    els.decideMatchOverlay.hidden = true;
    refreshDecideDeck(false);
  }
}

function updateShortlistUI() {
  const count = state.shortlist.length;
  els.shortlistCount.textContent = String(count);
  els.btnOpenShortlist.hidden = count === 0;
  // Re-trigger subtle pop animation on add
  if (count > 0) {
    els.btnOpenShortlist.style.animation = 'none';
    void els.btnOpenShortlist.offsetWidth;
    els.btnOpenShortlist.style.animation = '';
  }
}

function refreshDecideDeck(reset = true) {
  if (!swipeCtrl) return;
  if (reset) {
    state.shortlist = [];
    updateShortlistUI();
  }
  swipeCtrl.setAnchor(state.anchorLocation);
  swipeCtrl.setItems(getDecideDeckItems(), reset);
}

function updateSearchModeUI() {
  const isSearching = state.sheetFilters.search.trim().length > 0;
  els.searchClear.hidden = !isSearching;
  els.filterRow.hidden = isSearching;
  els.searchSortRow.hidden = !isSearching;
  els.searchResultsSection.hidden = !isSearching;
  els.eatProfileSections.hidden = isSearching;

  const userIcon = els.btnSheetRight.querySelector('.ico-user');
  const closeIcon = els.btnSheetRight.querySelector('.ico-close');
  if (isSearching) {
    userIcon.setAttribute('hidden', '');
    closeIcon.removeAttribute('hidden');
  } else {
    userIcon.removeAttribute('hidden');
    closeIcon.setAttribute('hidden', '');
  }
  const label = isSearching ? '結束搜尋' : '設定與食家檔案';
  els.btnSheetRight.title = label;
  els.btnSheetRight.setAttribute('aria-label', label);
}

function renderStage() {
  renderCategoryPills(els.dexCuisineStrip, state.stageCat);
  renderCategoryPills(els.mapCategoryPills, state.stageCat);
  renderDexCards(els.dexCardGrid, els.dexSummaryLine, getDexFilteredRestaurants(), state.restaurants.length);

  if (mapCtrl) {
    const pins = getMapPins();
    mapCtrl.updatePins(pins);
  }
}

function renderSheet() {
  updateSearchModeUI();
  const q = state.sheetFilters.search.trim();

  if (q) {
    renderSearchResults(els.searchResultsSection, q, state.restaurants, state.sheetFilters.searchSort);
    return;
  }

  renderFilterRow(els.filterRow, state.restaurants, state.sheetFilters.scope);
  renderBistroReceipt(els.receiptSection, state.profile, state.restaurants, state.sheetFilters.scope);
  renderRegularHaunts(els.hauntsSection, state.restaurants);
  renderDistrictStrip(els.passportStripSection, state.restaurants, state.sheetFilters.district);
  renderHistoryList(els.historySection, getSheetHistory(), state.sheetFilters.sort);
}

function renderAll() {
  renderStage();
  renderSheet();
  renderSettingsSummary(els.settingsProfileSummary, state.profile, state.restaurants);
}

/* ---------------- Pickers & Modals ---------------- */

function initStaticPickers() {
  const cuisineOpts = CUISINES.map((c) => `<option value="${c.id}">${c.emoji} ${c.label}</option>`).join('');
  els.entryCuisine.innerHTML = cuisineOpts;
  els.profileFav.innerHTML = cuisineOpts;

  els.entryDistrict.innerHTML = DISTRICTS.map((d) =>
    d.id === '__custom__' ? `<option value="__custom__">＋ 其他自訂地區...</option>` : `<option value="${d.id}">${d.id}</option>`
  ).join('');

  const steps = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
  const stepsHTML = steps.map((val) => `<button type="button" class="star-step" data-rating="${val}">★ ${val.toFixed(1)}</button>`).join('');
  els.starPicker.innerHTML = stepsHTML;
  els.checkinStarPicker.innerHTML = stepsHTML;

  els.checkinMealPills.innerHTML = MEAL_SLOTS.map(
    (m) => `<button type="button" class="meal-pill ${m.id === 'dinner' ? 'is-active' : ''}" data-meal="${m.id}">${m.label}</button>`
  ).join('');

  els.avatarPicker.innerHTML = AVATAR_OPTIONS.map(
    (emoji) => `<button type="button" class="avatar-opt" data-avatar="${emoji}">${emoji}</button>`
  ).join('');
}

function setCheckinRating(val) {
  const num = Number(val) || 4.5;
  els.checkinRating.value = String(num);
  els.checkinRatingText.textContent = `${num.toFixed(1)} / 5`;
  els.checkinStarPicker.querySelectorAll('.star-step').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.rating) === num));
}

function setCheckinMeal(mealId) {
  els.checkinMeal.value = mealId;
  els.checkinMealPills.querySelectorAll('.meal-pill').forEach((b) => b.classList.toggle('is-active', b.dataset.meal === mealId));
}

function setCheckinVerdict(verdict) {
  els.checkinVerdict.value = verdict;
  els.checkinVerdictPicker.querySelectorAll('.verdict-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.verdict === verdict));
}

function setFormRating(val) {
  const num = Number(val) || 4.5;
  els.entryRating.value = String(num);
  els.ratingDisplay.textContent = `${num.toFixed(1)} / 5.0`;
  els.starPicker.querySelectorAll('.star-step').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.rating) === num));
}

function setFormVerdict(verdict) {
  els.entryVerdict.value = verdict;
  els.verdictPicker.querySelectorAll('.verdict-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.verdict === verdict));
}

function setFormPhoto(dataUrl) {
  state.editingPhotoData = dataUrl || '';
  if (state.editingPhotoData) {
    els.photoPreviewImg.src = state.editingPhotoData;
    els.photoPreview.hidden = false;
    els.photoTrigger.hidden = true;
  } else {
    els.photoPreviewImg.src = '';
    els.photoPreview.hidden = true;
    els.photoTrigger.hidden = false;
  }
}

function toggleEatenFields() {
  const status = els.entryForm.querySelector('input[name="entryStatus"]:checked')?.value || 'eaten';
  els.eatenFields.hidden = status === 'wishlist';
}

function openModal(el) {
  el.hidden = false;
  if (el === els.modalDetail) {
    els.viewport.classList.add('is-info-open');
    if (sheetCtrl) sheetCtrl.dismiss();
  }
}

function closeModal(el) {
  el.hidden = true;
  if (el === els.modalDetail) {
    els.modalDetail.classList.remove('is-map-info');
    els.viewport.classList.remove('is-info-open');
    if (state.selectedPin) {
      state.selectedPin = null;
      if (mapCtrl) mapCtrl.selectPin(null);
    }
    // Restore exact previous bottom sheet view & state!
    if (sheetCtrl) sheetCtrl.restore();
  }
}

/* ---------------- 1-Screen Quick Check-In ---------------- */

function openQuickCheckin({ restaurantId = null, dirId = null } = {}) {
  els.checkinForm.reset();
  els.checkinDate.value = new Date().toISOString().slice(0, 10);

  const hr = new Date().getHours();
  setCheckinMeal(hr < 11 ? 'breakfast' : hr < 14 ? 'lunch' : hr < 17 ? 'tea' : hr < 22 ? 'dinner' : 'supper');

  let target = null;
  if (restaurantId) {
    target = state.restaurants.find((r) => r.id === restaurantId);
    els.checkinTargetId.value = restaurantId;
    els.checkinDirId.value = '';
  } else if (dirId) {
    target = HK_DIRECTORY.find((d) => d.dirId === dirId);
    els.checkinTargetId.value = '';
    els.checkinDirId.value = dirId;
  }
  if (!target) return;

  const c = getCuisineMeta(target.cuisine);
  const thumb = target.photo ? `<img src="${escapeHTML(target.photo)}" alt="${escapeHTML(target.name)}" />` : `<span>${c.emoji}</span>`;
  els.checkinHead.innerHTML = `
    <div class="checkin-thumb">${thumb}</div>
    <div style="min-width:0;flex:1;">
      <div style="font-family:var(--font-serif);font-size:19px;font-weight:900;">${escapeHTML(target.name)}</div>
      <div style="font-size:12.5px;color:var(--text-soft);margin-top:2px;">${c.emoji} ${escapeHTML(target.district)} · ${escapeHTML(target.price || '$$')}</div>
    </div>
  `;

  setCheckinRating(target.rating > 0 ? target.rating : target.avgScore ? Math.round(target.avgScore * 2) / 2 : 4.5);
  setCheckinVerdict(target.verdict || 'must-return');
  els.checkinCompanions.value = '';
  els.checkinNotes.value = '';
  openModal(els.modalCheckin);
}

function handleCheckinSubmit(e) {
  e.preventDefault();
  const targetId = els.checkinTargetId.value;
  const dirId = els.checkinDirId.value;
  const rating = Number(els.checkinRating.value) || 4.5;
  const date = els.checkinDate.value || new Date().toISOString().slice(0, 10);
  const meal = els.checkinMeal.value || 'dinner';
  const verdict = els.checkinVerdict.value || 'must-return';
  const companions = els.checkinCompanions.value.trim();
  const note = els.checkinNotes.value.trim();
  const newVisit = { id: `v-${Date.now()}`, date, meal, companions, note };

  if (targetId) {
    const r = state.restaurants.find((item) => item.id === targetId);
    if (!r) return;
    const wasWish = r.status === 'wishlist';
    r.status = 'eaten';
    r.rating = rating;
    r.verdict = verdict;
    if (note && !r.notes) r.notes = note;
    r.visits = r.visits || [];
    r.visits.unshift(newVisit);
    saveRestaurants(state.restaurants);
    closeModal(els.modalCheckin);
    if (!els.modalDetail.hidden) renderDetailModal(els.detailContent, r, state.anchorLocation);
    renderAll();
    showToast(wasWish ? `已解鎖「${r.name}」圖鑒！` : `「${r.name}」食咗 +1（累計 ${r.visits.length} 次）`, '💮');
  } else if (dirId) {
    const dir = HK_DIRECTORY.find((d) => d.dirId === dirId);
    if (!dir) return;
    const nextNum = state.restaurants.reduce((m, r) => Math.max(m, r.dexNumber || 0), 0) + 1;
    const created = {
      id: `r-${Date.now()}`,
      dexNumber: nextNum,
      name: dir.name,
      enName: dir.enName,
      cuisine: dir.cuisine,
      district: dir.district,
      address: dir.address,
      lat: dir.lat,
      lng: dir.lng,
      price: dir.price,
      status: 'eaten',
      rating,
      verdict,
      dishes: [...(dir.dishes || [])],
      notes: note || dir.vibe || '',
      photo: dir.photo || '',
      visits: [newVisit],
    };
    state.restaurants.push(created);
    saveRestaurants(state.restaurants);
    closeModal(els.modalCheckin);
    if (!els.modalDetail.hidden) renderDetailModal(els.detailContent, created, state.anchorLocation);
    clearSearch(false);
    renderAll();
    showToast(`蓋印成功！已解鎖 NO.${String(nextNum).padStart(3, '0')} ${dir.name}`, '🎉');
  }
}

/* ---------------- Full Add / Edit Entry Modal ---------------- */

function openAddEntryModal({ prefillId = null, prefillName = '' } = {}) {
  els.entryForm.reset();
  const today = new Date().toISOString().slice(0, 10);

  if (prefillId) {
    const r = state.restaurants.find((item) => item.id === prefillId);
    if (!r) return;
    els.entryId.value = r.id;
    els.entryKicker.textContent = `EDIT · NO.${String(r.dexNumber).padStart(3, '0')}`;
    els.entryTitle.textContent = `編輯「${r.name}」`;
    els.entryForm.querySelector(`input[name="entryStatus"][value="${r.status}"]`).checked = true;
    els.entryName.value = r.name || '';
    els.entryEnName.value = r.enName || '';
    els.entryCuisine.value = r.cuisine || 'chachaanteng';
    els.entryPrice.value = r.price || '$$';
    els.entryAddress.value = r.address || '';

    if (DISTRICTS.some((d) => d.id === r.district)) {
      els.entryDistrict.value = r.district;
      els.customDistrictWrap.hidden = true;
      els.entryCustomDistrict.value = '';
    } else {
      els.entryDistrict.value = '__custom__';
      els.customDistrictWrap.hidden = false;
      els.entryCustomDistrict.value = r.district || '';
    }

    setFormRating(r.rating > 0 ? r.rating : 4.5);
    setFormVerdict(r.verdict || 'recommended');
    const latest = (r.visits || [])[0];
    els.entryDate.value = latest?.date || today;
    els.entryCompanions.value = latest?.companions || '';
    els.entryDishes.value = (r.dishes || []).join(', ');
    els.entryNotes.value = r.notes || '';
    setFormPhoto(r.photo || '');
  } else {
    els.entryId.value = '';
    const nextNum = state.restaurants.reduce((m, r) => Math.max(m, r.dexNumber || 0), 0) + 1;
    els.entryKicker.textContent = `NEW ENTRY · NO.${String(nextNum).padStart(3, '0')}`;
    els.entryTitle.textContent = '自訂新增餐廳';
    els.entryForm.querySelector('input[name="entryStatus"][value="eaten"]').checked = true;
    els.entryName.value = prefillName;
    els.entryCuisine.value = 'chachaanteng';
    els.entryDistrict.value = '啟德 / 九龍城';
    els.customDistrictWrap.hidden = true;
    els.entryPrice.value = '$$';
    setFormRating(4.5);
    setFormVerdict('must-return');
    els.entryDate.value = today;
    setFormPhoto('');
  }

  toggleEatenFields();
  openModal(els.modalEntry);
  setTimeout(() => els.entryName.focus(), 80);
}

function handleEntrySubmit(e) {
  e.preventDefault();
  const id = els.entryId.value;
  const status = els.entryForm.querySelector('input[name="entryStatus"]:checked')?.value || 'eaten';
  const name = els.entryName.value.trim();
  if (!name) return;

  let district = els.entryDistrict.value;
  if (district === '__custom__') district = els.entryCustomDistrict.value.trim() || '其他地區';

  const dishes = els.entryDishes.value
    .split(/[,，、\n]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const rating = status === 'eaten' ? Number(els.entryRating.value) || 4.5 : 0;
  const verdict = els.entryVerdict.value || 'recommended';
  const visitDate = els.entryDate.value || new Date().toISOString().slice(0, 10);
  const companions = els.entryCompanions.value.trim();

  if (id) {
    const idx = state.restaurants.findIndex((r) => r.id === id);
    if (idx !== -1) {
      const existing = state.restaurants[idx];
      const coords = existing.district === district && typeof existing.lat === 'number'
        ? { lat: existing.lat, lng: existing.lng }
        : getDistrictCoords(district, idx + 2);
      let visits = existing.visits || [];
      if (status === 'eaten' && visits.length === 0) {
        visits = [{ id: `v-${Date.now()}`, date: visitDate, meal: 'dinner', companions, note: els.entryNotes.value.trim() }];
      }
      state.restaurants[idx] = {
        ...existing,
        name,
        enName: els.entryEnName.value.trim(),
        cuisine: els.entryCuisine.value,
        district,
        lat: coords.lat,
        lng: coords.lng,
        price: els.entryPrice.value,
        address: els.entryAddress.value.trim(),
        status,
        rating,
        verdict,
        dishes,
        notes: els.entryNotes.value.trim(),
        photo: state.editingPhotoData,
        visits,
      };
      showToast(`已更新「${name}」`, '💮');
    }
  } else {
    const nextNum = state.restaurants.reduce((m, r) => Math.max(m, r.dexNumber || 0), 0) + 1;
    const coords = getDistrictCoords(district, nextNum);
    state.restaurants.push({
      id: `r-${Date.now()}`,
      dexNumber: nextNum,
      name,
      enName: els.entryEnName.value.trim(),
      cuisine: els.entryCuisine.value,
      district,
      lat: coords.lat,
      lng: coords.lng,
      price: els.entryPrice.value,
      address: els.entryAddress.value.trim(),
      status,
      rating,
      verdict,
      dishes,
      notes: els.entryNotes.value.trim(),
      photo: state.editingPhotoData,
      visits: status === 'eaten' ? [{ id: `v-${Date.now()}`, date: visitDate, meal: 'dinner', companions, note: els.entryNotes.value.trim() }] : [],
    });
    clearSearch(false);
    showToast(status === 'eaten' ? `已解鎖 NO.${String(nextNum).padStart(3, '0')} ${name}` : `已加入想去清單：${name}`, '🎉');
  }

  saveRestaurants(state.restaurants);
  closeModal(els.modalEntry);
  renderAll();
}

/* ---------------- Other Actions ---------------- */

function bookmarkDirectoryItem(dirId) {
  const dir = HK_DIRECTORY.find((d) => d.dirId === dirId);
  if (!dir) return;
  const existing = state.restaurants.find((r) => r.name.toLowerCase() === dir.name.toLowerCase());
  if (existing) {
    showToast(`「${dir.name}」已經喺你嘅圖鑒入面`, '🔖');
    return;
  }
  const nextNum = state.restaurants.reduce((m, r) => Math.max(m, r.dexNumber || 0), 0) + 1;
  state.restaurants.push({
    id: `r-${Date.now()}`,
    dexNumber: nextNum,
    name: dir.name,
    enName: dir.enName,
    cuisine: dir.cuisine,
    district: dir.district,
    address: dir.address,
    lat: dir.lat,
    lng: dir.lng,
    price: dir.price,
    status: 'wishlist',
    rating: 0,
    verdict: 'recommended',
    dishes: [...(dir.dishes || [])],
    notes: dir.vibe || '',
    photo: dir.photo || '',
    visits: [],
  });
  saveRestaurants(state.restaurants);
  renderAll();
  showToast(`已收藏「${dir.name}」遲啲食！`, '🔖');
}

function toggleWishlist(id) {
  const r = state.restaurants.find((item) => item.id === id);
  if (!r) return;
  if (r.status === 'wishlist') {
    openQuickCheckin({ restaurantId: id });
    return;
  }
  r.status = 'wishlist';
  saveRestaurants(state.restaurants);
  renderAll();
  showToast(`已移至想去清單：${r.name}`, '🔖');
}

function deleteVisit(restaurantId, visitId) {
  const r = state.restaurants.find((item) => item.id === restaurantId);
  if (!r) return;
  r.visits = (r.visits || []).filter((v) => v.id !== visitId);
  saveRestaurants(state.restaurants);
  renderDetailModal(els.detailContent, r, state.anchorLocation);
  renderAll();
  showToast('已刪除該次打卡', '🗑️');
}

function deleteEntry(id) {
  const r = state.restaurants.find((item) => item.id === id);
  if (!r) return;
  if (!confirm(`確定要刪除「${r.name}」嘅圖鑒記錄？`)) return;
  state.restaurants = state.restaurants.filter((item) => item.id !== id);
  if (state.selectedPin && state.selectedPin.id === id) {
    state.selectedPin = null;
    renderMapPinPreview(els.mapPinPreview, null, state.anchorLocation);
  }
  saveRestaurants(state.restaurants);
  closeModal(els.modalDetail);
  renderAll();
  showToast(`已刪除「${r.name}」`, '🗑️');
}

function clearSearch(collapse = false) {
  state.sheetFilters.search = '';
  els.searchInput.value = '';
  if (collapse && sheetCtrl) sheetCtrl.collapse();
  renderSheet();
}

function openDetailModal(idOrItem, { fromMap = false } = {}) {
  const item =
    typeof idOrItem === 'string'
      ? state.restaurants.find((r) => r.id === idOrItem) || HK_DIRECTORY.find((d) => d.dirId === idOrItem)
      : idOrItem;
  if (!item) return;

  els.modalDetail.classList.toggle('is-map-info', fromMap);
  renderDetailModal(els.detailContent, item, state.anchorLocation);
  openModal(els.modalDetail);
}

function openProfileModal() {
  els.profileAvatar.value = state.profile.avatar || '🍜';
  els.avatarPicker.querySelectorAll('.avatar-opt').forEach((b) => b.classList.toggle('is-active', b.dataset.avatar === els.profileAvatar.value));
  els.profileName.value = state.profile.name || '';
  els.profileHandle.value = state.profile.handle || '';
  els.profileCity.value = state.profile.city || '';
  els.profileFav.value = state.profile.favCuisine || 'chachaanteng';
  els.profileBio.value = state.profile.bio || '';
  openModal(els.modalProfile);
}

function openPassportModal() {
  renderPassportModal(els.passportModalContent, state.restaurants);
  openModal(els.modalPassport);
}

function openShareModal() {
  openModal(els.modalShare);
  els.shareThemes.querySelectorAll('.filter-chip').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.theme === state.shareTheme));
  renderShareCard(els.shareCanvas, state.profile, state.restaurants, state.shareTheme);
}

/* ---------------- Event Bindings ---------------- */

function bindEvents() {
  // Stage Switcher: 地圖 | 食咩好 | 圖鑒
  document.querySelectorAll('[data-stage-tab]').forEach((btn) => {
    btn.addEventListener('click', () => setStageMode(btn.dataset.stageTab));
  });

  // Map Top Controls: Location pill (Kai Tak <-> GPS), Nearby toggle, Recenter
  els.btnMapLocation.addEventListener('click', () => {
    if (state.anchorLocation.name === DEFAULT_LOCATION.name) {
      requestUserLocation();
    } else {
      state.anchorLocation = { ...DEFAULT_LOCATION };
      els.mapLocLabel.textContent = '啟德附近';
      mapCtrl.setAnchor(state.anchorLocation, true);
      swipeCtrl.setAnchor(state.anchorLocation);
      showToast('已返回啟德 Kai Tak 預設範圍', '📍');
    }
  });

  els.btnToggleNearby.addEventListener('click', () => {
    state.showNearbyOnMap = !state.showNearbyOnMap;
    els.btnToggleNearby.classList.toggle('is-active', state.showNearbyOnMap);
    state.selectedPin = null;
    renderMapPinPreview(els.mapPinPreview, null, state.anchorLocation);
    renderStage();
    showToast(state.showNearbyOnMap ? '已顯示啟德及全港附近好店' : '僅顯示我嘅圖鑒餐廳', '✨');
  });

  els.btnMapRecenter.addEventListener('click', () => {
    state.selectedPin = null;
    renderMapPinPreview(els.mapPinPreview, null, state.anchorLocation);
    mapCtrl.selectPin(null);
    mapCtrl.focusAnchor();
  });

  // Open Shortlist Picker Pill
  els.btnOpenShortlist.addEventListener('click', () => {
    if (state.shortlist.length) {
      renderShortlistOverlay(els.decideMatchOverlay, state.shortlist, state.anchorLocation);
    }
  });

  // "食咩好？" Pool Pills
  els.decidePoolPills.addEventListener('click', (e) => {
    const pill = e.target.closest('[data-decide-pool]');
    if (!pill) return;
    const pool = pill.dataset.decidePool;
    state.decidePool = pool;
    els.decidePoolPills.querySelectorAll('.pool-pill').forEach((p) => p.classList.toggle('is-active', p === pill));
    els.decideMatchOverlay.hidden = true;

    if (pool === 'gps') {
      requestUserLocation(() => refreshDecideDeck(true));
    } else {
      if (pool === 'kaitak') {
        state.anchorLocation = { ...DEFAULT_LOCATION };
        els.mapLocLabel.textContent = '啟德附近';
      }
      refreshDecideDeck(true);
    }
  });

  // Bottom Search Input
  els.searchInput.addEventListener('focus', () => sheetCtrl.expand());
  els.searchInput.addEventListener('input', (e) => {
    state.sheetFilters.search = e.target.value;
    if (state.sheetFilters.search && sheetCtrl.state !== 'expanded') sheetCtrl.expand();
    renderSheet();
  });
  els.searchClear.addEventListener('click', () => {
    state.sheetFilters.search = '';
    els.searchInput.value = '';
    renderSheet();
    els.searchInput.focus();
  });

  els.btnQuickCamera.addEventListener('click', () => {
    openAddEntryModal({ prefillName: state.sheetFilters.search.trim() });
  });

  els.btnSheetRight.addEventListener('click', () => {
    if (state.sheetFilters.search.trim()) {
      clearSearch(true);
      els.searchInput.blur();
    } else {
      renderSettingsSummary(els.settingsProfileSummary, state.profile, state.restaurants);
      openModal(els.modalSettings);
    }
  });

  els.searchSortRow.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-search-sort]');
    if (!tab) return;
    state.sheetFilters.searchSort = tab.dataset.searchSort;
    els.searchSortRow.querySelectorAll('.sort-tab').forEach((t) => t.classList.toggle('is-active', t === tab));
    renderSheet();
  });

  // Global Delegated Clicks
  document.addEventListener('click', (e) => {
    const closeBtn = e.target.closest('[data-close-modal]');
    if (closeBtn) {
      const m = document.getElementById(closeBtn.dataset.closeModal);
      if (m) closeModal(m);
      return;
    }

    if (e.target.classList.contains('ios-modal-backdrop')) {
      closeModal(e.target);
      return;
    }

    const stageCat = e.target.closest('[data-stage-cat]');
    if (stageCat) {
      state.stageCat = stageCat.dataset.stageCat;
      state.selectedPin = null;
      renderMapPinPreview(els.mapPinPreview, null, state.anchorLocation);
      renderStage();
      return;
    }

    const scopeBtn = e.target.closest('[data-scope]');
    if (scopeBtn) {
      state.sheetFilters.scope = scopeBtn.dataset.scope;
      renderSheet();
      return;
    }

    const distBtn = e.target.closest('[data-district-filter]');
    if (distBtn) {
      state.sheetFilters.district = distBtn.dataset.districtFilter;
      renderSheet();
      return;
    }

    const jumpDist = e.target.closest('[data-jump-district]');
    if (jumpDist) {
      state.sheetFilters.district = jumpDist.dataset.jumpDistrict;
      state.sheetFilters.scope = 'all';
      closeModal(els.modalPassport);
      sheetCtrl.expand();
      renderSheet();
      showToast(`已篩選地區：${state.sheetFilters.district}`, '📍');
      return;
    }

    const actionEl = e.target.closest('[data-action]');
    if (actionEl) {
      const { action, id, dirId, visitId } = actionEl.dataset;
      e.stopPropagation();

      if (action === 'open-checkin') {
        openQuickCheckin({ restaurantId: id });
      } else if (action === 'open-checkin-dir') {
        openQuickCheckin({ dirId });
      } else if (action === 'match-checkin') {
        els.decideMatchOverlay.hidden = true;
        openQuickCheckin({ restaurantId: id });
      } else if (action === 'match-checkin-dir') {
        els.decideMatchOverlay.hidden = true;
        openQuickCheckin({ dirId });
      } else if (action === 'pick-shortlist') {
        const chosen = state.shortlist[Number(actionEl.dataset.shortlistIdx)];
        if (chosen) renderMatchOverlay(els.decideMatchOverlay, chosen, state.anchorLocation);
      } else if (action === 'random-shortlist') {
        if (state.shortlist.length) {
          const pick = state.shortlist[Math.floor(Math.random() * state.shortlist.length)];
          renderMatchOverlay(els.decideMatchOverlay, pick, state.anchorLocation);
        }
      } else if (action === 'close-match') {
        els.decideMatchOverlay.hidden = true;
      } else if (action === 'bookmark-dir') {
        bookmarkDirectoryItem(dirId);
      } else if (action === 'toggle-wishlist') {
        toggleWishlist(id);
      } else if (action === 'locate-on-map') {
        closeModal(els.modalDetail);
        sheetCtrl.collapse();
        state.stageCat = 'all';
        const target = state.restaurants.find((r) => r.id === id);
        if (target) {
          state.selectedPin = { ...target, _source: 'mine' };
          setStageMode('map');
          renderStage();
          mapCtrl.selectPin(id);
          openDetailModal(state.selectedPin, { fromMap: true });
        }
      } else if (action === 'quick-add-query') {
        openAddEntryModal({ prefillName: state.sheetFilters.search.trim() });
      } else if (action === 'open-add') {
        closeModal(els.modalSettings);
        openAddEntryModal();
      } else if (action === 'edit-entry') {
        closeModal(els.modalDetail);
        openAddEntryModal({ prefillId: id });
      } else if (action === 'delete-entry') {
        deleteEntry(id);
      } else if (action === 'delete-visit') {
        deleteVisit(id, visitId);
      } else if (action === 'edit-profile') {
        closeModal(els.modalSettings);
        openProfileModal();
      } else if (action === 'open-passport') {
        closeModal(els.modalSettings);
        openPassportModal();
      } else if (action === 'open-share') {
        closeModal(els.modalSettings);
        openShareModal();
      } else if (action === 'cycle-sort') {
        const next = (SORT_CYCLE.indexOf(state.sheetFilters.sort) + 1) % SORT_CYCLE.length;
        state.sheetFilters.sort = SORT_CYCLE[next];
        renderSheet();
      } else if (action === 'export-json') {
        exportBackupJSON(state.profile, state.restaurants);
        showToast('已匯出 JSON 備份檔案', '📦');
      } else if (action === 'import-json') {
        els.jsonImportInput.click();
      } else if (action === 'reset-demo') {
        if (confirm('載入香港示範餐廳資料？（會覆蓋現有本機記錄）')) {
          const reset = resetToDemo();
          state.restaurants = reset.restaurants;
          state.profile = reset.profile;
          state.selectedPin = null;
          renderMapPinPreview(els.mapPinPreview, null, state.anchorLocation);
          closeModal(els.modalSettings);
          renderAll();
          showToast('已載入示範圖鑒資料', '↺');
        }
      } else if (action === 'clear-all') {
        if (confirm('確定清空所有餐廳記錄，由零開始建立你嘅圖鑒？')) {
          state.restaurants = clearAllEntries();
          state.selectedPin = null;
          renderMapPinPreview(els.mapPinPreview, null, state.anchorLocation);
          closeModal(els.modalSettings);
          renderAll();
          showToast('已清空圖鑒', '✨');
        }
      } else if (action === 'about-app') {
        showToast('食咗未？ EatDex · 啟德美食地圖 & 食咩好圖鑒', '🍜');
      }
      return;
    }

    const detailTrigger = e.target.closest('[data-open-detail]');
    if (detailTrigger) openDetailModal(detailTrigger.dataset.openDetail);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const modals = [els.modalCheckin, els.modalShare, els.modalPassport, els.modalProfile, els.modalEntry, els.modalDetail, els.modalSettings];
    const openOne = modals.find((m) => !m.hidden);
    if (openOne) closeModal(openOne);
    else if (!els.decideMatchOverlay.hidden) els.decideMatchOverlay.hidden = true;
    else if (sheetCtrl && sheetCtrl.state === 'expanded') sheetCtrl.collapse();
  });

  // Quick Check-in Form
  els.checkinForm.addEventListener('submit', handleCheckinSubmit);
  els.checkinStarPicker.addEventListener('click', (e) => {
    const b = e.target.closest('[data-rating]');
    if (b) setCheckinRating(b.dataset.rating);
  });
  els.checkinMealPills.addEventListener('click', (e) => {
    const b = e.target.closest('[data-meal]');
    if (b) setCheckinMeal(b.dataset.meal);
  });
  els.checkinVerdictPicker.addEventListener('click', (e) => {
    const b = e.target.closest('[data-verdict]');
    if (b) setCheckinVerdict(b.dataset.verdict);
  });

  // Full Entry Form
  els.entryForm.addEventListener('submit', handleEntrySubmit);
  els.entryForm.querySelectorAll('input[name="entryStatus"]').forEach((r) => r.addEventListener('change', toggleEatenFields));
  els.entryDistrict.addEventListener('change', () => {
    els.customDistrictWrap.hidden = els.entryDistrict.value !== '__custom__';
  });
  els.starPicker.addEventListener('click', (e) => {
    const b = e.target.closest('[data-rating]');
    if (b) setFormRating(b.dataset.rating);
  });
  els.verdictPicker.addEventListener('click', (e) => {
    const b = e.target.closest('[data-verdict]');
    if (b) setFormVerdict(b.dataset.verdict);
  });

  els.photoTrigger.addEventListener('click', () => els.photoFile.click());
  els.photoRemove.addEventListener('click', () => {
    els.photoFile.value = '';
    setFormPhoto('');
  });
  els.photoFile.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    try {
      setFormPhoto(await compressImageFile(file));
    } catch (err) {
      showToast(err.message || '圖片處理失敗', '⚠️');
    }
  });

  // Profile Form
  els.avatarPicker.addEventListener('click', (e) => {
    const b = e.target.closest('[data-avatar]');
    if (!b) return;
    els.profileAvatar.value = b.dataset.avatar;
    els.avatarPicker.querySelectorAll('.avatar-opt').forEach((x) => x.classList.toggle('is-active', x === b));
  });
  els.profileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    state.profile = {
      avatar: els.profileAvatar.value || '🍜',
      name: els.profileName.value.trim() || '食家',
      handle: els.profileHandle.value.trim(),
      city: els.profileCity.value.trim() || '香港 · 啟德',
      favCuisine: els.profileFav.value,
      bio: els.profileBio.value.trim(),
    };
    saveProfile(state.profile);
    closeModal(els.modalProfile);
    renderAll();
    showToast('個人資料已儲存！', '🪪');
  });

  // Share Card
  els.shareThemes.addEventListener('click', (e) => {
    const b = e.target.closest('[data-theme]');
    if (!b) return;
    state.shareTheme = b.dataset.theme;
    els.shareThemes.querySelectorAll('.filter-chip').forEach((p) => p.classList.toggle('is-active', p === b));
    renderShareCard(els.shareCanvas, state.profile, state.restaurants, state.shareTheme);
  });
  els.btnDownloadCard.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = `eatdex-profile-${new Date().toISOString().slice(0, 10)}.png`;
    link.href = els.shareCanvas.toDataURL('image/png');
    link.click();
    showToast('食家名片 PNG 已下載！', '🖼️');
  });

  // JSON Import
  els.jsonImportInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (Array.isArray(parsed.restaurants)) {
          state.restaurants = parsed.restaurants;
          saveRestaurants(state.restaurants);
        }
        if (parsed.profile) {
          state.profile = { ...state.profile, ...parsed.profile };
          saveProfile(state.profile);
        }
        closeModal(els.modalSettings);
        renderAll();
        showToast('成功匯入圖鑒備份！', '📥');
      } catch {
        showToast('JSON 檔案格式不正確', '⚠️');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });
}

/* ---------------- Boot ---------------- */

initStaticPickers();

mapCtrl = new EatMapController({
  containerEl: els.mapCanvas,
  onSelectPin: (item) => {
    // Google Maps-style: dismiss bottom search bar and open half-height Restaurant Info Sheet!
    state.selectedPin = item;
    els.mapPinPreview.hidden = true;
    openDetailModal(item, { fromMap: true });
  },
  onClearSelection: () => {
    state.selectedPin = null;
    if (!els.modalDetail.hidden && els.modalDetail.classList.contains('is-map-info')) {
      closeModal(els.modalDetail);
    }
  },
});

swipeCtrl = new SwipeDeckController({
  deckEl: els.swipeDeck,
  ambientEl: els.decideAmbient,
  counterEl: els.decideCounter,
  undoBtn: els.btnSwipeUndo,
  passBtn: els.btnSwipePass,
  laterBtn: els.btnSwipeLater,
  wantBtn: els.btnSwipeWant,
  onInterested: (item) => {
    // Swipe right -> add to session shortlist without stopping the swiping journey!
    const key = item.id || item.dirId;
    if (!state.shortlist.some((x) => (x.id || x.dirId) === key)) {
      state.shortlist.push(item);
    }
    updateShortlistUI();
    showToast(`已放入心水 (${state.shortlist.length})：${item.name}`, '♥');
  },
  onDecideTap: (item) => {
    // Tapping the poster card -> user decided on this spot!
    renderMatchOverlay(els.decideMatchOverlay, item, state.anchorLocation);
  },
  onSaveLater: (item) => {
    if (item.dirId) {
      bookmarkDirectoryItem(item.dirId);
    } else if (item.id && item.status !== 'wishlist') {
      toggleWishlist(item.id);
    } else {
      showToast(`「${item.name}」已經喺想去清單`, '🔖');
    }
  },
  onPass: () => {},
  onUndo: (prev) => {
    if (prev.action === 'interested' && prev.item) {
      const key = prev.item.id || prev.item.dirId;
      state.shortlist = state.shortlist.filter((x) => (x.id || x.dirId) !== key);
      updateShortlistUI();
    }
  },
  onDeckEmpty: () => {
    if (state.shortlist.length > 0) {
      renderShortlistOverlay(els.decideMatchOverlay, state.shortlist, state.anchorLocation);
    }
  },
});

bindEvents();
renderAll();

sheetCtrl = new BottomSheetController({
  viewportEl: els.viewport,
  sheetEl: els.bottomSheet,
  grabZoneEl: els.sheetGrabZone,
  topBarEl: els.sheetTopBar,
  scrollEl: els.sheetScroll,
  dimmerEl: els.sheetDimmer,
});

setStageMode('map');
