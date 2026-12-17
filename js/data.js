// Cuisine definitions, HK districts, Kai Tak default anchor, nearby Kai Tak spots,
// starter restaurants, HK directory, distance calculator, and Google Maps link helper.

export const DEFAULT_LOCATION = {
  name: '啟德 Kai Tak',
  lat: 22.3304,
  lng: 114.1995,
};

export const CUISINES = [
  { id: 'chachaanteng', label: '港式茶記', en: 'Cha Chaan Teng', emoji: '🧋', color: '#D95338', bg: '#3A1E19' },
  { id: 'dimsum', label: '點心酒樓', en: 'Dim Sum', emoji: '🥟', color: '#D9942A', bg: '#362714' },
  { id: 'japanese', label: '日本料理', en: 'Japanese', emoji: '🍜', color: '#5B9A76', bg: '#1B2E24' },
  { id: 'cafe', label: '咖啡甜品', en: 'Cafe & Dessert', emoji: '☕', color: '#B07B56', bg: '#2F221A' },
  { id: 'western', label: '西餐 Bistro', en: 'Western & Bistro', emoji: '🍝', color: '#6E85B7', bg: '#1D2433' },
  { id: 'noodles', label: '麵食小店', en: 'Noodles & Street', emoji: '🍲', color: '#CC6B3D', bg: '#342117' },
  { id: 'hotpot', label: '火鍋燒肉', en: 'Hotpot & BBQ', emoji: '🔥', color: '#C44545', bg: '#361B1B' },
  { id: 'asian', label: '台灣 / 東南亞', en: 'Taiwanese & SEA', emoji: '🍛', color: '#5EA37A', bg: '#1A2D22' },
  { id: 'other', label: '其他特色', en: 'Other', emoji: '🍽️', color: '#9C8E82', bg: '#2A2521' },
];

export const DISTRICTS = [
  { id: '啟德 / 九龍城', short: '啟德', lat: 22.3304, lng: 114.1995 },
  { id: '中環 / 上環', short: '中環', lat: 22.2845, lng: 114.1538 },
  { id: '灣仔', short: '灣仔', lat: 22.2770, lng: 114.1731 },
  { id: '銅鑼灣', short: '銅鑼灣', lat: 22.2800, lng: 114.1845 },
  { id: '大坑 / 北角', short: '大坑', lat: 22.2815, lng: 114.1932 },
  { id: '西營盤 / 堅尼地城', short: '西環', lat: 22.2862, lng: 114.1422 },
  { id: '尖沙咀', short: '尖沙咀', lat: 22.2988, lng: 114.1722 },
  { id: '佐敦 / 油麻地', short: '佐敦', lat: 22.3052, lng: 114.1704 },
  { id: '旺角 / 太子', short: '旺角', lat: 22.3212, lng: 114.1695 },
  { id: '深水埗', short: '深水埗', lat: 22.3307, lng: 114.1622 },
  { id: '觀塘 / 九龍東', short: '九龍東', lat: 22.3122, lng: 114.2251 },
  { id: '沙田 / 大埔', short: '沙田', lat: 22.3818, lng: 114.1879 },
  { id: '元朗 / 屯門', short: '元朗', lat: 22.4445, lng: 114.0270 },
  { id: '西貢 / 離島', short: '離島', lat: 22.3814, lng: 114.2705 },
  { id: '海外旅行', short: '海外', lat: 22.3100, lng: 114.1000 },
  { id: '__custom__', short: '自訂', lat: 22.3304, lng: 114.1995 },
];

export const MEAL_SLOTS = [
  { id: 'breakfast', label: '早餐' },
  { id: 'lunch', label: '午餐' },
  { id: 'tea', label: '下午茶' },
  { id: 'dinner', label: '晚餐' },
  { id: 'supper', label: '宵夜' },
];

export const VERDICTS = {
  'must-return': { label: '必回訪', emoji: '👑' },
  'recommended': { label: '好食推薦', emoji: '👍' },
  'okay': { label: '試過就好', emoji: '👌' },
  'skip': { label: '中伏警戒', emoji: '💀' },
};

export const AVATAR_OPTIONS = ['🍜', '🧋', '🥟', '🍰', '🍣', '🍛', '🍕', '🌮', '🥐', '🐻', '🐱', '🦊', '🧑‍🍳'];

export const FOODIE_RANKS = [
  { level: 1, min: 0, title: '覓食新手', en: 'Rookie Taster', badge: '🌱' },
  { level: 2, min: 3, title: '街坊食客', en: 'Local Regular', badge: '🥢' },
  { level: 3, min: 6, title: '掃街達人', en: 'Street Explorer', badge: '🗺️' },
  { level: 4, min: 12, title: '老饕鑑賞家', en: 'Flavor Connoisseur', badge: '⭐' },
  { level: 5, min: 20, title: '隱世食神', en: 'Legendary Foodie', badge: '👑' },
];

export const DEFAULT_PROFILE = {
  name: '阿食 Nora',
  handle: '@eatjor_what',
  avatar: '🍜',
  city: '香港 · 啟德',
  favCuisine: 'chachaanteng',
  bio: '行到邊食到邊，專搵啟德、九龍城同全港隱世好店！',
};

export const STARTER_RESTAURANTS = [
  {
    id: 'r-001',
    dexNumber: 1,
    name: '金華冰廳',
    enName: 'Kam Wah Cafe',
    cuisine: 'chachaanteng',
    district: '旺角 / 太子',
    address: '太子弼街 47 號地下',
    lat: 22.3224,
    lng: 114.1691,
    price: '$',
    status: 'eaten',
    rating: 4.5,
    verdict: 'must-return',
    dishes: ['得獎菠蘿油', '香滑凍奶茶', '沙嗲牛肉麵'],
    notes: '剛出爐嘅菠蘿包外脆內軟，夾厚切冰凍牛油真係無得頂！下午茶時間好快賣晒，建議兩點半前去。',
    photo: 'assets/dish-chachaanteng.jpg',
    visits: [
      { id: 'v-101', date: '2026-12-12', meal: 'tea', companions: '阿明、阿欣', note: '行完花墟即刻過嚟食個下午茶，菠蘿油依然高水準！' },
      { id: 'v-102', date: '2026-11-08', meal: 'breakfast', companions: '一個人', note: '早餐食沙嗲牛麵配熱奶茶，好滿足。' },
      { id: 'v-103', date: '2026-09-21', meal: 'tea', companions: '同事', note: '外賣菠蘿油返公司，依然脆口。' },
    ],
  },
  {
    id: 'r-002',
    dexNumber: 2,
    name: '座銀雞白湯拉麵',
    enName: 'Noodles Soba Zagin',
    cuisine: 'japanese',
    district: '中環 / 上環',
    address: '中環歌賦街 7 號地下',
    lat: 22.2843,
    lng: 114.1526,
    price: '$$',
    status: 'eaten',
    rating: 5.0,
    verdict: 'must-return',
    dishes: ['濃厚雞白湯拉麵', '炸牛蒡絲', '溏心蛋'],
    notes: '湯底打到似忌廉泡沫咁滑，完全唔會膩！炸牛蒡又香又脆，沾湯食一流。',
    photo: 'assets/dish-ramen.jpg',
    visits: [
      { id: 'v-201', date: '2026-12-09', meal: 'dinner', companions: '阿傑', note: '星期三晚 7 點排咗 20 分鐘，值得等！' },
      { id: 'v-202', date: '2026-10-15', meal: 'lunch', companions: '一個人', note: '落雨天飲啖熱雞白湯真係好治癒。' },
    ],
  },
  {
    id: 'r-003',
    dexNumber: 3,
    name: 'Halfway Coffee 半路咖啡',
    enName: 'Halfway Coffee',
    cuisine: 'cafe',
    district: '中環 / 上環',
    address: '上環摩羅上街 26 號地下',
    lat: 22.2852,
    lng: 114.1494,
    price: '$$',
    status: 'eaten',
    rating: 4.5,
    verdict: 'recommended',
    dishes: ['龍眼蜜糖鮮奶咖啡', '巴斯克焦香芝士蛋糕', 'Flat White'],
    notes: '用懷舊萬壽無疆中式瓷杯裝咖啡，打卡又好飲！巴斯克芝士蛋糕中心流心。',
    photo: 'assets/dish-cafe.jpg',
    visits: [
      { id: 'v-301', date: '2026-12-03', meal: 'tea', companions: 'Chloe', note: '周末晏晝陽光晒入嚟好寫意，坐咗兩個鐘吹水。' },
    ],
  },
  {
    id: 'r-004',
    dexNumber: 4,
    name: '蓮香居茶樓',
    enName: 'Lin Heung Kui',
    cuisine: 'dimsum',
    district: '西營盤 / 堅尼地城',
    address: '上環德輔道西 46-50 號 2 樓',
    lat: 22.2877,
    lng: 114.1456,
    price: '$$',
    status: 'eaten',
    rating: 4.5,
    verdict: 'must-return',
    dishes: ['蝦餃王', '蟹籽燒賣', '馬拉糕', '豬潤燒賣'],
    notes: '保留傳統點心推車仔文化，一籠籠熱辣辣推過嚟自己拎印仔！',
    photo: 'assets/dish-dimsum.jpg',
    visits: [
      { id: 'v-401', date: '2026-11-28', meal: 'breakfast', companions: '屋企人', note: '同爸媽星期六朝早去飲早茶，馬拉糕一推出嚟即刻搶到！' },
      { id: 'v-402', date: '2026-08-19', meal: 'lunch', companions: '外國朋友', note: '帶朋友體驗香港傳統一盅兩件，佢哋大讚好玩又好食。' },
    ],
  },
  {
    id: 'r-005',
    dexNumber: 5,
    name: '方榮記沙嗲牛肉專家',
    enName: 'Fong Wing Kee Hotpot',
    cuisine: 'hotpot',
    district: '啟德 / 九龍城',
    address: '九龍城侯王道 85-87 號地下（啟德步行 9 分鐘）',
    lat: 22.3292,
    lng: 114.1886,
    price: '$$$',
    status: 'eaten',
    rating: 4.5,
    verdict: 'must-return',
    dishes: ['極濃沙嗲湯底', '手切本地肥牛', '大光麵'],
    notes: '啟德行過去九龍城食宵夜首選！沙嗲湯底超濃厚，落大光麵吸晒啲汁好邪惡。',
    photo: '',
    visits: [
      { id: 'v-501', date: '2026-12-14', meal: 'dinner', companions: '阿明、阿傑', note: '打完波由啟德行過嚟打邊爐，沙嗲汁依然係全港第一！' },
    ],
  },
  {
    id: 'r-006',
    dexNumber: 6,
    name: '炳記茶檔',
    enName: 'Bing Kee Cha Dong',
    cuisine: 'chachaanteng',
    district: '大坑 / 北角',
    address: '大坑施弼街 5 號側',
    lat: 22.2794,
    lng: 114.1924,
    price: '$',
    status: 'wishlist',
    rating: 0,
    verdict: 'recommended',
    dishes: ['豬扒麵', '熱奶茶', '奶醬多'],
    notes: '朋友極力推薦嘅大坑大牌檔，據聞奶茶香滑到爆，下次周末朝早去打卡！',
    photo: '',
    visits: [],
  },
];

// Nearby Kai Tak / AIRSIDE / The Twins / Kowloon City + Classic HK Discovery Directory
export const HK_DIRECTORY = [
  // ---- KAI TAK & NEIGHBORING KOWLOON CITY (Nearby Default!) ----
  {
    dirId: 'kt-airside-cafe',
    name: 'AIRSIDE Cafe',
    enName: 'AIRSIDE Cafe · Kai Tak',
    cuisine: 'cafe',
    district: '啟德 / 九龍城',
    address: '啟德協調道 2 號 AIRSIDE 3 樓 322 號舖',
    lat: 22.3316,
    lng: 114.2014,
    price: '$$',
    avgScore: 4.5,
    photo: 'assets/dish-cafe.jpg',
    vibe: '開揚落地玻璃 · 慢活早午餐與精品咖啡',
    dishes: ['巴斯克焦香芝士蛋糕', '手沖單品咖啡', '慢煮牛油果多士'],
  },
  {
    dirId: 'kt-menwah',
    name: '敏華冰廳 (AIRSIDE)',
    enName: 'Men Wah Bing Teng',
    cuisine: 'chachaanteng',
    district: '啟德 / 九龍城',
    address: '啟德協調道 2 號 AIRSIDE B1 樓 B126 號舖',
    lat: 22.3308,
    lng: 114.1972,
    price: '$',
    avgScore: 4.3,
    photo: 'assets/dish-chachaanteng.jpg',
    vibe: '啟德返工放工快靚正港式茶記',
    dishes: ['黯然銷魂飯', '沙嗲牛肉公仔麵', '香滑凍奶茶'],
  },
  {
    dirId: 'kt-katsugyu',
    name: '京都勝牛 (AIRSIDE)',
    enName: 'Kyoto Katsugyu',
    cuisine: 'japanese',
    district: '啟德 / 九龍城',
    address: '啟德協調道 2 號 AIRSIDE B1 樓 B129 號舖',
    lat: 22.3289,
    lng: 114.2018,
    price: '$$',
    avgScore: 4.5,
    photo: 'assets/dish-ramen.jpg',
    vibe: '60 秒酥炸吉列牛 · 配溫泉蛋山葵醬',
    dishes: ['翼板吉列牛排', '溫泉蛋麥飯', '濃厚沾麵'],
  },
  {
    dirId: 'kt-timhowan-twins',
    name: '添好運 (啟德雙子匯)',
    enName: 'Tim Ho Wan · The Twins',
    cuisine: 'dimsum',
    district: '啟德 / 九龍城',
    address: '啟德沐翠街 12 號雙子匯 The Twins 1 期',
    lat: 22.3318,
    lng: 114.1976,
    price: '$$',
    avgScore: 4.4,
    photo: 'assets/dish-dimsum.jpg',
    vibe: '啟德站出口即到 · 即叫即蒸點心',
    dishes: ['酥皮焗叉燒包', '晶瑩鮮蝦餃', '古法糯米雞'],
  },
  {
    dirId: 'kt-sushiro',
    name: '壽司郎 (啟德零售館)',
    enName: 'Sushiro · Kai Tak Mall',
    cuisine: 'japanese',
    district: '啟德 / 九龍城',
    address: '啟德承啟道 38 號啟德零售館 2 館',
    lat: 22.3242,
    lng: 114.1984,
    price: '$$',
    avgScore: 4.5,
    photo: '',
    vibe: '啟德體育園人氣迴轉壽司 · 高性價比',
    dishes: ['特選大拖羅', '炙燒芝士三文魚', '卡達拉娜焦糖布丁'],
  },
  {
    dirId: 'kt-nana',
    name: 'nana’s green tea (AIRSIDE)',
    enName: 'nana’s green tea',
    cuisine: 'cafe',
    district: '啟德 / 九龍城',
    address: '啟德協調道 2 號 AIRSIDE B1 樓 B128 號舖',
    lat: 22.3282,
    lng: 114.1978,
    price: '$$',
    avgScore: 4.4,
    photo: '',
    vibe: '東京人氣抹茶專門店 · 宇治茶芭菲與茶泡飯',
    dishes: ['抹茶白玉芭菲', '焙茶拿鐵', '鮭魚親子茶泡飯'],
  },
  {
    dirId: 'kt-lokyuen',
    name: '樂園 (九龍城熟食中心)',
    enName: 'Lok Yuen · Kowloon City',
    cuisine: 'chachaanteng',
    district: '啟德 / 九龍城',
    address: '九龍城衙前圍道 100 號市政大廈 3 樓（啟德步行 10 分鐘）',
    lat: 22.3295,
    lng: 114.1892,
    price: '$',
    avgScore: 4.6,
    photo: '',
    vibe: '九龍城名物 · 邪惡沙嗲牛肉西多士',
    dishes: ['沙嗲牛肉西多士', '紅豆冰', '蔥蛋肉碎麵'],
  },
  {
    dirId: 'kt-minibangkok',
    name: '小曼谷泰國美食',
    enName: 'Mini Bangkok Thai Food',
    cuisine: 'asian',
    district: '啟德 / 九龍城',
    address: '九龍城南角道 9-11 號地下（啟德步行 11 分鐘）',
    lat: 22.3283,
    lng: 114.1899,
    price: '$$',
    avgScore: 4.5,
    photo: '',
    vibe: '九龍城正宗泰菜老字號 · 炭燒串燒與海南雞',
    dishes: ['泰式海南雞飯', '明爐烏頭', '串燒沙嗲'],
  },
  {
    dirId: 'kt-teimau',
    name: '地茂館甜品',
    enName: 'Tei Mou Koon Dessert',
    cuisine: 'cafe',
    district: '啟德 / 九龍城',
    address: '九龍城福佬村道 47 號地下（啟德步行 10 分鐘）',
    lat: 22.3289,
    lng: 114.1894,
    price: '$',
    avgScore: 4.6,
    photo: '',
    vibe: '九龍城宵夜糖水名店 · 必食生磨蛋白杏仁茶',
    dishes: ['蛋白杏仁茶', '芒果小丸子', '生磨芝麻糊'],
  },

  // ---- CLASSIC HK WIDE DIRECTORY ----
  {
    dirId: 'dir-ausdairy',
    name: '澳洲牛奶公司',
    enName: 'Australia Dairy Company',
    cuisine: 'chachaanteng',
    district: '佐敦 / 油麻地',
    address: '佐敦白加士街 47-49 號地下',
    lat: 22.3046,
    lng: 114.1704,
    price: '$',
    avgScore: 4.6,
    photo: '',
    vibe: '光速上菜傳奇 · 全港最滑炒蛋多士',
    dishes: ['炒蛋多士', '蛋白燉鮮奶', '杏汁燉雞蛋'],
  },
  {
    dirId: 'dir-wahso',
    name: '華嫂冰室',
    enName: 'Wah So Cafe',
    cuisine: 'chachaanteng',
    district: '灣仔',
    address: '灣仔謝斐道 272 號地下',
    lat: 22.2791,
    lng: 114.1782,
    price: '$',
    avgScore: 4.4,
    photo: '',
    vibe: '元朗發跡名店 · 鮮茄濃湯通粉必試',
    dishes: ['招牌菠蘿包', '鮮茄濃湯通粉', '樽仔凍奶茶'],
  },
  {
    dirId: 'dir-bakehouse',
    name: 'Bakehouse',
    enName: 'Bakehouse Wan Chai',
    cuisine: 'cafe',
    district: '灣仔',
    address: '灣仔大王東街 14 號地下',
    lat: 22.2762,
    lng: 114.1714,
    price: '$$',
    avgScore: 4.7,
    photo: '',
    vibe: '超人氣酸種烘焙店 · 每日新鮮出爐酸種蛋撻',
    dishes: ['酸種蛋撻', '牛角包', 'Flat White'],
  },
  {
    dirId: 'dir-kaukee',
    name: '九記牛腩',
    enName: 'Kau Kee Restaurant',
    cuisine: 'noodles',
    district: '中環 / 上環',
    address: '中環歌賦街 21 號地下',
    lat: 22.2844,
    lng: 114.1523,
    price: '$$',
    avgScore: 4.3,
    photo: '',
    vibe: '中環歌賦街清湯牛爽腩老字號',
    dishes: ['上湯牛爽腩伊麵', '咖喱牛筋腩伊麵'],
  },
  {
    dirId: 'dir-ichiran',
    name: '一蘭拉麵',
    enName: 'Ichiran Ramen',
    cuisine: 'japanese',
    district: '銅鑼灣',
    address: '銅鑼灣謝斐道 440 號地下',
    lat: 22.2804,
    lng: 114.1820,
    price: '$$',
    avgScore: 4.3,
    photo: '',
    vibe: '經典味集中吧枱 · 宵夜天然豚骨拉麵',
    dishes: ['天然豚骨拉麵', '半熟鹽煮蛋', '抹茶杏仁豆腐'],
  },
  {
    dirId: 'dir-yatloc',
    name: '一樂燒鵝',
    enName: 'Yat Lok Roast Goose',
    cuisine: 'dimsum',
    district: '中環 / 上環',
    address: '中環士丹利街 34-38 號地下',
    lat: 22.2824,
    lng: 114.1554,
    price: '$$',
    avgScore: 4.6,
    photo: '',
    vibe: '米芝蓮一星脆皮燒鵝瀨粉',
    dishes: ['脆皮燒鵝瀨粉', '燒鵝髀飯', '蜜汁叉燒'],
  },
  {
    dirId: 'dir-kams',
    name: '甘牌燒鵝',
    enName: 'Kam’s Roast Goose',
    cuisine: 'dimsum',
    district: '灣仔',
    address: '灣仔軒尼詩道 226 號地下',
    lat: 22.2776,
    lng: 114.1753,
    price: '$$',
    avgScore: 4.7,
    photo: '',
    vibe: '灣仔排隊名店 · 皮脆肉嫩招牌燒鵝',
    dishes: ['招牌燒鵝', '化皮乳豬', '太子撈麵'],
  },
];

export function getCuisineMeta(id) {
  return CUISINES.find((c) => c.id === id) || CUISINES[CUISINES.length - 1];
}

export function getVerdictMeta(id) {
  return VERDICTS[id] || VERDICTS.recommended;
}

export function getMealLabel(id) {
  return MEAL_SLOTS.find((m) => m.id === id)?.label || '';
}

export function getDistrictCoords(districtName, jitterSeed = 0) {
  const match = DISTRICTS.find((d) => d.id === districtName) || DISTRICTS[0];
  const angle = (jitterSeed * 137.5 * Math.PI) / 180;
  const radius = jitterSeed === 0 ? 0 : 0.0018 + (jitterSeed % 4) * 0.0008;
  return {
    lat: Number((match.lat + Math.sin(angle) * radius).toFixed(5)),
    lng: Number((match.lng + Math.cos(angle) * radius).toFixed(5)),
  };
}

/**
 * Haversine distance in kilometers
 */
export function distanceKm(lat1, lng1, lat2, lng2) {
  if (typeof lat1 !== 'number' || typeof lng1 !== 'number' || typeof lat2 !== 'number' || typeof lng2 !== 'number') {
    return 999;
  }
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistanceLabel(km) {
  if (!Number.isFinite(km) || km > 500) return '';
  if (km < 1) {
    const meters = Math.max(30, Math.round((km * 1000) / 10) * 10);
    const walkMin = Math.max(1, Math.round(meters / 75));
    return `${meters}m · 步行 ${walkMin} 分鐘`;
  }
  return `${km.toFixed(1)}km`;
}

export function buildGoogleMapsUrl(place) {
  const qParts = [place.name, place.address || place.district || 'Hong Kong'].filter(Boolean);
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(qParts.join(' '))}`;
}

export function computeStats(restaurants) {
  const eaten = restaurants.filter((r) => r.status === 'eaten');
  const wishlist = restaurants.filter((r) => r.status === 'wishlist');
  const totalVisits = eaten.reduce((sum, r) => sum + Math.max(1, (r.visits || []).length), 0);
  const districtSet = new Set(eaten.map((r) => r.district).filter(Boolean));
  const cuisineSet = new Set(eaten.map((r) => r.cuisine).filter(Boolean));
  const avgRating = eaten.length
    ? (eaten.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / eaten.length).toFixed(1)
    : '0.0';
  const mustReturnCount = eaten.filter((r) => r.verdict === 'must-return').length;

  let currentRank = FOODIE_RANKS[0];
  let nextRank = FOODIE_RANKS[1];
  for (let i = 0; i < FOODIE_RANKS.length; i++) {
    if (eaten.length >= FOODIE_RANKS[i].min) {
      currentRank = FOODIE_RANKS[i];
      nextRank = FOODIE_RANKS[i + 1] || null;
    }
  }

  let progressPct = 100;
  let remainingToNext = 0;
  if (nextRank) {
    const span = nextRank.min - currentRank.min;
    const gained = eaten.length - currentRank.min;
    progressPct = Math.min(100, Math.max(6, Math.round((gained / span) * 100)));
    remainingToNext = Math.max(0, nextRank.min - eaten.length);
  }

  let topCuisine = '待發掘';
  if (eaten.length) {
    const counts = {};
    for (const r of eaten) {
      counts[r.cuisine] = (counts[r.cuisine] || 0) + Math.max(1, (r.visits || []).length);
    }
    const bestId = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
    topCuisine = getCuisineMeta(bestId).label;
  }

  return {
    total: restaurants.length,
    eatenCount: eaten.length,
    wishlistCount: wishlist.length,
    totalVisits,
    districtCount: districtSet.size,
    cuisineCount: cuisineSet.size,
    avgRating,
    mustReturnCount,
    topCuisine,
    currentRank,
    nextRank,
    progressPct,
    remainingToNext,
  };
}

export function computeAchievements(restaurants) {
  const eaten = restaurants.filter((r) => r.status === 'eaten');
  const totalVisits = eaten.reduce((sum, r) => sum + (r.visits || []).length, 0);
  const districts = new Set(eaten.map((r) => r.district));
  const cuisines = new Set(eaten.map((r) => r.cuisine));
  const maxVisitsSingle = eaten.reduce((m, r) => Math.max(m, (r.visits || []).length), 0);
  const hasFiveStar = eaten.some((r) => Number(r.rating) >= 5);
  const chaCount = eaten.filter((r) => r.cuisine === 'chachaanteng' || r.cuisine === 'dimsum').length;
  const photoCount = eaten.filter((r) => Boolean(r.photo)).length;

  return [
    { id: 'first-bite', icon: '🥢', title: '首次開張', desc: '解鎖第 1 間食過嘅餐廳', unlocked: eaten.length >= 1 },
    { id: 'district-hopper', icon: '🚇', title: '跨區覓食家', desc: '喺 3 個以上唔同地區打卡', unlocked: districts.size >= 3 },
    { id: 'regular', icon: '🔁', title: '忠實回頭客', desc: '同一間餐廳食過 3 次或以上', unlocked: maxVisitsSingle >= 3 },
    { id: 'five-star', icon: '🌟', title: '滿分認證官', desc: '發掘到 5.0 滿分神級好店', unlocked: hasFiveStar },
    { id: 'hk-soul', icon: '🧋', title: '港味之魂', desc: '解鎖 2 間以上港式茶記或點心', unlocked: chaCount >= 2 },
    { id: 'globe-palate', icon: '🧭', title: '百搭味蕾', desc: '解鎖 4 種以上唔同菜系', unlocked: cuisines.size >= 4 },
    { id: 'camera-eats', icon: '📷', title: '相機食先', desc: '為 3 間以上餐廳記錄食物相片', unlocked: photoCount >= 3 },
    { id: 'ten-meals', icon: '🏆', title: '十餐里程碑', desc: '累計打卡食咗 10 次以上', unlocked: totalVisits >= 10 },
  ];
}
