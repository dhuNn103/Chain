/* Extracted from the original application bundle. Global classic-script scope is intentional for legacy inline handlers. */

function qrView(){const t=S.tables.find(x=>x.id==QR);if(!t)return'<div class="box login">Mã QR không hợp lệ. Vui lòng hỏi nhân viên.</div>';
const os=tOrders(t.id);return`<div class=login style="margin:2vh auto">${logo()}<h3>${esc(S.cfg.name)} · Bàn ${esc(t.name)}</h3>${menuHtml('qAdd')}${cart.length?`<div class=box>${cart.map((c,i)=>`<div class=row>${cartRow(c,i)}</div>`).join('')}<input id=qn placeholder="Ghi chú (không cay…)" style="width:100%;margin:6px 0"><input id=qt placeholder="Tên hoặc số điện thoại (tùy chọn)" style="width:100%"><button class=p style="width:100%;margin-top:6px" onclick="qSend()">Gửi order · ${money(cart.reduce((s,c)=>s+c.price*c.qty,0))}</button></div>`:''}<h4>Đơn của bàn</h4>${os.map(o=>`<div class=box><b>${o.id}</b> <span class=tag>${ost(o)}</span>${act(o).map(i=>`<div class=row><span>${esc(i.name)} ×${i.qty}</span><span class=tag>${IS[i.st]}</span></div>`).join('')}</div>`).join('')||'<p class=mut>Chưa có món nào được gửi.</p>'}</div>`}

function qAdd(id){const m=S.menu.find(x=>x.id==id),c=cart.find(x=>x.id==id);c?c.qty++:cart.push({id,name:m.name,price:m.price,qty:1});render()}

function qSend(){if(Date.now()-(window.lastQ||0)<8000)return alert('Vui lòng đợi vài giây trước khi gửi lại.');window.lastQ=Date.now();const t=S.tables.find(x=>x.id==QR),n=$('#qn').value.trim();S.orders.push({id:'DH'+S.seq++,table:t.id,src:'Khách qua QR',by:$('#qt').value.trim()||'Khách',t:Date.now(),status:S.cfg.qrAuto?'confirmed':'pending',pay:'unpaid',note:n,items:cart.map(c=>({id:'i'+S.seq++,name:c.name,price:c.price,qty:c.qty,note:n,st:'wait'}))});if(t.st!='busy')t.st='busy';cart=[];save();render();alert('Đã gửi order. Nhân viên sẽ xác nhận trong giây lát.')}

function qHotList(items){if(Array.isArray(S.hot))return S.hot.map(id=>items.find(m=>m.id==id)).filter(Boolean);return hot(6).map(x=>x.m).filter(m=>m&&m.st!='hide')}

function qImg(m){return m.img?`<img src="${imgSrc(m.img)}" alt="${esc(m.name)}">`:'<i class="fa-solid fa-utensils"></i>'}

function qAddBtn(m,round){if(m.st=='out')return'<span class=qo-out>Tạm hết</span>';const c=(cart.find(x=>x.id==m.id)||{}).qty||0;
if(c)return`<span class=qo-step><button onclick="qSub('${m.id}')">−</button><b>${c}</b><button onclick="qAdd('${m.id}')">+</button></span>`;
return round?`<button class=qo-round onclick="qAdd('${m.id}')" aria-label="Thêm">+</button>`:`<button class=qo-add onclick="qAdd('${m.id}')">+ Thêm</button>`}

function qHotCard(m){return`<div class=qo-hc><div class=qo-hi>${qImg(m)}<span class=qo-best>BEST SELLER</span></div><div class=qo-hb><div class=qo-hn>${esc(m.name)}</div><div class=qo-row><b class=qo-pr>${money(m.price)}</b>${qAddBtn(m,true)}</div></div></div>`}

function qItem(m,hs){return`<div class=qo-it><div class=qo-ii>${qImg(m)}</div><div class=qo-ib><div class=qo-in>${esc(m.name)}</div>${hs.includes(m.id)?'<span class=qo-tag2>Nổi bật</span>':''}<div class=qo-row><b class=qo-pr>${money(m.price)}</b>${qAddBtn(m)}</div></div></div>`}

function qGo(k){qtab=k;render();const e=document.getElementById(k=='hot'?'qs-hot':'qs-'+k);if(e)e.scrollIntoView({behavior:'smooth',block:'start'})}

function qSub(id){const i=cart.findIndex(x=>x.id==id);if(i<0)return;cart[i].qty--;if(cart[i].qty<=0)cart.splice(i,1);if(!cart.length)qsheetOpen=false;render()}

function qSheet(o){qsheetOpen=o;render()}

function qrView(){const t=S.tables.find(x=>x.id==QR);if(!t)return'<div class=qo-empty>Mã QR không hợp lệ. Vui lòng hỏi nhân viên.</div>';
if(!cart.length){qnote='';qname=''}
const items=S.menu.filter(m=>m.st!='hide'),cats=[...new Set(items.map(m=>m.cat))],hs=qHotList(items),hsIds=hs.map(m=>m.id),busy=t.st=='busy',stCls=busy?'ok':t.st=='clean'?'wait':'free',stLbl=busy?'Đang phục vụ':t.st=='clean'?'Đang dọn bàn':'Sẵn sàng phục vụ',
tabs=(hs.length?[['hot','Bán chạy',hs.length]]:[]).concat(cats.map((c,i)=>['c'+i,c,items.filter(m=>m.cat==c).length]));
if(qtab=='hot'&&!hs.length)qtab=cats.length?'c0':'hot';
const tot=cart.reduce((s,c)=>s+c.price*c.qty,0),nItems=cart.reduce((s,c)=>s+c.qty,0),myOrders=S.orders.filter(o=>o.table==t.id&&o.pay!='paid'&&act(o).length);
return`<div class=qo>
<div class=qo-top><div><span class=qo-tag>QR ORDER</span><div class=qo-tbl>Bàn ${esc(t.name)}</div><div class=qo-rst>${esc(S.cfg.name||'')}</div></div><span class="qo-stat ${stCls}"><span class=qo-dot></span>${stLbl}</span></div>
<div class=qo-note><b>THÔNG BÁO:</b> ${esc(S.cfg.notice||'Chọn món rồi bấm Thêm. Nhân viên sẽ phục vụ ngay tại bàn.')}</div>
<div class=qo-tabs>${tabs.map(x=>`<button class="qo-tab ${qtab==x[0]?'on':''}" onclick="qGo('${x[0]}')">${esc(x[1])}<span class=qo-cn>${x[2]}</span></button>`).join('')}</div>
${hs.length?`<section class=qo-sec id=qs-hot><div class=qo-sh><h3>Món bán chạy nhất</h3><span class=qo-pillo>Gợi ý hôm nay</span></div><div class=qo-hs>${hs.map(qHotCard).join('')}</div></section>`:''}
${cats.map((c,i)=>{const list=items.filter(m=>m.cat==c);return`<section class=qo-sec id=qs-c${i}><div class=qo-cat><span class=qo-bar></span><h3>${esc(c.toUpperCase())}</h3><span class=qo-pill>${list.length} món</span></div><div class=qo-list>${list.map(m=>qItem(m,hsIds)).join('')}</div></section>`}).join('')||'<div class=qo-empty>Thực đơn đang được cập nhật.</div>'}
${myOrders.length?`<section class=qo-sec><div class=qo-sh><h3>Đơn của bàn</h3></div><div class=qo-list>${myOrders.map(o=>`<div class=qo-ord><div class=qo-ordh><b>${esc(o.id)}</b><span class=qo-pillo>${ost(o)}</span></div>${act(o).map(i=>`<div class=qo-ordi><span>${esc(i.name)} ×${i.qty}</span><span>${IS[i.st]||''}</span></div>`).join('')}</div>`).join('')}</div></section>`:''}
${cart.length&&!qsheetOpen?`<button class=qo-bar2 onclick="qSheet(true)"><span>${nItems} món · ${money(tot)}</span><b>Xem giỏ &amp; gửi order</b></button>`:''}
${cart.length&&qsheetOpen?`<div class=qo-ov onclick="qSheet(false)"><div class=qo-sheet onclick="event.stopPropagation()"><div class=qo-sh style="padding:0;margin:0"><h3>Giỏ món của bạn</h3><button class=qo-x onclick="qSheet(false)" aria-label="Đóng"><i class="fa-solid fa-xmark"></i></button></div>${cart.map(c=>`<div class=qo-cl><div><b>${esc(c.name)}</b><div class=qo-sub>${money(c.price)}</div></div><span class=qo-step><button onclick="qSub('${c.id}')">−</button><b>${c.qty}</b><button onclick="qAdd('${c.id}')">+</button></span></div>`).join('')}<input id=qn class=qo-in2 placeholder="Ghi chú (không cay, ít đường...)" value="${esc(qnote)}" oninput="qnote=this.value"><input id=qt class=qo-in2 placeholder="Tên hoặc số điện thoại (tùy chọn)" value="${esc(qname)}" oninput="qname=this.value"><button class=qo-send onclick="qSend()">Gửi order · ${money(tot)}</button></div></div>`:''}
</div>`}

async function qSend(){if(Date.now()-(window.lastQ||0)<8000)return alert('Vui lòng đợi vài giây trước khi gửi lại.');window.lastQ=Date.now();
 const r=await jf('/api/order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({table:+QR,by:$('#qt').value.trim()||'Khách',note:$('#qn').value.trim(),items:cart.map(c=>({id:c.id,qty:c.qty}))})}).catch(()=>null);
 if(!r||!r.ok){window.lastQ=0;return alert((r&&r.j&&r.j.error)||'Không gửi được order, vui lòng thử lại hoặc gọi nhân viên.')}
 cart=[];await pull();render();toast('Đã gửi order '+r.j.id+'. Nhân viên sẽ xác nhận trong giây lát.','ok',6000)}
