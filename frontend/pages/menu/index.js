/* Extracted from the original application bundle. Global classic-script scope is intentional for legacy inline handlers. */

function addM(){const n=$('#mn').value.trim(),p=+$('#mp').value;if(!n||isNaN(p)||p<=0)return alert('Nhập tên món và giá hợp lệ (giá phải lớn hơn 0).');S.menu.push({id:'M'+(S.menu.length+1+Math.floor(Math.random()*90)),name:n,price:p,cat:$('#mc').value||'Khác',area:$('#ma').value||'Bếp',st:'on'});save();render()}

function addM(){const n=$('#mn').value.trim(),p=+$('#mp').value;if(!n||isNaN(p)||p<=0)return alert('Nhập tên món và giá hợp lệ (giá phải lớn hơn 0).');S.menu.push({id:'M'+(S.menu.length+1+Math.floor(Math.random()*90)),name:n,price:p,cat:$('#mc').value||'Khác',area:$('#ma').value||'Bếp',st:'on',img:tmpImg});tmpImg='';save();render()}

function editM(id){const m=S.menu.find(x=>x.id==id);tmpImg=m.img||'';modal(`<h3>Sửa món ${m.id}</h3><div class=row>Tên <input id=en value="${esc(m.name)}"></div><div class=row>Giá <input id=ep type=number min=0 step=1000 value=${m.price} onkeydown="if(['-','+','e','E'].includes(event.key))event.preventDefault()" oninput="if(+this.value<0)this.value=0"></div><div class=row>Danh mục <input id=ec value="${esc(m.cat)}"></div><div class=row>Khu chế biến <input id=ea value="${esc(m.area)}"></div><div class=row>Hình ảnh <input type=file accept="image/png,image/jpeg,image/webp" onchange="pick(this)"></div>${m.img?`<img src="${imgSrc(m.img)}" height=80>`:''}<div class=row><button onclick="closeM()">Hủy</button><button class=p onclick="saveM('${m.id}')">Lưu</button></div>`)}

function saveM(id){const m=S.menu.find(x=>x.id==id),p=+$('#ep').value;if(!$('#en').value.trim()||isNaN(p)||p<=0)return alert('Nhập tên món và giá hợp lệ (giá phải lớn hơn 0).');Object.assign(m,{name:$('#en').value.trim(),price:p,cat:$('#ec').value,area:$('#ea').value,img:tmpImg});tmpImg='';save();closeM();render()}

function delM(id){const m=S.menu.find(x=>x.id==id),used=S.orders.some(o=>o.items.some(i=>i.name==m.name))||S.inv.some(v=>v.items.some(i=>i.name==m.name));if(used){if(!confirm('Món đã phát sinh giao dịch nên sẽ chuyển sang Ngừng kinh doanh. Tiếp tục?'))return;m.st='hide'}else{if(!confirm('Xóa món '+m.name+'?'))return;S.menu=S.menu.filter(x=>x.id!=id)}save();render()}

function addM(){const n=$('#mn').value.trim(),p=+$('#mp').value;if(!n||p<=0)return alert('Nhập tên món và giá hợp lệ.');S.menu.push({id:'M'+(S.menu.length+1+Math.floor(Math.random()*90)),name:n,price:p,cat:$('#mc').value,st:'on',img:tmpImg});tmpImg='';save();render()}

function editM(id){const m=S.menu.find(x=>x.id==id);tmpImg=m.img||'';modal(`<h3>Sửa món ${m.id}</h3><div class=row>Tên <input id=en value="${esc(m.name)}"></div><div class=row>Giá <input id=ep type=number value=${m.price}></div><div class=row>Danh mục ${catSel('ec',m.cat)}</div><div class=row>Hình ảnh <input type=file accept="image/png,image/jpeg,image/webp" onchange="pick(this)"></div>${m.img?`<img src="${imgSrc(m.img)}" height=80>`:''}<div class=row><button onclick="closeM()">Hủy</button><button class=p onclick="saveM('${m.id}')">Lưu</button></div>`)}

function saveM(id){const m=S.menu.find(x=>x.id==id),p=+$('#ep').value;if(!$('#en').value.trim()||p<=0)return alert('Nhập tên món và giá hợp lệ.');Object.assign(m,{name:$('#en').value.trim(),price:p,cat:$('#ec').value,img:tmpImg});tmpImg='';save();closeM();render()}

/* Thực đơn: màu trạng thái, xóa món */
function delM(id){const m=S.menu.find(x=>x.id==id),used=S.orders.some(o=>o.items.some(i=>i.name==m.name))||S.inv.some(v=>v.items.some(i=>i.name==m.name));ask(used?'Món đã phát sinh giao dịch nên sẽ chuyển sang "Ngừng kinh doanh". Tiếp tục?':'Xóa món '+m.name+'?',()=>{if(used)m.st='hide';else S.menu=S.menu.filter(x=>x.id!=id);save();render();logA(used?'Ngừng kinh doanh món':'Xóa món',m.name)})}

function menuHtml(fn){const rr=QR?'render()':'drawT()',av=S.menu.filter(m=>m.st!='hide'),all=[...CATS.filter(c=>av.some(m=>m.cat==c)),...new Set(av.filter(m=>!CATS.includes(m.cat)).map(m=>m.cat))];if(mcat&&!all.includes(mcat))mcat='';
return`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">${['',...all].map(c=>`<button class="${mcat==c?'p':''}" onclick="mcat='${esc(c)}';${rr}">${c?esc(c):'Tất cả'}</button>`).join('')}</div><div style="max-height:280px;overflow:auto">${all.filter(c=>!mcat||mcat==c).map(c=>`<h4>${esc(c)}</h4><div class=menu>${av.filter(m=>m.cat==c).map(m=>{const q=(cart.find(x=>x.id==m.id)||{}).qty||0;return`<button ${m.st=='out'?'disabled':''} onclick="${fn}('${m.id}')" style="position:relative">${img(m)}${esc(m.name)}<br><small>${m.st=='out'?'Tạm hết':money(m.price)}</small>${q?`<span style="position:absolute;top:4px;right:4px;background:var(--pri);color:#fff;border-radius:10px;padding:0 7px;font-size:12px">${q}</span>`:''}</button>`}).join('')}</div>`).join('')||'<p class=mut>Chưa có món nào.</p>'}</div>`}

function cartRow(c,i){return`<span>${esc(c.name)}<br><small>${money(c.price)}</small></span><span><button onclick="cq(${i},-1)"><i class="fa-solid fa-minus"></i></button> <b>${c.qty}</b> <button onclick="cq(${i},1)"><i class="fa-solid fa-plus"></i></button> <button class=x onclick="cq(${i},-99)">Bỏ</button></span>`}

function cq(i,d){const c=cart[i];if(!c)return;c.qty+=d;if(c.qty<=0)cart.splice(i,1);QR?render():drawT()}

function hot(n){const q={};S.inv.forEach(v=>v.items.forEach(i=>q[i.name]=(q[i.name]||0)+i.qty));S.orders.filter(live).forEach(o=>act(o).forEach(i=>q[i.name]=(q[i.name]||0)+i.qty));return S.menu.filter(m=>m.st!='hide'&&q[m.name]).map(m=>({m,q:q[m.name]})).sort((a,b)=>b.q-a.q).slice(0,n||6)}

/* Menu gọi món: tìm kiếm + tab Bán chạy */
function menuHtml(fn){const rr=QR?'render()':'drawT()',q=norm(mq),av=S.menu.filter(m=>m.st!='hide'),all=[...CATS.filter(c=>av.some(m=>m.cat==c)),...new Set(av.filter(m=>!CATS.includes(m.cat)).map(m=>m.cat))];if(mcat&&mcat!='*hot'&&!all.includes(mcat))mcat='';
const btn=m=>{const q=(cart.find(x=>x.id==m.id)||{}).qty||0;return`<button ${m.st=='out'?'disabled':''} onclick="${fn}('${m.id}')" style="position:relative">${img(m)}${esc(m.name)}<br><small>${m.st=='out'?'Tạm hết':money(m.price)}</small>${q?`<span style="position:absolute;top:4px;right:4px;background:var(--pri);color:#fff;border-radius:10px;padding:0 7px;font-size:12px">${q}</span>`:''}</button>`};
let body;if(q)body=`<h4>Kết quả tìm kiếm</h4><div class=menu>${av.filter(m=>norm(m.name).includes(q)||norm(m.cat).includes(q)).map(btn).join('')||'<p class=mut>Không tìm thấy món.</p>'}</div>`;else if(mcat=='*hot')body=`<h4><i class="fa-solid fa-fire"></i> Bán chạy nhất</h4><div class=menu>${hot(8).map(x=>btn(x.m)).join('')||'<p class=mut>Chưa có dữ liệu bán hàng.</p>'}</div>`;else body=all.filter(c=>!mcat||mcat==c).map(c=>`<h4>${esc(c)}</h4><div class=menu>${av.filter(m=>m.cat==c).map(btn).join('')}</div>`).join('');
return`<input id=ms placeholder="Tìm món..." value="${esc(mq)}" style="width:100%;margin-bottom:6px" oninput="mq=this.value;${rr};refocus('ms')"><div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">${['','*hot',...all].map(c=>`<button class="${mcat==c?'p':''}" onclick="mcat='${esc(c)}';${rr}">${c=='*hot'?'<i class="fa-solid fa-fire"></i> Bán chạy':c?esc(c):'Tất cả'}</button>`).join('')}</div><div style="max-height:280px;overflow:auto">${body}</div>`}

/* KDS: hết nguyên liệu -> món tự chuyển Tạm hết */
function outIng(o,i){const n=nm(o,i),m=S.menu.find(x=>x.name==n);if(!m)return alert('Không tìm thấy món trong thực đơn.');dlg(`<p><b>${esc(n)}</b> hết nguyên liệu?<br><small>Món sẽ tự chuyển sang "Tạm hết" trong thực đơn, POS và QR.</small></p><div style="display:flex;flex-direction:column;gap:6px"><button class=p onclick="oi('${m.id}',1)">Tạm hết + hủy các phần đang chờ chế biến</button><button onclick="oi('${m.id}',0)">Chỉ chuyển Tạm hết</button><button onclick="dx()">Hủy</button></div>`)}

function oi(mid,c){dx();const m=S.menu.find(x=>x.id==mid);if(!m)return;m.st='out';let n=0;if(c)S.orders.filter(live).forEach(o=>o.items.forEach(i=>{if(i.name==m.name&&i.st=='wait'){i.st='cancel';n++}}));S.tables.forEach(t=>{if(t.st=='busy'&&!tOrders(t.id).length)t.st='free'});save();render();logA('Hết nguyên liệu',m.name+(n?' · hủy '+n+' phần chờ':''))}


function openNewCategoryModal() {
  const mfcEl = document.getElementById('mfc');
  if (mfcEl && mfcEl.value && mfcEl.value !== '__new__') {
    _prevMenuCategory = mfcEl.value;
  }

  let modalEl = document.getElementById('uikit-cat-modal');
  if (modalEl) modalEl.remove();

  const div = document.createElement('div');
  div.id = 'uikit-cat-modal';
  div.className = 'uikit-cat-modal-overlay active';
  div.innerHTML = `
    <div class="uikit-cat-modal-dialog">
      <div class="uikit-cat-modal-header">
        <div class="uikit-cat-modal-header-left">
          <div class="uikit-cat-modal-icon">
            <i class="fa-solid fa-folder-plus"></i>
          </div>
          <div>
            <h4 class="uikit-cat-modal-title">Nhập danh mục mới</h4>
            <p class="uikit-cat-modal-subtitle">Thêm danh mục phân loại món mới vào thực đơn</p>
          </div>
        </div>
        <button type="button" class="uikit-cat-modal-close" onclick="closeNewCategoryModal()" title="Đóng (Esc)">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <div class="uikit-cat-modal-body">
        <div class="uikit-field" style="margin-bottom:14px">
          <label class="uikit-label">
            <span class="uikit-label-icon"><i class="fa-solid fa-layer-group"></i></span>
            <span>Tên danh mục món ăn</span>
            <span class="text-danger" style="margin-left:4px;font-weight:700">*</span>
          </label>
          <div class="uikit-input-wrap">
            <input type="text" id="new_cat_input" class="form_control uikit-input" placeholder="Ví dụ: Món nướng than hoa, Hải sản tươi..." autocomplete="off" maxlength="50" onkeydown="if(event.key==='Enter'){event.preventDefault();confirmNewCategory();}">
          </div>
          <div class="field-validation-error text-danger ui-val-msg" id="new_cat_err" style="display:none;font-size:12.5px;margin-top:6px;font-weight:500;color:#ef4444"></div>
        </div>
        <div class="uikit-cat-chips-section">
          <div class="uikit-cat-chips-title">
            <i class="fa-regular fa-lightbulb" style="color:var(--w, #b8863b)"></i>
            <span>Gợi ý danh mục phổ biến:</span>
          </div>
          <div class="uikit-cat-chips-grid">
            <button type="button" class="uikit-cat-chip" onclick="pickCategoryChip('Món lẩu đặc biệt')">Món lẩu đặc biệt</button>
            <button type="button" class="uikit-cat-chip" onclick="pickCategoryChip('Hải sản tươi sống')">Hải sản tươi sống</button>
            <button type="button" class="uikit-cat-chip" onclick="pickCategoryChip('Đặc sản vùng miền')">Đặc sản vùng miền</button>
            <button type="button" class="uikit-cat-chip" onclick="pickCategoryChip('Món nướng BBQ')">Món nướng BBQ</button>
            <button type="button" class="uikit-cat-chip" onclick="pickCategoryChip('Món chay thanh tịnh')">Món chay thanh tịnh</button>
            <button type="button" class="uikit-cat-chip" onclick="pickCategoryChip('Bia & Rượu vang')">Bia & Rượu vang</button>
            <button type="button" class="uikit-cat-chip" onclick="pickCategoryChip('Ăn vặt & Trà chiều')">Ăn vặt & Trà chiều</button>
          </div>
        </div>
      </div>
      <div class="uikit-cat-modal-footer">
        <button type="button" class="uikit-btn-modal-cancel" onclick="closeNewCategoryModal()">
          Hủy
        </button>
        <button type="button" class="uikit-btn-modal-confirm" onclick="confirmNewCategory()">
          <i class="fa-solid fa-check"></i> Xác nhận thêm
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(div);
  div.addEventListener('click', (e) => {
    if (e.target === div) closeNewCategoryModal();
  });

  setTimeout(() => {
    const input = document.getElementById('new_cat_input');
    if (input) {
      input.value = '';
      input.focus();
    }
    const err = document.getElementById('new_cat_err');
    if (err) err.style.display = 'none';
  }, 50);
}


function pickCategoryChip(name) {
  const input = document.getElementById('new_cat_input');
  const err = document.getElementById('new_cat_err');
  if (input) {
    input.value = name;
    input.focus();
  }
  if (err) err.style.display = 'none';
}


function closeNewCategoryModal() {
  const modalEl = document.getElementById('uikit-cat-modal');
  if (modalEl) {
    modalEl.classList.remove('active');
  }
  const mfc = document.getElementById('mfc');
  if (mfc && mfc.value === '__new__') {
    mfc.value = _prevMenuCategory || (typeof CATS !== 'undefined' && CATS[0]) || 'Khai vị';
  }
}


function confirmNewCategory() {
  const input = document.getElementById('new_cat_input');
  const err = document.getElementById('new_cat_err');
  const val = input ? input.value.trim() : '';

  if (!val) {
    if (err) {
      err.textContent = 'Vui lòng nhập tên danh mục món ăn!';
      err.style.display = 'block';
    }
    if (input) input.focus();
    return;
  }
  if (val.length > 50) {
    if (err) {
      err.textContent = 'Tên danh mục không được vượt quá 50 ký tự!';
      err.style.display = 'block';
    }
    if (input) input.focus();
    return;
  }

  _prevMenuCategory = val;

  // Thêm vào mảng CATS toàn cục nếu chưa có
  if (typeof CATS !== 'undefined' && Array.isArray(CATS) && !CATS.includes(val)) {
    CATS.push(val);
  }

  // Cập nhật giá trị vào select #mfc
  const mfc = document.getElementById('mfc');
  if (mfc) {
    if (mfc.tagName.toLowerCase() === 'select') {
      let opt = Array.from(mfc.options).find(o => o.value === val);
      if (!opt) {
        opt = document.createElement('option');
        opt.value = val;
        opt.textContent = val;
        const newOpt = Array.from(mfc.options).find(o => o.value === '__new__');
        if (newOpt) {
          mfc.insertBefore(opt, newOpt);
        } else {
          mfc.appendChild(opt);
        }
      }
      mfc.value = val;
      mfc.dispatchEvent(new Event('change', { bubbles: true }));
    } else {
      mfc.value = val;
      mfc.dispatchEvent(new Event('input', { bubbles: true }));
      const catl = document.getElementById('catl');
      if (catl && !Array.from(catl.options).some(o => o.value === val)) {
        const o = document.createElement('option');
        o.value = val;
        catl.appendChild(o);
      }
    }
  }

  // Đóng modal
  const modalEl = document.getElementById('uikit-cat-modal');
  if (modalEl) modalEl.classList.remove('active');

  // Thông báo toast xanh thành công
  if (typeof toast === 'function') {
    toast('Đã chọn danh mục mới: ' + val, 'success', 2500);
  }
}



function mForm(id){
  const m = id ? S.menu.find(x => x.id == id) : null, st = m ? m.st : 'on';
  tmpImg = m ? m.img || '' : '';
  modal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;border-bottom:1px solid #e2e8f0;padding-bottom:10px">
      <h3 style="margin:0;font-size:18px;display:flex;align-items:center;gap:8px"><i class="fa-solid fa-utensils" style="color:#b8863b"></i> ${m ? 'Chỉnh Sửa Món ' + m.id : 'Thêm Món Ăn Mới Vào Thực Đơn'}</h3>
      <button type="button" class="ib x" onclick="closeM()" title="Đóng"><i class="fa-solid fa-xmark"></i></button>
    </div>

    <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:18px;align-items:start">
      <div>
        ${UiKit.input({
          id: 'mfn',
          label: 'Tên món ăn (*)',
          value: m ? esc(m.name) : '',
          placeholder: 'VD: Phở bò tái lăn',
          icon: 'fa-solid fa-bowl-food',
          required: true
        })}

        ${UiKit.input({
          id: 'mfp',
          label: 'Giá bán niêm yết (VNĐ) (*)',
          type: 'number',
          min: 0,
          step: 1000,
          value: m ? m.price : '',
          placeholder: 'VD: 55000',
          icon: 'fa-solid fa-tag',
          required: true,
          onkeydown: "if(['-','+','e','E'].includes(event.key))event.preventDefault()",
          oninput: "if(+this.value<0)this.value=0"
        })}

        ${(() => {
          const catList = (typeof hpSortCategories === 'function')
            ? hpSortCategories([...new Set([...CATS, ...S.menu.map(x => x.cat).filter(Boolean)])])
            : [...new Set([...CATS, ...S.menu.map(x => x.cat).filter(Boolean)])];
          const currCat = m ? m.cat : (catList[0] || 'Khai vị');
          return UiKit.select({
            id: 'mfc',
            label: 'Danh mục món',
            icon: 'fa-solid fa-layer-group',
            value: currCat,
            options: [
              ...catList.map(c => ({ value: c, text: c })),
              { value: '__new__', text: '+ Nhập danh mục mới...' }
            ],
            required: true,
            onchange: "if(this.value==='__new__'){openNewCategoryModal();}else{_prevMenuCategory=this.value;}"
          }) + `
            <div style="margin-top:-6px;margin-bottom:12px;text-align:right">
              <a href="javascript:void(0)" onclick="openNewCategoryModal()" style="font-size:12px;color:var(--w,#b8863b);font-weight:600;text-decoration:none;display:inline-flex;align-items:center;gap:4px">
                <i class="fa-solid fa-folder-plus"></i> + Nhập danh mục mới
              </a>
            </div>
          `;
        })()}

        ${UiKit.select({
          id: 'mfs',
          label: 'Trạng thái kinh doanh',
          icon: 'fa-solid fa-circle-check',
          value: st,
          options: [
            { value: 'on', text: 'Đang bán' },
            { value: 'out', text: 'Tạm hết' },
            { value: 'hide', text: 'Ngừng kinh doanh' }
          ]
        })}
      </div>

      <div>
        ${UiKit.field({
          label: 'Hình ảnh món ăn',
          icon: 'fa-solid fa-image',
          hint: 'Kéo thả ảnh vào khung hoặc bấm để tải ảnh từ máy tính.',
          controlHtml: `
            <div id="dz" class="dz" ondragover="dzOver(event)" ondragleave="dzLeave()" ondrop="dzDrop(event)" onclick="$('#mf').click()" style="border:2px dashed #cbd5e1;border-radius:12px;padding:12px;text-align:center;background:#f8fafc;cursor:pointer;min-height:160px;display:flex;align-items:center;justify-content:center">
              <div id="dzp" style="width:100%"></div>
            </div>
            <input id="mf" type="file" accept="image/png,image/jpeg,image/webp" hidden onchange="dzSet(this.files[0]);this.value=''">
          `
        })}
      </div>
    </div>

    <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;border-top:1px solid #e2e8f0;padding-top:12px">
      ${UiKit.button({
        text: 'Hủy bỏ',
        variant: 'secondary',
        onclick: 'closeM()'
      })}
      ${UiKit.button({
        text: m ? 'Lưu thay đổi' : 'Thêm món',
        icon: 'fa-solid fa-floppy-disk',
        variant: 'primary',
        onclick: m ? `saveM('${m.id}')` : 'addM()'
      })}
    </div>
  `);
  const md = $('#modal>div');
  if (md) {
    md.style.width = 'min(760px, 96vw)';
    md.style.maxHeight = '92vh';
    md.style.overflowY = 'auto';
  }
  dzDraw();
}

function editM(id){mForm(id)}

function addM(){const n=$('#mfn').value.trim(),p=+$('#mfp').value;if(!n||isNaN(p)||p<=0)return alert('Nhập tên món và giá bán lớn hơn 0 (không được là số âm).');S.menu.push({id:'M'+Date.now().toString(36).slice(-5).toUpperCase(),name:n,price:p,cat:$('#mfc').value,st:$('#mfs').value,img:tmpImg});tmpImg='';save();closeM();render()}

function saveM(id){const m=S.menu.find(x=>x.id==id),n=$('#mfn').value.trim(),p=+$('#mfp').value;if(!n||isNaN(p)||p<=0)return alert('Nhập tên món và giá bán lớn hơn 0 (không được là số âm).');Object.assign(m,{name:n,price:p,cat:$('#mfc').value,st:$('#mfs').value,img:tmpImg});tmpImg='';save();closeM();render()}

function qt(id){const m=S.menu.find(x=>x.id==id);m.st=m.st=='on'?'out':'on';save();render();logA('Đổi trạng thái món',m.name+' → '+(m.st=='on'?'Đang bán':'Tạm hết'))}

function addM(){const n=$('#mfn').value.trim(),p=+$('#mfp').value;if(!n||!(p>0))return alert('Nhập tên món và giá hợp lệ.');S.menu.push({id:'M'+Date.now().toString(36).slice(-5).toUpperCase(),name:n,price:p,cat:($('#mfc').value||'').trim()||'Khác',st:$('#mfs').value,img:tmpImg});tmpImg='';save();closeM();render()}

function saveM(id){const m=S.menu.find(x=>x.id==id),n=$('#mfn').value.trim(),p=+$('#mfp').value;if(!n||!(p>0))return alert('Nhập tên món và giá hợp lệ.');Object.assign(m,{name:n,price:p,cat:($('#mfc').value||'').trim()||'Khác',st:$('#mfs').value,img:tmpImg});tmpImg='';save();closeM();render()}

/* Page template registrations extracted from PAGES in the legacy runtime. */


/* ---------- Thực đơn ---------- */
PAGES.menu=()=>`<h3>Quản lý thực đơn</h3><div class=box><input id=mn placeholder="Tên món"> <input id=mp type=number min=0 step=1000 placeholder="Giá" onkeydown="if(['-','+','e','E'].includes(event.key))event.preventDefault()" oninput="if(+this.value<0)this.value=0"> <input id=mc placeholder="Danh mục"> <input id=ma placeholder="Khu chế biến"> <button class=p onclick="addM()">Thêm món</button></div><div class=sc><table><tr><th>Mã</th><th>Món</th><th>Danh mục</th><th>Khu</th><th>Giá</th><th>Trạng thái</th></tr>${S.menu.map(m=>`<tr><td>${m.id}</td><td>${esc(m.name)}</td><td>${esc(m.cat)}</td><td>${esc(m.area)}</td><td>${money(m.price)}</td><td><select onchange="S.menu.find(x=>x.id=='${m.id}').st=this.value;save()"><option value=on ${m.st=='on'?'selected':''}>Đang bán</option><option value=out ${m.st=='out'?'selected':''}>Tạm hết</option><option value=hide ${m.st=='hide'?'selected':''}>Ngừng kinh doanh</option></select></td></tr>`).join('')}</table></div><p class=mut>Món đã bán không bị xóa cứng, chỉ chuyển sang ngừng kinh doanh để giữ lịch sử doanh thu.</p>`;


/* Thực đơn: sửa, xóa, hình ảnh */
PAGES.menu=()=>`<h3>Quản lý thực đơn</h3><div class=box><input id=mn placeholder="Tên món"> <input id=mp type=number min=0 step=1000 placeholder="Giá" onkeydown="if(['-','+','e','E'].includes(event.key))event.preventDefault()" oninput="if(+this.value<0)this.value=0"> <input id=mc placeholder="Danh mục"> <input id=ma placeholder="Khu chế biến"> <input type=file accept="image/png,image/jpeg,image/webp" onchange="pick(this)"> <button class=p onclick="addM()">Thêm món</button></div><div class=sc><table><tr><th>Ảnh</th><th>Món</th><th>Danh mục</th><th>Khu</th><th>Giá</th><th>Trạng thái</th><th></th></tr>${S.menu.map(m=>`<tr><td>${m.img?`<img src="${imgSrc(m.img)}" style="width:48px;height:48px;object-fit:cover;border-radius:6px">`:'—'}</td><td>${esc(m.name)}<br><small>${m.id}</small></td><td>${esc(m.cat)}</td><td>${esc(m.area)}</td><td>${money(m.price)}</td><td><select onchange="S.menu.find(x=>x.id=='${m.id}').st=this.value;save()"><option value=on ${m.st=='on'?'selected':''}>Đang bán</option><option value=out ${m.st=='out'?'selected':''}>Tạm hết</option><option value=hide ${m.st=='hide'?'selected':''}>Ngừng kinh doanh</option></select></td><td><button onclick="editM('${m.id}')">Sửa</button> <button class=x onclick="delM('${m.id}')">Xóa</button></td></tr>`).join('')}</table></div><p class=mut>Món đã có giao dịch sẽ được chuyển sang ngừng kinh doanh thay vì xóa cứng để giữ lịch sử doanh thu.</p>`;


PAGES.menu=()=>`<h3>Quản lý thực đơn</h3><div class=box><input id=mn placeholder="Tên món"> <input id=mp type=number placeholder="Giá"> ${catSel('mc')} <input type=file accept="image/png,image/jpeg,image/webp" onchange="pick(this)"> <button class=p onclick="addM()">Thêm món</button></div><div class=sc><table><tr><th>Ảnh</th><th>Món</th><th>Danh mục</th><th>Giá</th><th>Trạng thái</th><th></th></tr>${S.menu.map(m=>`<tr><td>${m.img?`<img src="${imgSrc(m.img)}" style="width:48px;height:48px;object-fit:cover;border-radius:6px">`:'—'}</td><td>${esc(m.name)}<br><small>${m.id}</small></td><td>${esc(m.cat)}</td><td>${money(m.price)}</td><td><select onchange="S.menu.find(x=>x.id=='${m.id}').st=this.value;save()"><option value=on ${m.st=='on'?'selected':''}>Đang bán</option><option value=out ${m.st=='out'?'selected':''}>Tạm hết</option><option value=hide ${m.st=='hide'?'selected':''}>Ngừng kinh doanh</option></select></td><td><button onclick="editM('${m.id}')">Sửa</button> <button class=x onclick="delM('${m.id}')">Xóa</button></td></tr>`).join('')}</table></div>`;


PAGES.menu=()=>`<h3>Quản lý thực đơn</h3><div class=box><input id=mn placeholder="Tên món"> <input id=mp type=number placeholder="Giá"> ${catSel('mc')} <input type=file accept="image/png,image/jpeg,image/webp" onchange="pick(this)"> <button class=p onclick="addM()">Thêm món</button></div><div class=sc><table><tr><th>Ảnh</th><th>Món</th><th>Danh mục</th><th>Giá</th><th>Trạng thái</th><th></th></tr>${S.menu.slice(pg('menu',S.menu.length,10),pg('menu',S.menu.length,10)+10).map(m=>{const c=m.st=='out'?'color:var(--bad)':m.st=='hide'?'color:var(--mut)':'';return`<tr style="${c}"><td>${m.img?`<img src="${imgSrc(m.img)}" style="width:48px;height:48px;object-fit:cover;border-radius:6px;${m.st=='hide'?'filter:grayscale(1)':''}">`:'—'}</td><td>${esc(m.name)}<br><small>${m.id}</small></td><td>${esc(m.cat)}</td><td>${money(m.price)}</td><td><select style="${c}" onchange="S.menu.find(x=>x.id=='${m.id}').st=this.value;save();render()"><option value=on ${m.st=='on'?'selected':''}>Đang bán</option><option value=out ${m.st=='out'?'selected':''}>Tạm hết</option><option value=hide ${m.st=='hide'?'selected':''}>Ngừng kinh doanh</option></select></td><td><button onclick="editM('${m.id}')">Sửa</button> <button class=x onclick="delM('${m.id}')">Xóa</button></td></tr>`}).join('')}</table></div><p class=mut>Món đã có giao dịch được chuyển sang ngừng kinh doanh thay vì xóa cứng.</p>${pager('menu',S.menu.length,10)}`;


PAGES.menu=()=>`<div class=row style="margin-bottom:10px"><h3 style="margin:0">Quản lý thực đơn</h3><button class="p addbtn" onclick="mForm()"><i class="fa-solid fa-plus"></i> Thêm món mới</button></div><div class=sc><table><tr><th>Ảnh</th><th>Món</th><th>Danh mục</th><th>Giá</th><th>Trạng thái</th><th></th></tr>${S.menu.slice(pg('menu',S.menu.length,10),pg('menu',S.menu.length,10)+10).map(m=>{const c=m.st=='out'?'color:var(--bad)':m.st=='hide'?'color:var(--mut)':'';return`<tr style="${c}"><td>${m.img?`<img src="${imgSrc(m.img)}" style="width:48px;height:48px;object-fit:cover;border-radius:6px;${m.st=='hide'?'filter:grayscale(1)':''}">`:'—'}</td><td>${esc(m.name)}<br><small>${m.id}</small></td><td>${esc(m.cat)}</td><td>${money(m.price)}</td><td><select style="${c}" onchange="S.menu.find(x=>x.id=='${m.id}').st=this.value;save();render()"><option value=on ${m.st=='on'?'selected':''}>Đang bán</option><option value=out ${m.st=='out'?'selected':''}>Tạm hết</option><option value=hide ${m.st=='hide'?'selected':''}>Ngừng kinh doanh</option></select></td><td><button onclick="editM('${m.id}')">Sửa</button> <button class=x onclick="delM('${m.id}')">Xóa</button></td></tr>`}).join('')||'<tr><td colspan=6 class=mut>Chưa có món nào. Bấm "+ Thêm món mới" để bắt đầu.</td></tr>'}</table></div>${pager('menu',S.menu.length,10)}<p class=mut>Món đã có giao dịch được chuyển sang ngừng kinh doanh thay vì xóa cứng.</p>`;


PAGES.menu=()=>{const q=norm(mfl.q),F=S.menu.filter(m=>(!q||norm(m.name).includes(q))&&(!mfl.c||m.cat==mfl.c)&&(!mfl.s||m.st==mfl.s)),cs=hpSortCategories([...new Set([...CATS,...S.menu.map(m=>m.cat).filter(Boolean)])]),act2=!!(q||mfl.c||mfl.s),o=pg('menu',F.length,10);
return`<div class=row style="margin-bottom:10px"><h3 style="margin:0">Quản lý thực đơn</h3><button class="p addbtn" onclick="mForm()"><i class="fa-solid fa-plus"></i> Thêm món mới</button></div>
<div class=tb><input id=msq placeholder="Tìm theo tên món..." value="${esc(mfl.q)}" oninput="mfl.q=this.value;PG.menu=0;render();refocus('msq')"><select onchange="mfl.c=this.value;PG.menu=0;render()"><option value="">Tất cả danh mục</option>${cs.map(c=>`<option ${mfl.c==c?'selected':''}>${esc(c)}</option>`).join('')}</select><select onchange="mfl.s=this.value;PG.menu=0;render()"><option value="">Tất cả trạng thái</option><option value=on ${mfl.s=='on'?'selected':''}>Đang bán</option><option value=out ${mfl.s=='out'?'selected':''}>Tạm hết</option><option value=hide ${mfl.s=='hide'?'selected':''}>Ngừng kinh doanh</option></select><button ${act2?'':'disabled'} onclick="mfl={q:'',c:'',s:''};PG.menu=0;render()">Xóa bộ lọc</button><span class=tag>${F.length}/${S.menu.length} món</span></div>
<div class=sc><table><tr><th>Ảnh</th><th>Món</th><th>Danh mục</th><th>Giá</th><th>Trạng thái</th><th></th></tr>${F.slice(o,o+10).map(m=>{const c=m.st=='out'?'color:var(--bad)':m.st=='hide'?'color:var(--mut)':'';return`<tr style="${c}"><td>${m.img?`<img src="${imgSrc(m.img)}" style="width:48px;height:48px;object-fit:cover;border-radius:6px;${m.st=='hide'?'filter:grayscale(1)':''}">`:'—'}</td><td>${esc(m.name)}<br><small>${m.id}</small></td><td>${esc(m.cat)}</td><td>${money(m.price)}</td><td><select style="${c}" onchange="S.menu.find(x=>x.id=='${m.id}').st=this.value;save();render()"><option value=on ${m.st=='on'?'selected':''}>Đang bán</option><option value=out ${m.st=='out'?'selected':''}>Tạm hết</option><option value=hide ${m.st=='hide'?'selected':''}>Ngừng kinh doanh</option></select></td><td><button onclick="editM('${m.id}')">Sửa</button> <button class=x onclick="delM('${m.id}')">Xóa</button></td></tr>`}).join('')||`<tr><td colspan=6 class=mut>${act2?'Không có món nào phù hợp bộ lọc.':'Chưa có món nào. Bấm "+ Thêm món mới" để bắt đầu.'}</td></tr>`}</table></div>${pager('menu',F.length,10)}<p class=mut>Món đã có giao dịch được chuyển sang ngừng kinh doanh thay vì xóa cứng.</p>`};


PAGES.menu=()=>{const q=norm(mfl.q),F=S.menu.filter(m=>(!q||norm(m.name).includes(q))&&(!mfl.c||m.cat==mfl.c)&&(!mfl.s||m.st==mfl.s)),cs=hpSortCategories([...new Set([...CATS,...S.menu.map(m=>m.cat).filter(Boolean)])]),act2=!!(q||mfl.c||mfl.s),o=pg('menu',F.length,10),SB={on:['sb','Đang bán'],out:['sbout','Tạm hết'],hide:['sbhide','Ngừng kinh doanh']};
return`<div class=row style="margin-bottom:10px"><div><h3 style="margin:0">Quản lý thực đơn</h3><div class=v2-sub>Thêm, sửa, sắp xếp thực đơn nhà hàng</div></div><button class="p addbtn" onclick="mForm()"><i class="fa-solid fa-plus"></i> Thêm món</button></div>
<details class="rp-fbox m-fbox"${(devType()!='phone'||mFb)?' open':''} ontoggle="if(devType()=='phone')mFb=this.open"><summary class=rp-fsum><span class=rp-fi><i class="fa-solid fa-filter"></i></span><span>Bộ lọc</span><i class="fa-solid fa-chevron-up rp-fch"></i></summary><div class="tb mtb m-fbody"><input id=msq placeholder="Tìm theo tên món..." value="${esc(mfl.q)}" oninput="mfl.q=this.value;PG.menu=0;render();refocus('msq')"><select onchange="mfl.c=this.value;PG.menu=0;render()"><option value="">Tất cả danh mục</option>${cs.map(c=>`<option ${mfl.c==c?'selected':''}>${esc(c)}</option>`).join('')}</select><select onchange="mfl.s=this.value;PG.menu=0;render()"><option value="">Tất cả trạng thái</option><option value=on ${mfl.s=='on'?'selected':''}>Đang bán</option><option value=out ${mfl.s=='out'?'selected':''}>Tạm hết</option><option value=hide ${mfl.s=='hide'?'selected':''}>Ngừng kinh doanh</option></select><span class=mtb-clr><button ${act2?'':'disabled'} onclick="mfl={q:'',c:'',s:''};PG.menu=0;render()">Xóa lọc</button></span><span class=tag>${F.length}/${S.menu.length} món</span></div></details>
<div class="rc" style="padding:0;overflow:hidden"><div class=sc><table><tr><th>Ảnh</th><th>Món</th><th>Danh mục</th><th>Giá</th><th>Trạng thái</th><th>Thao tác</th></tr>${F.slice(o,o+10).map(m=>{const c=m.st=='out'?'color:var(--bad)':m.st=='hide'?'color:var(--mut)':'',b=SB[m.st]||SB.on;return`<tr><td>${m.img?`<img src="${imgSrc(m.img)}" style="width:48px;height:48px;object-fit:cover;border-radius:6px;${m.st=='hide'?'filter:grayscale(1)':''}">`:'—'}</td><td style="${c}">${esc(m.name)}<br class=mcode><small class=mcode>${m.id}</small></td><td>${esc(m.cat)}</td><td>${money(m.price)}</td><td style="white-space:nowrap"><span class=${b[0]}><i></i>${b[1]}</span><button class="sw ${m.st=='on'?'on':''}" title="Bật/tắt nhanh: Đang bán / Tạm hết" aria-label="Bật/tắt nhanh" onclick="qt('${m.id}')"><i></i></button></td><td style="white-space:nowrap"><button class=ib title="Sửa món" aria-label="Sửa món" onclick="editM('${m.id}')"><i class="fa-solid fa-pen-to-square"></i></button> <button class="ib x" title="Xóa món" aria-label="Xóa món" onclick="delM('${m.id}')"><i class="fa-solid fa-trash-can"></i></button></td></tr>`}).join('')||`<tr><td colspan=6 class=mut>${act2?'Không có món nào phù hợp bộ lọc.':'Chưa có món nào. Bấm "+ Thêm món mới" để bắt đầu.'}</td></tr>`}</table></div>${pgFoot('menu',F.length,10,'món')}</div><p class=mut>Công tắt bật/tắt nhanh giữa Đang bán và Tạm hết. Để Ngừng kinh doanh, dùng nút Sửa. Món đã có giao dịch không bị xóa cứng.</p>`};/* Public homepage styles are initialized once by legacy-runtime.js. */
