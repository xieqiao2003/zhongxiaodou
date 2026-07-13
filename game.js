const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

// ========== 游戏状态 ==========
let plantStage = 0;       // 0=种子, 1=小苗, 2=小树(完成)
let consecutiveDays = 0;
let lastWaterDate = null;
let messageTimer = null;

// ========== 台词库 ==========
const dialogues = {
  zhuYing: [
    "人生如棋，落子无悔。",
    "小光，你来看我啦？",
    "越急越乱，慢慢来。",
    "植物生长得慢，但你要对我有耐心。",
    "比起找到神之一手，我更喜欢陪你一起晒晒太阳。"
  ],
  shiGuang: [
    "又长高了一毫米，什么时候才能和褚嬴一样高啊？",
    "春天种下一颗红豆，秋天收获一个褚小嬴。",
    "十年树木，百年树人，想见你应该不用一千年那么远吧。",
    "听说植物也会喜欢音乐，你想不想看天元杯比赛录像？",
    "今天太阳不错，加油光合作用吧！"
  ],
  default: [
    "水滴渗进土壤，一片宁静。",
    "豆苗似乎轻轻摇了摇叶子。"
  ]
};

// ========== 日期工具 ==========
function getTodayString() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getYesterdayString(todayStr) {
  const today = new Date(todayStr);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const y = yesterday.getFullYear();
  const m = String(yesterday.getMonth() + 1).padStart(2, '0');
  const d = String(yesterday.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// ========== 存档读档 ==========
function saveGame() {
  localStorage.setItem('pixelPlantSave', JSON.stringify({
    plantStage, consecutiveDays, lastWaterDate
  }));
}

function loadGame() {
  const saved = localStorage.getItem('pixelPlantSave');
  if (saved) {
    const data = JSON.parse(saved);
    plantStage = data.plantStage;
    consecutiveDays = data.consecutiveDays;
    lastWaterDate = data.lastWaterDate;
  }
}

// ========== 对话框（HTML） ==========
function showMessage(text) {
  const box = document.getElementById('messageBox');
  if (!box) return;
  box.textContent = text;
  if (messageTimer) clearTimeout(messageTimer);
  messageTimer = setTimeout(() => {
    box.textContent = '';
  }, 5000);
}

// ========== 随机台词（跨角色） ==========
function showRandomDialogue() {
  // 收集所有台词
  const all = [...dialogues.zhuYing, ...dialogues.shiGuang, ...dialogues.default];
  const randomText = all[Math.floor(Math.random() * all.length)];
  showMessage(randomText);
}

// ========== 浇水逻辑 ==========
function handleCanvasClick() {
  const todayStr = getTodayString();

  // 检查今天是否已经浇过水
  if (lastWaterDate === todayStr) {
    // 已经浇过水 → 只显示一句随机台词
    showRandomDialogue();
    return;
  }

  // === 未浇水，执行正常浇水流程 ===
  if (lastWaterDate === null) {
    consecutiveDays = 1;
  } else {
    const yesterdayStr = getYesterdayString(todayStr);
    if (lastWaterDate === yesterdayStr) {
      consecutiveDays += 1;
    } else {
      consecutiveDays = 1;
    }
  }

  lastWaterDate = todayStr;
  checkGrowth();
  saveGame();

  // 浇水后触发成长相关台词，但同时也可能混入随机台词
  triggerDialogue();
  drawScene();
}

function checkGrowth() {
  if (plantStage === 0 && consecutiveDays >= 3) {
    plantStage = 1;
    consecutiveDays = 0;
    showMessage("🌱 种子发芽了！长出了一棵小豆苗！");
  } else if (plantStage === 1 && consecutiveDays >= 3) {
    plantStage = 2;
    consecutiveDays = 0;
    showMessage("🌸 豆苗长成了小树！两个小人出现在树枝上～");
  }
}

function triggerDialogue() {
  let pool;
  if (plantStage === 2) {
    pool = Math.random() < 0.5 ? dialogues.zhuYing : dialogues.shiGuang;
  } else if (plantStage === 1) {
    pool = Math.random() < 0.7 ? dialogues.shiGuang : dialogues.zhuYing;
  } else {
    pool = dialogues.shiGuang;
  }
  const randomIndex = Math.floor(Math.random() * pool.length);
  showMessage(pool[randomIndex]);
}

// ========== 像素小人定义（不变） ==========
const zhuYing = [
  [0,0,0,0,0,2,2,2,2,0,0,0,0,0,0,0],
  [0,0,0,0,2,1,2,1,2,2,0,0,0,0,0,0],
  [0,0,0,0,2,1,1,1,1,2,6,0,0,0,0,0],
  [0,0,0,0,0,1,1,1,1,0,6,6,0,0,0,0],
  [0,0,0,0,0,3,3,1,3,3,0,0,0,0,0,0],
  [0,0,0,0,3,3,3,3,3,3,3,0,0,0,0,0],
  [0,0,0,3,3,1,3,3,1,3,3,3,0,0,0,0],
  [0,0,3,3,3,3,4,4,3,3,3,3,3,0,0,0],
  [0,0,0,3,3,5,5,5,5,3,3,3,0,0,0,0],
  [0,0,0,0,3,5,3,3,5,3,3,0,0,0,0,0],
  [0,0,0,0,3,3,3,3,3,3,3,0,0,0,0,0],
  [0,0,0,0,0,3,3,3,3,3,0,0,0,0,0,0],
  [0,0,0,0,0,0,3,3,3,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,3,3,3,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,2,2,2,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
];

const shiGuang = [
  [0,0,0,0,2,2,2,2,0,0,0,0,0,0,0,0],
  [0,0,0,2,2,1,1,2,2,0,0,0,0,0,0,0],
  [0,0,0,2,1,1,1,1,2,2,0,0,0,0,0,0],
  [0,0,0,0,1,1,1,1,1,2,0,0,0,0,0,0],
  [0,0,0,0,3,3,1,3,3,0,0,0,0,0,0,0],
  [0,0,0,3,3,3,3,3,3,3,0,0,0,0,0,0],
  [0,0,3,3,3,1,3,1,3,3,3,0,0,0,0,0],
  [0,3,3,3,3,3,4,3,3,3,3,3,0,0,0,0],
  [0,0,3,3,3,3,4,3,3,3,3,0,0,0,0,0],
  [0,0,0,0,4,4,4,4,4,0,0,0,0,0,0,0],
  [0,0,0,0,4,4,4,4,4,0,0,0,0,0,0,0],
  [0,0,0,0,0,4,4,4,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,4,4,4,0,0,0,0,0,0,0,0],
  [0,0,0,0,5,5,5,5,5,5,0,0,0,0,0,0],
  [0,0,0,0,0,5,5,5,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
];

function getZhuYingColor(idx) {
  const map = {
    1: '#fbe0c3', 2: '#2b2b2b', 3: '#dce4f0',
    4: '#8e9cc4', 5: '#f5e6d3', 6: '#4a4a5a'
  };
  return map[idx];
}

function getShiGuangColor(idx) {
  const map = {
    1: '#fbe0c3', 2: '#6b4e31', 3: '#f7d44a',
    4: '#4a6274', 5: '#6b4e31'
  };
  return map[idx];
}

function drawSprite(sprite, x, y, colorFn) {
  for (let row = 0; row < 16; row++) {
    for (let col = 0; col < 16; col++) {
      const idx = sprite[row][col];
      if (idx !== 0) {
        ctx.fillStyle = colorFn(idx);
        ctx.fillRect(x + col, y + row, 1, 1);
      }
    }
  }
}

// ========== 场景元素 ==========
function drawPot() {
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(16, 58, 32, 6);
  ctx.fillStyle = '#a0522d';
  ctx.fillRect(15, 56, 34, 2);
  ctx.fillStyle = '#5c3a1e';
  ctx.fillRect(17, 63, 30, 1);
  ctx.fillStyle = '#4a3020';
  ctx.fillRect(17, 55, 30, 2);
}

function drawSeed() {
  ctx.fillStyle = '#81c784';
  ctx.fillRect(31, 54, 2, 2);
}

function drawSprout() {
  ctx.fillStyle = '#66bb6a';
  for (let i = 0; i < 10; i++) {
    ctx.fillRect(31, 45 + i, 1, 1);
  }
  ctx.fillStyle = '#81c784';
  ctx.fillRect(28, 46, 3, 2);
  ctx.fillRect(29, 44, 1, 2);
  ctx.fillRect(33, 46, 3, 2);
  ctx.fillRect(34, 44, 1, 2);
}

function drawTree() {
  ctx.fillStyle = '#6d4c41';
  ctx.fillRect(30, 38, 4, 18);
  ctx.fillStyle = '#388e3c';
  ctx.fillRect(26, 28, 12, 12);
  ctx.fillRect(24, 30, 2, 8);
  ctx.fillRect(38, 30, 2, 8);
  ctx.fillRect(26, 26, 12, 2);
  ctx.fillRect(26, 40, 12, 2);
  ctx.fillStyle = '#4caf50';
  ctx.fillRect(28, 30, 4, 4);
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(24, 36, 6, 2);
  ctx.fillRect(34, 36, 6, 2);
}

// ========== 主绘制 ==========
function drawScene() {
  ctx.clearRect(0, 0, 64, 64);
  drawPot();

  if (plantStage === 0) {
    drawSeed();
    drawSprite(shiGuang, 6, 48, getShiGuangColor);
  } else if (plantStage === 1) {
    drawSprout();
    drawSprite(shiGuang, 28, 32, getShiGuangColor);
  } else if (plantStage === 2) {
    drawTree();
    drawSprite(zhuYing, 14, 20, getZhuYingColor);
    drawSprite(shiGuang, 38, 20, getShiGuangColor);
  }
}

// ========== 事件与初始化 ==========
canvas.addEventListener('click', handleCanvasClick);
loadGame();
drawScene();