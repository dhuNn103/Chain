
/* Page template registrations extracted from PAGES in the legacy runtime. */



PAGES.overview = () => {
  try {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const endOfToday = startOfToday + 86400000;
    const yesterdayStart = startOfToday - 86400000;
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const daysOfWeek = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
    const dateFormatted = `${daysOfWeek[now.getDay()]}, ${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;

    // 1. Thống kê hóa đơn & doanh thu
    const invoices = Array.isArray(S.inv) ? S.inv : [];
    const todayInvoices = invoices.filter(i => i.t >= startOfToday && i.t < endOfToday);
    const todayRev = todayInvoices.reduce((sum, i) => sum + (Number(i.tot) || 0), 0);
    const yesterdayInvoices = invoices.filter(i => i.t >= yesterdayStart && i.t < startOfToday);
    const yesterdayRev = yesterdayInvoices.reduce((sum, i) => sum + (Number(i.tot) || 0), 0);
    const revDiff = todayRev - yesterdayRev;
    const todayPaidCount = todayInvoices.length;

    // Doanh thu theo phương thức
    let payMethods = { cash: 0, transfer: 0, card: 0 };
    todayInvoices.forEach(i => {
      const m = i.method || 'cash';
      if (m === 'mixed') {
        payMethods.cash += (Number(i.cashPaid) || 0);
        payMethods.transfer += Math.max(0, (Number(i.tot) || 0) - (Number(i.cashPaid) || 0));
      } else if (payMethods[m] !== undefined) {
        payMethods[m] += (Number(i.tot) || 0);
      } else {
        payMethods.cash += (Number(i.tot) || 0);
      }
    });
    const totalPayMethod = payMethods.cash + payMethods.transfer + payMethods.card || 1;
    const cashPct = Math.round((payMethods.cash / totalPayMethod) * 100);
    const transferPct = Math.round((payMethods.transfer / totalPayMethod) * 100);
    const cardPct = Math.max(0, 100 - cashPct - transferPct);

    // 2. Biểu đồ doanh thu 7 ngày gần nhất (Scale động chuẩn xác)
    const last7Days = [];
    let maxDayRev = 1;
    for (let d = 6; d >= 0; d--) {
      const dayStart = startOfToday - d * 86400000;
      const dayEnd = dayStart + 86400000;
      const dt = new Date(dayStart);
      const dayLabel = `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}`;
      const dayName = d === 0 ? 'Hôm nay' : daysOfWeek[dt.getDay()];
      const dayInvs = invoices.filter(i => i.t >= dayStart && i.t < dayEnd);
      const dayRev = dayInvs.reduce((sum, i) => sum + (Number(i.tot) || 0), 0);
      if (dayRev > maxDayRev) maxDayRev = dayRev;
      last7Days.push({
        label: dayLabel,
        name: dayName,
        rev: dayRev,
        count: dayInvs.length,
        isToday: d === 0,
        subDate: `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}`
      });
    }
    const total7Days = last7Days.reduce((sum, item) => sum + item.rev, 0);

    // Tính thang đo trục Y động dựa trên doanh thu thực tế cao nhất
    const maxK = Math.max(50, Math.ceil(maxDayRev / 1000));
    let chartStep = 50;
    if (maxK > 3000) chartStep = 1000;
    else if (maxK > 1500) chartStep = 500;
    else if (maxK > 800) chartStep = 200;
    else if (maxK > 400) chartStep = 100;
    else chartStep = 50;

    const topTick = Math.max(chartStep * 5, Math.ceil(maxK / chartStep) * chartStep);
    const tickStep = topTick / 5;
    const chartTicks = [
      Math.round(topTick),
      Math.round(topTick - tickStep),
      Math.round(topTick - tickStep * 2),
      Math.round(topTick - tickStep * 3),
      Math.round(topTick - tickStep * 4),
      0
    ];

    // 3. Tình trạng Bàn ăn
    const tables = Array.isArray(S.tables) ? S.tables : [];
    const activeTables = tables.filter(t => !t.off);
    const busyTables = activeTables.filter(t => t.st === 'busy');
    const freeTables = activeTables.filter(t => t.st === 'free');
    const occupancyRate = activeTables.length ? Math.round((busyTables.length / activeTables.length) * 100) : 0;

    // Phân loại bàn theo 4 khu vực
    const spaceOrder = ['standard', 'vip', 'outdoor', 'event'];
    const spaceGroups = {
      standard: { ...TABLE_TYPES.standard, tables: [] },
      vip: { ...TABLE_TYPES.vip, tables: [] },
      outdoor: { ...TABLE_TYPES.outdoor, tables: [] },
      event: { ...TABLE_TYPES.event, tables: [] }
    };
    activeTables.forEach(t => {
      const type = getTableType(t);
      if (spaceGroups[type]) spaceGroups[type].tables.push(t);
    });

    // 4. Đơn hàng & Bếp
    const orders = Array.isArray(S.orders) ? S.orders : [];
    const liveOrders = orders.filter(live);
    const pendingOrders = liveOrders.filter(o => o.status === 'pending');
    const cookingItems = liveOrders.flatMap(o => act(o).filter(i => i.st === 'wait' || i.st === 'cook'));
    const doneItems = liveOrders.flatMap(o => act(o).filter(i => i.st === 'done'));

    // 5. Đặt bàn
    const reservations = Array.isArray(S.reservations) ? S.reservations : [];
    const todayRes = reservations.filter(r => r.date === todayStr && r.status !== 'cancelled');
    const pendingRes = reservations.filter(r => r.status === 'pending');
    const todayGuests = todayRes.reduce((sum, r) => sum + (Number(r.guests) || 0), 0);
    const upcomingRes = reservations
      .filter(r => r.status !== 'cancelled' && r.status !== 'completed')
      .slice(0, 5);

    // 6. Ca làm việc
    const currentShift = S.shift;
    let currentShiftCash = 0;
    if (currentShift) {
      const shiftInvs = invoices.filter(i => i.shift === currentShift.id);
      currentShiftCash = currentShift.cash + shiftInvs.reduce((sum, i) => sum + (Number(i.cashPaid) || 0), 0);
    }

    // 7. Top 5 món bán chạy nhất (30 ngày gần đây)
    const dishStats = {};
    const recentInvs = invoices.filter(i => Date.now() - i.t <= 2592000000);
    recentInvs.forEach(i => {
      (i.items || []).forEach(item => {
        if (!dishStats[item.name]) {
          dishStats[item.name] = { name: item.name, qty: 0, rev: 0 };
        }
        dishStats[item.name].qty += (Number(item.qty) || 0);
        dishStats[item.name].rev += ((Number(item.qty) || 0) * (Number(item.price) || 0));
      });
    });
    const topDishes = Object.values(dishStats).sort((a, b) => b.qty - a.qty).slice(0, 5);
    const maxDishQty = topDishes.length ? topDishes[0].qty : 1;

    // 8. Hoạt động gần đây
    const recentLogs = (Array.isArray(S.log) ? S.log : []).slice(-5).reverse();

    return `
      <div class="ov-container">
        <!-- Header Tổng quan -->
        <div class="ov-header">
          <div class="ov-header-left">
            <div class="ov-avatar">
              <i class="fa-solid fa-gauge-high"></i>
            </div>
            <div class="ov-title-box">
              <h3>
                Xin chào, ${esc(me ? me.name : 'Quản trị viên')}
                <span class="ov-role-badge">${esc(R[me ? me.role : 'admin'] || 'Admin')}</span>
              </h3>
              <div class="ov-date-sub">
                <i class="fa-regular fa-calendar-days"></i> ${dateFormatted}<span class="ov-date-desc"> · Trực quan hóa tình hình kinh doanh nhà hàng</span>
              </div>
            </div>
          </div>
          <div class="ov-header-actions">
            <button type="button" class="ov-btn-act primary" onclick="page='pos';rpFb=false;mFb=false;qrFb=false;staffFb=false;bankAddFb=false;logFb=false;render()">
              <i class="fa-solid fa-table-cells-large"></i> Mở Bàn & POS
            </button>
            <button type="button" class="ov-btn-act" onclick="if(typeof openAddReservationModal==='function')openAddReservationModal();else{page='book';render();}">
              <i class="fa-solid fa-calendar-plus" style="color:var(--w)"></i> + Đặt bàn mới
            </button>
            <button type="button" class="ov-btn-act" onclick="page='kds';render()" title="Màn hình bếp KDS">
              <i class="fa-solid fa-kitchen-set"></i> Bếp KDS
            </button>
            <button type="button" class="ov-btn-act" onclick="sync().then(()=>{render();toast('Đã cập nhật dữ liệu mới nhất','ok');})" title="Làm mới dữ liệu">
              <i class="fa-solid fa-arrows-rotate"></i> Làm mới
            </button>
          </div>
        </div>

        <!-- 4 Thẻ KPI Chỉ Số Chính -->
        <div class="ov-kpi-grid">
          <!-- KPI 1: Doanh thu hôm nay -->
          <div class="ov-kpi-card">
            <div class="ov-kpi-top">
              <span class="ov-kpi-label">Doanh thu hôm nay</span>
              <div class="ov-kpi-icon" style="background:#ecfdf5;color:#10b981;">
                <i class="fa-solid fa-coins"></i>
              </div>
            </div>
            <div class="ov-kpi-val" style="color:#059669;">${money(todayRev)}</div>
            <div class="ov-kpi-sub">
              <span><b>${todayPaidCount}</b> hóa đơn đã thu</span>
              <span class="ov-kpi-pill" style="background:${revDiff>=0?'#d1fae5':'#fee2e2'};color:${revDiff>=0?'#065f46':'#991b1b'}">
                <i class="fa-solid ${revDiff>=0?'fa-arrow-trend-up':'fa-arrow-trend-down'}"></i>
                ${revDiff>=0?'+':''}${money(revDiff)}
              </span>
            </div>
          </div>

          <!-- KPI 2: Tình trạng Bàn -->
          <div class="ov-kpi-card">
            <div class="ov-kpi-top">
              <span class="ov-kpi-label">Công suất bàn ăn</span>
              <div class="ov-kpi-icon" style="background:#eff6ff;color:#3b82f6;">
                <i class="fa-solid fa-chair"></i>
              </div>
            </div>
            <div class="ov-kpi-val" style="color:#2563eb;">${occupancyRate}% <small style="font-size:14px;color:var(--mut);font-weight:600">(${busyTables.length}/${activeTables.length} bàn)</small></div>
            <div class="ov-kpi-sub">
              <span style="color:#10b981;font-weight:600"><i class="fa-solid fa-circle" style="font-size:8px"></i> ${freeTables.length} bàn trống</span>
              <span style="color:var(--mut)">·</span>
              <span style="color:#f59e0b;font-weight:600"><i class="fa-solid fa-circle" style="font-size:8px"></i> ${busyTables.length} có khách</span>
            </div>
          </div>

          <!-- KPI 3: Đơn hàng & Bếp -->
          <div class="ov-kpi-card">
            <div class="ov-kpi-top">
              <span class="ov-kpi-label">Đơn đang phục vụ</span>
              <div class="ov-kpi-icon" style="background:#fffbeb;color:#f59e0b;">
                <i class="fa-solid fa-fire-burner"></i>
              </div>
            </div>
            <div class="ov-kpi-val" style="color:#d97706;">${liveOrders.length} <small style="font-size:14px;color:var(--mut);font-weight:600">đơn</small></div>
            <div class="ov-kpi-sub">
              <span><b>${cookingItems.length}</b> món đang nấu</span>
              <span style="color:var(--mut)">·</span>
              <span><b>${doneItems.length}</b> chờ ra bàn</span>
              ${pendingOrders.length ? `<span class="ov-kpi-pill" style="background:#fee2e2;color:#b91c1c"><i class="fa-solid fa-bell"></i> ${pendingOrders.length} QR mới</span>` : ''}
            </div>
          </div>

          <!-- KPI 4: Đặt bàn hôm nay -->
          <div class="ov-kpi-card">
            <div class="ov-kpi-top">
              <span class="ov-kpi-label">Đặt bàn hôm nay</span>
              <div class="ov-kpi-icon" style="background:#f5f3ff;color:#8b5cf6;">
                <i class="fa-solid fa-calendar-check"></i>
              </div>
            </div>
            <div class="ov-kpi-val" style="color:#7c3aed;">${todayGuests} <small style="font-size:14px;color:var(--mut);font-weight:600">khách (${todayRes.length} lượt)</small></div>
            <div class="ov-kpi-sub">
              ${pendingRes.length ? `<span class="ov-kpi-pill" style="background:#fee2e2;color:#b91c1c"><i class="fa-solid fa-circle-exclamation"></i> ${pendingRes.length} chờ duyệt</span>` : '<span style="color:#10b981;font-weight:600"><i class="fa-solid fa-check"></i> Đã tiếp nhận đầy đủ</span>'}
            </div>
          </div>
        </div>

        <!-- Bố Cục 2 Cột Chính -->
        <div class="ov-main-grid">
          <!-- Cột Trái (Left Column) -->
          <div class="ov-col">
            <!-- Biểu Đồ Doanh Thu 7 Ngày Gần Nhất (Design chuẩn theo mẫu Image 2) -->
            <div class="ov-card ov-card-trend">
              <div class="ov-trend-head">
                <h4 class="ov-trend-title">
                  <i class="fa-solid fa-chart-simple"></i>
                  Xu hướng doanh thu 7 ngày gần nhất
                </h4>
                <div class="ov-trend-today-badge">${money(todayRev)}</div>
              </div>

              <div class="ov-trend-chart-scroll">
                <div class="ov-trend-chart-box">
                  <!-- Trục tung Y-axis -->
                  <div class="ov-trend-yaxis">
                    ${chartTicks.map(t => `<div>${t}</div>`).join('')}
                  </div>

                  <!-- Khung vẽ biểu đồ lưới & cột -->
                  <div class="ov-trend-stage">
                    <!-- 5 đường lưới nét đứt + 1 đường baseline nét liền -->
                    <div class="ov-trend-gridlines">
                      <div class="ov-trend-gridline"></div>
                      <div class="ov-trend-gridline"></div>
                      <div class="ov-trend-gridline"></div>
                      <div class="ov-trend-gridline"></div>
                      <div class="ov-trend-gridline"></div>
                      <div class="ov-trend-gridline baseline"></div>
                    </div>

                    <!-- 7 cột biểu đồ -->
                    <div class="ov-trend-bars">
                      ${last7Days.map(item => {
                        const maxVal = (chartTicks[0] || 250) * 1000;
                        const pct = Math.min(100, Math.max(item.rev > 0 ? 5 : 0, Math.round((item.rev / maxVal) * 100)));
                        return `
                          <div class="ov-trend-bar-col">
                            <div class="ov-trend-bar-val">${money(item.rev)}</div>
                            <div class="ov-trend-bar ${item.isToday ? 'is-today' : ''}" style="height:${pct}%;" title="${item.name} (${item.label}): ${money(item.rev)} (${item.count} đơn)"></div>
                          </div>
                        `;
                      }).join('')}
                    </div>
                  </div>
                </div>

                <!-- Nhãn trục hoành X-axis -->
                <div class="ov-trend-labels-row">
                  <div class="ov-trend-yaxis-spacer"></div>
                  <div class="ov-trend-labels">
                    ${last7Days.map(item => `
                      <div class="ov-trend-lbl ${item.isToday ? 'is-today' : ''}">
                        ${item.isToday ? `<div>Hôm nay</div><div class="ov-trend-subdate">(${item.subDate})</div>` : `<div>${item.label}</div>`}
                      </div>
                    `).join('')}
                  </div>
                </div>
              </div>

              <!-- Cuối layout: Tổng 7 ngày & Xem báo cáo chi tiết -->
              <div class="ov-trend-footer">
                <div class="ov-trend-footer-total">Tổng 7 ngày: <b>${money(total7Days)}</b></div>
                <a class="ov-trend-footer-link" onclick="page='report';render()">
                  Xem báo cáo chi tiết <i class="fa-solid fa-arrow-right"></i>
                </a>
              </div>
            </div>

            <!-- Sơ Đồ Bàn Ăn Thời Gian Thực Mini -->
            <div class="ov-card">
              <div class="ov-card-head">
                <h4><i class="fa-solid fa-map-location-dot" style="color:var(--pri)"></i> Trạng thái bàn ăn trực tiếp</h4>
                <a class="ov-more-link" onclick="page='pos';render()">Đến Sơ đồ bàn POS <i class="fa-solid fa-arrow-right"></i></a>
              </div>
              <div>
                ${spaceOrder.map(spaceKey => {
                  const grp = spaceGroups[spaceKey];
                  if (!grp || !grp.tables.length) return '';
                  return `
                    <div class="ov-space-group">
                      <div class="ov-space-title">
                        <i class="fa-solid ${grp.icon}" style="color:${grp.color}"></i>
                        ${grp.name} (${grp.tables.length} bàn)
                      </div>
                      <div class="ov-space-tables">
                        ${grp.tables.map(t => {
                          const statusClass = t.st === 'busy' ? 'busy' : t.st === 'clean' ? 'clean' : 'free';
                          const statusText = t.st === 'busy' ? 'Có khách' : t.st === 'clean' ? 'Đang dọn' : 'Trống';
                          const totalSpend = t.st === 'busy' ? tTotal(t.id) : 0;
                          return `
                            <button type="button" class="ov-tbl-chip ${statusClass}" onclick="page='pos';render();setTimeout(()=>openT(${t.id}),50)" title="Bàn ${esc(t.name)}: ${statusText}${totalSpend ? ' · ' + money(totalSpend) : ''}">
                              <i class="fa-solid ${grp.icon}"></i>
                              <span>Bàn ${esc(t.name)}</span>
                              ${totalSpend ? `<small style="font-weight:700;color:var(--w)">· ${money(totalSpend)}</small>` : ''}
                            </button>
                          `;
                        }).join('')}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
              <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-top:12px;padding-top:10px;border-top:1px solid color-mix(in srgb,var(--bd)60%,transparent);font-size:12px;color:var(--mut)">
                <span style="display:flex;align-items:center;gap:4px"><i class="fa-solid fa-circle" style="color:var(--ok);font-size:9px"></i> Bàn trống</span>
                <span style="display:flex;align-items:center;gap:4px"><i class="fa-solid fa-circle" style="color:var(--w);font-size:9px"></i> Đang có khách</span>
                <span style="display:flex;align-items:center;gap:4px"><i class="fa-solid fa-circle" style="color:#3b82f6;font-size:9px"></i> Đang dọn dẹp</span>
                <span style="margin-left:auto"><i class="fa-solid fa-hand-pointer"></i> Bấm vào bàn để mở nhanh</span>
              </div>
            </div>

            <!-- Cơ Cấu Doanh Thu Hôm Nay -->
            <div class="ov-card">
              <div class="ov-card-head">
                <h4><i class="fa-solid fa-wallet" style="color:var(--pri)"></i> Phương thức thanh toán hôm nay</h4>
                <span class="tag">Tổng thu: <b>${money(todayRev)}</b></span>
              </div>
              <div class="ov-pay-bar-wrap">
                <div class="ov-pay-seg" style="width:${cashPct}%;background:#10b981;" title="Tiền mặt: ${money(payMethods.cash)} (${cashPct}%)"></div>
                <div class="ov-pay-seg" style="width:${transferPct}%;background:#3b82f6;" title="Chuyển khoản: ${money(payMethods.transfer)} (${transferPct}%)"></div>
                <div class="ov-pay-seg" style="width:${cardPct}%;background:#8b5cf6;" title="Thẻ: ${money(payMethods.card)} (${cardPct}%)"></div>
              </div>
              <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;font-size:12.5px;margin-top:8px">
                <span style="display:flex;align-items:center;gap:6px">
                  <i class="fa-solid fa-money-bill" style="color:#10b981"></i> Tiền mặt: <b>${money(payMethods.cash)}</b> (${cashPct}%)
                </span>
                <span style="display:flex;align-items:center;gap:6px">
                  <i class="fa-solid fa-qrcode" style="color:#3b82f6"></i> Chuyển khoản: <b>${money(payMethods.transfer)}</b> (${transferPct}%)
                </span>
                <span style="display:flex;align-items:center;gap:6px">
                  <i class="fa-solid fa-credit-card" style="color:#8b5cf6"></i> Thẻ: <b>${money(payMethods.card)}</b> (${cardPct}%)
                </span>
              </div>
            </div>
          </div>

          <!-- Cột Phải (Right Column) -->
          <div class="ov-col">
            <!-- Yêu Cầu Đặt Bàn Mới Nhất -->
            <div class="ov-card">
              <div class="ov-card-head">
                <h4><i class="fa-solid fa-calendar-check" style="color:var(--pri)"></i> Đặt bàn cần xử lý</h4>
                <a class="ov-more-link" onclick="page='book';render()">Tất cả đặt bàn <i class="fa-solid fa-arrow-right"></i></a>
              </div>
              <div class="ov-res-list">
                ${upcomingRes.length ? upcomingRes.map(r => {
                  const isPending = r.status === 'pending';
                  const dateStr = dmy(r.date);
                  return `
                    <div class="ov-res-item">
                      <div class="ov-res-main">
                        <div class="ov-res-icon" style="${isPending ? 'background:#fee2e2;color:#b91c1c;' : ''}">
                          <i class="fa-solid fa-user-clock"></i>
                        </div>
                        <div>
                          <div class="ov-res-name">${esc(r.name)} <small style="color:var(--mut)">(${esc(r.phone || '—')})</small></div>
                          <div class="ov-res-meta">
                            <span><i class="fa-regular fa-clock"></i> ${r.time} ngày ${dateStr}</span> · 
                            <span><i class="fa-solid fa-users"></i> ${r.guests} người</span> · 
                            <span style="color:var(--pri)">${esc(r.space || 'Bàn tiêu chuẩn')}</span>
                          </div>
                        </div>
                      </div>
                      <div>
                        ${isPending ? `
                          <button type="button" class="p" style="padding:4px 8px;font-size:11.5px;border-radius:6px" onclick="page='book';render()">
                            Duyệt
                          </button>
                        ` : `
                          <span class="pill" style="font-size:11px">${r.status==='confirmed'?'Đã xác nhận':r.status==='seated'?'Đang phục vụ':'Đặt chỗ'}</span>
                        `}
                      </div>
                    </div>
                  `;
                }).join('') : '<p class="mut" style="font-size:13px;text-align:center;padding:16px 0">Không có yêu cầu đặt bàn nào chờ xử lý.</p>'}
              </div>
            </div>

            <!-- Top 5 Món Ăn Bán Chạy -->
            <div class="ov-card">
              <div class="ov-card-head">
                <h4><i class="fa-solid fa-utensils" style="color:var(--pri)"></i> Top 5 món ăn bán chạy</h4>
                <a class="ov-more-link" onclick="page='menu';render()">Xem thực đơn <i class="fa-solid fa-arrow-right"></i></a>
              </div>
              <div class="ov-dishes-list">
                ${topDishes.length ? topDishes.map((d, idx) => {
                  const rankClass = idx === 0 ? 'top-1' : idx === 1 ? 'top-2' : idx === 2 ? 'top-3' : '';
                  const fillPct = Math.round((d.qty / maxDishQty) * 100);
                  return `
                    <div class="ov-dish-item">
                      <div class="ov-dish-rank ${rankClass}">${idx + 1}</div>
                      <div class="ov-dish-info">
                        <div class="ov-dish-name">${esc(d.name)}</div>
                        <div class="ov-dish-bar">
                          <div class="ov-dish-bar-fill" style="width:${fillPct}%;"></div>
                        </div>
                      </div>
                      <div class="ov-dish-qty">
                        <span>${d.qty} phần</span>
                        <div style="font-size:11px;color:var(--mut);text-align:right">${money(d.rev)}</div>
                      </div>
                    </div>
                  `;
                }).join('') : '<p class="mut" style="font-size:13px;text-align:center;padding:16px 0">Chưa có dữ liệu bán hàng.</p>'}
              </div>
            </div>

            <!-- Ca Làm Việc Hiện Tại -->
            <div class="ov-card">
              <div class="ov-card-head">
                <h4><i class="fa-solid fa-cash-register" style="color:var(--pri)"></i> Ca làm việc hiện tại</h4>
                <a class="ov-more-link" onclick="page='shift';render()">Quản lý ca <i class="fa-solid fa-arrow-right"></i></a>
              </div>
              ${currentShift ? `
                <div style="display:flex;justify-content:space-between;align-items:center;background:color-mix(in srgb,var(--w)12%,var(--card));border:1px solid color-mix(in srgb,var(--w)30%,var(--bd));border-radius:12px;padding:12px 14px">
                  <div>
                    <div style="font-size:12px;color:var(--mut)">Mã ca: <b>${esc(currentShift.id)}</b></div>
                    <div style="font-size:14px;font-weight:700;margin:2px 0">Thu ngân: ${esc(currentShift.by)}</div>
                    <div style="font-size:12px;color:var(--mut)">Mở lúc: ${tm(currentShift.t)} · Quỹ đầu: ${money(currentShift.cash)}</div>
                  </div>
                  <div style="text-align:right">
                    <div style="font-size:11px;color:var(--mut)">Tiền mặt dự kiến:</div>
                    <div style="font-size:16px;font-weight:800;color:var(--w)">${money(currentShiftCash)}</div>
                  </div>
                </div>
              ` : `
                <div style="text-align:center;padding:14px;border:1px dashed var(--bd);border-radius:12px">
                  <p class="mut" style="margin:0 0 8px;font-size:13px">Hiện chưa có ca làm việc nào đang mở.</p>
                  <button type="button" class="p" style="padding:6px 14px;font-size:13px" onclick="page='shift';render()">
                    <i class="fa-solid fa-key"></i> Mở ca làm việc ngay
                  </button>
                </div>
              `}
            </div>

            <!-- Hoạt Động Gần Đây -->
            <div class="ov-card">
              <div class="ov-card-head">
                <h4><i class="fa-solid fa-clock-rotate-left" style="color:var(--pri)"></i> Hoạt động gần đây</h4>
                <a class="ov-more-link" onclick="page='log';render()">Nhật ký đầy đủ <i class="fa-solid fa-arrow-right"></i></a>
              </div>
              <div class="ov-logs-list">
                ${recentLogs.length ? recentLogs.map(l => {
                  return `
                    <div class="ov-log-item">
                      <div class="ov-log-bullet"></div>
                      <div style="flex:1">
                        <div><b>${esc(l.a)}</b> ${l.d ? `<span style="color:var(--mut)">- ${esc(l.d)}</span>` : ''}</div>
                        <div style="font-size:11px;color:var(--mut)">Bởi: <b>${esc(l.by)}</b> · lúc ${tm(l.t)}</div>
                      </div>
                    </div>
                  `;
                }).join('') : '<p class="mut" style="font-size:13px;text-align:center;padding:12px 0">Chưa có nhật ký hoạt động.</p>'}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    console.error('Lỗi giao diện Tổng quan:', err);
    return `
      <div style="padding:20px;text-align:center">
        <h3>Lỗi tải giao diện Tổng quan</h3>
        <p class="err">${esc(err.message)}</p>
        <button class="p" onclick="render()">Thử lại</button>
      </div>
    `;
  }
};
