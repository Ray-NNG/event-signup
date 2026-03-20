/**
 * app.js — 前台报名页逻辑
 */

// ── 初始化 ────────────────────────────────────────────────
(function init() {
  applyConfig();
  setupDateMin();
  const dateInput = document.getElementById('visit-date');
  dateInput.addEventListener('change', () => renderTimeSlots(dateInput.value));
})();

// ── 应用配置（标题 / 背景）────────────────────────────────
function applyConfig() {
  const cfg = getConfig();
  document.title = cfg.title + ' — 报名';
  document.getElementById('event-title').textContent   = cfg.title;
  document.getElementById('event-subtitle').textContent = cfg.subtitle;
  applyBg(cfg);
}

function applyBg(cfg) {
  const el = document.getElementById('bg-overlay');
  if (cfg.bgUrl && cfg.bgUrl.trim()) {
    el.style.background = `url('${cfg.bgUrl.trim()}') center/cover no-repeat`;
  } else {
    el.style.background = `linear-gradient(135deg, ${cfg.color1} 0%, ${cfg.color2} 100%)`;
  }
}

// ── 日期最小值（今天）────────────────────────────────────
function setupDateMin() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('visit-date').min = today;
}

// ── 渲染时间段 ─────────────────────────────────────────────
function renderTimeSlots(date) {
  const container = document.getElementById('time-slots');
  const hiddenInput = document.getElementById('selected-time');
  const cfg = getConfig();
  container.innerHTML = '';
  hiddenInput.value = '';

  if (!date) {
    container.innerHTML = '<p style="color:#aaa;font-size:0.85rem;">请先选择日期</p>';
    return;
  }

  TIME_SLOTS.forEach(slot => {
    const count = countSlot(date, slot.id);
    const full  = count >= cfg.maxPerSlot;

    const div = document.createElement('div');
    div.className = 'time-slot' + (full ? ' slot-full' : '');
    div.dataset.id = slot.id;
    div.innerHTML = `
      <div class="slot-icon">${slot.icon}</div>
      <div class="slot-name">${slot.name}</div>
      <div class="slot-status">${full ? '🔒 已满' : '可预约'}</div>
    `;

    if (!full) {
      div.addEventListener('click', () => {
        document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('slot-selected'));
        div.classList.add('slot-selected');
        hiddenInput.value = slot.id;
      });
    }

    container.appendChild(div);
  });
}

// ── 表单提交 ───────────────────────────────────────────────
document.getElementById('signup-form').addEventListener('submit', function(e) {
  e.preventDefault();

  const name    = document.getElementById('name').value.trim();
  const phone   = document.getElementById('phone').value.trim();
  const company = document.getElementById('company').value.trim();
  const date    = document.getElementById('visit-date').value;
  const slotId  = document.getElementById('selected-time').value;

  if (!slotId) {
    showAlert('请选择来访时间段！');
    return;
  }

  // 提交前二次校验是否已满（防并发极端情况）
  const cfg   = getConfig();
  const count = countSlot(date, slotId);
  if (count >= cfg.maxPerSlot) {
    showAlert('该时间段已满，请重新选择！');
    renderTimeSlots(date);
    return;
  }

  const slot = TIME_SLOTS.find(s => s.id === slotId);
  addSignup({ name, phone, company, date, slotId, slotName: slot.name });

  // 成功展示
  const btn = document.getElementById('submit-btn');
  btn.disabled = true;

  document.getElementById('signup-form').classList.add('hidden');
  const successMsg = document.getElementById('success-msg');
  successMsg.classList.remove('hidden');
  document.getElementById('success-detail').innerHTML =
    `<strong>${name}</strong> 已成功报名！<br>来访时间：${date} ${slot.name}`;
});

// ── 重置表单 ───────────────────────────────────────────────
function resetForm() {
  document.getElementById('signup-form').reset();
  document.getElementById('selected-time').value = '';
  document.getElementById('time-slots').innerHTML = '<p style="color:#aaa;font-size:0.85rem;">请先选择日期</p>';
  document.getElementById('submit-btn').disabled = false;
  document.getElementById('signup-form').classList.remove('hidden');
  document.getElementById('success-msg').classList.add('hidden');
}

// ── 简单提示 ───────────────────────────────────────────────
function showAlert(msg) {
  // 使用一个内联提示代替 alert，体验更好
  let el = document.getElementById('inline-alert');
  if (!el) {
    el = document.createElement('p');
    el.id = 'inline-alert';
    el.style.cssText = 'color:#e53935;font-size:0.88rem;margin-top:8px;font-weight:600;';
    document.getElementById('submit-btn').before(el);
  }
  el.textContent = '⚠️ ' + msg;
  setTimeout(() => { if (el) el.textContent = ''; }, 3000);
}
