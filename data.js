/**
 * data.js — 数据层（共享 localStorage 读写逻辑）
 */

const DATA_KEY   = 'event_signups';
const CONFIG_KEY = 'event_config';

// ── 默认配置 ──────────────────────────────────────────────
const DEFAULT_CONFIG = {
  title:    '市场活动报名',
  subtitle: '欢迎填写报名信息，我们将尽快与您联系',
  bgUrl:    '',
  color1:   '#667eea',
  color2:   '#764ba2',
  adminPwd: 'admin123',   // 默认密码，建议后台修改
  maxPerSlot: 1           // 每个时间段最多接待人数
};

// ── 五个时间段定义 ─────────────────────────────────────────
const TIME_SLOTS = [
  { id: 'am1',   icon: '🌅', name: '上午 09:00–10:30', range: '09:00–10:30' },
  { id: 'am2',   icon: '☀️', name: '上午 10:30–12:00', range: '10:30–12:00' },
  { id: 'pm1',   icon: '🌤️', name: '下午 13:30–15:00', range: '13:30–15:00' },
  { id: 'pm2',   icon: '🌇', name: '下午 15:00–16:30', range: '15:00–16:30' },
  { id: 'eve',   icon: '🌙', name: '晚间 18:00–19:30', range: '18:00–19:30' },
];

// ── 配置读写 ───────────────────────────────────────────────
function getConfig() {
  try {
    return Object.assign({}, DEFAULT_CONFIG, JSON.parse(localStorage.getItem(CONFIG_KEY) || '{}'));
  } catch { return { ...DEFAULT_CONFIG }; }
}

function saveConfig(cfg) {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
}

// ── 报名数据读写 ───────────────────────────────────────────
function getAllSignups() {
  try {
    return JSON.parse(localStorage.getItem(DATA_KEY) || '[]');
  } catch { return []; }
}

function saveAllSignups(list) {
  localStorage.setItem(DATA_KEY, JSON.stringify(list));
}

function addSignup(record) {
  const list = getAllSignups();
  record.id = Date.now().toString();
  record.createdAt = new Date().toLocaleString('zh-CN');
  list.push(record);
  saveAllSignups(list);
  return record;
}

function deleteSignup(id) {
  const list = getAllSignups().filter(r => r.id !== id);
  saveAllSignups(list);
}

/**
 * 计算某日期某时间段已报名人数
 * @param {string} date   - "YYYY-MM-DD"
 * @param {string} slotId - 时间段 id
 */
function countSlot(date, slotId) {
  return getAllSignups().filter(r => r.date === date && r.slotId === slotId).length;
}
