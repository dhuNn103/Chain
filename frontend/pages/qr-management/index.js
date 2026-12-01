/* Extracted from the original application bundle. Global classic-script scope is intentional for legacy inline handlers. */

function drawQR(){S.tables.forEach(t=>{const e=$('#q'+t.id);if(e&&window.QRCode)new QRCode(e,{text:qurl(t.id),width:128,height:128})})}

function qrPageTables(){const f=typeof qrFilteredTables==='function'?qrFilteredTables():S.tables,sz=12,st=pg('qr',f.length,sz);return f.slice(st,st+sz)}

function qrPrint(list,title){const L=list.filter(t=>!t.off);if(!L.length)return toast('Không có mã QR nào để in.','warn');prnGo(`<h2>Mã QR đặt món theo bàn</h2><p style="margin:0 0 8px;font-size:12px">${esc(S.cfg.name)} · ${title} · ${L.length} bàn</p><div class=qp-grid>${L.map(t=>`<div class=qp-card><b>Bàn ${esc(t.name)}</b><div class=qp-qr id=prq${t.id}></div><small>Quét mã để xem thực đơn và gọi món</small></div>`).join('')}</div>`,()=>L.forEach(t=>{const el=document.getElementById('prq'+t.id);if(el&&window.QRCode)new QRCode(el,{text:qurl(t.id),width:130,height:130})}))}

function qrPrintPage(){qrPrint(qrPageTables(),'trang '+((PG.qr||0)+1))}


function qrFilteredTables() {
  const q = (qrSearchText || '').trim().toLowerCase();
  const f = qrFilterStatus || 'all';
  const type = window.qrTableType || 'all';
  return S.tables.filter(t => {
    const tType = getTableType(t);
    const matchType = type === 'all' || tType === type;
    const matchQ = !q || t.name.toLowerCase().includes(q) || ('bàn ' + t.name).toLowerCase().includes(q) || (TABLE_TYPES[tType] && TABLE_TYPES[tType].name.toLowerCase().includes(q));
    const matchF = f === 'all' || (f === 'active' && !t.off) || (f === 'disabled' && t.off);
    return matchType && matchQ && matchF;
  });
}


function qrCopy(u) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(u).then(() => {
      toast('Đã sao chép liên kết vào bộ nhớ tạm!', 'ok');
    }).catch(() => prompt('Sao chép liên kết:', u));
  } else {
    prompt('Sao chép liên kết:', u);
  }
}


function qrPrintOne(id) {
  const t = S.tables.find(x => x.id == id);
  if (!t) return;
  qrPrint([t], 'Bàn ' + t.name);
}


function qrPrintAll() {
  qrPrint(S.tables.filter(t => !t.off), 'Tất cả ' + S.tables.filter(t => !t.off).length + ' bàn');
}


function qrPrint(list, title) {
  const L = list.filter(t => !t.off);
  if (!L.length) return toast('Không có mã QR nào để in.', 'warn');
  const resName = esc(S.cfg && S.cfg.name ? S.cfg.name : 'Nhà Hàng');
  prnGo(`
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #111;padding-bottom:8px;margin-bottom:14px">
      <div>
        <h2 style="margin:0;font-size:20px;text-transform:uppercase">MÃ QR ĐẶT MÓN THEO BÀN</h2>
        <div style="font-size:12px;color:#555">${resName} · ${esc(title)}</div>
      </div>
      <div style="font-size:11px;color:#777">In ngày: ${new Date().toLocaleDateString('vi-VN')}</div>
    </div>
    <div class="st-prn-grid">
      ${L.map(t => `
        <div class="st-prn-card">
          <div class="st-prn-brand">${resName}</div>
          <div class="st-prn-tab">BÀN ${esc(t.name)} ${getTableTypeInfo(t).id !== 'standard' ? `<span style="font-size:14px;color:#555">· ${esc(getTableTypeInfo(t).name)}</span>` : ''}</div>
          <div class="st-prn-qr" id="prq${t.id}"></div>
          <div class="st-prn-steps">
            <b>HƯỚNG DẪN GỌI MÓN:</b><br>
            1. Mở camera điện thoại hoặc Zalo quét mã QR<br>
            2. Xem thực đơn và chọn món ăn bạn thích<br>
            3. Nhấn "Gửi order" để nhà bếp thực hiện
          </div>
          <div class="st-prn-wish">Chúc quý khách có bữa ăn ngon miệng!</div>
        </div>
      `).join('')}
    </div>
  `, () => L.forEach(t => {
    const el = document.getElementById('prq' + t.id);
    if (el && window.QRCode) {
      new QRCode(el, {
        text: qurl(t.id),
        width: 140,
        height: 140,
        colorDark: '#000000',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M
      });
    }
  }));
}


function qrPreviewModal(id) {
  const t = S.tables.find(x => x.id == id);
  if (!t) return;
  const resName = esc(S.cfg && S.cfg.name ? S.cfg.name : 'Nhà Hàng');
  dlg(`
    <div class="sm-wrap">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <h4 style="margin:0"><i class="fa-solid fa-id-card"></i> Mẫu Standee để bàn</h4>
        <button class="ib" onclick="dx()"><i class="fa-solid fa-xmark"></i></button>
      </div>

      <div class="sm-card">
        <div class="sm-res">${resName}</div>
        <div class="sm-table">BÀN ${esc(t.name)} ${getTableTypeInfo(t).id !== 'standard' ? `<small style="font-size:13px;display:block;margin-top:3px;font-weight:600;color:var(--pri)">${esc(getTableTypeInfo(t).name)}</small>` : ''}</div>
        <div class="sm-qbox" id="modal-qr-${t.id}"></div>
        <div style="font-weight:700;font-size:14px;color:#1f3350;margin-bottom:8px">QUÉT MÃ ĐẶT MÓN TẠI BÀN</div>
        <div class="sm-guide">
          <div class="sm-grow"><span class="sm-num">1</span> Mở máy ảnh điện thoại hoặc Zalo</div>
          <div class="sm-grow"><span class="sm-num">2</span> Hướng camera quét mã QR ở trên</div>
          <div class="sm-grow"><span class="sm-num">3</span> Xem menu, chọn món và gửi order</div>
        </div>
        <div class="sm-wish">Chúc quý khách có bữa ăn ngon miệng!</div>
      </div>

      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
        <button class="p" onclick="dx();qrPrintOne(${t.id})"><i class="fa-solid fa-print"></i> In thẻ này</button>
        <button onclick="qrDownloadPng(${t.id})"><i class="fa-solid fa-download"></i> Tải ảnh PNG</button>
        <button onclick="dx()">Đóng</button>
      </div>
    </div>
  `);

  setTimeout(() => {
    const box = document.getElementById('modal-qr-' + t.id);
    if (box && window.QRCode) {
      new QRCode(box, {
        text: qurl(t.id),
        width: 180,
        height: 180,
        colorDark: '#1f3350',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M
      });
    }
  }, 50);
}


function qrDownloadPng(id) {
  const t = S.tables.find(x => x.id == id);
  if (!t) return;
  const qrBox = document.getElementById('q' + t.id);
  const srcCanvas = qrBox ? qrBox.querySelector('canvas') : null;
  const srcImg = qrBox ? qrBox.querySelector('img') : null;

  const canvas = document.createElement('canvas');
  const w = 600, h = 780;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#1f3350';
  ctx.lineWidth = 8;
  ctx.strokeRect(16, 16, w - 32, h - 32);

  ctx.strokeStyle = '#e3dccb';
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 26, w - 52, h - 52);

  const resName = (S.cfg && S.cfg.name ? S.cfg.name : 'NHÀ HÀNG').toUpperCase();
  ctx.fillStyle = '#7b7565';
  ctx.font = '600 20px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(resName, w / 2, 80);

  const pillW = 280, pillH = 56;
  ctx.fillStyle = '#1f3350';
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect((w - pillW) / 2, 105, pillW, pillH, 999);
  else ctx.rect((w - pillW) / 2, 105, pillW, pillH);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px "Segoe UI", Arial, sans-serif';
  ctx.fillText('BÀN ' + t.name.toUpperCase(), w / 2, 144);

  ctx.fillStyle = '#1f3350';
  ctx.font = 'bold 22px "Segoe UI", Arial, sans-serif';
  ctx.fillText('QUÉT MÃ ĐẶT MÓN TẠI BÀN', w / 2, 210);

  ctx.fillStyle = '#7b7565';
  ctx.font = '16px "Segoe UI", Arial, sans-serif';
  ctx.fillText('Mở máy ảnh điện thoại hoặc Zalo để quét mã', w / 2, 238);

  const doExport = (imgElem) => {
    const qrSize = 340;
    const qrX = (w - qrSize) / 2;
    const qrY = 265;

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 2;
    ctx.strokeRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20);

    ctx.drawImage(imgElem, qrX, qrY, qrSize, qrSize);

    ctx.fillStyle = '#444444';
    ctx.font = '16px "Segoe UI", Arial, sans-serif';
    ctx.fillText('1. Quét mã  ·  2. Chọn món ngon  ·  3. Bấm Gửi order', w / 2, 665);

    ctx.fillStyle = '#1f3350';
    ctx.font = 'italic 16px "Segoe UI", Arial, sans-serif';
    ctx.fillText('Chúc quý khách có bữa ăn ngon miệng!', w / 2, 705);

    const a = document.createElement('a');
    a.download = 'QR_Ban_' + String(t.name).replace(/[^a-zA-Z0-9_\u00C0-\u1EF9]/g, '_') + '.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
    toast('Đã tải ảnh thẻ QR Bàn ' + t.name, 'ok');
  };

  if (srcCanvas) {
    doExport(srcCanvas);
  } else if (srcImg && srcImg.complete) {
    doExport(srcImg);
  } else {
    const tmp = document.createElement('div');
    new QRCode(tmp, { text: qurl(t.id), width: 340, height: 340 });
    setTimeout(() => {
      const c = tmp.querySelector('canvas') || tmp.querySelector('img');
      if (c) doExport(c);
    }, 100);
  }
}


function drawQR() {
  const list = S.tables;
  list.forEach(t => {
    const el = document.getElementById('q' + t.id);
    if (!el || !window.QRCode) return;
    el.innerHTML = '';
    new QRCode(el, {
      text: qurl(t.id),
      width: 150,
      height: 150,
      colorDark: '#1a2332',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.M
    });
  });
}

/* Page template registrations extracted from PAGES in the legacy runtime. */


PAGES.qr=()=>`<div class=row><h3>Mã QR theo bàn</h3><button onclick="print()">In tất cả</button></div><div class=qrs>${S.tables.map(t=>`<div class=box><b>Bàn ${esc(t.name)}</b><div id=q${t.id} style="margin:6px 0"></div><a href="${qurl(t.id)}" target=_blank>Mở thử</a></div>`).join('')}</div><p class=mut>QR chỉ chứa số bàn, không chứa thông tin đăng nhập hay quyền quản trị.</p>`;


PAGES.qr=()=>`<div class=row><h3>Mã QR theo bàn</h3><button onclick="print()">In tất cả</button></div><div class=qrs>${S.tables.map(t=>`<div class=box style="${t.off?'opacity:.5':''}"><b>Bàn ${esc(t.name)}</b>${t.off?'<div class=err style=margin:8px 0>QR đã bị vô hiệu hóa</div>':`<div id=q${t.id} style="margin:6px 0"></div><a href="${qurl(t.id)}" target=_blank>Mở thử</a>`}</div>`).join('')}</div><p class=mut>QR được tạo tự động theo sơ đồ bàn. QR chỉ chứa số bàn, không chứa thông tin đăng nhập.</p>`;


PAGES.qr=()=>{const d=devType(),cols=d=='desktop'?5:d=='tablet'?4:2,sz=cols*3,st=pg('qr',S.tables.length,sz);return`<div class=row><h3>Mã QR theo bàn</h3><button onclick="qrPrintPage()"><i class="fa-solid fa-print"></i> In trang này</button></div><div class=qrs style="grid-template-columns:repeat(${cols},1fr)">${S.tables.slice(st,st+sz).map(t=>`<div class=box style="${t.off?'opacity:.5':''}"><b>Bàn ${esc(t.name)}</b>${t.off?'<div class=err style=margin:8px 0>QR đã bị vô hiệu hóa</div>':`<div id=q${t.id} style="margin:6px 0"></div><a href="${qurl(t.id)}" target=_blank>Xem</a>`}</div>`).join('')}</div>${pager('qr',S.tables.length,sz)}<p class=mut>Mỗi trang tối đa 3 hàng. QR được tạo tự động theo sơ đồ bàn và chỉ chứa số bàn.</p>`};



PAGES.qr = () => {
  const on = S.tables.filter(t => !t.off).length, off = S.tables.length - on;
  const cntStd = S.tables.filter(t => getTableType(t) === 'standard').length;
  const cntVip = S.tables.filter(t => getTableType(t) === 'vip').length;
  const cntOut = S.tables.filter(t => getTableType(t) === 'outdoor').length;
  const cntEvt = S.tables.filter(t => getTableType(t) === 'event').length;
  const curType = window.qrTableType || 'all';

  const filtered = qrFilteredTables();
  const sz = 12;
  const st = pg('qr', filtered.length, sz);
  const rows = filtered.slice(st, st + sz);

  const bUrl = base();
  const isLocal = bUrl.includes('localhost') || bUrl.includes('127.0.0.1');
  const onFiltered = filtered.filter(t => !t.off).length;

  const qrTabsBar = `<div class="qr-type-filter" style="display:flex;gap:6px;margin:12px 0 14px;overflow-x:auto;padding-bottom:4px;flex-wrap:wrap">
    <button type="button" class="tag ${curType==='all'?'active':''}" style="cursor:pointer;padding:6px 14px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curType==='all'?'background:#1e293b;color:#fff;border:1px solid #1e293b':'background:var(--card);color:var(--fg);border:1px solid var(--bd)'}" onclick="window.qrTableType='all';PG.qr=0;render()">
      <i class="fa-solid fa-border-all"></i> Tất cả (${S.tables.length})
    </button>
    <button type="button" class="tag ${curType==='standard'?'active':''}" style="cursor:pointer;padding:6px 14px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curType==='standard'?'background:#2563eb;color:#fff;border:1px solid #2563eb':'background:var(--card);color:#1e40af;border:1px solid #bfdbfe'}" onclick="window.qrTableType='standard';PG.qr=0;render()">
      <i class="fa-solid fa-chair"></i> Bàn tiêu chuẩn (${cntStd})
    </button>
    <button type="button" class="tag ${curType==='vip'?'active':''}" style="cursor:pointer;padding:6px 14px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curType==='vip'?'background:#b45309;color:#fff;border:1px solid #b45309':'background:var(--card);color:#b45309;border:1px solid #fde68a'}" onclick="window.qrTableType='vip';PG.qr=0;render()">
      <i class="fa-solid fa-crown"></i> Phòng VIP riêng (${cntVip})
    </button>
    <button type="button" class="tag ${curType==='outdoor'?'active':''}" style="cursor:pointer;padding:6px 14px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curType==='outdoor'?'background:#15803d;color:#fff;border:1px solid #15803d':'background:var(--card);color:#15803d;border:1px solid #bbf7d0'}" onclick="window.qrTableType='outdoor';PG.qr=0;render()">
      <i class="fa-solid fa-tree"></i> Khu vực ngoài trời (${cntOut})
    </button>
    <button type="button" class="tag ${curType==='event'?'active':''}" style="cursor:pointer;padding:6px 14px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curType==='event'?'background:#7e22ce;color:#fff;border:1px solid #7e22ce':'background:var(--card);color:#7e22ce;border:1px solid #e9d5ff'}" onclick="window.qrTableType='event';PG.qr=0;render()">
      <i class="fa-solid fa-champagne-glasses"></i> Đặt tiệc, sự kiện (${cntEvt})
    </button>
  </div>`;

  return `
  <div class="qr-v2-wrap">
    <div class="qr-v2-hd">
      <div>
        <h3><i class="fa-solid fa-qrcode" style="color:var(--pri)"></i> Quản lý mã QR theo bàn</h3>
        <div class="qr-v2-sub">Tạo mã QR riêng cho từng bàn để khách tự gọi món trên điện thoại. In standee thẻ để bàn hoặc tải ảnh PNG.</div>
      </div>
      <div class="qr-btns-right">
        ${curType !== 'all' ? `
          <button onclick="qrPrint(filtered.filter(t=>!t.off), 'Khu vực ' + '${esc(TABLE_TYPES[curType].name)}')" class="p"><i class="fa-solid fa-print"></i> In khu vực ${TABLE_TYPES[curType].short} (${onFiltered})</button>
        ` : `
          <button onclick="qrPrintAll()" class="p"><i class="fa-solid fa-print"></i> In tất cả bàn (${on})</button>
        `}
        <button onclick="qrPrintPage()"><i class="fa-solid fa-file-invoice"></i> In trang này</button>
      </div>
    </div>

    ${isLocal ? `
      <div class="qr-alert-box warn">
        <div class="qr-alert-info">
          <i class="fa-solid fa-triangle-exclamation" style="color:var(--w)"></i>
          <div>
            <b>Đang dùng địa chỉ nội bộ: <code>${esc(bUrl)}</code></b>
            <div style="font-size:12px;color:var(--mut);margin-top:2px">Khách hàng dùng điện thoại cùng mạng Wi-Fi sẽ <b>không mở được trang</b>. Hãy vào Cài đặt để đổi sang IP máy tính của bạn (ví dụ: <code>http://192.168.1.15:3000/</code>).</div>
          </div>
        </div>
        <button onclick="page='set';render()" style="white-space:nowrap"><i class="fa-solid fa-gear"></i> Đổi trong Cài đặt</button>
      </div>
    ` : `
      <div class="qr-alert-box ok">
        <div class="qr-alert-info">
          <i class="fa-solid fa-circle-check" style="color:var(--ok)"></i>
          <div>
            <b>Đường dẫn gốc đặt món: <code>${esc(bUrl)}</code></b>
            <div style="font-size:12px;color:var(--mut);margin-top:2px">Điện thoại khách quét mã sẽ tự động kết nối vào thực đơn và số bàn tương ứng.</div>
          </div>
        </div>
        <div style="display:flex;gap:6px">
          <button class="ib" title="Sao chép link gốc" onclick="qrCopy('${esc(bUrl)}')"><i class="fa-solid fa-copy"></i></button>
          <button class="ib" title="Chỉnh sửa link trong Cài đặt" onclick="page='set';render()"><i class="fa-solid fa-gear"></i></button>
        </div>
      </div>
    `}

    <div class="qr-kpis">
      <div class="qr-kpi" style="--c:var(--pri)">
        <div class="qr-kpi-ic"><i class="fa-solid fa-chair"></i></div>
        <div><small>Tổng số bàn</small><b>${S.tables.length}</b></div>
      </div>
      <div class="qr-kpi" style="--c:var(--ok)">
        <div class="qr-kpi-ic"><i class="fa-solid fa-circle-check"></i></div>
        <div><small>Đang hoạt động</small><b>${on}</b></div>
      </div>
      <div class="qr-kpi" style="--c:var(--mut)">
        <div class="qr-kpi-ic"><i class="fa-solid fa-ban"></i></div>
        <div><small>Tạm ngừng / Khóa</small><b>${off}</b></div>
      </div>
      <div class="qr-kpi" style="--c:var(--w)">
        <div class="qr-kpi-ic"><i class="fa-solid fa-bolt"></i></div>
        <div><small>Tự động nhận đơn</small><b>${S.cfg && S.cfg.qrAuto ? 'BẬT' : 'TẮT'}</b></div>
      </div>
    </div>

    ${qrTabsBar}

    <details class="rp-fbox qr-fbox"${(devType()!='phone'||qrFb)?' open':''} ontoggle="if(devType()=='phone')qrFb=this.open">
      <summary class="rp-fsum">
        <span class="rp-fi"><i class="fa-solid fa-filter"></i></span>
        <span>Bộ lọc & Tìm kiếm</span>
        <i class="fa-solid fa-chevron-up rp-fch"></i>
      </summary>
      <div class="qr-toolbar">
        <div class="qr-search-wrap">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input id="qr-search-input" type="text" placeholder="Tìm theo tên bàn (ví dụ: B1, VIP...)" value="${esc(qrSearchText)}" oninput="qrSearchText=this.value;render();refocus('qr-search-input')">
          ${qrSearchText ? `<button type="button" style="border:none;background:transparent;color:var(--mut);cursor:pointer;padding:0 4px;font-size:13px;display:flex;align-items:center" onclick="qrSearchText='';render();refocus('qr-search-input')" title="Xóa tìm kiếm"><i class="fa-solid fa-xmark"></i></button>` : ''}
        </div>

        <div class="qr-tab-pills">
          <button class="qr-pill-btn ${qrFilterStatus==='all'?'on':''}" onclick="qrFilterStatus='all';PG.qr=0;render()">Tất cả trạng thái (${S.tables.length})</button>
          <button class="qr-pill-btn ${qrFilterStatus==='active'?'on':''}" onclick="qrFilterStatus='active';PG.qr=0;render()">Hoạt động (${on})</button>
          <button class="qr-pill-btn ${qrFilterStatus==='disabled'?'on':''}" onclick="qrFilterStatus='disabled';PG.qr=0;render()">Tạm ngừng (${off})</button>
        </div>
      </div>
    </details>

    <div class="rc" style="padding:0;overflow:hidden">
      <div style="padding:16px">
        <div class="qr-grid-v2">
          ${rows.map(t => {
            const tInfo = getTableTypeInfo(t);
            return t.off ? `
            <div class="qcard-v2 off">
              <div class="qcard-v2-top">
                <span class="qcard-v2-title" style="display:inline-flex;align-items:center;gap:6px">
                  <span>Bàn ${esc(t.name)}</span>
                  <span title="${esc(tInfo.name)}" style="font-size:12px;padding:3px 8px;border-radius:6px;background:${tInfo.bg};color:${tInfo.color};border:1px solid ${tInfo.border};display:inline-flex;align-items:center;justify-content:center">
                    <i class="fa-solid ${tInfo.icon}"></i>
                  </span>
                </span>
                <span class="qcard-v2-st off"><i class="fa-solid fa-ban"></i> Tạm ngừng</span>
              </div>
              <div class="qcard-v2-frame" style="cursor:default">
                <div style="color:var(--mut);text-align:center;padding:24px 10px">
                  <i class="fa-solid fa-ban" style="font-size:32px;margin-bottom:8px;display:block"></i>
                  <b>Mã QR tạm khóa</b>
                  <div style="font-size:12px;margin-top:4px">Bàn đang tắt phục vụ trong Bàn & POS</div>
                </div>
              </div>
              <div class="qcard-v2-link">
                <span style="color:var(--bad)"><i class="fa-solid fa-lock"></i> Đang ngừng nhận khách</span>
              </div>
              <div class="qcard-v2-btns">
                <button class="qcard-v2-btn" onclick="page='pos';render()"><i class="fa-solid fa-sliders"></i> Mở lại bàn</button>
                <button class="qcard-v2-btn" onclick="qrPreviewModal(${t.id})"><i class="fa-solid fa-id-card"></i> Standee</button>
              </div>
            </div>
          ` : `
            <div class="qcard-v2">
              <div class="qcard-v2-top">
                <span class="qcard-v2-title" style="display:inline-flex;align-items:center;gap:6px">
                  <span>Bàn ${esc(t.name)}</span>
                  <span title="${esc(tInfo.name)}" style="font-size:12px;padding:3px 8px;border-radius:6px;background:${tInfo.bg};color:${tInfo.color};border:1px solid ${tInfo.border};display:inline-flex;align-items:center;justify-content:center">
                    <i class="fa-solid ${tInfo.icon}"></i>
                  </span>
                </span>
                <span class="qcard-v2-st on"><i class="fa-solid fa-circle" style="font-size:8px"></i> Hoạt động</span>
              </div>
              <div class="qcard-v2-frame" onclick="qrPreviewModal(${t.id})" title="Nhấn để xem mẫu Standee để bàn">
                <div class="qcard-v2-qr" id="q${t.id}"></div>
                <div class="qcard-v2-hint"><i class="fa-solid fa-expand"></i> Nhấn để xem Standee</div>
              </div>
              <div class="qcard-v2-link">
                <span title="${esc(qurl(t.id))}">${esc(qurl(t.id))}</span>
                <button title="Sao chép liên kết" onclick="qrCopy('${esc(qurl(t.id))}')"><i class="fa-solid fa-copy"></i></button>
              </div>
              <div class="qcard-v2-btns">
                <a class="qcard-v2-btn" href="${qurl(t.id)}" target="_blank" title="Mở thử trang khách đặt món"><i class="fa-solid fa-arrow-up-right-from-square"></i> Mở thử</a>
                <button class="qcard-v2-btn" onclick="qrPreviewModal(${t.id})" title="Xem mẫu Standee để bàn"><i class="fa-solid fa-id-card"></i> Standee</button>
                <button class="qcard-v2-btn" onclick="qrDownloadPng(${t.id})" title="Tải ảnh PNG in ấn"><i class="fa-solid fa-download"></i> Tải ảnh</button>
                <button class="qcard-v2-btn p" onclick="qrPrintOne(${t.id})" title="In thẻ riêng bàn này"><i class="fa-solid fa-print"></i> In thẻ</button>
              </div>
            </div>
          `;
          }).join('') || `
            <div class="v2-empty" style="grid-column:1/-1;padding:36px 16px;text-align:center">
              <i class="fa-solid fa-magnifying-glass" style="font-size:32px;color:var(--mut);margin-bottom:8px;display:block"></i>
              <h4 style="margin:0 0 4px">Không tìm thấy bàn nào phù hợp</h4>
              <p class="mut" style="margin:0 0 10px">Thử tìm với từ khóa khác hoặc chuyển khu vực / bộ lọc.</p>
              <button onclick="qrSearchText='';qrFilterStatus='all';window.qrTableType='all';render()"><i class="fa-solid fa-rotate-left"></i> Xóa tìm kiếm & Lọc</button>
            </div>
          `}
        </div>
      </div>
      ${pgBarF(filtered.length, sz, PG.qr, 'bàn', 'PG.qr', 'render()')}
    </div>
  </div>
  `;
};
