/* Extracted from the original application bundle. Global classic-script scope is intentional for legacy inline handlers. */

function addTable(){const n=prompt('Tên bàn mới:','B'+(S.tables.length+1));if(!n)return;S.tables.push({id:Math.max(0,...S.tables.map(t=>t.id))+1,name:n,st:'free'});save();render()}

/* Quản lý sơ đồ bàn */
function tblM(){modal(`<div class=row><h3>Quản lý sơ đồ bàn</h3><button onclick="closeM()"><i class="fa-solid fa-xmark"></i></button></div><div class=row><input id=tn placeholder="Tên bàn mới" style=flex:1><button class=p onclick="addTable()">Thêm bàn</button></div><p class=tag>Thêm bàn sẽ tự tạo mã QR tương ứng. Vô hiệu hóa bàn sẽ vô hiệu hóa QR. Xóa bàn sẽ xóa QR.</p>${S.tables.map(t=>`<div class="box row"><span><b>${esc(t.name)}</b> <small>${t.off?'Đã vô hiệu hóa':TS[t.st]}</small></span><span><button onclick="renT(${t.id})">Đổi tên</button> <button onclick="togT(${t.id})">${t.off?'Bật lại':'Vô hiệu hóa'}</button> <button class=x onclick="delT(${t.id})">Xóa</button></span></div>`).join('')}`)}

function addTable(){const n=$('#tn').value.trim();if(!n)return alert('Nhập tên bàn.');const tp=($('#tb-type')&&$('#tb-type').value)||'standard';if(S.tables.some(t=>t.name==n&&getTableType(t)==tp))return alert('Tên bàn đã tồn tại trong khu vực này.');S.tid=(S.tid||Math.max(0,...S.tables.map(t=>t.id)))+1;S.tables.push({id:S.tid,name:n,type:tp,st:'free'});save();render();tblM()}

function togT(id){const t=S.tables.find(x=>x.id==id);if(!t.off&&(t.st!='free'||tOrders(id).length))return alert('Chỉ vô hiệu hóa được bàn đang trống.');t.off=!t.off;save();render();tblM()}

function renT(id){const t=S.tables.find(x=>x.id==id),n=prompt('Tên bàn:',t.name);if(!n||!n.trim())return;const tp=getTableType(t);if(S.tables.some(x=>x.name==n.trim()&&x.id!=id&&getTableType(x)==tp))return alert('Tên bàn đã tồn tại trong khu vực này.');t.name=n.trim();save();render();tblM()}

function delT(id){const t=S.tables.find(x=>x.id==id);if(t.st!='free'||tOrders(id).length)return alert('Không thể xóa bàn đang có khách hoặc chưa dọn.');if(!confirm('Xóa bàn '+t.name+'? Mã QR của bàn cũng sẽ bị xóa.'))return;S.tables=S.tables.filter(x=>x.id!=id);save();render();tblM()}

/* Bàn: đổi tên, xóa (dùng hộp thoại nội bộ vì confirm/prompt bị chặn trong khung nhúng) */
function renT(id){const t=S.tables.find(x=>x.id==id);inp('Tên bàn:',t.name,n=>{n=n.trim();if(!n)return;if(S.tables.some(x=>x.name==n&&x.id!=id))return alert('Tên bàn đã tồn tại.');const o=t.name;t.name=n;save();render();tblM();logA('Đổi tên bàn',o+' → '+n)})}

function delT(id){const t=S.tables.find(x=>x.id==id);if(t.st!='free'||tOrders(id).length)return alert('Không thể xóa bàn đang có khách hoặc chưa dọn.');ask('Xóa bàn '+t.name+'? Mã QR của bàn cũng sẽ bị xóa.',()=>{S.tables=S.tables.filter(x=>x.id!=id);save();render();tblM();logA('Xóa bàn + QR',t.name)})}

function tblM(){const on=S.tables.filter(t=>!t.off).length;modal(`<div class=v2-modal-h><div><h3 style="margin:0 0 2px">Quản lý sơ đồ bàn</h3><div class=v2-sub>Thêm, đổi tên, vô hiệu hóa hoặc xóa bàn. Mỗi bàn có một mã QR riêng.</div></div><button class=ib title="Đóng" onclick="closeM()"><i class="fa-solid fa-xmark"></i></button></div><div class=v2-chips><span class=v2-cnt>Tổng <b>${S.tables.length}</b> bàn</span><span class=v2-cnt>Hoạt động <b>${on}</b></span><span class=v2-cnt>Vô hiệu hóa <b>${S.tables.length-on}</b></span></div><div class=v2-add><input id=tn placeholder="Tên bàn mới, ví dụ B9"><button class=p onclick="addTable()"><i class="fa-solid fa-plus"></i> Thêm bàn</button></div><div>${S.tables.map(t=>`<div class="v2-trow ${t.off?'off':''}"><div><b>Bàn ${esc(t.name)}</b><small>${t.off?'Vô hiệu hóa · QR tạm ngừng':TS[t.st]}</small></div><div class=v2-acts><button class=ib title="Đổi tên" onclick="renT(${t.id})"><i class="fa-solid fa-pen"></i></button><button class=ib title="${t.off?'Bật lại bàn':'Vô hiệu hóa bàn'}" onclick="togT(${t.id})"><i class="fa-solid ${t.off?'fa-eye':'fa-eye-slash'}"></i></button><button class="ib x" title="Xóa bàn" onclick="delT(${t.id})"><i class="fa-solid fa-trash-can"></i></button></div></div>`).join('')||'<p class=mut>Chưa có bàn nào.</p>'}</div>`)}

function pgBarF(n,sz,p,unit,key,redraw){const pc=Math.max(1,Math.ceil(n/sz));p=Math.max(0,Math.min(p||0,pc-1));return`<div class=hdf><span>Trang ${p+1}/${pc} · ${n} ${unit}</span><span class=pgs><button class=pgb ${p<=0?'disabled':''} onclick="${key}=${p-1};${redraw}"><i class="fa-solid fa-chevron-left"></i></button><button class=pgb ${p>=pc-1?'disabled':''} onclick="${key}=${p+1};${redraw}"><i class="fa-solid fa-chevron-right"></i></button><button class=pgb ${p>=pc-1?'disabled':''} onclick="${key}=${pc-1};${redraw}"><i class="fa-solid fa-angles-right"></i></button></span></div>`}

function tblRow(t){const tInfo=getTableTypeInfo(t);return`<div class="v2-trow ${t.off?'off':''}"><div><b>Bàn ${esc(t.name)}</b><span style="font-size:12px;padding:2px 8px;border-radius:6px;background:${tInfo.bg};color:${tInfo.color};border:1px solid ${tInfo.border};font-weight:600;margin-left:6px;display:inline-flex;align-items:center;gap:4px"><i class="fa-solid ${tInfo.icon}"></i> ${tInfo.name}</span><small style="margin-left:6px">${t.off?'Vô hiệu hóa · QR tạm ngừng':TS[t.st]}</small></div><div class=v2-acts><button class=ib title="Đổi loại bàn" onclick="changeTableType(${t.id})"><i class="fa-solid fa-shapes"></i></button><button class=ib title="Đổi tên" onclick="renT(${t.id})"><i class="fa-solid fa-pen"></i></button><button class=ib title="${t.off?'Bật lại bàn':'Vô hiệu hóa bàn'}" onclick="togT(${t.id})"><i class="fa-solid ${t.off?'fa-eye':'fa-eye-slash'}"></i></button><button class="ib x" title="Xóa bàn" onclick="delT(${t.id})"><i class="fa-solid fa-trash-can"></i></button></div></div>`}

function changeTableType(id){const t=S.tables.find(x=>x.id==id);if(!t)return;const curType=getTableType(t);const opts=Object.values(TABLE_TYPES).map(tp=>`<option value="${tp.id}" ${tp.id===curType?'selected':''}>${tp.name}</option>`).join('');dlg(`<div style="padding:10px 4px"><h3 style="margin:0 0 10px;font-size:18px"><i class="fa-solid fa-shapes"></i> Đổi loại bàn: Bàn ${esc(t.name)}</h3><p class="mut" style="margin:0 0 14px">Chọn 1 trong 4 loại bàn của nhà hàng:</p><select id="sel-new-type" style="width:100%;padding:10px 12px;border-radius:8px;border:1px solid var(--bd);background:var(--card);font-size:15px;margin-bottom:16px">${opts}</select><div style="display:flex;justify-content:flex-end;gap:8px"><button onclick="dx()">Hủy</button><button class="p" onclick="saveNewTableType(${t.id})">Lưu thay đổi</button></div></div>`,'450px')}

function saveNewTableType(id){const t=S.tables.find(x=>x.id==id);if(!t)return;const sel=$('#sel-new-type');if(sel){t.type=sel.value;save();dx();toast('Đã cập nhật loại bàn cho Bàn '+t.name,'ok');render();tblM()}}

function tblM(){const all=S.tables,on=all.filter(t=>!t.off).length,q=norm(tbq.trim()),L=all.filter(t=>!q||norm(t.name).includes(q)),st=pg('tbl',L.length,5),rows=L.slice(st,st+5);
modal(`<div class=v2o-modal-hd><div><h3 style="margin:0 0 2px">Quản lý sơ đồ bàn</h3><div class=v2o-sub>Thêm, đổi tên, phân loại, vô hiệu hóa hoặc xóa bàn. Mỗi bàn có một mã QR riêng.</div></div><button class=ib title="Đóng" onclick="closeM()"><i class="fa-solid fa-xmark"></i></button></div>
<div class=v2-chips><span class=v2-cnt>Tổng <b>${all.length}</b> bàn</span><span class=v2-cnt>Hoạt động <b>${on}</b></span><span class=v2-cnt>Vô hiệu hóa <b>${all.length-on}</b></span></div>
<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:10px 0 14px">
  <input id="tn" placeholder="Tên bàn mới, ví dụ B21" class="uikit-input" style="flex:1;min-width:160px;height:40px">
  <select id="tb-type" class="uikit-select" style="width:auto;min-width:170px;height:40px">
    <option value="standard">Bàn tiêu chuẩn</option>
    <option value="vip">Phòng VIP riêng</option>
    <option value="outdoor">Khu vực ngoài trời</option>
    <option value="event">Đặt tiệc, sự kiện</option>
  </select>
  ${UiKit.button({
    text: 'Thêm bàn',
    icon: 'fa-solid fa-plus',
    variant: 'primary',
    onclick: 'addTable()',
    style: 'height:40px'
  })}
</div>
<div class=v2-search><i class="fa-solid fa-magnifying-glass"></i><input id=tbq placeholder="Tìm bàn theo tên..." value="${esc(tbq)}" oninput="tbq=this.value;PG.tbl=0;tblM();refocus('tbq')"></div>
<div class=v2-tlist>${rows.map(tblRow).join('')||`<div class=v2-tlist-empty>${q?'Không tìm thấy bàn phù hợp.':'Chưa có bàn nào.'}</div>`}${pgBarF(L.length,5,PG.tbl,'bàn','PG.tbl','tblM()')}</div>`);
const md=$('#modal>div');if(md){md.style.width='min(850px, 96vw)';md.style.maxHeight='90vh';md.style.overflowY='auto'}}

function v2PickTile(t,id){const c=V2TS[t.st]||'var(--mut)',busy=t.st=='busy',n=tOrders(t.id).length,lbl=TS[t.st];
return`<button class=v2c style="--c:${c}" onclick="v2Pick(${t.id},'${id}')"><span class=v2c-top><span class=v2c-name>${esc(t.name)}</span><span class=v2c-st><span class=v2c-dot></span>${lbl}</span></span><span class=v2c-n><i class="fa-solid fa-users"></i><span>${n} đơn</span></span><span class=v2c-foot><span class=v2c-amt>${busy?money(tTotal(t.id)):'—'}</span><i class="fa-solid fa-chevron-right v2c-go"></i></span></button>`}
