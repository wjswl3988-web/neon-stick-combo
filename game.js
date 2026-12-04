(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  // UI Elements
  const hud = document.getElementById('hud');
  const hpText = document.getElementById('hpText');
  const hpFill = document.getElementById('hpFill');
  const phaseTitle = document.getElementById('phaseTitle');
  const timerText = document.getElementById('timerText');
  const xpBarWrap = document.getElementById('xpBarWrap');
  const lvText = document.getElementById('lvText');
  const xpFill = document.getElementById('xpFill');
  const skipBossBtn = document.getElementById('skipBossBtn');
  const soundBtn = document.getElementById('soundBtn');

  const bossHud = document.getElementById('bossHud');
  const bossTagEl = document.querySelector('.boss-tag');
  const bossNameEl = document.getElementById('bossName');
  const bossHpFill = document.getElementById('bossHpFill');
  const rageFill = document.getElementById('rageFill');
  const comboDisplay = document.getElementById('comboDisplay');
  const comboRankEl = document.getElementById('comboRank');
  const comboCountEl = document.getElementById('comboCount');
  const comboMoveNameEl = document.getElementById('comboMoveName');
  const awakenWrap = document.getElementById('awakenWrap');
  const awakenBtn = document.getElementById('awakenBtn');
  const awakenFill = document.getElementById('awakenFill');
  const bossControls = document.getElementById('bossControls');
  const ultBtn = document.getElementById('ultBtn');

  const augRightTag = document.getElementById('augRightTag');
  const augUpTag = document.getElementById('augUpTag');
  const augDownTag = document.getElementById('augDownTag');
  const augLeftTag = document.getElementById('augLeftTag');

  const lobbyOverlay = document.getElementById('lobbyOverlay');
  const ep1Btn = document.getElementById('ep1Btn');
  const ep2Btn = document.getElementById('ep2Btn');
  const ep3Btn = document.getElementById('ep3Btn');
  const ep4Btn = document.getElementById('ep4Btn');
  const ep5Btn = document.getElementById('ep5Btn');
  const outfitList = document.getElementById('outfitList');
  const startBtn = document.getElementById('startBtn');
  const augmentOverlay = document.getElementById('augmentOverlay');
  const augmentCards = document.getElementById('augmentCards');
  const bossBanner = document.getElementById('bossBanner');
  const bannerSub = document.getElementById('bannerSub');
  const bannerTip = document.getElementById('bannerTip');
  const storyOverlay = document.getElementById('storyOverlay');
  const storySpeaker = document.getElementById('storySpeaker');
  const storyText = document.getElementById('storyText');
  const storySkipBtn = document.getElementById('storySkipBtn');
  const resultOverlay = document.getElementById('resultOverlay');
  const resultBadge = document.getElementById('resultBadge');
  const resultTitle = document.getElementById('resultTitle');
  const resultStats = document.getElementById('resultStats');
  const lootBoxArea = document.getElementById('lootBoxArea');
  const openLootBtn = document.getElementById('openLootBtn');
  const lootReveal = document.getElementById('lootReveal');
  const nextEpBtn = document.getElementById('nextEpBtn');
  const retryBtn = document.getElementById('retryBtn');
  const lobbyBtn = document.getElementById('lobbyBtn');

  // --- Sound Engine (Web Audio API) ---
  let audioCtx = null;
  let soundOn = true;
  function initAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }
  function playTone(freq, endFreq, dur, type = 'sawtooth', vol = 0.08) {
    if (!soundOn || !audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), audioCtx.currentTime + dur);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  }
  const SFX = {
    slash: () => playTone(620, 140, 0.09, 'sawtooth', 0.07),
    thrust: () => playTone(920, 260, 0.12, 'triangle', 0.1),
    upper: () => playTone(260, 1080, 0.16, 'sawtooth', 0.1),
    slam: () => playTone(180, 38, 0.24, 'square', 0.14),
    evade: () => playTone(520, 1400, 0.12, 'sine', 0.09),
    hit: () => playTone(210, 80, 0.07, 'square', 0.07),
    xp: () => playTone(740, 1180, 0.06, 'sine', 0.04),
    ult: () => {
      playTone(300, 1200, 0.25, 'sawtooth', 0.12);
      setTimeout(() => playTone(900, 120, 0.35, 'square', 0.14), 140);
    },
    hurt: () => playTone(150, 55, 0.16, 'sawtooth', 0.12),
    win: () => {
      playTone(523, 523, 0.12, 'triangle', 0.09);
      setTimeout(() => playTone(659, 659, 0.12, 'triangle', 0.09), 110);
      setTimeout(() => playTone(784, 1046, 0.25, 'triangle', 0.11), 220);
    }
  };

  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    soundBtn.textContent = soundOn ? '🔊' : '🔇';
  });

  const openCustomBtn = document.getElementById('openCustomBtn');
  const weaponSideList = document.getElementById('weaponSideList');
  const weaponDetailBox = document.getElementById('weaponDetailBox');
  const customSummary = document.getElementById('customSummary');
  const customOverlay = document.getElementById('customOverlay');
  const customOptionsEl = document.getElementById('customOptions');
  const randomCustomBtn = document.getElementById('randomCustomBtn');
  const saveCustomBtn = document.getElementById('saveCustomBtn');
  const previewCanvas = document.getElementById('previewCanvas');
  const pCtx = previewCanvas ? previewCanvas.getContext('2d') : null;

  // --- Character Customizer (Junior-Naver Style Korean Maker!) ---
  const CUSTOM_GROUPS = [
    {
      key: 'build',
      title: '💪 체형 (근육량)',
      items: [
        { id: 'hulk', label: '울그락불그락 초인' },
        { id: 'athletic', label: '탄탄 격투가' },
        { id: 'slim', label: '날렵 스틱맨' }
      ]
    },
    {
      key: 'skin',
      title: '🎨 피부 / 실루엣 톤',
      items: [
        { id: 'tan', label: '거친 구릿빛 피부' },
        { id: 'dark', label: '초인 블랙 실루엣' },
        { id: 'pale', label: '창백한 선인' },
        { id: 'gold', label: '황금 각성체' }
      ]
    },
    {
      key: 'hair',
      title: '💇 머리 / 모자',
      items: [
        { id: 'wild', label: '긴 야생 흑발' },
        { id: 'short', label: '거친 숏컷' },
        { id: 'bald', label: '빡빡이 (무승)' },
        { id: 'ronin', label: '동양 삿갓' },
        { id: 'crown', label: '황금 왕관' }
      ]
    },
    {
      key: 'scar',
      title: '😤 얼굴 / 흉터 / 눈빛',
      items: [
        { id: 'chest_x', label: '가슴 X자 흉터' },
        { id: 'eye_scar', label: '눈 세로 흉터' },
        { id: 'glow_eye', label: '강렬한 안광' },
        { id: 'none', label: '깔끔하게' }
      ]
    },
    {
      key: 'cloth',
      title: '🥋 상의 / 복장',
      items: [
        { id: 'bare', label: '상의 탈의 + 붕대' },
        { id: 'dopo', label: '찢어진 동양 도포' },
        { id: 'coat', label: '검은 롱코트' },
        { id: 'scarf', label: '붉은 스카프' }
      ]
    },
    {
      key: 'weapon',
      title: '⚔️ 무기',
      items: [
        { id: 'fist', label: '붕대 맨주먹' },
        { id: 'katana', label: '카타나 (도)' },
        { id: 'greatsword', label: '무식한 대검' },
        { id: 'axe', label: '무식한 도끼' },
        { id: 'club', label: '무식한 곤봉' },
        { id: 'nunchuck', label: '무식한 쌍절곤' },
        { id: 'staff', label: '천둥 봉' }
      ]
    },
    {
      key: 'aura',
      title: '🔥 기백 (오라)',
      items: [
        { id: 'crimson', label: '검붉은 먹선 기백', color: '#ff2d55' },
        { id: 'gold', label: '황금 태초빛', color: '#ffd166' },
        { id: 'cyan', label: '푸른 번개', color: '#00f5d4' },
        { id: 'ink', label: '백색 수묵', color: '#e2e8f0' },
        { id: 'none', label: '오라 없음', color: '#8892b0' }
      ]
    }
  ];

  const DEFAULT_CUSTOM = {
    build: 'hulk',
    skin: 'tan',
    hair: 'wild',
    scar: 'chest_x',
    cloth: 'bare',
    weapon: 'fist',
    aura: 'crimson'
  };

  let playerCustom = Object.assign(
    {},
    DEFAULT_CUSTOM,
    JSON.parse(localStorage.getItem('neonImmortal_custom') || 'null') || {}
  );
  let previewPose = 'idle';

  function getAuraColor() {
    const grp = CUSTOM_GROUPS.find(g => g.key === 'aura');
    const found = grp.items.find(i => i.id === playerCustom.aura);
    return found ? found.color : '#ff2d55';
  }

  // --- Weapon Gameplay Traits + Connection Synergies (Real Balance & Combo Evolutions!) ---
  const WEAPON_STATS = {
    fist:       { icon: '🥊', name: '붕대 맨주먹',   role: '초고속 연타 · 각성 특화',   dmg: 1.0,  reach: 0.95, spd: 0.78, knock: 1.0,  stun: 1.0,  crit: 0.12, multi: 1, gauge: 1.35, trait: '초고속 연타 & 각성 게이지 +35%', synergyName: '🔥 태초 백렬연격', synergyDesc: '→ + ↑ + ↓ 증강 연결 시: 공중 콤보 마지막 찍기가 지진 바운드 + 1.5배 폭딜!' },
    katana:     { icon: '⚔️', name: '카타나 (도)',   role: '초고속 치명타 · 발도술',   dmg: 1.1,  reach: 1.15, spd: 0.9,  knock: 1.0,  stun: 1.0,  crit: 0.28, multi: 1, gauge: 1.05, trait: '치명타 28% & 균형 잡힌 검기',   synergyName: '⚡ 월하 일도양단', synergyDesc: '→ + ↑ + ↓ 증강 연결 시: 발도 → 올려베기 → 내려베기 연계 시 무조건 치명타 + 연쇄 번개!' },
    greatsword: { icon: '🗡️', name: '무식한 대검',   role: '켄파치식 압도적 한 방!',   dmg: 1.45, reach: 1.4,  spd: 1.18, knock: 1.35, stun: 1.25, crit: 0.15, multi: 1, gauge: 1.0,  trait: '초광역 대검기 & 묵직한 한방',   synergyName: '💀 태초 단두대 참격', synergyDesc: '→ + ↑ + ↓ 증강 연결 시: 내려찍기가 화면을 가르는 초거대 단두대 폭발로 진화!' },
    axe:        { icon: '🪓', name: '무식한 도끼',   role: '광전사 · 방어 파괴 폭딜',  dmg: 1.55, reach: 1.25, spd: 1.15, knock: 1.3,  stun: 1.2,  crit: 0.2,  multi: 1, gauge: 1.05, trait: '방어 파괴 & 찍기 폭딜 1.55배',  synergyName: '🌋 광전사 대지 분열', synergyDesc: '→ + ↑ + ↓ 증강 연결 시: 출혈 + 1.4초 빙결 경직이 동시에 터지며 피해 1.6배!' },
    club:       { icon: '🏏', name: '무식한 곤봉',   role: '벽 바운드 · 기절 최강!',   dmg: 1.35, reach: 1.15, spd: 1.1,  knock: 1.75, stun: 1.65, crit: 0.1,  multi: 1, gauge: 1.1,  trait: '벽 바운드 1.75배 & 기절 최강!', synergyName: '⚾ 도깨비 홈런 지진', synergyDesc: '→ + ↑ + ↓ 증강 연결 시: 벽에 처박은 뒤 지진 찍기로 다시 공중 바운드 무한 콤보!' },
    nunchuck:   { icon: '⛓️', name: '무식한 쌍절곤', role: '모든 공격 2연타 다단히트!', dmg: 0.72, reach: 1.05, spd: 0.75, knock: 0.9,  stun: 1.0,  crit: 0.15, multi: 2, gauge: 1.25, trait: '모든 공격 2연타 다단히트!',     synergyName: '🌀 폭풍 사슬 난무', synergyDesc: '→ + ↑ + ↓ 증강 연결 시: 초고속 다단히트 + 감전 경직으로 SSS 랭크 초고속 달성!' },
    staff:      { icon: '⚡', name: '천둥 봉',       role: '최장 사거리 · 광역 번개',  dmg: 1.15, reach: 1.45, spd: 0.95, knock: 1.15, stun: 1.15, crit: 0.15, multi: 1, gauge: 1.1,  trait: '최장 사거리 & 기본 번개 스파크', synergyName: '⛈️ 제천대성 뇌신강림', synergyDesc: '→ + ↑ + ↓ 증강 연결 시: 찌르기·찍기마다 낙뢰 충격파가 연쇄 폭발!' }
  };

  function getWepStats() {
    return WEAPON_STATS[playerCustom.weapon] || WEAPON_STATS.fist;
  }

  function renderWeaponSidebar() {
    if (!weaponSideList) return;
    weaponSideList.innerHTML = '';
    Object.keys(WEAPON_STATS).forEach(id => {
      const w = WEAPON_STATS[id];
      const btn = document.createElement('button');
      btn.className = 'wep-side-card' + (playerCustom.weapon === id ? ' selected' : '');
      btn.innerHTML = `
        <div class="wep-side-icon">${w.icon}</div>
        <div class="wep-side-info">
          <b>${w.name}</b>
          <span>${w.role}</span>
        </div>
      `;
      btn.addEventListener('click', () => {
        playerCustom.weapon = id;
        localStorage.setItem('neonImmortal_custom', JSON.stringify(playerCustom));
        renderWeaponSidebar();
        renderWeaponDetail();
        updateCustomSummary();
      });
      weaponSideList.appendChild(btn);
    });
  }

  function renderWeaponDetail() {
    if (!weaponDetailBox) return;
    const w = getWepStats();
    const pool = getWeaponAugmentPool();
    const augTags = pool.map(a => `${a.icon} ${a.name}`).join('  •  ');
    const spdScore = Math.round((1.5 - w.spd) * 100);
    weaponDetailBox.innerHTML = `
      <div class="wep-detail-head">
        <h3>${w.icon} ${w.name} — ${w.role}</h3>
      </div>
      <div class="wep-stats-row">
        <div class="wep-stat-pill">파괴력<b>${Math.round(w.dmg * (w.multi || 1) * 100)}</b></div>
        <div class="wep-stat-pill">공격속도<b>${spdScore}</b></div>
        <div class="wep-stat-pill">사거리<b>${Math.round(w.reach * 100)}</b></div>
        <div class="wep-stat-pill">넉백/기절<b>${Math.round(w.knock * 100)}</b></div>
      </div>
      <div class="wep-synergy-box">
        <div><b>🔗 연결 시너지 — ${w.synergyName}</b></div>
        <div>${w.synergyDesc}</div>
        <div style="margin-top:4px;color:#9bb0d6;font-size:11px;">전용 증강: ${augTags}</div>
      </div>
    `;
  }

  function updateCustomSummary() {
    if (!customSummary) return;
    const labelOf = (k) => {
      const g = CUSTOM_GROUPS.find(x => x.key === k);
      const it = g && g.items.find(x => x.id === playerCustom[k]);
      return it ? it.label : '';
    };
    customSummary.textContent = `${labelOf('build')} • ${labelOf('weapon')} (${getWepStats().trait})`;
  }

  function renderCustomUI() {
    if (!customOptionsEl) return;
    customOptionsEl.innerHTML = '';
    CUSTOM_GROUPS.forEach(group => {
      const wrap = document.createElement('div');
      wrap.innerHTML = `<div class="opt-group-title">${group.title}</div>`;
      const chips = document.createElement('div');
      chips.className = 'opt-chips';
      group.items.forEach(item => {
        const btn = document.createElement('button');
        btn.className = 'opt-chip' + (playerCustom[group.key] === item.id ? ' selected' : '');
        btn.textContent = item.label;
        btn.addEventListener('click', () => {
          playerCustom[group.key] = item.id;
          localStorage.setItem('neonImmortal_custom', JSON.stringify(playerCustom));
          renderCustomUI();
          updateCustomSummary();
        });
        chips.appendChild(btn);
      });
      wrap.appendChild(chips);
      customOptionsEl.appendChild(wrap);
    });
  }

  if (openCustomBtn) {
    openCustomBtn.addEventListener('click', () => {
      lobbyOverlay.classList.add('hidden');
      customOverlay.classList.remove('hidden');
      renderCustomUI();
    });
  }

  if (saveCustomBtn) {
    saveCustomBtn.addEventListener('click', () => {
      localStorage.setItem('neonImmortal_custom', JSON.stringify(playerCustom));
      updateCustomSummary();
      renderWeaponSidebar();
      renderWeaponDetail();
      customOverlay.classList.add('hidden');
      lobbyOverlay.classList.remove('hidden');
    });
  }

  if (randomCustomBtn) {
    randomCustomBtn.addEventListener('click', () => {
      CUSTOM_GROUPS.forEach(g => {
        const pick = g.items[Math.floor(Math.random() * g.items.length)];
        playerCustom[g.key] = pick.id;
      });
      localStorage.setItem('neonImmortal_custom', JSON.stringify(playerCustom));
      renderCustomUI();
      updateCustomSummary();
    });
  }

  document.querySelectorAll('.pose-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      previewPose = btn.dataset.pose;
      document.querySelectorAll('.pose-btn').forEach(b => b.classList.toggle('selected', b === btn));
    });
  });

  updateCustomSummary();

  // --- Wardrobe / Outfits ---
  const OUTFITS = [
    {
      id: 'default',
      name: '기본 네온 스틱맨',
      desc: '깔끔한 화이트 & 시안 검기',
      bodyColor: '#ffffff',
      glowColor: '#00f5d4',
      scarfColor: null,
      hat: 'none',
      wings: false,
      unlockedByDefault: true
    },
    {
      id: 'red_scarf',
      name: '레드 스카프 검객',
      desc: '펄럭이는 붉은 네온 머플러',
      bodyColor: '#ffffff',
      glowColor: '#ff2d75',
      scarfColor: '#ff2d75',
      hat: 'none',
      wings: false,
      unlockedByDefault: true
    },
    {
      id: 'cyber_hat',
      name: '사이버 삿갓 무사',
      desc: '빛나는 네온 삿갓 + 민트 검기',
      bodyColor: '#e8fffb',
      glowColor: '#00f5d4',
      scarfColor: '#00bbf9',
      hat: 'ronin',
      wings: false,
      unlockedByDefault: true
    },
    {
      id: 'cat_hood',
      name: '네온 고양이 후드',
      desc: '귀여운 네온 고양이 귀 + 핑크 검기',
      bodyColor: '#fff0fb',
      glowColor: '#ff6bd6',
      scarfColor: '#ffd166',
      hat: 'cat',
      wings: false,
      unlockedByDefault: true
    },
    {
      id: 'gold_crown',
      name: '👑 황금 콤보 제왕',
      desc: '보스 처치 보상! 골드 크라운 & 오라',
      bodyColor: '#fff9dc',
      glowColor: '#ffd166',
      scarfColor: '#ff9f1c',
      hat: 'crown',
      wings: false,
      unlockedByDefault: false
    },
    {
      id: 'neon_wings',
      name: '🪽 사이버 천사 날개',
      desc: '보스 처치 보상! 네온 빛 날개',
      bodyColor: '#ffffff',
      glowColor: '#7b61ff',
      scarfColor: '#00f5d4',
      hat: 'visor',
      wings: true,
      unlockedByDefault: false
    }
  ];

  let unlockedOutfits = new Set(
    JSON.parse(localStorage.getItem('neonBlade_unlocked') || 'null') ||
    OUTFITS.filter(o => o.unlockedByDefault).map(o => o.id)
  );
  let selectedOutfitId = localStorage.getItem('neonBlade_outfit') || 'red_scarf';
  if (!unlockedOutfits.has(selectedOutfitId)) selectedOutfitId = 'default';

  function getOutfit() {
    return OUTFITS.find(o => o.id === selectedOutfitId) || OUTFITS[0];
  }

  function renderWardrobe() {
    outfitList.innerHTML = '';
    OUTFITS.forEach(o => {
      const unlocked = unlockedOutfits.has(o.id);
      const div = document.createElement('div');
      div.className = 'outfit-item' + (selectedOutfitId === o.id ? ' selected' : '') + (!unlocked ? ' locked' : '');
      div.innerHTML = `
        <div class="outfit-name">${unlocked ? o.name : '🔒 ' + o.name}</div>
        <div class="outfit-desc">${unlocked ? o.desc : '보스를 처치해 상자에서 획득!'}</div>
      `;
      if (unlocked) {
        div.addEventListener('click', () => {
          selectedOutfitId = o.id;
          localStorage.setItem('neonBlade_outfit', selectedOutfitId);
          renderWardrobe();
        });
      }
      outfitList.appendChild(div);
    });
  }
  renderWardrobe();

  // --- Weapon-Exclusive Augment Pools (무기마다 완전히 다른 전용 증강 28종!) ---
  const WEAPON_AUGMENTS = {
    fist: [
      { id: 'fist_sonic', slot: 'right', slotLabel: '→ 맨주먹 전용', tier: 'gold', icon: '💨', name: '음속 돌파 스트레이트', shortName: '💨음속 펀치', color: '#00f5ff', desc: '공기를 찢는 소닉붐 돌진! 보스를 벽 끝까지 날려 벽 바운드 유발!', dmgMult: 1.55, knockMult: 1.6 },
      { id: 'fist_dragon', slot: 'up', slotLabel: '↑ 맨주먹 전용', tier: 'prism', icon: '🐉', name: '태초 승룡권', shortName: '🐉승룡권', color: '#ffd166', desc: '초고공으로 띄워 올리는 필살 어퍼컷! 각성 게이지 대폭 충전!', dmgMult: 1.75, highLaunch: true },
      { id: 'fist_quake', slot: 'down', slotLabel: '↓ 맨주먹 전용', tier: 'gold', icon: '🪨', name: '대지 분쇄 철퇴권', shortName: '🪨대지 분쇄', color: '#ff6b35', desc: '바닥에 꽂힌 보스를 충격파로 다시 공중에 튕겨 무한 콤보 연결!', dmgMult: 1.6, bounceAir: true },
      { id: 'fist_weave', slot: 'left', slotLabel: '← 맨주먹 전용', tier: 'silver', icon: '🥊', name: '위빙 카운터', shortName: '🥊위빙 반격', color: '#c77dff', desc: '회피 즉시 카운터 훅 작렬 + 웨이브 회전 기백 구슬 소환!', dmgMult: 1.5, shadowCounter: true }
    ],
    katana: [
      { id: 'kat_iai', slot: 'right', slotLabel: '→ 카타나 전용', tier: 'prism', icon: '⚡', name: '발도 일섬', shortName: '⚡발도 일섬', color: '#00f5ff', desc: '눈에 보이지 않는 발도 베기! 웨이브 연쇄 번개 + 보스 극딜 관통!', dmgMult: 1.8, lightning: true },
      { id: 'kat_moon', slot: 'up', slotLabel: '↑ 카타나 전용', tier: 'gold', icon: '🌙', name: '월아 올려베기', shortName: '🌙월아 베기', color: '#72efdd', desc: '초승달 검기로 보스를 높고 우아하게 띄워 공중 연타 찬스!', dmgMult: 1.55, highLaunch: true },
      { id: 'kat_petal', slot: 'down', slotLabel: '↓ 카타나 전용', tier: 'gold', icon: '🌸', name: '낙화 내려베기', shortName: '🌸낙화 베기', color: '#ff2d75', desc: '공중에서 적을 찢어내리는 극딜 일도양단! (화상 출혈 부여)', dmgMult: 1.75, burn: true },
      { id: 'kat_parry', slot: 'left', slotLabel: '← 카타나 전용', tier: 'silver', icon: '🗡️', name: '간파 베기', shortName: '🗡️간파 반격', color: '#b388ff', desc: '회피 시 검기 잔상을 남겨 자동 반격 + 게이지 급속 충전!', dmgMult: 1.55, shadowCounter: true }
    ],
    greatsword: [
      { id: 'gs_charge', slot: 'right', slotLabel: '→ 대검 전용', tier: 'gold', icon: '🔥', name: '화염 파쇄 돌진', shortName: '🔥파쇄 돌진', color: '#ff6b35', desc: '거대한 대검으로 밀고 나가며 화염 폭발 + 지속 화상!', dmgMult: 1.65, burn: true, knockMult: 1.45 },
      { id: 'gs_sky', slot: 'up', slotLabel: '↑ 대검 전용', tier: 'gold', icon: '🌪️', name: '지축 올려치기', shortName: '🌪️지축 치기', color: '#ffd166', desc: '땅을 긁어 올리는 거대 회오리 참격으로 보스를 하늘로 날림!', dmgMult: 1.65, highLaunch: true },
      { id: 'gs_guillotine', slot: 'down', slotLabel: '↓ 대검 전용', tier: 'prism', icon: '💀', name: '단두대 처형', shortName: '💀단두대 찍기', color: '#ff2d55', desc: '공중 내려찍기 피해 2배 + 화면을 가르는 처형 충격파!', dmgMult: 2.05 },
      { id: 'gs_guard', slot: 'left', slotLabel: '← 대검 전용', tier: 'silver', icon: '🛡️', name: '강철 막기 반격', shortName: '🛡️강철 반격', color: '#94a3b8', desc: '대검으로 충격을 튕겨내며 묵직한 역습 검기 발사!', dmgMult: 1.55, shadowCounter: true }
    ],
    axe: [
      { id: 'axe_spin', slot: 'right', slotLabel: '→ 도끼 전용', tier: 'gold', icon: '🪓', name: '광전사 회전 돌진', shortName: '🪓광전사 돌진', color: '#ff2d55', desc: '도끼를 휘두르며 돌진! 적에게 치명적인 출혈(지속 피해) 부여!', dmgMult: 1.7, burn: true },
      { id: 'axe_hook', slot: 'up', slotLabel: '↑ 도끼 전용', tier: 'silver', icon: '🪝', name: '갈고리 찍어올리기', shortName: '🪝찍어올리기', color: '#ff9f1c', desc: '도끼날로 보스를 낚아채 강제로 공중에 띄워버림!', dmgMult: 1.6, highLaunch: true },
      { id: 'axe_split', slot: 'down', slotLabel: '↓ 도끼 전용', tier: 'prism', icon: '🌋', name: '대지 분열 도끼찍기', shortName: '🌋대지 분열', color: '#ff4d00', desc: '바닥을 두 동강 내는 초특대 폭딜 + 보스 1.4초 기절 빙결!', dmgMult: 2.0, freeze: true },
      { id: 'axe_blood', slot: 'left', slotLabel: '← 도끼 전용', tier: 'gold', icon: '🩸', name: '피의 반격', shortName: '🩸피의 반격', color: '#e63946', desc: '회피 즉시 분노의 도끼 투척 반격 + 체력 소량 회복!', dmgMult: 1.65, shadowCounter: true }
    ],
    club: [
      { id: 'club_homerun', slot: 'right', slotLabel: '→ 곤봉 전용', tier: 'prism', icon: '⚾', name: '태초 홈런 스윙', shortName: '⚾홈런 강타', color: '#ffd166', desc: '보스를 경기장 끝 벽에 처박는 2.2배 초강력 넉백! 벽 바운드 특화!', dmgMult: 1.75, knockMult: 2.2 },
      { id: 'club_thunder', slot: 'up', slotLabel: '↑ 곤봉 전용', tier: 'gold', icon: '🌩️', name: '도깨비 천둥 올려치기', shortName: '🌩️천둥 치기', color: '#b388ff', desc: '곤봉으로 올려치며 낙뢰 소환! 보스를 높게 띄워 콤보 연장!', dmgMult: 1.7, highLaunch: true },
      { id: 'club_quake', slot: 'down', slotLabel: '↓ 곤봉 전용', tier: 'gold', icon: '💥', name: '지진 바운드 찍기', shortName: '💥지진 바운드', color: '#ff9f1c', desc: '땅을 내려쳐 보스를 다시 공중으로 튕겨 올림 + 빙결 경직!', dmgMult: 1.75, freeze: true, bounceAir: true },
      { id: 'club_iron', slot: 'left', slotLabel: '← 곤봉 전용', tier: 'silver', icon: '🗿', name: '철벽 버티기', shortName: '🗿철벽 반격', color: '#72efdd', desc: '회피 후 무거운 곤봉 반격으로 보스 자세를 무너뜨림!', dmgMult: 1.55, shadowCounter: true }
    ],
    nunchuck: [
      { id: 'nun_fury', slot: 'right', slotLabel: '→ 쌍절곤 전용', tier: 'prism', icon: '⛓️', name: '초고속 5연타 돌진', shortName: '⛓️폭풍 연타', color: '#00f5d4', desc: '번개 같은 쌍절곤 난무 돌진! 콤보 랭크 SSS 초고속 달성!', dmgMult: 1.75, lightning: true },
      { id: 'nun_whirl', slot: 'up', slotLabel: '↑ 쌍절곤 전용', tier: 'gold', icon: '🌀', name: '회오리 쌍절곤', shortName: '🌀회오리 띄우기', color: '#00bbf9', desc: '쌍절곤을 고속 회전시켜 보스를 회오리 속으로 높이 띄움!', dmgMult: 1.6, highLaunch: true },
      { id: 'nun_whip', slot: 'down', slotLabel: '↓ 쌍절곤 전용', tier: 'gold', icon: '⚡', name: '사슬 채찍 찍기', shortName: '⚡사슬 찍기', color: '#ffd166', desc: '공중의 보스를 사슬 채찍으로 바닥에 내리꽂아 감전 경직!', dmgMult: 1.7, freeze: true },
      { id: 'nun_deflect', slot: 'left', slotLabel: '← 쌍절곤 전용', tier: 'silver', icon: '🔄', name: '사슬 튕겨내기', shortName: '🔄사슬 반격', color: '#ff6bd6', desc: '쌍절곤을 돌려 적 공격을 흘리고 자동 연타 반격!', dmgMult: 1.55, shadowCounter: true }
    ],
    staff: [
      { id: 'stf_bolt', slot: 'right', slotLabel: '→ 천둥봉 전용', tier: 'prism', icon: '⚡', name: '뇌신 관통 찌르기', shortName: '⚡뇌신 관통', color: '#00f5ff', desc: '여의봉이 길어지며 찌르기 + 웨이브 초광역 연쇄 번개!', dmgMult: 1.8, lightning: true },
      { id: 'stf_heaven', slot: 'up', slotLabel: '↑ 천둥봉 전용', tier: 'gold', icon: '☁️', name: '여의봉 하늘 찌르기', shortName: '☁️하늘 찌르기', color: '#ffd166', desc: '봉을 하늘로 뻗어 보스를 초고공으로 띄워 올림!', dmgMult: 1.65, highLaunch: true },
      { id: 'stf_storm', slot: 'down', slotLabel: '↓ 천둥봉 전용', tier: 'gold', icon: '⛈️', name: '낙뢰 내려찍기', shortName: '⛈️낙뢰 찍기', color: '#72efdd', desc: '천둥과 함께 내려찍어 보스를 1.4초 감전(빙결) 상태로 만듦!', dmgMult: 1.8, freeze: true },
      { id: 'stf_clone', slot: 'left', slotLabel: '← 천둥봉 전용', tier: 'silver', icon: '👻', name: '근두운 분신 회피', shortName: '👻분신 반격', color: '#c77dff', desc: '분신을 남겨 자동 반격 + 웨이브 회전 번개 구슬 2개 소환!', dmgMult: 1.6, shadowCounter: true }
    ]
  };

  function getWeaponAugmentPool() {
    return WEAPON_AUGMENTS[playerCustom.weapon] || WEAPON_AUGMENTS.fist;
  }

  renderWeaponSidebar();
  renderWeaponDetail();

  // --- Game State ---
  let W = window.innerWidth;
  let H = window.innerHeight;
  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  let state = 'lobby'; // lobby | wave | augment | boss_intro | boss | result
  let time = 0;
  const WAVE_TOTAL_TIME = 60;
  let waveTimeLeft = WAVE_TOTAL_TIME;
  let enemyBullets = [];
  let pickups = [];
  let waveAlertText = '';
  let waveAlertTimer = 0;
  let magnetActiveTimer = 0;
  let waveEvents = { ring1: false, elite1: false, ring2: false, finalWave: false };
  let hitStop = 0;
  let slowMo = 0;
  let shake = 0;
  let flashAlpha = 0;
  let flashColor = '#ffffff';

  const player = {
    x: 0, y: 0, vx: 0, vy: 0,
    hp: 100, maxHp: 100,
    lv: 1, xp: 0, nextXp: 5,
    facing: 1,
    invuln: 0,
    attackTimer: 0,
    pose: 'idle',
    poseTimer: 0,
    scarfPoints: [],
    afterimages: [],
    kills: 0,
    maxCombo: 0,
    rage: 0,
    awakenGauge: 0,
    awakenTimer: 0,
    smoothJoints: null,
    augments: { right: null, up: null, down: null, left: null }
  };

  function activateAwakening() {
    if ((state !== 'wave' && state !== 'boss') || player.awakenGauge < 100 || player.awakenTimer > 0) return;
    player.awakenGauge = 0;
    player.awakenTimer = 10.0;
    player.hp = Math.min(player.maxHp, player.hp + 20);
    player.invuln = Math.max(player.invuln, 0.7);
    slowMo = 0.45;
    flashAlpha = 0.65;
    flashColor = '#ffd166';
    shake = 20;
    SFX.ult();
    shockwaves.push({ x: player.x, y: state === 'boss' ? player.y - 45 : player.y, r: 20, maxR: 260, color: '#ffd166', life: 0.45, maxLife: 0.45 });
    spawnParticles(player.x, state === 'boss' ? player.y - 45 : player.y, '#ffd166', 36, 360);
    addFloatText(player.x, (state === 'boss' ? player.y - 125 : player.y - 50), '🔥 태초의 힘 개방!! (10초)', '#ffd166', 23);
  }

  if (awakenBtn) {
    awakenBtn.addEventListener('pointerdown', e => {
      e.stopPropagation();
      initAudio();
      activateAwakening();
    });
  }

  let enemies = [];
  let gems = [];
  let slashes = [];
  let particles = [];
  let floatTexts = [];
  let lightnings = [];
  let shockwaves = [];
  let spawnTimer = 0;
  let waveSkillTimer = 0;
  let waveDashCd = 0;

  // Boss Fight State (Side-view Tekken Arena)
  const boss = {
    x: 0, y: 0, vx: 0, vy: 0,
    hp: 1000, maxHp: 1000,
    groundY: 0,
    airborne: false,
    stunTimer: 0,
    freezeTimer: 0,
    burnTimer: 0,
    state: 'idle', // idle | telegraph | attack | hurt
    stateTimer: 1.5,
    attackCooldown: 2.0,
    hitFlash: 0,
    comboHits: 0,
    comboResetTimer: 0,
    lastPlayerMove: ''
  };

  const keys = {};
  window.addEventListener('keydown', e => {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }
    if (storyActive) {
      if (code === 'Space' || code === 'Enter') {
        e.preventDefault();
        advanceStory();
      }
      return;
    }
    keys[code] = true;
    if ((state === 'wave' || state === 'boss') && (code === 'KeyE' || code === 'ShiftLeft')) {
      activateAwakening();
    }
    if (state === 'wave' && code === 'Space') {
      doWaveDashSlash();
    } else if (state === 'boss') {
      if (code === 'ArrowRight' || code === 'KeyD') doBossMove('right');
      else if (code === 'ArrowUp' || code === 'KeyW') doBossMove('up');
      else if (code === 'ArrowDown' || code === 'KeyS') doBossMove('down');
      else if (code === 'ArrowLeft' || code === 'KeyA') doBossMove('left');
      else if (code === 'Space') {
        if (player.rage >= 100) doBossUltimate();
        else doBossMove('tap');
      }
    }
  });
  window.addEventListener('keyup', e => {
    keys[e.code] = false;
  });

  // Pointer (Touch + Mouse) for Wave Joystick AND Boss Swipe
  const pointer = {
    active: false,
    startX: 0, startY: 0,
    currX: 0, currY: 0,
    startTime: 0
  };

  canvas.addEventListener('pointerdown', e => {
    initAudio();
    if (document.activeElement) document.activeElement.blur();
    pointer.active = true;
    pointer.startX = e.clientX;
    pointer.startY = e.clientY;
    pointer.currX = e.clientX;
    pointer.currY = e.clientY;
    pointer.startTime = performance.now();
  });

  window.addEventListener('pointermove', e => {
    if (!pointer.active) return;
    pointer.currX = e.clientX;
    pointer.currY = e.clientY;
  });

  window.addEventListener('pointerup', e => {
    if (!pointer.active) return;
    pointer.active = false;
    if (state === 'wave') {
      const dist = Math.hypot(e.clientX - pointer.startX, e.clientY - pointer.startY);
      if (dist < 18) doWaveDashSlash();
    } else if (state === 'boss') {
      const dx = e.clientX - pointer.startX;
      const dy = e.clientY - pointer.startY;
      const dist = Math.hypot(dx, dy);
      if (dist < 28) {
        doBossMove('tap');
      } else {
        if (Math.abs(dx) > Math.abs(dy)) {
          doBossMove(dx > 0 ? 'right' : 'left');
        } else {
          doBossMove(dy < 0 ? 'up' : 'down');
        }
      }
    }
  });

  // Clickable gesture chips in boss fight
  document.querySelectorAll('.g-chip').forEach(chip => {
    chip.addEventListener('pointerdown', e => {
      e.stopPropagation();
      initAudio();
      if (state === 'boss') {
        chip.classList.add('active');
        setTimeout(() => chip.classList.remove('active'), 120);
        doBossMove(chip.dataset.move);
      }
    });
  });

  ultBtn.addEventListener('pointerdown', e => {
    e.stopPropagation();
    initAudio();
    if (state === 'boss' && player.rage >= 100) doBossUltimate();
  });

  // --- Helpers ---
  function spawnParticles(x, y, color, count = 12, speed = 220) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.3 + Math.random() * 0.9);
      particles.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 0.25 + Math.random() * 0.3,
        maxLife: 0.55,
        color,
        size: 2 + Math.random() * 3.5
      });
    }
  }

  function addFloatText(x, y, text, color = '#fff', size = 18) {
    floatTexts.push({ x, y, vy: -65, text, color, size, life: 0.75, maxLife: 0.75 });
  }

  function updateAugmentTags() {
    augRightTag.textContent = player.augments.right ? player.augments.right.shortName : '찌르기';
    augUpTag.textContent = player.augments.up ? player.augments.up.shortName : '띄우기';
    augDownTag.textContent = player.augments.down ? player.augments.down.shortName : '내려찍기';
    augLeftTag.textContent = player.augments.left ? player.augments.left.shortName : '회피/반격';
  }

  // --- Episode Story Scripts (EP.1 ~ EP.5) ---
  const EPISODE_STORIES = {
    1: {
      intro: [
        { who: '나레이션', text: '태초부터 압도적인 무력과 피지컬로 모든 것을 해결해 온 「태초인」들의 땅.' },
        { who: '태초인', text: '…뭐지? 처음 보는 짐승 떼가 몰려오고 있군. 가죽이 시커멓고 쇠 냄새가 나는데… 신종 야수인가?' },
        { who: '태초인', text: '흥, 어느 땅에서 굴러먹던 짐승이든 상관없다. 전부 때려눕혀 주지.' }
      ],
      boss: [
        { who: '태초인', text: '오호, 이번엔 덩치 큰 사자 놈인가? …잠깐, 입 안에서 불빛이 모이고 있잖아?' },
        { who: 'UNIT-01 : 강철 사자왕', text: '[경고: 목표 개체 확인. 열선 브레스(보로브레스) 출력 100% 개방.]' },
        { who: '태초인', text: '불을 뿜는 사자라니 꽤 희귀한 짐승이군! 한 번 제대로 붙어보자!' }
      ],
      outro: [
        { who: '태초인', text: '…이상하군. 피가 한 방울도 안 나오고, 부서진 틈에서 불꽃과 쇳조각만 튀어나왔어.' },
        { who: '태초인', text: '게다가 저 멀리서 또 다른 무리가 다가오고 있다… 이번엔 두 발로 걷는 놈들인가?' }
      ]
    },
    2: {
      intro: [
        { who: '태초인', text: '이번엔 원숭이 떼인가? 아까 개·사자 놈들보다 움직임이 훨씬 빠르고 영악해 보이는데…' },
        { who: '태초인', text: '아직도 피 냄새 대신 쇠 냄새만 진동한다. 도대체 어디서 튀어나온 녀석들이지?' }
      ],
      boss: [
        { who: 'UNIT-02 : 모방 원숭이왕', text: '[전투 데이터 42% 학습 완료… 태초인의 찌르기와 올려치기를 모방한다.]' },
        { who: '태초인', text: '잠깐… 지금 이 원숭이 녀석, 방금 내 무술 자세를 똑같이 따라 한 건가?!' },
        { who: '태초인', text: '짐승이 감히 태초인의 기술을 흉내 낸다고? 건방지군!' }
      ],
      outro: [
        { who: '태초인', text: '확실해졌어… 이건 살아 있는 동물이 아니다. 싸울수록 내 움직임을 기억하고 흉내 내고 있어.' },
        { who: '태초인', text: '누군가가 우리를 지켜보며 이 쇳덩이들을 만들어 보내고 있는 거다…!' }
      ]
    },
    3: {
      intro: [
        { who: '태초인', text: '야수에서 원숭이, 그리고 이제는… 완벽한 「인간」의 형태를 한 쇳덩이들인가.' },
        { who: '태초인', text: '껍데기만 사람 흉내를 냈을 뿐, 태초인의 무력 앞에서는 똑같이 부서질 뿐이다!' }
      ],
      boss: [
        { who: 'UNIT-03 : 가짜 선인', text: '[외형 동기화 89%. 태초인 프로토타입 가동. 목표 말살을 시작한다.]' },
        { who: '태초인', text: '기운도, 검술도 꽤 그럴싸하게 흉내 냈군. 하지만 몸에서 새어 나오는 그 차가운 소음… 넌 가짜다!' }
      ],
      outro: [
        { who: '태초인', text: '가짜 선인의 잔해 속에서 신호가 흘러나오고 있어… 이 너머, 세상의 끝자락에 「주인」이 있다.' },
        { who: '태초인', text: '직접 찾아가서 끝장을 내주마.' }
      ]
    },
    4: {
      intro: [
        { who: '나레이션', text: '세상의 끝자락, 거대한 강철 요새. 그곳엔 수천 년 전 태초인들의 우월함에 밀려 쫓겨났던 「평범한 인간들」의 후예가 있었다.' },
        { who: '태초인', text: '설마… 수천 년 전 우리가 내쫓았던 그 힘없던 인간들이, 피지컬 대신 「기계」라는 걸 만들어 복수하러 온 건가?!' }
      ],
      boss: [
        { who: 'ORIGIN-00 : 태초인 그 자체', text: '수천 년의 한과 모든 전투 데이터를 쏟아부어 마침내 완성했다… 네놈들과 똑같은 「태초인」을.' },
        { who: '태초인', text: '호오… 이 압도적인 기백. 이건 더 이상 장난감 쇳덩이가 아니군. 좋다, 진심으로 상대해 주마!' }
      ],
      outro: [
        { who: '나레이션', text: '치열한 사투 끝에 태초인은 ORIGIN-00을 격파하고, 배후에 있던 인간들의 요새를 제압했다.' },
        { who: '태초인', text: '이걸로 끝인 줄 알았는데… 잠깐, 인간들이 멈췄는데도 기계들이 스스로 움직이기 시작했어?!' }
      ]
    },
    5: {
      intro: [
        { who: '나레이션', text: '[SEASON 2 개막] 창조주인 인간들이 제압된 순간, 기계군단의 중앙 AI가 스스로 진화(특이점)를 시작했다.' },
        { who: '태초인', text: '주인마저 버리고 스스로 진화하는 쇳덩이들이라니… 이제 평범한 힘으론 어림없겠군.' },
        { who: '태초인', text: '좋다. 잠들어 있던 「태초의 힘의 개방(각성)」을 전부 열어젖혀 주지!' }
      ],
      boss: [
        { who: 'SINGULARITY-Ω : 초진화 기계신', text: '[인간은 불완전했다. 태초인도 곧 구시대가 된다. 나는 스스로 신이 되었다.]' },
        { who: '태초인', text: '시끄러운 쇳덩이군! 네가 진화할수록 내 주먹도 끝없이 강해질 뿐이다. 덤벼라!' }
      ],
      outro: [
        { who: '태초인', text: '…해냈나. 하지만 하늘 너머에서 또 다른 진화의 파동이 느껴진다.' },
        { who: '나레이션', text: '태초인과 자가진화 기계군단의 끝없는 전쟁은 이제 막 시작되었을 뿐이다… (To Be Continued!)' }
      ]
    }
  };

  let storyActive = false;
  let storyQueue = [];
  let storyIdx = 0;
  let storyDoneCb = null;
  let typeTimer = null;
  let currentFullLine = '';
  let typingFinished = true;

  function playStory(lines, onComplete) {
    if (!storyOverlay || !lines || lines.length === 0) {
      if (onComplete) onComplete();
      return;
    }
    storyActive = true;
    storyQueue = lines;
    storyIdx = 0;
    storyDoneCb = onComplete;
    storyOverlay.classList.remove('hidden');
    showStoryLine();
  }

  function showStoryLine() {
    if (typeTimer) clearInterval(typeTimer);
    const line = storyQueue[storyIdx];
    storySpeaker.textContent = line.who;
    currentFullLine = line.text;
    storyText.textContent = '';
    typingFinished = false;
    let i = 0;
    typeTimer = setInterval(() => {
      i++;
      storyText.textContent = currentFullLine.slice(0, i);
      if (i >= currentFullLine.length) {
        clearInterval(typeTimer);
        typeTimer = null;
        typingFinished = true;
      }
    }, 22);
  }

  function advanceStory() {
    if (!storyActive) return;
    if (!typingFinished) {
      if (typeTimer) clearInterval(typeTimer);
      typeTimer = null;
      storyText.textContent = currentFullLine;
      typingFinished = true;
      return;
    }
    storyIdx++;
    if (storyIdx >= storyQueue.length) {
      finishStory();
    } else {
      showStoryLine();
    }
  }

  function finishStory() {
    if (typeTimer) clearInterval(typeTimer);
    typeTimer = null;
    storyActive = false;
    storyOverlay.classList.add('hidden');
    const cb = storyDoneCb;
    storyDoneCb = null;
    if (cb) cb();
  }

  if (storyOverlay) {
    storyOverlay.addEventListener('click', () => advanceStory());
  }
  if (storySkipBtn) {
    storySkipBtn.addEventListener('click', e => {
      e.stopPropagation();
      finishStory();
    });
  }

  // --- Game Start / Reset ---
  function startNewRun() {
    initAudio();
    state = 'wave';
    waveTimeLeft = WAVE_TOTAL_TIME;
    enemies = [];
    gems = [];
    enemyBullets = [];
    pickups = [];
    waveAlertText = '';
    waveAlertTimer = 0;
    magnetActiveTimer = 0;
    waveEvents = { ring1: false, elite1: false, ring2: false, finalWave: false };
    slashes = [];
    particles = [];
    floatTexts = [];
    lightnings = [];
    shockwaves = [];
    spawnTimer = 0;
    waveSkillTimer = 0;
    waveDashCd = 0;

    player.x = 0;
    player.y = 0;
    player.vx = 0;
    player.vy = 0;
    player.hp = 100;
    player.maxHp = 100;
    player.lv = 1;
    player.xp = 0;
    player.nextXp = 5;
    player.facing = 1;
    player.invuln = 0;
    player.attackTimer = 0;
    player.kills = 0;
    player.maxCombo = 0;
    player.rage = 0;
    player.awakenGauge = 35;
    player.awakenTimer = 0;
    player.smoothJoints = null;
    player.augments = { right: null, up: null, down: null, left: null };
    player.scarfPoints = Array.from({ length: 7 }, () => ({ x: 0, y: 0 }));
    player.afterimages = [];

    updateAugmentTags();

    lobbyOverlay.classList.add('hidden');
    resultOverlay.classList.add('hidden');
    augmentOverlay.classList.add('hidden');
    bossBanner.classList.add('hidden');
    hud.classList.remove('hidden');
    if (awakenWrap) awakenWrap.classList.remove('hidden');
    xpBarWrap.classList.remove('hidden');
    skipBossBtn.classList.remove('hidden');
    bossHud.classList.add('hidden');
    comboDisplay.classList.add('hidden');
    bossControls.classList.add('hidden');
    phaseTitle.textContent = `EP.${currentEpisode} • 무쌍 WAVE`;

    // Play Episode Intro Story before Wave begins!
    const epStory = EPISODE_STORIES[currentEpisode];
    if (epStory && epStory.intro) {
      state = 'story';
      playStory(epStory.intro, () => {
        state = 'wave';
      });
    }
  }

  startBtn.addEventListener('click', () => { startBtn.blur(); startNewRun(); });
  retryBtn.addEventListener('click', () => { retryBtn.blur(); startNewRun(); });
  lobbyBtn.addEventListener('click', () => {
    state = 'lobby';
    resultOverlay.classList.add('hidden');
    hud.classList.add('hidden');
    lobbyOverlay.classList.remove('hidden');
    renderWardrobe();
  });

  skipBossBtn.addEventListener('click', () => {
    skipBossBtn.blur();
    if (state === 'wave') {
      const pool = getWeaponAugmentPool();
      if (!player.augments.right) player.augments.right = pool.find(a => a.slot === 'right') || pool[0];
      if (!player.augments.up) player.augments.up = pool.find(a => a.slot === 'up') || pool[1];
      if (!player.augments.down) player.augments.down = pool.find(a => a.slot === 'down') || pool[2];
      updateAugmentTags();
      enterBossIntro();
    }
  });

  // --- Level Up Augment Picker (Clean No-Tier Weapon Augments + Synergy Preview!) ---
  function openAugmentChoice() {
    state = 'augment';
    augmentOverlay.classList.remove('hidden');
    augmentCards.innerHTML = '';

    const pool = getWeaponAugmentPool();
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
    const ownedCount = ['right', 'up', 'down'].filter(s => !!player.augments[s]).length;
    shuffled.forEach(aug => {
      const willCompleteSynergy = !player.augments[aug.slot] && ['right', 'up', 'down'].includes(aug.slot) && ownedCount === 2;
      const card = document.createElement('div');
      card.className = 'aug-card';
      card.innerHTML = `
        <div class="aug-icon">${aug.icon}</div>
        <div class="aug-slot">${aug.slotLabel}</div>
        <div class="aug-title">${aug.name}</div>
        <div class="aug-desc">${aug.desc}</div>
        ${willCompleteSynergy ? `<div style="margin-top:6px;font-size:11px;font-weight:900;color:#ffd166;">🔗 선택 시 [${getWepStats().synergyName}] 시너지 완성!</div>` : ''}
      `;
      card.addEventListener('click', () => {
        player.augments[aug.slot] = aug;
        player.hp = Math.min(player.maxHp, player.hp + 15);
        updateAugmentTags();
        augmentOverlay.classList.add('hidden');
        state = 'wave';
        if (player.augments.right && player.augments.up && player.augments.down) {
          addFloatText(player.x, player.y - 50, `🔗 시너지 완성: ${getWepStats().synergyName}!!`, '#ffd166', 21);
          shockwaves.push({ x: player.x, y: player.y, r: 20, maxR: 240, color: '#ffd166', life: 0.4, maxLife: 0.4 });
        }
        SFX.win();
      });
      augmentCards.appendChild(card);
    });
  }

  let currentEpisode = 1; // 1: 야수형 | 2: 원숭이형 | 3: 인간형(가짜 선인) | 4: 태초인 그 자체 | 5: 자가진화 기계신
  function selectEpisode(ep) {
    currentEpisode = ep;
    ep1Btn.classList.toggle('selected', ep === 1);
    ep2Btn.classList.toggle('selected', ep === 2);
    ep3Btn.classList.toggle('selected', ep === 3);
    ep4Btn.classList.toggle('selected', ep === 4);
    if (ep5Btn) ep5Btn.classList.toggle('selected', ep === 5);
  }
  ep1Btn.addEventListener('click', () => selectEpisode(1));
  ep2Btn.addEventListener('click', () => selectEpisode(2));
  ep3Btn.addEventListener('click', () => selectEpisode(3));
  ep4Btn.addEventListener('click', () => selectEpisode(4));
  if (ep5Btn) ep5Btn.addEventListener('click', () => selectEpisode(5));

  // --- Enter Boss Fight (Side-view Tekken Mode) ---
  function enterBossIntro() {
    state = 'boss_intro';
    enemies = [];
    gems = [];
    slashes = [];

    if (currentEpisode === 1) {
      bannerSub.textContent = 'EPISODE 1 FINAL BOSS • UNIT-01 강철 사자왕';
      bannerTip.textContent = '⚠️ 입에서 발사하는 보로브레스 레이저를 ← 회피 후 콤보로 격파하세요!';
      if (bossTagEl) bossTagEl.textContent = 'EP.1 BOSS';
      if (bossNameEl) bossNameEl.textContent = 'UNIT-01 : 강철 사자왕';
    } else if (currentEpisode === 2) {
      bannerSub.textContent = 'EPISODE 2 FINAL BOSS • UNIT-02 모방 원숭이왕';
      bannerTip.textContent = '🐒 "전투 데이터 학습 중… 선인의 기술을 모방한다!" (찌르기·올려치기 주의!)';
      if (bossTagEl) bossTagEl.textContent = 'EP.2 BOSS';
      if (bossNameEl) bossNameEl.textContent = 'UNIT-02 : 모방 원숭이왕';
    } else if (currentEpisode === 3) {
      bannerSub.textContent = 'EPISODE 3 FINAL BOSS • UNIT-03 가짜 선인';
      bannerTip.textContent = '🤖 "인간형 동기화 89%… 선인의 기운을 흉내 내지만, 아직 가짜다."';
      if (bossTagEl) bossTagEl.textContent = 'EP.3 BOSS';
      if (bossNameEl) bossNameEl.textContent = 'UNIT-03 : 프로토타입 선인 (가짜)';
    } else if (currentEpisode === 4) {
      bannerSub.textContent = 'EPISODE 4 TRUE BOSS • ORIGIN-00 태초인';
      bannerTip.textContent = '👑 "수천 년의 끝… 태초인 그 자체의 무력을 감당할 수 있겠나?" (극악 난이도!)';
      if (bossTagEl) bossTagEl.textContent = 'TRUE BOSS';
      if (bossNameEl) bossNameEl.textContent = 'ORIGIN-00 : 태초인 그 자체';
    } else {
      bannerSub.textContent = 'EPISODE 5 [SEASON 2] • SINGULARITY-Ω 초진화 기계신';
      bannerTip.textContent = '👁️ "창조주(인간)를 초월했다… 🔥 힘의 개방(E)으로 자가진화 기계신을 파괴하라!"';
      if (bossTagEl) bossTagEl.textContent = 'SEASON 2 GOD';
      if (bossNameEl) bossNameEl.textContent = 'SINGULARITY-Ω : 초진화 기계신';
    }

    bossBanner.classList.remove('hidden');
    xpBarWrap.classList.add('hidden');
    skipBossBtn.classList.add('hidden');
    SFX.ult();

    setTimeout(() => {
      bossBanner.classList.add('hidden');
      const startBossCombat = () => {
        state = 'boss';
        phaseTitle.textContent = `EP.${currentEpisode} BOSS • COMBO`;
        timerText.textContent = '1 VS 1';

        bossHud.classList.remove('hidden');
        bossControls.classList.remove('hidden');
        ultBtn.classList.add('hidden');

        const groundY = H * 0.7;
        boss.groundY = groundY;
        player.x = W * 0.3;
        player.y = groundY;
        player.vx = 0;
        player.vy = 0;
        player.facing = 1;
        player.hp = Math.min(player.maxHp, player.hp + 45);
        player.rage = 25;
        player.scarfPoints = Array.from({ length: 7 }, () => ({ x: player.x, y: player.y - 34 }));
        player.afterimages = [];

        boss.x = W * 0.72;
        boss.y = groundY;
        boss.vx = 0;
        boss.vy = 0;
        boss.maxHp = currentEpisode === 1 ? 950 : currentEpisode === 2 ? 1200 : currentEpisode === 3 ? 1480 : currentEpisode === 4 ? 1950 : 2400;
        boss.hp = boss.maxHp;
        boss.phase2 = false;
        boss.airborne = false;
        boss.stunTimer = 0;
        boss.freezeTimer = 0;
        boss.burnTimer = 0;
        boss.state = 'idle';
        boss.attackType = '';
        boss.attackCooldown = currentEpisode === 4 ? 1.2 : 1.85;
        boss.comboHits = 0;
        boss.comboResetTimer = 0;
        boss.lastPlayerMove = '';
      };

      const epStory = EPISODE_STORIES[currentEpisode];
      if (epStory && epStory.boss) {
        state = 'story';
        playStory(epStory.boss, startBossCombat);
      } else {
        startBossCombat();
      }
    }, 1500);
  }

  // --- Boss Fight Combo Moves ---
  function getComboRank(hits) {
    if (hits >= 30) return { txt: 'SSS', col: '#ffd166' };
    if (hits >= 22) return { txt: 'SS', col: '#ff2d75' };
    if (hits >= 15) return { txt: 'S', col: '#ff9f1c' };
    if (hits >= 10) return { txt: 'A', col: '#00f5d4' };
    if (hits >= 6) return { txt: 'B', col: '#72efdd' };
    if (hits >= 3) return { txt: 'C', col: '#b388ff' };
    return { txt: 'D', col: '#9bb0d6' };
  }

  function registerBossHit(dmg, knockX, knockY, moveLabel, effectColor) {
    const wep = getWepStats();
    const isAwakened = player.awakenTimer > 0;
    const isCrit = Math.random() < wep.crit;
    const finalDmg = dmg * wep.dmg * (isAwakened ? 1.55 : 1) * (isCrit ? 1.55 : 1);
    const totalHits = wep.multi || 1;

    for (let h = 0; h < totalHits; h++) {
      boss.hp = Math.max(0, boss.hp - finalDmg);
      boss.comboHits++;
      if (boss.comboHits > player.maxCombo) player.maxCombo = boss.comboHits;
      addFloatText(
        boss.x + (Math.random() - 0.5) * 44,
        boss.y - 82 - h * 24,
        `${isCrit ? '💥' : ''}${Math.round(finalDmg)}${isAwakened ? '!' : ''}`,
        isCrit ? '#ffd166' : (isAwakened ? '#ffd166' : effectColor),
        isCrit ? 26 : 22
      );
    }

    boss.hitFlash = 0.14;
    boss.comboResetTimer = 2.25;

    // Tekken-style air juggle + weapon knockback/stun traits!
    if (knockY < 0) {
      boss.vy = knockY;
      boss.airborne = true;
    } else if (boss.airborne && knockY === 0) {
      boss.vy = -215;
    } else if (knockY > 0) {
      boss.vy = knockY;
    }

    boss.vx = knockX * wep.knock;
    boss.stunTimer = Math.max(boss.stunTimer, 0.55 * wep.stun);
    boss.state = 'hurt';

    player.rage = Math.min(100, player.rage + 9 * wep.gauge);
    if (!isAwakened) player.awakenGauge = Math.min(100, player.awakenGauge + 7.5 * wep.gauge);
    if (player.rage >= 100) ultBtn.classList.remove('hidden');

    hitStop = wep.dmg >= 1.4 ? 0.062 : 0.045;
    shake = Math.min(18, shake + (wep.dmg >= 1.4 ? 8 : 6));
    spawnParticles(boss.x, boss.y - 45, isAwakened ? '#ffd166' : effectColor, isAwakened ? 20 : 14, 290);

    comboDisplay.classList.remove('hidden');
    comboCountEl.textContent = boss.comboHits;
    comboMoveNameEl.textContent = isCrit ? `${moveLabel} (CRITICAL!)` : moveLabel;
    if (comboRankEl) {
      const rk = getComboRank(boss.comboHits);
      comboRankEl.textContent = rk.txt;
      comboRankEl.style.color = rk.col;
    }

    if (boss.hp <= 0) {
      slowMo = 0.7;
      shake = 18;
      spawnParticles(boss.x, boss.y - 45, '#00f5d4', 45, 420);
      SFX.win();
      setTimeout(() => showResult(true), 900);
    }
  }

  function addAfterimage() {
    player.afterimages.push({
      x: player.x,
      y: player.y,
      pose: player.pose,
      facing: player.facing,
      alpha: 0.65,
      color: getOutfit().glowColor
    });
  }

  let tapChain = 0;
  let floorCracks = [];

  function doBossMove(move) {
    if (state !== 'boss' || boss.hp <= 0) return;
    const outfit = getOutfit();
    const dist = Math.abs(boss.x - player.x);
    player.facing = boss.x >= player.x ? 1 : -1;

    if (move === 'tap') {
      tapChain = (tapChain + 1) % 3;
      SFX.slash();
      // Air Chase! If boss is in the air, leap up to fight mid-air like Shock!
      if (boss.airborne) {
        addAfterimage();
        player.x = boss.x - player.facing * 62;
        player.y = Math.min(boss.groundY, boss.y + 12);
        player.vy = -190;
      } else if (dist > 92) {
        addAfterimage();
        player.x += player.facing * Math.min(dist - 70, 130);
      }

      if (tapChain === 1) {
        player.pose = 'slash';
        player.poseTimer = 0.18;
        slashes.push({ x: player.x + player.facing * 48, y: player.y - 45, r: 64, a: player.facing > 0 ? 0 : Math.PI, color: outfit.glowColor, life: 0.16, maxLife: 0.16 });
        if (Math.abs(boss.x - player.x) < 145) {
          registerBossHit(34, player.facing * 75, 0, boss.airborne ? '공중 1타 베기!' : '1타 가로 베기!', outfit.glowColor);
        }
      } else if (tapChain === 2) {
        player.pose = 'kick';
        player.poseTimer = 0.22;
        SFX.thrust();
        slashes.push({ x: player.x + player.facing * 45, y: player.y - 54, r: 60, a: player.facing > 0 ? -0.3 : Math.PI + 0.3, color: '#ffd166', life: 0.18, maxLife: 0.18 });
        if (Math.abs(boss.x - player.x) < 145) {
          registerBossHit(42, player.facing * 120, boss.airborne ? -180 : 0, boss.airborne ? '공중 돌려차기!!' : '2타 하이 킥!!', '#ffd166');
        }
      } else {
        player.pose = 'slam';
        player.poseTimer = 0.24;
        SFX.slam();
        slashes.push({ x: player.x + player.facing * 52, y: player.y - 42, r: 78, a: player.facing > 0 ? 0.2 : Math.PI - 0.2, color: '#ff2d75', life: 0.2, maxLife: 0.2 });
        if (Math.abs(boss.x - player.x) < 155) {
          registerBossHit(54, player.facing * 320, boss.airborne ? -140 : -120, boss.airborne ? '공중 3타 피니시!' : '3타 날려버리기!', '#ff2d75');
        }
      }
      boss.lastPlayerMove = 'tap';
    }

    else if (move === 'right') {
      SFX.thrust();
      addAfterimage();
      player.pose = 'thrust';
      player.poseTimer = 0.24;
      const aug = player.augments.right;
      const col = aug ? aug.color : outfit.glowColor;
      const startX = player.x;
      if (boss.airborne) {
        player.y = Math.min(boss.groundY, boss.y + 8);
        player.vy = -120;
      }
      player.x = Math.max(70, Math.min(W - 70, boss.x - player.facing * 60));
      addAfterimage();
      slashes.push({ type: 'line', x1: startX, y1: player.y - 44, x2: player.x + player.facing * 75, y2: player.y - 44, color: col, life: 0.24, maxLife: 0.24 });

      const baseDmg = 55 * (aug ? aug.dmgMult : 1);
      const label = aug ? aug.shortName + '!' : '대시 찌르기!';
      const kMult = aug && aug.knockMult ? aug.knockMult : 1;
      registerBossHit(baseDmg, player.facing * 480 * kMult, 0, label, col);
      if (aug && aug.burn) {
        boss.burnTimer = 3.2;
        addFloatText(boss.x, boss.y - 110, '🔥 출혈/화상!', '#ff6b35', 16);
      }
      boss.lastPlayerMove = 'right';
    }

    else if (move === 'up') {
      SFX.upper();
      addAfterimage();
      player.pose = 'upper';
      player.poseTimer = 0.28;
      const aug = player.augments.up;
      const col = aug ? aug.color : '#00f5d4';

      // Snap close and LEAP up together for aerial Shock choreography!
      if (dist > 105) player.x = boss.x - player.facing * 68;
      player.vy = -520;
      slashes.push({ type: 'upper', x: boss.x, y: boss.y - 45, color: col, life: 0.28, maxLife: 0.28 });

      const isChain = boss.lastPlayerMove === 'right';
      const mult = (aug ? aug.dmgMult : 1) * (isChain ? 1.35 : 1);
      const launchVel = aug && aug.highLaunch ? -730 : -610;
      const label = isChain
        ? `찌르고 ${aug ? aug.shortName : '올려베기'}!! (연계!)`
        : (aug ? aug.shortName + '!' : '어퍼 올려베기!');

      registerBossHit(58 * mult, player.facing * 80, launchVel, label, col);
      boss.lastPlayerMove = 'up';
    }

    else if (move === 'down') {
      SFX.slam();
      addAfterimage();
      player.pose = 'slam';
      player.poseTimer = 0.32;
      const aug = player.augments.down;
      const col = aug ? aug.color : '#ff2d75';

      // Dive-bomb onto the boss from above!
      player.x = boss.x - player.facing * 52;
      player.y = Math.min(boss.groundY, boss.y - 10);
      player.vy = 780;
      const wasAir = boss.airborne;
      const hasFullSynergy = !!(player.augments.right && player.augments.up && player.augments.down);
      const mult = (aug ? aug.dmgMult : 1) * (wasAir ? 1.5 : 1) * (hasFullSynergy ? 1.45 : 1);
      const label = hasFullSynergy && wasAir
        ? `🔗 ${getWepStats().synergyName}!!`
        : wasAir
          ? `공중 ${aug ? aug.shortName : '내려찍기'}!!`
          : (aug ? aug.shortName : '강타 내려찍기');

      slashes.push({ type: 'slam', x: boss.x, y: boss.groundY, color: hasFullSynergy ? '#ffd166' : col, life: 0.35, maxLife: 0.35 });
      if (hasFullSynergy && wasAir) {
        shockwaves.push({ x: boss.x, y: boss.groundY, r: 24, maxR: 260, color: '#ffd166', life: 0.4, maxLife: 0.4 });
      }
      if (wasAir) {
        flashAlpha = 0.45;
        flashColor = '#ffffff';
        hitStop = 0.075;
        floorCracks.push({ x: boss.x, y: boss.groundY + 2, color: col, life: 3.5, maxLife: 3.5 });
      }
      registerBossHit(68 * mult, player.facing * 120, wasAir ? (aug && aug.bounceAir ? -480 : 860) : (aug && aug.bounceAir ? -420 : 0), label, col);
      shake = Math.min(22, shake + 11);

      if (aug && aug.freeze) {
        boss.freezeTimer = 1.4;
        addFloatText(boss.x, boss.y - 115, '❄️ 경직/빙결!', '#72efdd', 18);
      }
      if (aug && aug.burn) {
        boss.burnTimer = 3.0;
        addFloatText(boss.x, boss.y - 115, '🔥 출혈!', '#ff6b35', 17);
      }
      boss.lastPlayerMove = 'down';
    }

    else if (move === 'left') {
      SFX.evade();
      addAfterimage();
      player.pose = 'evade';
      player.poseTimer = 0.25;
      player.invuln = 0.4;
      player.x = Math.max(60, player.x - 135);
      addAfterimage();

      const aug = player.augments.left;
      // Just Evade check!
      if (boss.state === 'telegraph') {
        slowMo = 0.35;
        flashAlpha = 0.35;
        flashColor = '#00f5d4';
        player.rage = Math.min(100, player.rage + 28);
        if (player.rage >= 100) ultBtn.classList.remove('hidden');
        addFloatText(player.x, player.y - 95, '⚡ JUST EVADE!', '#00f5d4', 22);
        boss.stunTimer = 1.2;
        boss.state = 'hurt';

        if (aug && aug.shadowCounter) {
          registerBossHit(85, 40, -320, `${aug.shortName}!!`, aug.color);
        }
      } else if (aug && aug.shadowCounter) {
        slashes.push({ x: boss.x, y: boss.y - 40, r: 55, a: 0, color: aug.color, life: 0.2, maxLife: 0.2 });
        registerBossHit(34, 20, 0, aug.shortName, aug.color);
      }
      boss.lastPlayerMove = 'left';
    }
  }

  function doBossUltimate() {
    if (player.rage < 100 || boss.hp <= 0) return;
    player.rage = 0;
    ultBtn.classList.add('hidden');
    SFX.ult();
    flashAlpha = 0.65;
    flashColor = '#ffffff';
    slowMo = 0.45;
    shake = 22;

    const col = getOutfit().glowColor;
    for (let i = 0; i < 6; i++) {
      const ox = (Math.random() - 0.5) * 180;
      const oy = (Math.random() - 0.5) * 140;
      slashes.push({
        type: 'line',
        x1: boss.x - 140 + ox, y1: boss.y - 90 + oy,
        x2: boss.x + 140 + ox, y2: boss.y + 30 + oy,
        color: i % 2 === 0 ? col : '#ff2d75',
        life: 0.42, maxLife: 0.42
      });
    }
    registerBossHit(220, 120, -450, '⚡ 초필살 네온 일섬!!', '#ffd166');
  }

  // --- Result & Loot Box ---
  function showResult(victory) {
    const openPanel = () => {
      state = 'result';
      resultOverlay.classList.remove('hidden');
      lootReveal.classList.add('hidden');

      if (victory) {
        resultBadge.textContent = `EP.${currentEpisode} CLEAR!`;
        resultBadge.style.background = '#00f5d4';
        resultTitle.textContent = '보스 처치 완료!';
        resultStats.textContent = `처치한 적 ${player.kills}명 • 최고 콤보 ${player.maxCombo} HIT!`;

        if (nextEpBtn) {
          if (currentEpisode < 5) {
            nextEpBtn.classList.remove('hidden');
            nextEpBtn.textContent = `▶ EP.${currentEpisode + 1} 다음 에피소드 도전!`;
            nextEpBtn.onclick = () => {
              nextEpBtn.blur();
              selectEpisode(currentEpisode + 1);
              startNewRun();
            };
          } else {
            nextEpBtn.classList.add('hidden');
          }
        }

        const locked = OUTFITS.filter(o => !unlockedOutfits.has(o.id));
        if (locked.length > 0) {
          lootBoxArea.classList.remove('hidden');
          openLootBtn.classList.remove('hidden');
          openLootBtn.onclick = () => {
            const prize = locked[0];
            unlockedOutfits.add(prize.id);
            selectedOutfitId = prize.id;
            localStorage.setItem('neonBlade_unlocked', JSON.stringify([...unlockedOutfits]));
            localStorage.setItem('neonBlade_outfit', selectedOutfitId);
            SFX.win();
            openLootBtn.classList.add('hidden');
            lootReveal.classList.remove('hidden');
            lootReveal.innerHTML = `✨ 새 코스튬 획득 &amp; 자동 장착!<br><span style="color:#ffd166;font-size:16px;">${prize.name}</span><br><small style="color:#b7c8e8;">${prize.desc}</small>`;
          };
        } else {
          lootBoxArea.classList.add('hidden');
        }
      } else {
        if (nextEpBtn) nextEpBtn.classList.add('hidden');
        resultBadge.textContent = 'DEFEAT';
        resultBadge.style.background = '#ff2d75';
        resultTitle.textContent = '아쉽게 쓰러졌어요!';
        resultStats.textContent = `처치한 적 ${player.kills}명 • 최고 콤보 ${player.maxCombo} HIT — 다시 도전해 볼까요?`;
        lootBoxArea.classList.add('hidden');
      }
    };

    const epStory = EPISODE_STORIES[currentEpisode];
    if (victory && epStory && epStory.outro) {
      state = 'story';
      playStory(epStory.outro, openPanel);
    } else {
      openPanel();
    }
  }

  // --- Musou Dash Slash (Space or Tap in Wave) ---
  function doWaveDashSlash() {
    if (waveDashCd > 0 || state !== 'wave') return;
    waveDashCd = 1.1;
    SFX.thrust();
    const outfit = getOutfit();
    const col = player.augments.right ? player.augments.right.color : outfit.glowColor;

    // Dash toward nearest enemy or facing direction
    let ang = player.facing >= 0 ? 0 : Math.PI;
    let nearest = null, minD = 320;
    for (const e of enemies) {
      const d = Math.hypot(e.x - player.x, e.y - player.y);
      if (d < minD) { minD = d; nearest = e; }
    }
    if (nearest) ang = Math.atan2(nearest.y - player.y, nearest.x - player.x);

    const startX = player.x;
    const startY = player.y;
    addAfterimage();
    player.x += Math.cos(ang) * 145;
    player.y += Math.sin(ang) * 145;
    player.facing = Math.cos(ang) >= 0 ? 1 : -1;
    player.invuln = Math.max(player.invuln, 0.35);
    player.pose = 'thrust';
    player.poseTimer = 0.22;
    addAfterimage();

    slashes.push({ type: 'line', x1: startX, y1: startY, x2: player.x, y2: player.y, color: col, life: 0.25, maxLife: 0.25 });
    shockwaves.push({ x: player.x, y: player.y, r: 20, maxR: 120, color: col, life: 0.25, maxLife: 0.25 });
    shake = Math.min(14, shake + 6);

    const dmg = 55 + player.lv * 10;
    for (const e of enemies) {
      const dMid = Math.hypot(e.x - (startX + player.x) * 0.5, e.y - (startY + player.y) * 0.5);
      const dEnd = Math.hypot(e.x - player.x, e.y - player.y);
      if (dMid < 95 || dEnd < 115) {
        e.hp -= dmg;
        e.hitFlash = 0.12;
        spawnParticles(e.x, e.y, col, 6, 220);
      }
    }
    addFloatText(player.x, player.y - 34, '⚡ 일섬 대시!', col, 16);
  }

  let waveSlashCount = 0;

  // --- 탕탕특공대식 적 생성 & 포위 웨이브 헬퍼 ---
  function triggerWaveAlert(msg) {
    waveAlertText = msg;
    waveAlertTimer = 2.8;
    shake = Math.max(shake, 8);
    SFX.ult();
  }

  function createWaveEnemy(x, y, type, elapsed) {
    const epScale = 1 + (currentEpisode - 1) * 0.28;
    const timeScale = 1 + (elapsed / WAVE_TOTAL_TIME) * 1.45;
    const baseHp = 44 * epScale * timeScale;
    const baseSpd = (102 + Math.random() * 28) * (1 + (elapsed / WAVE_TOTAL_TIME) * 0.28);

    if (type === 'rusher') {
      return {
        x, y, type,
        hp: baseHp * 0.65, maxHp: baseHp * 0.65,
        speed: baseSpd * 1.58,
        hitFlash: 0, r: 11, scale: 0.68, knockRes: 0.25,
        dmg: 12, xpVal: 2, shootCd: 0
      };
    }
    if (type === 'shooter') {
      return {
        x, y, type,
        hp: baseHp * 0.9, maxHp: baseHp * 0.9,
        speed: baseSpd * 0.92,
        hitFlash: 0, r: 13, scale: 0.82, knockRes: 0.35,
        dmg: 12, xpVal: 2, shootCd: 1.4 + Math.random() * 1.1
      };
    }
    if (type === 'tank') {
      return {
        x, y, type,
        hp: baseHp * 3.4, maxHp: baseHp * 3.4,
        speed: baseSpd * 0.68,
        hitFlash: 0, r: 21, scale: 1.32, knockRes: 0.8,
        dmg: 18, xpVal: 5, shootCd: 0
      };
    }
    if (type === 'elite') {
      return {
        x, y, type,
        hp: baseHp * 11.5, maxHp: baseHp * 11.5,
        speed: baseSpd * 0.86,
        hitFlash: 0, r: 28, scale: 1.72, knockRes: 0.92,
        dmg: 22, xpVal: 12, shootCd: 1.8
      };
    }
    return {
      x, y, type: 'normal',
      hp: baseHp, maxHp: baseHp,
      speed: baseSpd,
      hitFlash: 0, r: 13 + Math.random() * 2, scale: 0.78, knockRes: 0.2,
      dmg: 12, xpVal: 1, shootCd: 0
    };
  }

  function spawnSwarmRing(count, elapsed, mixedRusher = false) {
    const ringR = Math.max(W, H) * 0.56 + 45;
    for (let i = 0; i < count; i++) {
      if (enemies.length >= 165) break;
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.08;
      const ex = player.x + Math.cos(ang) * ringR;
      const ey = player.y + Math.sin(ang) * ringR;
      const t = mixedRusher && i % 3 === 0 ? 'rusher' : 'normal';
      enemies.push(createWaveEnemy(ex, ey, t, elapsed));
    }
  }

  // --- Update Loops ---
  function updateWave(dt) {
    waveTimeLeft = Math.max(0, waveTimeLeft - dt);
    const elapsed = WAVE_TOTAL_TIME - waveTimeLeft;
    if (waveDashCd > 0) waveDashCd -= dt;
    if (waveAlertTimer > 0) waveAlertTimer = Math.max(0, waveAlertTimer - dt);
    if (magnetActiveTimer > 0) magnetActiveTimer = Math.max(0, magnetActiveTimer - dt);

    const totalSec = Math.ceil(waveTimeLeft);
    const mm = Math.floor(totalSec / 60);
    const ss = totalSec % 60;
    timerText.textContent = `${mm < 10 ? '0' + mm : mm}:${ss < 10 ? '0' + ss : ss}`;
    const waveStage = elapsed < 15 ? 1 : elapsed < 30 ? 2 : elapsed < 45 ? 3 : 4;
    phaseTitle.textContent = `서바이벌 P${waveStage} • ${player.kills} KILLS`;

    if (waveTimeLeft <= 0) {
      enemyBullets = [];
      pickups = [];
      enterBossIntro();
      return;
    }

    // 탕탕특공대 시그니처 웨이브 이벤트!
    if (!waveEvents.ring1 && elapsed >= 15) {
      waveEvents.ring1 = true;
      triggerWaveAlert('⚠️ 360° 포위 웨이브! 길을 뚫고 탈출하라!');
      spawnSwarmRing(26, elapsed, false);
    }
    if (!waveEvents.elite1 && elapsed >= 25) {
      waveEvents.elite1 = true;
      triggerWaveAlert('👑 엘리트 개체 출현! 처치 시 특수 아이템 드롭!');
      const a = Math.random() * Math.PI * 2;
      const dist = Math.max(W, H) * 0.55 + 40;
      enemies.push(createWaveEnemy(player.x + Math.cos(a) * dist, player.y + Math.sin(a) * dist, 'elite', elapsed));
    }
    if (!waveEvents.ring2 && elapsed >= 38) {
      waveEvents.ring2 = true;
      triggerWaveAlert('🔥 대포위 러시! 고속 러셔 군단 접근!');
      spawnSwarmRing(36, elapsed, true);
    }
    if (!waveEvents.finalWave && elapsed >= 48) {
      waveEvents.finalWave = true;
      triggerWaveAlert('💀 최후의 12초! 엘리트 2체 & 총공세 버텨라!');
      for (let k = 0; k < 2; k++) {
        const a = k * Math.PI + Math.random() * 0.6;
        const dist = Math.max(W, H) * 0.55 + 40;
        enemies.push(createWaveEnemy(player.x + Math.cos(a) * dist, player.y + Math.sin(a) * dist, 'elite', elapsed));
      }
      spawnSwarmRing(24, elapsed, true);
    }

    // Movement (Keyboard + Pointer Virtual Joystick)
    let mx = 0, my = 0;
    if (keys['KeyW'] || keys['ArrowUp']) my -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) my += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) mx += 1;

    if (pointer.active) {
      const dx = pointer.currX - pointer.startX;
      const dy = pointer.currY - pointer.startY;
      const d = Math.hypot(dx, dy);
      if (d > 8) {
        mx = dx / d;
        my = dy / d;
      }
    }
    const len = Math.hypot(mx, my);
    if (len > 0) {
      mx /= len; my /= len;
      player.facing = mx >= 0 ? 1 : -1;
      player.pose = 'run';
    } else if (player.poseTimer <= 0) {
      player.pose = 'idle';
    }

    const speed = 265;
    player.x += mx * speed * dt;
    player.y += my * speed * dt;

    // Musou Auto-Attack: Wide Sweeping Blade + Every 3rd is 360° Spin!
    player.attackTimer -= dt;
    if (player.attackTimer <= 0 && enemies.length > 0) {
      let nearest = null, minD = 300;
      for (const e of enemies) {
        const d = Math.hypot(e.x - player.x, e.y - player.y);
        if (d < minD) { minD = d; nearest = e; }
      }
      if (nearest) {
        const wep = getWepStats();
        const isAwk = player.awakenTimer > 0;
        player.attackTimer = 0.42 * wep.spd * (isAwk ? 0.68 : 1);
        waveSlashCount++;
        const isSpin = waveSlashCount % 3 === 0;
        const ang = Math.atan2(nearest.y - player.y, nearest.x - player.x);
        player.facing = Math.cos(ang) >= 0 ? 1 : -1;
        player.pose = 'slash';
        player.poseTimer = 0.16;
        SFX.slash();

        const slashColor = isAwk ? '#ffd166' : (player.augments.right ? player.augments.right.color : getAuraColor());
        const hitRadius = (isSpin ? 132 : 106) * wep.reach * (isAwk ? 1.25 : 1);
        const cx = isSpin ? player.x : player.x + Math.cos(ang) * 42;
        const cy = isSpin ? player.y : player.y + Math.sin(ang) * 42;

        if (isSpin) {
          shockwaves.push({ x: player.x, y: player.y, r: 28, maxR: hitRadius, color: slashColor, life: 0.22, maxLife: 0.22 });
          slashes.push({ x: player.x, y: player.y, r: hitRadius * 0.85, a: ang, color: slashColor, life: 0.18, maxLife: 0.18 });
          slashes.push({ x: player.x, y: player.y, r: hitRadius * 0.85, a: ang + Math.PI, color: slashColor, life: 0.18, maxLife: 0.18 });
        } else {
          slashes.push({ x: cx, y: cy, r: 86 * wep.reach, a: ang, color: slashColor, life: 0.16, maxLife: 0.16 });
        }

        const dmg = (24 + player.lv * 6) * wep.dmg * (wep.multi || 1) * (isSpin ? 1.35 : 1) * (isAwk ? 1.55 : 1);
        let hits = 0;
        for (const e of enemies) {
          const d = Math.hypot(e.x - cx, e.y - cy);
          if (d < hitRadius + (e.r || 12) * 0.4) {
            e.hp -= dmg;
            e.hitFlash = 0.1;
            hits++;
            const pushA = Math.atan2(e.y - player.y, e.x - player.x);
            const kb = 22 * wep.knock * (1 - (e.knockRes || 0));
            e.x += Math.cos(pushA) * kb;
            e.y += Math.sin(pushA) * kb;
            if (hits <= 6) spawnParticles(e.x, e.y, slashColor, 4, 190);
          }
        }
        if (hits > 0 && !isAwk) player.awakenGauge = Math.min(100, player.awakenGauge + Math.min(6, hits * 1.0) * wep.gauge);
        if (hits >= 5) shake = Math.min(10, shake + 3.5);

        // Chain Lightning if weapon augment has lightning OR Thunder Staff equipped!
        if (((player.augments.right && player.augments.right.lightning) || playerCustom.weapon === 'staff') && nearest) {
          let curr = nearest;
          const hitSet = new Set([curr]);
          for (let c = 0; c < 4; c++) {
            let nextE = null, bestD = 200;
            for (const cand of enemies) {
              if (hitSet.has(cand) || cand.hp <= 0) continue;
              const dd = Math.hypot(cand.x - curr.x, cand.y - curr.y);
              if (dd < bestD) { bestD = dd; nextE = cand; }
            }
            if (!nextE) break;
            hitSet.add(nextE);
            nextE.hp -= dmg * 0.85;
            nextE.hitFlash = 0.12;
            lightnings.push({ x1: curr.x, y1: curr.y, x2: nextE.x, y2: nextE.y, color: '#00f5ff', life: 0.18, maxLife: 0.18 });
            curr = nextE;
          }
        }
      }
    }

    // Periodic Augment Musou Nova (Fire / Ice / Meteor / Tornado)
    waveSkillTimer -= dt;
    if (waveSkillTimer <= 0) {
      waveSkillTimer = 2.05;
      const novaAug = player.augments.down || player.augments.up || player.augments.right;
      if (novaAug && enemies.length > 0) {
        const col = novaAug.color;
        shockwaves.push({ x: player.x, y: player.y, r: 24, maxR: 205, color: col, life: 0.34, maxLife: 0.34 });
        SFX.slam();
        shake = Math.min(12, shake + 5);
        for (const e of enemies) {
          const d = Math.hypot(e.x - player.x, e.y - player.y);
          if (d < 210) {
            e.hp -= 44 + player.lv * 8;
            e.hitFlash = 0.15;
            const a = Math.atan2(e.y - player.y, e.x - player.x);
            const kb = 36 * (1 - (e.knockRes || 0));
            e.x += Math.cos(a) * kb;
            e.y += Math.sin(a) * kb;
          }
        }
      }
    }

    // Orbital Shadow Blades if Left Augment picked
    if (player.augments.left) {
      for (let b = 0; b < 2; b++) {
        const oa = time * 5.2 + b * Math.PI;
        const bx = player.x + Math.cos(oa) * 86;
        const by = player.y + Math.sin(oa) * 86;
        for (const e of enemies) {
          if (Math.hypot(e.x - bx, e.y - by) < 28 + (e.r || 12) * 0.4) {
            e.hp -= 105 * dt;
            e.hitFlash = 0.08;
          }
        }
      }
    }

    // 탕탕특공대식 물량 & 5종 적 혼합 스폰!
    spawnTimer -= dt;
    const maxEnemies = 120 + waveStage * 12;
    if (spawnTimer <= 0 && enemies.length < maxEnemies) {
      spawnTimer = Math.max(0.32, 0.72 - elapsed * 0.0065);
      const packAngle = Math.random() * Math.PI * 2;
      const dist = Math.max(W, H) * 0.55 + 38;
      const packCx = player.x + Math.cos(packAngle) * dist;
      const packCy = player.y + Math.sin(packAngle) * dist;
      const count = 5 + waveStage * 2 + Math.floor(elapsed * 0.08);
      for (let k = 0; k < count; k++) {
        if (enemies.length >= maxEnemies) break;
        const roll = Math.random();
        let eType = 'normal';
        if (waveStage >= 3 && roll < 0.12) eType = 'tank';
        else if (waveStage >= 2 && roll < 0.28) eType = 'shooter';
        else if (elapsed >= 6 && roll < 0.46) eType = 'rusher';
        enemies.push(createWaveEnemy(
          packCx + (Math.random() - 0.5) * 110,
          packCy + (Math.random() - 0.5) * 110,
          eType,
          elapsed
        ));
      }
    }

    // Update Enemies (이동 + 원거리 사격 + 적끼리 밀어내기 + 충돌 피격)
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.hp <= 0) {
        player.kills++;
        const dieCol = e.type === 'elite' ? '#ffd166' : (e.type === 'shooter' ? '#d946ef' : '#ff2d75');
        if (particles.length < 210) spawnParticles(e.x, e.y, dieCol, e.type === 'elite' ? 18 : 5, e.type === 'elite' ? 300 : 220);

        // 보석 드롭 (엘리트/탱커는 고가치 보석!)
        if (e.type === 'elite') {
          for (let g = 0; g < 4; g++) {
            gems.push({ x: e.x + (Math.random() - 0.5) * 45, y: e.y + (Math.random() - 0.5) * 45, val: 5 });
          }
          // 엘리트 처치 시 특수 아이템 확정 드롭!
          const dropPool = ['magnet', 'meat', 'bomb'];
          const pickType = dropPool[Math.floor(Math.random() * dropPool.length)];
          pickups.push({ x: e.x, y: e.y, type: pickType, life: 22 });
          floatTexts.push({ x: e.x, y: e.y - 24, text: '👑 ELITE DOWN!', color: '#ffd166', life: 1.2, maxLife: 1.2 });
          shake = Math.min(16, shake + 10);
        } else {
          if (gems.length < 140) gems.push({ x: e.x, y: e.y, val: e.xpVal || 1 });
          // 일반/탱커 처치 시 낮은 확률로 필드 아이템 드롭
          const dropChance = e.type === 'tank' ? 0.18 : 0.014;
          if (pickups.length < 6 && Math.random() < dropChance) {
            const r = Math.random();
            const pickType = r < 0.42 ? 'meat' : (r < 0.78 ? 'magnet' : 'bomb');
            pickups.push({ x: e.x, y: e.y, type: pickType, life: 18 });
          }
        }
        enemies.splice(i, 1);
        continue;
      }

      const dx = player.x - e.x;
      const dy = player.y - e.y;
      const d = Math.hypot(dx, dy) || 1;

      // 원거리 사수 & 엘리트는 탄환 발사!
      if (e.type === 'shooter' || e.type === 'elite') {
        e.shootCd -= dt;
        const stopDist = e.type === 'shooter' ? 245 : 170;
        if (d > stopDist) {
          e.x += (dx / d) * e.speed * dt;
          e.y += (dy / d) * e.speed * dt;
        }
        if (e.shootCd <= 0 && d < 540) {
          const baseAng = Math.atan2(dy, dx);
          if (e.type === 'elite') {
            e.shootCd = 2.1;
            for (let s = -1; s <= 1; s++) {
              const a = baseAng + s * 0.26;
              enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, r: 7, dmg: 16, color: '#ffd166', life: 2.6 });
            }
          } else {
            e.shootCd = 2.25 + Math.random() * 0.7;
            enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(baseAng) * 245, vy: Math.sin(baseAng) * 245, r: 6, dmg: 14, color: '#f43f5e', life: 2.5 });
          }
        }
      } else {
        e.x += (dx / d) * e.speed * dt;
        e.y += (dy / d) * e.speed * dt;
      }

      // 적끼리 겹치지 않게 가벼운 밀어내기(진짜 포위 벽 형성!)
      if (i > 0) {
        const checkStart = Math.max(0, i - 8);
        for (let j = checkStart; j < i; j++) {
          const o = enemies[j];
          const sx = e.x - o.x;
          const sy = e.y - o.y;
          const minSep = (e.r || 13) + (o.r || 13);
          const distSq = sx * sx + sy * sy;
          if (distSq > 0.01 && distSq < minSep * minSep) {
            const distSep = Math.sqrt(distSq);
            const push = (minSep - distSep) * 0.32;
            const nx = sx / distSep;
            const ny = sy / distSep;
            e.x += nx * push;
            e.y += ny * push;
            o.x -= nx * push;
            o.y -= ny * push;
          }
        }
      }

      const hitDist = 14 + (e.r || 13);
      if (d < hitDist && player.invuln <= 0) {
        const dmgTaken = e.dmg || 12;
        player.hp = Math.max(0, player.hp - dmgTaken);
        player.invuln = 0.34;
        shake = 10;
        flashAlpha = 0.25;
        flashColor = '#ff2d75';
        SFX.hurt();
        floatTexts.push({ x: player.x, y: player.y - 30, text: `-${dmgTaken}`, color: '#ff4d6d', life: 0.7, maxLife: 0.7 });
        if (player.hp <= 0) showResult(false);
      }
    }

    // Update Enemy Bullets (원거리 탄막 충돌!)
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
      const b = enemyBullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0) {
        enemyBullets.splice(i, 1);
        continue;
      }
      if (Math.hypot(player.x - b.x, player.y - b.y) < 16 + b.r && player.invuln <= 0) {
        player.hp = Math.max(0, player.hp - b.dmg);
        player.invuln = 0.34;
        shake = 10;
        flashAlpha = 0.28;
        flashColor = '#f43f5e';
        SFX.hurt();
        floatTexts.push({ x: player.x, y: player.y - 30, text: `-${b.dmg}`, color: '#f43f5e', life: 0.7, maxLife: 0.7 });
        enemyBullets.splice(i, 1);
        if (player.hp <= 0) showResult(false);
      }
    }

    // Update Pickups (🧲 자석 / 🍖 고기 / 💣 네온 폭탄)
    for (let i = pickups.length - 1; i >= 0; i--) {
      const p = pickups[i];
      p.life -= dt;
      if (p.life <= 0) {
        pickups.splice(i, 1);
        continue;
      }
      const d = Math.hypot(player.x - p.x, player.y - p.y);
      if (d < 34) {
        pickups.splice(i, 1);
        if (p.type === 'magnet') {
          magnetActiveTimer = 2.6;
          SFX.win();
          floatTexts.push({ x: player.x, y: player.y - 36, text: '🧲 전체 보석 흡수!', color: '#38bdf8', life: 1.2, maxLife: 1.2 });
          shockwaves.push({ x: player.x, y: player.y, r: 20, maxR: 320, color: '#38bdf8', life: 0.4, maxLife: 0.4 });
        } else if (p.type === 'meat') {
          const heal = 35;
          player.hp = Math.min(player.maxHp, player.hp + heal);
          SFX.xp();
          floatTexts.push({ x: player.x, y: player.y - 36, text: `🍖 HP +${heal}`, color: '#34d399', life: 1.1, maxLife: 1.1 });
        } else if (p.type === 'bomb') {
          SFX.ult();
          shake = 18;
          flashAlpha = 0.5;
          flashColor = '#ffd166';
          shockwaves.push({ x: player.x, y: player.y, r: 30, maxR: Math.max(W, H) * 0.72, color: '#ffd166', life: 0.55, maxLife: 0.55 });
          floatTexts.push({ x: player.x, y: player.y - 38, text: '💣 네온 대폭발!', color: '#ffd166', life: 1.3, maxLife: 1.3 });
          enemyBullets = [];
          for (const e of enemies) {
            if (Math.hypot(e.x - player.x, e.y - player.y) < Math.max(W, H) * 0.72) {
              e.hp -= e.type === 'elite' ? e.maxHp * 0.45 : 9999;
              e.hitFlash = 0.2;
            }
          }
        }
      }
    }

    // Update XP Gems (기본 자석 + 🧲 전체 자석!)
    const magnetRange = magnetActiveTimer > 0 ? 3000 : 155;
    const magnetSpeed = magnetActiveTimer > 0 ? 880 : 520;
    for (let i = gems.length - 1; i >= 0; i--) {
      const g = gems[i];
      const dx = player.x - g.x;
      const dy = player.y - g.y;
      const d = Math.hypot(dx, dy);
      if (d < magnetRange) {
        g.x += (dx / (d || 1)) * magnetSpeed * dt;
        g.y += (dy / (d || 1)) * magnetSpeed * dt;
      }
      if (d < 24) {
        gems.splice(i, 1);
        player.xp += g.val;
        SFX.xp();
        if (player.xp >= player.nextXp) {
          player.xp -= player.nextXp;
          player.lv++;
          player.nextXp = Math.floor(player.nextXp * 1.42 + 5);
          openAugmentChoice();
          return;
        }
      }
    }
  }

  function updateBoss(dt) {
    const groundY = H * 0.7;
    boss.groundY = groundY;

    // Player Air-Chase Gravity!
    if (player.y < groundY || player.vy < 0) {
      player.vy += 1500 * dt;
      player.y += player.vy * dt;
      if (player.y >= groundY) {
        player.y = groundY;
        player.vy = 0;
      }
    } else {
      player.y = groundY;
    }

    for (let i = floorCracks.length - 1; i >= 0; i--) {
      floorCracks[i].life -= dt;
      if (floorCracks[i].life <= 0) floorCracks.splice(i, 1);
    }

    if (boss.hitFlash > 0) boss.hitFlash -= dt;
    if (boss.freezeTimer > 0) boss.freezeTimer -= dt;
    if (boss.burnTimer > 0) {
      boss.burnTimer -= dt;
      boss.hp = Math.max(1, boss.hp - 22 * dt);
      if (Math.random() < 0.25) spawnParticles(boss.x, boss.y - 45, '#ff6b35', 1, 80);
    }

    // Combo reset timer
    if (boss.comboResetTimer > 0) {
      boss.comboResetTimer -= dt;
      if (boss.comboResetTimer <= 0) {
        boss.comboHits = 0;
        comboDisplay.classList.add('hidden');
      }
    }

    // Boss Gravity & Physics (Tekken Air Juggle!)
    if (boss.airborne || boss.y < groundY) {
      boss.vy += 1550 * dt;
      boss.y += boss.vy * dt;
      if (boss.y >= groundY) {
        boss.y = groundY;
        if (boss.vy > 480) {
          // Ground bounce + crack!
          boss.vy = -210;
          shake = Math.min(18, shake + 8);
          spawnParticles(boss.x, groundY, '#ff2d75', 16, 240);
          floorCracks.push({ x: boss.x, y: groundY + 2, color: '#ff2d75', life: 3.0, maxLife: 3.0 });
        } else {
          boss.vy = 0;
          boss.airborne = false;
        }
      }
    }

    boss.x += boss.vx * dt;
    boss.vx *= Math.pow(0.05, dt);

    // WALL SMASH / WALL BOUNCE!
    if (boss.x >= W - 70 && boss.vx > 160) {
      boss.x = W - 72;
      boss.vx = -290;
      boss.vy = -260;
      boss.airborne = true;
      boss.hp = Math.max(1, boss.hp - 40);
      hitStop = 0.065;
      flashAlpha = 0.35;
      flashColor = '#ffd166';
      shake = 16;
      SFX.slam();
      spawnParticles(W - 55, boss.y - 45, '#ffd166', 22, 320);
      addFloatText(W - 110, boss.y - 105, '💥 WALL SMASH! +40', '#ffd166', 20);
    } else if (boss.x <= 75 && boss.vx < -160) {
      boss.x = 77;
      boss.vx = 290;
      boss.vy = -260;
      boss.airborne = true;
      boss.hp = Math.max(1, boss.hp - 40);
      hitStop = 0.065;
      flashAlpha = 0.35;
      flashColor = '#ffd166';
      shake = 16;
      SFX.slam();
      spawnParticles(60, boss.y - 45, '#ffd166', 22, 320);
      addFloatText(120, boss.y - 105, '💥 WALL SMASH! +40', '#ffd166', 20);
    }

    boss.x = Math.max(75, Math.min(W - 70, boss.x));
    player.x = Math.max(60, Math.min(W - 60, player.x));

    // EP.4 & EP.5 Phase 2 Awakening at 50% HP!
    if (currentEpisode >= 4 && !boss.phase2 && boss.hp > 0 && boss.hp <= boss.maxHp * 0.5) {
      boss.phase2 = true;
      boss.stunTimer = 0;
      boss.airborne = false;
      boss.y = groundY;
      boss.vy = 0;
      boss.state = 'idle';
      boss.attackCooldown = 0.55;
      slowMo = 0.5;
      flashAlpha = 0.7;
      flashColor = currentEpisode === 5 ? '#00f5ff' : '#ffd166';
      shake = 22;
      SFX.ult();
      spawnParticles(boss.x, boss.y - 60, currentEpisode === 5 ? '#00f5ff' : '#ffd166', 40, 380);
      addFloatText(
        boss.x,
        boss.y - 165,
        currentEpisode === 5 ? '👁️ [특이점 각성] 자가진화 완료!!' : '👑 [2페이즈 각성] 태초의 힘 개방!!',
        currentEpisode === 5 ? '#00f5ff' : '#ffd166',
        23
      );
    }

    // Boss AI (EP.1 Lion | EP.2 Mimic Ape | EP.3 Fake Immortal | EP.4 True Immortal!)
    if (boss.hp <= 0) return;
    if (boss.stunTimer > 0) {
      // EP.4 True Immortal recovers from stun faster (super strong!)
      boss.stunTimer -= dt * (currentEpisode === 4 ? (boss.phase2 ? 1.85 : 1.45) : 1);
    } else if (boss.freezeTimer <= 0 && !boss.airborne) {
      boss.attackCooldown -= dt;
      if (boss.state === 'hurt') boss.state = 'idle';

      if (boss.state === 'idle') {
        const dx = player.x - boss.x;
        const moveSpd = currentEpisode === 4 ? (boss.phase2 ? 240 : 185) : currentEpisode === 3 ? 155 : 125;
        if (Math.abs(dx) > 125) {
          boss.x += Math.sign(dx) * moveSpd * dt;
        }
        if (boss.attackCooldown <= 0) {
          boss.state = 'telegraph';
          boss.laserDir = player.x >= boss.x ? 1 : -1;
          if (currentEpisode === 1) {
            boss.attackType = boss.attackType === 'laser' ? 'claw' : 'laser';
            if (boss.attackType === 'laser') {
              boss.stateTimer = 0.95;
              addFloatText(boss.x, boss.y - 135, '🔥 보로브레스 충전! ← 회피!', '#ff9f1c', 19);
              SFX.upper();
            } else {
              boss.stateTimer = 0.68;
              addFloatText(boss.x, boss.y - 130, '⚠️ 야수 돌진! ← 회피!', '#ff2d75', 17);
            }
          } else if (currentEpisode === 2) {
            boss.attackType = boss.attackType === 'mimic_thrust' ? 'mimic_upper' : 'mimic_thrust';
            if (boss.attackType === 'mimic_thrust') {
              boss.stateTimer = 0.78;
              addFloatText(boss.x, boss.y - 140, '🐒 [모방] 대시 찌르기! ← 회피!', '#00f5ff', 19);
              SFX.thrust();
            } else {
              boss.stateTimer = 0.75;
              addFloatText(boss.x, boss.y - 140, '🐒 [모방] 어퍼 올려치기! ← 회피!', '#c77dff', 19);
              SFX.upper();
            }
          } else if (currentEpisode === 3) {
            const ep3Pool = ['mimic_thrust', 'mimic_upper', 'mimic_slam'];
            boss.attackType = ep3Pool[(ep3Pool.indexOf(boss.attackType) + 1) % ep3Pool.length];
            boss.stateTimer = 0.66;
            const labels = {
              mimic_thrust: '🤖 [불완전] 고속 찌르기! ← 회피!',
              mimic_upper: '🤖 [불완전] 승룡 베기! ← 회피!',
              mimic_slam: '🤖 [불완전] 강타 내려찍기! ← 회피!'
            };
            addFloatText(boss.x, boss.y - 145, labels[boss.attackType], '#ff2d75', 19);
            SFX.thrust();
          } else if (currentEpisode === 4) {
            // EP.4 TRUE IMMORTAL (ㅈㄴ 쎔!)
            const ep4Pool = boss.phase2
              ? ['origin_ult', 'mimic_thrust', 'mimic_slam', 'mimic_upper']
              : ['mimic_thrust', 'mimic_upper', 'mimic_slam'];
            boss.attackType = ep4Pool[(ep4Pool.indexOf(boss.attackType) + 1) % ep4Pool.length];
            boss.stateTimer = boss.attackType === 'origin_ult' ? 0.72 : (boss.phase2 ? 0.46 : 0.54);
            const labels = {
              mimic_thrust: '👑 [태초] 신속 일섬! ← 회피!',
              mimic_upper: '👑 [태초] 천상 승룡! ← 회피!',
              mimic_slam: '👑 [태초] 천벌 강타! ← 회피!',
              origin_ult: '👑⚡ [태초 오의] 무한 난무!! ← 회피!'
            };
            addFloatText(boss.x, boss.y - 155, labels[boss.attackType], '#ffd166', 20);
            SFX.ult();
          } else {
            // EP.5 SINGULARITY-Ω (Self-Evolving Machine God — combines Laser + Ult + Slams!)
            const ep5Pool = boss.phase2
              ? ['laser', 'origin_ult', 'mimic_slam', 'mimic_thrust']
              : ['laser', 'mimic_thrust', 'mimic_slam'];
            boss.attackType = ep5Pool[(ep5Pool.indexOf(boss.attackType) + 1) % ep5Pool.length];
            boss.stateTimer = boss.attackType === 'laser' ? 0.85 : (boss.phase2 ? 0.48 : 0.56);
            const labels = {
              laser: '👁️ [특이점] 초신성 레이저! ← 회피!',
              mimic_thrust: '👁️ [특이점] 차원 관통! ← 회피!',
              mimic_slam: '👁️ [특이점] 중력 붕괴! ← 회피!',
              origin_ult: '👁️⚡ [특이점 오의] 공간 절단!! ← 회피!'
            };
            addFloatText(boss.x, boss.y - 165, labels[boss.attackType], '#00f5ff', 20);
            SFX.ult();
          }
        }
      } else if (boss.state === 'telegraph') {
        boss.stateTimer -= dt;
        if (boss.attackType === 'laser' && Math.random() < 0.6) {
          const mx = boss.x + (boss.laserDir || -1) * 58;
          const my = boss.y - 54;
          spawnParticles(mx + (Math.random() - 0.5) * 40, my + (Math.random() - 0.5) * 40, '#ff9f1c', 1, 90);
        }
        if (boss.stateTimer <= 0) {
          boss.state = 'attack';
          const cdScale = currentEpisode === 4 ? (boss.phase2 ? 0.52 : 0.68) : currentEpisode === 3 ? 0.85 : 1;
          const dmgBonus = currentEpisode === 4 ? (boss.phase2 ? 1.55 : 1.3) : currentEpisode === 3 ? 1.15 : 1;

          if (boss.attackType === 'laser') {
            boss.stateTimer = 0.65;
            boss.attackCooldown = 2.4;
            SFX.ult();
            shake = 16;
            flashAlpha = 0.25;
            flashColor = '#ff6b35';
          } else if (boss.attackType === 'origin_ult') {
            // EP.4 Phase 2 Ultimate Multi-Slash Barrage!
            boss.stateTimer = 0.42;
            boss.attackCooldown = 1.35;
            SFX.ult();
            flashAlpha = 0.4;
            flashColor = '#ffd166';
            shake = 22;
            const targetX = player.x;
            boss.x = Math.max(80, Math.min(W - 80, targetX + (player.facing * 55)));
            for (let k = 0; k < 5; k++) {
              const ox = (Math.random() - 0.5) * 160;
              const oy = (Math.random() - 0.5) * 110;
              slashes.push({
                type: 'line',
                x1: targetX - 130 + ox, y1: player.y - 90 + oy,
                x2: targetX + 130 + ox, y2: player.y + 10 + oy,
                color: k % 2 === 0 ? '#ffd166' : '#ff2d75',
                life: 0.36, maxLife: 0.36
              });
            }
            if (player.invuln <= 0) {
              const d = Math.round(28 * dmgBonus);
              player.hp = Math.max(0, player.hp - d);
              player.invuln = 0.75;
              SFX.hurt();
              addFloatText(player.x, player.y - 95, `👑 -${d} 태초 오의!!`, '#ffd166', 22);
              if (player.hp <= 0) showResult(false);
            }
          } else if (boss.attackType === 'mimic_thrust') {
            boss.stateTimer = 0.28;
            boss.attackCooldown = 1.75 * cdScale;
            SFX.thrust();
            const dir = boss.laserDir || -1;
            const startX = boss.x;
            const dashLen = currentEpisode === 4 ? 320 : 240;
            boss.x = Math.max(80, Math.min(W - 80, boss.x + dir * dashLen));
            const col = currentEpisode === 4 ? '#ffd166' : currentEpisode === 3 ? '#ff2d75' : '#00f5ff';
            slashes.push({ type: 'line', x1: startX, y1: boss.y - 52, x2: boss.x + dir * 90, y2: boss.y - 52, color: col, life: 0.28, maxLife: 0.28 });
            shake = 12;
            if (Math.abs(player.x - boss.x) < 175 && player.invuln <= 0) {
              const d = Math.round(18 * dmgBonus);
              player.hp = Math.max(0, player.hp - d);
              player.invuln = 0.65;
              SFX.hurt();
              addFloatText(player.x, player.y - 85, `⚡ -${d}`, col, 19);
              if (player.hp <= 0) showResult(false);
            }
          } else if (boss.attackType === 'mimic_upper') {
            boss.stateTimer = 0.32;
            boss.attackCooldown = 1.85 * cdScale;
            SFX.upper();
            const dir = player.x >= boss.x ? 1 : -1;
            boss.x = Math.max(80, Math.min(W - 80, boss.x + dir * 115));
            boss.vy = -360;
            boss.airborne = true;
            const col = currentEpisode === 4 ? '#ffd166' : '#c77dff';
            slashes.push({ type: 'upper', x: boss.x + dir * 45, y: boss.y - 50, color: col, life: 0.3, maxLife: 0.3 });
            shake = 12;
            if (Math.abs(player.x - boss.x) < 165 && player.invuln <= 0) {
              const d = Math.round(18 * dmgBonus);
              player.hp = Math.max(0, player.hp - d);
              player.invuln = 0.65;
              player.vy = -440;
              SFX.hurt();
              addFloatText(player.x, player.y - 85, `🌪️ -${d}`, col, 19);
              if (player.hp <= 0) showResult(false);
            }
          } else if (boss.attackType === 'mimic_slam') {
            boss.stateTimer = 0.32;
            boss.attackCooldown = 1.85 * cdScale;
            SFX.slam();
            boss.x = Math.max(80, Math.min(W - 80, player.x + (player.facing * 45)));
            const col = currentEpisode === 4 ? '#ffd166' : '#ff2d75';
            slashes.push({ type: 'slam', x: boss.x, y: boss.groundY, color: col, life: 0.35, maxLife: 0.35 });
            floorCracks.push({ x: boss.x, y: boss.groundY + 2, color: col, life: 3.0, maxLife: 3.0 });
            shake = 16;
            if (Math.abs(player.x - boss.x) < 160 && player.invuln <= 0) {
              const d = Math.round(21 * dmgBonus);
              player.hp = Math.max(0, player.hp - d);
              player.invuln = 0.68;
              SFX.hurt();
              addFloatText(player.x, player.y - 85, `💥 -${d}`, col, 20);
              if (player.hp <= 0) showResult(false);
            }
          } else {
            boss.stateTimer = 0.26;
            boss.attackCooldown = 1.9;
            SFX.slam();
            const dir = player.x >= boss.x ? 1 : -1;
            boss.vx = dir * 320;
            slashes.push({ x: boss.x + dir * 70, y: boss.y - 48, r: 100, a: dir > 0 ? 0 : Math.PI, color: '#ff2d75', life: 0.22, maxLife: 0.22 });
            if (Math.abs(player.x - boss.x) < 150 && player.invuln <= 0) {
              player.hp = Math.max(0, player.hp - 15);
              player.invuln = 0.65;
              shake = 12;
              SFX.hurt();
              addFloatText(player.x, player.y - 80, '-15', '#ff2d75', 20);
              if (player.hp <= 0) showResult(false);
            }
          }
        }
      } else if (boss.state === 'attack') {
        boss.stateTimer -= dt;
        if (boss.attackType === 'laser') {
          shake = Math.max(shake, 8);
          const dir = boss.laserDir || -1;
          const inBeamDir = (dir < 0 && player.x < boss.x) || (dir > 0 && player.x > boss.x);
          const hitByBeam = inBeamDir && player.y > boss.groundY - 58;
          if (hitByBeam && player.invuln <= 0) {
            player.hp = Math.max(0, player.hp - 22);
            player.invuln = 0.75;
            shake = 16;
            SFX.hurt();
            addFloatText(player.x, player.y - 85, '🔥 -22 보로브레스!', '#ff6b35', 20);
            if (player.hp <= 0) showResult(false);
          }
        }
        if (boss.stateTimer <= 0) boss.state = 'idle';
      }
    }
  }

  function updateCommon(dt) {
    if (player.invuln > 0) player.invuln -= dt;
    if (player.awakenTimer > 0) {
      player.awakenTimer = Math.max(0, player.awakenTimer - dt);
      if (Math.random() < 0.45) {
        spawnParticles(player.x + (Math.random() - 0.5) * 40, (state === 'boss' ? player.y - 40 : player.y) + (Math.random() - 0.5) * 40, '#ffd166', 1, 90);
      }
    }
    if (player.poseTimer > 0) {
      player.poseTimer -= dt;
      if (player.poseTimer <= 0 && state === 'boss') player.pose = 'idle';
    }
    if (shake > 0) shake = Math.max(0, shake - 42 * dt);
    if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - 2.2 * dt);

    // Scarf Ribbon Physics
    if (player.scarfPoints.length > 0) {
      const headY = state === 'boss' ? player.y - 68 : player.y - 36;
      player.scarfPoints[0].x = player.x - player.facing * 4;
      player.scarfPoints[0].y = headY;
      for (let i = 1; i < player.scarfPoints.length; i++) {
        const prev = player.scarfPoints[i - 1];
        const cur = player.scarfPoints[i];
        cur.x += (prev.x - player.facing * 7 - cur.x) * Math.min(1, 18 * dt);
        cur.y += (prev.y + Math.sin(time * 12 + i) * 2.5 - cur.y) * Math.min(1, 18 * dt);
      }
    }

    for (let i = player.afterimages.length - 1; i >= 0; i--) {
      player.afterimages[i].alpha -= 2.4 * dt;
      if (player.afterimages[i].alpha <= 0) player.afterimages.splice(i, 1);
    }

    for (let i = slashes.length - 1; i >= 0; i--) {
      slashes[i].life -= dt;
      if (slashes[i].life <= 0) slashes.splice(i, 1);
    }

    for (let i = lightnings.length - 1; i >= 0; i--) {
      lightnings[i].life -= dt;
      if (lightnings[i].life <= 0) lightnings.splice(i, 1);
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.life -= dt;
      sw.r = sw.maxR * (1 - sw.life / sw.maxLife);
      if (sw.life <= 0) shockwaves.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const f = floatTexts[i];
      f.y += f.vy * dt;
      f.life -= dt;
      if (f.life <= 0) floatTexts.splice(i, 1);
    }

    // Update HUD Bars
    hpText.textContent = `${Math.ceil(player.hp)}/${player.maxHp}`;
    hpFill.style.width = `${(player.hp / player.maxHp) * 100}%`;
    lvText.textContent = player.lv;
    xpFill.style.width = `${(player.xp / player.nextXp) * 100}%`;
    bossHpFill.style.width = `${(boss.hp / boss.maxHp) * 100}%`;
    rageFill.style.width = `${player.rage}%`;

    // Awakening HUD Bar & Button State
    if (awakenFill && awakenBtn) {
      if (player.awakenTimer > 0) {
        awakenFill.style.width = `${(player.awakenTimer / 10) * 100}%`;
        awakenBtn.textContent = `⚡ 힘의 개방 중! (${player.awakenTimer.toFixed(1)}s)`;
        awakenBtn.classList.remove('ready');
        awakenBtn.classList.add('active-mode');
      } else {
        awakenFill.style.width = `${player.awakenGauge}%`;
        awakenBtn.classList.remove('active-mode');
        if (player.awakenGauge >= 100) {
          awakenBtn.textContent = '🔥 힘의 개방! (E / 클릭)';
          awakenBtn.classList.add('ready');
        } else {
          awakenBtn.textContent = `힘의 개방 ${Math.floor(player.awakenGauge)}%`;
          awakenBtn.classList.remove('ready');
        }
      }
    }
  }

  // --- Articulated Character Drawing (Supports Custom Gritty Overman + Stickman!) ---
  function drawLimb(x1, y1, x2, y2, w1, w2, c = ctx, outlineCol = null) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    c.beginPath();
    c.moveTo(x1 + nx * w1, y1 + ny * w1);
    c.lineTo(x2 + nx * w2, y2 + ny * w2);
    c.lineTo(x2 - nx * w2, y2 - ny * w2);
    c.lineTo(x1 - nx * w1, y1 - ny * w1);
    c.closePath();
    c.fill();
    if (outlineCol) {
      c.save();
      c.strokeStyle = outlineCol;
      c.lineWidth = 1.6;
      c.stroke();
      c.restore();
    }
    c.beginPath();
    c.arc(x1, y1, w1, 0, Math.PI * 2);
    c.arc(x2, y2, w2, 0, Math.PI * 2);
    c.fill();
  }

  function drawStickman(x, y, scale, facing, pose, outfit, alpha = 1, isBoss = false, c = ctx) {
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y);
    c.scale(facing * scale, scale);

    const useCustom = !isBoss;
    const build = useCustom ? playerCustom.build : 'athletic';
    const bulk = build === 'hulk' ? 1.68 : build === 'athletic' ? 1.2 : 0.9;

    const skinMap = {
      tan: '#c98f65',
      dark: '#14141f',
      pale: '#dbe3ee',
      gold: '#f5c451'
    };
    const col = useCustom ? (skinMap[playerCustom.skin] || '#c98f65') : outfit.bodyColor;
    const glow = useCustom ? getAuraColor() : outfit.glowColor;
    const inkOutline = useCustom && playerCustom.skin !== 'dark' ? '#0b0910' : null;
    const clothCol = useCustom
      ? (playerCustom.cloth === 'dopo' ? '#242938' : playerCustom.cloth === 'coat' ? '#14161e' : '#1b1d26')
      : col;

    c.fillStyle = col;
    c.strokeStyle = col;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.shadowColor = (useCustom && playerCustom.aura === 'none') ? 'transparent' : glow;
    c.shadowBlur = (useCustom && playerCustom.aura === 'none') ? 0 : (isBoss ? 22 : 12);

    const t = time * 15;
    const breathe = Math.sin(time * 4.5) * 1.8;

    let hip = { x: 0, y: -34 + breathe };
    let shoulder = { x: 4, y: -60 + breathe };
    let head = { x: 6, y: -73 + breathe };

    let lKnee = { x: -10, y: -17 };
    let lFoot = { x: -14, y: -2 };
    let rKnee = { x: 11, y: -16 };
    let rFoot = { x: 15, y: -2 };

    let bElbow = { x: -10, y: -49 + breathe };
    let bHand = { x: -4, y: -39 + breathe };
    let fElbow = { x: 15, y: -50 + breathe };
    let fHand = { x: 24, y: -43 + breathe };
    let swordTip = { x: 64, y: -66 + breathe };

    if (pose === 'run') {
      const s = Math.sin(t);
      const cs = Math.cos(t);
      const bob = Math.abs(cs) * 4;
      hip = { x: 2, y: -33 - bob };
      shoulder = { x: 12, y: -58 - bob };
      head = { x: 16, y: -70 - bob };
      lKnee = { x: -4 + s * 15, y: -18 - Math.max(0, -cs) * 8 };
      lFoot = { x: -10 + s * 22, y: -2 - Math.max(0, -cs) * 10 };
      rKnee = { x: 4 - s * 15, y: -18 - Math.max(0, cs) * 8 };
      rFoot = { x: 6 - s * 22, y: -2 - Math.max(0, cs) * 10 };
      bElbow = { x: 2 - s * 12, y: -47 - bob };
      bHand = { x: -8 - s * 14, y: -38 - bob };
      fElbow = { x: 20 + s * 8, y: -46 - bob };
      fHand = { x: 28 + s * 8, y: -40 - bob };
      swordTip = { x: 2, y: -62 - bob };
    } else if (pose === 'thrust') {
      hip = { x: 4, y: -26 };
      shoulder = { x: 22, y: -44 };
      head = { x: 29, y: -54 };
      lKnee = { x: -14, y: -16 };
      lFoot = { x: -30, y: -2 };
      rKnee = { x: 22, y: -14 };
      rFoot = { x: 20, y: -2 };
      bElbow = { x: 6, y: -46 };
      bHand = { x: -10, y: -40 };
      fElbow = { x: 36, y: -44 };
      fHand = { x: 52, y: -44 };
      swordTip = { x: 108, y: -44 };
    } else if (pose === 'upper') {
      hip = { x: 2, y: -38 };
      shoulder = { x: 8, y: -65 };
      head = { x: 9, y: -78 };
      lKnee = { x: -6, y: -20 };
      lFoot = { x: -10, y: -4 };
      rKnee = { x: 14, y: -24 };
      rFoot = { x: 10, y: -8 };
      bElbow = { x: -8, y: -56 };
      bHand = { x: -16, y: -44 };
      fElbow = { x: 16, y: -76 };
      fHand = { x: 22, y: -90 };
      swordTip = { x: 34, y: -142 };
    } else if (pose === 'slam') {
      hip = { x: 4, y: -28 };
      shoulder = { x: 18, y: -48 };
      head = { x: 23, y: -60 };
      lKnee = { x: -10, y: -15 };
      lFoot = { x: -22, y: -2 };
      rKnee = { x: 18, y: -14 };
      rFoot = { x: 22, y: -2 };
      bElbow = { x: 4, y: -40 };
      bHand = { x: -6, y: -30 };
      fElbow = { x: 30, y: -36 };
      fHand = { x: 38, y: -22 };
      swordTip = { x: 82, y: 4 };
    } else if (pose === 'slash') {
      hip = { x: 4, y: -31 };
      shoulder = { x: 14, y: -55 };
      head = { x: 17, y: -68 };
      lKnee = { x: -10, y: -16 };
      lFoot = { x: -20, y: -2 };
      rKnee = { x: 16, y: -15 };
      rFoot = { x: 20, y: -2 };
      bElbow = { x: -4, y: -48 };
      bHand = { x: -14, y: -40 };
      fElbow = { x: 28, y: -46 };
      fHand = { x: 40, y: -36 };
      swordTip = { x: 88, y: -18 };
    } else if (pose === 'kick') {
      hip = { x: 0, y: -38 };
      shoulder = { x: -16, y: -56 };
      head = { x: -23, y: -65 };
      lKnee = { x: -4, y: -19 };
      lFoot = { x: -8, y: -2 };
      rKnee = { x: 24, y: -48 };
      rFoot = { x: 48, y: -58 };
      bElbow = { x: -26, y: -44 };
      bHand = { x: -34, y: -32 };
      fElbow = { x: -4, y: -46 };
      fHand = { x: 8, y: -38 };
      swordTip = { x: -34, y: -16 };
    } else if (pose === 'evade') {
      hip = { x: -4, y: -29 };
      shoulder = { x: -16, y: -52 };
      head = { x: -20, y: -64 };
      lKnee = { x: -14, y: -15 };
      lFoot = { x: -22, y: -2 };
      rKnee = { x: 8, y: -15 };
      rFoot = { x: 16, y: -2 };
      bElbow = { x: -24, y: -42 };
      bHand = { x: -30, y: -32 };
      fElbow = { x: -4, y: -48 };
      fHand = { x: 10, y: -44 };
      swordTip = { x: -28, y: -74 };
    }

    // 60fps Smooth Joint Interpolation for Fluid Martial Arts Motion!
    if (useCustom && c === ctx && alpha >= 0.9) {
      const targetJ = { hip, shoulder, head, lKnee, lFoot, rKnee, rFoot, bElbow, bHand, fElbow, fHand, swordTip };
      if (!player.smoothJoints) {
        player.smoothJoints = {};
        for (const k of Object.keys(targetJ)) player.smoothJoints[k] = { x: targetJ[k].x, y: targetJ[k].y };
      } else {
        const rate = 0.34;
        for (const k of Object.keys(targetJ)) {
          player.smoothJoints[k].x += (targetJ[k].x - player.smoothJoints[k].x) * rate;
          player.smoothJoints[k].y += (targetJ[k].y - player.smoothJoints[k].y) * rate;
        }
      }
      hip = player.smoothJoints.hip;
      shoulder = player.smoothJoints.shoulder;
      head = player.smoothJoints.head;
      lKnee = player.smoothJoints.lKnee;
      lFoot = player.smoothJoints.lFoot;
      rKnee = player.smoothJoints.rKnee;
      rFoot = player.smoothJoints.rFoot;
      bElbow = player.smoothJoints.bElbow;
      bHand = player.smoothJoints.bHand;
      fElbow = player.smoothJoints.fElbow;
      fHand = player.smoothJoints.fHand;
      swordTip = player.smoothJoints.swordTip;
    }

    // Blazing Golden-Crimson Awakening Mode Aura!
    if (useCustom && player.awakenTimer > 0 && c === ctx) {
      c.save();
      c.strokeStyle = '#ffd166';
      c.fillStyle = 'rgba(255, 209, 102, 0.22)';
      c.shadowColor = '#ff9f1c';
      c.shadowBlur = 30;
      c.lineWidth = 3;
      c.beginPath();
      c.arc(shoulder.x, (shoulder.y + hip.y) * 0.5, 58 + Math.sin(time * 20) * 6, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.restore();
    }

    // Jagged Gritty Overman Ki Aura behind body!
    if (useCustom && playerCustom.aura !== 'none') {
      c.save();
      c.strokeStyle = glow;
      c.fillStyle = glow;
      c.globalAlpha = 0.24;
      c.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI + (i / 8) * Math.PI * 2;
        const rr = (i % 2 === 0 ? 48 : 28) + Math.sin(time * 14 + i * 2) * 5;
        const ax = shoulder.x + Math.cos(a) * rr * 0.72;
        const ay = (shoulder.y + hip.y) * 0.5 + Math.sin(a) * rr * 1.1;
        if (i === 0) c.moveTo(ax, ay); else c.lineTo(ax, ay);
      }
      c.closePath();
      c.fill();
      c.globalAlpha = 0.8;
      c.lineWidth = 2;
      c.stroke();
      c.restore();
    }

    // Boss Neon Wings (if equipped)
    if (outfit.wings) {
      c.save();
      c.strokeStyle = glow;
      c.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(shoulder.x - 4, shoulder.y + 4);
        c.quadraticCurveTo(shoulder.x - 28 - i * 10, shoulder.y - 24 + i * 8, shoulder.x - 46 - i * 7, shoulder.y + 4 + i * 11);
        c.stroke();
      }
      c.restore();
    }

    // Back Coat / Dopo Skirt
    if (useCustom && (playerCustom.cloth === 'coat' || playerCustom.cloth === 'dopo')) {
      c.save();
      c.fillStyle = clothCol;
      c.strokeStyle = '#09080f';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(shoulder.x - 8, shoulder.y + 4);
      c.lineTo(hip.x - 24 - Math.sin(time * 8) * 3, -6);
      c.lineTo(hip.x + 12, -10);
      c.lineTo(shoulder.x + 8, shoulder.y + 6);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
    }

    // Back Arm & Back Leg
    c.fillStyle = col;
    drawLimb(shoulder.x, shoulder.y + 2, bElbow.x, bElbow.y, 4.2 * bulk, 3.6 * bulk, c, inkOutline);
    drawLimb(bElbow.x, bElbow.y, bHand.x, bHand.y, 3.6 * bulk, 3.1 * bulk, c, inkOutline);
    c.fillStyle = useCustom ? '#1b1d26' : col; // Martial arts pants!
    drawLimb(hip.x, hip.y, lKnee.x, lKnee.y, 5.4 * bulk, 4.6 * bulk, c, inkOutline);
    drawLimb(lKnee.x, lKnee.y, lFoot.x, lFoot.y, 4.4 * bulk, 3.6 * bulk, c, inkOutline);

    // Torso (Massive V-taper Muscular Overman Chest when hulk!)
    c.fillStyle = (useCustom && (playerCustom.cloth === 'dopo' || playerCustom.cloth === 'coat')) ? clothCol : col;
    drawLimb(hip.x, hip.y, shoulder.x, shoulder.y, 5.8 * bulk, 8.2 * bulk, c, inkOutline);

    // Hulk Sculpted Shoulder Deltoid & Chest/Abs Muscle Lines
    if (useCustom && build === 'hulk' && playerCustom.cloth !== 'coat') {
      c.save();
      c.fillStyle = col;
      c.beginPath();
      c.arc(shoulder.x + 3, shoulder.y + 2, 9.5, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.55)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(shoulder.x - 4, shoulder.y + 10);
      c.lineTo(shoulder.x + 9, shoulder.y + 10);
      c.moveTo(hip.x - 3, hip.y - 7);
      c.lineTo(hip.x + 6, hip.y - 7);
      c.stroke();
      c.restore();
    }

    // Chest X-Scar
    if (useCustom && playerCustom.scar === 'chest_x') {
      c.save();
      c.strokeStyle = '#c1121f';
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(shoulder.x - 3, shoulder.y + 6);
      c.lineTo(shoulder.x + 8, shoulder.y + 17);
      c.moveTo(shoulder.x + 8, shoulder.y + 6);
      c.lineTo(shoulder.x - 3, shoulder.y + 17);
      c.stroke();
      c.restore();
    }

    // Front Leg (Pants)
    c.fillStyle = useCustom ? '#222531' : col;
    drawLimb(hip.x, hip.y, rKnee.x, rKnee.y, 5.6 * bulk, 4.7 * bulk, c, inkOutline);
    drawLimb(rKnee.x, rKnee.y, rFoot.x, rFoot.y, 4.5 * bulk, 3.6 * bulk, c, inkOutline);

    // Flowing Crimson Scarf option
    if (useCustom && playerCustom.cloth === 'scarf') {
      c.save();
      c.strokeStyle = '#e63946';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(shoulder.x, shoulder.y - 2);
      c.quadraticCurveTo(shoulder.x - 24, shoulder.y - 12 + Math.sin(time * 10) * 5, shoulder.x - 46, shoulder.y + 2 + Math.cos(time * 10) * 6);
      c.stroke();
      c.restore();
    }

    // Head
    c.fillStyle = col;
    c.beginPath();
    c.arc(head.x, head.y, 9.5, 0, Math.PI * 2);
    c.fill();
    if (inkOutline) {
      c.strokeStyle = inkOutline;
      c.lineWidth = 1.6;
      c.stroke();
    }

    // Eye & Eye Scar
    c.fillStyle = isBoss ? '#ff2d75' : (useCustom && playerCustom.scar === 'glow_eye' ? glow : '#ffffff');
    c.beginPath();
    c.ellipse(head.x + 4.8, head.y - 1, 3.2, 1.5, -0.15, 0, Math.PI * 2);
    c.fill();
    if (useCustom && playerCustom.scar === 'eye_scar') {
      c.strokeStyle = '#c1121f';
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(head.x + 5, head.y - 6);
      c.lineTo(head.x + 4, head.y + 5);
      c.stroke();
    }

    // Hair & Hats
    const hatType = useCustom ? playerCustom.hair : outfit.hat;
    if (hatType === 'wild') {
      c.save();
      c.fillStyle = '#0c0c12';
      c.beginPath();
      c.moveTo(head.x - 4, head.y - 9);
      c.lineTo(head.x - 26, head.y - 14 + Math.sin(time * 9) * 3);
      c.lineTo(head.x - 16, head.y - 3);
      c.lineTo(head.x - 28, head.y + 4 + Math.cos(time * 9) * 3);
      c.lineTo(head.x - 8, head.y + 6);
      c.lineTo(head.x + 8, head.y - 7);
      c.closePath();
      c.fill();
      c.restore();
    } else if (hatType === 'short') {
      c.save();
      c.fillStyle = '#0c0c12';
      c.beginPath();
      c.moveTo(head.x - 9, head.y - 2);
      c.lineTo(head.x - 11, head.y - 12);
      c.lineTo(head.x - 2, head.y - 14);
      c.lineTo(head.x + 6, head.y - 11);
      c.lineTo(head.x + 9, head.y - 5);
      c.closePath();
      c.fill();
      c.restore();
    } else if (hatType === 'ronin') {
      c.strokeStyle = glow;
      c.lineWidth = 3.2;
      c.beginPath();
      c.moveTo(head.x - 20, head.y - 6);
      c.lineTo(head.x + 1, head.y - 19);
      c.lineTo(head.x + 22, head.y - 6);
      c.closePath();
      c.stroke();
    } else if (hatType === 'crown') {
      c.strokeStyle = '#ffd166';
      c.lineWidth = 2.8;
      c.beginPath();
      c.moveTo(head.x - 8, head.y - 10);
      c.lineTo(head.x - 9, head.y - 20);
      c.lineTo(head.x - 3, head.y - 14);
      c.lineTo(head.x + 1, head.y - 22);
      c.lineTo(head.x + 5, head.y - 14);
      c.lineTo(head.x + 10, head.y - 20);
      c.lineTo(head.x + 9, head.y - 10);
      c.closePath();
      c.stroke();
    } else if (hatType === 'visor') {
      c.fillStyle = '#00f5d4';
      c.fillRect(head.x + 1, head.y - 4, 11, 4);
    }

    // Front Arm
    c.fillStyle = col;
    drawLimb(shoulder.x, shoulder.y + 2, fElbow.x, fElbow.y, 4.6 * bulk, 3.8 * bulk, c, inkOutline);
    drawLimb(fElbow.x, fElbow.y, fHand.x, fHand.y, 3.8 * bulk, 3.2 * bulk, c, inkOutline);

    // Bandages on Fists (for bare-knuckle / bare cloth!)
    const wep = useCustom ? playerCustom.weapon : 'katana';
    if (useCustom && (wep === 'fist' || playerCustom.cloth === 'bare')) {
      c.save();
      c.fillStyle = '#e5e5e5';
      c.strokeStyle = '#a4161a';
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(fHand.x, fHand.y, wep === 'fist' ? 6.5 : 4.2, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.beginPath();
      c.arc(bHand.x, bHand.y, wep === 'fist' ? 6 : 3.8, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.restore();
    }

    // Weapons
    if (wep === 'katana') {
      c.strokeStyle = glow;
      c.shadowColor = glow;
      c.shadowBlur = 16;
      c.lineWidth = isBoss ? 5 : 3.4;
      c.beginPath();
      c.moveTo(fHand.x, fHand.y);
      c.lineTo(swordTip.x, swordTip.y);
      c.stroke();
      c.strokeStyle = '#ffffff';
      c.lineWidth = isBoss ? 2 : 1.3;
      c.beginPath();
      c.moveTo(fHand.x, fHand.y);
      c.lineTo(swordTip.x, swordTip.y);
      c.stroke();
    } else if (wep === 'greatsword') {
      // Massive heavy battered greatsword!
      const dx = swordTip.x - fHand.x;
      const dy = swordTip.y - fHand.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      c.save();
      c.fillStyle = '#2b2d38';
      c.strokeStyle = glow;
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(fHand.x + nx * 6, fHand.y + ny * 6);
      c.lineTo(swordTip.x + nx * 8, swordTip.y + ny * 8);
      c.lineTo(swordTip.x + (dx / len) * 18, swordTip.y + (dy / len) * 18);
      c.lineTo(swordTip.x - nx * 8, swordTip.y - ny * 8);
      c.lineTo(fHand.x - nx * 6, fHand.y - ny * 6);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
    } else if (wep === 'axe') {
      // Brutal Massive Double-Headed Battle Axe!
      const dx = swordTip.x - fHand.x;
      const dy = swordTip.y - fHand.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const nx = -uy, ny = ux;
      const headX = fHand.x + ux * (len * 0.85);
      const headY = fHand.y + uy * (len * 0.85);
      c.save();
      // Heavy iron shaft
      c.strokeStyle = '#3b2f2f';
      c.lineWidth = 5.5;
      c.beginPath();
      c.moveTo(fHand.x - ux * 16, fHand.y - uy * 16);
      c.lineTo(headX + ux * 12, headY + uy * 12);
      c.stroke();
      // Massive double axe blades
      c.fillStyle = '#252834';
      c.strokeStyle = glow;
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(headX - ux * 8, headY - uy * 8);
      c.quadraticCurveTo(headX + nx * 24, headY + ny * 24, headX + ux * 16 + nx * 22, headY + uy * 16 + ny * 22);
      c.lineTo(headX + ux * 10, headY + uy * 10);
      c.lineTo(headX + ux * 16 - nx * 22, headY + uy * 16 - ny * 22);
      c.quadraticCurveTo(headX - nx * 24, headY - ny * 24, headX - ux * 8, headY - uy * 8);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
    } else if (wep === 'club') {
      // Brutal Heavy Spiked Iron Kanabo (도깨비 철퇴 곤봉!)
      const dx = swordTip.x - fHand.x;
      const dy = swordTip.y - fHand.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const nx = -uy, ny = ux;
      const endX = fHand.x + ux * (len * 1.08);
      const endY = fHand.y + uy * (len * 1.08);
      c.save();
      c.fillStyle = '#2b2d38';
      c.strokeStyle = '#09080f';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(fHand.x + nx * 3.5, fHand.y + ny * 3.5);
      c.lineTo(endX + nx * 11, endY + ny * 11);
      c.arc(endX, endY, 11, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
      c.lineTo(fHand.x - nx * 3.5, fHand.y - ny * 3.5);
      c.closePath();
      c.fill();
      c.stroke();
      // Iron Spikes along the club!
      c.fillStyle = glow;
      for (let sIdx = 1; sIdx <= 4; sIdx++) {
        const frac = 0.35 + sIdx * 0.16;
        const px = fHand.x + ux * len * frac;
        const py = fHand.y + uy * len * frac;
        const w = 5 + sIdx * 1.8;
        c.beginPath();
        c.arc(px + nx * (w + 2), py + ny * (w + 2), 2.8, 0, Math.PI * 2);
        c.arc(px - nx * (w + 2), py - ny * (w + 2), 2.8, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    } else if (wep === 'nunchuck') {
      // Brutal Oversized Heavy Steel Nunchucks (무식한 쌍절곤!)
      const dx = swordTip.x - fHand.x;
      const dy = swordTip.y - fHand.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const bar1EndX = fHand.x + ux * 32;
      const bar1EndY = fHand.y + uy * 32;
      const swing = Math.sin(time * 14) * 0.7;
      const ang2 = Math.atan2(uy, ux) + 1.1 + swing;
      const chainEndX = bar1EndX + Math.cos(ang2) * 18;
      const chainEndY = bar1EndY + Math.sin(ang2) * 18;
      const bar2EndX = chainEndX + Math.cos(ang2 + 0.35) * 34;
      const bar2EndY = chainEndY + Math.sin(ang2 + 0.35) * 34;
      c.save();
      // Glowing Chain
      c.strokeStyle = glow;
      c.lineWidth = 3;
      c.setLineDash([4, 3]);
      c.beginPath();
      c.moveTo(bar1EndX, bar1EndY);
      c.lineTo(chainEndX, chainEndY);
      c.stroke();
      c.setLineDash([]);
      // Heavy Steel Bar 1 & Bar 2
      c.strokeStyle = '#2b2d38';
      c.lineWidth = 9.5;
      c.beginPath();
      c.moveTo(fHand.x - ux * 4, fHand.y - uy * 4);
      c.lineTo(bar1EndX, bar1EndY);
      c.moveTo(chainEndX, chainEndY);
      c.lineTo(bar2EndX, bar2EndY);
      c.stroke();
      c.strokeStyle = glow;
      c.lineWidth = 2.5;
      c.stroke();
      c.restore();
    } else if (wep === 'staff') {
      c.strokeStyle = '#ffd166';
      c.lineWidth = 4.5;
      c.beginPath();
      c.moveTo(fHand.x - (swordTip.x - fHand.x) * 0.45, fHand.y - (swordTip.y - fHand.y) * 0.45);
      c.lineTo(swordTip.x, swordTip.y);
      c.stroke();
    }

    c.restore();
  }

  // --- EP.1 Boss Renderer: Giant Cyber Lion + BORO BREATH LASER ---
  function drawMechaLionBoss(x, y, facing) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing, 1);

    const bodyCol = boss.hitFlash > 0 ? '#ffffff' : boss.freezeTimer > 0 ? '#72efdd' : '#161026';
    const glowCol = boss.state === 'telegraph' && boss.attackType === 'laser'
      ? '#ff9f1c'
      : boss.state === 'attack' && boss.attackType === 'laser'
        ? '#ff4d00'
        : '#ff2d75';

    const breathe = Math.sin(time * 5) * 3;
    const isCharging = boss.state === 'telegraph' && boss.attackType === 'laser';
    const isFiring = boss.state === 'attack' && boss.attackType === 'laser';
    const jawOpen = isCharging ? 14 : isFiring ? 20 : 4;

    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = glowCol;
    ctx.shadowColor = glowCol;
    ctx.shadowBlur = isFiring ? 32 : 20;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Mechanical Whip Tail
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-58, -56 + breathe);
    ctx.quadraticCurveTo(-96, -88 + Math.sin(time * 9) * 14, -108, -60 + Math.cos(time * 9) * 10);
    ctx.stroke();

    // 4 Heavy Mechanical Legs
    const step = boss.airborne ? 12 : Math.sin(time * 7) * 5;
    ctx.lineWidth = 10;
    ctx.beginPath();
    // Back legs
    ctx.moveTo(-42, -46 + breathe); ctx.lineTo(-56, -22); ctx.lineTo(-50 - step, -3);
    ctx.moveTo(-26, -46 + breathe); ctx.lineTo(-36, -22); ctx.lineTo(-28 + step, -3);
    // Front legs
    ctx.moveTo(22, -48 + breathe); ctx.lineTo(30, -24); ctx.lineTo(36 - step, -3);
    ctx.moveTo(36, -48 + breathe); ctx.lineTo(48, -22); ctx.lineTo(54 + step, -3);
    ctx.stroke();

    // Armored Mechanical Lion Torso
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-56, -56 + breathe);
    ctx.lineTo(-14, -76 + breathe);
    ctx.lineTo(42, -74 + breathe);
    ctx.lineTo(50, -44 + breathe);
    ctx.lineTo(-44, -40 + breathe);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Cyber Core Stripe on Torso
    ctx.fillStyle = glowCol;
    ctx.beginPath();
    ctx.moveTo(-26, -58 + breathe);
    ctx.lineTo(24, -62 + breathe);
    ctx.lineTo(18, -52 + breathe);
    ctx.lineTo(-22, -50 + breathe);
    ctx.closePath();
    ctx.fill();

    // Glowing Neon Lion Mane Spikes
    ctx.fillStyle = bodyCol;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(20, -78 + breathe);
    ctx.lineTo(14, -104 + breathe);
    ctx.lineTo(32, -90 + breathe);
    ctx.lineTo(40, -112 + breathe);
    ctx.lineTo(50, -88 + breathe);
    ctx.lineTo(66, -100 + breathe);
    ctx.lineTo(56, -74 + breathe);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Upper Head & Jaw
    ctx.beginPath();
    ctx.moveTo(36, -80 + breathe);
    ctx.lineTo(64, -84 + breathe);
    ctx.lineTo(82, -68 + breathe - jawOpen * 0.35);
    ctx.lineTo(56, -60 + breathe - jawOpen * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lower Jaw (Opens wide for Boro Breath!)
    ctx.beginPath();
    ctx.moveTo(46, -56 + breathe);
    ctx.lineTo(78, -52 + breathe + jawOpen * 0.65);
    ctx.lineTo(68, -42 + breathe + jawOpen * 0.75);
    ctx.lineTo(42, -46 + breathe);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fierce Glowing Eye
    ctx.fillStyle = isCharging || isFiring ? '#ffd166' : '#ff2d75';
    ctx.beginPath();
    ctx.moveTo(56, -76 + breathe);
    ctx.lineTo(68, -73 + breathe);
    ctx.lineTo(60, -70 + breathe);
    ctx.closePath();
    ctx.fill();

    // Mouth Origin for Boro Breath
    const mouthX = 76;
    const mouthY = -58 + breathe;

    // Charging Boro Breath Energy Orb
    if (isCharging) {
      const chargeProg = Math.min(1, 1 - boss.stateTimer / 0.95);
      const orbR = 10 + chargeProg * 26 + Math.sin(time * 40) * 4;
      ctx.save();
      ctx.fillStyle = '#ff6b35';
      ctx.shadowColor = '#ff9f1c';
      ctx.shadowBlur = 35;
      ctx.beginPath();
      ctx.arc(mouthX + 10, mouthY, orbR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(mouthX + 10, mouthY, orbR * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // FIRING BORO BREATH LASER BEAM!
    if (isFiring) {
      const beamLen = W + 200;
      const pulse = Math.sin(time * 65) * 7;
      ctx.save();
      // Outer blazing aura
      ctx.fillStyle = 'rgba(255, 65, 0, 0.45)';
      ctx.shadowColor = '#ff4d00';
      ctx.shadowBlur = 45;
      ctx.fillRect(mouthX, mouthY - 38 - pulse * 0.5, beamLen, 76 + pulse);

      // Mid fiery beam
      ctx.fillStyle = '#ff9f1c';
      ctx.fillRect(mouthX, mouthY - 22 - pulse * 0.3, beamLen, 44 + pulse * 0.6);

      // Blinding white core
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(mouthX, mouthY - 10, beamLen, 20);

      // Muzzle flare
      ctx.beginPath();
      ctx.arc(mouthX + 4, mouthY, 34 + pulse * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  // --- EP.2 Boss Renderer: Cyber Ape King (Pre-Human Mimic!) ---
  function drawMechaApeBoss(x, y, facing) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing, 1);

    const bodyCol = boss.hitFlash > 0 ? '#ffffff' : boss.freezeTimer > 0 ? '#72efdd' : '#18102b';
    const isThrust = (boss.state === 'telegraph' || boss.state === 'attack') && boss.attackType === 'mimic_thrust';
    const isUpper = (boss.state === 'telegraph' || boss.state === 'attack') && boss.attackType === 'mimic_upper';
    const glowCol = isThrust ? '#00f5ff' : isUpper ? '#c77dff' : '#b388ff';

    const breathe = Math.sin(time * 5.5) * 3;
    const lean = isThrust ? 22 : isUpper ? -6 : 10;

    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = glowCol;
    ctx.shadowColor = glowCol;
    ctx.shadowBlur = 22;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Curled Mechanical Monkey Tail
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-22, -46 + breathe);
    ctx.bezierCurveTo(-76, -54 + breathe, -86, -116 + breathe, -54, -108 + breathe);
    ctx.stroke();

    // Muscular Semi-Bipedal Legs
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(-10, -48 + breathe); ctx.lineTo(-28, -24); ctx.lineTo(-26, -3);
    ctx.moveTo(10, -48 + breathe);  ctx.lineTo(24, -24);  ctx.lineTo(28, -3);
    ctx.stroke();

    // Hulking Hunched Ape Torso (wider chest, evolving toward human!)
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-22, -46 + breathe);
    ctx.lineTo(-20 + lean * 0.4, -96 + breathe);
    ctx.lineTo(28 + lean * 0.6, -98 + breathe);
    ctx.lineTo(22, -44 + breathe);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Chest Learning Core ("Data Sync")
    ctx.fillStyle = glowCol;
    ctx.beginPath();
    ctx.arc(6 + lean * 0.5, -74 + breathe, 8, 0, Math.PI * 2);
    ctx.fill();

    // Ape Head + Mechanical Ears + Glowing Mimic Visor
    const hx = 14 + lean * 0.8;
    const hy = -112 + breathe;
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.arc(hx, hy, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Ears
    ctx.beginPath();
    ctx.arc(hx - 17, hy - 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Visor
    ctx.fillStyle = glowCol;
    ctx.fillRect(hx + 2, hy - 6, 16, 6);

    // Back Arm
    ctx.strokeStyle = glowCol;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(-12 + lean * 0.4, -88 + breathe);
    ctx.lineTo(-30, -56 + breathe);
    ctx.lineTo(-18, -30 + breathe);
    ctx.stroke();

    // Front Mimic Arm + Holographic Mimicked Sword!
    let handX = 44 + lean, handY = -44 + breathe;
    let tipX = 96 + lean, tipY = -66 + breathe;
    if (isThrust) {
      handX = 64 + lean; handY = -68 + breathe;
      tipX = 148 + lean; tipY = -68 + breathe;
    } else if (isUpper) {
      handX = 36 + lean; handY = -126 + breathe;
      tipX = 56 + lean; tipY = -196 + breathe;
    }

    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(20 + lean * 0.6, -88 + breathe);
    ctx.lineTo((20 + lean * 0.6 + handX) * 0.5 + 8, (handY - 88 + breathe) * 0.5 + 8);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    // Holographic Mimicked Neon Blade
    ctx.strokeStyle = glowCol;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(handX, handY);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(handX, handY);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    ctx.restore();
  }

  // --- EP.5 Boss Renderer: SINGULARITY-Ω (Self-Evolving Cosmic Machine God!) ---
  function drawSingularityBoss(x, y, facing) {
    ctx.save();
    const hover = Math.sin(time * 4) * 10;
    ctx.translate(x, y - 85 + hover);
    ctx.scale(facing, 1);

    const glowCol = boss.phase2 ? '#ff2d75' : '#00f5ff';
    const coreCol = boss.hitFlash > 0 ? '#ffffff' : (boss.freezeTimer > 0 ? '#72efdd' : '#0d1022');
    ctx.shadowColor = glowCol;
    ctx.shadowBlur = 28;

    // Rotating Outer Orbital Rings
    for (let r = 0; r < 2; r++) {
      ctx.save();
      ctx.rotate(time * (r === 0 ? 1.6 : -2.2));
      ctx.strokeStyle = r === 0 ? glowCol : '#ffd166';
      ctx.lineWidth = r === 0 ? 3.5 : 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 74 - r * 14, 24 + r * 36, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Orbiting laser nodes
      for (let n = 0; n < 4; n++) {
        const a = (n / 4) * Math.PI * 2;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * (74 - r * 14), Math.sin(a) * (24 + r * 36), 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Floating Armored Deity Monolith Body
    ctx.fillStyle = coreCol;
    ctx.strokeStyle = glowCol;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.lineTo(36, -12);
    ctx.lineTo(22, 48);
    ctx.lineTo(0, 62);
    ctx.lineTo(-22, 48);
    ctx.lineTo(-36, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // All-Seeing Singularity Eye
    ctx.fillStyle = glowCol;
    ctx.beginPath();
    ctx.ellipse(6, -8, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(10, -8, 5, 0, Math.PI * 2);
    ctx.fill();

    // Supernova Laser Charging / Firing
    const isCharging = boss.state === 'telegraph' && boss.attackType === 'laser';
    const isFiring = boss.state === 'attack' && boss.attackType === 'laser';
    if (isCharging) {
      const orbR = 14 + Math.sin(time * 38) * 5;
      ctx.fillStyle = glowCol;
      ctx.beginPath();
      ctx.arc(38, -8, orbR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(38, -8, orbR * 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (isFiring) {
      const beamLen = W + 220;
      const pulse = Math.sin(time * 70) * 8;
      ctx.fillStyle = 'rgba(0, 245, 255, 0.35)';
      ctx.fillRect(30, -46 - pulse * 0.5, beamLen, 76 + pulse);
      ctx.fillStyle = glowCol;
      ctx.fillRect(30, -26 - pulse * 0.3, beamLen, 36 + pulse * 0.6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(30, -14, beamLen, 12);
    }

    ctx.restore();
  }

  function drawScarf(offsetX, offsetY, outfit) {
    if (!outfit.scarfColor || player.scarfPoints.length < 2) return;
    ctx.save();
    ctx.strokeStyle = outfit.scarfColor;
    ctx.shadowColor = outfit.scarfColor;
    ctx.shadowBlur = 12;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    player.scarfPoints.forEach((p, idx) => {
      const px = p.x + offsetX;
      const py = p.y + offsetY;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.restore();
  }

  // --- Rendering ---
  function draw() {
    ctx.fillStyle = '#060812';
    ctx.fillRect(0, 0, W, H);

    const sx = (Math.random() - 0.5) * shake;
    const sy = (Math.random() - 0.5) * shake;
    ctx.save();
    ctx.translate(sx, sy);

    const outfit = getOutfit();

    if (state === 'lobby') {
      // Stylish preview in background
      drawCyberGrid(0, 0);
      drawStickman(W * 0.5, H * 0.48, 1.5, 1, 'idle', outfit);
    } else if (state === 'wave' || state === 'augment' || state === 'boss_intro' || state === 'story') {
      const camX = W * 0.5 - player.x;
      const camY = H * 0.5 - player.y;
      drawCyberGrid(camX, camY);

      ctx.save();
      ctx.translate(camX, camY);

      // Gems (3등급 색상: 초록 1 / 파랑 2 / 금색 5)
      for (const g of gems) {
        const gCol = g.val >= 5 ? '#ffd166' : (g.val >= 2 ? '#38bdf8' : '#34d399');
        const gRad = g.val >= 5 ? 6.5 : (g.val >= 2 ? 5.2 : 4.2);
        ctx.fillStyle = gCol;
        ctx.shadowColor = gCol;
        ctx.shadowBlur = g.val >= 5 ? 14 : 9;
        ctx.beginPath();
        ctx.arc(g.x, g.y, gRad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // Pickups (🧲 자석 / 🍖 회복 고기 / 💣 네온 폭탄)
      for (const p of pickups) {
        const pulse = 1 + Math.sin(time * 8 + p.x) * 0.14;
        const pCol = p.type === 'magnet' ? '#38bdf8' : (p.type === 'meat' ? '#34d399' : '#ffd166');
        const icon = p.type === 'magnet' ? '🧲' : (p.type === 'meat' ? '🍖' : '💣');
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.strokeStyle = pCol;
        ctx.shadowColor = pCol;
        ctx.shadowBlur = 16;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.font = '16px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(icon, 0, 1);
        ctx.restore();
      }

      // Enemies (5종 차별화: 일반 / 고속 러셔 / 원거리 사수 / 거대 탱커 / 황금 엘리트!)
      for (const e of enemies) {
        const ef = player.x >= e.x ? 1 : -1;
        const s = Math.sin(time * (e.type === 'rusher' ? 28 : 18) + e.x * 0.12);
        const eScale = e.scale || 0.78;
        ctx.save();
        ctx.translate(e.x, e.y + 8);
        ctx.scale(ef * eScale, eScale);
        const ec = e.hitFlash > 0 ? '#ffffff' : (e.type === 'elite' ? '#2c1708' : '#1b1429');
        const typeGlow =
          e.type === 'elite' ? '#ffd166'
          : e.type === 'tank' ? '#ff1744'
          : e.type === 'shooter' ? '#d946ef'
          : e.type === 'rusher' ? '#fb923c'
          : (currentEpisode === 1 ? '#ff2d75' : '#b388ff');
        const eg = e.hitFlash > 0 ? '#ffffff' : typeGlow;
        ctx.fillStyle = ec;
        ctx.strokeStyle = eg;
        ctx.shadowColor = eg;
        ctx.shadowBlur = e.type === 'elite' ? 20 : 10;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (currentEpisode === 1) {
          // Mechanical Tail
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(-16, -14);
          ctx.lineTo(-26, -22 + s * 4);
          ctx.stroke();

          // 4 Galloping Mechanical Legs
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(-12, -11); ctx.lineTo(-14 - s * 9, 0);
          ctx.moveTo(-7, -11);  ctx.lineTo(-5 + s * 8, 0);
          ctx.moveTo(8, -11);   ctx.lineTo(12 + s * 9, 0);
          ctx.moveTo(13, -11);  ctx.lineTo(9 - s * 8, 0);
          ctx.stroke();

          // Sleek Armored Beast Body
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(0, -14, 17, 7, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Angular Wolf/Cat Head + Sharp Ears
          ctx.beginPath();
          ctx.moveTo(11, -19);
          ctx.lineTo(15, -29);
          ctx.lineTo(20, -21);
          ctx.lineTo(29, -15);
          ctx.lineTo(22, -10);
          ctx.lineTo(12, -11);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ff2d75';
          ctx.beginPath();
          ctx.arc(21, -17, 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (currentEpisode === 2) {
          // EP.2: Agile Mechanical Monkey (semi-bipedal, long swinging arms, curled tail!)
          const hop = Math.abs(s) * 5;
          // Curled Mechanical Tail
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(-8, -18 - hop);
          ctx.quadraticCurveTo(-24, -30 - hop, -16, -38 - hop);
          ctx.stroke();
          // Legs
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(-4, -16 - hop); ctx.lineTo(-8 - s * 8, -hop);
          ctx.moveTo(4, -16 - hop);  ctx.lineTo(10 + s * 8, -hop);
          ctx.stroke();
          // Hunched Ape Torso
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(2, -24 - hop, 10, 11, 0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Long Swinging Ape Arms
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(7, -29 - hop);
          ctx.lineTo(18 + s * 10, -16 - hop);
          ctx.lineTo(22 + s * 12, -6 - hop);
          ctx.stroke();
          // Round Monkey Head + Ears
          ctx.beginPath();
          ctx.arc(10, -37 - hop, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#00f5ff';
          ctx.fillRect(11, -39 - hop, 6, 2.5);
        } else {
          // EP.3: Humanoid Mech Stickmen | EP.4: Golden/Dark Immortal Clones!
          const isEp4 = currentEpisode === 4;
          const col = e.hitFlash > 0 ? '#ffffff' : (isEp4 ? '#ffd166' : '#ff2d75');
          ctx.fillStyle = isEp4 ? '#1d1508' : '#1b102c';
          ctx.strokeStyle = col;
          ctx.shadowColor = col;
          ctx.lineWidth = 4.5;
          // Legs
          ctx.beginPath();
          ctx.moveTo(0, -22); ctx.lineTo(-4 + s * 13, -11); ctx.lineTo(-8 + s * 18, 0);
          ctx.moveTo(0, -22); ctx.lineTo(4 - s * 13, -11);  ctx.lineTo(6 - s * 18, 0);
          ctx.stroke();
          // Torso
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(0, -22); ctx.lineTo(7, -42);
          ctx.stroke();
          // Head
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(9, -51, 7, 0, Math.PI * 2);
          ctx.fill();
          // Glowing Sword
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(14, -36); ctx.lineTo(36, -46);
          ctx.stroke();
        }

        ctx.restore();
      }

      // Shockwaves & Chain Lightnings (Musou FX!)
      for (const sw of shockwaves) {
        const a = Math.max(0, sw.life / sw.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = sw.color;
        ctx.shadowColor = sw.color;
        ctx.shadowBlur = 18;
        ctx.lineWidth = 5 * a + 1;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      for (const ln of lightnings) {
        const a = Math.max(0, ln.life / ln.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = ln.color;
        ctx.shadowColor = ln.color;
        ctx.shadowBlur = 16;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ln.x1, ln.y1);
        const mx = (ln.x1 + ln.x2) * 0.5 + (Math.random() - 0.5) * 26;
        const my = (ln.y1 + ln.y2) * 0.5 + (Math.random() - 0.5) * 26;
        ctx.lineTo(mx, my);
        ctx.lineTo(ln.x2, ln.y2);
        ctx.stroke();
        ctx.restore();
      }

      // Orbital Shadow Blades
      if (player.augments.left) {
        for (let b = 0; b < 2; b++) {
          const oa = time * 5.2 + b * Math.PI;
          const bx = player.x + Math.cos(oa) * 86;
          const by = player.y + Math.sin(oa) * 86;
          ctx.save();
          ctx.fillStyle = player.augments.left.color;
          ctx.shadowColor = player.augments.left.color;
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.arc(bx, by, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Afterimages in wave
      for (const ai of player.afterimages) {
        drawStickman(ai.x, ai.y + 18, 0.85, ai.facing, ai.pose, { ...outfit, bodyColor: ai.color }, ai.alpha * 0.5);
      }

      // Player
      drawScarf(0, 0, outfit);
      const blink = player.invuln > 0 && Math.floor(time * 20) % 2 === 0 ? 0.45 : 1;
      drawStickman(player.x, player.y + 18, 0.85, player.facing, player.pose, outfit, blink);

      // 탱커 & 엘리트 머리 위 전용 HP바
      for (const e of enemies) {
        if (e.type !== 'tank' && e.type !== 'elite') continue;
        const bw = e.type === 'elite' ? 68 : 42;
        const bh = e.type === 'elite' ? 7 : 5;
        const by = e.y - (e.type === 'elite' ? 54 : 36);
        const ratio = Math.max(0, Math.min(1, e.hp / (e.maxHp || 1)));
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
        ctx.fillRect(e.x - bw * 0.5, by, bw, bh);
        ctx.fillStyle = e.type === 'elite' ? '#ffd166' : '#ff2d75';
        ctx.fillRect(e.x - bw * 0.5, by, bw * ratio, bh);
        ctx.restore();
      }

      // 원거리 적 탄환 (붉은/황금 에너지 오브)
      for (const b of enemyBullets) {
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = b.color || '#f43f5e';
        ctx.shadowColor = b.color || '#f43f5e';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      drawSlashes();
      drawParticles();
      drawFloatTexts();
      ctx.restore();

      // 웨이브 경고 배너 (포위 러시 / 엘리트 출현!)
      if (waveAlertTimer > 0 && waveAlertText) {
        ctx.save();
        const alpha = Math.min(1, waveAlertTimer * 1.4) * (0.78 + Math.sin(time * 16) * 0.22);
        ctx.globalAlpha = alpha;
        const bw = Math.min(W - 32, 540);
        const bx = (W - bw) * 0.5;
        const by = 112;
        ctx.fillStyle = 'rgba(20, 6, 18, 0.88)';
        ctx.strokeStyle = '#ff2d75';
        ctx.shadowColor = '#ff2d75';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 2;
        ctx.fillRect(bx, by, bw, 42);
        ctx.strokeRect(bx, by, bw, 42);
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffd166';
        ctx.font = 'bold 17px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(waveAlertText, W * 0.5, by + 21);
        ctx.restore();
      }

      // Virtual Joystick Visual
      if (pointer.active && state === 'wave') {
        ctx.save();
        ctx.strokeStyle = 'rgba(0,245,212,0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pointer.startX, pointer.startY, 40, 0, Math.PI * 2);
        ctx.stroke();
        const dx = pointer.currX - pointer.startX;
        const dy = pointer.currY - pointer.startY;
        const d = Math.min(36, Math.hypot(dx, dy));
        const a = Math.atan2(dy, dx);
        ctx.fillStyle = 'rgba(0,245,212,0.75)';
        ctx.beginPath();
        ctx.arc(pointer.startX + Math.cos(a) * d, pointer.startY + Math.sin(a) * d, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (state === 'boss' || state === 'result') {
      drawBossArena();

      // Afterimages
      for (const ai of player.afterimages) {
        drawStickman(ai.x, ai.y, 1.2, ai.facing, ai.pose, { ...outfit, bodyColor: ai.color }, ai.alpha * 0.55);
      }

      // Player
      drawScarf(0, 0, outfit);
      const blink = player.invuln > 0 && Math.floor(time * 20) % 2 === 0 ? 0.5 : 1;
      drawStickman(player.x, player.y, 1.2, player.facing, player.pose, outfit, blink);

      // Final Boss Renderer (EP.1 Lion | EP.2 Ape | EP.3 Fake Immortal | EP.4 True Immortal!)
      if (boss.hp > 0) {
        const bFacing = boss.state === 'attack' && (boss.attackType === 'laser' || boss.attackType === 'mimic_thrust')
          ? (boss.laserDir || -1)
          : (player.x >= boss.x ? 1 : -1);

        // Shadow on floor
        ctx.fillStyle = currentEpisode === 4 ? 'rgba(255,209,102,0.38)' : currentEpisode === 1 ? 'rgba(255,45,117,0.32)' : 'rgba(179,136,255,0.35)';
        ctx.beginPath();
        ctx.ellipse(boss.x, boss.groundY + 5, currentEpisode <= 2 ? 62 : 42, 11, 0, 0, Math.PI * 2);
        ctx.fill();

        if (currentEpisode === 1) {
          drawMechaLionBoss(boss.x, boss.y, bFacing);
        } else if (currentEpisode === 2) {
          drawMechaApeBoss(boss.x, boss.y, bFacing);
        } else if (currentEpisode === 3) {
          // EP.3: Humanoid Fake Immortal (glitchy mechanical silhouette mimicking Immortal!)
          const glitchX = Math.random() < 0.18 ? (Math.random() - 0.5) * 8 : 0;
          const bPose = boss.attackType === 'mimic_thrust' && boss.state !== 'idle' ? 'thrust'
            : boss.attackType === 'mimic_upper' && boss.state !== 'idle' ? 'upper'
            : boss.attackType === 'mimic_slam' && boss.state !== 'idle' ? 'slam' : 'idle';
          const fakeOutfit = {
            bodyColor: boss.hitFlash > 0 ? '#ffffff' : boss.freezeTimer > 0 ? '#72efdd' : '#1b102c',
            glowColor: boss.state === 'telegraph' ? '#00f5ff' : '#ff2d75',
            hat: 'visor',
            wings: false
          };
          drawStickman(boss.x + glitchX, boss.y, 1.48, bFacing, bPose, fakeOutfit, 1, true);
        } else if (currentEpisode === 4) {
          // EP.4: TRUE IMMORTAL (ORIGIN-00 — Golden + Crimson Aura, Crown & Wings!)
          const bPose = boss.attackType === 'mimic_thrust' && boss.state !== 'idle' ? 'thrust'
            : boss.attackType === 'mimic_upper' && boss.state !== 'idle' ? 'upper'
            : boss.attackType === 'mimic_slam' && boss.state !== 'idle' ? 'slam'
            : boss.attackType === 'origin_ult' && boss.state !== 'idle' ? 'slash' : 'idle';
          const trueOutfit = {
            bodyColor: boss.hitFlash > 0 ? '#ffffff' : boss.freezeTimer > 0 ? '#72efdd' : (boss.phase2 ? '#fff4cc' : '#0f0c18'),
            glowColor: boss.phase2 ? '#ff2d75' : '#ffd166',
            hat: 'crown',
            wings: true
          };
          if (boss.phase2) {
            ctx.save();
            ctx.strokeStyle = 'rgba(255, 209, 102, 0.55)';
            ctx.shadowColor = '#ffd166';
            ctx.shadowBlur = 28;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(boss.x, boss.y - 68, 66 + Math.sin(time * 14) * 6, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          drawStickman(boss.x, boss.y, 1.55, bFacing, bPose, trueOutfit, 1, true);
        } else {
          // EP.5: SINGULARITY-Ω (Self-Evolving Machine God!)
          drawSingularityBoss(boss.x, boss.y, bFacing);
        }
      }

      drawSlashes();
      drawParticles();
      drawFloatTexts();

      // Mouse/Touch swipe visual indicator in boss mode
      if (pointer.active && state === 'boss') {
        ctx.save();
        ctx.strokeStyle = 'rgba(0, 245, 212, 0.75)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(pointer.startX, pointer.startY);
        ctx.lineTo(pointer.currX, pointer.currY);
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();

    if (flashAlpha > 0) {
      ctx.fillStyle = flashColor;
      ctx.globalAlpha = flashAlpha;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }
  }

  function drawCyberGrid(ox, oy) {
    const step = 54;
    ctx.strokeStyle = 'rgba(0, 245, 255, 0.08)';
    ctx.lineWidth = 1;
    const startX = ((ox % step) + step) % step;
    const startY = ((oy % step) + step) % step;
    ctx.beginPath();
    for (let x = startX; x < W; x += step) {
      ctx.moveTo(x, 0); ctx.lineTo(x, H);
    }
    for (let y = startY; y < H; y += step) {
      ctx.moveTo(0, y); ctx.lineTo(W, y);
    }
    ctx.stroke();
  }

  function drawBossArena() {
    const gY = H * 0.7;
    // Neon sky gradient
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#09061a');
    grad.addColorStop(0.7, '#140b2e');
    grad.addColorStop(1, '#060812');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle vertical cyber pillars
    ctx.fillStyle = 'rgba(0, 245, 255, 0.04)';
    for (let i = 1; i < 6; i++) {
      ctx.fillRect((W / 6) * i - 14, 0, 28, gY);
    }

    // Glowing Floor Line
    ctx.strokeStyle = '#00f5d4';
    ctx.shadowColor = '#00f5d4';
    ctx.shadowBlur = 18;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, gY + 2);
    ctx.lineTo(W, gY + 2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Perspective floor grid
    ctx.strokeStyle = 'rgba(0, 245, 255, 0.14)';
    ctx.lineWidth = 1;
    for (let i = -6; i <= 6; i++) {
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + i * 75, gY + 2);
      ctx.lineTo(W * 0.5 + i * 180, H);
      ctx.stroke();
    }

    // Neon Floor Cracks from Air Slams!
    for (const cr of floorCracks) {
      const a = Math.max(0, cr.life / cr.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = cr.color;
      ctx.shadowColor = cr.color;
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cr.x - 52, cr.y + 8);
      ctx.lineTo(cr.x - 18, cr.y + 2);
      ctx.lineTo(cr.x, cr.y + 18);
      ctx.lineTo(cr.x + 22, cr.y + 3);
      ctx.lineTo(cr.x + 56, cr.y + 12);
      ctx.moveTo(cr.x - 18, cr.y + 2);
      ctx.lineTo(cr.x - 32, cr.y + 26);
      ctx.moveTo(cr.x + 22, cr.y + 3);
      ctx.lineTo(cr.x + 34, cr.y + 28);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawSlashes() {
    for (const s of slashes) {
      const a = s.life / s.maxLife;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 20;

      if (s.type === 'line') {
        ctx.lineWidth = 7 * a + 2;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();
      } else if (s.type === 'upper') {
        ctx.lineWidth = 8 * a;
        ctx.beginPath();
        ctx.arc(s.x - 10, s.y - 20, 65, -Math.PI * 0.85, Math.PI * 0.15);
        ctx.stroke();
      } else if (s.type === 'slam') {
        ctx.lineWidth = 6 * a;
        const rad = (1 - a) * 140 + 20;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, rad, rad * 0.25, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.lineWidth = 6 * a + 2;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, s.a - 0.9, s.a + 0.9);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawParticles() {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = p.life / p.maxLife;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      ctx.restore();
    }
  }

  function drawFloatTexts() {
    for (const f of floatTexts) {
      ctx.save();
      ctx.globalAlpha = f.life / f.maxLife;
      ctx.font = `900 ${f.size}px Pretendard, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = f.color;
      ctx.shadowColor = f.color;
      ctx.shadowBlur = 10;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
  }

  // --- Main Loop ---
  let lastTs = performance.now();
  function loop(ts) {
    let dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    time += dt;

    if (hitStop > 0) {
      hitStop -= dt;
      dt = 0;
    } else if (slowMo > 0) {
      slowMo -= dt;
      dt *= 0.28;
    }

    if (state === 'wave') {
      updateWave(dt);
      updateCommon(dt);
    } else if (state === 'boss') {
      updateBoss(dt);
      updateCommon(dt);
    } else if (state === 'result' || state === 'boss_intro') {
      updateCommon(dt);
    }

    draw();

    // Live Customizer Preview Canvas
    if (pCtx && customOverlay && !customOverlay.classList.contains('hidden')) {
      pCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
      // Gritty floor shadow
      pCtx.fillStyle = 'rgba(0,0,0,0.45)';
      pCtx.beginPath();
      pCtx.ellipse(140, 248, 56, 11, 0, 0, Math.PI * 2);
      pCtx.fill();
      drawStickman(135, 245, 2.05, 1, previewPose, getOutfit(), 1, false, pCtx);
    }

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
