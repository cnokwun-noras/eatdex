import { CUISINES, computeStats, getCuisineMeta } from './data.js';

const THEMES = {
  paper: {
    bg: '#FAF6EE',
    card: '#FFFDF9',
    ink: '#1E1815',
    soft: '#63564D',
    accent: '#D4432A',
    accentSoft: '#FCEAE5',
    border: '#DDD3C2',
    chipBg: '#F3ECE0',
  },
  izakaya: {
    bg: '#191513',
    card: '#241E1B',
    ink: '#F8F3EA',
    soft: '#B5A89C',
    accent: '#E85D3F',
    accentSoft: '#3C231D',
    border: '#3C322C',
    chipBg: '#2F2723',
  },
  matcha: {
    bg: '#EDF3EC',
    card: '#FAFDF9',
    ink: '#1A2B22',
    soft: '#516B5D',
    accent: '#2F6F52',
    accentSoft: '#DCEEE4',
    border: '#C6D9CE',
    chipBg: '#E4EFE8',
  },
};

function drawRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function renderShareCard(canvas, profile, restaurants, themeKey = 'paper') {
  const t = THEMES[themeKey] || THEMES.paper;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const stats = computeStats(restaurants);
  const eaten = restaurants.filter((r) => r.status === 'eaten');

  // Background
  ctx.fillStyle = t.bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle dot grid
  ctx.fillStyle = themeKey === 'izakaya' ? 'rgba(255,255,255,0.05)' : 'rgba(30,24,21,0.06)';
  for (let x = 20; x < W; x += 26) {
    for (let y = 20; y < H; y += 26) {
      ctx.beginPath();
      ctx.arc(x, y, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Outer Passport Card
  drawRoundRect(ctx, 28, 28, W - 56, H - 56, 26);
  ctx.fillStyle = t.card;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = t.border;
  ctx.stroke();

  // Top Header Strip
  ctx.fillStyle = t.accent;
  drawRoundRect(ctx, 56, 54, 44, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#FFFDF9';
  ctx.font = 'bold 24px "Noto Serif TC", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('食', 78, 77);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = t.ink;
  ctx.font = 'bold 22px "Noto Serif TC", Georgia, serif';
  ctx.fillText('EatDex 個人美食圖鑒', 114, 75);

  ctx.fillStyle = t.soft;
  ctx.font = '600 12px "JetBrains Mono", monospace';
  ctx.fillText('OFFICIAL FOODIE PASSPORT · EAT PROFILE', 114, 94);

  // Right Stamp
  ctx.save();
  ctx.translate(W - 118, 78);
  ctx.rotate(-0.1);
  drawRoundRect(ctx, -64, -20, 128, 40, 8);
  ctx.strokeStyle = t.accent;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = t.accent;
  ctx.font = 'bold 15px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Lv.${stats.currentRank.level} ${stats.currentRank.title}`, 0, 1);
  ctx.restore();

  // Divider
  ctx.beginPath();
  ctx.moveTo(56, 118);
  ctx.lineTo(W - 56, 118);
  ctx.strokeStyle = t.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Avatar Box
  drawRoundRect(ctx, 56, 142, 86, 86, 20);
  ctx.fillStyle = t.accentSoft;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = t.ink;
  ctx.stroke();
  ctx.font = '44px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(profile.avatar || '🍜', 99, 188);

  // Name & Bio
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = t.ink;
  ctx.font = 'bold 30px "Noto Serif TC", Georgia, serif';
  ctx.fillText(profile.name || '食家', 162, 176);

  ctx.fillStyle = t.soft;
  ctx.font = '500 14px "JetBrains Mono", monospace';
  const favMeta = getCuisineMeta(profile.favCuisine);
  ctx.fillText(`${profile.handle || '@foodie'}  ·  ${profile.city || 'Hong Kong'}  ·  最愛 ${favMeta.label}`, 162, 200);

  ctx.font = '400 15px "Noto Sans TC", sans-serif';
  const bioText = (profile.bio || '').slice(0, 44);
  ctx.fillText(bioText, 162, 224);

  // 4 Stat Tiles
  const statItems = [
    { val: String(stats.eatenCount), label: '已解鎖餐廳' },
    { val: String(stats.totalVisits), label: '累計食咗(次)' },
    { val: String(stats.districtCount), label: '踩點地區' },
    { val: `★ ${stats.avgRating}`, label: '平均評分' },
  ];

  const tileW = 180;
  const tileGap = 22;
  statItems.forEach((s, i) => {
    const x = 56 + i * (tileW + tileGap);
    const y = 254;
    drawRoundRect(ctx, x, y, tileW, 86, 16);
    ctx.fillStyle = t.chipBg;
    ctx.fill();
    ctx.strokeStyle = t.border;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = i === 0 ? t.accent : t.ink;
    ctx.font = 'bold 30px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(s.val, x + tileW / 2, y + 46);

    ctx.fillStyle = t.soft;
    ctx.font = '500 13px "Noto Sans TC", sans-serif';
    ctx.fillText(s.label, x + tileW / 2, y + 70);
  });

  // Bottom Section: Top 3 Must-Return / Favorite Spots
  ctx.textAlign = 'left';
  ctx.fillStyle = t.soft;
  ctx.font = '700 12px "JetBrains Mono", monospace';
  ctx.fillText('SIGNATURE PICKS · 私人必食推介', 56, 378);

  const topPicks = [...eaten]
    .sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.visits || []).length - (a.visits || []).length)
    .slice(0, 3);

  if (topPicks.length) {
    const pickW = 248;
    const pickGap = 22;
    topPicks.forEach((r, idx) => {
      const x = 56 + idx * (pickW + pickGap);
      const y = 392;
      const cm = getCuisineMeta(r.cuisine);
      drawRoundRect(ctx, x, y, pickW, 86, 14);
      ctx.fillStyle = t.bg;
      ctx.fill();
      ctx.strokeStyle = t.border;
      ctx.stroke();

      ctx.fillStyle = t.accent;
      ctx.font = 'bold 12px "JetBrains Mono", monospace';
      ctx.fillText(`NO.${String(r.dexNumber).padStart(3, '0')} · ★ ${Number(r.rating || 0).toFixed(1)}`, x + 14, y + 24);

      ctx.fillStyle = t.ink;
      ctx.font = 'bold 17px "Noto Serif TC", sans-serif';
      const shortName = r.name.length > 11 ? r.name.slice(0, 11) + '…' : r.name;
      ctx.fillText(shortName, x + 14, y + 50);

      ctx.fillStyle = t.soft;
      ctx.font = '400 12.5px "Noto Sans TC", sans-serif';
      ctx.fillText(`${cm.emoji} ${r.district || ''}`, x + 14, y + 72);
    });
  } else {
    ctx.fillStyle = t.soft;
    ctx.font = '400 15px "Noto Sans TC", sans-serif';
    ctx.fillText('開始記錄你食過嘅餐廳，佢哋就會出現喺呢度！', 56, 425);
  }

  // Footer watermark
  ctx.fillStyle = t.soft;
  ctx.font = '500 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  const dateTag = new Date().toISOString().slice(0, 10);
  ctx.fillText(`GENERATED BY EATDEX · ${dateTag}`, W - 56, H - 40);
}
