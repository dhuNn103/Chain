/* Extracted from the original application bundle. Global classic-script scope is intentional for legacy inline handlers. */

function confirmO(id){S.orders.find(o=>o.id==id).status='confirmed';save();render();if(cur)drawT()}

function openT(id){cur=id;cart=[];drawT()}

function drawT(){const t=S.tables.find(x=>x.id==cur),os=tOrders(cur);
modal(`<div class=row><h3>Bàn ${esc(t.name)} <small>${TS[t.st]}</small></h3><button onclick="closeM();cur=null"><i class="fa-solid fa-xmark"></i></button></div>
${t.st=='clean'?`<button class=p onclick="cleaned()">Dọn xong, trả bàn trống</button>`:''}
${os.map(o=>`<div class=box><b>${o.id}</b> <span class=tag>${o.src} · ${esc(o.by)} · ${tm(o.t)} · ${ost(o)}</span> ${o.status=='pending'?`<button class=p onclick="confirmO('${o.id}')">Xác nhận</button>`:''}${act(o).map(i=>`<div class=row><span>${esc(i.name)} ×${i.qty}${i.note?' ('+esc(i.note)+')':''}</span><span class=tag>${IS[i.st]}</span>${i.st=='wait'||i.st=='cook'?`<button class=x onclick="cancelI('${o.id}','${i.id}')">Hủy</button>`:i.st=='done'?`<button onclick="serve('${o.id}','${i.id}')">Đã phục vụ</button>`:'<span></span>'}</div>`).join('')}</div>`).join('')}
${os.length?`<b>Tạm tính: ${money(tTotal(cur))}</b>`:''}
${t.st!='clean'?`<h4>Gọi món</h4>${menuHtml('addC')}
${cart.length?`<div class=box>${cart.map((c,i)=>`<div class=row>${cartRow(c,i)}</div>`).join('')}<div class=row><b>Tạm tính giỏ</b><b>${money(cart.reduce((s,c)=>s+c.price*c.qty,0))}</b></div><input id=nt placeholder="Ghi chú chế biến" style="width:100%;margin:6px 0"><button class=p onclick="send()">Gửi bếp</button></div>`:''}`:''}
${os.length?`<div class=row style="margin-top:10px"><span><select id=mv>${S.tables.filter(x=>x.st=='free'&&!x.off).map(x=>`<option value=${x.id}>${esc(x.name)}</option>`).join('')}</select><button onclick="moveT()">Chuyển bàn</button></span><span><select id=mg>${S.tables.filter(x=>x.st=='busy'&&x.id!=cur).map(x=>`<option value=${x.id}>${esc(x.name)}</option>`).join('')}</select><button onclick="mergeT()">Gộp bàn</button></span></div><button class=p style="margin-top:8px" onclick="payM()">Thanh toán</button>`:''}`)}

function addC(id){const m=S.menu.find(x=>x.id==id),c=cart.find(x=>x.id==id);c?c.qty++:cart.push({id,name:m.name,price:m.price,qty:1});drawT()}

function send(){const n=$('#nt').value.trim(),t=S.tables.find(x=>x.id==cur);S.orders.push({id:'DH'+S.seq++,table:cur,src:'Nhân viên phục vụ',by:me.name,t:Date.now(),status:'confirmed',pay:'unpaid',note:n,items:cart.map(c=>({id:'i'+S.seq++,name:c.name,price:c.price,qty:c.qty,note:n,st:'wait'}))});t.st='busy';cart=[];save();render();drawT()}

function cancelI(o,i){const od=S.orders.find(x=>x.id==o),it=od.items.find(x=>x.id==i);if(it.st=='cook'){if(!can('admin','manager'))return alert('Món đang chế biến: cần Quản lý duyệt hủy và thông báo cho bếp.');if(!confirm('Món đang chế biến. Xác nhận hủy và báo bếp?'))return}it.st='cancel';const t=S.tables.find(x=>x.id==cur);if(!tOrders(cur).length&&t.st=='busy')t.st='free';save();render();drawT()}

function serve(o,i){const od=S.orders.find(x=>x.id==o),it=od&&od.items?od.items.find(x=>x.id==i):null;if(!it)return;it.st='served';save();render();if(cur)drawT()}

function cleaned(){S.tables.find(x=>x.id==cur).st='free';save();closeM();render()}

function moveT(){const to=+$('#mv').value;if(!to)return;S.orders.filter(live).forEach(o=>{if(o.table==cur)o.table=to});S.tables.find(x=>x.id==to).st='busy';S.tables.find(x=>x.id==cur).st='free';save();closeM();render()}

function mergeT(){const f=+$('#mg').value;if(!f)return;S.orders.filter(live).forEach(o=>{if(o.table==f)o.table=cur});S.tables.find(x=>x.id==f).st='free';save();drawT();render()}

/* ---------- Thanh toán ---------- */
function calc(){const sub=tTotal(cur),d=Math.max(0,Math.min(100,+($('#dc')?.value||0))),b=sub*(1-d/100),vat=b*Math.max(0,S.cfg.vat)/100,sv=b*Math.max(0,S.cfg.svc)/100;return{sub,dv:sub-b,vat,sv,tot:Math.round(b+vat+sv)}}


function payM(){modal(`<h3>Thanh toán bàn ${esc(S.tables.find(x=>x.id==cur).name)}</h3><div id=pc></div><div class=row style="background:#fdfcf9;border:1px dashed #dcd3c7;border-radius:6px;padding:6px 10px;margin:4px 0;align-items:center">
  <span style="font-size:13px;font-weight:600;color:#6a5d4d"><i class="fa-solid fa-id-card" style="color:#b8863b"></i> SĐT Hội viên (Hybrid):</span>
  <input id="pos-cust-phone" placeholder="Đọc SĐT để tự giảm giá..." style="max-width:180px;font-size:13px;padding:4px 8px" oninput="hpApplyPosMemberDiscount(this.value)">
  <span id="pos-cust-tier-badge" style="font-size:12px;font-weight:700;color:#b8863b"></span>
</div>
<div class=row>Giảm giá (%) <input id=dc type=number value=0 min=0 max=100 step=any onkeydown="if(['-','+','e','E'].includes(event.key))event.preventDefault()" oninput="if(+this.value<0)this.value=0;if(+this.value>100)this.value=100;upd()"></div><div class=row>Phương thức <select id=pm onchange="upd()"><option value=cash>Tiền mặt</option><option value=transfer>Chuyển khoản</option><option value=card>Thẻ</option><option value=mixed>Hỗn hợp (tiền mặt + chuyển khoản)</option></select></div><div class=row id=cr>Tiền mặt khách đưa <input id=cs type=number min=0 step=any placeholder="0" onkeydown="if(['-','+','e','E'].includes(event.key))event.preventDefault()" oninput="if(+this.value<0)this.value=0;upd()"></div><div class=row>Chia cho số khách <input id=ng type=number value=1 min=1 step=1 onkeydown="if(['-','+','e','E'].includes(event.key))event.preventDefault()" oninput="if(+this.value<1&&this.value!=='')this.value=1;upd()"></div><div id=pt></div><div id=bq></div><button onclick="drawT()">Quay lại</button> <button class=p onclick="pay()">Xác nhận thanh toán</button>`);upd()}

function upd(){const c=calc(),m=$('#pm').value,cs=Math.max(0,+$('#cs')?.value||0),ng=Math.max(1,Math.round(+$('#ng')?.value||1));$('#cr').style.display=m=='cash'||m=='mixed'?'flex':'none';$('#pc').innerHTML=`<div class=row><span>Tạm tính</span><span>${money(c.sub)}</span></div><div class=row><span>Giảm giá</span><span>-${money(c.dv)}</span></div><div class=row><span>VAT ${S.cfg.vat}%</span><span>${money(c.vat)}</span></div><div class=row><span>Phí dịch vụ ${S.cfg.svc}%</span><span>${money(c.sv)}</span></div><div class=row><b>Tổng thanh toán</b><b>${money(c.tot)}</b></div>`;$('#pt').innerHTML=(m=='cash'?`<p>Tiền thừa: ${money(Math.max(0,cs-c.tot))}</p>`:m=='mixed'?`<p>Chuyển khoản phần còn lại: ${money(Math.max(0,c.tot-cs))}</p>`:'')+(ng>1?`<p>Mỗi khách: ${money(c.tot/ng)}</p>`:'')}

function pay(){if(!S.shift)return alert('Cần mở ca trước khi thanh toán.');const c=calc(),m=$('#pm').value,cs=Math.max(0,+$('#cs')?.value||0),os=tOrders(cur);
if(m=='cash'&&cs<c.tot)return alert('Tiền khách đưa chưa đủ.');if(m=='mixed'&&(cs<=0||cs>=c.tot))return alert('Tiền mặt phải lớn hơn 0 và nhỏ hơn tổng tiền.');
if(os.some(o=>o.status=='pending'||act(o).some(i=>i.st!='served'))&&!confirm('Còn món chưa phục vụ hoặc đơn chưa xác nhận. Vẫn thanh toán?'))return;
const cashPaid=m=='cash'?c.tot:m=='mixed'?cs:0;S.inv.push({id:'HD'+S.seq++,t:Date.now(),table:S.tables.find(x=>x.id==cur).name,items:os.flatMap(o=>act(o).map(i=>({name:i.name,qty:i.qty,price:i.price}))),...c,method:m,cashPaid,by:me.name,shift:S.shift.id,customerPhone:($('#pos-cust-phone')?.value||'').trim()});
os.forEach(o=>o.pay='paid');S.tables.find(x=>x.id==cur).st='clean';save();closeM();render();alert('Thanh toán thành công. Bàn chuyển sang trạng thái dọn dẹp.')}

function cancelI(o,i){const od=S.orders.find(x=>x.id==o),it=od&&od.items?od.items.find(x=>x.id==i):null;if(!it)return;const fin=()=>{it.st='cancel';const t=S.tables.find(x=>x.id==cur);if(!tOrders(cur).length&&t.st=='busy')t.st='free';save();render();drawT()};if(it.st=='cook'){if(!can('admin','manager'))return alert('Món đang chế biến: cần Quản lý duyệt hủy và thông báo cho bếp.');ask('Món đang chế biến. Xác nhận hủy và báo bếp?',()=>{fin();logA('Hủy món',it.name+' · đơn '+o)});return}fin()}

function pay(){if(!S.shift)return alert('Cần mở ca trước khi thanh toán.');const c=calc(),m=$('#pm').value,cs=+$('#cs').value||0,os=tOrders(cur);if(m=='cash'&&cs<c.tot)return alert('Tiền khách đưa chưa đủ.');if(m=='mixed'&&(cs<=0||cs>=c.tot))return alert('Tiền mặt phải lớn hơn 0 và nhỏ hơn tổng tiền.');
const go=()=>{const cashPaid=m=='cash'?c.tot:m=='mixed'?cs:0;S.inv.push({id:'HD'+S.seq++,t:Date.now(),table:tn(cur),items:os.flatMap(o=>act(o).map(i=>({name:i.name,qty:i.qty,price:i.price}))),...c,method:m,cashPaid,by:me.name,shift:S.shift.id});os.forEach(o=>o.pay='paid');S.tables.find(x=>x.id==cur).st='clean';save();closeM();render()};
if(os.some(o=>o.status=='pending'||act(o).some(i=>i.st!='served')))ask('Còn món chưa phục vụ hoặc đơn chưa xác nhận. Vẫn thanh toán?',()=>{go();const v=S.inv[S.inv.length-1];logA('Thanh toán',v.id+' · '+money(v.tot));showBill(v.id)});else go()}

/* Ứng dụng phục vụ */
function quick(id){const av=S.tables.filter(t=>!t.off&&t.st!='clean');if(!av.length)return alert('Không có bàn khả dụng.');dlg(`<p><b>${esc(S.menu.find(m=>m.id==id).name)}</b> — chọn bàn:</p><select id=qt2 style="width:100%">${av.map(t=>`<option value=${t.id}>${esc(t.name)} (${TS[t.st]})</option>`).join('')}</select><div class=row style="margin-top:8px"><button onclick="dx()">Hủy</button><button class=p onclick="var t=+$('#qt2').value;dx();openT(t);addC('${id}')">Mở bàn và thêm món</button></div>`)}

function v2OrderCard(o){const a=act(o),stt=ost(o),pe=o.status=='pending',c=pe?'var(--w)':stt=='Hoàn thành'?'var(--ok)':stt=='Đang xử lý'?'var(--pri)':'#5b7f9b',more=a.length-3;
return`<div class=v2-ocard style="--c:${c}"><div class=v2-oh><div><b>${esc(o.id)}</b> · Bàn ${esc(tn(o.table))}<div class=v2-sub>${tm(o.t)} · ${esc(o.src)} · ${esc(o.by)}</div></div><span class=v2-pill style="--c:${c}"><i class="fa-solid fa-circle"></i>${stt}</span></div><div style="margin-top:8px">${a.slice(0,3).map(i=>`<div class=v2-oi><span>${esc(i.name)} ×${i.qty}</span><span class=v2-sub>${IS[i.st]||''}</span></div>`).join('')}${more>0?`<div class=v2-sub>+ ${more} món khác</div>`:''}</div><div class=v2-of><b>${money(sum(o))}</b>${pe?`<button class=p onclick="confirmO('${o.id}')">Xác nhận</button>`:''}</div></div>`}

function v2Tile(t){const c=t.off?'var(--mut)':(V2TS[t.st]||'var(--mut)'),busy=t.st=='busy'&&!t.off,n=tOrders(t.id).length;
return`<button class=v2-tile style="--c:${c}" ${t.off?'disabled':`onclick="openT(${t.id})"`}><b>${esc(t.name)}</b><small>${t.off?'Vô hiệu hóa':TS[t.st]}</small><div class=v2-tfoot><span>${busy?`<b>${money(tTotal(t.id))}</b>`:'<span class=v2-sub>—</span>'}</span>${n?`<span class=v2-sub>${n} đơn</span>`:''}</div></button>`}

function quick(id){const av=S.tables.filter(t=>!t.off&&t.st!='clean'),m=S.menu.find(x=>x.id==id);if(!m)return;if(!av.length)return toast('Không có bàn khả dụng.','warn');dlg(`<div class=v2-modal-h><div><b>${esc(m.name)}</b><div class=v2-sub>Chọn bàn để thêm món</div></div></div><div class=v2-tiles style="grid-template-columns:repeat(auto-fill,minmax(110px,1fr))">${av.map(t=>`<button class=v2-tile style="--c:${V2TS[t.st]||'var(--mut)'}" onclick="v2Pick(${t.id},'${id}')"><b>${esc(t.name)}</b><small>${TS[t.st]}</small></button>`).join('')}</div><div style="margin-top:12px;text-align:right"><button onclick="dx()">Hủy</button></div>`)}

function v2Pick(t,id){dx();openT(t);addC(id)}

function v2Mcard(m,q){const out=m.st=='out';return`<button class=v2-mcard ${out?'disabled':''} onclick="quick('${m.id}')"><span class=v2-mname>${esc(m.name)}</span><small>${esc(m.cat)}</small><div class=v2-mfoot><b style="${out?'color:var(--bad)':''}">${out?'Tạm hết':money(m.price)}</b>${q?`<span class=v2-cnt>${q} đã bán</span>`:''}</div></button>`}

function v2Wt(t){const c=V2TS[t.st]||'var(--mut)',tot=t.st=='busy'?tTotal(t.id):0;return`<button class=v2-wt style="--c:${c}" onclick="openT(${t.id})"><b>${esc(t.name)}</b><small>${TS[t.st]}</small><span>${t.st=='busy'?money(tot):'&nbsp;'}</span></button>`}

function v2Date(t){return new Date(t).toLocaleDateString('en-CA')}

function fdd(s){return String(s).split('-').reverse().join('/')}

function lgPreset(n){lg=n?{f:v2Date(Date.now()-(n-1)*864e5),t:v2Date(Date.now()),m:'',p:0}:{f:'',t:'',m:'',p:0};render()}

function v2oCats(){return [...new Set(S.menu.filter(m=>m.st!='hide').map(m=>m.cat))]}

function v2oCat(i){const c=v2oCats()[i];mcat=c===undefined?'':c;drawT()}

function v2oCard(m){const out=m.st=='out',q=(cart.find(x=>x.id==m.id)||{}).qty||0;
return`<button class="v2o-card ${out?'out':''}" ${out?'disabled':''} onclick="addC('${m.id}')">${q?`<span class=v2o-qty>${q}</span>`:''}<span class=v2o-img>${m.img?`<img src="${imgSrc(m.img)}" alt="">`:'<i class="fa-solid fa-utensils"></i>'}</span><span class=v2o-nm>${esc(m.name)}</span><span class=v2o-pr>${out?'Tạm hết':money(m.price)}</span></button>`}

function v2oMenu(){const av=S.menu.filter(m=>m.st!='hide'),q=norm(mq),cats=v2oCats(),hs=hot(6).map(x=>x.m).filter(m=>m&&m.st!='hide');
if(mcat&&mcat!='*hot'&&!cats.includes(mcat))mcat='';
let list=mcat=='*hot'?hs:av.filter(m=>!mcat||m.cat==mcat);
if(q)list=list.filter(m=>norm(m.name).includes(q)||norm(m.cat).includes(q));
return`<div class=v2o-mh><input id=v2q class=v2o-search placeholder="Tìm món..." value="${esc(mq)}" oninput="mq=this.value;drawT();refocus('v2q')"></div><div class=v2o-chips><button class="${!mcat?'on':''}" onclick="mcat='';drawT()">Tất cả</button>${hs.length?`<button class="${mcat=='*hot'?'on':''}" onclick="mcat='*hot';drawT()"><i class="fa-solid fa-fire"></i> Bán chạy</button>`:''}${cats.map((c,i)=>`<button class="${mcat==c?'on':''}" onclick="v2oCat(${i})">${esc(c)}</button>`).join('')}</div><div class=v2o-grid>${list.map(v2oCard).join('')||'<p class=mut>Không có món phù hợp.</p>'}</div>`}

function v2oCart(){if(!cart.length)return`<div class=v2o-box><div class=v2o-bh><b>Đơn mới</b></div><div class=v2o-empty><i class="fa-solid fa-hand-pointer"></i><p>Chọn món bên trái để thêm vào đơn.</p></div></div>`;
const tot=cart.reduce((s,c)=>s+c.price*c.qty,0),n=cart.reduce((s,c)=>s+c.qty,0);
return`<div class=v2o-box><div class=v2o-bh><b>Đơn mới</b><span class=v2o-sub>${n} món</span></div>${cart.map((c,i)=>`<div class=v2o-line><div class=v2o-ln><b>${esc(c.name)}</b><small>${money(c.price)}</small></div><div class=v2o-step><button onclick="cq(${i},-1)">−</button><b>${c.qty}</b><button onclick="cq(${i},1)">+</button></div><button class=v2o-del title="Bỏ món" onclick="cq(${i},-99)"><i class="fa-solid fa-trash-can"></i></button></div>`).join('')}<input id=nt class=v2o-note placeholder="Ghi chú chế biến (không cay, ít đá...)" value="${esc(v2note)}" oninput="v2note=this.value"><div class=v2o-sendrow><b>${money(tot)}</b><button class=p onclick="send()"><i class="fa-solid fa-paper-plane"></i> Gửi bếp</button></div></div>`}

function v2oOrders(os){return os.map(o=>{const a=act(o),stt=ost(o),pe=o.status=='pending',c=pe?'var(--w)':stt=='Hoàn thành'?'var(--ok)':stt=='Đang xử lý'?'var(--pri)':'#5b7f9b';
return`<div class=v2o-box><div class=v2o-bh><div><b>${esc(o.id)}</b><div class=v2o-sub>${esc(o.src)} · ${esc(o.by)} · ${tm(o.t)}</div></div><span class=v2-pill style="--c:${c}">${stt}</span></div>${a.map(i=>`<div class=v2o-item><div class=v2o-ln><b>${esc(i.name)} ×${i.qty}</b>${i.note?`<small>${esc(i.note)}</small>`:''}</div><span class="v2o-st ${i.st}">${IS[i.st]||''}</span><div class=v2o-iact>${i.st=='wait'||i.st=='cook'?`<button class="v2o-sm x" onclick="cancelI('${o.id}','${i.id}')">Hủy</button>`:i.st=='done'?`<button class="v2o-sm ok" onclick="serve('${o.id}','${i.id}')"><i class="fa-solid fa-check"></i> Đã phục vụ</button>`:''}</div></div>`).join('')}${pe?`<div class=v2o-foot><button class=p onclick="confirmO('${o.id}')"><i class="fa-solid fa-check"></i> Xác nhận đơn</button></div>`:''}</div>`}).join('')}

function v2oPick(mode){const L=mode=='move'?S.tables.filter(x=>x.st=='free'&&!x.off&&x.id!=cur):S.tables.filter(x=>x.st=='busy'&&x.id!=cur&&tOrders(x.id).length);
if(!L.length)return toast(mode=='move'?'Không có bàn trống để chuyển.':'Không có bàn có khách để gộp.','warn');
dlg(`<div><b>${mode=='move'?'Chuyển bàn':'Gộp bàn'}</b><div class=v2o-sub>${mode=='move'?'Chuyển toàn bộ đơn sang bàn trống':'Gộp đơn của bàn đã chọn vào bàn '+esc(tn(cur))}</div></div><div class=v2o-pick>${L.map(x=>{const xi=getTableTypeInfo(x);return`<button onclick="v2oDo('${mode}',${x.id})"><b style="display:inline-flex;align-items:center;gap:6px">${esc(x.name)} <span title="${esc(xi.name)}" style="font-size:11px;padding:1px 5px;border-radius:4px;background:${xi.bg};color:${xi.color};border:1px solid ${xi.border}"><i class="fa-solid ${xi.icon}"></i></span></b><small>${TS[x.st]}</small></button>`}).join('')}</div><div style="text-align:right;margin-top:10px"><button onclick="dx()">Hủy</button></div>`)}

function v2oDo(mode,id){dx();const to=S.tables.find(x=>x.id==id),from=S.tables.find(x=>x.id==cur);if(!to||!from)return;
if(mode=='move'){S.orders.filter(live).forEach(o=>{if(o.table==cur)o.table=id});to.st='busy';from.st='free';logA('Chuyển bàn','Từ bàn '+from.name+' sang bàn '+to.name)}
else{S.orders.filter(live).forEach(o=>{if(o.table==id)o.table=cur});to.st='free';logA('Gộp bàn','Bàn '+to.name+' vào bàn '+from.name)}
cart=[];save();cur=null;closeM();render()}

function drawT(){const t=S.tables.find(x=>x.id==cur);if(!t){closeM();return}
const os=tOrders(cur),tot=tTotal(cur),nOrd=os.reduce((n,o)=>n+act(o).length,0),tc=V2TS[t.st]||'var(--mut)';
if(!cart.length)v2note='';
const tInfo=getTableTypeInfo(t);
modal(`<div class=v2o-hd><div><div class=v2o-title style="display:inline-flex;align-items:center;gap:8px">Bàn ${esc(t.name)} ${tInfo?`<span title="${esc(tInfo.name)}" style="font-size:13px;padding:2px 8px;border-radius:6px;background:${tInfo.bg};color:${tInfo.color};border:1px solid ${tInfo.border};display:inline-flex;align-items:center;justify-content:center"><i class="fa-solid ${tInfo.icon}"></i></span>`:''}</div><div class=v2o-meta><span class=v2-pill style="--c:${tc}"><i class="fa-solid fa-circle"></i>${TS[t.st]}</span><span class=v2o-sub>${os.length?`${os.length} đơn · ${nOrd} món`:'Chưa có đơn'}</span></div></div><div class=v2o-hacts>${os.length?`<button onclick="v2oPick('move')"><i class="fa-solid fa-arrow-right-arrow-left"></i> Chuyển bàn</button>${can('admin','manager')?`<button onclick="v2oPick('merge')"><i class="fa-solid fa-object-group"></i> Gộp bàn</button>`:''}`:''}<button class=ib title="Đóng" onclick="closeM();cur=null"><i class="fa-solid fa-xmark"></i></button></div></div>
${t.st=='clean'?`<div class=v2o-clean><span>Khách đã rời bàn. Dọn xong thì trả bàn về trạng thái trống.</span><button class=p onclick="cleaned()"><i class="fa-solid fa-check"></i> Dọn xong, trả bàn trống</button></div>`:''}
<div class=v2o-body><section class=v2o-menu>${t.st=='clean'?'<div class=v2o-empty><i class="fa-solid fa-broom"></i><p>Bàn đang dọn, chưa gọi món được.</p></div>':v2oMenu()}</section><div class=v2o-side>${t.st=='clean'?'':v2oCart()}${v2oOrders(os)}</div></div>
<div class=v2o-ft><div><span class=v2o-sub>Tạm tính</span><b>${money(tot)}</b></div>${os.length?'<button class=p onclick="payM()"><i class="fa-solid fa-cash-register"></i> Thanh toán</button>':''}</div>`);
const d=document.querySelector('#modal>div');if(d){d.style.width=(devType()=='phone'?'min(560px,calc(100vw - 20px))':'min(980px,96vw)');}}

function v2oSetTab(t){v2oTab=t;v2oScrollReset=true;drawT()}

function drawT(){const t=S.tables.find(x=>x.id==cur);if(!t){closeM();return}
const changed=v2oLastCur!==cur;if(changed){v2oLastCur=cur;v2oTab='menu'}
const d0=document.querySelector('#modal>div'),st0=(changed||v2oScrollReset||!d0)?0:d0.scrollTop;v2oScrollReset=false;
const os=tOrders(cur),tot=tTotal(cur),nOrd=os.reduce((n,o)=>n+act(o).length,0),tc=V2TS[t.st]||'var(--mut)',nNew=cart.reduce((s,c)=>s+c.qty,0);
if(!cart.length)v2note='';
const tInfo=getTableTypeInfo(t);
modal(`<div class=v2o-hd><div><div class=v2o-title style="display:inline-flex;align-items:center;gap:8px">Bàn ${esc(t.name)} ${tInfo?`<span title="${esc(tInfo.name)}" style="font-size:13px;padding:2px 8px;border-radius:6px;background:${tInfo.bg};color:${tInfo.color};border:1px solid ${tInfo.border};display:inline-flex;align-items:center;justify-content:center"><i class="fa-solid ${tInfo.icon}"></i></span>`:''}</div><div class=v2o-meta><span class=v2-pill style="--c:${tc}"><i class="fa-solid fa-circle"></i>${TS[t.st]}</span><span class=v2o-sub>${os.length?`${os.length} đơn · ${nOrd} món`:'Chưa có đơn'}</span></div></div><div class=v2o-hacts>${os.length?`<button onclick="v2oPick('move')"><i class="fa-solid fa-arrow-right-arrow-left"></i> Chuyển bàn</button>${can('admin','manager')?`<button onclick="v2oPick('merge')"><i class="fa-solid fa-object-group"></i> Gộp bàn</button>`:''}`:''}<button class=ib title="Đóng" onclick="closeM();cur=null"><i class="fa-solid fa-xmark"></i></button></div></div>
${t.st=='clean'?`<div class=v2o-clean><span>Khách đã rời bàn. Dọn xong thì trả bàn về trạng thái trống.</span><button class=p onclick="cleaned()"><i class="fa-solid fa-check"></i> Dọn xong, trả bàn trống</button></div>`:''}
<div class=v2o-tabs><button class="${v2oTab=='menu'?'on':''}" onclick="v2oSetTab('menu')"><i class="fa-solid fa-utensils"></i> Thực đơn</button><button class="${v2oTab=='order'?'on':''}" onclick="v2oSetTab('order')"><i class="fa-solid fa-receipt"></i> Đơn${nNew?` · ${nNew} mới`:''}${os.length?` · ${os.length} đơn`:''}</button></div>
<div class=v2o-body data-tab="${v2oTab}"><section class=v2o-menu>${t.st=='clean'?'<div class=v2o-empty><i class="fa-solid fa-broom"></i><p>Bàn đang dọn, chưa gọi món được.</p></div>':v2oMenu()}</section><div class=v2o-side>${t.st=='clean'?'':v2oCart()}${v2oOrders(os)}</div></div>
<div class=v2o-ft><div><span class=v2o-sub>Tạm tính</span><b>${money(tot)}</b></div>${os.length?'<button class=p onclick="payM()"><i class="fa-solid fa-cash-register"></i> Thanh toán</button>':''}</div>`);
const d=document.querySelector('#modal>div');if(d){d.style.width=(devType()=='phone'?'min(560px,calc(100vw - 20px))':'min(980px,96vw)');d.scrollTop=st0}}

function v2Mcard(m,q){const out=m.st=='out';return`<button class="v2-mcard" ${out?'disabled':''} onclick="quick('${m.id}')"><span class=v2-mimg>${m.img?`<img src="${imgSrc(m.img)}" alt="${esc(m.name)}">`:'<i class="fa-solid fa-utensils"></i>'}</span><span class=v2-mname>${esc(m.name)}</span><small>${esc(m.cat)}</small><div class=v2-mfoot><b style="${out?'color:var(--bad)':''}">${out?'Tạm hết':money(m.price)}</b>${q?`<span class=v2-cnt>${q} đã bán</span>`:''}</div></button>`}

function v2OrderCard(o){const a=act(o),stt=ost(o),pe=o.status=='pending',c=pe?'var(--w)':stt=='Hoàn thành'?'var(--ok)':stt=='Đang xử lý'?'var(--pri)':'#5b7f9b';
const n=a.reduce((s,i)=>s+i.qty,0),curT=S.tables.find(x=>x.id==o.table),curTI=curT?getTableTypeInfo(curT):null;
return`<div class=v2m-card style="--c:${c}" role=button tabindex=0 onclick="openT(${o.table})"><div class=v2m-r1><span style="display:inline-flex;align-items:center;gap:6px;min-width:0;overflow:hidden"><b>${esc(o.id)} <span class=v2m-sep>·</span> Bàn ${esc(curT?curT.name:tn(o.table))}</b>${curTI?`<span class="v2m-type-badge" title="${esc(curTI.name)}" style="font-size:11px;padding:2px 6px;border-radius:5px;background:${curTI.bg};color:${curTI.color};border:1px solid ${curTI.border};display:inline-flex;align-items:center;justify-content:center"><i class="fa-solid ${curTI.icon}"></i></span>`:''}</span><span class=v2m-pill style="--c:${c}"><span class=v2m-dot></span>${stt}</span></div><div class=v2m-time><i class="fa-solid fa-clock"></i><span>${tm(o.t)} · ${esc(o.src)}: ${esc(o.by)}</span></div><div class=v2m-r3><span class=v2m-chip><i class="fa-solid fa-utensils"></i> ${n} món</span>${pe?`<button class=v2m-ok onclick="event.stopPropagation();confirmO('${o.id}')">Xác nhận</button>`:'<i class="fa-solid fa-chevron-right v2m-go"></i>'}</div></div>`}

function v2Tile(t){const c=t.off?'var(--mut)':(V2TS[t.st]||'var(--mut)'),busy=t.st=='busy'&&!t.off,n=tOrders(t.id).length,lbl=t.off?'Vô hiệu hóa':TS[t.st];
return`<button class="v2t ${t.off?'off':''}" style="--c:${c}" ${t.off?'disabled':`onclick="openT(${t.id})"`}><span class=v2t-name>${esc(t.name)}</span><span class=v2t-st><span class=v2t-dot></span>${lbl}</span><span class=v2t-foot>${busy?`<span class=v2t-amt>${money(tTotal(t.id))}</span>`:'<span class=v2t-amt>—</span>'}${n?`<span class=v2t-n><i class="fa-solid fa-users"></i> ${n} đơn</span>`:''}</span><span class=v2t-go><i class="fa-solid fa-chevron-right"></i></span></button>`}

function v2Tile(t){const c=t.off?'var(--mut)':(V2TS[t.st]||'var(--mut)'),busy=t.st=='busy'&&!t.off,n=tOrders(t.id).length,lbl=t.off?'Vô hiệu hóa':TS[t.st];
const tInfo=getTableTypeInfo(t);
return`<button class="v2c ${t.off?'off':''}" style="--c:${c}" ${t.off?'disabled':`onclick="openT(${t.id})"`}><span class=v2c-top><span style="display:inline-flex;align-items:center;gap:4px;flex-shrink:0"><span class=v2c-name>${esc(t.name)}</span><span class=v2c-type-badge title="${esc(tInfo.name)}" style="font-size:11px;padding:2px 6px;border-radius:6px;background:${tInfo.bg};color:${tInfo.color};border:1px solid ${tInfo.border};display:inline-flex;align-items:center;justify-content:center"><i class="fa-solid ${tInfo.icon}"></i></span></span><span class=v2c-st><i class="fa-solid fa-circle" style="font-size:7px"></i> ${lbl}</span></span><span class=v2c-n><i class="fa-solid fa-users"></i><span>${n} đơn</span></span><span class=v2c-foot><span class=v2c-amt>${busy?money(tTotal(t.id)):'—'}</span><i class="fa-solid fa-chevron-right v2c-go"></i></span></button>`}

/* ===== Bổ sung v49: ô bàn trên Ứng dụng phục vụ dùng cùng kiểu thẻ với Sơ đồ bàn & POS ===== */
function v2Wt(t){return v2Tile(t)}

function v2Panel(title,right,body){return`<section class=v2w-panel><div class=v2w-ph><h4>${title}</h4>${right}</div>${body}</section>`}

function quick(id){const av=S.tables.filter(t=>!t.off&&t.st!='clean'),m=S.menu.find(x=>x.id==id);if(!m)return;if(!av.length)return toast('Không có bàn khả dụng.','warn');
dlg(`<div class=v2-modal-h><div><b>${esc(m.name)}</b><div class=v2-sub>Chọn bàn để thêm món</div></div></div><div class=v2-pickgrid>${av.map(t=>v2PickTile(t,id)).join('')}</div><div style="margin-top:12px;text-align:right"><button onclick="dx()">Hủy</button></div>`);
const bx=$('#dlg>.box');if(bx)bx.style.width='min(760px,100%)';}

function rpKi(i,l,v){return`<span class=rp-ki title="${esc(l)}: ${esc(String(v))}"><span class=rp-kic><i class="fa-solid ${i}"></i></span><span class=rp-kt><small>${l}</small><b>${v}</b></span></span>`}

/* ===== Bổ sung v108: hộp chọn bàn khi Chuyển bàn / Gộp bàn: thẻ bàn theo kiểu mới trong lưới nhiều cột ===== */
function v2oPick(mode){const L=mode=='move'?S.tables.filter(x=>x.st=='free'&&!x.off&&x.id!=cur):S.tables.filter(x=>x.st=='busy'&&x.id!=cur&&tOrders(x.id).length);
 if(!L.length)return toast(mode=='move'?'Không có bàn trống để chuyển.':'Không có bàn có khách để gộp.','warn');
 const title=mode=='move'?'Chuyển bàn':'Gộp bàn';
 const sub=mode=='move'?'Chọn bàn trống để chuyển toàn bộ đơn sang bàn đó':'Chọn bàn có khách để gộp đơn vào bàn '+tn(cur);
 dlg(`<div class=eu-wrap>
  <div class=eu-hd><h4>${title}</h4><div class=v2-sub>${esc(sub)}</div></div>
  <div class=eu-body><div class=v2-pickgrid>${L.map(x=>{const n=tOrders(x.id).length,busy=x.st=='busy',c=V2TS[x.st]||'var(--mut)';
   return `<button class=v2c style="--c:${c}" onclick="v2oDo('${mode}',${x.id})"><span class=v2c-top><span class=v2c-name>${esc(x.name)}</span><span class=v2c-st><span class=v2c-dot></span>${TS[x.st]}</span></span><span class=v2c-n><i class="fa-solid fa-users"></i><span>${n} đơn</span></span><span class=v2c-foot><span class=v2c-amt>${busy?money(tTotal(x.id)):'—'}</span><i class="fa-solid fa-chevron-right v2c-go"></i></span></button>`}).join('')}</div></div>
  <div class=eu-ft><button onclick="dx()">Hủy</button></div>
 </div>`);
 const bx=$('#dlg>.box');if(bx){bx.style.width='min(720px,96vw)';bx.style.maxHeight='94vh';bx.style.overflow='hidden'}}

/* Page template registrations extracted from PAGES in the legacy runtime. */

// Initial POS screen template, extracted from the original PAGES registry.
PAGES = { pos: function () {return`<div class=stats>${stats().map(s=>`<div style="background:${s[2]}">${s[3]} <b>${s[0]}</b>${s[1]}</div>`).join('')}</div>${shiftBar()}<div class=pos><div><h4>Danh sách đơn hàng</h4>${S.orders.filter(live).slice().reverse().map(o=>`<div class=box><div class=row><b>${o.id} · Bàn ${esc(S.tables.find(t=>t.id==o.table).name)}</b><span class=tag>${tm(o.t)}</span></div><div class=tag>${o.src} · ${esc(o.by)} · ${ost(o)}</div>${act(o).map(i=>`<div class=row><span>${esc(i.name)} ×${i.qty}</span><span>${money(i.price*i.qty)}</span></div>`).join('')}<b>${money(sum(o))}</b>${o.note?`<div class=tag>Ghi chú: ${esc(o.note)}</div>`:''}${o.status=='pending'?`<button class=p onclick="confirmO('${o.id}')">Xác nhận</button>`:''}</div>`).join('')||'<p class=mut>Chưa có đơn hàng nào.</p>'}</div>
<div><div class=row><h4>Sơ đồ bàn</h4>${can('admin','manager')?'<button onclick="tblM()"><i class="fa-solid fa-plus"></i> Thêm / quản lý bàn</button>':''}</div><div class=tabs>${S.tables.filter(t=>!t.off||can('admin','manager')).map(t=>`<div class="t ${t.off?'off':t.st}" onclick="${t.off?'toast(&quot;Bàn đã bị vô hiệu hóa&quot;)':'openT('+t.id+')'}"><b>${esc(t.name)}</b><div class=tag>${t.off?'Vô hiệu hóa':TS[t.st]}</div><div>${t.st=='busy'?money(tTotal(t.id)):'&nbsp;'}</div><small>Xem chi tiết</small></div>`).join('')}</div></div></div>`} };



PAGES.pos=()=>{const st=stats(),ords=S.orders.filter(live).slice().reverse(),tabs=S.tables.filter(t=>!t.off||can('admin','manager'));
return`<div class=v2-head><div><h3>Bàn & POS</h3><div class=v2-sub>Theo dõi bàn, tiếp nhận order và thanh toán</div></div>${can('admin','manager')?'<div><button class=p onclick="tblM()"><i class="fa-solid fa-plus"></i> Thêm / quản lý bàn</button></div>':''}</div>
${shiftBar()}
<div class=v2-kpis style="margin-top:12px">${st.map(s=>`<div class=v2-kpi style="--c:${s[2]}"><span class=v2-kic>${s[3]}</span><div><small>${s[1]}</small><b>${s[0]}</b></div></div>`).join('')}</div>
<div class=v2-pos><section class=v2-panel><div class=v2-ph><div><h4>Đơn đang xử lý</h4><div class=v2-sub>${ords.length} đơn</div></div></div><div class=v2-list>${ords.map(v2OrderCard).join('')||'<div class=v2-empty><i class="fa-solid fa-receipt"></i><p>Chưa có đơn nào đang xử lý.</p></div>'}</div></section>
<section class=v2-panel><div class=v2-ph><div><h4>Sơ đồ bàn</h4><div class=v2-sub>Bấm vào bàn để gọi món hoặc thanh toán</div></div><div class=v2-legend><span style="--c:var(--ok)"><i></i>Trống</span><span style="--c:var(--w)"><i></i>Có khách</span><span style="--c:#5b7f9b"><i></i>Đang dọn</span></div></div><div class=v2-tiles>${tabs.map(v2Tile).join('')||'<p class=mut>Chưa có bàn nào.</p>'}</div></section></div>`};


PAGES.pos=()=>{const st=stats(),ords=S.orders.filter(live).slice().reverse(),tabs=S.tables.filter(t=>!t.off||can('admin','manager')),cols=devType()=='phone'?2:4,sz=cols*3,off=pg('pos',tabs.length,sz),page=tabs.slice(off,off+sz);
return`<div class=v2-head><div><h3>Bàn & POS</h3><div class=v2-sub>Theo dõi bàn, tiếp nhận order và thanh toán</div></div>${can('admin','manager')?'<div><button class=p onclick="tblM()"><i class="fa-solid fa-plus"></i> Thêm / quản lý bàn</button></div>':''}</div>
${shiftBar()}
<div class=v2-kpis style="margin-top:12px">${st.map(s=>`<div class=v2-kpi style="--c:${s[2]}"><span class=v2-kic>${s[3]}</span><div><small>${s[1]}</small><b>${s[0]}</b></div></div>`).join('')}</div>
<div class=v2-pos><section class=v2-panel><div class=v2-ph><div><h4>Đơn đang xử lý</h4><div class=v2-sub>${ords.length} đơn</div></div></div><div class=v2-list>${ords.map(v2OrderCard).join('')||'<div class=v2-empty><i class="fa-solid fa-receipt"></i><p>Chưa có đơn nào đang xử lý.</p></div>'}</div></section>
<section class=v2-panel><div class=v2-ph><div><h4>Sơ đồ bàn</h4><div class=v2-sub>Bấm vào bàn để gọi món hoặc thanh toán</div></div><div class=v2-legend><span style="--c:var(--ok)"><i></i>Trống</span><span style="--c:var(--w)"><i></i>Có khách</span><span style="--c:#5b7f9b"><i></i>Đang dọn</span></div></div><div class=v2-tiles style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${page.map(v2Tile).join('')||'<p class=mut style="grid-column:1/-1">Chưa có bàn nào.</p>'}</div>${pgBarF(tabs.length,sz,PG.pos,'bàn','PG.pos','render()')}</section></div>`};


PAGES.pos=()=>{const st=stats(),ords=S.orders.filter(live).slice().reverse(),tabs=S.tables.filter(t=>!t.off||can('admin','manager')),cols=devType()=='phone'?2:4,sz=cols*3;
const curTab=window.posTableTab||'all';
const cntStd=tabs.filter(t=>getTableType(t)==='standard').length;
const cntVip=tabs.filter(t=>getTableType(t)==='vip').length;
const cntOut=tabs.filter(t=>getTableType(t)==='outdoor').length;
const cntEvt=tabs.filter(t=>getTableType(t)==='event').length;
const filteredTabs=tabs.filter(t=>curTab==='all'||getTableType(t)===curTab);
const off=pg('pos',filteredTabs.length,sz);
const page=filteredTabs.slice(off,off+sz);
const ph=`<div class=v2-ph><div><div class=v2m-hd><h4>Đơn đang xử lý</h4></div><div class=v2-sub>Theo dõi trạng thái đơn hàng tại đây</div></div><span class=v2m-cnt>${ords.length} đơn</span></div>`;
const tabsBar=`<div class="pos-type-filter" style="display:flex;gap:6px;margin:10px 0 12px;overflow-x:auto;padding-bottom:4px;flex-wrap:wrap">
  <button type="button" class="tag ${curTab==='all'?'active':''}" style="cursor:pointer;padding:6px 12px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curTab==='all'?'background:#1e293b;color:#fff;border:1px solid #1e293b':'background:var(--card);color:var(--fg);border:1px solid var(--bd)'}" onclick="window.posTableTab='all';try{localStorage.setItem('nh_pos_tab','all')}catch(_){};PG.pos=0;render()">
    <i class="fa-solid fa-border-all"></i> Tất cả (${tabs.length})
  </button>
  <button type="button" class="tag ${curTab==='standard'?'active':''}" style="cursor:pointer;padding:6px 12px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curTab==='standard'?'background:#2563eb;color:#fff;border:1px solid #2563eb':'background:var(--card);color:#1e40af;border:1px solid #bfdbfe'}" onclick="window.posTableTab='standard';try{localStorage.setItem('nh_pos_tab','standard')}catch(_){};PG.pos=0;render()">
    <i class="fa-solid fa-chair"></i> Bàn tiêu chuẩn (${cntStd})
  </button>
  <button type="button" class="tag ${curTab==='vip'?'active':''}" style="cursor:pointer;padding:6px 12px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curTab==='vip'?'background:#b45309;color:#fff;border:1px solid #b45309':'background:var(--card);color:#b45309;border:1px solid #fde68a'}" onclick="window.posTableTab='vip';try{localStorage.setItem('nh_pos_tab','vip')}catch(_){};PG.pos=0;render()">
    <i class="fa-solid fa-crown"></i> Phòng VIP riêng (${cntVip})
  </button>
  <button type="button" class="tag ${curTab==='outdoor'?'active':''}" style="cursor:pointer;padding:6px 12px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curTab==='outdoor'?'background:#15803d;color:#fff;border:1px solid #15803d':'background:var(--card);color:#15803d;border:1px solid #bbf7d0'}" onclick="window.posTableTab='outdoor';try{localStorage.setItem('nh_pos_tab','outdoor')}catch(_){};PG.pos=0;render()">
    <i class="fa-solid fa-tree"></i> Khu vực ngoài trời (${cntOut})
  </button>
  <button type="button" class="tag ${curTab==='event'?'active':''}" style="cursor:pointer;padding:6px 12px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curTab==='event'?'background:#7e22ce;color:#fff;border:1px solid #7e22ce':'background:var(--card);color:#7e22ce;border:1px solid #e9d5ff'}" onclick="window.posTableTab='event';try{localStorage.setItem('nh_pos_tab','event')}catch(_){};PG.pos=0;render()">
    <i class="fa-solid fa-champagne-glasses"></i> Đặt tiệc, sự kiện (${cntEvt})
  </button>
</div>`;
return`<div class=v2-head><div><h3>Bàn & POS</h3><div class=v2-sub>Theo dõi bàn, tiếp nhận order và thanh toán</div></div>${can('admin','manager')?'<div><button class=p onclick="tblM()"><i class="fa-solid fa-plus"></i> Thêm / quản lý bàn</button></div>':''}</div>
${shiftBar()}
<div class=v2-kpis style="margin-top:12px">${st.map(s=>`<div class=v2-kpi style="--c:${s[2]}"><span class=v2-kic>${s[3]}</span><div><small>${s[1]}</small><b>${s[0]}</b></div></div>`).join('')}</div>
<div class=v2-pos><section class=v2-panel>${ph}<div class=v2-list>${ords.map(o=>v2OrderCard(o)).join('')||'<div class=v2-empty><i class="fa-solid fa-receipt"></i><p>Chưa có đơn nào đang xử lý.</p></div>'}</div></section>
<section class=v2-panel><div class=v2-ph><div><h4>Sơ đồ bàn</h4><div class=v2-sub>Bấm vào bàn để gọi món hoặc thanh toán</div></div><div class=v2-legend style="display:flex;align-items:center;gap:12px"><span style="display:inline-flex;align-items:center;gap:5px;font-size:13px"><i class="fa-solid fa-circle" style="color:var(--ok);font-size:9px"></i> Trống</span><span style="display:inline-flex;align-items:center;gap:5px;font-size:13px"><i class="fa-solid fa-circle" style="color:var(--w);font-size:9px"></i> Có khách</span><span style="display:inline-flex;align-items:center;gap:5px;font-size:13px"><i class="fa-solid fa-circle" style="color:#5b7f9b;font-size:9px"></i> Đang dọn</span></div></div>${tabsBar}<div class=v2-tiles style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${page.map(v2Tile).join('')||'<p class=mut style="grid-column:1/-1">Không có bàn nào trong khu vực này.</p>'}</div>${pgBarF(filteredTabs.length,sz,PG.pos,'bàn','PG.pos','render()')}</section></div>`};
