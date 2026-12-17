import { DEFAULT_PROFILE, STARTER_RESTAURANTS, getDistrictCoords } from './data.js';

const STORAGE_KEYS = {
  restaurants: 'eatdex_restaurants_v1',
  profile: 'eatdex_profile_v1',
};

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function hydrateCoordinates(list) {
  return list.map((r, idx) => {
    if (typeof r.lat === 'number' && typeof r.lng === 'number') return r;
    const starter = STARTER_RESTAURANTS.find((s) => s.id === r.id || s.name === r.name);
    if (starter) return { ...r, lat: starter.lat, lng: starter.lng };
    const coords = getDistrictCoords(r.district, idx + 1);
    return { ...r, lat: coords.lat, lng: coords.lng };
  });
}

export function loadRestaurants() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.restaurants);
    if (!raw) {
      const seed = deepClone(STARTER_RESTAURANTS);
      saveRestaurants(seed);
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return hydrateCoordinates(parsed);
  } catch (err) {
    console.warn('Failed to load restaurants from localStorage:', err);
  }
  return deepClone(STARTER_RESTAURANTS);
}

export function saveRestaurants(list) {
  try {
    localStorage.setItem(STORAGE_KEYS.restaurants, JSON.stringify(list));
    return true;
  } catch (err) {
    console.error('Failed to save restaurants (storage full?):', err);
    return false;
  }
}

export function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.profile);
    if (!raw) {
      const seed = deepClone(DEFAULT_PROFILE);
      saveProfile(seed);
      return seed;
    }
    return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
  } catch (err) {
    console.warn('Failed to load profile:', err);
    return deepClone(DEFAULT_PROFILE);
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    return true;
  } catch (err) {
    console.error('Failed to save profile:', err);
    return false;
  }
}

export function resetToDemo() {
  const restaurants = deepClone(STARTER_RESTAURANTS);
  const profile = deepClone(DEFAULT_PROFILE);
  saveRestaurants(restaurants);
  saveProfile(profile);
  return { restaurants, profile };
}

export function clearAllEntries() {
  saveRestaurants([]);
  return [];
}

/**
 * Compress an uploaded image File to a reasonable JPEG data URL for localStorage
 */
export function compressImageFile(file, maxWidth = 960, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('讀取圖片失敗'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('圖片格式不支援'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function exportBackupJSON(profile, restaurants) {
  const payload = {
    app: 'EatDex',
    version: 1,
    exportedAt: new Date().toISOString(),
    profile,
    restaurants,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `eatdex-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
