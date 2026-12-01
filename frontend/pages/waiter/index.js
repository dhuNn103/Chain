
/* Page template registrations extracted from PAGES in the legacy runtime. */


PAGES.waiter=()=>{const L=S.orders.filter(live).flatMap(o=>act(o).filter(i=>i.st=='done').map(i=>[o,i]));return`<h3>Ứng dụng phục vụ</h3><h4>Món chờ mang ra bàn</h4>${L.map(([o,i])=>`<div class="box row"><span>Bàn ${esc(S.tables.find(t=>t.id==o.table).name)} · ${esc(i.name)} ×${i.qty}</span><button class=p onclick="serve('${o.id}','${i.id}')">Đã phục vụ</button></div>`).join('')||'<p class=mut>Chưa có món nào cần mang ra.</p>'}<p class=mut>Để tạo order, chuyển món, gộp bàn hoặc thanh toán, mở “Bàn & POS”.</p>`};


PAGES.waiter=()=>{const q=norm(wq),tb=S.tables.filter(t=>!t.off&&(!q||norm(t.name).includes(q))),ms=q?S.menu.filter(m=>m.st!='hide'&&(norm(m.name).includes(q)||norm(m.cat).includes(q))):[],L=S.orders.filter(live).flatMap(o=>act(o).filter(i=>i.st=='done').map(i=>[o,i])),H=hot(6);
return`<h3>Ứng dụng phục vụ</h3><input id=wqi placeholder="Tìm món, danh mục hoặc bàn..." value="${esc(wq)}" style="width:100%;margin-bottom:10px" oninput="wq=this.value;render();refocus('wqi')">${q?`<div class=box><b>Món tìm thấy (${ms.length})</b>${ms.map(m=>`<div class=row><span>${esc(m.name)}<br><small>${esc(m.cat)} · ${m.st=='out'?'Tạm hết':money(m.price)}</small></span><button class=p ${m.st=='out'?'disabled':''} onclick="quick('${m.id}')">Gọi</button></div>`).join('')||'<p class=mut>Không tìm thấy món.</p>'}</div>`:''}
<div class=wg><div><h4><i class="fa-solid fa-fire"></i> Món bán chạy nhất</h4>${H.map((x,i)=>`<div class="box row"><span><b>${i+1}.</b> ${esc(x.m.name)}<br><small>Đã bán ${x.q} · ${x.m.st=='out'?'Tạm hết':money(x.m.price)}</small></span><button class=p ${x.m.st=='out'?'disabled':''} onclick="quick('${x.m.id}')">Gọi</button></div>`).join('')||'<p class=mut>Chưa có dữ liệu bán hàng.</p>'}</div>
<div><h4>Món chờ mang ra bàn</h4>${L.map(([o,i])=>`<div class="box row"><span>Bàn ${esc(tn(o.table))} · ${esc(i.name)} ×${i.qty}</span><button class=p onclick="serve('${o.id}','${i.id}')">Đã phục vụ</button></div>`).join('')||'<p class=mut>Chưa có món nào cần mang ra.</p>'}</div>
<div><h4>Bàn</h4><div class=tabs style="grid-template-columns:repeat(auto-fill,minmax(110px,1fr))">${tb.map(t=>`<div class="t ${t.st}" onclick="openT(${t.id})"><b>${esc(t.name)}</b><div class=tag>${TS[t.st]}</div>${t.st=='busy'?money(tTotal(t.id)):'&nbsp;'}</div>`).join('')||'<p class=mut>Không có bàn phù hợp.</p>'}</div></div></div>`};


PAGES.waiter=()=>{const q=norm(wq),tb=S.tables.filter(t=>!t.off&&(!q||norm(t.name).includes(q))),ms=q?S.menu.filter(m=>m.st!='hide'&&(norm(m.name).includes(q)||norm(m.cat).includes(q))):[],L=S.orders.filter(live).flatMap(o=>act(o).filter(i=>i.st=='done').map(i=>[o,i])),H=hot(6);
return`<div class=v2-head><div><h3>Ứng dụng phục vụ</h3><div class=v2-sub>Gọi món, mang món ra bàn và theo dõi bàn</div></div></div>
<div class=v2-search><i class="fa-solid fa-magnifying-glass"></i><input id=wqi placeholder="Tìm món, danh mục hoặc bàn..." value="${esc(wq)}" oninput="wq=this.value;render();refocus('wqi')"></div>
${q?`<section class=v2-sec><h4>Kết quả <span class=v2-cnt>${ms.length}</span></h4><div class=v2-mgrid>${ms.map(m=>v2Mcard(m)).join('')||'<p class=mut>Không tìm thấy món phù hợp.</p>'}</div></section>`:''}
<section class=v2-sec><h4>Cần mang ra bàn <span class=v2-cnt>${L.length}</span></h4>${L.map(([o,i])=>`<div class=v2-serve><div><b>${esc(tn(o.table))} · ${esc(i.name)} ×${i.qty}</b><small>${esc(o.id)} · ${IS.done}</small></div><button class=p onclick="serve('${o.id}','${i.id}')"><i class="fa-solid fa-check"></i> Đã phục vụ</button></div>`).join('')||'<div class=v2-empty><i class="fa-solid fa-circle-check"></i><p>Không có món nào cần mang ra.</p></div>'}</section>
<section class=v2-sec><h4><i class="fa-solid fa-fire"></i> Món bán chạy nhất</h4><div class=v2-mgrid>${H.map(x=>v2Mcard(x.m,x.q)).join('')||'<p class=mut>Chưa có dữ liệu bán hàng.</p>'}</div></section>
<section class=v2-sec><h4>Bàn</h4><div class=v2-wgrid>${tb.map(v2Wt).join('')||'<p class=mut>Không có bàn phù hợp.</p>'}</div></section>`};


PAGES.waiter=()=>{const q=norm(wq),tb=S.tables.filter(t=>!t.off&&(!q||norm(t.name).includes(q))),ms=q?S.menu.filter(m=>m.st!='hide'&&(norm(m.name).includes(q)||norm(m.cat).includes(q))):[],L=S.orders.filter(live).flatMap(o=>act(o).filter(i=>i.st=='done').map(i=>[o,i])),H=hot(10),cols=devType()=='phone'?2:4,sz=cols*5,off=pg('wtb',tb.length,sz),page=tb.slice(off,off+sz);
return`<div class=v2-head><div><h3>Ứng dụng phục vụ</h3><div class=v2-sub>Gọi món, mang món ra bàn và theo dõi bàn</div></div></div>
<div class=v2-search><i class="fa-solid fa-magnifying-glass"></i><input id=wqi placeholder="Tìm món, danh mục hoặc bàn..." value="${esc(wq)}" oninput="wq=this.value;PG.wtb=0;render();refocus('wqi')"></div>
${q?`<section class=v2-sec><h4>Kết quả <span class=v2-cnt>${ms.length}</span></h4><div class=v2-mgrid>${ms.map(m=>v2Mcard(m)).join('')||'<p class=mut>Không tìm thấy món phù hợp.</p>'}</div></section>`:''}
<section class=v2-sec><h4>Cần mang ra bàn <span class=v2-cnt>${L.length}</span></h4>${L.map(([o,i])=>`<div class=v2-serve><div><b>${esc(tn(o.table))} · ${esc(i.name)} ×${i.qty}</b><small>${esc(o.id)} · ${IS.done}</small></div><button class=p onclick="serve('${o.id}','${i.id}')"><i class="fa-solid fa-check"></i> Đã phục vụ</button></div>`).join('')||'<div class=v2-empty><i class="fa-solid fa-circle-check"></i><p>Không có món nào cần mang ra.</p></div>'}</section>
<section class=v2-sec><h4><i class="fa-solid fa-fire"></i> Món bán chạy nhất</h4>${H.length?`<div class=v2-hscroll>${H.map(x=>v2Mcard(x.m,x.q)).join('')}</div>`:'<p class=mut>Chưa có dữ liệu bán hàng.</p>'}</section>
<section class=v2-sec><h4>Bàn <span class=v2-cnt>${tb.length}</span></h4><div class=v2-wpanel><div class=v2-wgrid style="--cols:${cols}">${page.map(v2Wt).join('')||'<p class=mut style="grid-column:1/-1">Không có bàn phù hợp.</p>'}</div>${pgBarF(tb.length,sz,PG.wtb,'bàn','PG.wtb','render()')}</div></section>`};


PAGES.waiter=()=>{const q=norm(wq),tb=S.tables.filter(t=>!t.off&&(!q||norm(t.name).includes(q))),ms=q?S.menu.filter(m=>m.st!='hide'&&(norm(m.name).includes(q)||norm(m.cat).includes(q))):[],L=S.orders.filter(live).flatMap(o=>act(o).filter(i=>i.st=='done').map(i=>[o,i])),H=hot(10),cols=devType()=='phone'?2:5,sz=cols*5,off=pg('wtb',tb.length,sz),page=tb.slice(off,off+sz),G={};
L.forEach(([o,i])=>{(G[o.table]=G[o.table]||[]).push([o,i])});const groups=S.tables.filter(t=>G[t.id]);
return`<div class=v2-head><div><h3>Ứng dụng phục vụ</h3><div class=v2-sub>Gọi món, mang món ra bàn và theo dõi bàn</div></div></div>
<div class=v2-search><i class="fa-solid fa-magnifying-glass"></i><input id=wqi placeholder="Tìm món, danh mục hoặc bàn..." value="${esc(wq)}" oninput="wq=this.value;PG.wtb=0;render();refocus('wqi')"></div>
${q?`<section class=v2-sec><h4>Kết quả <span class=v2-cnt>${ms.length}</span></h4><div class=v2-mgrid>${ms.map(m=>v2Mcard(m)).join('')||'<p class=mut>Không tìm thấy món phù hợp.</p>'}</div></section>`:''}
<section class=v2-sec><h4>Cần mang ra bàn <span class=v2-cnt>${L.length}</span></h4>${groups.length?`<div class=v2-rgrid>${groups.map(t=>v2ReadyCard(t,G[t.id])).join('')}</div>`:'<div class=v2-empty><i class="fa-solid fa-circle-check"></i><p>Không có món nào cần mang ra.</p></div>'}</section>
<section class=v2-sec><h4><i class="fa-solid fa-fire"></i> Món bán chạy nhất</h4>${H.length?`<div class=v2-hscroll>${H.map(x=>v2Mcard(x.m,x.q)).join('')}</div>`:'<p class=mut>Chưa có dữ liệu bán hàng.</p>'}</section>
<section class=v2-sec><h4>Bàn <span class=v2-cnt>${tb.length}</span></h4><div class=v2-wpanel><div class=v2-wgrid style="--cols:${cols}">${page.map(v2Wt).join('')||'<p class=mut style="grid-column:1/-1">Không có bàn phù hợp.</p>'}</div>${pgBarF(tb.length,sz,PG.wtb,'bàn','PG.wtb','render()')}</div></section>`};


PAGES.waiter=()=>{
  const q=norm(wq);
  const curTab=window.waiterTableTab||'all';
  const tbSearch=norm(window.waiterTbSearch||'');

  const matchTable = t => {
    if (t.off) return false;
    if (q && !norm(t.name).includes(q)) return false;
    if (tbSearch) {
      const tName = norm(t.name);
      const tType = getTableType(t);
      const tTypeInfo = TABLE_TYPES[tType];
      const typeName = tTypeInfo ? norm(tTypeInfo.name) : '';
      const matchName = tName.includes(tbSearch) || norm('ban ' + t.name).includes(tbSearch) || ('b' + t.id).includes(tbSearch);
      const matchTypeStr = typeName.includes(tbSearch);
      if (!matchName && !matchTypeStr) return false;
    }
    return true;
  };

  const allTb=S.tables.filter(matchTable);
  const cntStd=allTb.filter(t=>getTableType(t)==='standard').length;
  const cntVip=allTb.filter(t=>getTableType(t)==='vip').length;
  const cntOut=allTb.filter(t=>getTableType(t)==='outdoor').length;
  const cntEvt=allTb.filter(t=>getTableType(t)==='event').length;
  const tb=allTb.filter(t=>curTab==='all'||getTableType(t)===curTab);

  const ms=q?S.menu.filter(m=>m.st!='hide'&&(norm(m.name).includes(q)||norm(m.cat).includes(q))):[];
  const L=S.orders.filter(live).flatMap(o=>act(o).filter(i=>i.st=='done').map(i=>[o,i]));
  const H=hot(10);
  const cols=devType()=='phone'?2:5;
  const sz=cols*4;
  const off=pg('wtb',tb.length,sz);
  const page=tb.slice(off,off+sz);
  const G={};
  L.forEach(([o,i])=>{(G[o.table]=G[o.table]||[]).push([o,i])});
  const groups=S.tables.filter(t=>G[t.id]);

  const tabsBar=`<div class="waiter-tb-toolbar" style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin:2px 0 14px;flex-wrap:wrap">
    <div class="waiter-type-filter" style="display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;flex-wrap:wrap">
      <button type="button" class="tag ${curTab==='all'?'active':''}" style="cursor:pointer;padding:6px 14px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curTab==='all'?'background:#1e293b;color:#fff;border:1px solid #1e293b':'background:var(--card);color:var(--fg);border:1px solid var(--bd)'}" onclick="window.waiterTableTab='all';try{localStorage.setItem('nh_waiter_tab','all')}catch(_){};PG.wtb=0;render()">
        <i class="fa-solid fa-border-all"></i> Tất cả (${allTb.length})
      </button>
      <button type="button" class="tag ${curTab==='standard'?'active':''}" style="cursor:pointer;padding:6px 14px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curTab==='standard'?'background:#2563eb;color:#fff;border:1px solid #2563eb':'background:var(--card);color:#1e40af;border:1px solid #bfdbfe'}" onclick="window.waiterTableTab='standard';try{localStorage.setItem('nh_waiter_tab','standard')}catch(_){};PG.wtb=0;render()">
        <i class="fa-solid fa-chair"></i> Bàn tiêu chuẩn (${cntStd})
      </button>
      <button type="button" class="tag ${curTab==='vip'?'active':''}" style="cursor:pointer;padding:6px 14px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curTab==='vip'?'background:#b45309;color:#fff;border:1px solid #b45309':'background:var(--card);color:#b45309;border:1px solid #fde68a'}" onclick="window.waiterTableTab='vip';try{localStorage.setItem('nh_waiter_tab','vip')}catch(_){};PG.wtb=0;render()">
        <i class="fa-solid fa-crown"></i> Phòng VIP riêng (${cntVip})
      </button>
      <button type="button" class="tag ${curTab==='outdoor'?'active':''}" style="cursor:pointer;padding:6px 14px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curTab==='outdoor'?'background:#15803d;color:#fff;border:1px solid #15803d':'background:var(--card);color:#15803d;border:1px solid #bbf7d0'}" onclick="window.waiterTableTab='outdoor';try{localStorage.setItem('nh_waiter_tab','outdoor')}catch(_){};PG.wtb=0;render()">
        <i class="fa-solid fa-tree"></i> Khu vực ngoài trời (${cntOut})
      </button>
      <button type="button" class="tag ${curTab==='event'?'active':''}" style="cursor:pointer;padding:6px 14px;border-radius:8px;font-weight:600;font-size:13px;transition:all .15s;${curTab==='event'?'background:#7e22ce;color:#fff;border:1px solid #7e22ce':'background:var(--card);color:#7e22ce;border:1px solid #e9d5ff'}" onclick="window.waiterTableTab='event';try{localStorage.setItem('nh_waiter_tab','event')}catch(_){};PG.wtb=0;render()">
        <i class="fa-solid fa-champagne-glasses"></i> Đặt tiệc, sự kiện (${cntEvt})
      </button>
    </div>
    <div class="waiter-tb-search" style="position:relative;min-width:180px;max-width:260px;flex:1 1 180px">
      <i class="fa-solid fa-magnifying-glass" style="position:absolute;left:11px;top:50%;transform:translateY(-50%);color:var(--mut);font-size:13px;pointer-events:none"></i>
      <input id="waiter-tb-search-input" type="text" placeholder="Tìm bàn..." value="${esc(window.waiterTbSearch || '')}" oninput="window.waiterTbSearch=this.value;PG.wtb=0;render();refocus('waiter-tb-search-input')" style="width:100%;padding:7px 30px 7px 32px;border-radius:10px;border:1px solid var(--bd);background:var(--card);font-size:13px;color:inherit;outline:none;box-sizing:border-box">
      ${window.waiterTbSearch ? `<button type="button" onclick="window.waiterTbSearch='';PG.wtb=0;render();refocus('waiter-tb-search-input')" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);border:none;background:transparent;color:var(--mut);cursor:pointer;font-size:13px;padding:2px"><i class="fa-solid fa-xmark"></i></button>` : ''}
    </div>
  </div>`;

  return`<div class=v2-head><div><h3>Ứng dụng phục vụ</h3><div class=v2-sub>Gọi món, mang món ra bàn và theo dõi bàn</div></div></div>
<section class=v2w-search-p><div class=v2-search><i class="fa-solid fa-magnifying-glass"></i><input id=wqi placeholder="Tìm món, danh mục hoặc bàn..." value="${esc(wq)}" oninput="wq=this.value;PG.wtb=0;render();refocus('wqi')"></div></section>
${q?v2Panel('Kết quả',`<span class=v2-cnt>${ms.length}</span>`,`<div class=v2-mgrid>${ms.map(m=>v2Mcard(m)).join('')||'<p class=mut>Không tìm thấy món phù hợp.</p>'}</div>`):''}
${v2Panel('Cần mang ra bàn',`<span class=v2-cnt>${L.length}</span>`,groups.length?`<div class=v2-rgrid>${groups.map(t=>v2ReadyCard(t,G[t.id])).join('')}</div>`:'<div class=v2-empty><i class="fa-solid fa-circle-check"></i><p>Không có món nào cần mang ra.</p></div>')}
${v2Panel('Món bán chạy nhất','',H.length?`<div class=v2-hscroll>${H.map(x=>v2Mcard(x.m,x.q)).join('')}</div>`:'<p class=mut>Chưa có dữ liệu bán hàng.</p>')}
${v2Panel('Bàn',`<span class=v2-cnt>${tb.length}</span>`,tabsBar+`<div class=v2-wgrid style="--cols:${cols}">${page.map(v2Wt).join('')||'<p class=mut style="grid-column:1/-1">Không có bàn phù hợp trong mục này.</p>'}</div>`+pgBarF(tb.length,sz,PG.wtb,'bàn','PG.wtb','render()'))}`};
