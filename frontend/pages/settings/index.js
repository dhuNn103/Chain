
/* Page template registrations extracted from PAGES in the legacy runtime. */


/* ---------- Cài đặt ---------- */
PAGES.set=()=>`<h3>Cài đặt hệ thống</h3><div class=box><div class=row>Tên nhà hàng <input id=cn value="${esc(S.cfg.name)}"></div><div class=row>VAT (%) <input id=cv type=number min=0 max=100 value=${S.cfg.vat} onkeydown="if(['-','+','e','E'].includes(event.key))event.preventDefault()" oninput="if(+this.value<0)this.value=0;if(+this.value>100)this.value=100"></div><div class=row>Phí dịch vụ (%) <input id=cs2 type=number min=0 max=100 value=${S.cfg.svc} onkeydown="if(['-','+','e','E'].includes(event.key))event.preventDefault()" oninput="if(+this.value<0)this.value=0;if(+this.value>100)this.value=100"></div><div class=row>Đơn chậm (phút) <input id=cl type=number min=1 value=${S.cfg.late} onkeydown="if(['-','+','e','E'].includes(event.key))event.preventDefault()" oninput="if(+this.value<1&&this.value!=='')this.value=1"></div><div class=row>Tự động tiếp nhận đơn QR <input id=ca type=checkbox ${S.cfg.qrAuto?'checked':''}></div><button class=p onclick="saveCfg()">Lưu cài đặt</button></div>`;


PAGES.shift=()=>{const s=S.shift,iv=s?S.inv.filter(i=>i.shift==s.id):[],cash=iv.reduce((x,i)=>x+(Number(i.cashPaid!=null?i.cashPaid:(i.method==='cash'?i.tot:0))||0),0),tot=iv.reduce((x,i)=>x+(Number(i.tot)||0),0);
return`<h3>Ca & đối soát</h3>${s?`<div class=box><h4>Ca đang mở ${s.id}</h4><p>Thu ngân ${esc(s.by)} · mở lúc ${tm(s.t)} · quỹ đầu ca ${money(s.cash)}</p><p>${iv.length} hóa đơn · doanh thu ${money(tot)} · tiền mặt thu ${money(cash)} · tiền mặt dự kiến trong két <b>${money(s.cash+cash)}</b></p><div class=row>Tiền thực đếm <input id=rc type=number min=0 onkeydown="if(['-','+','e','E'].includes(event.key))event.preventDefault()" oninput="if(+this.value<0)this.value=0"></div><div class=row>Lý do chênh lệch <input id=rw></div><button class=p onclick="closeShift()">Đóng ca</button></div>`:`<div class=box><h4>Mở ca</h4>Tiền mặt đầu ca <input id=oc type=number min=0 value=2000000 onkeydown="if(['-','+','e','E'].includes(event.key))event.preventDefault()" oninput="if(+this.value<0)this.value=0"> <button class=p onclick="openShift()">Mở ca</button></div>`}<h4>Lịch sử ca</h4><div class="box sc"><table><tr><th>Thu ngân</th><th>Đóng lúc</th><th>Dự kiến</th><th>Thực đếm</th><th>Chênh lệch</th><th>Trạng thái</th></tr>${S.shifts.slice().reverse().map(x=>`<tr><td>${esc(x.by)}</td><td>${tm(x.end)}</td><td>${money(x.exp)}</td><td>${money(x.real)}</td><td>${money(x.diff)}${x.why?`<br><small>${esc(x.why)}</small>`:''}</td><td>${x.ap?'Đã duyệt':can('admin','manager')?`<button onclick="apprShift('${x.id}')">Duyệt</button>`:'Chờ duyệt'}</td></tr>`).join('')||'<tr><td colspan=6 class=mut>Chưa có ca nào.</td></tr>'}</table></div>`};


/* Nhật ký */
PAGES.log=()=>`<h3>Nhật ký thao tác</h3><div class=sc><table><tr><th>Thời gian</th><th>Người thực hiện</th><th>Thao tác</th><th>Chi tiết</th></tr>${(S.log||[]).slice().reverse().map(l=>`<tr><td>${new Date(l.t).toLocaleString('vi-VN')}</td><td>${esc(l.by)}</td><td>${esc(l.a)}</td><td>${esc(l.d)}</td></tr>`).join('')||'<tr><td colspan=4 class=mut>Chưa có thao tác nào.</td></tr>'}</table></div>`;


/* Cài đặt: logo, ngân hàng */
PAGES.set=()=>{const c=S.cfg,bs=c.banks||[];return`<h3>Cài đặt hệ thống</h3><div class=sg><div class=box><h4>Thông tin nhà hàng</h4><div class=row>Logo <span>${c.logo?`<img src="${imgSrc(c.logo)}" height=44> <button class=x onclick="S.cfg.logo='';save();render()">Gỡ</button>`:''} <input type=file accept="image/png,image/jpeg,image/webp" onchange="setLogo(this)"></span></div><div class=row>Tên nhà hàng <input id=cn value="${esc(c.name)}"></div><div class=row>Địa chỉ <input id=cd value="${esc(c.addr||'')}"></div><div class=row>Số điện thoại <input id=cp value="${esc(c.phone||'')}"></div><div class=row>Mã số thuế <input id=ct value="${esc(c.tax||'')}"></div><div class=row>Lời nhắn trên bill <input id=cm value="${esc(c.msg??'Cảm ơn quý khách, hẹn gặp lại!')}"></div><div class=row>VAT (%) <input id=cv type=number value=${c.vat}></div><div class=row>Phí dịch vụ (%) <input id=cs2 type=number value=${c.svc}></div><div class=row>Đơn chậm (phút) <input id=cl type=number value=${c.late}></div><div class=row>Link trang order (QR) <input id=cb value="${esc(base())}"></div><div class=row>Tự động tiếp nhận đơn QR <input id=ca type=checkbox ${c.qrAuto?'checked':''}></div><div style="text-align:right;margin-top:8px"><button class=p onclick="saveCfg()">Lưu cài đặt</button></div></div><div class=box><h4>Liên kết ngân hàng (VietQR)</h4>${bs.map((b,i)=>`<div class=row><span>${BK[b.bin]} · ${esc(b.acc)} · ${esc(b.holder)} ${b.def?'<b>(mặc định)</b>':''}</span><span>${b.def?'':`<button onclick="defBank(${i})">Đặt mặc định</button> `}<button onclick="editBank(${i})">Sửa</button> <button class=x onclick="delBank(${i})">Xóa</button></span></div>`).join('')||'<p class=mut>Chưa có tài khoản ngân hàng.</p>'}<div class="row bk"><select id=bb>${Object.entries(BK).map(([k,v])=>`<option value=${k}>${v}</option>`).join('')}</select><input id=ba placeholder="Số tài khoản"><input id=bh placeholder="Tên chủ tài khoản"><button class=p onclick="addBank()">Thêm</button></div></div></div><div class=box style="margin-top:12px"><h4>Giao diện</h4><div class=row style="justify-content:flex-start;gap:8px">${[['light','fa-sun','Sáng'],['dark','fa-moon','Tối'],['auto','fa-circle-half-stroke','Theo hệ thống']].map(x=>`<button class="${thm==x[0]?'p':''}" onclick="setTheme('${x[0]}')"><i class="fa-solid ${x[1]}"></i> ${x[2]}</button>`).join('')}</div></div>`};


PAGES.log=()=>{const L=S.log||[],ds=l=>new Date(l.t).toLocaleDateString('en-CA'),f=L.filter(l=>(!lg.f||ds(l)>=lg.f)&&(!lg.t||ds(l)<=lg.t)&&(!lg.m||ds(l).slice(0,7)==lg.m)),D={},M={},A={};f.forEach(l=>{const d=ds(l);D[d]=(D[d]||0)+1;M[d.slice(0,7)]=(M[d.slice(0,7)]||0)+1;A[l.a]=(A[l.a]||0)+1});
return`<h3>Nhật ký thao tác</h3><div class=box>Từ ngày <input type=date value=${lg.f} onchange="lg.f=this.value;render()"> đến <input type=date value=${lg.t} onchange="lg.t=this.value;render()"> Tháng <input type=month value=${lg.m} onchange="lg.m=this.value;render()"> <button onclick="lg={f:'',t:'',m:''};render()">Xóa lọc</button></div><div class=box><b>Tổng: ${f.length} thao tác</b><br><b>Theo ngày:</b> ${Object.entries(D).sort().reverse().map(([d,n])=>fd(d)+': <b>'+n+'</b>').join(' · ')||'—'}<br><b>Theo tháng:</b> ${Object.entries(M).sort().reverse().map(([d,n])=>d.split('-').reverse().join('/')+': <b>'+n+'</b>').join(' · ')||'—'}<br><b>Theo loại thao tác:</b> ${Object.entries(A).sort((a,b)=>b[1]-a[1]).map(([k,n])=>esc(k)+': <b>'+n+'</b>').join(' · ')||'—'}</div><div class=sc><table><tr><th>Thời gian</th><th>Người thực hiện</th><th>Thao tác</th><th>Chi tiết</th></tr>${f.slice().reverse().slice(0,300).map(l=>`<tr><td>${new Date(l.t).toLocaleString('vi-VN')}</td><td>${esc(l.by)}</td><td>${esc(l.a)}</td><td>${esc(l.d)}</td></tr>`).join('')||'<tr><td colspan=4 class=mut>Không có thao tác trong khoảng đã chọn.</td></tr>'}</table></div>`};


PAGES.log=()=>{const L=S.log||[],ds=l=>new Date(l.t).toLocaleDateString('en-CA'),f=L.filter(l=>(!lg.f||ds(l)>=lg.f)&&(!lg.t||ds(l)<=lg.t)&&(!lg.m||ds(l).slice(0,7)==lg.m)),D={},M={},A={};f.forEach(l=>{const d=ds(l);D[d]=(D[d]||0)+1;M[d.slice(0,7)]=(M[d.slice(0,7)]||0)+1;A[l.a]=(A[l.a]||0)+1});const pc=Math.max(1,Math.ceil(f.length/10));lg.p=Math.min(lg.p||0,pc-1);
return`<h3>Nhật ký thao tác</h3><div class=box>Từ ngày <input type=date value="${lg.f}" onchange="lg.f=this.value;lg.p=0;render()"> đến <input type=date value="${lg.t}" onchange="lg.t=this.value;lg.p=0;render()"> Tháng <input type=month value="${lg.m}" onchange="lg.m=this.value;lg.p=0;render()"> <button onclick="lg={f:'',t:'',m:'',p:0};render()">Xóa lọc</button></div><div class=box><b>Tổng: ${f.length} thao tác</b><br><b>Theo ngày:</b> ${Object.entries(D).sort().reverse().map(([d,n])=>fd(d)+': <b>'+n+'</b>').join(' · ')||'—'}<br><b>Theo tháng:</b> ${Object.entries(M).sort().reverse().map(([d,n])=>d.split('-').reverse().join('/')+': <b>'+n+'</b>').join(' · ')||'—'}<br><b>Theo loại thao tác:</b> ${Object.entries(A).sort((a,b)=>b[1]-a[1]).map(([k,n])=>esc(k)+': <b>'+n+'</b>').join(' · ')||'—'}</div><div class=sc><table><tr><th>Thời gian</th><th>Người thực hiện</th><th>Thao tác</th><th>Chi tiết</th></tr>${f.slice().reverse().slice(lg.p*10,lg.p*10+10).map(l=>`<tr><td>${new Date(l.t).toLocaleString('vi-VN')}</td><td>${esc(l.by)}</td><td>${esc(l.a)}</td><td>${esc(l.d)}</td></tr>`).join('')||'<tr><td colspan=4 class=mut>Không có thao tác trong khoảng đã chọn.</td></tr>'}</table></div><div class=row style="margin-top:8px"><button ${lg.p<=0?'disabled':''} onclick="lg.p--;render()"><i class="fa-solid fa-angle-left"></i> Trước</button><span>Trang ${lg.p+1}/${pc}</span><button ${lg.p>=pc-1?'disabled':''} onclick="lg.p++;render()">Sau <i class="fa-solid fa-angle-right"></i></button></div>`};


PAGES.shift=()=>{const s=S.shift,iv=s?S.inv.filter(i=>i.shift==s.id):[],cash=iv.reduce((x,i)=>x+(Number(i.cashPaid!=null?i.cashPaid:(i.method==='cash'?i.tot:0))||0),0),tot=iv.reduce((x,i)=>x+(Number(i.tot)||0),0),sCash=s?(Number(s.cash)||0):0,ex=sCash+cash,now=new Date();if(csv.id!=(s&&s.id))csv={id:s&&s.id,rc:'',rw:''};
const hist=S.shifts.slice().reverse(),st=pg('shift',hist.length,5),rows=hist.slice(st,st+5),pc=Math.max(1,Math.ceil(hist.length/5)),p=PG.shift,bd=dfb(csv.rc,ex),dt=t=>{const d=new Date(t);return d.toLocaleDateString('vi-VN')+' -<br>'+tm(t)};
const dc=d=>d>0?`<span style="color:var(--pri)">+${money(d)}<br><small>(thừa)</small></span>`:d<0?`<span style="color:var(--bad)">${money(d)}<br><small>(thiếu)</small></span>`:`<span class=mut>0đ<br><small>(cân đối)</small></span>`;
return`<div class=v2-head><div><h3>Ca và đối soát</h3><div class=v2-sub>Quản lý ca, kiểm tra và đối soát tiền</div></div></div><div class=cs-card><div class=cs-h><h3 style="margin:0">${s?'Đóng ca làm việc':'Mở ca làm việc'}</h3><span class=chip>Hôm nay, ${tm(now)} | ${now.toLocaleDateString('vi-VN')}</span></div>
${s?`<div class=cs-sub>Nhân viên: <b>${esc(s.by)}</b><span class=sep></span>Ca mở lúc: <b>${tm(s.t)}</b></div><div class=cs-g><div class=cs-l><div class=cs-sum><h4>Tổng quan doanh thu ca</h4><div class=cs-2><div>Doanh thu:<b class=big>${money(tot)}</b></div><div>Tiền mặt thu:<b class=big>${money(cash)}</b></div></div><div class=tag style="margin-top:6px"><i class="fa-solid fa-receipt"></i> ${iv.length} hóa đơn đã xử lý</div></div><div><h4>Tổng kết tiền mặt</h4><div>Quỹ đầu ca (${money(s.cash)})</div><div>Doanh thu tiền mặt: ${money(cash)}</div><b class=big2>Tiền mặt dự kiến trong két: ${money(ex)}</b></div></div>
<div class=cs-r><div class=row><b>Tiền mặt thực đếm (VND)</b><span>Chênh lệch <span id=rb class=${bd[0]}>${bd[1]}</span></span></div><div class=mi><input id=rc type=number min=0 data-exp=${ex} value="${esc(csv.rc)}" placeholder="Nhập số tiền mặt thực đếm..." onkeydown="if(['-','+','e','E'].includes(event.key))event.preventDefault()" oninput="if(+this.value<0)this.value=0;csDiff()"><span><i class="fa-solid fa-calculator"></i></span></div><b>Lý do chênh lệch (nếu có)</b><textarea id=rw placeholder="Ví dụ: nhầm tiền thối, chi phí phát sinh..." oninput="csv.rw=this.value">${esc(csv.rw)}</textarea><button class="p cs-btn" onclick="closeShift()"><i class="fa-solid fa-check"></i> Xác nhận đóng ca</button></div></div>`:`<div class=cs-sub>Chưa có ca nào đang mở.</div><div class=cs-r style="max-width:420px"><b>Tiền mặt đầu ca (VND)</b><div class=mi><input id=oc type=number min=0 value=2000000 onkeydown="if(['-','+','e','E'].includes(event.key))event.preventDefault()" oninput="if(+this.value<0)this.value=0"><span><i class="fa-solid fa-money-bill-wave"></i></span></div><button class="p cs-btn" onclick="openShift()"><i class="fa-solid fa-check"></i> Mở ca</button></div>`}</div>
<div class="v2w-panel" style="padding:0"><div class=v2w-ph style="padding:14px 16px 10px;margin:0"><h4>Lịch sử ca làm việc</h4></div><div class=sc><table class=cs-t><tr><th>Tên thu ngân</th><th>Thời gian mở</th><th>Thời gian đóng</th><th>Doanh thu<br>(dự kiến)</th><th>Thực đếm</th><th>Chênh lệch</th><th>Ghi chú</th><th>Trạng thái</th></tr>${rows.map(x=>`<tr><td>${esc(x.by)}</td><td>${dt(x.t)}</td><td>${dt(x.end)}</td><td>${money(x.exp)}</td><td>${money(x.real)}</td><td>${dc(x.diff)}</td><td>${esc(x.why||'')}</td><td>${x.ap?'<span class=pill>Đã duyệt</span>':can('admin','manager')?`<button onclick="apprShift('${x.id}')">Duyệt</button>`:'<span class=pillw>Chờ duyệt</span>'}</td></tr>`).join('')||'<tr><td colspan=8 class=mut>Chưa có ca nào được đóng.</td></tr>'}</table></div><div class=cs-pg><span class=tag>Trang ${p+1}/${pc} · ${hist.length} ca</span><button ${p<=0?'disabled':''} onclick="PG.shift--;render()"><i class="fa-solid fa-angle-left"></i></button><button ${p>=pc-1?'disabled':''} onclick="PG.shift++;render()"><i class="fa-solid fa-angle-right"></i></button><button ${p>=pc-1?'disabled':''} onclick="PG.shift=${pc-1};render()"><i class="fa-solid fa-angles-right"></i></button></div></div>`};


PAGES.set=()=>{const c=S.cfg,bs=c.banks||[],V=x=>esc(x==null?'':x),smtp=c.smtp||{};
const isBnrCol = (window.bannerAdminCollapsed !== undefined) ? !!window.bannerAdminCollapsed : true;
return`<div class=cg><div><h3 class=ph>Cài đặt nhà hàng & Hoạt động</h3>${UiKit.card({
  id: 'sec-restaurant-info',
  icon: 'fa-solid fa-store',
  title: 'Thông tin nhà hàng & Thiết lập hệ thống',
  desc: 'Thông tin cơ bản hiển thị trên Hóa đơn, POS, Order QR và Trang chủ',
  content: `
    <div class="uikit-img-uploader" style="margin-bottom:14px">
      <div class="uikit-img-thumb-box" style="width:68px;height:68px">
        ${c.logo ? `<img src="${imgSrc(c.logo)}" class="uikit-img-thumb" style="width:100%;height:100%;object-fit:cover;border-radius:10px">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#f8fafc;color:#94a3b8;font-size:24px"><i class="fa-solid fa-image"></i></div>`}
      </div>
      <div class="uikit-img-inputs">
        <label class="uikit-label" style="margin-bottom:4px"><i class="fa-solid fa-camera"></i> Logo thương hiệu nhà hàng</label>
        <div class="uikit-img-actions">
          <button type="button" class="uikit-btn uikit-btn-upload" onclick="$('#lgf').click()"><i class="fa-solid fa-cloud-arrow-up"></i> Tải logo từ máy</button>
          <input id="lgf" type="file" accept="image/png,image/jpeg,image/webp" hidden onchange="setLogo(this)">
          ${c.logo ? `<button type="button" class="uikit-btn uikit-btn-clear" onclick="S.cfg.logo='';save();render()"><i class="fa-solid fa-trash-can"></i> Gỡ logo</button>` : ''}
        </div>
      </div>
    </div>

    ${UiKit.grid({
      cols: 3,
      gap: 12,
      content: `
        ${UiKit.input({ id: 'cn', label: 'Tên nhà hàng', value: V(c.name), icon: 'fa-solid fa-store', required: true })}
        ${UiKit.input({ id: 'cp', label: 'Số điện thoại', value: V(c.phone), icon: 'fa-solid fa-phone' })}
        ${UiKit.input({ id: 'ce', label: 'Email liên hệ', value: V(c.email), placeholder: 'lienhe@nhahang.vn', icon: 'fa-solid fa-envelope' })}
      `
    })}

    ${UiKit.grid({
      cols: 2,
      gap: 12,
      content: `
        ${UiKit.input({ id: 'cd', label: 'Địa chỉ nhà hàng', value: V(c.addr), icon: 'fa-solid fa-location-dot' })}
        ${UiKit.input({ id: 'cm', label: 'Lời nhắn chân hóa đơn (Bill)', value: V(c.msg ?? 'Cảm ơn quý khách, hẹn gặp lại!'), icon: 'fa-solid fa-comment-dots' })}
      `
    })}

    ${UiKit.grid({
      cols: 4,
      className: 'uikit-grid-settings-tax',
      gap: 10,
      content: `
        ${UiKit.input({ id: 'cv', label: 'VAT (%)', type: 'number', min: 0, max: 100, step: 'any', value: V(c.vat), icon: 'fa-solid fa-percent', onkeydown: "if(['-','+','e','E'].includes(event.key))event.preventDefault()", oninput: "if(+this.value<0)this.value=0;if(+this.value>100)this.value=100" })}
        ${UiKit.input({ id: 'cs2', label: 'Phí dịch vụ (%)', type: 'number', min: 0, max: 100, step: 'any', value: V(c.svc), icon: 'fa-solid fa-bell-concierge', onkeydown: "if(['-','+','e','E'].includes(event.key))event.preventDefault()", oninput: "if(+this.value<0)this.value=0;if(+this.value>100)this.value=100" })}
        ${UiKit.input({ id: 'cl', label: 'Đơn chậm (phút)', type: 'number', min: 1, step: 1, value: V(c.late), icon: 'fa-solid fa-stopwatch', onkeydown: "if(['-','+','e','E'].includes(event.key))event.preventDefault()", oninput: "if(+this.value<1&&this.value!=='')this.value=1" })}
        ${UiKit.input({ id: 'ct', label: 'Mã số thuế', value: V(c.tax), icon: 'fa-solid fa-receipt' })}
      `
    })}

    ${UiKit.grid({
      cols: 2,
      gap: 12,
      content: `
        ${UiKit.time24h({ id: 'co', label: 'Giờ mở cửa', value: c.open || '08:00', icon: 'fa-regular fa-clock' })}
        ${UiKit.time24h({ id: 'cc', label: 'Giờ đóng cửa', value: c.close || '22:00', icon: 'fa-regular fa-clock' })}
      `
    })}

    ${UiKit.field({
      label: 'Đường dẫn liên kết trang Order (QR Bàn)',
      icon: 'fa-solid fa-qrcode',
      controlHtml: `
        <div style="display:flex;gap:8px;align-items:center">
          <button type="button" class="uikit-btn uikit-btn-secondary" title="Xem mã QR các bàn" onclick="page='qr';render()" style="padding:0 14px;height:42px"><i class="fa-solid fa-qrcode"></i> Xem QR</button>
          <input id="cb" value="${V(c.base)}" placeholder="${esc(base())}" class="uikit-input" style="flex:1">
        </div>
      `
    })}

    ${UiKit.checkbox({
      id: 'ca',
      label: 'Tự động tiếp nhận và chuyển đơn khi khách gọi món qua mã QR tại bàn',
      checked: !!c.qrAuto,
      hint: 'Khi bật, đơn hàng đặt qua mã QR sẽ tự động xác nhận vào hệ thống mà không cần thu ngân bấm duyệt thủ công.'
    })}

    <!-- Khối Trang chủ giới thiệu chung trong 1 layout Card -->
    <div style="margin-top:20px;border-top:1px solid #e2e8f0;padding-top:18px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;flex-wrap:wrap">
        <div style="display:flex;align-items:center;gap:10px">
          <span style="display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:8px;background:rgba(176,141,76,0.12);color:var(--w,#b08d4c);font-size:15px"><i class="fa-solid fa-compass"></i></span>
          <div>
            <div style="font-size:15px;font-weight:700;color:var(--fg,#0f172a)">Trang chủ giới thiệu</div>
            <div style="font-size:12px;color:var(--mut,#64748b)">Tùy biến nội dung, các mục nổi bật và banner trình chiếu trang chủ</div>
          </div>
        </div>
        <a href="#home" onclick="viewHomePage(event)" style="display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border:1px solid #cbd5e1;background:#fff;color:#1e293b;border-radius:8px;font-size:13px;font-weight:500;cursor:pointer;text-decoration:none;transition:all .15s" title="Xem giao diện Trang chủ dành cho thực khách">
          <i class="fa-regular fa-eye" style="font-size:13px"></i>
          <span>Xem trang chủ</span>
          <i class="fa-solid fa-arrow-up-right-from-square" style="font-size:11px;opacity:.75"></i>
        </a>
      </div>

      <div style="background:#fef8eb;border:1px solid #fde68a;border-radius:12px;padding:14px 18px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px">
        <div style="flex:1;min-width:260px">
          <div style="font-size:15px;font-weight:700;color:#0f172a;display:flex;align-items:center;gap:8px;margin-bottom:4px">
            <i class="fa-solid fa-wand-magic-sparkles" style="color:#b45309;font-size:15px"></i>
            <span>Trình chỉnh sửa toàn diện Trang chủ</span>
          </div>
          <div style="font-size:13px;color:#374151;line-height:1.5">
            Tùy biến đầy đủ 4 tiêu chí, Về chúng tôi, 4 dịch vụ, 4 món nổi bật, khu vực đặt bàn và mạng xã hội
          </div>
        </div>
        <button type="button" class="p" onclick="openHpEditor()" style="background:#b45309;border:1px solid #b45309;color:#fff;border-radius:8px;padding:8px 16px;font-size:13.5px;font-weight:600;display:inline-flex;align-items:center;gap:8px;cursor:pointer;white-space:nowrap;box-shadow:0 1px 2px rgba(0,0,0,0.06)">
          <i class="fa-regular fa-pen-to-square"></i>
          <span>Mở trình chỉnh sửa</span>
        </button>
      </div>

      <div id="sec-banner-admin" style="margin-top:14px;border-top:1px solid var(--bd,#e2e8f0);padding-top:14px">
        <div style="margin-bottom:10px">
          <h4 class=st style="margin:0 0 4px;font-size:15px;font-weight:600"><i class="fa-solid fa-images" style="color:var(--w,#b08d4c)"></i> Banner Slide trang chủ (Slick Slider)</h4>
          <div class=mut style="font-size:12.5px">Quản lý các slide trình chiếu ảnh ở đầu trang chủ (thêm ảnh từ máy, sửa chữ, đổi liên kết hoặc xóa)</div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;gap:8px;flex-wrap:nowrap">
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
            <button type="button" class="p" onclick="openBannerModal()"><i class="fa-solid fa-plus"></i> Thêm Slide</button>
            <button type="button" onclick="resetDefaultBanners()" title="Nạp lại bộ 3 slide mẫu mặc định"><i class="fa-solid fa-rotate-left"></i> Khôi phục mẫu</button>
          </div>
          <div>
            <button type="button" id="btn-toggle-banners" onclick="toggleBannerAdminCollapse()" style="display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;padding:0;border-radius:8px;border:1px solid var(--bd);background:var(--card);color:var(--fg);cursor:pointer;font-size:14px;transition:all .15s" title="${isBnrCol ? 'Mở rộng danh sách slide' : 'Thu gọn danh sách slide'}">
              <i class="fa-solid ${isBnrCol ? 'fa-chevron-down' : 'fa-chevron-up'}"></i>
            </button>
          </div>
        </div>
        <div id="hp-banner-list-container" class="hp-banner-items-list" style="display:${isBnrCol ? 'none' : 'flex'};flex-direction:column;gap:8px">${renderBannerAdminList()}</div>
      </div>
    </div>

    <!-- Nút Lưu cài đặt đặt gọn gàng ở chân Card -->
    <div style="display:flex;justify-content:flex-end;align-items:center;margin-top:18px;border-top:1px solid #e2e8f0;padding-top:14px">
      ${UiKit.button({
        text: 'Lưu cài đặt',
        icon: 'fa-solid fa-floppy-disk',
        variant: 'primary',
        onclick: 'saveCfg()'
      })}
    </div>
  `
})}
</div>
<div><h3 class=ph>Cài đặt thông báo & Thanh toán</h3>
${UiKit.card({
  id: 'sec-smtp-settings',
  icon: 'fa-solid fa-envelope',
  title: 'Email Thông Báo & Gửi Tin (SMTP)',
  desc: 'Tự động gửi email thông báo cho Quản trị viên khi có khách đăng ký nhận ưu đãi hoặc đặt bàn',
  headerRight: `
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      ${UiKit.button({
        text: `Danh sách nhận ưu đãi (${(S.subscribers||[]).length})`,
        icon: 'fa-solid fa-envelope-open-text',
        variant: 'secondary',
        onclick: 'openSubscribersModal()'
      })}
      ${UiKit.button({
        text: 'Hướng dẫn',
        icon: 'fa-solid fa-circle-question',
        variant: 'outline',
        onclick: 'toggleSmtpGuide()'
      })}
    </div>
  `,
  content: `
    <div id="smtp-guide-box" style="display:none;background:#f8faf9;border:1px solid #c2e0cf;border-radius:10px;padding:14px 16px;margin-bottom:14px;font-size:13px;line-height:1.6;color:#1e3a29;word-break:break-word">
      <div style="font-weight:700;margin-bottom:6px;color:#166534"><i class="fa-solid fa-key"></i> Cách lấy Mật khẩu ứng dụng Gmail (App Password) trong 3 bước:</div>
      <ol style="margin:0;padding-left:20px">
        <li>Mở trang <a href="https://myaccount.google.com/security" target="_blank" style="color:#0284c7;font-weight:600">Google Bảo mật</a> và đảm bảo đã bật <b>Xác minh 2 bước</b>.</li>
        <li>Mở trang <a href="https://myaccount.google.com/apppasswords" target="_blank" style="color:#0284c7;font-weight:600">Mật khẩu ứng dụng (App Passwords)</a>.</li>
        <li>Nhập tên (VD: <code>Nha Hang</code>), bấm <b>Tạo</b> -> Sao chép mật khẩu 16 ký tự và dán vào ô Mật khẩu ứng dụng bên dưới.</li>
      </ol>
      <div style="margin-top:8px;font-size:12px;color:#854d0e;background:#fef9c3;padding:6px 10px;border-radius:6px;line-height:1.45"><i class="fa-solid fa-triangle-exclamation"></i> <i>Lưu ý: Không dùng mật khẩu đăng nhập Gmail thường vì Google sẽ chặn kết nối tự động.</i></div>
    </div>

    ${UiKit.checkbox({
      id: 'cs_smtp_en',
      label: 'Bật tính năng gửi email thông báo tự động (SMTP)',
      checked: !!smtp.enabled,
      hint: 'Kích hoạt hệ thống gửi thông báo đặt bàn và nhận ưu đãi qua máy chủ SMTP'
    })}

    ${UiKit.field({
      label: 'Mẫu cấu hình nhanh theo nhà cung cấp',
      icon: 'fa-solid fa-wand-magic-sparkles',
      controlHtml: `
        <select onchange="applySmtpPreset(this.value)" class="uikit-select">
          <option value="">-- Chọn nhanh dịch vụ email --</option>
          <option value="gmail">Gmail (smtp.gmail.com : 465)</option>
          <option value="outlook">Outlook / Hotmail (smtp-mail.outlook.com : 587)</option>
          <option value="hostinger">Hostinger (smtp.hostinger.com : 465)</option>
        </select>
      `
    })}

    ${UiKit.input({
      id: 'cs_smtp_admin',
      label: 'Email Admin nhận thông báo (*)',
      value: V(smtp.adminEmail || c.email),
      placeholder: 'admin@gmail.com',
      icon: 'fa-solid fa-at',
      hint: 'Hộp thư tiếp nhận email cảnh báo đơn đặt bàn mới và khách đăng ký nhận khuyến mãi.'
    })}

    ${UiKit.grid({
      cols: 3,
      gap: 12,
      content: `
        ${UiKit.input({ id: 'cs_smtp_host', label: 'Máy chủ SMTP', value: V(smtp.host || 'smtp.gmail.com'), placeholder: 'smtp.gmail.com', icon: 'fa-solid fa-server' })}
        ${UiKit.input({ id: 'cs_smtp_port', label: 'Cổng (Port)', type: 'number', value: V(smtp.port || '465'), placeholder: '465', icon: 'fa-solid fa-network-wired' })}
        ${UiKit.input({ id: 'cs_smtp_from', label: 'Tên hiển thị người gửi', value: V(smtp.fromName || c.name || 'Hương Vị Việt'), placeholder: 'Hương Vị Việt', icon: 'fa-solid fa-user-tag' })}
      `
    })}

    ${UiKit.grid({
      cols: 2,
      gap: 12,
      content: `
        ${UiKit.input({ id: 'cs_smtp_user', label: 'Email gửi / Tài khoản SMTP (*)', value: V(smtp.user), placeholder: 'nhahang@gmail.com', icon: 'fa-solid fa-paper-plane' })}
        ${UiKit.input({ id: 'cs_smtp_pass', label: 'Mật khẩu ứng dụng (*)', type: 'password', value: V(smtp.pass), placeholder: '16 ký tự mã ứng dụng', icon: 'fa-solid fa-key' })}
      `
    })}

    <div style="margin: 12px 0">
      ${UiKit.checkbox({
        id: 'cs_smtp_nn',
        label: 'Gửi email cho Admin khi có khách đăng ký nhận ưu đãi / bản tin',
        checked: smtp.notifyNewsletter !== false
      })}
      ${UiKit.checkbox({
        id: 'cs_smtp_nr',
        label: 'Gửi email cho Admin khi có khách đặt bàn mới từ website',
        checked: smtp.notifyReservation !== false
      })}
    </div>

    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;border-top:1px solid #e2e8f0;padding-top:14px;flex-wrap:wrap;gap:8px">
      ${UiKit.button({
        text: 'Gửi thử email kiểm tra',
        icon: 'fa-solid fa-paper-plane',
        variant: 'secondary',
        onclick: 'testSmtp()'
      })}
      ${UiKit.button({
        text: 'Lưu cấu hình SMTP',
        icon: 'fa-solid fa-floppy-disk',
        variant: 'primary',
        onclick: 'saveCfg()'
      })}
    </div>
  `
})}
<div class=box><h4 class=st>Liên kết ngân hàng (VietQR)</h4><div class=mut style="margin-bottom:8px">Quản lý liên kết VietQR</div>${bs.map((b,i)=>`<div class=bi><span>${BK[b.bin]} · ${esc(b.acc)} · ${esc(b.holder)} ${b.def?'<b>(mặc định)</b>':''}</span><span class=ia>${b.def?'':`<button class=ib title="Đặt làm mặc định" onclick="defBank(${i})"><i class="fa-solid fa-star"></i></button>`}<button class=ib title="Sửa" onclick="editBank(${i})"><i class="fa-solid fa-pen"></i></button><button class="ib x" title="Xóa" onclick="delBank(${i})"><i class="fa-solid fa-trash-can"></i></button></span></div>`).join('')||'<p class=mut>Chưa có tài khoản ngân hàng.</p>'}<details class="rp-fbox bank-fbox"${bankAddFb?' open':''} ontoggle="bankAddFb=this.open"><summary class="rp-fsum"><span class="rp-fi"><i class="fa-solid fa-plus"></i></span><span>Thêm tài khoản mới</span><i class="fa-solid fa-chevron-up rp-fch"></i></summary><div class="bank-fbody"><div class="br"><select id="bb">${Object.entries(BK).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><input id="ba" placeholder="Số tài khoản" min="0" onkeydown="if(['-','+','e','E'].includes(event.key))event.preventDefault()"><input id="bh" placeholder="Tên chủ tài khoản"></div><button style="width:100%" class="p" onclick="addBank()"><i class="fa-solid fa-plus"></i> Thêm tài khoản mới</button></div></details></div>
<div class=box><h4 class=st>Giao diện & âm thanh</h4><div class=mut style="margin-bottom:8px">Chế độ hiển thị</div><div class=row style="justify-content:flex-start;gap:8px;flex-wrap:wrap;margin-bottom:14px">${[['light','fa-sun','Sáng'],['dark','fa-moon','Tối'],['auto','fa-circle-half-stroke','Hệ thống']].map(x=>`<button type=button class="${thm==x[0]?'p':''}" onclick="setTheme('${x[0]}')"><i class="fa-solid ${x[1]}"></i> ${x[2]}</button>`).join('')}</div><div style="border-top:1px solid var(--bd);padding-top:14px;display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:center"><div style="display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0"><b style="font-size:12.5px;line-height:1.25">Chuông khi có đơn mới</b><button type=button class="sw ${c.sndOrder!==false?'on':''}" style="flex:0 0 44px!important;width:44px!important;min-width:44px!important;max-width:44px!important;height:24px!important;min-height:24px!important;max-height:24px!important;margin:0!important" title="${c.sndOrder!==false?'Bật · Nhấn để tắt':'Tắt · Nhấn để bật'}" onclick="S.cfg.sndOrder=S.cfg.sndOrder===false;save();render();if(S.cfg.sndOrder)playSoundOrder()"><i></i></button></div><div style="display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0"><b style="font-size:12.5px;line-height:1.25">Chuông khi bếp đã làm xong món</b><button type=button class="sw ${c.sndDone!==false?'on':''}" style="flex:0 0 44px!important;width:44px!important;min-width:44px!important;max-width:44px!important;height:24px!important;min-height:24px!important;max-height:24px!important;margin:0!important" title="${c.sndDone!==false?'Bật · Nhấn để tắt':'Tắt · Nhấn để bật'}" onclick="S.cfg.sndDone=S.cfg.sndDone===false;save();render();if(S.cfg.sndDone)playSoundDone()"><i></i></button></div></div></div></div></div>`};


PAGES.log=()=>{const L=S.log||[],ds=l=>new Date(l.t).toLocaleDateString('en-CA'),f=L.filter(l=>(!lg.f||ds(l)>=lg.f)&&(!lg.t||ds(l)<=lg.t)&&(!lg.m||ds(l).slice(0,7)==lg.m)).slice().reverse(),pc=Math.max(1,Math.ceil(f.length/10));lg.p=Math.max(0,Math.min(lg.p||0,pc-1));
return`<h3 style="margin:0 0 10px">Nhật ký thao tác</h3><div class=tb>Từ ngày <input type=date value="${lg.f}" onchange="lg.f=this.value;lg.p=0;render()"> đến <input type=date value="${lg.t}" onchange="lg.t=this.value;lg.p=0;render()"> Tháng <input type=month value="${lg.m}" onchange="lg.m=this.value;lg.p=0;render()"> <button ${lg.f||lg.t||lg.m?'':'disabled'} onclick="lg={f:'',t:'',m:'',p:0};render()">Xóa lọc</button></div><div class="rc" style="padding:0;overflow:hidden"><div class=sc><table><tr><th>Thời gian</th><th>Người thực hiện</th><th>Thao tác</th><th>Chi tiết</th></tr>${f.slice(lg.p*10,lg.p*10+10).map(l=>`<tr><td>${new Date(l.t).toLocaleString('vi-VN')}</td><td>${esc(l.by)}</td><td>${esc(l.a)}</td><td>${esc(l.d)}</td></tr>`).join('')||'<tr><td colspan=4 class=mut>Không có thao tác trong khoảng đã chọn.</td></tr>'}</table></div>${pgBar(f.length,10,lg.p,'thao tác','lg.p')}</div>`};


PAGES.log=()=>{const L=S.log||[],ds=l=>v2Date(l.t),f=L.filter(l=>(!lg.f||ds(l)>=lg.f)&&(!lg.t||ds(l)<=lg.t)&&(!lg.m||ds(l).slice(0,7)==lg.m)).slice().reverse(),pc=Math.max(1,Math.ceil(f.length/10));lg.p=Math.max(0,Math.min(lg.p||0,pc-1));
const presets=[[0,'Tất cả'],[1,'Hôm nay'],[7,'7 ngày'],[30,'30 ngày']],on=n=>n?(lg.f==v2Date(Date.now()-(n-1)*864e5)&&lg.t==v2Date(Date.now())&&!lg.m):(!lg.f&&!lg.t&&!lg.m),parts=[lg.f?'từ '+fdd(lg.f):'',lg.t?'đến '+fdd(lg.t):'',lg.m?'tháng '+fdd(lg.m):''].filter(Boolean).join(' ');
return`<div class=v2-head><div><h3>Nhật ký thao tác</h3><div class=v2-sub>Theo dõi ai đã làm gì và khi nào trên hệ thống</div></div></div>
<details class="rp-fbox log-fbox"${(devType()!='phone'||logFb)?' open':''} ontoggle="if(devType()=='phone')logFb=this.open"><summary class=rp-fsum><span class=rp-fi><i class="fa-solid fa-filter"></i></span><span>Bộ lọc</span><i class="fa-solid fa-chevron-up rp-fch"></i></summary><div class="v2-filter log-fbody"><div class=v2-presets>${presets.map(([n,l])=>`<button class="${on(n)?'p':''}" onclick="lgPreset(${n})">${l}</button>`).join('')}</div><div class=v2-fields><label>Từ ngày<input type=date value="${lg.f}" onchange="lg.f=this.value;lg.p=0;render()"></label><label>Đến ngày<input type=date value="${lg.t}" onchange="lg.t=this.value;lg.p=0;render()"></label><label>Tháng<input type=month value="${lg.m}" onchange="lg.m=this.value;lg.p=0;render()"></label><span class=lg-clr><button ${lg.f||lg.t||lg.m?'':'disabled'} onclick="lgPreset(0)">Xóa lọc</button></span></div></div></details>
<div class=v2-sum><span class=v2-cnt>Kết quả: <b>${f.length}</b> thao tác</span>${parts?`<span class=v2-cnt>Đang lọc ${esc(parts)}</span>`:''}</div>
<div class="rc" style="padding:0;overflow:hidden"><div class=sc><table><tr><th>Thời gian</th><th>Người thực hiện</th><th>Thao tác</th><th>Chi tiết</th></tr>${f.slice(lg.p*10,lg.p*10+10).map(l=>`<tr><td>${new Date(l.t).toLocaleString('vi-VN')}</td><td>${esc(l.by)}</td><td>${esc(l.a)}</td><td>${esc(l.d)}</td></tr>`).join('')||'<tr><td colspan=4 class=mut>Không có thao tác trong khoảng đã chọn.</td></tr>'}</table></div>${pgBar(f.length,10,lg.p,'thao tác','lg.p')}</div>`};
