/* Extracted from the original application bundle. Global classic-script scope is intentional for legacy inline handlers. */


async function refreshBookings(btn) {
  const b = btn || document.getElementById('btn-refresh-book');
  const origHtml = b ? b.innerHTML : '<i class="fa-solid fa-arrows-rotate"></i> Làm mới';
  if (b) {
    b.disabled = true;
    b.style.pointerEvents = 'none';
    b.style.opacity = '0.7';
    b.innerHTML = '<i class="fa-solid fa-arrows-rotate fa-spin"></i> Đang tải...';
  }
  try {
    const t0 = Date.now();
    await pull();
    try {
      const res = await jf('/api/reservations?limit=200', {
        headers: { 'x-token': tok || '' }
      });
      if (res && res.ok && res.j && Array.isArray(res.j.reservations)) {
        if (!S) S = {};
        S.reservations = res.j.reservations;
        if (syncBase) syncBase.reservations = cloneJ(res.j.reservations);
      }
    } catch (_) {}

    const elapsed = Date.now() - t0;
    if (elapsed < 350) {
      await new Promise(r => setTimeout(r, 350 - elapsed));
    }

    render();
    toast('Đã làm mới danh sách đặt bàn thành công!', 'ok');
  } catch (err) {
    console.error('Lỗi khi làm mới đặt bàn:', err);
    toast('Lỗi khi làm mới: ' + (err.message || 'Không kết nối được máy chủ'), 'err');
    if (b) {
      b.disabled = false;
      b.style.pointerEvents = '';
      b.style.opacity = '';
      b.innerHTML = origHtml;
    }
  }
}


async function confirmReservation(id) {
  const r = await jf('/api/reservations', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'x-token': tok || '' },
    body: JSON.stringify({ id, status: 'confirmed' })
  }).catch(() => null);
  if (!r || !r.ok) return alert((r && r.j && r.j.error) || 'Không thể cập nhật đặt bàn.');
  toast('Đã xác nhận đặt bàn ' + id, 'ok');
  await pull();
  render();
}


async function seatReservation(id) {
  const r = (S.reservations || []).find(x => x.id === id);
  if (!r) return;
  if (!r.tableId) {
    if (confirm('Đặt bàn này chưa được xếp bàn. Bạn có muốn xếp bàn ngay trước khi vào bàn?')) {
      assignTableModal(id);
      return;
    }
  }
  const res = await jf('/api/reservations', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'x-token': tok || '' },
    body: JSON.stringify({ id, status: 'seated' })
  }).catch(() => null);
  if (!res || !res.ok) return alert((res && res.j && res.j.error) || 'Không thể xếp khách vào bàn.');
  toast('Khách đặt bàn ' + id + ' đã vào bàn phục vụ!', 'ok');
  await pull();
  render();
}


async function completeReservation(id) {
  const res = await jf('/api/reservations', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'x-token': tok || '' },
    body: JSON.stringify({ id, status: 'completed' })
  }).catch(() => null);
  if (!res || !res.ok) return alert((res && res.j && res.j.error) || 'Không thể hoàn tất đặt bàn.');
  toast('Đã hoàn tất đặt bàn ' + id, 'ok');
  await pull();
  render();
}


async function cancelReservation(id) {
  const reason = prompt('Nhập lý do hủy đặt bàn ' + id + ' (hoặc để trống):', 'Khách báo hủy');
  if (reason === null) return;
  const r = await jf('/api/reservations', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'x-token': tok || '' },
    body: JSON.stringify({ id, status: 'cancelled', cancelReason: reason })
  }).catch(() => null);
  if (!r || !r.ok) return alert((r && r.j && r.j.error) || 'Không thể hủy đặt bàn.');
  toast('Đã hủy đặt bàn ' + id);
  await pull();
  render();
}


async function deleteReservationAdmin(id) {
  if (!confirm('Bạn có chắc chắn muốn xóa vĩnh viễn đặt bàn mã ' + id + '? Thao tác này không thể hoàn tác!')) return;
  const r = await jf('/api/reservations?id=' + id, {
    method: 'DELETE',
    headers: { 'x-token': tok || '' }
  }).catch(() => null);
  if (!r || !r.ok) return alert((r && r.j && r.j.error) || 'Không thể xóa đặt bàn.');
  toast('Đã xóa thành công đặt bàn ' + id, 'ok');
  await pull();
  render();
}


// Modal Thêm đặt bàn thủ công cho Admin / Nhân viên
function updateAdbDepositHint() {
  const g = +$('#adb-guests')?.value || 4;
  const sp = $('#adb-space')?.value || 'Bàn chung';
  const dt = $('#adb-date')?.value || '';
  const hol = !!$('#adb-holiday')?.checked;
  const p = hpGetDepositPolicy(g, sp, dt, hol);
  const t = document.getElementById('adb-hint-title');
  const b = document.getElementById('adb-hint-badge');
  const d = document.getElementById('adb-hint-desc');
  if (t) t.textContent = `${p.title} — ${p.amountFixed}`;
  if (b) {
    b.textContent = p.badge || p.label || (p.level === 'none' ? 'Không cần cọc' : 'Nên yêu cầu cọc');
    b.className = 'tag ' + (p.level === 'none' ? 'ok' : p.level === 'flexible' ? 'warn' : 'err');
  }
  if (d) d.textContent = `${p.desc} (${p.note})`;
}


function openAddReservationModal() {
  const todayStr = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  })();
  const tables = (S.tables || []).filter(t => !t.off);

  dlg(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;border-bottom:1px solid #ede6dc;padding-bottom:10px">
      <h3 style="margin:0;font-size:18px;display:flex;align-items:center;gap:8px"><i class="fa-solid fa-calendar-plus" style="color:#b8863b"></i> Thêm Đặt Bàn Mới (Admin / Gọi điện)</h3>
      <button type="button" class="ib x" onclick="dx()" title="Đóng"><i class="fa-solid fa-xmark"></i></button>
    </div>
    <form onsubmit="submitAddReservation(event);return false;">
      ${UiKit.grid({
        cols: 2,
        gap: 14,
        content: `
          ${UiKit.input({ id: 'adb-name', label: 'Họ và tên khách hàng (*)', placeholder: 'Ví dụ: Anh Nguyễn Văn An', icon: 'fa-solid fa-user', required: true })}
          ${UiKit.input({ id: 'adb-phone', label: 'Số điện thoại (*)', type: 'tel', placeholder: 'Ví dụ: 0912 345 678', icon: 'fa-solid fa-phone', required: true })}
          ${UiKit.input({ id: 'adb-date', label: 'Ngày đến (*)', type: 'date', value: todayStr, onchange: 'updateAdbDepositHint()', icon: 'fa-solid fa-calendar', required: true })}
          ${UiKit.time24h({ id: 'adb-time', label: 'Giờ đến (*)', value: '18:30', icon: 'fa-solid fa-clock', required: true })}
          ${UiKit.input({ id: 'adb-guests', label: 'Số lượng khách (*)', type: 'number', min: 1, max: 200, value: 4, oninput: 'updateAdbDepositHint()', onchange: 'updateAdbDepositHint()', icon: 'fa-solid fa-users', required: true })}
          ${UiKit.field({
            label: 'Khu vực ưu tiên',
            icon: 'fa-solid fa-chair',
            controlHtml: `
              <select id="adb-space" class="uikit-select" onchange="updateAdbDepositHint()">
                <option value="Bàn tiêu chuẩn">Bàn tiêu chuẩn</option>
                <option value="Phòng VIP riêng">Phòng VIP riêng</option>
                <option value="Khu vực ngoài trời">Khu vực ngoài trời</option>
                <option value="Đặt tiệc, sự kiện">Đặt tiệc, sự kiện</option>
              </select>
            `
          })}
          ${UiKit.field({
            label: 'Xếp bàn ngay (tùy chọn)',
            icon: 'fa-solid fa-table-cells',
            controlHtml: `
              <select id="adb-table" class="uikit-select">
                <option value="">-- Chưa xếp bàn --</option>
                ${tables.map(t => {
                  const tInfo = getTableTypeInfo(t);
                  return `<option value="${t.id}">Bàn ${esc(t.name)} · [${tInfo.short}] (${t.st === 'busy' ? 'Có khách' : 'Trống'})</option>`;
                }).join('')}
              </select>
            `
          })}
          ${UiKit.input({ id: 'adb-deposit', label: 'Tiền đặt cọc (VNĐ)', type: 'number', min: 0, step: 50000, placeholder: '0đ', icon: 'fa-solid fa-money-bill-wave' })}
        `
      })}

      ${UiKit.checkbox({
        id: 'adb-holiday',
        label: 'Đặt bàn vào dịp Lễ, Tết / Sự kiện đặc biệt (Nên yêu cầu cọc)',
        onchange: 'updateAdbDepositHint()',
        hint: 'Khi chọn, hệ thống tự động điều chỉnh chính sách cọc phù hợp với dịp lễ tết cao điểm.'
      })}

      <!-- Live Deposit Policy Hint -->
      <div id="adb-deposit-hint-box" style="margin:10px 0 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px 16px;font-size:12.5px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <span><b>Gợi ý chính sách cọc:</b> <span id="adb-hint-title" style="color:var(--pri)">Nhóm 1 – 4 khách (4 người) — 0đ (Miễn phí cọc)</span></span>
          <span id="adb-hint-badge" class="tag ok" style="white-space:nowrap;flex-shrink:0">Không cần cọc</span>
        </div>
        <div id="adb-hint-desc" style="font-size:11.5px;color:var(--mut);margin-bottom:8px">1-4 khách hoàn toàn miễn phí đặt cọc 100%.</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <small class="mut" style="white-space:nowrap">Điền nhanh mức cọc:</small>
          <button type="button" class="uikit-btn uikit-btn-secondary uikit-btn-sm" onclick="$('#adb-deposit').value=0">0đ</button>
          <button type="button" class="uikit-btn uikit-btn-secondary uikit-btn-sm" onclick="$('#adb-deposit').value=300000">300.000đ</button>
          <button type="button" class="uikit-btn uikit-btn-secondary uikit-btn-sm" onclick="$('#adb-deposit').value=500000">500.000đ</button>
          <button type="button" class="uikit-btn uikit-btn-secondary uikit-btn-sm" onclick="$('#adb-deposit').value=1000000">1.000.000đ</button>
          <button type="button" class="uikit-btn uikit-btn-secondary uikit-btn-sm" onclick="$('#adb-deposit').value=2000000">2.000.000đ</button>
        </div>
      </div>

      ${UiKit.select({
        id: 'adb-status',
        label: 'Trạng thái đặt',
        icon: 'fa-solid fa-circle-check',
        value: 'confirmed',
        options: [
          { value: 'confirmed', text: 'Đã xác nhận' },
          { value: 'pending', text: 'Chờ xác nhận' },
          { value: 'seated', text: 'Đã vào bàn phục vụ' }
        ]
      })}

      ${UiKit.input({
        id: 'adb-note',
        label: 'Yêu cầu của khách (Ghi chú)',
        placeholder: 'Ví dụ: Trang trí hoa sinh nhật, chuẩn bị ghế trẻ em...',
        icon: 'fa-solid fa-comment'
      })}

      ${UiKit.input({
        id: 'adb-staffnote',
        label: 'Ghi chú nội bộ cho nhân viên',
        placeholder: 'Ví dụ: Khách VIP thân thiết, đã nhận cọc CK 500k qua Vietcombank...',
        icon: 'fa-solid fa-clipboard-user'
      })}

      <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:14px;border-top:1px solid #ede6dc;padding-top:12px">
        ${UiKit.button({
          text: 'Hủy bỏ',
          variant: 'secondary',
          onclick: 'dx()'
        })}
        ${UiKit.button({
          text: 'Lưu đặt bàn',
          icon: 'fa-solid fa-check',
          variant: 'primary',
          type: 'submit'
        })}
      </div>
    </form>
  `, 'min(850px, 96vw)');

  const bx = $('#dlg>.box');
  if (bx) {
    bx.style.width = 'min(850px, 96vw)';
    bx.style.maxHeight = '90vh';
    bx.style.overflowY = 'auto';
  }
}


async function submitAddReservation(e) {
  e.preventDefault();
  const name = $('#adb-name').value.trim();
  const phone = $('#adb-phone').value.trim();
  const date = $('#adb-date').value;
  const time = $('#adb-time').value;
  const guests = +$('#adb-guests').value;
  const space = $('#adb-space').value;
  const tableId = $('#adb-table').value ? +$('#adb-table').value : null;
  const deposit = +$('#adb-deposit').value || 0;
  const isHoliday = !!$('#adb-holiday')?.checked;
  const status = $('#adb-status').value;
  const note = $('#adb-note').value.trim();
  const staffNote = $('#adb-staffnote').value.trim();

  const res = await jf('/api/reservations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-token': tok || '' },
    body: JSON.stringify({ name, phone, date, time, guests, space, tableId, deposit, isHoliday, status, note, staffNote, source: 'admin' })
  }).catch(() => null);

  if (!res || !res.ok) return alert((res && res.j && res.j.error) || 'Không thể tạo đặt bàn.');
  dx();
  toast('Đã tạo đặt bàn mới thành công (' + res.j.id + ')!', 'ok');
  await pull();
  render();
}


function updateEdbDepositHint() {
  const g = +$('#edb-guests')?.value || 2;
  const sp = $('#edb-space')?.value || 'Bàn chung';
  const dt = $('#edb-date')?.value || '';
  const hol = !!$('#edb-holiday')?.checked;
  const p = hpGetDepositPolicy(g, sp, dt, hol);
  const t = document.getElementById('edb-hint-title');
  const b = document.getElementById('edb-hint-badge');
  if (t) t.textContent = `${p.title} — ${p.amountFixed} (${p.amountPercent})`;
  if (b) {
    b.textContent = p.badge || p.label || (p.level === 'none' ? 'Không cần cọc' : 'Nên yêu cầu cọc');
    b.className = 'tag ' + (p.level === 'none' ? 'ok' : p.level === 'flexible' ? 'warn' : 'err');
  }
}


// Modal Xem chi tiết & Chỉnh sửa đặt bàn
function openEditReservationModal(id) {
  const r = (S.reservations || []).find(x => x.id === id);
  if (!r) return;
  const tables = (S.tables || []).filter(t => !t.off);
  const pol = r.depositPolicy || hpGetDepositPolicy(r.guests, r.space, r.date, r.isHoliday);
  const badgeText = pol.badge || pol.label || (pol.level === 'none' ? 'Không cần cọc' : pol.level === 'flexible' ? 'Linh hoạt' : 'Nên yêu cầu cọc');
  const amountText = pol.amountFixed || (pol.suggestedAmount ? money(pol.suggestedAmount) : '');

  dlg(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;border-bottom:1px solid #ede6dc;padding-bottom:10px">
      <h3 style="margin:0;font-size:18px;display:flex;align-items:center;gap:8px"><i class="fa-solid fa-pen-to-square" style="color:#b8863b"></i> Cập Nhật Đặt Bàn Mã ${r.id}</h3>
      <button type="button" class="ib x" onclick="dx()" title="Đóng"><i class="fa-solid fa-xmark"></i></button>
    </div>
    <form onsubmit="submitEditReservation('${r.id}', event);return false;">
      ${UiKit.grid({
        cols: 2,
        gap: 14,
        content: `
          ${UiKit.input({ id: 'edb-name', label: 'Họ và tên khách hàng (*)', value: esc(r.name), icon: 'fa-solid fa-user', required: true })}
          ${UiKit.input({ id: 'edb-phone', label: 'Số điện thoại (*)', type: 'tel', value: esc(r.phone), icon: 'fa-solid fa-phone', required: true })}
          ${UiKit.input({ id: 'edb-date', label: 'Ngày đến (*)', type: 'date', value: esc(r.date), onchange: 'updateEdbDepositHint()', icon: 'fa-solid fa-calendar', required: true })}
          ${UiKit.time24h({ id: 'edb-time', label: 'Giờ đến (*)', value: esc(r.time || '18:30'), icon: 'fa-solid fa-clock', required: true })}
          ${UiKit.input({ id: 'edb-guests', label: 'Số lượng khách (*)', type: 'number', min: 1, max: 200, value: r.guests, oninput: 'updateEdbDepositHint()', onchange: 'updateEdbDepositHint()', icon: 'fa-solid fa-users', required: true })}
          ${UiKit.field({
            label: 'Khu vực ưu tiên',
            icon: 'fa-solid fa-chair',
            controlHtml: `
              <select id="edb-space" class="uikit-select" onchange="updateEdbDepositHint()">
                <option value="Bàn tiêu chuẩn" ${getTableType({type:r.space})==='standard'?'selected':''}>Bàn tiêu chuẩn</option>
                <option value="Phòng VIP riêng" ${getTableType({type:r.space})==='vip'?'selected':''}>Phòng VIP riêng</option>
                <option value="Khu vực ngoài trời" ${getTableType({type:r.space})==='outdoor'?'selected':''}>Khu vực ngoài trời</option>
                <option value="Đặt tiệc, sự kiện" ${getTableType({type:r.space})==='event'?'selected':''}>Đặt tiệc, sự kiện</option>
              </select>
            `
          })}
          ${UiKit.field({
            label: 'Bàn phục vụ',
            icon: 'fa-solid fa-table-cells',
            controlHtml: `
              <select id="edb-table" class="uikit-select">
                <option value="">-- Chưa xếp bàn --</option>
                ${tables.map(t => {
                  const tInfo = getTableTypeInfo(t);
                  return `<option value="${t.id}" ${r.tableId===t.id?'selected':''}>Bàn ${esc(t.name)} · [${tInfo.short}] (${t.st === 'busy' ? 'Có khách' : 'Trống'})</option>`;
                }).join('')}
              </select>
            `
          })}
          ${UiKit.input({ id: 'edb-deposit', label: 'Tiền đặt cọc (VNĐ)', type: 'number', min: 0, step: 50000, value: r.deposit||0, icon: 'fa-solid fa-money-bill-wave' })}
        `
      })}

      ${UiKit.checkbox({
        id: 'edb-holiday',
        label: 'Đặt bàn dịp Lễ, Tết cao điểm (Nên yêu cầu cọc)',
        checked: !!r.isHoliday,
        onchange: 'updateEdbDepositHint()'
      })}

      <!-- Live Deposit Policy Hint -->
      <div style="margin:10px 0 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px 16px;font-size:12.5px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <span><b>Gợi ý chính sách:</b> <span id="edb-hint-title" style="color:var(--pri)">${esc(pol.title || 'Tiêu chuẩn')} — ${esc(amountText)}</span></span>
          <span id="edb-hint-badge" class="tag ${pol.level==='none'?'ok':pol.level==='flexible'?'warn':'err'}">${esc(badgeText)}</span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px">
          <small class="mut">Điền nhanh cọc:</small>
          <button type="button" class="uikit-btn uikit-btn-secondary uikit-btn-sm" onclick="$('#edb-deposit').value=0">0đ</button>
          <button type="button" class="uikit-btn uikit-btn-secondary uikit-btn-sm" onclick="$('#edb-deposit').value=300000">300.000đ</button>
          <button type="button" class="uikit-btn uikit-btn-secondary uikit-btn-sm" onclick="$('#edb-deposit').value=500000">500.000đ</button>
          <button type="button" class="uikit-btn uikit-btn-secondary uikit-btn-sm" onclick="$('#edb-deposit').value=1000000">1.000.000đ</button>
          <button type="button" class="uikit-btn uikit-btn-secondary uikit-btn-sm" onclick="$('#edb-deposit').value=2000000">2.000.000đ</button>
        </div>
      </div>

      ${UiKit.select({
        id: 'edb-status',
        label: 'Trạng thái đặt bàn',
        icon: 'fa-solid fa-circle-check',
        value: r.status,
        options: [
          { value: 'pending', text: 'Chờ xác nhận' },
          { value: 'confirmed', text: 'Đã xác nhận' },
          { value: 'seated', text: 'Đang phục vụ (vào bàn)' },
          { value: 'completed', text: 'Đã hoàn tất' },
          { value: 'cancelled', text: 'Đã hủy' }
        ]
      })}

      ${UiKit.input({
        id: 'edb-note',
        label: 'Ghi chú của khách',
        value: esc(r.note || ''),
        icon: 'fa-solid fa-comment'
      })}

      ${UiKit.input({
        id: 'edb-staffnote',
        label: 'Ghi chú nội bộ cho nhân viên',
        value: esc(r.staffNote || ''),
        icon: 'fa-solid fa-clipboard-user'
      })}

      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;border-top:1px solid #ede6dc;padding-top:12px;flex-wrap:wrap;gap:8px">
        ${UiKit.button({
          text: 'Xóa đặt bàn',
          icon: 'fa-solid fa-trash-can',
          variant: 'danger',
          onclick: `deleteReservation('${r.id}')`
        })}
        <div style="display:flex;gap:10px">
          ${UiKit.button({
            text: 'Hủy bỏ',
            variant: 'secondary',
            onclick: 'dx()'
          })}
          ${UiKit.button({
            text: 'Lưu thay đổi',
            icon: 'fa-solid fa-floppy-disk',
            variant: 'primary',
            type: 'submit'
          })}
        </div>
      </div>
    </form>
  `, 'min(850px, 96vw)');

  const bx = $('#dlg>.box');
  if (bx) {
    bx.style.width = 'min(850px, 96vw)';
    bx.style.maxHeight = '90vh';
    bx.style.overflowY = 'auto';
  }
}


async function submitEditReservation(id, e) {
  e.preventDefault();
  const name = $('#edb-name').value.trim();
  const phone = $('#edb-phone').value.trim();
  const date = $('#edb-date').value;
  const time = $('#edb-time').value;
  const guests = +$('#edb-guests').value;
  const space = $('#edb-space').value;
  const tableId = $('#edb-table').value ? +$('#edb-table').value : null;
  const deposit = +$('#edb-deposit').value || 0;
  const isHoliday = !!$('#edb-holiday')?.checked;
  const status = $('#edb-status').value;
  const note = $('#edb-note').value.trim();
  const staffNote = $('#edb-staffnote').value.trim();

  const res = await jf('/api/reservations', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'x-token': tok || '' },
    body: JSON.stringify({ id, name, phone, date, time, guests, space, tableId, deposit, isHoliday, status, note, staffNote })
  }).catch(() => null);

  if (!res || !res.ok) return alert((res && res.j && res.j.error) || 'Không thể cập nhật đặt bàn.');
  dx();
  toast('Đã cập nhật đặt bàn ' + id, 'ok');
  await pull();
  render();
}


async function exportReservationsCsv() {
  try {
    const res = await fetch('/api/reservations/export', {
      headers: { 'x-token': tok || '' }
    });
    if (!res.ok) throw new Error('Không thể tải tệp xuất dữ liệu');
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Danh_sach_dat_ban_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    toast('Đã xuất tệp Excel (CSV) thành công!', 'ok');
  } catch (err) {
    alert(err.message || 'Lỗi xuất tệp');
  }
}

function setAssignModalTab(id, tab) {
  window.assignTabState[id] = tab;
  assignTableModal(id);
}


function assignTableModal(id) {
  const r = (S.reservations || []).find(x => x.id === id);
  if (!r) return;
  const availTables = (S.tables || []).filter(t => !t.off);
  const reqType = mapSpaceToTableType(r.space);
  const reqInfo = TABLE_TYPES[reqType] || TABLE_TYPES.standard;
  const curTab = window.assignTabState[id] || (reqType || 'all');

  const cntStd = availTables.filter(t => getTableType(t) === 'standard').length;
  const cntVip = availTables.filter(t => getTableType(t) === 'vip').length;
  const cntOut = availTables.filter(t => getTableType(t) === 'outdoor').length;
  const cntEvt = availTables.filter(t => getTableType(t) === 'event').length;
  const cntMatch = availTables.filter(t => getTableType(t) === reqType).length;
  const availMatch = availTables.filter(t => getTableType(t) === reqType && t.st === 'free').length;

  let displayTables = availTables;
  if (curTab === 'match') {
    displayTables = availTables.filter(t => getTableType(t) === reqType);
  } else if (curTab !== 'all') {
    displayTables = availTables.filter(t => getTableType(t) === curTab);
  }

  dlg(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;border-bottom:1px solid #ede6dc;padding-bottom:10px">
      <h3 style="margin:0;font-size:18px"><i class="fa-solid fa-chair" style="color:var(--hp-gold,#b8863b)"></i> Xếp bàn cho: ${esc(r.name)} (${r.guests} người)</h3>
      <button class="ib x" onclick="dx()"><i class="fa-solid fa-xmark"></i></button>
    </div>

    <!-- Mapping Logic: Thông báo khu vực khách đặt -->
    <div style="background:${reqInfo.bg};border:1px solid ${reqInfo.border};color:${reqInfo.color};padding:10px 14px;border-radius:10px;margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
      <div style="display:flex;align-items:center;gap:8px">
        <i class="fa-solid ${reqInfo.icon}" style="font-size:18px"></i>
        <span>Khu vực khách yêu cầu: <b style="font-size:15px">${reqInfo.name}</b> (Ngày ${dmy(r.date)} lúc ${esc(r.time)})</span>
      </div>
      <span style="font-size:12.5px;padding:3px 10px;border-radius:20px;background:#ffffffcc;border:1px solid ${reqInfo.border};font-weight:600">
        ${availMatch > 0 ? `<i class="fa-solid fa-circle-check" style="color:#16a34a"></i> Có ${availMatch} bàn trống phù hợp` : '<i class="fa-solid fa-triangle-exclamation" style="color:#d97706"></i> Hết bàn trống loại này (vui lòng chọn bàn khác)'}
      </span>
    </div>

    <!-- Bộ lọc theo 4 loại bàn -->
    <div style="display:flex;gap:6px;margin-bottom:14px;overflow-x:auto;padding-bottom:2px;flex-wrap:wrap">
      <button type="button" class="tag" style="cursor:pointer;padding:6px 12px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curTab==='match'?`background:${reqInfo.color};color:#fff;border:1px solid ${reqInfo.color}`:'background:#fff;border:1px solid #cbd5e1;color:#334155'}" onclick="setAssignModalTab('${r.id}','match')">
        <i class="fa-solid fa-star"></i> Phù hợp nhất: ${reqInfo.short} (${cntMatch})
      </button>
      <button type="button" class="tag" style="cursor:pointer;padding:6px 12px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curTab==='all'?'background:#1e293b;color:#fff;border:1px solid #1e293b':'background:#fff;border:1px solid #cbd5e1;color:#334155'}" onclick="setAssignModalTab('${r.id}','all')">
        <i class="fa-solid fa-border-all"></i> Tất cả (${availTables.length})
      </button>
      <button type="button" class="tag" style="cursor:pointer;padding:6px 12px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curTab==='standard'?'background:#2563eb;color:#fff;border:1px solid #2563eb':'background:#fff;border:1px solid #cbd5e1;color:#1e40af'}" onclick="setAssignModalTab('${r.id}','standard')">
        <i class="fa-solid fa-chair"></i> Bàn tiêu chuẩn (${cntStd})
      </button>
      <button type="button" class="tag" style="cursor:pointer;padding:6px 12px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curTab==='vip'?'background:#b45309;color:#fff;border:1px solid #b45309':'background:#fff;border:1px solid #cbd5e1;color:#b45309'}" onclick="setAssignModalTab('${r.id}','vip')">
        <i class="fa-solid fa-crown"></i> Phòng VIP riêng (${cntVip})
      </button>
      <button type="button" class="tag" style="cursor:pointer;padding:6px 12px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curTab==='outdoor'?'background:#15803d;color:#fff;border:1px solid #15803d':'background:#fff;border:1px solid #cbd5e1;color:#15803d'}" onclick="setAssignModalTab('${r.id}','outdoor')">
        <i class="fa-solid fa-tree"></i> Ngoài trời (${cntOut})
      </button>
      <button type="button" class="tag" style="cursor:pointer;padding:6px 12px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curTab==='event'?'background:#7e22ce;color:#fff;border:1px solid #7e22ce':'background:#fff;border:1px solid #cbd5e1;color:#7e22ce'}" onclick="setAssignModalTab('${r.id}','event')">
        <i class="fa-solid fa-champagne-glasses"></i> Đặt tiệc, sự kiện (${cntEvt})
      </button>
    </div>

    <!-- Lưới danh sách bàn -->
    <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(140px, 1fr));gap:12px;margin-bottom:16px">
      ${displayTables.map(t => {
        const tInfo = getTableTypeInfo(t);
        const isMatch = getTableType(t) === reqType;
        const isFree = t.st === 'free';
        const borderStyle = isMatch && isFree ? `2px solid ${reqInfo.color}` : (t.st === 'busy' ? '1px solid #f59e0b' : '1px solid #e2e8f0');
        const bgStyle = isMatch && isFree ? '#fdf8ee' : (t.st === 'busy' ? '#fffbeb' : '#ffffff');
        return `
          <button type="button" class="box" style="text-align:center;padding:12px 8px;cursor:pointer;border-radius:12px;border:${borderStyle};background:${bgStyle};transition:all .15s;position:relative;display:flex;flex-direction:column;align-items:center;gap:4px" onclick="assignTableToRes('${r.id}', ${t.id})">
            ${isMatch ? `<span style="position:absolute;top:-6px;right:6px;font-size:10px;background:${reqInfo.color};color:#fff;padding:1px 6px;border-radius:4px;font-weight:700;display:inline-flex;align-items:center;gap:3px"><i class="fa-solid fa-check"></i> Đúng yêu cầu</span>` : ''}
            <b style="font-size:16px;color:#1e293b;margin-top:2px">Bàn ${esc(t.name)}</b>
            <span title="${esc(tInfo.name)}" style="font-size:12px;padding:3px 8px;border-radius:6px;background:${tInfo.bg};color:${tInfo.color};border:1px solid ${tInfo.border};display:inline-flex;align-items:center;justify-content:center">
              <i class="fa-solid ${tInfo.icon}"></i>
            </span>
            <small class="${t.st === 'busy' ? 'warn' : 'tag ok'}" style="${t.st === 'busy' ? 'color:#b45309;font-weight:600;font-size:12px;display:inline-flex;align-items:center;gap:4px' : 'color:#15803d;font-weight:600;font-size:12px;display:inline-flex;align-items:center;gap:4px'}">
              <i class="fa-solid fa-circle" style="font-size:7px"></i> ${t.st === 'busy' ? 'Đang có khách' : 'Bàn trống'}
            </small>
          </button>
        `;
      }).join('') || '<p class="mut" style="grid-column:1/-1;text-align:center;padding:24px">Không tìm thấy bàn nào phù hợp trong khu vực này.</p>'}
    </div>
  `, 'min(850px, 96vw)');

  const bx = $('#dlg>.box');
  if (bx) {
    bx.style.width = 'min(850px, 96vw)';
    bx.style.maxHeight = '90vh';
    bx.style.overflowY = 'auto';
  }
}


async function assignTableToRes(resId, tableId) {
  dx();
  const res = await jf('/api/reservations', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'x-token': tok || '' },
    body: JSON.stringify({ id: resId, status: 'seated', tableId })
  }).catch(() => null);
  if (!res || !res.ok) return alert((res && res.j && res.j.error) || 'Không thể xếp bàn.');
  toast('Đã xếp bàn thành công cho đặt bàn ' + resId, 'ok');
  await pull();
  render();
}

/* Page template registrations extracted from PAGES in the legacy runtime. */



PAGES.book = () => {
  try {
    const allList = Array.isArray(S.reservations) ? S.reservations : [];
    const todayStr = (() => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    })();
    const tomStr = (() => {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    })();

  const pendingCount = allList.filter(r => r.status === 'pending').length;
  const confirmedCount = allList.filter(r => r.status === 'confirmed').length;
  const seatedCount = allList.filter(r => r.status === 'seated').length;
  const completedCount = allList.filter(r => r.status === 'completed').length;
  const cancelledCount = allList.filter(r => r.status === 'cancelled').length;
  const todayGuests = allList
    .filter(r => r.date === todayStr && r.status !== 'cancelled')
    .reduce((sum, r) => sum + (Number(r.guests) || 0), 0);

  // Apply filters
  let filtered = [...allList];
  if (bookFilterStatus !== 'all') {
    filtered = filtered.filter(r => r.status === bookFilterStatus);
  }
  if (bookFilterDate === 'today') {
    filtered = filtered.filter(r => r.date === todayStr);
  } else if (bookFilterDate === 'tomorrow') {
    filtered = filtered.filter(r => r.date === tomStr);
  } else if (bookFilterDate === 'upcoming') {
    filtered = filtered.filter(r => r.date >= todayStr && r.status !== 'cancelled');
  }

  if (bookSearch.trim()) {
    const q = bookSearch.trim().toLowerCase();
    filtered = filtered.filter(r =>
      (r.name && r.name.toLowerCase().includes(q)) ||
      (r.phone && r.phone.includes(q)) ||
      (r.id && r.id.toLowerCase().includes(q)) ||
      (r.tableName && r.tableName.toLowerCase().includes(q)) ||
      (r.note && r.note.toLowerCase().includes(q)) ||
      (r.staffNote && r.staffNote.toLowerCase().includes(q))
    );
  }

  const bookPageSize = 5;
  const st = pg('book', filtered.length, bookPageSize);
  const rows = filtered.slice(st, st + bookPageSize);

  return `
    <div class="v2-head">
      <div>
        <h3>Quản lý đặt bàn nhà hàng</h3>
        <div class="v2-sub">Theo dõi, tiếp nhận, xếp bàn và quản lý đặt chỗ trực tuyến & nội bộ</div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="p" onclick="openAddReservationModal()"><i class="fa-solid fa-plus"></i> Thêm đặt bàn</button>
        <button type="button" onclick="exportReservationsCsv()"><i class="fa-solid fa-file-excel"></i> Xuất Excel</button>
        <button type="button" onclick="openSubscribersModal()" title="Xem danh sách email khách đăng ký nhận ưu đãi"><i class="fa-solid fa-envelope-open-text"></i> Khách nhận ưu đãi (${(S.subscribers||[]).length})</button>
        <button type="button" id="btn-refresh-book" onclick="refreshBookings(this)"><i class="fa-solid fa-arrows-rotate"></i> Làm mới</button>
      </div>
    </div>

    <!-- Stats Counters Strip -->
    <div class="row" style="gap:10px;margin-bottom:16px;flex-wrap:wrap">
      <div class="chip2" style="cursor:pointer" onclick="bookFilterStatus='all';try{localStorage.setItem('nh_book_filter','all')}catch(_){};PG.book=0;render()">Tất cả: <b>${allList.length}</b></div>
      <div class="chip" style="background:#fff3e0;color:#e65100;font-weight:600;cursor:pointer" onclick="bookFilterStatus='pending';try{localStorage.setItem('nh_book_filter','pending')}catch(_){};PG.book=0;render()">Chờ xác nhận: <b>${pendingCount}</b></div>
      <div class="chip" style="background:#e8f5e9;color:#2e7d32;font-weight:600;cursor:pointer" onclick="bookFilterStatus='confirmed';try{localStorage.setItem('nh_book_filter','confirmed')}catch(_){};PG.book=0;render()">Đã xác nhận: <b>${confirmedCount}</b></div>
      <div class="chip" style="background:#e3f2fd;color:#1565c0;font-weight:600;cursor:pointer" onclick="bookFilterStatus='seated';try{localStorage.setItem('nh_book_filter','seated')}catch(_){};PG.book=0;render()">Đang phục vụ: <b>${seatedCount}</b></div>
      <div class="chip" style="background:#f3e5f5;color:#6a1b9a;font-weight:600;cursor:pointer" onclick="bookFilterStatus='completed';try{localStorage.setItem('nh_book_filter','completed')}catch(_){};PG.book=0;render()">Đã hoàn tất: <b>${completedCount}</b></div>
      <div class="chip" style="background:#fbe9e7;color:#c62828;font-weight:600;cursor:pointer" onclick="bookFilterStatus='cancelled';try{localStorage.setItem('nh_book_filter','cancelled')}catch(_){};PG.book=0;render()">Đã hủy: <b>${cancelledCount}</b></div>
      <div class="chip" style="background:#e0f2f1;color:#00695c;font-weight:600">Khách dự kiến hôm nay: <b>${todayGuests} khách</b></div>
    </div>

    <!-- Filter & Search Toolbar -->
    <div class="box" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:14px;padding:12px 14px">
      <!-- Status selector -->
      <div style="display:flex;align-items:center;gap:6px">
        <span class="mut" style="font-size:13px;font-weight:600">Trạng thái:</span>
        <select onchange="bookFilterStatus=this.value;try{localStorage.setItem('nh_book_filter',this.value)}catch(_){};PG.book=0;render()" style="font-size:13.5px;padding:5px 8px">
          <option value="all" ${bookFilterStatus==='all'?'selected':''}>Tất cả trạng thái</option>
          <option value="pending" ${bookFilterStatus==='pending'?'selected':''}>Chờ xác nhận</option>
          <option value="confirmed" ${bookFilterStatus==='confirmed'?'selected':''}>Đã xác nhận</option>
          <option value="seated" ${bookFilterStatus==='seated'?'selected':''}>Đang phục vụ (vào bàn)</option>
          <option value="completed" ${bookFilterStatus==='completed'?'selected':''}>Đã hoàn tất</option>
          <option value="cancelled" ${bookFilterStatus==='cancelled'?'selected':''}>Đã hủy</option>
        </select>
      </div>

      <!-- Date selector -->
      <div style="display:flex;align-items:center;gap:6px">
        <span class="mut" style="font-size:13px;font-weight:600">Ngày đến:</span>
        <select onchange="bookFilterDate=this.value;PG.book=0;render()" style="font-size:13.5px;padding:5px 8px">
          <option value="all" ${bookFilterDate==='all'?'selected':''}>Tất cả ngày</option>
          <option value="today" ${bookFilterDate==='today'?'selected':''}>Hôm nay</option>
          <option value="tomorrow" ${bookFilterDate==='tomorrow'?'selected':''}>Ngày mai</option>
          <option value="upcoming" ${bookFilterDate==='upcoming'?'selected':''}>Sắp tới (chưa phục vụ)</option>
        </select>
      </div>

      <!-- Keyword search -->
      <div style="display:flex;align-items:center;gap:6px;flex:1 1 200px">
        <div style="position:relative;width:100%">
          <i class="fa-solid fa-magnifying-glass" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:var(--mut);font-size:12px"></i>
          <input type="text" placeholder="Tìm theo tên, SĐT, mã đặt bàn, bàn..." value="${esc(bookSearch)}" oninput="bookSearch=this.value;PG.book=0;render()" style="width:100%;padding-left:28px;font-size:13.5px">
        </div>
      </div>
      ${(bookFilterStatus !== 'all' || bookFilterDate !== 'all' || bookSearch) ? `
        <button type="button" onclick="bookFilterStatus='all';try{localStorage.setItem('nh_book_filter','all')}catch(_){};bookFilterDate='all';bookSearch='';PG.book=0;render()" style="font-size:12.5px;padding:5px 10px"><i class="fa-solid fa-filter-circle-xmark"></i> Xóa lọc</button>
      ` : ''}
    </div>

    <!-- Data Table -->
    <div class="rc" style="padding:0;overflow:hidden">
      <div class="sc">
        <table class="cs-t">
          <thead>
            <tr>
              <th>Khách hàng</th>
              <th>SĐT</th>
              <th>Số khách</th>
              <th>Ngày giờ</th>
              <th>Tiền cọc</th>
              <th>Khu vực / Ghi chú</th>
              <th>Bàn phục vụ</th>
              <th>Trạng thái</th>
              <th>Thời gian tạo</th>
              <th style="text-align:center">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(r => `
              <tr>
                <td>
                  <b>${esc(r.name)}</b>
                  ${r.source === 'admin' ? '<br><small class="tag" style="font-size:10.5px;color:var(--pri)"><i class="fa-solid fa-user-tie"></i> Nội bộ</small>' : '<br><small class="tag" style="font-size:10.5px"><i class="fa-solid fa-globe"></i> Website</small>'}
                </td>
                <td><a href="tel:${esc(r.phone)}" style="font-weight:700;color:var(--pri);text-decoration:none">${esc(r.phone)}</a></td>
                <td><span class="pill" style="font-size:12px;font-weight:700;display:inline-block;min-width:32px;text-align:center">${r.guests}</span></td>
                <td>
                  <b>${esc(r.time)}</b>
                  <br><small class="${r.date === todayStr ? 'pill' : 'mut'}" style="font-size:11px;padding:1px 6px">${r.date === todayStr ? 'Hôm nay' : dmy(r.date)}</small>
                </td>
                <td>
                  ${r.deposit ? `
                    <b style="color:#2e7d32;font-size:13px">${money(r.deposit)}</b>
                    <br><small class="tag" style="background:#e8f5e9;color:#2e7d32;font-size:10px;padding:1px 5px"><i class="fa-solid fa-check"></i> Đã cọc</small>
                  ` : (() => {
                    const pol = r.depositPolicy || hpGetDepositPolicy(r.guests, r.space, r.date, r.isHoliday);
                    const tagStyle = pol.level === 'none' ? 'background:#f0fdf4;color:#166534' :
                      pol.level === 'flexible' ? 'background:#fefce8;color:#854d0e' :
                      pol.level === 'recommended' ? 'background:#fff7ed;color:#9a3412' :
                      'background:#fef2f2;color:#991b1b';
                    const badgeTxt = pol.badge || pol.label || pol.title || (pol.level === 'none' ? 'Không cần cọc' : 'Có thể yêu cầu cọc');
                    return `<span class="tag" style="${tagStyle};font-size:10.5px;padding:2px 6px" title="${esc(pol.desc || '')}">${esc(badgeTxt)}</span>`;
                  })()}
                </td>
                <td>
                  ${(() => {
                    const spInfo = getTableTypeInfo({ type: r.space });
                    return `<span style="display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:600;padding:2px 7px;border-radius:6px;background:${spInfo.bg};color:${spInfo.color};border:1px solid ${spInfo.border};white-space:nowrap"><i class="fa-solid ${spInfo.icon}"></i> ${spInfo.name}</span>`;
                  })()}
                  ${r.note ? `<br><small class="mut" title="${esc(r.note)}"><i class="fa-solid fa-note-sticky"></i> ${esc(r.note.length > 30 ? r.note.slice(0, 30) + '...' : r.note)}</small>` : ''}
                  ${r.staffNote ? `<br><small style="color:#b8863b" title="${esc(r.staffNote)}"><i class="fa-solid fa-comment-dots"></i> ${esc(r.staffNote.length > 30 ? r.staffNote.slice(0, 30) + '...' : r.staffNote)}</small>` : ''}
                </td>
                <td>${r.tableName ? `<span class="pillw" style="font-weight:700">Bàn ${esc(r.tableName)}</span>` : '<span class="mut">Chưa xếp</span>'}</td>
                <td>
                  ${r.status === 'pending' ? '<span class="pillw" style="background:#fff3e0;color:#e65100;font-weight:700">Chờ xác nhận</span>' :
                    r.status === 'confirmed' ? '<span class="pill" style="background:#e8f5e9;color:#2e7d32;font-weight:700">Đã xác nhận</span>' :
                    r.status === 'seated' ? '<span class="pill" style="background:#e3f2fd;color:#1565c0;font-weight:700">Đang phục vụ</span>' :
                    r.status === 'completed' ? '<span class="pill" style="background:#f3e5f5;color:#6a1b9a;font-weight:700">Đã hoàn tất</span>' :
                    '<span class="pillb" style="background:#ffebee;color:#c62828;font-weight:700">Đã hủy</span>'}
                </td>
                <td><small class="mut">${new Date(r.createdAt || r.t || Date.now()).toLocaleTimeString('vi-VN', {hour:'2-digit',minute:'2-digit'})} ${new Date(r.createdAt || r.t || Date.now()).toLocaleDateString('vi-VN')}</small></td>
                <td style="white-space:nowrap;text-align:center">
                  <div style="display:inline-flex;gap:4px">
                    ${r.status === 'pending' ? `
                      <button class="p" onclick="confirmReservation('${r.id}')" title="Xác nhận đặt bàn" style="padding:4px 8px;font-size:12px"><i class="fa-solid fa-check"></i> Xác nhận</button>
                      <button onclick="assignTableModal('${r.id}')" title="Xếp bàn cho khách" style="padding:4px 8px;font-size:12px"><i class="fa-solid fa-chair"></i> Xếp bàn</button>
                    ` : r.status === 'confirmed' ? `
                      <button class="p" onclick="seatReservation('${r.id}')" title="Khách đã đến & vào bàn" style="padding:4px 8px;font-size:12px;background:#1565c0;border-color:#1565c0"><i class="fa-solid fa-person-walking-arrow-right"></i> Vào bàn</button>
                      <button onclick="assignTableModal('${r.id}')" title="Đổi / Xếp bàn" style="padding:4px 8px;font-size:12px"><i class="fa-solid fa-chair"></i> Bàn</button>
                    ` : r.status === 'seated' ? `
                      <button class="p" onclick="completeReservation('${r.id}')" title="Hoàn tất bữa ăn" style="padding:4px 8px;font-size:12px;background:#6a1b9a;border-color:#6a1b9a"><i class="fa-solid fa-check-double"></i> Hoàn tất</button>
                      <button onclick="assignTableModal('${r.id}')" title="Đổi bàn" style="padding:4px 8px;font-size:12px"><i class="fa-solid fa-chair"></i> Đổi bàn</button>
                    ` : ''}

                    <button class="ib" onclick="openEditReservationModal('${r.id}')" title="Chỉnh sửa chi tiết" style="padding:4px 7px"><i class="fa-solid fa-pen-to-square"></i></button>

                    ${r.status !== 'cancelled' && r.status !== 'completed' ? `
                      <button class="ib x" onclick="cancelReservation('${r.id}')" title="Hủy đặt bàn" style="padding:4px 7px"><i class="fa-solid fa-ban"></i></button>
                    ` : ''}

                    ${can('admin', 'manager') ? `
                      <button class="ib x" onclick="deleteReservationAdmin('${r.id}')" title="Xóa đặt bàn" style="padding:4px 7px"><i class="fa-solid fa-trash"></i></button>
                    ` : ''}
                  </div>
                </td>
              </tr>
            `).join('') || `<tr><td colspan="10" class="mut" style="text-align:center;padding:36px">Không tìm thấy đơn đặt bàn nào phù hợp với bộ lọc.</td></tr>`}
          </tbody>
        </table>
      </div>
      ${pgBarF(filtered.length, bookPageSize, PG.book, 'đặt bàn', 'PG.book', 'render()')}
    </div>
  `;
  } catch (err) {
    console.error('Lỗi giao diện Quản lý đặt bàn:', err);
    return `
      <div class="v2-head">
        <div>
          <h3>Quản lý đặt bàn</h3>
          <div class="v2-sub">Đã xảy ra sự cố khi tải trang</div>
        </div>
      </div>
      <div class="box" style="padding:24px;text-align:center">
        <i class="fa-solid fa-triangle-exclamation" style="font-size:36px;color:var(--bad);margin-bottom:12px"></i>
        <h4>Không thể hiển thị danh sách đặt bàn</h4>
        <p class="mut">${esc(err && err.message)}</p>
        <button class="p" onclick="refreshBookings(this)"><i class="fa-solid fa-arrows-rotate"></i> Tải lại trang</button>
      </div>
    `;
  }
};
