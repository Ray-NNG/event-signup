/**
 * admin.js — 管理员后台逻辑
 */

const SESSION_KEY = 'admin_session';

// ── 页面初始化 ────────────────────────────────────────────
(function init() {
  if (sessionStorage.getItem(SESSION_KEY) === '1') {
    showAdminPanel();
  }
})();

// ── 登录 ──────────────────────────────────────────────────
function adminLogin() {
  const pwd = document.getElementById('admin-pwd').value;
  const cfg = getConfig();
  if (pwd === cfg.adminPwd) {
    sessionStorage.setItem(SESSION_KEY, '1');
    showAdminPanel();
  } else {
    document.getElementById('login-err').classList.remove('hidden');
    setTimeout(() => document.getElementById('login-err').classList.add('hidden'), 2500);
  }
}

function adminLogout() {
  sessionStorage.removeItem(SESSION_KEY);
  location.reload();
}

// ── 显示后台 ───────────────────────────────────────────────
function showAdminPanel() {
  document.getElementById('login-panel').classList.add('hidden');
  document.getElementById('admin-panel').classList.remove('hidden');
  renderTable();
}

// ── 渲染表格 ───────────────────────────────────────────────
function renderTable() {
  const search     = (document.getElementById('search-input').value || '').toLowerCase();
  const filterDate = document.getElementById('filter-date').value;
  let   data       = getAllSignups();

  if (search) {
    data = data.filter(r =>
      r.name.toLowerCase().includes(search) ||
      r.company.toLowerCase().includes(search) ||
      r.phone.toLowerCase().includes(search)
    );
  }
  if (filterDate) {
    data = data.filter(r => r.date === filterDate);
  }

  // 按来访日期 + 时间段排序
  data.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.slotId.localeCompare(b.slotId);
  });

  const tbody = document.getElementById('table-body');
  tbody.innerHTML = '';

  document.getElementById('empty-hint').classList.toggle('hidden', data.length > 0);

  data.forEach((r, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${i + 1}</td>
      <td>${esc(r.name)}</td>
      <td>${esc(r.phone)}</td>
      <td>${esc(r.company)}</td>
      <td>${esc(r.date)}</td>
      <td>${esc(r.slotName || r.slotId)}</td>
      <td style="white-space:nowrap">${esc(r.createdAt)}</td>
      <td><button class="btn-delete" onclick="confirmDelete('${r.id}')">删除</button></td>
    `;
    tbody.appendChild(tr);
  });

  const total = getAllSignups().length;
  document.getElementById('admin-stats').textContent = `共 ${total} 条报名记录`;
}

// ── 删除 ───────────────────────────────────────────────────
function confirmDelete(id) {
  if (confirm('确定要删除这条记录吗？')) {
    deleteSignup(id);
    renderTable();
  }
}

// ── 清除筛选 ───────────────────────────────────────────────
function clearFilter() {
  document.getElementById('search-input').value = '';
  document.getElementById('filter-date').value  = '';
  renderTable();
}

// ── 导出 CSV ───────────────────────────────────────────────
function exportCSV() {
  const data = getAllSignups();
  if (!data.length) { alert('暂无数据可导出'); return; }

  const header = ['序号', '姓名', '联系方式', '单位名称', '来访日期', '来访时间段', '报名时间'];
  const rows   = data.map((r, i) => [
    i + 1,
    r.name, r.phone, r.company, r.date, r.slotName || r.slotId, r.createdAt
  ]);

  const csv = [header, ...rows]
    .map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `报名数据_${new Date().toLocaleDateString('zh-CN')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ── 设置弹窗 ───────────────────────────────────────────────
function openSettings() {
  const cfg = getConfig();
  document.getElementById('cfg-title').value    = cfg.title;
  document.getElementById('cfg-subtitle').value = cfg.subtitle;
  document.getElementById('cfg-bg-url').value   = cfg.bgUrl || '';
  document.getElementById('cfg-color1').value   = cfg.color1 || '#667eea';
  document.getElementById('cfg-color2').value   = cfg.color2 || '#764ba2';
  document.getElementById('cfg-pwd').value      = '';
  document.getElementById('cfg-max').value      = cfg.maxPerSlot || 1;
  document.getElementById('settings-modal').classList.remove('hidden');
}

function closeSettings() {
  document.getElementById('settings-modal').classList.add('hidden');
}

function saveSettings() {
  const cfg = getConfig();
  cfg.title    = document.getElementById('cfg-title').value.trim()    || cfg.title;
  cfg.subtitle = document.getElementById('cfg-subtitle').value.trim() || cfg.subtitle;
  cfg.bgUrl    = document.getElementById('cfg-bg-url').value.trim();
  cfg.color1   = document.getElementById('cfg-color1').value;
  cfg.color2   = document.getElementById('cfg-color2').value;
  const newPwd = document.getElementById('cfg-pwd').value;
  if (newPwd.trim()) cfg.adminPwd = newPwd.trim();
  cfg.maxPerSlot = parseInt(document.getElementById('cfg-max').value, 10) || 1;

  saveConfig(cfg);
  closeSettings();
  alert('设置已保存！前台页面将同步更新。');
  renderTable();
}

// ── 工具：HTML 转义 ────────────────────────────────────────
function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
