/* =====================================================================
   그림 찾기 놀이터 — scenes.js
   테마(배경·중경), 전경 스프라이트, 숨길 물건, 난이도 설정 데이터.
   ---------------------------------------------------------------------
   그리기 규칙
   - 스프라이트는 가운데가 (0,0)인 -50~50 크기의 상자 안에 그립니다.
     (엔진이 위치·크기·회전·좌우 반전을 적용해 줍니다)
   - 색은 o.c[0], o.c[1] … (colors 에 적은 후보 중에서 골라짐),
     세부 개수는 o.d (detail 범위 안의 정수), 작은 변화값은 o.v (0~1).
   - g.circle / g.ell / g.rect / g.poly / g.star / g.path / g.blob /
     g.tube / g.line / g.curve / g.dot 를 쓰면 "컬러"와 "선화" 스타일이
     자동으로 처리됩니다. (ctx 를 직접 써서 색을 칠하지 마세요)
   - 모든 그림은 이 앱을 위해 새로 만든 오리지널 디자인입니다.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- 색 묶음 ---------- */
  const PAL = {
    leaf: ['#5cb85c', '#4caf50', '#7cc96b', '#3e9e5a', '#8bc34a', '#2e8b57'],
    trunk: ['#8d6e63', '#795548', '#a1887f', '#6d4c41'],
    bright: ['#ef5350', '#ffca28', '#42a5f5', '#66bb6a', '#ab47bc', '#ff7043', '#26c6da', '#ec407a', '#ffee58', '#5c6bc0'],
    pastel: ['#ffcdd2', '#f8bbd0', '#e1bee7', '#c5cae9', '#bbdefb', '#b2ebf2', '#c8e6c9', '#fff9c4', '#ffe0b2'],
    wall: ['#ffe0b2', '#fff3e0', '#ffccbc', '#d7ccc8', '#fff9c4', '#e1f5fe', '#f3e5f5'],
    roof: ['#e57373', '#8d6e63', '#5c6bc0', '#ef6c00', '#26a69a', '#ad1457'],
    stone: ['#9e9e9e', '#bdbdbd', '#90a4ae', '#a1887f', '#b0bec5'],
    metal: ['#b0bec5', '#90a4ae', '#cfd8dc', '#78909c'],
    wood: ['#c68e5b', '#a1887f', '#d7a86e', '#8d6e63', '#bc8f5f'],
    sea: ['#ff8a65', '#ffd54f', '#4fc3f7', '#f06292', '#aed581', '#ba68c8', '#ffb74d'],
    coral: ['#ff8a80', '#ff80ab', '#ffab40', '#ea80fc', '#ff7043'],
    fabric: ['#e57373', '#64b5f6', '#81c784', '#ffb74d', '#9575cd', '#4db6ac', '#f06292', '#a1887f'],
    white: ['#ffffff'],
    snowy: ['#ffffff', '#f3f8ff'],
    dark: ['#37474f', '#455a64', '#3e2723', '#263238'],
    gold: ['#ffd54f', '#ffca28', '#ffb300'],
    fruit: ['#e53935', '#fb8c00', '#fdd835', '#7cb342', '#8e24aa'],
    animal: ['#ffb74d', '#a1887f', '#90a4ae', '#f5f5f5', '#ffcc80', '#795548']
  };

  /* =====================================================================
     전경 스프라이트
     zone: 놓이는 곳 (테마의 zones 이름) / size: 반지름 범위(그림 좌표 800×600 기준)
     flip: 좌우가 달라서 반전하면 티가 나는지 / tilt: 기울여도 자연스러운지
     detail: [최소, 최대] 세부 개수 / group: 비슷한 종류 묶음(숨길 물건과 겹치지 않게)
     shape: 대략적인 모양(round, long, box, tall, star, flat)
     ===================================================================== */
  const SPRITES = {
    /* ----- 숲·마을 ----- */
    tree_round: {
      name: '둥근 나무', zone: 'ground', size: [42, 64], detail: [0, 5], colors: [PAL.leaf, PAL.trunk, ['#e53935', '#ffb300', '#ec407a']], shape: 'round', group: 'tree',
      draw(g, o) {
        g.rect(-7, 4, 14, 44, o.c[1], { r: 3 });
        g.blob([[0, -16, 30], [-22, -2, 20], [22, -2, 20], [0, 2, 22]], o.c[0]);
        for (let i = 0; i < o.d; i++) { const a = i * 2.4 + o.v * 6, r = 8 + (i % 3) * 7; g.circle(Math.cos(a) * r, -10 + Math.sin(a) * r * 0.8, 4, o.c[2]); }
        if (g.snow) g.blob([[0, -38, 12], [-12, -33, 9], [12, -33, 9]], '#ffffff');
      }
    },
    tree_pine: {
      name: '뾰족 나무', zone: 'ground', size: [42, 66], detail: [2, 4], colors: [PAL.leaf, PAL.trunk], shape: 'tall', group: 'tree',
      draw(g, o) {
        g.rect(-6, 30, 12, 18, o.c[1], { r: 2 });
        const n = o.d, h = 80 / n;
        for (let i = 0; i < n; i++) {
          const top = -48 + i * h * 0.85, w = 16 + (i + 1) * (30 / n);
          g.poly([0, top, w, top + h + 8, -w, top + h + 8], o.c[0]);
          if (g.snow) g.poly([0, top, w * 0.45, top + h * 0.45, 0, top + h * 0.3, -w * 0.45, top + h * 0.45], '#ffffff');
        }
      }
    },
    house: {
      name: '집', zone: 'ground', size: [40, 58], detail: [1, 4], flip: true, colors: [PAL.wall, PAL.roof, PAL.wood], shape: 'box', group: 'house',
      draw(g, o) {
        g.rect(20, -40, 9, 22, '#bcaaa4');
        g.rect(-34, -8, 68, 56, o.c[0]);
        g.poly([-42, -4, 0, -44, 42, -4], o.c[1]);
        if (g.snow) g.poly([-30, -16, 0, -44, 30, -16, 18, -12, 0, -30, -18, -12], '#ffffff');
        g.rect(-26, 18, 16, 30, o.c[2], { r: 2 });
        g.dot(-13, 34, 1.8, '#5d4037');
        const pos = [[2, 2], [18, 2], [2, 22], [18, 22]];
        for (let i = 0; i < o.d; i++) { const [x, y] = pos[i]; g.rect(x, y, 12, 12, '#bbdefb'); g.line([x + 6, y, x + 6, y + 12]); g.line([x, y + 6, x + 12, y + 6]); }
      }
    },
    bush: {
      name: '덤불', zone: 'ground', size: [22, 36], detail: [0, 6], colors: [PAL.leaf, ['#e53935', '#8e24aa', '#ffb300', '#ffffff']], shape: 'round', group: 'bush',
      draw(g, o) {
        g.blob([[-20, 18, 22], [0, 8, 28], [22, 18, 22], [0, 26, 22]], o.c[0]);
        for (let i = 0; i < o.d; i++) g.circle(-22 + i * 9, 6 + ((i * 7) % 3) * 9, 4, o.c[1]);
        if (g.snow) g.blob([[-12, -12, 10], [4, -16, 12], [18, -6, 8]], '#ffffff');
      }
    },
    flower: {
      name: '꽃', zone: 'ground', size: [16, 26], detail: [5, 8], tilt: true, colors: [PAL.bright, ['#ffd54f', '#fff59d', '#ffffff', '#6d4c41']], shape: 'round', group: 'flower',
      draw(g, o) {
        g.line([0, 0, 0, 48], '#43a047', 2.2);
        g.ell(10, 32, 12, 6, '#66bb6a', { rot: -0.5 });
        for (let i = 0; i < o.d; i++) { const a = (i / o.d) * Math.PI * 2; g.ell(Math.cos(a) * 16, -14 + Math.sin(a) * 16, 11, 7, o.c[0], { rot: a }); }
        g.circle(0, -14, 9, o.c[1]);
      }
    },
    tulip: {
      name: '튤립', zone: 'ground', size: [16, 24], flip: true, tilt: true, colors: [PAL.bright], shape: 'tall', group: 'flower',
      draw(g, o) {
        g.line([0, -4, 0, 48], '#43a047', 2.2);
        g.ell(-10, 28, 6, 16, '#66bb6a', { rot: 0.4 });
        g.path(c => { c.moveTo(-18, -30); c.lineTo(-9, -18); c.lineTo(0, -32); c.lineTo(9, -18); c.lineTo(18, -30); c.quadraticCurveTo(20, 4, 0, 4); c.quadraticCurveTo(-20, 4, -18, -30); c.closePath(); }, o.c[0]);
      }
    },
    rock: {
      name: '바위', zone: 'ground', size: [18, 34], flip: true, colors: [PAL.stone], shape: 'round', group: 'rock',
      draw(g, o) {
        const k = o.v * 8;
        g.poly([-44, 40, -36, 6 - k, -14, -18, 12, -22 + k, 36, -2, 46, 40], o.c[0]);
        g.line([-10, -6, -2, 10, 8, 14]);
        if (g.snow) g.path(c => { c.moveTo(-36, 6 - k); c.lineTo(-14, -18); c.lineTo(12, -22 + k); c.lineTo(36, -2); c.quadraticCurveTo(0, 0, -36, 6 - k); }, '#ffffff');
      }
    },
    fence: {
      name: '울타리', zone: 'ground', size: [30, 44], detail: [3, 5], colors: [PAL.wood], shape: 'long', group: 'fence',
      draw(g, o) {
        const n = o.d, w = 92 / n;
        g.rect(-48, -4, 96, 8, o.c[0]); g.rect(-48, 18, 96, 8, o.c[0]);
        for (let i = 0; i < n; i++) { const x = -46 + i * w + w / 2 - 6; g.poly([x, -18, x + 6, -26, x + 12, -18, x + 12, 40, x, 40], o.c[0]); if (g.snow) g.ell(x + 6, -22, 6, 3, '#ffffff'); }
      }
    },
    well: {
      name: '우물', zone: 'ground', size: [30, 42], colors: [PAL.stone, PAL.roof], shape: 'box', group: 'well',
      draw(g, o) {
        g.rect(-24, -30, 5, 50, '#8d6e63'); g.rect(19, -30, 5, 50, '#8d6e63');
        g.poly([-34, -26, 0, -48, 34, -26], o.c[1]);
        g.line([0, -26, 0, -4], '#6d4c41');
        g.rect(-6, -6, 12, 10, '#a1887f');
        g.rect(-32, 12, 64, 36, o.c[0], { r: 4 });
        g.line([-32, 24, 32, 24]); g.line([-10, 12, -10, 24]); g.line([12, 24, 12, 36]); g.line([-20, 36, -20, 48]);
        g.ell(0, 12, 32, 6, '#546e7a');
      }
    },
    mailbox: {
      name: '우체통', zone: 'ground', size: [20, 30], flip: true, colors: [PAL.bright, ['#ef5350', '#ffca28']], shape: 'tall', group: 'mailbox',
      draw(g, o) {
        g.rect(-4, 4, 8, 44, '#8d6e63');
        g.path(c => { c.moveTo(-22, 8); c.lineTo(-22, -16); c.arc(0, -16, 22, Math.PI, 0); c.lineTo(22, 8); c.closePath(); }, o.c[0]);
        g.line([-22, -16, -22, 8]);
        g.rect(22, -30, 4, 22, '#6d4c41'); g.poly([26, -30, 40, -25, 26, -20], o.c[1]);
        if (g.snow) g.ell(0, -36, 16, 4, '#ffffff');
      }
    },
    cart: {
      name: '수레', zone: 'ground', size: [28, 40], detail: [4, 6], flip: true, colors: [PAL.wood, ['#e57373', '#64b5f6', '#81c784', '#ffd54f']], shape: 'box', group: 'cart',
      draw(g, o) {
        g.line([30, 4, 48, -14], '#6d4c41', 2.5);
        g.poly([-40, -12, 34, -12, 28, 18, -34, 18], o.c[0]);
        g.line([-38, -2, 32, -2]);
        g.blob([[-20, -16, 9], [-4, -18, 10], [12, -15, 8]], o.c[1]);
        for (const x of [-18, 16]) { g.circle(x, 28, 16, '#8d6e63'); g.circle(x, 28, 10, '#d7ccc8'); for (let i = 0; i < o.d; i++) { const a = (i / o.d) * Math.PI * 2; g.line([x, 28, x + Math.cos(a) * 10, 28 + Math.sin(a) * 10]); } g.circle(x, 28, 3, '#6d4c41'); }
      }
    },
    stump: {
      name: '그루터기', zone: 'ground', size: [18, 28], detail: [2, 4], flip: true, colors: [PAL.trunk], shape: 'round', group: 'stump',
      draw(g, o) {
        g.path(c => { c.moveTo(-34, -10); c.lineTo(-36, 38); c.lineTo(-48, 46); c.lineTo(48, 46); c.lineTo(36, 38); c.lineTo(34, -10); c.closePath(); }, o.c[0]);
        g.ell(0, -10, 34, 12, '#d7a86e');
        for (let i = 1; i <= o.d; i++) g.ell(0, -10, 34 * i / (o.d + 1), 12 * i / (o.d + 1), null, { nf: true });
        g.line([-16, 4, -14, 30]); g.line([14, 8, 18, 34]);
      }
    },
    bird: {
      name: '새', zone: 'sky', size: [12, 20], flip: true, tilt: true, colors: [PAL.bright], shape: 'round', group: 'bird',
      draw(g, o) {
        g.poly([-30, 0, -48, -12, -46, 12], o.c[0]);
        g.ell(0, 0, 34, 24, o.c[0]);
        g.ell(-4, 4, 18, 10, g.shade(o.c[0], 0.3), { rot: -0.3 });
        g.poly([32, -6, 48, 0, 32, 6], '#ffa726');
        g.dot(18, -6, 3.5, '#222');
      }
    },
    cloud: {
      name: '구름', zone: 'sky', size: [26, 42], detail: [3, 5], colors: [['#ffffff', '#f5f9ff', '#eef4fb']], shape: 'round', group: 'cloud',
      draw(g, o) {
        const n = o.d, cs = [];
        for (let i = 0; i < n; i++) { const x = -36 + (72 / (n - 1)) * i; cs.push([x, 6 - Math.sin((i / (n - 1)) * Math.PI) * 18, 16 + Math.sin((i / (n - 1)) * Math.PI) * 8]); }
        cs.push([0, 12, 20]);
        g.blob(cs, o.c[0]);
      }
    },
    butterfly: {
      name: '나비', zone: 'sky', size: [12, 18], tilt: true, detail: [0, 3], colors: [PAL.bright, PAL.pastel], shape: 'round', group: 'butterfly',
      draw(g, o) {
        g.ell(-22, -14, 22, 18, o.c[0], { rot: -0.4 }); g.ell(22, -14, 22, 18, o.c[0], { rot: 0.4 });
        g.ell(-16, 18, 14, 12, o.c[1], { rot: 0.4 }); g.ell(16, 18, 14, 12, o.c[1], { rot: -0.4 });
        for (let i = 0; i < o.d; i++) { g.dot(-22 + i * 4, -18 + i * 6, 3.5, '#fff'); g.dot(22 - i * 4, -18 + i * 6, 3.5, '#fff'); }
        g.ell(0, 2, 5, 26, '#4e342e');
        g.curve(c => { c.moveTo(-2, -22); c.quadraticCurveTo(-8, -40, -16, -42); c.moveTo(2, -22); c.quadraticCurveTo(8, -40, 16, -42); });
      }
    },
    beehive: {
      name: '벌집', zone: 'ground', size: [18, 28], detail: [3, 5], colors: [['#ffca28', '#ffb300', '#ffd54f']], shape: 'round', group: 'hive',
      draw(g, o) {
        const n = o.d, h = 84 / n;
        for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, w = 18 + Math.sin(t * Math.PI) * 26; g.ell(0, -40 + i * h + h / 2, w, h * 0.62, o.c[0]); }
        g.ell(0, 20, 8, 7, '#5d4037');
      }
    },
    signpost: {
      name: '표지판', zone: 'ground', size: [22, 34], detail: [1, 2], flip: true, colors: [PAL.wood, ['#ffffff', '#fff9c4', '#c8e6c9']], shape: 'tall', group: 'sign',
      draw(g, o) {
        g.rect(-4, -40, 8, 88, '#8d6e63');
        g.poly([-28, -38, 22, -38, 34, -28, 22, -18, -28, -18], o.c[0]);
        if (o.d > 1) g.poly([28, -10, -22, -10, -34, 0, -22, 10, 28, 10], o.c[0]);
        g.line([-20, -28, 14, -28], o.c[1], 1.6);
        if (g.snow) g.ell(-4, -40, 26, 4, '#ffffff');
      }
    },
    haystack: {
      name: '짚더미', zone: 'ground', size: [22, 34], colors: [['#ffe082', '#ffd54f', '#f0c36d']], shape: 'round', group: 'hay',
      draw(g, o) {
        g.path(c => { c.moveTo(-46, 44); c.quadraticCurveTo(-44, -40, 0, -42); c.quadraticCurveTo(44, -40, 46, 44); c.closePath(); }, o.c[0]);
        for (let i = 0; i < 6; i++) g.line([-30 + i * 12, 40, -26 + i * 10, -10 + (i % 2) * 14]);
      }
    },
    lamp: {
      name: '가로등', zone: 'ground', size: [30, 46], colors: [PAL.dark, ['#fff59d', '#ffe082']], shape: 'tall', group: 'lamp',
      draw(g, o) {
        g.rect(-3, -26, 6, 72, o.c[0]); g.rect(-12, 42, 24, 6, o.c[0]);
        g.poly([-12, -44, 12, -44, 8, -26, -8, -26], o.c[1]);
        g.poly([-16, -44, 0, -54, 16, -44], o.c[0]);
        if (g.snow) g.ell(0, -54, 12, 3, '#ffffff');
      }
    },

    /* ----- 바닷속 ----- */
    fish_round: {
      name: '동글 물고기', zone: 'water', size: [14, 24], detail: [1, 3], flip: true, tilt: true, colors: [PAL.sea, ['#ffffff', '#263238', '#ffeb3b']], shape: 'round', group: 'fish',
      draw(g, o) {
        g.poly([-26, 0, -48, -20, -48, 20], o.c[0]);
        g.ell(2, 0, 34, 28, o.c[0]);
        for (let i = 0; i < o.d; i++) { const x = -14 + i * 12; g.curve(c => { c.moveTo(x, -24); c.quadraticCurveTo(x + 6, 0, x, 24); }, o.c[1], 3.2); }
        g.poly([0, -26, 14, -40, 18, -24], o.c[0]);
        g.circle(20, -6, 6, '#ffffff'); g.dot(22, -6, 3, '#222');
      }
    },
    fish_long: {
      name: '긴 물고기', zone: 'water', size: [16, 26], detail: [0, 4], flip: true, tilt: true, colors: [PAL.sea, ['#ffffff', '#5d4037', '#1e88e5']], shape: 'long', group: 'fish',
      draw(g, o) {
        g.poly([-34, 0, -50, -14, -46, 0, -50, 14], o.c[0]);
        g.ell(4, 0, 44, 14, o.c[0]);
        g.poly([-6, -12, 8, -24, 16, -12], o.c[0]);
        for (let i = 0; i < o.d; i++) g.dot(-20 + i * 10, 3, 3, o.c[1]);
        g.dot(32, -3, 3, '#222');
      }
    },
    pufferfish: {
      name: '복어', zone: 'water', size: [14, 22], detail: [6, 10], flip: true, tilt: true, colors: [['#ffd54f', '#ffe082', '#aed581', '#ffab91']], shape: 'round', group: 'fish',
      draw(g, o) {
        for (let i = 0; i < o.d; i++) { const a = (i / o.d) * Math.PI * 2; g.line([Math.cos(a) * 32, Math.sin(a) * 32, Math.cos(a) * 44, Math.sin(a) * 44], '#795548', 1.6); }
        g.circle(0, 0, 34, o.c[0]);
        g.ell(-6, 12, 18, 12, g.shade(o.c[0], 0.35));
        g.circle(14, -10, 7, '#ffffff'); g.dot(16, -10, 3.5, '#222');
        g.ell(32, 6, 4, 3, '#e57373');
      }
    },
    jellyfish: {
      name: '해파리', zone: 'water', size: [14, 24], detail: [3, 6], tilt: true, colors: [['#f8bbd0', '#e1bee7', '#b3e5fc', '#ffccbc']], shape: 'round', group: 'jelly',
      draw(g, o) {
        for (let i = 0; i < o.d; i++) { const x = -22 + (44 / (o.d - 1)) * i; g.curve(c => { c.moveTo(x, 0); c.bezierCurveTo(x - 8, 14, x + 8, 30, x - 2, 46); }, g.shade(o.c[0], -0.25), 2); }
        g.path(c => { c.moveTo(-34, 2); c.arc(0, 2, 34, Math.PI, 0); c.quadraticCurveTo(0, 12, -34, 2); c.closePath(); }, o.c[0]);
        g.dot(-10, -10, 3, '#222'); g.dot(10, -10, 3, '#222');
      }
    },
    seaweed: {
      name: '해초', zone: 'seafloor', size: [24, 40], detail: [2, 4], flip: true, colors: [['#43a047', '#2e7d32', '#66bb6a', '#7cb342']], shape: 'tall', group: 'weed',
      draw(g, o) {
        for (let i = 0; i < o.d; i++) {
          const x = -24 + (48 / Math.max(1, o.d - 1)) * i, h = 70 + ((i * 13) % 20);
          g.path(c => { c.moveTo(x - 5, 48); c.bezierCurveTo(x - 18, 20, x + 10, 0, x - 4, 48 - h); c.bezierCurveTo(x + 18, 0, x - 6, 20, x + 6, 48); c.closePath(); }, o.c[0]);
        }
      }
    },
    coral_branch: {
      name: '가지 산호', zone: 'seafloor', size: [22, 36], detail: [2, 4], flip: true, colors: [PAL.coral], shape: 'tall', group: 'coral',
      draw(g, o) {
        g.tube([0, 48, 0, 0, -18, -30], 10, o.c[0]);
        g.tube([0, 10, 22, -16, 26, -40], 9, o.c[0]);
        if (o.d > 2) g.tube([-8, -12, -30, -14, -36, -34], 7, o.c[0]);
        if (o.d > 3) g.tube([12, -4, 34, 4, 40, -12], 7, o.c[0]);
      }
    },
    coral_fan: {
      name: '부채 산호', zone: 'seafloor', size: [22, 34], detail: [4, 7], colors: [PAL.coral], shape: 'round', group: 'coral',
      draw(g, o) {
        g.path(c => { c.moveTo(0, 40); c.arc(0, 40, 50, Math.PI * 1.08, Math.PI * 1.92); c.closePath(); }, o.c[0]);
        for (let i = 0; i < o.d; i++) { const a = Math.PI * (1.12 + (0.76 * (i + 0.5)) / o.d); g.line([0, 40, Math.cos(a) * 46, 40 + Math.sin(a) * 46]); }
        g.rect(-5, 36, 10, 12, '#8d6e63');
      }
    },
    starfish: {
      name: '불가사리', zone: 'seafloor', size: [12, 20], tilt: true, detail: [0, 5], colors: [['#ff8a65', '#ffb74d', '#f06292', '#ba68c8']], shape: 'star', group: 'star',
      draw(g, o) { g.star(0, 0, 48, 20, 5, o.c[0]); for (let i = 0; i < o.d; i++) { const a = -Math.PI / 2 + (i / 5) * Math.PI * 2; g.dot(Math.cos(a) * 24, Math.sin(a) * 24, 3.5, '#fff'); } }
    },
    crab: {
      name: '게', zone: 'seafloor', size: [14, 22], tilt: true, colors: [['#e53935', '#ff7043', '#f4511e']], shape: 'round', group: 'crab',
      draw(g, o) {
        for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) g.line([s * 20, 6 + i * 6, s * 40, 16 + i * 10], g.shade(o.c[0], -0.3), 2); g.line([s * 18, -6, s * 30, -26]); g.circle(s * 32, -30, 10, o.c[0]); g.poly([s * 30, -36, s * 42, -42, s * 36, -30], '#ffffff', { ns: true }); }
        g.ell(0, 6, 30, 20, o.c[0]);
        g.line([-8, -12, -10, -24]); g.line([8, -12, 10, -24]);
        g.circle(-10, -26, 5, '#fff'); g.circle(10, -26, 5, '#fff'); g.dot(-10, -26, 2.5, '#222'); g.dot(10, -26, 2.5, '#222');
      }
    },
    octopus: {
      name: '문어', zone: 'water', size: [16, 26], detail: [4, 6], tilt: true, colors: [['#ba68c8', '#f06292', '#ff8a65', '#9575cd']], shape: 'round', group: 'octopus',
      draw(g, o) {
        for (let i = 0; i < o.d; i++) { const x = -24 + (48 / (o.d - 1)) * i, s = i % 2 ? 1 : -1; g.tube([x, 0, x + s * 6, 24, x - s * 4, 44], 7, o.c[0]); }
        g.ell(0, -12, 32, 28, o.c[0]);
        g.circle(-10, -14, 6, '#fff'); g.circle(10, -14, 6, '#fff'); g.dot(-10, -13, 3, '#222'); g.dot(10, -13, 3, '#222');
        g.curve(c => { c.moveTo(-6, 0); c.quadraticCurveTo(0, 5, 6, 0); });
      }
    },
    turtle: {
      name: '거북이', zone: 'water', size: [16, 26], flip: true, tilt: true, detail: [3, 5], colors: [['#66bb6a', '#8bc34a', '#4db6ac'], ['#a5d6a7', '#c5e1a5', '#80cbc4']], shape: 'round', group: 'turtle',
      draw(g, o) {
        g.ell(-28, 22, 14, 7, o.c[1], { rot: 0.6 }); g.ell(22, 24, 14, 7, o.c[1], { rot: -0.6 });
        g.ell(-30, -14, 14, 7, o.c[1], { rot: -0.6 }); g.ell(24, -16, 14, 7, o.c[1], { rot: 0.6 });
        g.circle(42, 0, 11, o.c[1]); g.dot(46, -3, 2.5, '#222');
        g.ell(0, 2, 36, 28, o.c[0]);
        for (let i = 0; i < o.d; i++) { const a = (i / o.d) * Math.PI * 2; g.circle(Math.cos(a) * 16, 2 + Math.sin(a) * 12, 7, g.shade(o.c[0], -0.15)); }
      }
    },
    chest: {
      name: '보물 상자', zone: 'seafloor', size: [18, 26], detail: [1, 3], flip: true, colors: [PAL.wood, PAL.gold], shape: 'box', group: 'chest',
      draw(g, o) {
        g.rect(-38, -4, 76, 40, o.c[0], { r: 3 });
        g.path(c => { c.moveTo(-38, -4); c.lineTo(-38, -16); c.quadraticCurveTo(0, -42, 38, -16); c.lineTo(38, -4); c.closePath(); }, o.c[0]);
        for (let i = 0; i < o.d; i++) { const x = -30 + (60 / (o.d + 1)) * (i + 1) - 3; g.rect(x, -26, 6, 62, o.c[1]); }
        g.rect(-7, -8, 14, 14, o.c[1], { r: 2 }); g.dot(0, 0, 2.5, '#5d4037');
      }
    },
    seahorse: {
      name: '해마', zone: 'water', size: [14, 22], flip: true, colors: [['#ffb74d', '#ffd54f', '#f48fb1', '#80deea']], shape: 'tall', group: 'seahorse',
      draw(g, o) {
        g.path(c => { c.moveTo(6, -44); c.quadraticCurveTo(30, -44, 30, -28); c.lineTo(46, -24); c.lineTo(28, -16); c.quadraticCurveTo(24, -6, 18, 0); c.quadraticCurveTo(30, 20, 10, 34); c.quadraticCurveTo(-6, 46, -14, 36); c.quadraticCurveTo(-18, 26, -6, 26); c.quadraticCurveTo(4, 26, 0, 34); c.quadraticCurveTo(10, 20, -2, 6); c.quadraticCurveTo(-12, -14, 6, -44); c.closePath(); }, o.c[0]);
        g.poly([-4, -30, -16, -24, -6, -16], g.shade(o.c[0], 0.3));
        g.dot(16, -32, 3, '#222');
      }
    },
    urchin: {
      name: '성게', zone: 'seafloor', size: [10, 16], detail: [10, 16], colors: [['#5e35b1', '#3949ab', '#6d4c41', '#c2185b']], shape: 'round', group: 'urchin',
      draw(g, o) { for (let i = 0; i < o.d; i++) { const a = Math.PI + (i / (o.d - 1)) * Math.PI; g.line([Math.cos(a) * 20, 30 + Math.sin(a) * 20, Math.cos(a) * 48, 30 + Math.sin(a) * 48], o.c[0], 2); } g.path(c => { c.moveTo(-28, 32); c.arc(0, 32, 28, Math.PI, 0); c.closePath(); }, o.c[0]); }
    },
    clam: {
      name: '조개', zone: 'seafloor', size: [10, 18], detail: [3, 6], tilt: true, colors: [['#f8bbd0', '#ffe0b2', '#e1bee7', '#ffccbc']], shape: 'round', group: 'shell',
      draw(g, o) {
        g.path(c => { c.moveTo(-8, 30); c.lineTo(-44, 0); c.arc(0, 0, 44, Math.PI, 0); c.lineTo(8, 30); c.closePath(); }, o.c[0]);
        for (let i = 0; i < o.d; i++) { const a = Math.PI + ((i + 1) / (o.d + 1)) * Math.PI; g.line([0, 26, Math.cos(a) * 40, Math.sin(a) * 40]); }
        g.rect(-10, 26, 20, 10, g.shade(o.c[0], -0.1), { r: 3 });
      }
    },
    submarine: {
      name: '잠수함', zone: 'water', size: [20, 30], detail: [2, 4], flip: true, tilt: true, colors: [['#ffd54f', '#ff8a65', '#4fc3f7', '#aed581']], shape: 'long', group: 'sub',
      draw(g, o) {
        g.rect(-10, -30, 24, 16, o.c[0], { r: 4 }); g.line([6, -30, 6, -42, 14, -42], '#546e7a', 2);
        g.poly([-40, 0, -50, -12, -50, 12], '#90a4ae');
        g.ell(0, 0, 42, 20, o.c[0]);
        for (let i = 0; i < o.d; i++) { const x = -24 + (54 / Math.max(1, o.d)) * i + 8; g.circle(x, 0, 6, '#b3e5fc'); }
      }
    },
    bubbles: {
      name: '물방울', zone: 'water', size: [10, 18], detail: [3, 6], colors: [['#e1f5fe', '#b3e5fc']], shape: 'round', group: 'bubble',
      draw(g, o) { for (let i = 0; i < o.d; i++) { const r = 6 + ((i * 7) % 4) * 4; g.circle(((i * 17) % 50) - 25, 36 - i * 15, r, o.c[0]); g.dot(((i * 17) % 50) - 25 - r * 0.3, 36 - i * 15 - r * 0.3, r * 0.25, '#ffffff'); } }
    },

    /* ----- 거실 ----- */
    sofa: {
      name: '소파', zone: 'floor', size: [44, 60], detail: [2, 3], colors: [PAL.fabric], shape: 'long', group: 'sofa',
      draw(g, o) {
        g.rect(-46, -30, 92, 40, o.c[0], { r: 10 });
        g.rect(-50, 0, 100, 34, o.c[0], { r: 8 });
        const w = 76 / o.d;
        for (let i = 0; i < o.d; i++) g.rect(-38 + i * w, -2, w, 16, g.shade(o.c[0], 0.15), { r: 4 });
        g.rect(-54, -8, 14, 40, g.shade(o.c[0], -0.1), { r: 6 }); g.rect(40, -8, 14, 40, g.shade(o.c[0], -0.1), { r: 6 });
        g.rect(-44, 34, 6, 10, '#5d4037'); g.rect(38, 34, 6, 10, '#5d4037');
      }
    },
    armchair: {
      name: '안락의자', zone: 'floor', size: [30, 42], flip: true, colors: [PAL.fabric], shape: 'box', group: 'sofa',
      draw(g, o) {
        g.rect(-30, -44, 60, 56, o.c[0], { r: 14 });
        g.rect(-36, 4, 72, 30, o.c[0], { r: 8 });
        g.rect(-42, -10, 14, 44, g.shade(o.c[0], -0.12), { r: 6 }); g.rect(28, -10, 14, 44, g.shade(o.c[0], -0.12), { r: 6 });
        g.rect(-30, 34, 6, 12, '#5d4037'); g.rect(24, 34, 6, 12, '#5d4037');
      }
    },
    table_low: {
      name: '탁자', zone: 'floor', size: [30, 44], colors: [PAL.wood, PAL.bright], shape: 'long', group: 'table',
      draw(g, o) {
        g.rect(-40, -4, 6, 40, g.shade(o.c[0], -0.2)); g.rect(34, -4, 6, 40, g.shade(o.c[0], -0.2));
        g.ell(0, -8, 48, 14, o.c[0]);
        g.rect(-10, -30, 16, 20, o.c[1], { r: 3 }); g.curve(c => { c.arc(9, -22, 6, -1.4, 1.4); });
      }
    },
    lamp_floor: {
      name: '스탠드', zone: 'floor', size: [34, 48], colors: [PAL.pastel, PAL.dark], shape: 'tall', group: 'lamp',
      draw(g, o) {
        g.rect(-3, -18, 6, 62, o.c[1]); g.ell(0, 44, 18, 5, o.c[1]);
        g.poly([-18, -48, 18, -48, 28, -14, -28, -14], o.c[0]);
      }
    },
    plant_pot: {
      name: '화분', zone: 'floor', size: [22, 36], detail: [3, 6], flip: true, colors: [['#e57373', '#ff8a65', '#ffb74d', '#90a4ae', '#81d4fa'], PAL.leaf], shape: 'tall', group: 'plant',
      draw(g, o) {
        for (let i = 0; i < o.d; i++) { const a = -Math.PI / 2 + (i - (o.d - 1) / 2) * 0.45; g.ell(Math.cos(a) * 26, 2 + Math.sin(a) * 30, 8, 22, o.c[1], { rot: a + Math.PI / 2 }); }
        g.poly([-26, 8, 26, 8, 18, 48, -18, 48], o.c[0]);
        g.rect(-30, 4, 60, 10, g.shade(o.c[0], -0.1), { r: 3 });
      }
    },
    tv: {
      name: '텔레비전', zone: 'floor', size: [30, 42], colors: [PAL.dark, ['#90caf9', '#a5d6a7', '#ffe082', '#ce93d8']], shape: 'box', group: 'tv',
      draw(g, o) {
        g.rect(-46, -36, 92, 62, o.c[0], { r: 6 });
        g.rect(-38, -28, 76, 46, o.c[1], { r: 3 });
        g.circle(-14, -4, 9, '#fff59d', { ns: true }); g.poly([-38, 18, -10, -6, 10, 10, 22, 0, 38, 18], g.shade(o.c[1], -0.25), { ns: true });
        g.rect(-24, 26, 6, 18, o.c[0]); g.rect(18, 26, 6, 18, o.c[0]);
      }
    },
    clock_wall: {
      name: '벽시계', zone: 'wall', size: [14, 22], detail: [0, 11], colors: [PAL.bright], shape: 'round', group: 'clock',
      draw(g, o) {
        g.circle(0, 0, 46, o.c[0]); g.circle(0, 0, 36, '#ffffff');
        for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; g.dot(Math.cos(a) * 30, Math.sin(a) * 30, 3, '#333'); }
        const a1 = (o.d / 12) * Math.PI * 2 - Math.PI / 2, a2 = (((o.d * 5) % 12) / 12) * Math.PI * 2 - Math.PI / 2 + 0.3;
        g.line([0, 0, Math.cos(a1) * 18, Math.sin(a1) * 18], '#333', 2.6); g.line([0, 0, Math.cos(a2) * 28, Math.sin(a2) * 28], '#333', 1.8);
      }
    },
    frame: {
      name: '액자', zone: 'wall', size: [18, 28], detail: [1, 3], flip: true, colors: [PAL.wood, ['#bbdefb', '#fff9c4', '#ffe0b2']], shape: 'box', group: 'frame',
      draw(g, o) {
        g.rect(-44, -34, 88, 68, o.c[0], { r: 3 });
        g.rect(-34, -24, 68, 48, o.c[1]);
        g.circle(18, -10, 7, '#ffca28', { ns: true });
        for (let i = 0; i < o.d; i++) { const x = -30 + i * 22; g.poly([x - 4, 24, x + 14, -4 + i * 4, x + 32, 24], '#81c784'); }
      }
    },
    cushion: {
      name: '쿠션', zone: 'floor', size: [14, 22], detail: [0, 4], tilt: true, colors: [PAL.fabric, ['#ffffff', '#fff59d', '#3e2723']], shape: 'box', group: 'cushion',
      draw(g, o) {
        g.path(c => { c.moveTo(-40, -38); c.quadraticCurveTo(0, -28, 40, -38); c.quadraticCurveTo(30, 0, 40, 38); c.quadraticCurveTo(0, 28, -40, 38); c.quadraticCurveTo(-30, 0, -40, -38); c.closePath(); }, o.c[0]);
        for (let i = 0; i < o.d; i++) { const y = -24 + (48 / (o.d + 1)) * (i + 1); g.line([-30, y, 30, y], o.c[1], 2.2); }
      }
    },
    vase: {
      name: '꽃병', zone: 'floor', size: [16, 26], detail: [1, 4], colors: [['#4fc3f7', '#ce93d8', '#ffab91', '#a5d6a7', '#fff59d'], PAL.bright], shape: 'tall', group: 'vase',
      draw(g, o) {
        for (let i = 0; i < o.d; i++) { const x = -16 + (32 / Math.max(1, o.d - 1)) * i * (o.d > 1 ? 1 : 0) + (o.d === 1 ? 16 : 0); g.line([0, -6, x, -32], '#43a047', 1.8); g.circle(x, -34, 8, o.c[1]); g.dot(x, -34, 3, '#ffd54f'); }
        g.path(c => { c.moveTo(-10, -10); c.lineTo(10, -10); c.quadraticCurveTo(30, 18, 14, 46); c.lineTo(-14, 46); c.quadraticCurveTo(-30, 18, -10, -10); c.closePath(); }, o.c[0]);
      }
    },
    cat: {
      name: '고양이', zone: 'floor', size: [16, 24], flip: true, colors: [PAL.animal], shape: 'tall', group: 'cat',
      draw(g, o) {
        g.tube([20, 40, 40, 30, 38, 4], 7, o.c[0]);
        g.ell(0, 20, 26, 28, o.c[0]);
        g.poly([-22, -30, -18, -50, -6, -38], o.c[0]); g.poly([22, -30, 18, -50, 6, -38], o.c[0]);
        g.circle(0, -22, 22, o.c[0]);
        g.dot(-8, -24, 3, '#222'); g.dot(8, -24, 3, '#222'); g.poly([-3, -16, 3, -16, 0, -12], '#f48fb1', { ns: true });
      }
    },
    basket: {
      name: '바구니', zone: 'floor', size: [16, 26], detail: [2, 5], colors: [['#d7a86e', '#c68e5b', '#e0b97f']], shape: 'box', group: 'basket',
      draw(g, o) {
        g.curve(c => { c.moveTo(-30, -6); c.quadraticCurveTo(0, -56, 30, -6); }, '#8d6e63', 3);
        g.poly([-40, -6, 40, -6, 30, 40, -30, 40], o.c[0]);
        for (let i = 0; i < o.d; i++) { const y = -6 + (46 / (o.d + 1)) * (i + 1); g.line([-38 + (y + 6) * 0.2, y, 38 - (y + 6) * 0.2, y]); }
      }
    },
    radio: {
      name: '라디오', zone: 'floor', size: [16, 24], detail: [3, 6], flip: true, colors: [['#ef5350', '#26a69a', '#ffb74d', '#7e57c2'], ['#eceff1']], shape: 'box', group: 'radio',
      draw(g, o) {
        g.line([20, -20, 40, -50], '#546e7a', 1.6);
        g.rect(-44, -22, 88, 56, o.c[0], { r: 8 });
        g.circle(-16, 6, 18, o.c[1]);
        for (let i = 0; i < o.d; i++) g.line([-30, -8 + i * (28 / o.d), -2, -8 + i * (28 / o.d)]);
        g.circle(18, -4, 7, '#eceff1'); g.circle(18, 18, 7, '#eceff1');
      }
    },
    side_table: {
      name: '협탁', zone: 'floor', size: [18, 28], colors: [PAL.wood, PAL.bright], shape: 'tall', group: 'table',
      draw(g, o) {
        g.rect(-4, -12, 8, 54, g.shade(o.c[0], -0.2)); g.ell(0, 44, 22, 5, g.shade(o.c[0], -0.2));
        g.ell(0, -14, 36, 9, o.c[0]);
        g.ell(10, -30, 10, 14, o.c[1]); g.rect(4, -48, 12, 6, '#ffffff');
      }
    },
    stool: {
      name: '의자', zone: 'floor', size: [16, 26], colors: [PAL.wood, PAL.fabric], shape: 'box', group: 'chair',
      draw(g, o) {
        g.line([-26, 0, -34, 46], g.shade(o.c[0], -0.25), 3.2); g.line([26, 0, 34, 46], g.shade(o.c[0], -0.25), 3.2); g.line([0, 2, 0, 46], g.shade(o.c[0], -0.25), 3.2);
        g.ell(0, -4, 34, 12, o.c[1]); g.rect(-34, -6, 68, 8, o.c[0], { r: 3 });
      }
    },
    fan: {
      name: '선풍기', zone: 'floor', size: [20, 32], detail: [3, 5], colors: [['#4fc3f7', '#81c784', '#fff176', '#f48fb1']], shape: 'round', group: 'fan',
      draw(g, o) {
        g.rect(-4, 0, 8, 40, '#90a4ae'); g.ell(0, 44, 22, 6, '#78909c');
        g.circle(0, -16, 32, '#eceff1');
        for (let i = 0; i < o.d; i++) { const a = (i / o.d) * Math.PI * 2 + o.v; g.ell(Math.cos(a) * 16, -16 + Math.sin(a) * 16, 15, 8, o.c[0], { rot: a }); }
        g.circle(0, -16, 6, '#78909c');
        g.circle(0, -16, 32, null, { nf: true });
      }
    },

    /* ----- 장난감 방 ----- */
    blocks: {
      name: '쌓기 블록', zone: 'floor', size: [18, 28], detail: [2, 4], colors: [PAL.bright, PAL.bright, PAL.bright], shape: 'box', group: 'block',
      draw(g, o) {
        const pos = [[-24, 14], [10, 14], [-8, -20], [-8 + 14, -52]];
        for (let i = 0; i < o.d; i++) { const [x, y] = pos[i], c = o.c[i % 3]; g.rect(x - 16, y, 34, 34, c, { r: 3 }); g.circle(x + 1, y + 17, 7, g.shade(c, 0.4)); }
      }
    },
    ball: {
      name: '공', zone: 'floor', size: [12, 20], detail: [3, 6], tilt: true, colors: [PAL.bright, ['#ffffff', '#fff59d']], shape: 'round', group: 'ball',
      draw(g, o) {
        g.circle(0, 0, 44, o.c[0]);
        for (let i = 0; i < o.d; i += 2) { const a1 = (i / o.d) * Math.PI * 2, a2 = ((i + 1) / o.d) * Math.PI * 2; g.path(c => { c.moveTo(0, 0); c.arc(0, 0, 44, a1, a2); c.closePath(); }, o.c[1]); }
        g.circle(0, 0, 8, g.shade(o.c[0], -0.1));
      }
    },
    car_toy: {
      name: '자동차', zone: 'floor', size: [16, 26], flip: true, tilt: true, colors: [PAL.bright], shape: 'long', group: 'car',
      draw(g, o) {
        g.path(c => { c.moveTo(-46, 16); c.lineTo(-46, -2); c.lineTo(-26, -6); c.lineTo(-14, -28); c.lineTo(18, -28); c.lineTo(30, -6); c.lineTo(46, -2); c.lineTo(46, 16); c.closePath(); }, o.c[0]);
        g.poly([-10, -22, 0, -22, 0, -8, -18, -8], '#bbdefb'); g.poly([6, -22, 16, -22, 24, -8, 6, -8], '#bbdefb');
        g.circle(-24, 18, 11, '#424242'); g.circle(24, 18, 11, '#424242'); g.dot(-24, 18, 4, '#bdbdbd'); g.dot(24, 18, 4, '#bdbdbd');
        g.dot(42, 4, 3.5, '#fff59d');
      }
    },
    train_toy: {
      name: '기차', zone: 'floor', size: [22, 34], detail: [1, 3], flip: true, colors: [PAL.bright, PAL.bright], shape: 'long', group: 'train',
      draw(g, o) {
        const n = o.d, cw = 60 / (n + 1);
        g.rect(14, -30, 32, 46, o.c[0], { r: 4 }); g.rect(20, -24, 18, 14, '#bbdefb'); g.rect(4, -44, 10, 18, '#424242'); g.rect(-2, -8, 50, 24, o.c[0], { r: 3 });
        for (let i = 0; i < n; i++) { const x = -48 + i * (cw + 4); g.rect(x, -14, cw, 30, i % 2 ? o.c[0] : o.c[1], { r: 3 }); g.circle(x + cw / 2, 20, 6, '#424242'); }
        g.circle(4, 20, 8, '#424242'); g.circle(34, 20, 8, '#424242');
      }
    },
    robot: {
      name: '로봇', zone: 'floor', size: [18, 28], detail: [1, 4], colors: [['#90a4ae', '#4fc3f7', '#ffb74d', '#aed581'], PAL.bright], shape: 'box', group: 'robot',
      draw(g, o) {
        g.line([0, -40, 0, -50]); g.circle(0, -50, 4, o.c[1]);
        g.rect(-20, -40, 40, 28, o.c[0], { r: 6 });
        g.circle(-8, -27, 5, '#ffffff'); g.circle(8, -27, 5, '#ffffff'); g.dot(-8, -27, 2.4, '#222'); g.dot(8, -27, 2.4, '#222');
        g.rect(-26, -8, 52, 40, o.c[0], { r: 6 });
        for (let i = 0; i < o.d; i++) g.circle(-12 + i * 8, 10, 3.2, o.c[1]);
        g.rect(-38, -4, 10, 26, o.c[0], { r: 4 }); g.rect(28, -4, 10, 26, o.c[0], { r: 4 });
        g.rect(-20, 32, 12, 16, g.shade(o.c[0], -0.2), { r: 2 }); g.rect(8, 32, 12, 16, g.shade(o.c[0], -0.2), { r: 2 });
      }
    },
    rocking_horse: {
      name: '흔들 목마', zone: 'floor', size: [22, 34], flip: true, colors: [['#ffcc80', '#e57373', '#90caf9', '#fff59d'], PAL.wood], shape: 'long', group: 'horse',
      draw(g, o) {
        g.curve(c => { c.moveTo(-46, 30); c.quadraticCurveTo(0, 56, 46, 30); }, o.c[1], 4);
        g.line([-24, 10, -30, 38], o.c[1], 3); g.line([20, 10, 26, 38], o.c[1], 3);
        g.ell(-2, 2, 30, 14, o.c[0]);
        g.path(c => { c.moveTo(16, -4); c.lineTo(26, -36); c.quadraticCurveTo(44, -40, 46, -24); c.lineTo(32, -18); c.lineTo(28, 4); c.closePath(); }, o.c[0]);
        g.curve(c => { c.moveTo(22, -36); c.quadraticCurveTo(10, -26, 16, -10); }, '#6d4c41', 3);
        g.tube([-30, 0, -44, 12], 4, '#6d4c41'); g.dot(36, -30, 2.5, '#222');
      }
    },
    drum: {
      name: '북', zone: 'floor', size: [16, 26], detail: [3, 6], colors: [PAL.bright, ['#ffffff', '#fff59d']], shape: 'round', group: 'drum',
      draw(g, o) {
        g.rect(-38, -16, 76, 50, o.c[0]);
        const n = o.d; const pts = []; for (let i = 0; i <= n * 2; i++) pts.push(-38 + (76 / (n * 2)) * i, i % 2 ? 26 : -8);
        g.line(pts, o.c[1], 2);
        g.ell(0, 34, 38, 9, o.c[0]); g.ell(0, -16, 38, 10, '#fafafa');
        g.line([-30, -40, -6, -18], '#8d6e63', 2.4); g.line([30, -40, 6, -18], '#8d6e63', 2.4);
      }
    },
    top: {
      name: '팽이', zone: 'floor', size: [14, 22], detail: [1, 4], tilt: true, colors: [PAL.bright, PAL.bright], shape: 'round', group: 'top',
      draw(g, o) {
        g.rect(-4, -46, 8, 16, '#8d6e63');
        g.path(c => { c.moveTo(-40, -22); c.quadraticCurveTo(0, -40, 40, -22); c.lineTo(0, 46); c.closePath(); }, o.c[0]);
        for (let i = 0; i < o.d; i++) { const y = -18 + i * 12, w = 38 - (i * 12 + 4) * 0.6; g.line([-w, y, w, y], o.c[1], 2.6); }
      }
    },
    dollhouse: {
      name: '인형의 집', zone: 'floor', size: [26, 40], detail: [2, 6], flip: true, colors: [PAL.pastel, ['#f06292', '#ba68c8', '#4fc3f7']], shape: 'box', group: 'house',
      draw(g, o) {
        g.rect(-36, -14, 72, 62, o.c[0]);
        g.poly([-44, -12, 0, -48, 44, -12], o.c[1]);
        g.line([-36, 16, 36, 16]);
        const pos = [[-26, -6], [10, -6], [-26, 24], [10, 24], [-8, -6], [-8, 24]];
        for (let i = 0; i < o.d; i++) { const [x, y] = pos[i]; g.rect(x, y, 14, 12, '#fff9c4'); }
        g.circle(0, -26, 6, '#fff9c4');
      }
    },
    bear: {
      name: '곰 인형', zone: 'floor', size: [18, 28], colors: [['#bcaaa4', '#ffcc80', '#f8bbd0', '#b0bec5', '#d7ccc8']], shape: 'round', group: 'bear',
      draw(g, o) {
        g.circle(-20, -40, 10, o.c[0]); g.circle(20, -40, 10, o.c[0]);
        g.ell(0, 22, 26, 26, o.c[0]);
        g.circle(-24, 40, 11, o.c[0]); g.circle(24, 40, 11, o.c[0]);
        g.ell(0, 26, 14, 14, g.shade(o.c[0], 0.35));
        g.circle(0, -22, 24, o.c[0]);
        g.ell(0, -14, 10, 7, g.shade(o.c[0], 0.35)); g.dot(0, -17, 3, '#3e2723');
        g.dot(-9, -26, 3, '#222'); g.dot(9, -26, 3, '#222');
      }
    },
    duck: {
      name: '오리 인형', zone: 'floor', size: [12, 20], flip: true, tilt: true, colors: [['#ffeb3b', '#ffd54f', '#fff176', '#ffb74d']], shape: 'round', group: 'duck',
      draw(g, o) {
        g.path(c => { c.moveTo(-44, -2); c.quadraticCurveTo(-30, 40, 10, 38); c.quadraticCurveTo(44, 36, 40, 4); c.lineTo(-44, -2); c.closePath(); }, o.c[0]);
        g.circle(14, -20, 20, o.c[0]);
        g.poly([30, -20, 48, -14, 30, -10], '#ff7043');
        g.dot(18, -24, 3, '#222');
        g.ell(-6, 12, 16, 8, g.shade(o.c[0], -0.12), { rot: -0.2 });
      }
    },
    rocket_toy: {
      name: '로켓 장난감', zone: 'floor', size: [16, 26], detail: [1, 3], tilt: true, colors: [PAL.bright, PAL.bright], shape: 'tall', group: 'rocket',
      draw(g, o) {
        g.poly([-14, 20, -30, 44, -14, 38], o.c[1]); g.poly([14, 20, 30, 44, 14, 38], o.c[1]);
        g.path(c => { c.moveTo(0, -50); c.quadraticCurveTo(22, -30, 16, 38); c.lineTo(-16, 38); c.quadraticCurveTo(-22, -30, 0, -50); c.closePath(); }, o.c[0]);
        for (let i = 0; i < o.d; i++) g.circle(0, -22 + i * 18, 6, '#b3e5fc');
        g.poly([-8, 38, 8, 38, 0, 50], '#ffb300');
      }
    },
    xylophone: {
      name: '실로폰', zone: 'floor', size: [20, 32], detail: [4, 7], colors: [PAL.wood], shape: 'long', group: 'xylo',
      draw(g, o) {
        const cols = ['#ef5350', '#ff9800', '#ffeb3b', '#66bb6a', '#42a5f5', '#5c6bc0', '#ab47bc'];
        g.poly([-48, -10, 48, -2, 48, 14, -48, 26], o.c[0]);
        const w = 88 / o.d;
        for (let i = 0; i < o.d; i++) { const h = 40 - i * (20 / o.d); const x = -44 + i * w; g.rect(x, 8 - h / 2 - i * 0.6, w - 3, h, cols[i % 7], { r: 2 }); }
        g.line([20, -40, 36, -16], '#8d6e63', 2); g.circle(18, -42, 5, '#ef5350');
      }
    },
    rings: {
      name: '고리 쌓기', zone: 'floor', size: [16, 26], detail: [3, 6], colors: [PAL.wood], shape: 'tall', group: 'rings',
      draw(g, o) {
        const cols = ['#ef5350', '#ff9800', '#ffeb3b', '#66bb6a', '#42a5f5', '#ab47bc'];
        g.rect(-4, -46, 8, 80, o.c[0]); g.ell(0, 40, 34, 8, o.c[0]);
        for (let i = 0; i < o.d; i++) { const w = 32 - i * (18 / o.d); g.ell(0, 30 - i * 12, w, 7, cols[i]); }
        g.circle(0, -46, 6, o.c[0]);
      }
    },
    toybox: {
      name: '장난감 상자', zone: 'floor', size: [24, 36], detail: [1, 4], flip: true, colors: [PAL.bright, ['#ffffff', '#fff59d']], shape: 'box', group: 'box',
      draw(g, o) {
        g.poly([-40, -18, 38, -18, 46, -44, -34, -50], g.shade(o.c[0], -0.12));
        g.circle(-10, -22, 10, '#42a5f5'); g.rect(8, -32, 16, 16, '#ffca28');
        g.rect(-44, -18, 88, 62, o.c[0], { r: 4 });
        for (let i = 0; i < o.d; i++) { const y = -8 + (52 / (o.d + 1)) * (i + 1) - 4; g.line([-40, y, 40, y], o.c[1], 2.4); }
      }
    },
    yoyo: {
      name: '요요', zone: 'floor', size: [10, 16], detail: [3, 6], tilt: true, colors: [PAL.bright], shape: 'round', group: 'yoyo',
      draw(g, o) {
        g.curve(c => { c.moveTo(0, 0); c.quadraticCurveTo(10, -30, 0, -50); }, '#616161', 1.2);
        g.circle(0, 6, 40, o.c[0]); g.circle(0, 6, 22, g.shade(o.c[0], 0.3));
        for (let i = 0; i < o.d; i++) { const a = (i / o.d) * Math.PI * 2; g.line([Math.cos(a) * 24, 6 + Math.sin(a) * 24, Math.cos(a) * 36, 6 + Math.sin(a) * 36]); }
        g.circle(0, 6, 6, '#ffffff');
      }
    },
    puzzle: {
      name: '퍼즐 조각', zone: 'floor', size: [10, 16], tilt: true, flip: true, colors: [PAL.bright], shape: 'box', group: 'puzzle',
      draw(g, o) {
        g.path(c => { c.moveTo(-30, -30); c.lineTo(-8, -30); c.arc(0, -34, 10, Math.PI * 0.8, Math.PI * 0.2, false); c.lineTo(30, -30); c.lineTo(30, -8); c.arc(36, 0, 10, Math.PI * 1.3, Math.PI * 0.7, false); c.lineTo(30, 30); c.lineTo(-30, 30); c.closePath(); }, o.c[0]);
      }
    },

    /* ----- 우주 정거장 ----- */
    planet: {
      name: '행성', zone: 'space', size: [18, 34], detail: [0, 3], tilt: true, colors: [['#ff8a65', '#4fc3f7', '#aed581', '#ce93d8', '#ffd54f', '#80cbc4'], ['#fff59d', '#ffffff', '#ffcc80']], shape: 'round', group: 'planet',
      draw(g, o) {
        g.circle(0, 0, 30, o.c[0]);
        for (let i = 0; i < o.d; i++) g.ell(0, -12 + i * 12, 26 - Math.abs(i - 1) * 4, 3, g.shade(o.c[0], -0.18), { ns: true });
        g.ell(0, 0, 50, 12, null, { nf: true, rot: -0.3, w: 2.6, ink: o.c[1] });
        g.path(c => { c.arc(0, 0, 30, Math.PI * 1.06, Math.PI * 1.94); c.lineTo(0, 0); }, o.c[0], { ns: true });
      }
    },
    satellite: {
      name: '인공위성', zone: 'space', size: [18, 28], detail: [2, 4], tilt: true, colors: [PAL.metal, ['#3949ab', '#1e88e5', '#00897b']], shape: 'long', group: 'satellite',
      draw(g, o) {
        for (const s of [-1, 1]) { const x0 = s > 0 ? 18 : -48; g.rect(x0, -12, 30, 24, o.c[1]); for (let i = 1; i < o.d; i++) g.line([x0 + (30 / o.d) * i, -12, x0 + (30 / o.d) * i, 12], '#c5cae9'); }
        g.rect(-18, -18, 36, 36, o.c[0], { r: 4 });
        g.line([0, -18, 0, -34]); g.ell(0, -36, 12, 5, '#eceff1');
        g.circle(0, 0, 7, '#ffeb3b');
      }
    },
    astronaut: {
      name: '우주인', zone: 'space', size: [16, 26], flip: true, tilt: true, colors: [['#ffffff', '#eceff1'], ['#ff7043', '#42a5f5', '#ffca28', '#66bb6a']], shape: 'round', group: 'astronaut',
      draw(g, o) {
        g.rect(-32, -12, 18, 40, o.c[1], { r: 4 });
        g.rect(-22, -6, 44, 44, o.c[0], { r: 12 });
        g.tube([18, 4, 34, -10], 9, o.c[0]); g.tube([-14, 30, -16, 48], 10, o.c[0]); g.tube([12, 30, 14, 48], 10, o.c[0]);
        g.rect(-8, 8, 16, 10, o.c[1], { r: 2 });
        g.circle(0, -24, 22, o.c[0]);
        g.ell(4, -24, 15, 11, '#283593'); g.ell(9, -28, 4, 3, '#ffffff', { ns: true });
      }
    },
    rocket: {
      name: '로켓', zone: 'space', size: [20, 34], detail: [1, 3], tilt: true, colors: [['#ffffff', '#eceff1'], ['#e53935', '#1e88e5', '#ffb300']], shape: 'tall', group: 'rocket',
      draw(g, o) {
        g.poly([-6, 40, 0, 54, 6, 40], '#ffb300');
        g.poly([-16, 10, -34, 40, -14, 36], o.c[1]); g.poly([16, 10, 34, 40, 14, 36], o.c[1]);
        g.path(c => { c.moveTo(0, -52); c.quadraticCurveTo(24, -24, 16, 40); c.lineTo(-16, 40); c.quadraticCurveTo(-24, -24, 0, -52); c.closePath(); }, o.c[0]);
        g.path(c => { c.moveTo(0, -52); c.quadraticCurveTo(12, -40, 13, -30); c.lineTo(-13, -30); c.quadraticCurveTo(-12, -40, 0, -52); c.closePath(); }, o.c[1]);
        for (let i = 0; i < o.d; i++) g.circle(0, -14 + i * 16, 6, '#81d4fa');
      }
    },
    control_panel: {
      name: '조종판', zone: 'deck', size: [22, 34], detail: [3, 8], colors: [PAL.metal, ['#00e676', '#80deea', '#ffd740']], shape: 'box', group: 'panel',
      draw(g, o) {
        g.rect(-44, -36, 88, 80, o.c[0], { r: 6 });
        g.rect(-34, -28, 68, 26, '#263238'); g.line([-30, -14, -18, -22, -6, -10, 8, -20, 28, -16], o.c[1], 1.6);
        const cols = ['#ef5350', '#ffca28', '#66bb6a', '#42a5f5'];
        for (let i = 0; i < o.d; i++) g.circle(-30 + (i % 4) * 20, 12 + Math.floor(i / 4) * 18, 6, cols[i % 4]);
      }
    },
    dish: {
      name: '안테나', zone: 'deck', size: [20, 32], flip: true, colors: [PAL.metal], shape: 'round', group: 'dish',
      draw(g, o) {
        g.poly([-10, 46, 10, 46, 4, 6, -4, 6], g.shade(o.c[0], -0.2));
        g.path(c => { c.ellipse(0, -8, 40, 18, -0.5, 0, Math.PI); c.closePath(); }, o.c[0]);
        g.line([0, -8, 22, -34]); g.circle(22, -34, 4, '#ef5350');
      }
    },
    tank: {
      name: '연료 탱크', zone: 'deck', size: [20, 32], detail: [1, 4], colors: [['#ffb74d', '#90a4ae', '#4db6ac', '#e57373']], shape: 'tall', group: 'tank',
      draw(g, o) {
        g.rect(-24, -40, 48, 86, o.c[0], { r: 22 });
        for (let i = 0; i < o.d; i++) { const y = -24 + (60 / (o.d + 1)) * (i + 1); g.rect(-24, y - 3, 48, 6, g.shade(o.c[0], -0.25)); }
        g.rect(-6, -48, 12, 10, '#78909c');
      }
    },
    capsule: {
      name: '캡슐', zone: 'space', size: [16, 26], tilt: true, colors: [PAL.metal, ['#ffcc80', '#80deea']], shape: 'round', group: 'capsule',
      draw(g, o) {
        g.poly([-40, 30, -16, -36, 16, -36, 40, 30], o.c[0]);
        g.rect(-44, 24, 88, 14, g.shade(o.c[0], -0.2), { r: 4 });
        g.circle(0, -4, 12, o.c[1]); g.circle(0, -4, 7, '#e1f5fe');
      }
    },
    comet: {
      name: '혜성', zone: 'space', size: [14, 24], detail: [2, 4], flip: true, tilt: true, colors: [['#fff59d', '#ffe082', '#80deea']], shape: 'long', group: 'comet',
      draw(g, o) {
        for (let i = 0; i < o.d; i++) { const y = -14 + (28 / Math.max(1, o.d - 1)) * i; g.poly([14, y - 3, -48, y * 1.4, 14, y + 3], g.shade(o.c[0], 0.2)); }
        g.circle(22, 0, 20, o.c[0]);
        g.dot(26, -4, 4, g.shade(o.c[0], -0.3));
      }
    },
    saucer: {
      name: '비행접시', zone: 'space', size: [18, 28], detail: [3, 6], tilt: true, colors: [['#b2dfdb', '#c5cae9', '#f8bbd0'], ['#ffeb3b', '#80deea', '#ff8a80']], shape: 'long', group: 'saucer',
      draw(g, o) {
        g.path(c => { c.moveTo(-20, -4); c.arc(0, -4, 20, Math.PI, 0); c.closePath(); }, '#e1f5fe');
        g.ell(0, 6, 48, 14, o.c[0]);
        for (let i = 0; i < o.d; i++) g.circle(-36 + (72 / (o.d - 1)) * i, 8 + Math.abs(i - (o.d - 1) / 2) * -1, 4, o.c[1]);
      }
    },
    rover: {
      name: '탐사차', zone: 'deck', size: [20, 30], detail: [2, 4], flip: true, colors: [['#ffd54f', '#e0e0e0', '#ffab91']], shape: 'long', group: 'car',
      draw(g, o) {
        g.line([20, -14, 30, -40]); g.rect(22, -48, 18, 10, '#90caf9');
        g.rect(-40, -16, 80, 30, o.c[0], { r: 6 });
        g.rect(-28, -30, 30, 16, '#78909c', { r: 3 });
        const n = o.d; for (let i = 0; i < n; i++) { const x = -32 + (64 / Math.max(1, n - 1)) * i; g.circle(x, 22, 11, '#424242'); g.dot(x, 22, 4, '#9e9e9e'); }
      }
    },
    crate: {
      name: '짐 상자', zone: 'deck', size: [16, 26], detail: [1, 3], colors: [PAL.metal, ['#ffca28', '#ef5350', '#26c6da']], shape: 'box', group: 'box',
      draw(g, o) {
        g.rect(-40, -36, 80, 80, o.c[0], { r: 4 });
        for (let i = 0; i < o.d; i++) { const y = -28 + i * 14; g.rect(-40, y, 80, 7, o.c[1]); }
        g.rect(-14, 12, 28, 18, '#eceff1', { r: 2 });
      }
    },
    solar: {
      name: '태양 전지판', zone: 'deck', size: [20, 32], detail: [2, 4], tilt: true, colors: [['#3949ab', '#1565c0', '#00838f']], shape: 'box', group: 'solar',
      draw(g, o) {
        g.rect(-4, 10, 8, 38, '#90a4ae');
        g.poly([-46, -8, 42, -26, 46, 14, -40, 30], o.c[0]);
        for (let i = 1; i < o.d; i++) { const t = i / o.d; g.line([-46 + 88 * t, -8 - 18 * t, -40 + 86 * t, 30 - 16 * t], '#9fa8da'); }
        g.line([-43, 11, 44, -6], '#9fa8da');
      }
    },
    plant_pod: {
      name: '식물 캡슐', zone: 'deck', size: [16, 26], detail: [2, 5], colors: [PAL.metal, PAL.leaf], shape: 'round', group: 'plant',
      draw(g, o) {
        g.rect(-34, 24, 68, 22, o.c[0], { r: 4 });
        for (let i = 0; i < o.d; i++) { const x = -20 + (40 / Math.max(1, o.d - 1)) * i; g.ell(x, 4, 7, 16, o.c[1], { rot: (i - o.d / 2) * 0.25 }); }
        g.path(c => { c.moveTo(-30, 24); c.arc(0, 24, 30, Math.PI, 0); c.closePath(); }, null, { nf: true });
        g.ell(-12, -6, 4, 8, '#ffffff', { ns: true, rot: 0.5 });
      }
    },
    asteroid: {
      name: '소행성', zone: 'space', size: [12, 24], detail: [1, 4], tilt: true, flip: true, colors: [['#a1887f', '#90a4ae', '#bcaaa4']], shape: 'round', group: 'rock',
      draw(g, o) {
        g.poly([-40, -6, -24, -36, 10, -40, 38, -18, 42, 16, 18, 40, -20, 36, -42, 18], o.c[0]);
        const cs = [[-14, -14, 9], [14, 8, 11], [-14, 18, 6], [18, -22, 5]];
        for (let i = 0; i < o.d; i++) g.circle(cs[i][0], cs[i][1], cs[i][2], g.shade(o.c[0], -0.18));
      }
    },
    sparkle: {
      name: '반짝이', zone: 'space', size: [8, 14], tilt: true, colors: [['#fff59d', '#ffffff', '#b3e5fc']], shape: 'star', group: 'star',
      draw(g, o) { g.star(0, 0, 48, 12, 4, o.c[0]); }
    },

    /* ----- 놀이공원 ----- */
    carousel: {
      name: '회전목마', zone: 'ground', size: [40, 56], detail: [4, 7], colors: [['#f06292', '#4fc3f7', '#ffb74d', '#ba68c8'], ['#ffffff', '#fff59d']], shape: 'round', group: 'carousel',
      draw(g, o) {
        g.ell(0, 38, 48, 10, '#90a4ae');
        for (const x of [-34, -12, 12, 34]) g.line([x, -18, x, 36], '#ffd54f', 2.2);
        g.ell(-24, 10, 10, 7, '#ffffff'); g.ell(22, 4, 10, 7, '#ffffff');
        const n = o.d;
        for (let i = 0; i < n; i++) { const x0 = -48 + (96 / n) * i, x1 = x0 + 96 / n; g.poly([0, -50, x0, -16, x1, -16], i % 2 ? o.c[0] : o.c[1]); }
        g.circle(0, -52, 5, '#ffd54f');
      }
    },
    tent: {
      name: '서커스 천막', zone: 'ground', size: [36, 52], detail: [3, 6], colors: [['#e53935', '#1e88e5', '#8e24aa', '#43a047'], ['#ffffff', '#fff59d']], shape: 'box', group: 'tent',
      draw(g, o) {
        const n = o.d * 2;
        for (let i = 0; i < n; i++) { const x0 = -44 + (88 / n) * i, x1 = x0 + 88 / n; g.poly([x0, -10, x1, -10, x1, 46, x0, 46], i % 2 ? o.c[0] : o.c[1]); }
        g.poly([-10, 46, 0, 6, 10, 46], '#3e2723');
        g.poly([0, -48, -50, -6, 50, -6], o.c[0]);
        g.line([0, -48, 0, -58]); g.poly([0, -58, 12, -55, 0, -52], '#ffca28');
      }
    },
    booth: {
      name: '매표소', zone: 'ground', size: [28, 40], detail: [3, 6], flip: true, colors: [['#ffcc80', '#b2ebf2', '#f8bbd0'], ['#e53935', '#1e88e5', '#43a047']], shape: 'box', group: 'booth',
      draw(g, o) {
        g.rect(-32, -14, 64, 60, o.c[0]);
        g.rect(-20, -4, 40, 22, '#e1f5fe');
        g.rect(-36, 16, 72, 8, '#8d6e63');
        const n = o.d; for (let i = 0; i < n; i++) { const x0 = -40 + (80 / n) * i; g.path(c => { c.moveTo(x0, -30); c.lineTo(x0 + 80 / n, -30); c.lineTo(x0 + 80 / n, -16); c.arc(x0 + 40 / n, -16, 40 / n, 0, Math.PI); c.closePath(); }, i % 2 ? o.c[1] : '#ffffff'); }
        g.poly([-40, -30, 0, -48, 40, -30], o.c[1]);
      }
    },
    cotton_candy: {
      name: '솜사탕', zone: 'ground', size: [12, 20], tilt: true, colors: [['#f8bbd0', '#e1bee7', '#b3e5fc']], shape: 'round', group: 'candy',
      draw(g, o) {
        g.poly([-6, 6, 6, 6, 1, 48, -1, 48], '#fff9c4');
        g.blob([[-12, -16, 18], [12, -18, 18], [0, -32, 18], [0, -6, 16]], o.c[0]);
      }
    },
    popcorn: {
      name: '팝콘', zone: 'ground', size: [12, 20], detail: [2, 4], colors: [['#e53935', '#1e88e5'], ['#fff8e1']], shape: 'tall', group: 'popcorn',
      draw(g, o) {
        g.blob([[-16, -26, 12], [0, -32, 13], [16, -26, 12], [-8, -16, 11], [10, -16, 11]], o.c[1]);
        g.poly([-28, -16, 28, -16, 20, 48, -20, 48], '#ffffff');
        for (let i = 0; i < o.d; i++) { const t = (i + 0.5) / o.d, x = -24 + 48 * t; g.poly([x - 5, -16, x + 5, -16, x * 0.72 + 4, 48, x * 0.72 - 4, 48], o.c[0], { ns: true }); }
        g.poly([-28, -16, 28, -16, 20, 48, -20, 48], null, { nf: true });
      }
    },
    garland: {
      name: '깃발 줄', zone: 'sky', size: [34, 48], detail: [3, 6], colors: [PAL.bright, PAL.bright], shape: 'long', group: 'flag',
      draw(g, o) {
        g.curve(c => { c.moveTo(-48, -20); c.quadraticCurveTo(0, 10, 48, -20); }, '#6d4c41', 1.4);
        const n = o.d; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = -48 + 96 * t, y = -20 + 4 * 30 * t * (1 - t) * 0.5 * 2 / 2 + 15 * Math.sin(Math.PI * t) * 0.0; const yy = -20 + 30 * 2 * t * (1 - t); g.poly([x - 8, yy, x + 8, yy, x, yy + 22], i % 2 ? o.c[0] : o.c[1]); void y; }
      }
    },
    bench: {
      name: '벤치', zone: 'ground', size: [24, 36], detail: [2, 4], colors: [PAL.wood, PAL.dark], shape: 'long', group: 'bench',
      draw(g, o) {
        g.rect(-40, 10, 6, 34, o.c[1]); g.rect(34, 10, 6, 34, o.c[1]);
        for (let i = 0; i < o.d; i++) g.rect(-48, -24 + i * (34 / o.d), 96, 26 / o.d, o.c[0], { r: 2 });
        g.rect(-48, 8, 96, 8, o.c[0], { r: 2 });
        if (g.snow) g.ell(0, 8, 46, 4, '#ffffff');
      }
    },
    balloons: {
      name: '풍선 다발', zone: 'ground', size: [18, 28], detail: [2, 5], tilt: true, colors: [PAL.bright, PAL.bright, PAL.bright], shape: 'round', group: 'balloon',
      draw(g, o) {
        const pos = [[-14, -26], [14, -28], [0, -42], [-26, -40], [26, -42]];
        for (let i = 0; i < o.d; i++) g.line([0, 48, pos[i][0], pos[i][1] + 12], '#757575', 1);
        for (let i = 0; i < o.d; i++) { g.ell(pos[i][0], pos[i][1], 12, 15, o.c[i % 3]); g.dot(pos[i][0] - 4, pos[i][1] - 6, 2.5, '#ffffff'); }
      }
    },
    bumper_car: {
      name: '범퍼카', zone: 'ground', size: [18, 28], flip: true, colors: [PAL.bright], shape: 'round', group: 'car',
      draw(g, o) {
        g.line([-18, -14, -18, -50], '#616161', 1.6);
        g.rect(-46, 10, 92, 18, '#424242', { r: 9 });
        g.path(c => { c.moveTo(-40, 14); c.quadraticCurveTo(-40, -16, -10, -18); c.lineTo(20, -18); c.quadraticCurveTo(42, -16, 40, 14); c.closePath(); }, o.c[0]);
        g.circle(8, -22, 10, '#ffcc80'); g.rect(-2, -18, 20, 14, '#42a5f5', { r: 3 });
      }
    },
    fountain: {
      name: '분수', zone: 'ground', size: [28, 40], detail: [2, 4], colors: [PAL.stone, ['#81d4fa', '#b3e5fc']], shape: 'round', group: 'fountain',
      draw(g, o) {
        for (let i = 0; i < o.d; i++) { const s = (i % 2 ? 1 : -1) * (10 + i * 7); g.curve(c => { c.moveTo(0, -26); c.quadraticCurveTo(s * 0.6, -54, s, 6); }, o.c[1], 2.2); }
        g.rect(-6, -26, 12, 34, o.c[0]);
        g.ell(0, -26, 16, 5, o.c[0]);
        g.rect(-46, 12, 92, 30, o.c[0], { r: 4 });
        g.ell(0, 12, 46, 8, o.c[1]);
      }
    },
    bin: {
      name: '쓰레기통', zone: 'ground', size: [14, 22], detail: [2, 4], colors: [['#66bb6a', '#42a5f5', '#ffb74d', '#90a4ae']], shape: 'tall', group: 'bin',
      draw(g, o) {
        g.poly([-26, -26, 26, -26, 20, 46, -20, 46], o.c[0]);
        for (let i = 1; i <= o.d; i++) { const x = -20 + (40 / (o.d + 1)) * i; g.line([x, -18, x * 0.85, 40]); }
        g.rect(-30, -34, 60, 10, g.shade(o.c[0], -0.15), { r: 3 });
      }
    },

    /* ----- 겨울 마을 ----- */
    snowman: {
      name: '눈사람', zone: 'ground', size: [22, 34], detail: [2, 3], flip: true, colors: [PAL.fabric, PAL.dark], shape: 'round', group: 'snowman',
      draw(g, o) {
        if (o.d > 2) g.circle(0, 30, 22, '#ffffff');
        g.circle(0, o.d > 2 ? 0 : 22, o.d > 2 ? 18 : 24, '#ffffff');
        const hy = o.d > 2 ? -26 : -6;
        g.circle(0, hy, 14, '#ffffff');
        g.rect(-14, hy + 10, 28, 6, o.c[0], { r: 3 }); g.rect(6, hy + 12, 6, 14, o.c[0], { r: 2 });
        g.rect(-10, hy - 30, 20, 18, o.c[1]); g.rect(-15, hy - 14, 30, 4, o.c[1]);
        g.dot(-5, hy - 3, 2.2, '#222'); g.dot(5, hy - 3, 2.2, '#222');
        g.poly([0, hy + 1, 16, hy + 4, 0, hy + 6], '#ff7043');
      }
    },
    sled: {
      name: '썰매', zone: 'ground', size: [20, 30], flip: true, colors: [['#e53935', '#1e88e5', '#8d6e63', '#43a047']], shape: 'long', group: 'sled',
      draw(g, o) {
        g.curve(c => { c.moveTo(-44, 34); c.lineTo(36, 34); c.quadraticCurveTo(50, 30, 44, 18); }, '#546e7a', 2.4);
        g.line([-30, 34, -30, 14], '#546e7a', 2); g.line([24, 34, 24, 14], '#546e7a', 2);
        g.rect(-42, 2, 80, 14, o.c[0], { r: 3 });
        g.line([-36, 9, 32, 9], g.shade(o.c[0], 0.3));
      }
    },
    snowpile: {
      name: '눈 더미', zone: 'ground', size: [18, 30], detail: [2, 4], colors: [PAL.snowy], shape: 'round', group: 'snowpile',
      draw(g, o) { const cs = []; for (let i = 0; i < o.d; i++) { const x = -30 + (60 / Math.max(1, o.d - 1)) * i; cs.push([x, 28, 18 + ((i * 5) % 3) * 4]); } cs.push([0, 34, 28]); g.blob(cs, o.c[0]); }
    },
    snowflake: {
      name: '눈송이', zone: 'sky', size: [8, 14], detail: [1, 3], tilt: true, colors: [['#ffffff', '#e3f2fd']], shape: 'star', group: 'snowflake',
      draw(g, o) {
        for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, cx = Math.cos(a), cy = Math.sin(a); g.tube([0, 0, cx * 46, cy * 46], 5, o.c[0]); for (let k = 1; k <= o.d; k++) { const r = 12 + k * 10, bx = cx * r, by = cy * r; g.tube([bx, by, bx + Math.cos(a + 0.8) * 10, by + Math.sin(a + 0.8) * 10], 3.5, o.c[0]); g.tube([bx, by, bx + Math.cos(a - 0.8) * 10, by + Math.sin(a - 0.8) * 10], 3.5, o.c[0]); } }
        g.circle(0, 0, 8, o.c[0]);
      }
    },
    igloo: {
      name: '이글루', zone: 'ground', size: [28, 40], detail: [2, 4], flip: true, colors: [['#e3f2fd', '#ffffff', '#e1f5fe']], shape: 'round', group: 'igloo',
      draw(g, o) {
        g.path(c => { c.moveTo(-48, 40); c.arc(0, 40, 48, Math.PI, 0); c.closePath(); }, o.c[0]);
        for (let i = 1; i <= o.d; i++) { const y = 40 - (48 / (o.d + 1)) * i; const w = Math.sqrt(48 * 48 - (40 - y) * (40 - y)); g.line([-w, y, w, y]); }
        g.path(c => { c.moveTo(10, 40); c.arc(24, 40, 14, Math.PI, 0); c.closePath(); }, '#546e7a');
      }
    },
    penguin: {
      name: '펭귄', zone: 'ground', size: [14, 22], flip: true, colors: [['#37474f', '#263238', '#455a64']], shape: 'tall', group: 'penguin',
      draw(g, o) {
        g.ell(-12, 46, 10, 4, '#ff9800'); g.ell(12, 46, 10, 4, '#ff9800');
        g.ell(0, 6, 28, 42, o.c[0]);
        g.ell(4, 12, 18, 32, '#ffffff');
        g.ell(-26, 8, 8, 20, o.c[0], { rot: 0.3 });
        g.dot(10, -22, 3, '#222'); g.poly([16, -16, 30, -12, 16, -8], '#ff9800');
      }
    },
    giftbox: {
      name: '선물 상자', zone: 'ground', size: [14, 22], detail: [0, 3], colors: [PAL.bright, ['#ffffff', '#ffd54f', '#e53935']], shape: 'box', group: 'ribbon',
      draw(g, o) {
        g.rect(-36, -14, 72, 58, o.c[0], { r: 3 }); g.rect(-40, -26, 80, 16, o.c[0], { r: 3 });
        g.rect(-6, -26, 12, 70, o.c[1]);
        g.ell(-12, -32, 12, 7, o.c[1], { rot: 0.4 }); g.ell(12, -32, 12, 7, o.c[1], { rot: -0.4 });
        for (let i = 0; i < o.d; i++) g.dot(-24 + i * 4, 4 + i * 12, 3.5, o.c[1]);
      }
    },
    wreath: {
      name: '리스', zone: 'wall', size: [14, 22], detail: [3, 6], colors: [PAL.leaf, ['#e53935', '#ffd54f']], shape: 'round', group: 'ribbon',
      draw(g, o) {
        g.circle(0, 0, 44, o.c[0]); g.circle(0, 0, 22, '#ffffff');
        for (let i = 0; i < o.d; i++) { const a = (i / o.d) * Math.PI * 2; g.dot(Math.cos(a) * 33, Math.sin(a) * 33, 4.5, '#e53935'); }
        g.ell(-10, 38, 10, 6, o.c[1], { rot: 0.4 }); g.ell(10, 38, 10, 6, o.c[1], { rot: -0.4 });
      }
    },

    /* ----- 시장 거리 ----- */
    stall: {
      name: '가게 노점', zone: 'ground', size: [38, 54], detail: [3, 6], flip: true, colors: [['#e53935', '#1e88e5', '#43a047', '#fb8c00'], PAL.wood], shape: 'box', group: 'stall',
      draw(g, o) {
        g.rect(-42, -30, 5, 76, '#6d4c41'); g.rect(37, -30, 5, 76, '#6d4c41');
        g.rect(-46, 10, 92, 36, o.c[1], { r: 2 });
        for (let i = 0; i < 6; i++) g.circle(-34 + i * 14, 6, 7, ['#e53935', '#fb8c00', '#fdd835', '#7cb342'][i % 4]);
        const n = o.d; for (let i = 0; i < n; i++) { const x0 = -48 + (96 / n) * i; g.path(c => { c.moveTo(x0, -44); c.lineTo(x0 + 96 / n, -44); c.lineTo(x0 + 96 / n, -28); c.arc(x0 + 48 / n, -28, 48 / n, 0, Math.PI); c.closePath(); }, i % 2 ? o.c[0] : '#ffffff'); }
      }
    },
    crate_fruit: {
      name: '과일 상자', zone: 'ground', size: [16, 26], detail: [3, 6], colors: [PAL.wood, PAL.fruit], shape: 'box', group: 'fruit',
      draw(g, o) {
        for (let i = 0; i < o.d; i++) g.circle(-30 + (60 / Math.max(1, o.d - 1)) * i, -6 - (i % 2) * 6, 11, o.c[1]);
        g.rect(-42, -4, 84, 46, o.c[0], { r: 2 });
        g.line([-42, 12, 42, 12]); g.line([-42, 26, 42, 26]);
      }
    },
    veg_basket: {
      name: '채소 바구니', zone: 'ground', size: [16, 26], detail: [2, 5], colors: [['#d7a86e', '#c68e5b'], ['#7cb342', '#43a047', '#c0ca33']], shape: 'round', group: 'veg',
      draw(g, o) {
        for (let i = 0; i < o.d; i++) { const x = -26 + (52 / Math.max(1, o.d - 1)) * i; g.ell(x, -14, 9, 20, o.c[1], { rot: (i - o.d / 2) * 0.3 }); }
        g.path(c => { c.moveTo(-44, -2); c.lineTo(44, -2); c.quadraticCurveTo(40, 44, 0, 44); c.quadraticCurveTo(-40, 44, -44, -2); c.closePath(); }, o.c[0]);
        g.line([-38, 14, 38, 14]); g.line([-30, 30, 30, 30]);
      }
    },
    barrel: {
      name: '나무통', zone: 'ground', size: [16, 26], detail: [2, 3], colors: [PAL.wood], shape: 'tall', group: 'barrel',
      draw(g, o) {
        g.path(c => { c.moveTo(-28, -42); c.lineTo(28, -42); c.quadraticCurveTo(42, 0, 28, 44); c.lineTo(-28, 44); c.quadraticCurveTo(-42, 0, -28, -42); c.closePath(); }, o.c[0]);
        for (let i = 0; i < o.d; i++) { const y = -30 + (60 / Math.max(1, o.d - 1)) * i; g.rect(-36 + Math.abs(y) * 0.2, y - 3, 72 - Math.abs(y) * 0.4, 6, '#78909c'); }
        g.ell(0, -42, 28, 6, g.shade(o.c[0], 0.15));
      }
    },
    sack: {
      name: '자루', zone: 'ground', size: [16, 24], flip: true, colors: [['#d7ccc8', '#ffe0b2', '#bcaaa4']], shape: 'round', group: 'sack',
      draw(g, o) {
        g.path(c => { c.moveTo(-12, -30); c.quadraticCurveTo(-46, 0, -38, 40); c.lineTo(38, 40); c.quadraticCurveTo(46, 0, 12, -30); c.closePath(); }, o.c[0]);
        g.poly([-12, -30, -18, -46, 0, -38, 18, -46, 12, -30], o.c[0]);
        g.line([-14, -30, 14, -30], '#6d4c41', 2.2);
        g.line([-20, 10, -6, 20]);
      }
    },
    lantern: {
      name: '등불', zone: 'sky', size: [12, 20], detail: [2, 4], colors: [['#e53935', '#fb8c00', '#fdd835']], shape: 'round', group: 'lantern',
      draw(g, o) {
        g.line([0, -50, 0, -34]); g.rect(-10, -36, 20, 6, '#5d4037');
        g.ell(0, -2, 30, 30, o.c[0]);
        for (let i = 0; i < o.d; i++) { const rx = 30 * ((i + 1) / (o.d + 1)); g.ell(0, -2, rx, 30, null, { nf: true }); }
        g.rect(-10, 26, 20, 6, '#5d4037'); g.line([-4, 32, -4, 44], '#fdd835', 1.6); g.line([4, 32, 4, 44], '#fdd835', 1.6);
      }
    },
    jar: {
      name: '항아리', zone: 'ground', size: [16, 26], colors: [['#8d6e63', '#6d4c41', '#a1887f']], shape: 'round', group: 'jar',
      draw(g, o) {
        g.path(c => { c.moveTo(-16, -34); c.lineTo(16, -34); c.quadraticCurveTo(52, -14, 30, 34); c.quadraticCurveTo(0, 50, -30, 34); c.quadraticCurveTo(-52, -14, -16, -34); c.closePath(); }, o.c[0]);
        g.ell(0, -36, 22, 7, g.shade(o.c[0], -0.2));
        g.curve(c => { c.moveTo(-30, 0); c.quadraticCurveTo(0, 10, 30, 0); }, g.shade(o.c[0], 0.3), 2);
      }
    },
    flower_bucket: {
      name: '꽃 양동이', zone: 'ground', size: [16, 26], detail: [3, 6], colors: [PAL.metal, PAL.bright], shape: 'tall', group: 'flower',
      draw(g, o) {
        for (let i = 0; i < o.d; i++) { const x = -22 + (44 / Math.max(1, o.d - 1)) * i, y = -32 - ((i * 7) % 3) * 6; g.line([x * 0.4, 0, x, y], '#43a047', 1.6); g.circle(x, y, 8, o.c[1]); g.dot(x, y, 3, '#fff59d'); }
        g.poly([-26, -4, 26, -4, 20, 46, -20, 46], o.c[0]);
        g.line([-24, 8, 24, 8]);
      }
    },
    bread: {
      name: '빵 바구니', zone: 'ground', size: [16, 26], detail: [2, 4], colors: [['#d7a86e', '#c68e5b'], ['#e0a96d', '#d4934a', '#f0c27b']], shape: 'round', group: 'bread',
      draw(g, o) {
        for (let i = 0; i < o.d; i++) { const x = -24 + (48 / Math.max(1, o.d - 1)) * i; g.ell(x, -10, 16, 11, o.c[1], { rot: (i - 1) * 0.3 }); g.line([x - 6, -14, x - 2, -6]); g.line([x + 2, -14, x + 6, -6]); }
        g.poly([-44, -2, 44, -2, 34, 40, -34, 40], o.c[0]);
        g.line([-40, 12, 40, 12]); g.line([-36, 26, 36, 26]);
      }
    },
    bicycle: {
      name: '자전거', zone: 'ground', size: [22, 32], detail: [4, 8], flip: true, colors: [['#e53935', '#1e88e5', '#43a047', '#ffb300']], shape: 'long', group: 'bicycle',
      draw(g, o) {
        for (const x of [-28, 28]) { g.circle(x, 20, 20, null, { nf: true, w: 2.2 }); for (let i = 0; i < o.d; i++) { const a = (i / o.d) * Math.PI; g.line([x - Math.cos(a) * 18, 20 - Math.sin(a) * 18, x + Math.cos(a) * 18, 20 + Math.sin(a) * 18], '#9e9e9e', 0.7); } }
        g.line([-28, 20, -4, 20, 16, -8, -16, -8, -4, 20], o.c[0], 2.6); g.line([16, -8, 28, 20], o.c[0], 2.6);
        g.line([-16, -8, -20, -18], o.c[0], 2.2); g.rect(-30, -22, 18, 6, '#3e2723', { r: 3 });
        g.line([16, -8, 12, -24, 22, -26], '#424242', 2);
      }
    },
    scale: {
      name: '저울', zone: 'ground', size: [16, 26], colors: [PAL.metal], shape: 'round', group: 'scale',
      draw(g, o) {
        g.rect(-4, -30, 8, 70, o.c[0]); g.rect(-24, 38, 48, 8, o.c[0], { r: 3 });
        g.line([-36, -30, 36, -30], '#616161', 2);
        for (const s of [-1, 1]) { g.line([s * 36, -30, s * 26, -4]); g.line([s * 36, -30, s * 46, -4]); g.path(c => { c.moveTo(s * 36 - 14, -4); c.lineTo(s * 36 + 14, -4); c.arc(s * 36, -4, 14, 0, Math.PI); c.closePath(); }, o.c[0]); }
        g.circle(0, -34, 5, '#ffd54f');
      }
    }
  };

  /* =====================================================================
     숨길 물건 (목록에 나오는 물건) — 40종 이상
     색은 엔진이 주변 색에 맞춰 o.c[0](주색), o.c[1](보조색)으로 정해 줍니다.
     group: 같은 group 의 장식 물체가 있는 테마에서는 이 물건을 숨기지 않습니다.
     ===================================================================== */
  const HIDDEN = {
    key: { name: '열쇠', shape: 'long', group: 'key', draw(g, o) { g.circle(-26, 0, 18, o.c[0]); g.circle(-26, 0, 8, '#ffffff', { ink: g.ink(o.c[0]) }); g.poly([-10, -6, 46, -6, 46, 6, 36, 6, 36, 18, 28, 18, 28, 6, 20, 6, 20, 14, 12, 14, 12, 6, -10, 6], o.c[0]); } },
    star: { name: '별', shape: 'star', group: 'star', draw(g, o) { g.star(0, 4, 48, 20, 5, o.c[0]); } },
    heart: { name: '하트', shape: 'round', group: 'heart', draw(g, o) { g.path(c => { c.moveTo(0, 40); c.bezierCurveTo(-60, 0, -36, -48, 0, -20); c.bezierCurveTo(36, -48, 60, 0, 0, 40); c.closePath(); }, o.c[0]); } },
    pencil: { name: '연필', shape: 'long', group: 'pencil', draw(g, o) { g.rect(-40, -10, 64, 20, o.c[0]); g.poly([24, -10, 48, 0, 24, 10], '#ffe0b2'); g.poly([40, -3, 48, 0, 40, 3], '#424242', { ns: true }); g.rect(-50, -10, 12, 20, o.c[1], { r: 3 }); g.line([-38, 0, 24, 0], g.shade(o.c[0], -0.2)); } },
    toothbrush: { name: '칫솔', shape: 'long', group: 'brush', draw(g, o) { g.rect(-48, -5, 70, 10, o.c[0], { r: 5 }); g.rect(18, -6, 30, 10, o.c[0], { r: 3 }); for (let i = 0; i < 5; i++) g.rect(20 + i * 5.6, -20, 4, 14, o.c[1]); } },
    sock: { name: '양말', shape: 'tall', group: 'sock', draw(g, o) { g.path(c => { c.moveTo(-14, -46); c.lineTo(14, -46); c.lineTo(14, 8); c.lineTo(34, 22); c.quadraticCurveTo(44, 44, 18, 44); c.lineTo(-8, 30); c.quadraticCurveTo(-16, 24, -14, 10); c.closePath(); }, o.c[0]); g.rect(-14, -46, 28, 12, o.c[1]); } },
    cup: { name: '컵', shape: 'box', group: 'cup', draw(g, o) { g.curve(c => { c.arc(28, 0, 16, -1.3, 1.3); }, o.c[0], 3.4); g.path(c => { c.moveTo(-30, -30); c.lineTo(30, -30); c.lineTo(24, 40); c.lineTo(-24, 40); c.closePath(); }, o.c[0]); g.line([-28, -14, 28, -14], o.c[1], 2); } },
    umbrella: { name: '우산', shape: 'round', group: 'umbrella', draw(g, o) { g.curve(c => { c.moveTo(0, -8); c.lineTo(0, 36); c.arc(8, 36, 8, Math.PI, 0, true); }, '#5d4037', 2.4); g.path(c => { c.moveTo(-48, -6); c.arc(0, -6, 48, Math.PI, 0); c.quadraticCurveTo(32, -16, 16, -6); c.quadraticCurveTo(0, -16, -16, -6); c.quadraticCurveTo(-32, -16, -48, -6); c.closePath(); }, o.c[0]); g.line([0, -54, 0, -6], o.c[1], 1); } },
    banana: { name: '바나나', shape: 'long', group: 'fruit', draw(g, o) { g.path(c => { c.moveTo(-44, -24); c.quadraticCurveTo(-30, 40, 44, 14); c.quadraticCurveTo(-14, 18, -32, -28); c.closePath(); }, o.c[0]); g.rect(-48, -34, 10, 10, '#6d4c41', { r: 2 }); } },
    fish: { name: '물고기', shape: 'long', group: 'fish', draw(g, o) { g.poly([-24, 0, -48, -20, -48, 20], o.c[0]); g.ell(6, 0, 38, 22, o.c[0]); g.dot(26, -4, 4, '#222'); g.curve(c => { c.moveTo(-6, -16); c.quadraticCurveTo(2, 0, -6, 16); }, o.c[1], 1.6); } },
    keyring: { name: '열쇠고리', shape: 'round', group: 'key', draw(g, o) { g.circle(-14, -16, 24, null, { nf: true, w: 3, ink: o.c[0] }); g.line([0, 2, 10, 14]); g.path(c => { c.moveTo(14, 12); c.bezierCurveTo(4, 26, 18, 44, 28, 44); c.bezierCurveTo(38, 44, 52, 26, 42, 12); c.closePath(); }, o.c[1]); } },
    glasses: { name: '안경', shape: 'long', group: 'glasses', draw(g, o) { g.circle(-24, 4, 18, null, { nf: true, w: 3.4, ink: o.c[0] }); g.circle(24, 4, 18, null, { nf: true, w: 3.4, ink: o.c[0] }); g.curve(c => { c.moveTo(-6, 0); c.quadraticCurveTo(0, -8, 6, 0); }, o.c[0], 3); g.line([-42, 0, -50, -10], o.c[0], 3); g.line([42, 0, 50, -10], o.c[0], 3); } },
    moon: { name: '달', shape: 'round', group: 'moon', draw(g, o) { g.path(c => { c.arc(0, 0, 44, Math.PI * 0.35, Math.PI * 1.65); c.arc(18, -6, 32, Math.PI * 1.45, Math.PI * 0.6, true); c.closePath(); }, o.c[0]); } },
    crown: { name: '왕관', shape: 'box', group: 'crown', draw(g, o) { g.poly([-44, 30, -44, -24, -22, 2, 0, -34, 22, 2, 44, -24, 44, 30], o.c[0]); g.rect(-44, 22, 88, 12, o.c[0]); g.dot(0, 10, 6, o.c[1]); g.dot(-24, 14, 4, o.c[1]); g.dot(24, 14, 4, o.c[1]); } },
    leaf: { name: '나뭇잎', shape: 'long', group: 'leaf', draw(g, o) { g.path(c => { c.moveTo(-44, 30); c.quadraticCurveTo(-36, -40, 44, -36); c.quadraticCurveTo(30, 34, -44, 30); c.closePath(); }, o.c[0]); g.line([-44, 30, 20, -14], g.shade(o.c[0], -0.3)); g.line([-12, 6, -4, -14], g.shade(o.c[0], -0.3)); g.line([4, -6, 18, 4], g.shade(o.c[0], -0.3)); } },
    button: { name: '단추', shape: 'round', group: 'button', draw(g, o) { g.circle(0, 0, 40, o.c[0]); g.circle(0, 0, 30, null, { nf: true }); for (const [x, y] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) g.circle(x, y, 5, o.c[1]); } },
    bell: { name: '종', shape: 'round', group: 'bell', draw(g, o) { g.path(c => { c.moveTo(-40, 30); c.quadraticCurveTo(-30, 22, -28, -6); c.quadraticCurveTo(-26, -40, 0, -40); c.quadraticCurveTo(26, -40, 28, -6); c.quadraticCurveTo(30, 22, 40, 30); c.closePath(); }, o.c[0]); g.circle(0, 36, 8, o.c[1]); g.circle(0, -44, 6, null, { nf: true, w: 2 }); } },
    mushroom: { name: '버섯', shape: 'round', group: 'mushroom', draw(g, o) { g.rect(-12, -2, 24, 44, '#fff3e0', { r: 8 }); g.path(c => { c.moveTo(-46, 4); c.quadraticCurveTo(-44, -44, 0, -44); c.quadraticCurveTo(44, -44, 46, 4); c.closePath(); }, o.c[0]); g.circle(-18, -18, 7, o.c[1]); g.circle(14, -26, 6, o.c[1]); g.circle(20, -6, 5, o.c[1]); } },
    carrot: { name: '당근', shape: 'long', group: 'carrot', draw(g, o) { g.ell(-34, -30, 6, 16, '#66bb6a', { rot: -0.6 }); g.ell(-24, -36, 6, 16, '#66bb6a', { rot: 0.1 }); g.path(c => { c.moveTo(-38, -14); c.quadraticCurveTo(-30, -30, -14, -22); c.lineTo(44, 40); c.closePath(); }, o.c[0]); g.line([-14, -6, -6, -12]); g.line([6, 10, 12, 4]); } },
    bone: { name: '뼈다귀', shape: 'long', group: 'bone', draw(g, o) { g.blob([[-36, -10, 12], [-36, 10, 12], [36, -10, 12], [36, 10, 12]], o.c[0]); g.rect(-36, -9, 72, 18, o.c[0], { ns: true }); g.line([-30, -9, 30, -9], g.ink(o.c[0])); g.line([-30, 9, 30, 9], g.ink(o.c[0])); } },
    hat: { name: '모자', shape: 'box', group: 'hat', draw(g, o) { g.ell(0, 26, 48, 12, o.c[0]); g.path(c => { c.moveTo(-28, 26); c.lineTo(-24, -26); c.quadraticCurveTo(0, -36, 24, -26); c.lineTo(28, 26); c.closePath(); }, o.c[0]); g.rect(-27, 8, 54, 10, o.c[1]); } },
    scissors: { name: '가위', shape: 'long', group: 'scissors', draw(g, o) { g.poly([-4, -4, 48, -18, 6, 4], '#cfd8dc'); g.poly([-4, 4, 48, 18, 6, -4], '#cfd8dc'); g.circle(-28, -16, 14, o.c[0]); g.circle(-28, -16, 6, '#ffffff', { ink: g.ink(o.c[0]) }); g.circle(-28, 16, 14, o.c[0]); g.circle(-28, 16, 6, '#ffffff', { ink: g.ink(o.c[0]) }); g.dot(0, 0, 3, '#455a64'); } },
    spoon: { name: '숟가락', shape: 'long', group: 'cutlery', draw(g, o) { g.rect(-48, -5, 64, 10, o.c[0], { r: 5 }); g.ell(28, 0, 20, 14, o.c[0]); g.ell(30, -2, 8, 5, o.c[1], { ns: true }); } },
    fork: { name: '포크', shape: 'long', group: 'cutlery', draw(g, o) { g.rect(-48, -5, 60, 10, o.c[0], { r: 5 }); g.path(c => { c.moveTo(8, -16); c.lineTo(48, -16); c.lineTo(48, -10); c.lineTo(22, -10); c.lineTo(22, -3); c.lineTo(48, -3); c.lineTo(48, 3); c.lineTo(22, 3); c.lineTo(22, 10); c.lineTo(48, 10); c.lineTo(48, 16); c.lineTo(8, 16); c.closePath(); }, o.c[0]); } },
    kite: { name: '연', shape: 'star', group: 'kite', draw(g, o) { g.curve(c => { c.moveTo(0, 30); c.bezierCurveTo(-20, 40, 20, 46, 0, 50); }, '#616161', 1.4); g.poly([0, -48, 30, -6, 0, 30, -30, -6], o.c[0]); g.poly([0, -48, 30, -6, 0, -6], o.c[1]); g.poly([0, -6, -30, -6, 0, 30], o.c[1]); } },
    balloon: { name: '풍선', shape: 'round', group: 'balloon', draw(g, o) { g.curve(c => { c.moveTo(0, 26); c.bezierCurveTo(-12, 36, 12, 42, 0, 50); }, '#616161', 1.4); g.ell(0, -12, 28, 36, o.c[0]); g.poly([-5, 26, 5, 26, 0, 20], o.c[0]); g.ell(-10, -26, 6, 10, o.c[1], { ns: true, rot: 0.4 }); } },
    envelope: { name: '편지 봉투', shape: 'box', group: 'envelope', draw(g, o) { g.rect(-46, -30, 92, 60, o.c[0], { r: 3 }); g.line([-46, -30, 0, 6, 46, -30], g.ink(o.c[0])); g.circle(0, 6, 6, o.c[1]); } },
    candle: { name: '양초', shape: 'tall', group: 'candle', draw(g, o) { g.ell(0, -40, 7, 11, '#ffca28'); g.line([0, -30, 0, -24]); g.rect(-14, -24, 28, 64, o.c[0], { r: 3 }); g.ell(0, 42, 24, 6, o.c[1]); } },
    bottle: { name: '병', shape: 'tall', group: 'bottle', draw(g, o) { g.path(c => { c.moveTo(-8, -46); c.lineTo(8, -46); c.lineTo(8, -24); c.quadraticCurveTo(24, -16, 24, 0); c.lineTo(24, 44); c.lineTo(-24, 44); c.lineTo(-24, 0); c.quadraticCurveTo(-24, -16, -8, -24); c.closePath(); }, o.c[0]); g.rect(-24, 6, 48, 20, o.c[1]); g.rect(-10, -50, 20, 8, '#8d6e63', { r: 2 }); } },
    feather: { name: '깃털', shape: 'long', group: 'feather', draw(g, o) { g.path(c => { c.moveTo(-44, 40); c.quadraticCurveTo(-30, -20, 40, -44); c.quadraticCurveTo(20, 20, -44, 40); c.closePath(); }, o.c[0]); g.line([-48, 44, 26, -30], g.shade(o.c[0], -0.35)); for (let i = 0; i < 4; i++) g.line([-24 + i * 12, 18 - i * 12, -16 + i * 12, 30 - i * 14], g.shade(o.c[0], -0.25)); } },
    anchor: { name: '닻', shape: 'tall', group: 'anchor', draw(g, o) { g.circle(0, -38, 9, null, { nf: true, w: 3, ink: o.c[0] }); g.rect(-5, -30, 10, 64, o.c[0]); g.rect(-22, -20, 44, 8, o.c[0], { r: 3 }); g.curve(c => { c.moveTo(-36, 10); c.quadraticCurveTo(-30, 44, 0, 40); c.quadraticCurveTo(30, 44, 36, 10); }, o.c[0], 5); g.poly([-42, 16, -36, 2, -28, 14], o.c[0]); g.poly([42, 16, 36, 2, 28, 14], o.c[0]); } },
    bulb: { name: '전구', shape: 'round', group: 'bulb', draw(g, o) { g.rect(-14, 18, 28, 22, '#b0bec5', { r: 3 }); g.line([-14, 26, 14, 26]); g.line([-14, 33, 14, 33]); g.path(c => { c.moveTo(-14, 18); c.quadraticCurveTo(-36, -2, -30, -22); c.arc(0, -20, 30, Math.PI * 1.05, Math.PI * 1.95); c.quadraticCurveTo(36, -2, 14, 18); c.closePath(); }, o.c[0]); g.curve(c => { c.moveTo(-8, 16); c.lineTo(-6, -6); c.lineTo(0, 2); c.lineTo(6, -6); c.lineTo(8, 16); }, o.c[1], 1.4); } },
    ring: { name: '반지', shape: 'round', group: 'ring', draw(g, o) { g.circle(0, 10, 30, null, { nf: true, w: 4, ink: o.c[0] }); g.poly([-14, -24, 14, -24, 20, -34, 0, -50, -20, -34], o.c[1]); } },
    comb: { name: '빗', shape: 'long', group: 'comb', draw(g, o) { g.rect(-48, -20, 96, 16, o.c[0], { r: 6 }); for (let i = 0; i < 12; i++) g.rect(-44 + i * 7.6, -6, 4, 26, o.c[0], { r: 1.5 }); } },
    shoe: { name: '신발', shape: 'long', group: 'shoe', draw(g, o) { g.path(c => { c.moveTo(-44, 20); c.lineTo(-44, -26); c.lineTo(-14, -26); c.quadraticCurveTo(-10, -4, 16, 0); c.quadraticCurveTo(46, 4, 46, 20); c.closePath(); }, o.c[0]); g.rect(-46, 20, 94, 10, o.c[1], { r: 4 }); g.line([-18, -16, -8, -8]); g.line([-12, -6, 0, -2]); } },
    mitten: { name: '벙어리장갑', shape: 'round', group: 'mitten', draw(g, o) { g.path(c => { c.moveTo(-26, 44); c.lineTo(-28, -12); c.quadraticCurveTo(-28, -44, 2, -44); c.quadraticCurveTo(30, -44, 28, -12); c.lineTo(28, 44); c.closePath(); }, o.c[0]); g.ell(-34, 0, 12, 20, o.c[0], { rot: 0.5 }); g.rect(-30, 30, 62, 16, o.c[1], { r: 3 }); } },
    apple: { name: '사과', shape: 'round', group: 'fruit', draw(g, o) { g.path(c => { c.moveTo(0, -22); c.bezierCurveTo(30, -44, 56, -4, 30, 30); c.bezierCurveTo(16, 50, 4, 40, 0, 38); c.bezierCurveTo(-4, 40, -16, 50, -30, 30); c.bezierCurveTo(-56, -4, -30, -44, 0, -22); c.closePath(); }, o.c[0]); g.line([0, -22, 4, -42], '#6d4c41', 2.4); g.ell(16, -38, 12, 6, '#66bb6a', { rot: -0.4 }); } },
    cherry: { name: '체리', shape: 'round', group: 'fruit', draw(g, o) { g.curve(c => { c.moveTo(-20, 16); c.quadraticCurveTo(-10, -30, 14, -44); c.moveTo(20, 20); c.quadraticCurveTo(16, -20, 14, -44); }, '#558b2f', 2.4); g.circle(-22, 24, 18, o.c[0]); g.circle(22, 26, 18, o.c[0]); g.dot(-28, 18, 4, '#ffffff'); g.dot(16, 20, 4, '#ffffff'); } },
    ribbon: { name: '리본', shape: 'long', group: 'ribbon', draw(g, o) { g.poly([-6, 4, -20, 44, -10, 38, 0, 46], o.c[0]); g.poly([6, 4, 20, 44, 10, 38, 0, 46], o.c[0]); g.path(c => { c.moveTo(0, 0); c.bezierCurveTo(-30, -40, -56, -10, -40, 14); c.quadraticCurveTo(-24, 20, 0, 0); c.closePath(); }, o.c[0]); g.path(c => { c.moveTo(0, 0); c.bezierCurveTo(30, -40, 56, -10, 40, 14); c.quadraticCurveTo(24, 20, 0, 0); c.closePath(); }, o.c[0]); g.circle(0, 2, 9, o.c[1]); } },
    teapot: { name: '주전자', shape: 'round', group: 'teapot', draw(g, o) { g.curve(c => { c.arc(-34, 4, 14, Math.PI * 0.5, Math.PI * 1.5); }, o.c[0], 3.4); g.poly([28, 0, 48, -22, 52, -18, 34, 16], o.c[0]); g.ell(0, 10, 36, 30, o.c[0]); g.ell(0, -18, 20, 6, o.c[1]); g.circle(0, -26, 5, o.c[1]); } },
    book: { name: '책', shape: 'box', group: 'book', draw(g, o) { g.rect(-36, -44, 72, 88, o.c[0], { r: 3 }); g.rect(-36, -44, 12, 88, g.shade(o.c[0], -0.2), { r: 3 }); g.rect(-12, -28, 38, 14, o.c[1], { r: 2 }); } },
    flag: { name: '깃발', shape: 'tall', group: 'flag', draw(g, o) { g.rect(-34, -48, 6, 96, '#6d4c41'); g.path(c => { c.moveTo(-28, -46); c.quadraticCurveTo(0, -56, 18, -42); c.quadraticCurveTo(34, -30, 46, -36); c.lineTo(46, 4); c.quadraticCurveTo(30, 10, 18, -2); c.quadraticCurveTo(0, -14, -28, -6); c.closePath(); }, o.c[0]); g.circle(8, -24, 7, o.c[1]); } },
    shell: { name: '소라', shape: 'round', group: 'shell', draw(g, o) { g.path(c => { c.moveTo(-40, 30); c.quadraticCurveTo(-46, -30, 0, -40); c.quadraticCurveTo(44, -40, 44, 0); c.quadraticCurveTo(40, 34, -40, 30); c.closePath(); }, o.c[0]); g.curve(c => { c.arc(4, -2, 26, Math.PI * 0.9, Math.PI * 2.2); c.arc(8, -4, 12, Math.PI * 0.2, Math.PI * 1.6); }, g.shade(o.c[0], -0.3), 1.4); } },
    snail: { name: '달팽이', shape: 'round', group: 'snail', draw(g, o) { g.path(c => { c.moveTo(-48, 36); c.lineTo(36, 36); c.quadraticCurveTo(48, 36, 46, 10); c.lineTo(30, 14); c.lineTo(28, 28); c.closePath(); }, o.c[1]); g.line([40, 12, 44, -6]); g.line([46, 12, 52, -4]); g.circle(-6, 4, 32, o.c[0]); g.curve(c => { c.arc(-6, 4, 20, 0, Math.PI * 1.6); c.arc(-4, 2, 9, Math.PI * 1.6, Math.PI * 3); }, g.shade(o.c[0], -0.3), 1.4); } },
    lollipop: { name: '막대 사탕', shape: 'round', group: 'candy', draw(g, o) { g.rect(-3, 4, 6, 46, '#fafafa'); g.circle(0, -16, 30, o.c[0]); g.curve(c => { c.arc(0, -16, 20, 0, Math.PI * 1.6); c.arc(2, -16, 9, Math.PI * 1.6, Math.PI * 3.2); }, o.c[1], 2.4); } },
    icecream: { name: '아이스크림', shape: 'tall', group: 'icecream', draw(g, o) { g.poly([-22, -4, 22, -4, 0, 48], '#f0c27b'); g.line([-12, 6, 6, 28]); g.line([10, 4, -6, 26]); g.blob([[-14, -14, 14], [14, -14, 14], [0, -30, 16]], o.c[0]); g.dot(0, -46, 5, '#e53935'); } },
    hammer: { name: '망치', shape: 'long', group: 'tool', draw(g, o) { g.rect(-6, -18, 12, 66, o.c[1], { r: 3 }); g.rect(-34, -40, 68, 22, o.c[0], { r: 3 }); } },
    paintbrush: { name: '붓', shape: 'long', group: 'brush', draw(g, o) { g.rect(-50, -5, 56, 10, o.c[0], { r: 5 }); g.rect(4, -8, 16, 16, '#b0bec5'); g.path(c => { c.moveTo(20, -9); c.quadraticCurveTo(44, -8, 50, 0); c.quadraticCurveTo(44, 8, 20, 9); c.closePath(); }, o.c[1]); } },
    clover: { name: '네잎클로버', shape: 'round', group: 'leaf', draw(g, o) { g.curve(c => { c.moveTo(0, 6); c.quadraticCurveTo(6, 30, 18, 46); }, g.shade(o.c[0], -0.3), 2.4); for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + Math.PI / 4; g.path(c => { c.moveTo(0, 0); const x = Math.cos(a) * 30, y = Math.sin(a) * 30, px = -Math.sin(a) * 16, py = Math.cos(a) * 16; c.bezierCurveTo(x * 0.3 + px * 1.4, y * 0.3 + py * 1.4, x + px, y + py, x, y); c.bezierCurveTo(x - px, y - py, x * 0.3 - px * 1.4, y * 0.3 - py * 1.4, 0, 0); c.closePath(); }, o.c[0]); } } },
    teacup: { name: '찻잔', shape: 'round', group: 'cup', draw(g, o) { g.ell(0, 30, 46, 10, o.c[1]); g.curve(c => { c.arc(32, 0, 12, -1.4, 1.4); }, o.c[0], 3); g.path(c => { c.moveTo(-36, -14); c.lineTo(36, -14); c.quadraticCurveTo(34, 28, 0, 28); c.quadraticCurveTo(-34, 28, -36, -14); c.closePath(); }, o.c[0]); } },
    pear: { name: '배', shape: 'round', group: 'fruit', draw(g, o) { g.path(c => { c.moveTo(0, -36); c.quadraticCurveTo(18, -36, 16, -10); c.quadraticCurveTo(40, 10, 30, 32); c.quadraticCurveTo(0, 52, -30, 32); c.quadraticCurveTo(-40, 10, -16, -10); c.quadraticCurveTo(-18, -36, 0, -36); c.closePath(); }, o.c[0]); g.line([0, -36, 4, -50], '#6d4c41', 2.2); } },
    boot: { name: '장화', shape: 'tall', group: 'shoe', draw(g, o) { g.path(c => { c.moveTo(-26, -46); c.lineTo(8, -46); c.lineTo(8, 14); c.quadraticCurveTo(44, 14, 44, 38); c.lineTo(-26, 38); c.closePath(); }, o.c[0]); g.rect(-28, 36, 74, 10, o.c[1], { r: 3 }); g.rect(-28, -46, 38, 10, o.c[1], { r: 2 }); } },
    dice: { name: '주사위', shape: 'box', group: 'dice', draw(g, o) { g.rect(-38, -38, 76, 76, o.c[0], { r: 12 }); for (const [x, y] of [[-18, -18], [18, 18], [0, 0], [18, -18], [-18, 18]]) g.circle(x, y, 6, o.c[1]); } },
    sunflower_seed: { name: '도토리', shape: 'round', group: 'acorn', draw(g, o) { g.line([0, -40, 4, -50], '#5d4037', 2.4); g.path(c => { c.moveTo(-30, -14); c.lineTo(30, -14); c.quadraticCurveTo(30, 30, 0, 46); c.quadraticCurveTo(-30, 30, -30, -14); c.closePath(); }, o.c[0]); g.path(c => { c.moveTo(-36, -12); c.quadraticCurveTo(-34, -42, 0, -42); c.quadraticCurveTo(34, -42, 36, -12); c.closePath(); }, o.c[1]); } }
  };

  /* =====================================================================
     테마 (배경·중경)
     zones: 물체가 놓이는 영역(세로 비율 [위, 아래]), 이름은 스프라이트의 zone 과 연결
     sprites: 이 테마에서 쓰는 전경 스프라이트 15~25종
     bg(g, W, H, R): 하늘·바닥·벽 / mid(g, W, H, R): 산·건물·가구 등 큰 실루엣
     (R 은 배경용 난수, R() → 0~1)
     ===================================================================== */
  function hills(g, W, H, y, amp, col, R, n) {
    g.path(c => { c.moveTo(0, H); c.lineTo(0, y); const k = n || 4; for (let i = 0; i < k; i++) { const x0 = (W / k) * i, x1 = (W / k) * (i + 1); c.quadraticCurveTo((x0 + x1) / 2, y - amp * (0.5 + R()), x1, y + (R() - 0.5) * amp * 0.4); } c.lineTo(W, H); c.closePath(); }, col);
  }

  const THEMES = [
    {
      id: 'forest', name: '숲속 마을', icon: '🌳',
      zones: { sky: [0.08, 0.3], ground: [0.5, 0.95] },
      sprites: ['tree_round', 'tree_pine', 'house', 'bush', 'flower', 'tulip', 'rock', 'fence', 'well', 'mailbox', 'cart', 'stump', 'bird', 'cloud', 'butterfly', 'beehive', 'signpost', 'haystack', 'lamp'],
      bg(g, W, H, R) {
        g.bgRect(0, 0, W, H, g.grad(0, 0, 0, H * 0.5, [[0, '#8fd3ff'], [1, '#d8f1ff']]));
        g.circle(80 + R() * 640, 70 + R() * 30, 34, '#ffe066');
        g.bgRect(0, H * 0.45, W, H * 0.55, g.grad(0, H * 0.45, 0, H, [[0, '#a5dc86'], [1, '#76c060']]));
      },
      mid(g, W, H, R) {
        hills(g, W, H, H * 0.36, 70, '#b9e3a8', R, 3);
        hills(g, W, H, H * 0.44, 50, '#93d07a', R, 5);
        for (let i = 0; i < 14; i++) { const x = R() * W, y = H * 0.42 + R() * 12; g.circle(x, y, 10 + R() * 8, '#5fae5a'); }
        g.path(c => { const x0 = W * (0.3 + R() * 0.4); c.moveTo(x0 - 10, H * 0.47); c.quadraticCurveTo(x0 - 80, H * 0.7, x0 - 40, H); c.lineTo(x0 + 60, H); c.quadraticCurveTo(x0 + 10, H * 0.7, x0 + 10, H * 0.47); c.closePath(); }, '#ecd9a8');
      },
      hidePal: ['#e57373', '#64b5f6', '#ffd54f', '#81c784', '#ba68c8', '#ff8a65', '#a1887f']
    },
    {
      id: 'ocean', name: '바닷속', icon: '🐠',
      zones: { water: [0.1, 0.7], seafloor: [0.72, 0.96] },
      sprites: ['fish_round', 'fish_long', 'pufferfish', 'jellyfish', 'seaweed', 'coral_branch', 'coral_fan', 'starfish', 'crab', 'octopus', 'turtle', 'chest', 'seahorse', 'urchin', 'clam', 'submarine', 'bubbles', 'rock'],
      bg(g, W, H, R) {
        g.bgRect(0, 0, W, H, g.grad(0, 0, 0, H, [[0, '#5fc8f0'], [0.6, '#2e8fc8'], [1, '#1f6fa8']]));
        for (let i = 0; i < 5; i++) { const x = R() * W; g.poly([x, 0, x + 40 + R() * 30, 0, x + 140, H * 0.7, x + 70, H * 0.7], 'rgba(255,255,255,0.10)', { ns: true, soft: true }); }
      },
      mid(g, W, H, R) {
        hills(g, W, H, H * 0.62, 60, '#3f7fa8', R, 4);
        for (let i = 0; i < 9; i++) { const x = R() * W; g.path(c => { c.moveTo(x - 8, H * 0.72); c.quadraticCurveTo(x - 20, H * 0.6, x, H * 0.5 - R() * 40); c.quadraticCurveTo(x + 18, H * 0.6, x + 8, H * 0.72); c.closePath(); }, '#2f8a7a'); }
        hills(g, W, H, H * 0.75, 26, '#f4dca0', R, 6);
      },
      hidePal: ['#ffb74d', '#f06292', '#aed581', '#fff176', '#ce93d8', '#ff8a65']
    },
    {
      id: 'living', name: '우리 집 거실', icon: '🛋️',
      zones: { wall: [0.1, 0.42], floor: [0.62, 0.95] },
      sprites: ['sofa', 'armchair', 'table_low', 'lamp_floor', 'plant_pot', 'tv', 'clock_wall', 'frame', 'cushion', 'vase', 'cat', 'basket', 'radio', 'side_table', 'stool', 'fan', 'ball'],
      bg(g, W, H, R) {
        const wall = ['#fff3e0', '#e8f5e9', '#e3f2fd', '#fce4ec', '#fffde7'][Math.floor(R() * 5)];
        g.bgRect(0, 0, W, H * 0.58, wall);
        const st = 18 + Math.floor(R() * 3) * 6; for (let x = 0; x < W; x += st * 2) g.bgRect(x, 0, st, H * 0.58, g.shade(wall, -0.04));
        g.rect(0, H * 0.55, W, 14, '#bcaaa4', { soft: true });
        g.bgRect(0, H * 0.58, W, H * 0.42, '#d7a86e');
        for (let y = H * 0.58; y < H; y += 26) g.line([0, y, W, y], '#c0915a', 1);
      },
      mid(g, W, H, R) {
        const wx = 60 + R() * 420;
        g.rect(wx, H * 0.1, 220, 170, '#bbdefb', { r: 4 }); g.line([wx + 110, H * 0.1, wx + 110, H * 0.1 + 170]); g.line([wx, H * 0.1 + 85, wx + 220, H * 0.1 + 85]);
        g.path(c => { c.moveTo(wx - 30, H * 0.08); c.lineTo(wx + 30, H * 0.08); c.quadraticCurveTo(wx + 10, H * 0.3, wx + 30, H * 0.4); c.lineTo(wx - 30, H * 0.4); c.closePath(); }, '#ef9a9a');
        g.path(c => { c.moveTo(wx + 190, H * 0.08); c.lineTo(wx + 250, H * 0.08); c.lineTo(wx + 250, H * 0.4); c.lineTo(wx + 190, H * 0.4); c.quadraticCurveTo(wx + 210, H * 0.3, wx + 190, H * 0.08); c.closePath(); }, '#ef9a9a');
        const bx = wx > 300 ? 30 : 600;
        g.rect(bx, H * 0.18, 150, 190, '#a1887f', { r: 3 });
        for (let s = 0; s < 3; s++) { const y = H * 0.18 + 10 + s * 60; g.rect(bx + 8, y + 46, 134, 6, '#8d6e63'); for (let b = 0; b < 7; b++) g.rect(bx + 12 + b * 18, y + 8 + (b % 3) * 4, 14, 38 - (b % 3) * 4, ['#e57373', '#64b5f6', '#81c784', '#ffd54f', '#ba68c8'][(b + s) % 5]); }
        g.ell(W * 0.5, H * 0.82, 260, 60, '#f8bbd0');
        g.ell(W * 0.5, H * 0.82, 220, 46, null, { nf: true });
      },
      hidePal: ['#e57373', '#64b5f6', '#ffd54f', '#81c784', '#ba68c8', '#ff8a65', '#4db6ac']
    },
    {
      id: 'toyroom', name: '장난감 방', icon: '🧸',
      zones: { wall: [0.1, 0.36], floor: [0.58, 0.95] },
      sprites: ['blocks', 'ball', 'car_toy', 'train_toy', 'robot', 'rocking_horse', 'drum', 'top', 'dollhouse', 'bear', 'duck', 'rocket_toy', 'xylophone', 'rings', 'toybox', 'yoyo', 'puzzle', 'clock_wall', 'frame'],
      bg(g, W, H, R) {
        const wall = ['#e1f5fe', '#f3e5f5', '#fff8e1', '#e8f5e9'][Math.floor(R() * 4)];
        g.bgRect(0, 0, W, H * 0.55, wall);
        for (let y = 20; y < H * 0.55; y += 46) for (let x = (y / 46) % 2 ? 20 : 43; x < W; x += 46) g.circle(x, y, 5, g.shade(wall, -0.07), { ns: true });
        g.bgRect(0, H * 0.55, W, H * 0.45, '#ffe0b2');
        for (let y = H * 0.55; y < H; y += 40) for (let x = ((y - H * 0.55) / 40) % 2 ? 0 : 40; x < W; x += 80) g.bgRect(x, y, 40, 40, '#ffcc80');
      },
      mid(g, W, H, R) {
        const sx = R() < 0.5 ? 40 : 460;
        g.rect(sx, H * 0.08, 300, 14, '#a1887f'); g.rect(sx, H * 0.3, 300, 14, '#a1887f');
        for (let i = 0; i < 6; i++) { const x = sx + 20 + i * 46; g.rect(x, H * 0.08 - 26 - (i % 2) * 8, 30, 26 + (i % 2) * 8, ['#ef9a9a', '#90caf9', '#a5d6a7', '#fff59d'][i % 4], { r: 3 }); g.circle(x + 16, H * 0.3 - 16, 14, ['#ce93d8', '#ffcc80', '#80deea'][i % 3]); }
        g.ell(W * 0.5, H * 0.84, 250, 56, '#b3e5fc'); g.ell(W * 0.5, H * 0.84, 190, 40, '#e1f5fe');
      },
      hidePal: ['#ef5350', '#42a5f5', '#ffee58', '#66bb6a', '#ab47bc', '#ff7043']
    },
    {
      id: 'space', name: '우주 정거장', icon: '🚀',
      zones: { space: [0.08, 0.55], deck: [0.7, 0.95] },
      sprites: ['planet', 'satellite', 'astronaut', 'rocket', 'control_panel', 'dish', 'tank', 'capsule', 'comet', 'saucer', 'rover', 'crate', 'solar', 'plant_pod', 'asteroid', 'sparkle', 'robot'],
      bg(g, W, H, R) {
        g.bgRect(0, 0, W, H, g.grad(0, 0, 0, H, [[0, '#1a237e'], [0.7, '#311b92'], [1, '#4a148c']]));
        for (let i = 0; i < 90; i++) g.dot(R() * W, R() * H * 0.7, 0.8 + R() * 1.6, '#ffffff');
      },
      mid(g, W, H, R) {
        const px = R() < 0.5 ? 90 : W - 90; g.circle(px, 90, 120, '#7986cb'); g.ell(px - 30, 60, 50, 18, '#9fa8da', { ns: true });
        g.rect(0, H * 0.5, W, 34, '#90a4ae'); for (let x = 20; x < W; x += 70) g.circle(x, H * 0.5 + 17, 8, '#cfd8dc');
        for (let i = 0; i < 3; i++) { const x = 80 + i * 260 + R() * 60; g.rect(x, H * 0.5 - 90, 150, 90, '#b0bec5', { r: 18 }); g.circle(x + 40, H * 0.5 - 45, 18, '#80deea'); g.circle(x + 100, H * 0.5 - 45, 18, '#80deea'); }
        g.bgRect(0, H * 0.62, W, H * 0.38, '#78909c');
        for (let x = 0; x < W; x += 60) g.line([x, H * 0.62, x - 40, H], '#90a4ae', 1);
        g.line([0, H * 0.62, W, H * 0.62]);
      },
      hidePal: ['#ffd54f', '#80deea', '#ff8a65', '#aed581', '#f48fb1', '#b39ddb']
    },
    {
      id: 'park', name: '놀이공원', icon: '🎡',
      zones: { sky: [0.08, 0.3], ground: [0.52, 0.95] },
      sprites: ['carousel', 'tent', 'booth', 'cotton_candy', 'popcorn', 'garland', 'bench', 'balloons', 'bumper_car', 'fountain', 'bin', 'lamp', 'tree_round', 'bush', 'flower', 'cart', 'train_toy', 'cloud'],
      bg(g, W, H, R) {
        g.bgRect(0, 0, W, H, g.grad(0, 0, 0, H * 0.5, [[0, '#81d4fa'], [1, '#e1f5fe']]));
        g.bgRect(0, H * 0.48, W, H * 0.52, '#f5e6c8');
        for (let y = H * 0.5; y < H; y += 30) g.line([0, y, W, y], '#e8d3a9', 1);
      },
      mid(g, W, H, R) {
        const fx = 120 + R() * 560, fy = H * 0.28, fr = 120;
        g.line([fx - 70, H * 0.5, fx, fy, fx + 70, H * 0.5], '#78909c', 3);
        g.circle(fx, fy, fr, null, { nf: true, w: 3 }); g.circle(fx, fy, fr - 12, null, { nf: true });
        for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.line([fx, fy, fx + Math.cos(a) * fr, fy + Math.sin(a) * fr]); g.rect(fx + Math.cos(a) * fr - 12, fy + Math.sin(a) * fr, 24, 18, ['#ef5350', '#42a5f5', '#ffca28', '#66bb6a'][i % 4], { r: 4 }); }
        g.circle(fx, fy, 12, '#ffca28');
        const cx = fx > W / 2 ? 30 : W - 330;
        g.curve(c => { c.moveTo(cx, H * 0.46); c.bezierCurveTo(cx + 60, H * 0.05, cx + 140, H * 0.5, cx + 200, H * 0.2); c.quadraticCurveTo(cx + 260, H * 0.02, cx + 300, H * 0.46); }, '#e53935', 3);
        for (let i = 0; i <= 6; i++) g.line([cx + i * 50, H * 0.46, cx + i * 50, H * 0.46 - 30 - (i % 3) * 20], '#b0bec5', 1.4);
        hills(g, W, H, H * 0.5, 16, '#a5d6a7', R, 8);
      },
      hidePal: ['#ef5350', '#42a5f5', '#ffca28', '#66bb6a', '#ab47bc', '#ff7043']
    },
    {
      id: 'winter', name: '겨울 마을', icon: '⛄',
      zones: { sky: [0.08, 0.3], ground: [0.52, 0.95] },
      snow: true,
      sprites: ['snowman', 'tree_pine', 'house', 'sled', 'snowpile', 'lamp', 'fence', 'snowflake', 'igloo', 'penguin', 'bird', 'giftbox', 'bench', 'signpost', 'mailbox', 'bush', 'rock'],
      bg(g, W, H, R) {
        g.bgRect(0, 0, W, H, g.grad(0, 0, 0, H * 0.5, [[0, '#b3d4f5'], [1, '#e8f1fb']]));
        g.bgRect(0, H * 0.48, W, H * 0.52, g.grad(0, H * 0.48, 0, H, [[0, '#ffffff'], [1, '#e3eefa']]));
      },
      mid(g, W, H, R) {
        for (let k = 0; k < 2; k++) { g.path(c => { c.moveTo(0, H * 0.5); let x = 0; while (x < W) { const w = 120 + R() * 120, h = 90 + R() * 90 - k * 40; c.lineTo(x + w / 2, H * 0.5 - h); c.lineTo(x + w, H * 0.5); x += w; } c.lineTo(W, H * 0.5); c.closePath(); }, k ? '#cfdff2' : '#a9c4e4'); }
        hills(g, W, H, H * 0.5, 20, '#f5f9ff', R, 5);
        for (let i = 0; i < 40; i++) g.dot(R() * W, R() * H * 0.45, 1.5 + R() * 1.5, '#ffffff');
      },
      hidePal: ['#e57373', '#64b5f6', '#ffd54f', '#81c784', '#ba68c8', '#a1887f']
    },
    {
      id: 'market', name: '시장 거리', icon: '🏪',
      zones: { sky: [0.06, 0.2], ground: [0.55, 0.95] },
      sprites: ['stall', 'crate_fruit', 'veg_basket', 'cart', 'barrel', 'sack', 'lantern', 'jar', 'flower_bucket', 'bread', 'bicycle', 'lamp', 'cat', 'bird', 'scale', 'garland', 'bench', 'basket'],
      bg(g, W, H, R) {
        g.bgRect(0, 0, W, H, g.grad(0, 0, 0, H * 0.4, [[0, '#ffe0b2'], [1, '#fff8e1']]));
        g.bgRect(0, H * 0.5, W, H * 0.5, '#d7ccc8');
        for (let y = H * 0.5; y < H; y += 22) for (let x = ((y / 22) % 2) * 22; x < W; x += 44) g.rect(x, y, 40, 20, '#cbbcb6', { r: 4, soft: true });
      },
      mid(g, W, H, R) {
        let x = -20;
        while (x < W) { const w = 120 + R() * 70, h = 150 + R() * 110, col = ['#ffccbc', '#c5e1a5', '#b3e5fc', '#fff59d', '#d1c4e9'][Math.floor(R() * 5)]; g.rect(x, H * 0.5 - h, w, h, col); g.poly([x - 6, H * 0.5 - h, x + w / 2, H * 0.5 - h - 30, x + w + 6, H * 0.5 - h], '#a1887f'); for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) g.rect(x + 18 + c * (w / 2), H * 0.5 - h + 20 + r * 50, w / 2 - 36, 32, '#fffde7'); g.rect(x + w / 2 - 15, H * 0.5 - 50, 30, 50, '#8d6e63'); x += w + 6; }
      },
      hidePal: ['#e53935', '#1e88e5', '#fdd835', '#43a047', '#8e24aa', '#fb8c00']
    }
  ];

  /* =====================================================================
     난이도 설정 (여기서 한 번에 관리)
     값을 바꾸면 같은 문제 코드에서 다른 문제가 나올 수 있어요.
     ===================================================================== */
  const DIFFICULTY = {
    spot: [
      { name: '아주 쉬움', n: 3, objects: [12, 16], sizeMul: 1.7, targetMinR: 26, minArea: 110, minDist: 180, target: 60, hints: 5, penalty: 0,
        changes: ['remove', 'add', 'color', 'scale'], hue: [140, 200], light: 0.3, scale: [1.6, 1.8], move: [0.9, 1.2], rotate: [50, 70] },
      { name: '쉬움', n: 5, objects: [20, 26], sizeMul: 1.4, targetMinR: 18, minArea: 55, minDist: 130, target: 90, hints: 3, penalty: 5,
        changes: ['remove', 'add', 'color', 'scale', 'move', 'flip', 'rotate', 'detail'], hue: [70, 140], light: 0.22, scale: [1.4, 1.55], move: [0.7, 0.9], rotate: [35, 55] },
      { name: '보통', n: 7, objects: [26, 32], sizeMul: 1.25, targetMinR: 15, minArea: 32, minDist: 105, target: 150, hints: 3, penalty: 5,
        changes: ['remove', 'add', 'color', 'scale', 'move', 'flip', 'rotate', 'detail'], hue: [40, 80], light: 0.16, scale: [1.28, 1.38], move: [0.5, 0.7], rotate: [25, 40] },
      { name: '어려움', n: 10, objects: [32, 40], sizeMul: 1.1, targetMinR: 12, minArea: 20, minDist: 85, target: 240, hints: 2, penalty: 10, missStars: true,
        changes: ['remove', 'add', 'color', 'scale', 'move', 'flip', 'rotate', 'detail'], hue: [22, 45], light: 0.12, scale: [1.2, 1.28], move: [0.4, 0.55], rotate: [18, 30] }
    ],
    hidden: [
      { name: '아주 쉬움', n: 3, decor: [60, 68], decorMul: 0.95, size: [38, 46], minVisible: 0.98, occlude: false, rotate: 0, contrast: 'high', mixSimilar: 0, perItem: 20, hints: 5, penalty: 0 },
      { name: '쉬움', n: 6, decor: [70, 85], decorMul: 0.85, size: [26, 32], minVisible: 0.88, occlude: true, rotate: 20, contrast: 'mid', mixSimilar: 0.3, perItem: 15, hints: 3, penalty: 5 },
      { name: '보통', n: 9, decor: [85, 100], decorMul: 0.78, size: [20, 26], minVisible: 0.78, occlude: true, rotate: 40, contrast: 'low', mixSimilar: 0.5, perItem: 16, hints: 3, penalty: 5 },
      { name: '어려움', n: 12, decor: [100, 120], decorMul: 0.72, size: [16, 21], minVisible: 0.65, occlude: true, rotate: 70, contrast: 'lower', mixSimilar: 0.7, perItem: 18, hints: 2, penalty: 10, missStars: true }
    ],
    minHiddenR: 14,      // 숨길 물건의 최소 반지름(그림 좌표)
    edgeMargin: 14,      // 가장자리에서 떨어뜨릴 거리
    maxOcclusion: 0.35   // 숨긴 물건이 가려지는 최대 비율
  };

  /* 스테이지 1~30: 테마와 난이도 */
  const STAGES = [];
  for (let i = 1; i <= 30; i++) {
    const d = i <= 5 ? 0 : i <= 12 ? 1 : i <= 21 ? 2 : 3;
    STAGES.push({ n: i, theme: (i - 1) % 8, diff: d });
  }

  window.PF_SCENES = { PAL, SPRITES, HIDDEN, THEMES, DIFFICULTY, STAGES };
})();
