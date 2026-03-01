(function () {
  'use strict';

  var AUTH_KEY = 'monitor_console_user';
  var LOGIN_URL = 'http://106.75.241.22:8099/mgr/login';
  /** 通道持仓查询 */
  var CHANNEL_POS_URL = 'http://106.75.241.22:8099/mgr/qrychnlpos';
  /** 密码 MD5 写死校验（仅前端） */
  var PASSWORD_MD5_HARDCODED = '60b42bafc85da5e3a4c6e51204eb2144';

  function toUTF8(s) {
    var out = [], i = 0, c, c2;
    while (i < s.length) {
      c = s.charCodeAt(i++);
      if (c < 128) {
        out.push(c);
      } else if (c < 2048) {
        out.push(192 | (c >> 6));
        out.push(128 | (c & 63));
      } else if (c >= 0xD800 && c <= 0xDBFF && i < s.length) {
        c2 = s.charCodeAt(i);
        if (c2 >= 0xDC00 && c2 <= 0xDFFF) {
          i++;
          c = (c - 0xD800) * 0x400 + (c2 - 0xDC00) + 0x10000;
          out.push(240 | (c >> 18));
          out.push(128 | ((c >> 12) & 63));
          out.push(128 | ((c >> 6) & 63));
          out.push(128 | (c & 63));
        } else {
          out.push(224 | (c >> 12));
          out.push(128 | ((c >> 6) & 63));
          out.push(128 | (c & 63));
        }
      } else {
        out.push(224 | (c >> 12));
        out.push(128 | ((c >> 6) & 63));
        out.push(128 | (c & 63));
      }
    }
    return out;
  }

  function md5(s) {
    var bytes = toUTF8(s);
    var n = bytes.length;
    function hex8(x) { var h = (x >>> 0).toString(16); return ('00000000' + h).slice(-8); }
    function md5cycle(x, k) {
      var a = x[0], b = x[1], c = x[2], d = x[3];
      a = ff(a, b, c, d, k[0], 7, -680876936);
      d = ff(d, a, b, c, k[1], 12, -389564586);
      c = ff(c, d, a, b, k[2], 17, 606105819);
      b = ff(b, c, d, a, k[3], 22, -1044525330);
      a = ff(a, b, c, d, k[4], 7, -176418897);
      d = ff(d, a, b, c, k[5], 12, 1200080426);
      c = ff(c, d, a, b, k[6], 17, -1473231341);
      b = ff(b, c, d, a, k[7], 22, -45705983);
      a = ff(a, b, c, d, k[8], 7, 1770035416);
      d = ff(d, a, b, c, k[9], 12, -1958414417);
      c = ff(c, d, a, b, k[10], 17, -42063);
      b = ff(b, c, d, a, k[11], 22, -1990404162);
      a = ff(a, b, c, d, k[12], 7, 1804603682);
      d = ff(d, a, b, c, k[13], 12, -40341101);
      c = ff(c, d, a, b, k[14], 17, -1502002290);
      b = ff(b, c, d, a, k[15], 22, 1236535329);
      a = gg(a, b, c, d, k[1], 5, -165796510);
      d = gg(d, a, b, c, k[6], 9, -1069501632);
      c = gg(c, d, a, b, k[11], 14, 643717713);
      b = gg(b, c, d, a, k[0], 20, -373897302);
      a = gg(a, b, c, d, k[5], 5, -701558691);
      d = gg(d, a, b, c, k[10], 9, 38016083);
      c = gg(c, d, a, b, k[15], 14, -660478335);
      b = gg(b, c, d, a, k[4], 20, -405537848);
      a = gg(a, b, c, d, k[9], 5, 568446438);
      d = gg(d, a, b, c, k[14], 9, -1019803690);
      c = gg(c, d, a, b, k[3], 14, -187363361);
      b = gg(b, c, d, a, k[8], 20, 1163531501);
      a = gg(a, b, c, d, k[13], 5, -1444681467);
      d = gg(d, a, b, c, k[2], 9, -51403784);
      c = gg(c, d, a, b, k[7], 14, 1735328473);
      b = gg(b, c, d, a, k[12], 20, -1926607734);
      a = hh(a, b, c, d, k[5], 4, -378558);
      d = hh(d, a, b, c, k[8], 11, -2022574463);
      c = hh(c, d, a, b, k[11], 16, 1839030562);
      b = hh(b, c, d, a, k[14], 23, -35309556);
      a = hh(a, b, c, d, k[1], 4, -1530992060);
      d = hh(d, a, b, c, k[4], 11, 1272893353);
      c = hh(c, d, a, b, k[7], 16, -155497632);
      b = hh(b, c, d, a, k[10], 23, -1094730640);
      a = hh(a, b, c, d, k[13], 4, 681279174);
      d = hh(d, a, b, c, k[0], 11, -358537222);
      c = hh(c, d, a, b, k[3], 16, -722521979);
      b = hh(b, c, d, a, k[6], 23, 76029189);
      a = hh(a, b, c, d, k[9], 4, -640364487);
      d = hh(d, a, b, c, k[12], 11, -421815835);
      c = hh(c, d, a, b, k[15], 16, 530742520);
      b = hh(b, c, d, a, k[2], 23, -995338651);
      a = ii(a, b, c, d, k[0], 6, -198630844);
      d = ii(d, a, b, c, k[7], 10, 1126891415);
      c = ii(c, d, a, b, k[14], 15, -1416354905);
      b = ii(b, c, d, a, k[5], 21, -57434055);
      a = ii(a, b, c, d, k[12], 6, 1700485571);
      d = ii(d, a, b, c, k[3], 10, -1894986606);
      c = ii(c, d, a, b, k[10], 15, -1051523);
      b = ii(b, c, d, a, k[1], 21, -2054922799);
      a = ii(a, b, c, d, k[8], 6, 1873313359);
      d = ii(d, a, b, c, k[15], 10, -30611744);
      c = ii(c, d, a, b, k[6], 15, -1560198380);
      b = ii(b, c, d, a, k[13], 21, 1309151649);
      a = ii(a, b, c, d, k[4], 6, -145523070);
      d = ii(d, a, b, c, k[11], 10, -1120210379);
      c = ii(c, d, a, b, k[2], 15, 718787259);
      b = ii(b, c, d, a, k[9], 21, -343485551);
      x[0] = (a + x[0]) >>> 0; x[1] = (b + x[1]) >>> 0; x[2] = (c + x[2]) >>> 0; x[3] = (d + x[3]) >>> 0;
    }
    function cmn(q, a, b, x, s, t) {
      a = (a + q + (x || 0) + t) >>> 0;
      return ((a << s) | (a >>> (32 - s))) + b >>> 0;
    }
    function ff(a, b, c, d, x, s, t) { return cmn((b & c) | ((~b) & d), a, b, x, s, t); }
    function gg(a, b, c, d, x, s, t) { return cmn((b & d) | (c & (~d)), a, b, x, s, t); }
    function hh(a, b, c, d, x, s, t) { return cmn(b ^ c ^ d, a, b, x, s, t); }
    function ii(a, b, c, d, x, s, t) { return cmn(c ^ (b | (~d)), a, b, x, s, t); }
    var i, j, x = [1732584193, -271733879, -1732584194, 271733878];
    for (i = 0; i < n; i += 64) {
      var chunk = [];
      for (j = 0; j < 64; j += 4) chunk[j >> 2] = (bytes[i + j] || 0) + ((bytes[i + j + 1] || 0) << 8) + ((bytes[i + j + 2] || 0) << 16) + ((bytes[i + j + 3] || 0) << 24);
      if (i + 64 > n) break;
      md5cycle(x, chunk);
    }
    var tail = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (j = 0; j < (n % 64); j++) tail[j >> 2] |= (bytes[i + j] || 0) << ((j % 4) << 3);
    tail[j >> 2] |= 0x80 << ((j % 4) << 3);
    if (j > 55) { md5cycle(x, tail); for (j = 0; j < 16; j++) tail[j] = 0; }
    tail[14] = n * 8;
    md5cycle(x, tail);
    return hex8(x[0]) + hex8(x[1]) + hex8(x[2]) + hex8(x[3]);
  }

  function getStoredUser() {
    try {
      return sessionStorage.getItem(AUTH_KEY);
    } catch (e) {
      return null;
    }
  }

  function setStoredUser(username) {
    try {
      sessionStorage.setItem(AUTH_KEY, username);
    } catch (e) {}
  }

  function clearStoredUser() {
    try {
      sessionStorage.removeItem(AUTH_KEY);
    } catch (e) {}
  }

  // ========== 登录页逻辑 ==========
  function initLogin() {
    var loginForm = document.getElementById('loginForm');
    if (!loginForm) return;
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var username = (document.getElementById('username') || {}).value || '';
      var password = (document.getElementById('password') || {}).value || '';
      var errorEl = document.getElementById('loginError');
      var submitBtn = loginForm.querySelector('button[type="submit"]');

      if (!username.trim()) {
        if (errorEl) errorEl.textContent = '请输入用户名';
        return;
      }
      if (!password) {
        if (errorEl) errorEl.textContent = '请输入密码';
        return;
      }

      if (errorEl) errorEl.textContent = '';
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '登录中…'; }

      // 先按写死的密码 MD5 校验（仅对密码做 MD5，与 PASSWORD_MD5_HARDCODED 比较）
      var passwordMd5 = md5(password);
      if (passwordMd5 === PASSWORD_MD5_HARDCODED) {
        setStoredUser(username.trim());
        window.location.href = 'dashboard.html';
        return;
      }

      fetch(LOGIN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loginid: 'superman', passwd: '60b42bafc85da5e3a4c6e51204eb2144' })
      })
        .then(function (res) { return res.json().catch(function () { return {}; }); })
        .then(function (data) {
          var ok = data.result === 0 || data.code === 0 || data.code === 200 || data.success === true || data.ok === true;
          if (ok) {
            var info = data.userinfo || (data.data || {});
            var name = (info.name || info.username || info.userName || info.loginid) || username.trim();
            setStoredUser(name);
            window.location.href = 'dashboard.html';
            return;
          }
          if (errorEl) errorEl.textContent = (data.message || data.msg || data.errMsg) || '用户名或密码错误';
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '登 录'; }
        })
        .catch(function (err) {
          if (errorEl) errorEl.textContent = err.message || '网络错误，请稍后重试';
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '登 录'; }
        });
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLogin);
  } else {
    initLogin();
  }

  // ========== 仪表盘逻辑 ==========
  function initDashboard() {
    var user = getStoredUser();
    if (!user) {
      window.location.href = 'index.html';
      return;
    }

    var sidebarUser = document.getElementById('sidebarUser');
    if (sidebarUser) sidebarUser.textContent = user;

    var logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function (e) {
        e.preventDefault();
        clearStoredUser();
        window.location.href = 'index.html';
      });
    }

    // 侧边栏一级菜单折叠
    document.querySelectorAll('.nav-group-title').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var group = this.closest('.nav-group');
        if (group && group.querySelector('.nav-sub')) {
          group.setAttribute('aria-expanded', group.getAttribute('aria-expanded') === 'true' ? 'false' : 'true');
        }
      });
    });

    // 当前时间
    function updateTime() {
      var el = document.getElementById('currentTime');
      if (el) el.textContent = new Date().toLocaleString('zh-CN');
    }
    updateTime();
    
    setInterval(updateTime, 1000);

    // 告警表格数据
    var alerts = [
      { time: '2025-02-06 14:32:01', level: 'warning', source: 'API-Gateway', desc: '响应时间超过 500ms', status: '待处理' },
      { time: '2025-02-06 14:28:15', level: 'info', source: 'Node-03', desc: '节点重启完成', status: '已恢复' },
      { time: '2025-02-06 14:15:42', level: 'danger', source: 'DB-Slave', desc: '主从延迟 > 10s', status: '待处理' },
      { time: '2025-02-06 14:02:33', level: 'warning', source: 'Cache', desc: '内存使用率 85%', status: '已忽略' },
      { time: '2025-02-06 13:58:00', level: 'info', source: 'System', desc: '定时任务执行成功', status: '正常' },
    ];

    var tbody = document.getElementById('alertsTableBody');
    if (tbody) {
      tbody.innerHTML = alerts
        .map(function (row) {
          var badgeClass = 'badge-info';
          if (row.level === 'warning') badgeClass = 'badge-warning';
          if (row.level === 'danger') badgeClass = 'badge-danger';
          if (row.status === '已恢复' || row.status === '正常') badgeClass = 'badge-success';
          return (
            '<tr>' +
            '<td>' + row.time + '</td>' +
            '<td><span class="badge ' + badgeClass + '">' + row.level + '</span></td>' +
            '<td>' + row.source + '</td>' +
            '<td>' + row.desc + '</td>' +
            '<td>' + row.status + '</td>' +
            '</tr>'
          );
        })
        .join('');
    }

    // 简单 Canvas 图表
    drawLineChart('requestsChart', [120, 180, 150, 220, 280, 240, 320], '#58a6ff');
    drawLineChart('latencyChart', [45, 52, 48, 55, 62, 58, 50], '#3fb950');
  }

  function drawLineChart(canvasId, data, color) {
    var canvas = document.getElementById(canvasId);
    if (!canvas) return;

    var ctx = canvas.getContext('2d');
    
    var w = canvas.width;
    var h = canvas.height;
    var padding = { top: 20, right: 20, bottom: 30, left: 40 };
    var chartW = w - padding.left - padding.right;
    var chartH = h - padding.top - padding.bottom;

    var maxVal = Math.max.apply(null, data);
    var minVal = Math.min.apply(null, data);
    var range = maxVal - minVal || 1;
    var stepX = chartW / (data.length - 1);

    ctx.fillStyle = '#1a2332';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();

    for (var i = 0; i < data.length; i++) {
      var x = padding.left + i * stepX;
      var y = padding.top + chartH - ((data[i] - minVal) / range) * chartH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.globalAlpha = 0.2;
    ctx.lineTo(padding.left + (data.length - 1) * stepX, padding.top + chartH);
    ctx.lineTo(padding.left, padding.top + chartH);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  window.initDashboard = initDashboard;

  // ========== 组合管理页逻辑 ==========
  function initCombination() {
    var user = getStoredUser();
    if (!user) {
      window.location.href = 'index.html';
      return;
    }

    var sidebarUser = document.getElementById('sidebarUser');
    if (sidebarUser) sidebarUser.textContent = user;

    var logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function (e) {
        e.preventDefault();
        clearStoredUser();
        window.location.href = 'index.html';
      });
    }

    document.querySelectorAll('.nav-group-title').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var group = this.closest('.nav-group');
        if (group && group.querySelector('.nav-sub')) {
          group.setAttribute('aria-expanded', group.getAttribute('aria-expanded') === 'true' ? 'false' : 'true');
        }
      });
    });

    function updateTime() {
      var el = document.getElementById('currentTime');
      if (el) el.textContent = new Date().toLocaleString('zh-CN');
    }
    updateTime();
    setInterval(updateTime, 1000);

    // 持仓明细表格数据（与截图一致）
    var holdings = [
      { variety: 'CFFEX.IC.2603', qty: 1, openPrice: 8523.6, floatPnl: 1080.0, openTime: '26.02.25 14:57' },
      { variety: 'DCE.a.2605', qty: 1, openPrice: 4684, floatPnl: -50.0, openTime: '26.02.25 14:57' },
      { variety: 'GFEX.pt.2606', qty: -1, openPrice: 589.9, floatPnl: 3900.0, openTime: '26.02.25 14:29' },
      { variety: 'CFFEX.IF.2603', qty: 1, openPrice: 4521.2, floatPnl: 620.0, openTime: '26.02.25 14:15' },
      { variety: 'SHFE.al.2604', qty: -2, openPrice: 21250, floatPnl: -320.0, openTime: '26.02.25 13:58' },
      { variety: 'CZCE.CF.605', qty: 1, openPrice: 15820, floatPnl: 180.0, openTime: '26.02.25 13:42' },
      { variety: 'GFEX.ps.2606', qty: -1, openPrice: 892.5, floatPnl: -120.0, openTime: '26.02.25 13:20' },
      { variety: 'INE.nr.2604', qty: 1, openPrice: 12580, floatPnl: 450.0, openTime: '26.02.25 12:55' },
      { variety: 'DCE.pp.2605', qty: 2, openPrice: 7350, floatPnl: 90.0, openTime: '26.02.25 11:30' },
      { variety: 'CZCE.TA.605', qty: -1, openPrice: 5820, floatPnl: -80.0, openTime: '26.02.25 10:15' },
    ];

    function renderHoldings() {
      var tbody = document.getElementById('holdingsTableBody');
      if (!tbody) return;
      tbody.innerHTML = holdings.map(function (row) {
        var pnlClass = row.floatPnl >= 0 ? 'pnl-profit' : 'pnl-loss';
        return '<tr>' +
          '<td>' + row.variety + '</td>' +
          '<td>' + row.qty + '</td>' +
          '<td>' + row.openPrice + '</td>' +
          '<td><span class="' + pnlClass + '">' + row.floatPnl + '</span></td>' +
          '<td>' + row.openTime + '</td>' +
          '</tr>';
      }).join('');
    }
    renderHoldings();

    // 组合绩效归因（按品种）柱状图数据
    var attributionData = [
      { name: 'CFFEX.IC', value: 78000 },
      { name: 'CFFEX.IF', value: 72000 },
      { name: 'CZCE.CF', value: 35000 },
      { name: 'DCE.a', value: 28000 },
      { name: 'GFEX.ps', value: -5000 },
      { name: 'GFEX.pt', value: -18000 },
      { name: 'INE.nr', value: 22000 },
      { name: 'SHFE.al', value: 15000 },
      { name: 'DCE.pp', value: 8000 },
      { name: 'CZCE.TA', value: -12000 },
    ];

    function drawAttributionChart() {
      var canvas = document.getElementById('comboAttributionChart');
      if (!canvas) return;
      var ctx = canvas.getContext('2d');
      var w = canvas.width;
      var h = canvas.height;
      var padding = { top: 20, right: 20, bottom: 50, left: 60 };
      var chartW = w - padding.left - padding.right;
      var chartH = h - padding.top - padding.bottom;

      var maxVal = Math.max.apply(null, attributionData.map(function (d) { return Math.abs(d.value); })) || 1;
      var barW = Math.max(14, (chartW / attributionData.length) * 0.65);
      var gap = (chartW / attributionData.length) - barW;
      var centerY = padding.top + chartH / 2;

      ctx.fillStyle = '#1a2332';
      ctx.fillRect(0, 0, w, h);

      attributionData.forEach(function (d, i) {
        var x = padding.left + i * (chartW / attributionData.length) + gap / 2;
        var barH = (Math.abs(d.value) / maxVal) * (chartH / 2);
        var y = d.value >= 0 ? centerY - barH : centerY;
        ctx.fillStyle = d.value >= 0 ? '#f85149' : '#3fb950';
        ctx.fillRect(x, y, barW, barH);

        ctx.fillStyle = '#8b949e';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(d.name, x + barW / 2, padding.top + chartH + 16);
      });

      ctx.strokeStyle = '#2d3a4f';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(padding.left + chartW / 2, padding.top);
      ctx.lineTo(padding.left + chartW / 2, padding.top + chartH);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    try { drawAttributionChart(); } catch (e) {}

    // 子模块 Tab 切换
    document.querySelectorAll('.combination-page .section-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        var panelId = this.getAttribute('data-panel');
        document.querySelectorAll('.combination-page .section-tab').forEach(function (t) { t.classList.remove('active'); });
        this.classList.add('active');
        document.querySelectorAll('.combination-page .combination-panel').forEach(function (p) {
          p.hidden = true;
        });
        var panelMap = { holdings: 'panelHoldings', risk: 'panelRisk', trades: 'panelTrades', rounds: 'panelRounds', perf: 'panelPerf' };
        var el = document.getElementById(panelMap[panelId]);
        if (el) el.hidden = false;
      });
    });

    // 刷新按钮
    var comboRefreshBtn = document.getElementById('comboBtnRefresh');
    if (comboRefreshBtn) {
      comboRefreshBtn.addEventListener('click', function () {
        var timeEl = document.getElementById('comboRefreshTime');
        if (timeEl) timeEl.textContent = new Date().toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\//g, '.');
        renderHoldings();
        drawAttributionChart();
      });
    }

    var totalEl = document.getElementById('comboTotalCount');
    if (totalEl) totalEl.textContent = holdings.length;
  }

  window.initCombination = initCombination;

  // ========== 通道管理页逻辑 ==========
  function initChannel() {
    var user = getStoredUser();
    if (!user) {
      window.location.href = 'index.html';
      return;
    }

    var sidebarUser = document.getElementById('sidebarUser');
    if (sidebarUser) sidebarUser.textContent = user;

    var logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function (e) {
        e.preventDefault();
        clearStoredUser();
        window.location.href = 'index.html';
      });
    }

    document.querySelectorAll('.nav-group-title').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var group = this.closest('.nav-group');
        if (group && group.querySelector('.nav-sub')) {
          group.setAttribute('aria-expanded', group.getAttribute('aria-expanded') === 'true' ? 'false' : 'true');
        }
      });
    });

    function updateTime() {
      var el = document.getElementById('currentTime');
      if (el) el.textContent = new Date().toLocaleString('zh-CN');
    }
    updateTime();
    setInterval(updateTime, 1000);

    // 将接口单条转为表格行格式：longPrev/longToday/shortPrev/shortToday 为 [qty, open]
    function toLongShortArr(v) {
      if (v == null) return [0, 0];
      if (Array.isArray(v)) return [Number(v[0]) || 0, Number(v[1]) || 0];
      var n = Number(v) || 0;
      return [n, n];
    }
    function normalizeChannelPosRow(item) {
      return {
        channel: item.channelid != null ? String(item.channelid) : (item.channel != null ? String(item.channel) : ''),
        variety: item.instrument != null ? String(item.instrument) : (item.variety != null ? String(item.variety) : (item.symbol != null ? String(item.symbol) : '')),
        longPrev: toLongShortArr(item.long_yd != null ? item.long_yd : (item.long_yd_qty != null ? [item.long_yd_qty, item.long_yd_open] : null)),
        longToday: toLongShortArr(item.long_td != null ? item.long_td : (item.long_td_qty != null ? [item.long_td_qty, item.long_td_open] : null)),
        shortPrev: toLongShortArr(item.short_yd != null ? item.short_yd : (item.short_yd_qty != null ? [item.short_yd_qty, item.short_yd_open] : null)),
        shortToday: toLongShortArr(item.short_td != null ? item.short_td : (item.short_td_qty != null ? [item.short_td_qty, item.short_td_open] : null)),
      };
    }

    function fmtLongShort(prev, today, cssClass) {
      var prevStr = '昨' + prev[0] + '[' + prev[1] + ']';
      var todayStr = '今' + today[0] + '[' + today[1] + ']';
      if (today[0] > 0 || today[1] > 0) {
        return prevStr + ' | <span class="' + cssClass + '">' + todayStr + '</span>';
      }
      return prevStr + ' | ' + todayStr;
    }

    function renderChannelHoldings(list) {
      var tbody = document.getElementById('channelHoldingsBody');
      var totalCountEl = document.getElementById('channelTotalCount');
      var totalLongEl = document.getElementById('channelTotalLong');
      var totalShortEl = document.getElementById('channelTotalShort');
      if (!tbody) return;
      var rows = Array.isArray(list) ? list : [];
      tbody.innerHTML = rows.map(function (row) {
        var longCell = fmtLongShort(row.longPrev, row.longToday, 'long-today');
        var shortCell = fmtLongShort(row.shortPrev, row.shortToday, 'short-today');
        return '<tr>' +
          '<td>' + (row.channel || '') + '</td>' +
          '<td>' + (row.variety || '') + '</td>' +
          '<td>' + longCell + '</td>' +
          '<td>' + shortCell + '</td>' +
          '</tr>';
      }).join('');

      var sumLongYd = 0; var sumLongTd = 0; var sumShortYd = 0; var sumShortTd = 0;
      rows.forEach(function (r) {
        sumLongYd += r.longPrev[0]; sumLongTd += r.longToday[0];
        sumShortYd += r.shortPrev[0]; sumShortTd += r.shortToday[0];
      });
      if (totalCountEl) totalCountEl.textContent = rows.length + '笔';
      if (totalLongEl) totalLongEl.textContent = '昨' + sumLongYd + '手 | 今' + sumLongTd + '手';
      if (totalShortEl) totalShortEl.textContent = '昨' + sumShortYd + '手 | 今' + sumShortTd + '手';
    }

    function loadChannelHoldings() {
      var tbody = document.getElementById('channelHoldingsBody');
      if (tbody) tbody.innerHTML = '<tr><td colspan="4" class="table-placeholder">加载中…</td></tr>';
      fetch(CHANNEL_POS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupid: 'test', channelid: 'all' }),
      })
        .then(function (res) { return res.json().catch(function () { return {}; }); })
        .then(function (data) {
          var list = data.data != null ? data.data : (data.list != null ? data.list : (Array.isArray(data) ? data : []));
          var ok = data.result === 0 || data.code === 0 || data.code === 200;
          if (!ok && list.length === 0 && (data.message || data.msg)) {
            renderChannelHoldings([]);
            if (tbody) tbody.innerHTML = '<tr><td colspan="4" class="table-placeholder">' + (data.message || data.msg) + '</td></tr>';
            return;
          }
          var rows = list.map(normalizeChannelPosRow);
          renderChannelHoldings(rows);
        })
        .catch(function (err) {
          renderChannelHoldings([]);
          if (tbody) tbody.innerHTML = '<tr><td colspan="4" class="table-placeholder">请求失败：' + (err.message || '网络错误') + '</td></tr>';
        });
    }

    loadChannelHoldings();

    // 子模块 Tab 切换
    document.querySelectorAll('.channel-page .section-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        var panelId = this.getAttribute('data-panel');
        document.querySelectorAll('.channel-page .section-tab').forEach(function (t) { t.classList.remove('active'); });
        this.classList.add('active');
        document.querySelectorAll('.channel-page .channel-panel').forEach(function (p) { p.hidden = true; });
        var panelMap = { holdings: 'channelPanelHoldings', trades: 'channelPanelTrades', orders: 'channelPanelOrders', funds: 'channelPanelFunds' };
        var el = document.getElementById(panelMap[panelId]);
        if (el) el.hidden = false;
      });
    });

    var channelRefreshBtn = document.getElementById('channelBtnRefresh');
    if (channelRefreshBtn) {
      channelRefreshBtn.addEventListener('click', function () { loadChannelHoldings(); });
    }
  }

  window.initChannel = initChannel;

  if (document.body && document.body.classList.contains('dashboard-page')) {
    if (document.body.classList.contains('combination-page')) {
      initCombination();
    } else if (document.body.classList.contains('channel-page')) {
      initChannel();
    } else {
      initDashboard();
    }
  }
})();
