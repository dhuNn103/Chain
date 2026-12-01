/* Shared application state, constants, and functions not yet screen-owned. Extracted without changing statement order. */


function safeImageUrl(value) {
  if (typeof value !== 'string' || !value || value.length > 12 * 1024 * 1024) return '';
  if (value !== value.trim() || /[\u0000-\u0020\u007f\"'<>\\`()]/.test(value)) return '';
  if (/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/i.test(value)) return value;
  if (value.startsWith('/') && !value.startsWith('//') && !value.split('/').includes('..')) return value;
  try {
    const parsed = new URL(value, location.href);
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && parsed.hostname && !parsed.username && !parsed.password ? parsed.href : '';
  } catch (_) { return ''; }
}
function imgSrc(value) { return esc(safeImageUrl(value)); }
function imageCss(value) { const safe = safeImageUrl(value); return safe ? `url('${safe}')` : 'none'; }
// Original application bundle extracted without changing its code.
const $=s=>document.querySelector(s),esc=s=>s==null?'':String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),money=n=>Math.round(n).toLocaleString('vi-VN')+'đ',tm=t=>new Date(t).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'});


const K='nh_v1',R={admin:'Admin',manager:'Quản lý',waiter:'Nhân viên phục vụ',kitchen:'Nhân viên bếp'},IS={wait:'Chờ chế biến',cook:'Đang chế biến',done:'Đã hoàn thành',served:'Đã phục vụ',cancel:'Đã hủy'},TS={free:'Trống',busy:'Có khách',clean:'Đang dọn'};


/* 4 Loại Bàn Chuẩn Hóa Hệ Thống: Bàn tiêu chuẩn, Phòng VIP riêng, Khu vực ngoài trời, Đặt tiệc sự kiện */
const TABLE_TYPES = {
  standard: { id: 'standard', name: 'Bàn tiêu chuẩn', short: 'Tiêu chuẩn', icon: 'fa-chair', color: '#1e40af', bg: '#eff6ff', border: '#bfdbfe' },
  vip: { id: 'vip', name: 'Phòng VIP riêng', short: 'Phòng VIP', icon: 'fa-crown', color: '#b45309', bg: '#fffbeb', border: '#fde68a' },
  outdoor: { id: 'outdoor', name: 'Khu vực ngoài trời', short: 'Ngoài trời', icon: 'fa-tree', color: '#15803d', bg: '#f0fdf4', border: '#bbf7d0' },
  event: { id: 'event', name: 'Đặt tiệc, sự kiện', short: 'Tiệc sự kiện', icon: 'fa-champagne-glasses', color: '#7e22ce', bg: '#faf5ff', border: '#e9d5ff' }
};



function getTableType(t) {
  const raw = (t && (t.type || t.cat || t.space)) || '';
  const s = String(raw).toLowerCase().trim();
  if (s === 'vip' || s.includes('vip') || s.includes('riêng')) return 'vip';
  if (s === 'outdoor' || s.includes('ngoài trời') || s.includes('sân vườn') || s.includes('outdoor')) return 'outdoor';
  if (s === 'event' || s.includes('tiệc') || s.includes('sự kiện') || s.includes('event')) return 'event';
  if (s === 'standard' || s.includes('tiêu chuẩn') || s.includes('bàn chung')) return 'standard';
  if (t && t.id) {
    const id = Number(t.id);
    if (id <= 8) return 'standard';
    if (id <= 12) return 'outdoor';
    if (id <= 16) return 'vip';
    return 'event';
  }
  return 'standard';
}



function getTableTypeInfo(t) {
  const type = getTableType(t);
  return TABLE_TYPES[type] || TABLE_TYPES.standard;
}



function mapSpaceToTableType(space) {
  return getTableType({ type: space });
}


const G=[['TỔNG QUAN',['overview','pos','book','report','home']],['VẬN HÀNH NHÀ HÀNG',['menu','qr','kds','waiter']],['QUẢN TRỊ',['attendance','set']]];


const NAV={overview:['fa-gauge-high Tổng quan','admin,manager'],pos:['fa-table-cells-large Bàn & POS','admin,manager,waiter'],book:['fa-calendar-check Quản lý đặt bàn','admin,manager,waiter'],report:['fa-chart-column Báo cáo doanh thu','admin,manager'],home:['fa-house-chimney Trang chủ giới thiệu','admin,manager,waiter,kitchen'],menu:['fa-book-open Quản lý thực đơn','admin,manager'],qr:['fa-qrcode Quản lý mã QR bàn','admin,manager'],kds:['fa-kitchen-set Màn hình bếp KDS','admin,manager,kitchen'],waiter:['fa-mobile-screen-button Ứng dụng phục vụ','admin,manager,waiter'],set:['fa-gear Cài đặt hệ thống','admin'],attendance:['fa-users Quản lý nhân viên','admin,manager,waiter,kitchen']};


function seed(){const m=[['Phở bò',55000,'Món chính','Bếp nóng'],['Bún chả',50000,'Món chính','Bếp nóng'],['Cơm rang',45000,'Món chính','Bếp nóng'],['Gỏi cuốn',35000,'Khai vị','Bếp lạnh'],['Nem rán',40000,'Khai vị','Bếp nóng'],['Cà phê sữa',30000,'Đồ uống','Quầy bar'],['Trà đá',5000,'Đồ uống','Quầy bar'],['Nước cam',35000,'Đồ uống','Quầy bar'],['Chè',25000,'Tráng miệng','Bếp lạnh']];
const u=(n,x,p,r)=>({name:n,u:x,p:'',role:r,st:'active',t:Date.now()});
return{users:[u('Quản trị viên','admin','','admin'),u('Nguyễn Quản Lý','quanly','','manager'),u('Trần Phục Vụ','phucvu','','waiter'),u('Lê Bếp','bep','','kitchen')],tables:[
  ...[1,2,3,4,5,6,7,8].map(i=>({id:i,name:'B'+i,st:'free',type:'standard'})),
  ...[1,2,3,4].map(i=>({id:8+i,name:'B'+i,st:'free',type:'outdoor'})),
  ...[1,2,3,4].map(i=>({id:12+i,name:'B'+i,st:'free',type:'vip'})),
  ...[1,2,3,4].map(i=>({id:16+i,name:'B'+i,st:'free',type:'event'}))
],menu:m.map((x,i)=>({id:'M'+(i+1),name:x[0],price:x[1],cat:x[2],area:x[3],st:'on'})),orders:[],inv:[],shift:null,shifts:[],cfg:{name:'Hương Vị Việt',slogan:'Tinh Hoa Ẩm Thực Việt',phone:'0123 456 789',addr:'Số 123 Nguyễn Văn Cừ, Long Biên, Hà Nội',email:'info@huongviviet.vn',open:'08:00',close:'22:00',vat:8,svc:5,qrAuto:false,late:10,sndOrder:true,sndDone:true},seq:1,fails:{}}}


let S;

try{S=JSON.parse(localStorage.getItem(K))}catch(e){}

if(!S)S=seed();


let me=null,page='home',cur=null,cart=[],rp='all',last=Date.now();

const QR=(location.hash.match(/qr=?(\d+)/)||[])[1];


function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}


const modal=h=>{const m=$('#modal'),w=m.classList.contains('on'),s=m.firstChild?m.firstChild.scrollTop:0;m.innerHTML='<div>'+h+'</div>';m.classList.add('on');if(w)m.firstChild.scrollTop=s},closeM=()=>$('#modal').classList.remove('on'),can=(...r)=>me&&r.includes(me.role);


const act=o=>o.items.filter(i=>i.st!='cancel'),live=o=>o.pay!='paid'&&act(o).length>0,tOrders=t=>S.orders.filter(o=>o.table==t&&live(o)),sum=o=>act(o).reduce((s,i)=>s+i.price*i.qty,0),tTotal=t=>tOrders(t).reduce((s,o)=>s+sum(o),0);


function ost(o){if(o.status=='pending')return'Chờ xác nhận';const a=act(o);if(!a.length)return'Đã hủy';if(a.every(i=>i.st=='served'))return'Hoàn thành';if(a.some(i=>i.st=='wait'||i.st=='cook'))return'Đang xử lý';return'Đã xác nhận'}


addEventListener('storage',e=>{if(e.key==K&&e.newValue){S=JSON.parse(e.newValue);render();if($('#modal').classList.contains('on')&&cur&&me)drawT()}});


/* ---------- Khung ---------- */
function render(){const a=$('#app');if(QR){document.body.classList.remove('home-page');document.body.classList.remove('has-preview');document.body.classList.remove('hp-menu-opened');a.innerHTML=qrView();return}if(!me || page === 'home'){if(typeof closeHpEditor==='function')closeHpEditor();document.body.classList.add('home-page');document.body.classList.toggle('has-preview', !!me && page === 'home');document.body.classList.toggle('hp-menu-opened', !!hpNavOpen);if(typeof hpSubPage!=='undefined'&&hpSubPage==='fullmenu'&&typeof hpFullMenuView==='function'){a.innerHTML=hpFullMenuView(!!me&&page==='home');if(typeof hpSyncHdrHeight==='function')setTimeout(hpSyncHdrHeight,0);if(typeof hpInitFooterSocialAnimation==='function')setTimeout(hpInitFooterSocialAnimation,110);if(typeof hpInitFullMenuScrollspy==='function')setTimeout(hpInitFullMenuScrollspy,60);if(typeof hpFullMenuSelectedCat!=='undefined'&&hpFullMenuSelectedCat&&hpFullMenuSelectedCat!=='all'&&typeof hpScrollToCategory==='function'){setTimeout(()=>hpScrollToCategory(hpFullMenuSelectedCat),100);}}else if(typeof hpSubPage!=='undefined'&&hpSubPage==='about'&&typeof hpAboutUsView==='function'){a.innerHTML=hpAboutUsView(!!me&&page==='home');if(typeof hpSyncHdrHeight==='function')setTimeout(hpSyncHdrHeight,0);if(typeof hpInitStatsCounters==='function')setTimeout(hpInitStatsCounters,50);if(typeof hpInitQuoteTypewriter==='function')setTimeout(hpInitQuoteTypewriter,60);if(typeof hpInitAboutUsStoryAnimation==='function')setTimeout(hpInitAboutUsStoryAnimation,70);if(typeof hpInitAboutUsPillarsAnimation==='function')setTimeout(hpInitAboutUsPillarsAnimation,80);if(typeof hpInitFooterSocialAnimation==='function')setTimeout(hpInitFooterSocialAnimation,110);}else if(typeof hpSubPage!=='undefined'&&hpSubPage==='membership'&&typeof hpMembershipView==='function'){a.innerHTML=hpMembershipView(!!me&&page==='home');if(typeof hpSyncHdrHeight==='function')setTimeout(hpSyncHdrHeight,0);if(typeof hpInitFooterSocialAnimation==='function')setTimeout(hpInitFooterSocialAnimation,110);}else if(typeof hpSubPage!=='undefined'&&hpSubPage==='promotions'&&typeof hpPromotionsView==='function'){a.innerHTML=hpPromotionsView(!!me&&page==='home');if(typeof hpSyncHdrHeight==='function')setTimeout(hpSyncHdrHeight,0);if(typeof hpInitFooterSocialAnimation==='function')setTimeout(hpInitFooterSocialAnimation,110);}else if(typeof hpSubPage!=='undefined'&&hpSubPage==='recruitment'&&typeof hpRecruitmentView==='function'){a.innerHTML=hpRecruitmentView(!!me&&page==='home');if(typeof hpSyncHdrHeight==='function')setTimeout(hpSyncHdrHeight,0);if(typeof hpInitFooterSocialAnimation==='function')setTimeout(hpInitFooterSocialAnimation,110);}else{a.innerHTML=homeView(!!me && page === 'home');if(typeof hpSyncHdrHeight==='function')setTimeout(hpSyncHdrHeight,0);if(typeof hpSliderInit==='function')setTimeout(hpSliderInit,30);if(typeof hpInitScrollspy==='function')setTimeout(hpInitScrollspy,60);if(typeof hpInitAboutAnimation==='function')setTimeout(hpInitAboutAnimation,70);if(typeof hpInitServicesAnimation==='function')setTimeout(hpInitServicesAnimation,80);if(typeof hpInitFeaturedAnimation==='function')setTimeout(hpInitFeaturedAnimation,90);if(typeof hpUpdateDepositNotice==='function')setTimeout(hpUpdateDepositNotice,100);if(typeof hpInitFooterSocialAnimation==='function')setTimeout(hpInitFooterSocialAnimation,110);}return}
document.body.classList.remove('home-page');
document.body.classList.remove('has-preview');
document.body.classList.remove('hp-menu-opened');
try{if(me&&page&&page!=='home'){localStorage.setItem('nh_in_admin','1');localStorage.setItem('nh_admin_page',page)}}catch(_){}
a.innerHTML=`<aside><a class=cb onclick="togCol()" title="Thu gọn / mở rộng menu"><span class=ic><i class="fa-solid fa-bars"></i></span></a>${G.map(([g,ks])=>{const v=ks.filter(k=>NAV[k][1].includes(me.role));return v.length?`<h5>${g}</h5>`+v.map(k=>`<a class="${k==page?'on':''}" onclick="page='${k}';try{if('${k}'==='home'){localStorage.removeItem('nh_in_admin')}else{localStorage.setItem('nh_in_admin','1');localStorage.setItem('nh_admin_page','${k}')}}catch(_){};rpFb=false;mFb=false;qrFb=false;staffFb=false;bankAddFb=false;logFb=false;render()">${ic(NAV[k][0])}${bdg(k)}</a>`).join(''):''}).join('')}<h5>&nbsp;</h5><div class=ub><div class=ur><span class=av><i class="fa-solid fa-user"></i></span><span class=tx>${esc(me.name)}</span></div><button class=lob onclick="logout()" title="Đăng xuất" aria-label="Đăng xuất"><i class="fa-solid fa-right-from-bracket"></i> <span class=tx>Đăng xuất</span></button></div></aside><main>${PAGES[page]()}</main>`;
if(page=='qr')drawQR();if(page=='home'&&typeof hpSliderInit==='function')setTimeout(hpSliderInit,30);if(page=='home'&&typeof hpInitAboutAnimation==='function')setTimeout(hpInitAboutAnimation,70);if(page=='home'&&typeof hpInitServicesAnimation==='function')setTimeout(hpInitServicesAnimation,80);if(page=='home'&&typeof hpInitFeaturedAnimation==='function')setTimeout(hpInitFeaturedAnimation,90);if(page=='home'&&typeof hpInitFooterSocialAnimation==='function')setTimeout(hpInitFooterSocialAnimation,110)}


function shiftBar(){return S.shift?`<div class=box>Ca mở bởi <b>${esc(S.shift.by)}</b> lúc ${tm(S.shift.t)} · quỹ đầu ca ${money(S.shift.cash)} <button onclick="closeShift()">Đóng ca</button></div>`:`<div class=box class=err>Chưa mở ca. <button class=p onclick="openShift()">Mở ca</button></div>`}


function openShift(){const c=prompt('Tiền mặt đầu ca (VNĐ):','500000');if(c===null||isNaN(+c)||+c<0)return alert('Tiền đầu ca không được là số âm.');S.shift={id:'CA'+S.seq++,by:me.name,t:Date.now(),cash:+c};save();render()}


function closeShift(){const s=S.shift,cashIn=S.inv.filter(i=>i.shift==s.id).reduce((x,i)=>x+(Number(i.cashPaid!=null?i.cashPaid:(i.method==='cash'?i.tot:0))||0),0),exp=s.cash+cashIn,c=prompt(`Kiểm đếm tiền cuối ca.\nTiền theo hệ thống: ${money(exp)}\nNhập tiền thực tế:`,exp);if(c===null||isNaN(+c)||+c<0)return alert('Số tiền thực tế không được là số âm.');const d=+c-exp;let why='';if(d)why=prompt('Chênh lệch '+money(d)+'. Nhập lý do:')||'';S.shifts.push({...s,end:Date.now(),exp,real:+c,diff:d,why,n:S.inv.filter(i=>i.shift==s.id).length});S.shift=null;save();alert('Đã đóng ca. Chênh lệch: '+money(d));render()}


/* ---------- QR ---------- */
const qurl=id=>base()+'#qr'+id;


function copyCsv(){const r=['Hóa đơn,Thời gian,Bàn,Thu ngân,Phương thức,Giảm giá,VAT,Phí dịch vụ,Tổng',...S.inv.map(i=>[i.id,new Date(i.t).toLocaleString('vi-VN'),i.table,i.by,i.method,i.dv,i.vat,i.sv,i.tot].join(','))].join('\n');try{navigator.clipboard.writeText(r);alert('Đã sao chép CSV, dán vào Excel để dùng.')}catch(e){prompt('Sao chép CSV:',r)}}


function addU(){const n=$('#sn').value.trim(),u=$('#su').value.trim(),p=$('#sp').value;if(!n||!u)return alert('Nhập họ tên và tên đăng nhập.');if(S.users.some(x=>x.u==u))return alert('Tên đăng nhập đã tồn tại.');if(!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(p))return alert('Mật khẩu chưa đạt: tối thiểu 8 ký tự, đủ chữ hoa, chữ thường, số, ký tự đặc biệt.');S.users.push({name:n,u,p,role:$('#sr').value,st:'active',t:Date.now()});save();render()}


function saveCfg(){S.cfg={name:$('#cn').value||'Nhà hàng',vat:Math.max(0,Math.min(100,+$('#cv').value||0)),svc:Math.max(0,Math.min(100,+$('#cs2').value||0)),late:Math.max(1,+$('#cl').value||10),qrAuto:$('#ca').checked};save();render();alert('Đã lưu cài đặt.')}


/* ===== Bổ sung: ca & đối soát, nhật ký, thực đơn có ảnh, logo, ngân hàng, in bill ===== */
let tmpImg='';

const BK={970436:'Vietcombank',970415:'VietinBank',970418:'BIDV',970405:'Agribank',970407:'Techcombank',970422:'MB Bank',970416:'ACB',970432:'VPBank',970423:'TPBank',970403:'Sacombank'},tn=id=>(S.tables.find(t=>t.id==id)||{name:'?'}).name;


function logo(){return S.cfg.logo?`<img src="${imgSrc(S.cfg.logo)}" style="height:44px;display:block;margin-bottom:6px">`:''}


function img(m){return m.img?`<img src="${imgSrc(m.img)}" loading="lazy" decoding="async" style="width:100%;height:60px;object-fit:cover;border-radius:6px"><br>`:''}


function rz(f,t,m,cb){
  if(!f)return;
  const allowed=['image/png','image/jpeg','image/webp'];
  if(!allowed.includes(String(f.type||'').toLowerCase())){if(typeof toast==='function')toast('Chỉ chấp nhận ảnh PNG, JPG hoặc WEBP. SVG và định dạng khác đã bị chặn.','err');else alert('Chỉ chấp nhận ảnh PNG, JPG hoặc WEBP.');return}
  if(f.size>5*1024*1024){if(typeof toast==='function')toast('Ảnh tải lên tối đa 5MB.','err');else alert('Ảnh tải lên tối đa 5MB.');return}
  const r=new FileReader();
  r.onerror=()=>{if(typeof toast==='function')toast('Không thể đọc tệp ảnh.','err')};
  r.onload=()=>{const i=new Image();i.onerror=()=>{if(typeof toast==='function')toast('Tệp ảnh không hợp lệ.','err')};i.onload=()=>{const k=Math.min(1,m/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.width*k));c.height=Math.max(1,Math.round(i.height*k));const ctx=c.getContext('2d');if(!ctx)return;if(t==='image/jpeg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height)}ctx.drawImage(i,0,0,c.width,c.height);cb(c.toDataURL(t,.82))};i.src=r.result};
  r.readAsDataURL(f)
}


function pick(el){rz(el.files[0],'image/jpeg',320,d=>tmpImg=d)}


function logA(a,d){if(a!=='Đăng xuất'&&typeof toast==='function')toast(a+(d?' · '+d:''),'ok',3000)}


function wrap(n,f,pre){const o=window[n];window[n]=function(...a){const b=JSON.stringify(S);if(pre)f(...a);const r=o.apply(this,a);if(!pre&&JSON.stringify(S)!==b)try{f(...a)}catch(e){}return r}}


NAV.shift=['fa-cash-register Ca & đối soát','admin,manager,waiter'];

NAV.log=['fa-clock-rotate-left Nhật ký thao tác','admin,manager'];

G[0][1].splice(1,0,'shift');

G[2][1].push('log');


/* Ca & đối soát */
function shiftBar(){return `<div class=box>${S.shift?`Ca đang được mở | <b>${esc(S.shift.by)}</b> | ${tm(S.shift.t)}`:'<span class=err>Chưa mở ca.</span>'} <button class=p onclick="page='shift';render()">Ca & đối soát</button></div>`}


function openShift(){const c=+$('#oc').value;if(isNaN(c)||c<0)return alert('Tiền đầu ca không được là số âm.');S.shift={id:'CA'+S.seq++,by:me.name,t:Date.now(),cash:c};save();render()}


function closeShift(){const s=S.shift,iv=S.inv.filter(i=>i.shift==s.id),exp=(Number(s.cash)||0)+iv.reduce((x,i)=>x+(Number(i.cashPaid!=null?i.cashPaid:(i.method==='cash'?i.tot:0))||0),0),r=$('#rc').value;if(r===''||isNaN(+r)||+r<0)return alert('Số tiền thực đếm không được là số âm.');const d=+r-exp,why=$('#rw').value.trim();if(d&&!why)return alert('Có chênh lệch, vui lòng nhập lý do.');S.shifts.push({...s,end:Date.now(),exp,real:+r,diff:d,why,n:iv.length,ap:false});S.shift=null;save();render()}


function apprShift(id){S.shifts.find(s=>s.id==id).ap=me.name;save();render()}


function saveCfg(){S.cfg={...S.cfg,name:$('#cn').value||'Nhà hàng',addr:$('#cd').value,phone:$('#cp').value,tax:$('#ct').value,msg:$('#cm').value,base:$('#cb').value.trim(),vat:+$('#cv').value,svc:+$('#cs2').value,late:+$('#cl').value||10,qrAuto:$('#ca').checked};save();render();alert('Đã lưu cài đặt.')}


function setLogo(el){
  if (!el.files || !el.files[0]) return;
  const f = el.files[0];
  const applyLogo = (data) => {
    S.cfg.logo = data;
    save();
    render();
    const cont = document.getElementById('hp-ed-tab-content');
    if (cont && typeof renderHpEditorTabPanes === 'function') cont.innerHTML = renderHpEditorTabPanes();
    toast('Đã cập nhật logo nhà hàng thành công!', 'ok');
  };
  const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
  if (!allowedTypes.includes(f.type)) {
    toast('Chỉ chấp nhận ảnh PNG, JPG hoặc WEBP. SVG đã bị chặn vì lý do bảo mật.', 'err');
    el.value = '';
    return;
  }
  // Re-encode raster images to PNG before storing the logo.
  rz(f, 'image/png', 400, applyLogo);
}


let bankAddFb=false;


function addBank(){const a=$('#ba').value.trim(),h=$('#bh').value.trim().toUpperCase();if(!/^\d{6,19}$/.test(a)||!h)return alert('Nhập số tài khoản (6-19 chữ số) và tên chủ tài khoản.');const b=S.cfg.banks=S.cfg.banks||[];b.push({bin:$('#bb').value,acc:a,holder:h,def:!b.length});bankAddFb=false;save();render()}


function editBank(i){const b=S.cfg.banks[i],a=prompt('Số tài khoản:',b.acc);if(a===null)return;if(!/^\d{6,19}$/.test(a))return alert('Số tài khoản không hợp lệ.');const h=prompt('Tên chủ tài khoản:',b.holder);if(!h)return;b.acc=a;b.holder=h.toUpperCase();save();render()}


function delBank(i){if(!confirm('Xóa liên kết ngân hàng này?'))return;const b=S.cfg.banks;b.splice(i,1);if(b.length&&!b.some(x=>x.def))b[0].def=true;save();render()}


function defBank(i){S.cfg.banks.forEach((b,j)=>b.def=j==i);save();render()}


/* VietQR + thanh toán chuyển khoản */
function crc(s){let c=65535;for(const ch of s){c^=ch.charCodeAt(0)<<8;for(let i=0;i<8;i++)c=c&32768?((c<<1)^4129)&65535:(c<<1)&65535}return c.toString(16).toUpperCase().padStart(4,'0')}


const tl=(i,v)=>i+String(v.length).padStart(2,'0')+v;


function vietqr(b,amt,note){const m=tl('00','A000000727')+tl('01',tl('00',b.bin)+tl('01',b.acc))+tl('02','QRIBFTTA');const s=tl('00','01')+tl('01','12')+tl('38',m)+tl('53','704')+tl('54',String(Math.round(amt)))+tl('58','VN')+tl('62',tl('08',note))+'6304';return s+crc(s)}


const defB=()=>(S.cfg.banks||[]).find(b=>b.def)||(S.cfg.banks||[])[0];


{const o=upd;window.upd=function(){o();const m=$('#pm').value,e=$('#bq');if(!e)return;e.innerHTML='';if(m!='transfer'&&m!='mixed')return;const b=defB();if(!b){e.innerHTML='<p class=err>Chưa liên kết ngân hàng. Vào Cài đặt hệ thống để thêm.</p>';return}const c=calc(),amt=m=='transfer'?c.tot:c.tot-(+$('#cs').value||0);if(amt<=0||!window.QRCode)return;e.innerHTML=`<p>Khách quét mã để chuyển <b>${money(amt)}</b><br>${BK[b.bin]} · ${esc(b.acc)} · ${esc(b.holder)}</p><div id=bqc style="background:#fff;padding:8px;display:inline-block"></div>`;new QRCode($('#bqc'),{text:vietqr(b,amt,('Thanh toan ban '+tn(cur)).replace(/[^A-Za-z0-9 ]/g,'')),width:170,height:170})}}


/* In bill */
function showBill(id){const v=S.inv.find(x=>x.id==id),c=S.cfg,M={cash:'Tiền mặt',transfer:'Chuyển khoản',card:'Thẻ',mixed:'Hỗn hợp'},r=(a,b)=>`<div class=row style="padding:1px 0"><span>${a}</span><span>${b}</span></div>`;
modal(`<div style="font-family:monospace;font-size:13px;background:#fff;color:#000;padding:12px;max-width:300px;margin:auto"><div style="text-align:center">${c.logo?`<img src="${imgSrc(c.logo)}" height=50><br>`:''}<b>${esc(c.name)}</b><br>${esc(c.addr||'')}<br>${esc(c.phone||'')}${c.tax?'<br>MST: '+esc(c.tax):''}<hr><b>HÓA ĐƠN THANH TOÁN</b><br>${v.id} · ${new Date(v.t).toLocaleString('vi-VN')}<br>Bàn ${esc(v.table)} · Thu ngân: ${esc(v.by)}</div><hr>${v.items.map(i=>r(esc(i.name)+' ×'+i.qty,money(i.price*i.qty))).join('')}<hr>${r('Tạm tính',money(v.sub))}${v.dv?r('Giảm giá','-'+money(v.dv)):''}${r('VAT '+S.cfg.vat+'%',money(v.vat))}${r('Phí dịch vụ '+S.cfg.svc+'%',money(v.sv))}<hr><b>${r('TỔNG THANH TOÁN',money(v.tot))}</b>${r('Hình thức',M[v.method])}<hr><div style="text-align:center">${esc(c.msg??'Cảm ơn quý khách, hẹn gặp lại!')}</div></div><div class="row np" style="margin-top:10px"><button onclick="closeM()">Đóng</button><button class=p onclick="prn()">In bill</button></div>`)}


function prn(){document.body.classList.add('pb');print();setTimeout(()=>document.body.classList.remove('pb'),800)}


/* Ghi nhật ký */
{const o=login;window.login=function(){const w=me;o();if(me&&!w)logA('Đăng nhập',R[me.role])}}


wrap('logout',()=>logA('Đăng xuất'),1);


const nm=(o,i)=>{try{return S.orders.find(x=>x.id==o).items.find(x=>x.id==i).name}catch(e){return i}};


wrap('send',()=>logA('Gửi món đến bếp','Bàn '+tn(cur)));

wrap('qSend',()=>logA('Khách gửi order QR','Bàn '+tn(QR)));


wrap('cancelI',(o,i)=>logA('Hủy món',nm(o,i)+' · đơn '+o));

wrap('confirmO',id=>logA('Xác nhận đơn',id));


wrap('serve',(o,i)=>logA('Đã phục vụ',nm(o,i)));

wrap('kds',(o,i)=>logA('Bếp cập nhật món',nm(o,i)));


wrap('moveT',()=>logA('Chuyển bàn','Từ bàn '+tn(cur)));

wrap('mergeT',()=>logA('Gộp bàn','Vào bàn '+tn(cur)));

wrap('cleaned',()=>logA('Dọn bàn xong',tn(cur)));


wrap('pay',()=>{const v=S.inv[S.inv.length-1];logA('Thanh toán',v.id+' · '+money(v.tot));showBill(v.id)});


wrap('addM',()=>logA('Thêm món',S.menu[S.menu.length-1].name));

wrap('saveM',id=>logA('Sửa món',id));

wrap('delM',id=>logA('Xóa / ngừng bán món',id));


wrap('addU',()=>logA('Tạo tài khoản',S.users[S.users.length-1].u));

wrap('setU',(i,s)=>logA('Đổi trạng thái tài khoản',S.users[i].u+' → '+s));


wrap('saveCfg',()=>logA('Cập nhật cài đặt'));

wrap('addTable',()=>logA('Thêm bàn',S.tables[S.tables.length-1].name));


wrap('openShift',()=>logA('Mở ca',S.shift.id+' · quỹ '+money(S.shift.cash)));

wrap('closeShift',()=>{const s=S.shifts[S.shifts.length-1];logA('Đóng ca',s.id+' · chênh lệch '+money(s.diff))});

wrap('apprShift',id=>logA('Duyệt ca',id));


['addBank','editBank','delBank','defBank'].forEach(n=>wrap(n,()=>logA('Cập nhật liên kết ngân hàng')));


/* ===== Bổ sung v3: thông báo, quản lý bàn, danh mục, thống kê nhật ký, mật khẩu ===== */
document.head.insertAdjacentHTML('beforeend','<style>#ts{position:fixed;top:calc(14px + env(safe-area-inset-top,0px));right:14px;z-index:999999!important;display:flex;flex-direction:column;gap:8px;max-width:380px;pointer-events:none}.ti{pointer-events:auto;background:var(--card);color:var(--fg);border:1px solid var(--bd);border-left:4px solid var(--pri);border-radius:8px;padding:10px 14px;box-shadow:0 4px 16px rgba(0,0,0,0.18);cursor:pointer;display:flex;align-items:center;gap:10px;font-size:14px;line-height:1.4;animation:tiSlide .2s cubic-bezier(0.16,1,0.3,1)}@keyframes tiSlide{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}.ti.err{border-left-color:var(--bad)}.ti.warn{border-left-color:var(--w)}.ti.ok{border-left-color:var(--ok)}.ti i{font-size:16px;flex-shrink:0}.ti.ok i{color:var(--ok)}.ti.err i{color:var(--bad)}.ti.warn i{color:var(--w)}.t.off{opacity:.45;border-style:dashed}</style>');


document.body.insertAdjacentHTML('beforeend','<div id=ts></div>');


function toast(m,t,ms){const d=document.createElement('div');d.className='ti '+(t||'ok');d.innerHTML='<i class="fa-solid '+({err:'fa-circle-exclamation',warn:'fa-triangle-exclamation'}[t]||'fa-circle-check')+'"></i> '+esc(m);d.onclick=()=>d.remove();$('#ts').appendChild(d);setTimeout(()=>d.remove(),ms||4000)}


window.alert=m=>toast(String(m),/không|chưa|Nhập|Cần|Vui lòng|phải|đợi|đã tồn tại|Chỉ/.test(m)?'err':'ok');


let prevS=JSON.parse(JSON.stringify(S));


function save(){const j=JSON.stringify(S);try{localStorage.setItem(K,j)}catch(e){}prevS=JSON.parse(j)}


function logA(a,d){if(a!='Đăng xuất'&&typeof toast==='function')toast(a+(d?' · '+d:''),'ok',3000)}


/* Hệ thống âm thanh thông báo Web Audio API */
let sndCtx=null;


function getSndCtx(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;if(!sndCtx)sndCtx=new AC();if(sndCtx.state==='suspended')sndCtx.resume().catch(()=>{});return sndCtx}catch(_){return null}}


['click','touchstart','keydown'].forEach(e=>window.addEventListener(e,()=>{if(sndCtx&&sndCtx.state==='suspended')sndCtx.resume().catch(()=>{})},{passive:true}));


function playChime(notes){try{const ctx=getSndCtx();if(!ctx)return;const now=ctx.currentTime;notes.forEach(([f,s,d])=>{const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.setValueAtTime(f,now+s);gain.gain.setValueAtTime(0.0001,now+s);gain.gain.exponentialRampToValueAtTime(0.3,now+s+0.02);gain.gain.exponentialRampToValueAtTime(0.0001,now+s+d);osc.connect(gain);gain.connect(ctx.destination);osc.start(now+s);osc.stop(now+s+d+0.05)})}catch(_){}}


function playSoundOrder(){if(S&&S.cfg&&S.cfg.sndOrder===false)return;playChime([[523.25,0,0.35],[659.25,0.12,0.35],[783.99,0.24,0.45]])}


function playSoundDone(){if(S&&S.cfg&&S.cfg.sndDone===false)return;playChime([[880,0,0.3],[1174.66,0.15,0.45]])}


/* Sự kiện từ tab/thiết bị khác: đơn mới, món đã xong */
function diffNotify(){if(me){const po={},pid=new Set((prevS.orders||[]).map(o=>o.id));(prevS.orders||[]).forEach(o=>(o.items||[]).forEach(i=>po[i.id]=i.st));let newOrd=false,doneDish=false;(S.orders||[]).forEach(o=>{if(!pid.has(o.id)){if(o.src&&o.src.startsWith('Khách')&&can('admin','manager','waiter')){toast('Đơn QR mới '+o.id+' · bàn '+tn(o.table)+(o.status=='pending'?' (chờ xác nhận)':''),'warn',8000);newOrd=true}else if(can('admin','manager','kitchen','waiter')){toast('Đơn mới '+o.id+' · bàn '+tn(o.table),'warn');newOrd=true}}(o.items||[]).forEach(i=>{if((po[i.id]=='cook'||po[i.id]=='wait')&&i.st=='done'&&can('admin','manager','waiter')){toast('Món '+i.name+' (bàn '+tn(o.table)+') đã xong, mang ra bàn','ok',8000);doneDish=true}})});if(newOrd)playSoundOrder();if(doneDish)playSoundDone()}prevS=JSON.parse(JSON.stringify(S))}


addEventListener('storage',e=>{if(e.key==K)diffNotify()});


const lateN=new Set();

setInterval(()=>{if(!me||!can('admin','manager','kitchen'))return;S.orders.filter(o=>live(o)&&o.status!='pending'&&!lateN.has(o.id)&&act(o).some(i=>i.st=='wait'||i.st=='cook')&&Date.now()-o.t>S.cfg.late*6e4).forEach(o=>{lateN.add(o.id);toast('Đơn '+o.id+' (bàn '+tn(o.table)+') chờ quá '+S.cfg.late+' phút','err',9000)})},30000);


wrap('addTable',()=>logA('Thêm bàn + QR',S.tables[S.tables.length-1].name));

wrap('togT',id=>logA('Bật/tắt bàn và QR',tn(id)));

wrap('renT',id=>logA('Đổi tên bàn',tn(id)));


{const o=delT;window.delT=function(id){const n=tn(id),c=S.tables.length;o(id);if(S.tables.length<c)logA('Xóa bàn + QR',n)}}


{const o=qrView;window.qrView=()=>{const t=S.tables.find(x=>x.id==QR);return t&&t.off?'<div class="box login">Bàn này tạm ngừng phục vụ. Vui lòng liên hệ nhân viên.</div>':o()}}


/* Thực đơn: bỏ khu chế biến, danh mục dạng dropdown */
const CATS=['Khai vị','Món chính','Món nướng & Lẩu','Món phụ','Tráng miệng','Đồ uống','Khác'],catSel=(id,v)=>{const cl=(typeof hpSortCategories==='function')?hpSortCategories([...new Set([...CATS,...((S&&S.menu)||[]).map(m=>m.cat).filter(Boolean)])]):CATS;return `<select id=${id}>${cl.map(c=>`<option ${c==v?'selected':''}>${esc(c)}</option>`).join('')}</select>`};


/* Nhật ký: thống kê theo ngày / tháng */
let lg={f:'',t:'',m:''};

const fd=d=>d.split('-').reverse().join('/');


/* Nhân viên: hiển thị mật khẩu */
function togPw(i){const e=$('#pw'+i),s=e.dataset.s;e.textContent=s?'••••••••':S.users[i].p;e.dataset.s=s?'':'1'}


/* ===== Bổ sung v4: hộp thoại nội bộ, phân trang nhật ký, lọc báo cáo ===== */
document.body.insertAdjacentHTML('beforeend','<div id=dlg style="position:fixed;inset:0;background:rgba(0,0,0,0.65);display:none;align-items:center;justify-content:center;z-index:999999!important;padding:20px 14px;overflow-y:auto;backdrop-filter:blur(4px)"></div>');


let dcb=null;


function dlg(h, customWidth){const d=$('#dlg');const w=customWidth||'min(850px, 96vw)';d.innerHTML='<div class=box style="width:'+w+';max-width:100%;margin:auto;max-height:90vh;overflow-y:auto;box-shadow:0 16px 40px rgba(0,0,0,0.35);border-radius:14px">'+h+'</div>';d.style.display='flex'}


function dx(){$('#dlg').style.display='none'}


function ask(m,cb){dcb=cb;dlg(`<p>${esc(m)}</p><div class=row><button onclick="dx()">Hủy</button><button class=p onclick="dx();dcb()">Đồng ý</button></div>`, '460px')}


function inp(m,v,cb){dcb=cb;dlg(`<p>${esc(m)}</p><input id=dv value="${esc(v)}" style="width:100%"><div class=row style="margin-top:8px"><button onclick="dx()">Hủy</button><button class=p onclick="var x=$('#dv').value;dx();dcb(x)">Lưu</button></div>`, '460px')}


function editBank(i){const b=S.cfg.banks[i];inp('Số tài khoản:',b.acc,a=>{if(!/^[0-9]{6,19}$/.test(a))return alert('Số tài khoản không hợp lệ.');inp('Tên chủ tài khoản:',b.holder,h=>{if(!h.trim())return;b.acc=a;b.holder=h.trim().toUpperCase();save();render();logA('Sửa liên kết ngân hàng',BK[b.bin])})})}


function delBank(i){ask('Xóa liên kết ngân hàng này?',()=>{const b=S.cfg.banks;b.splice(i,1);if(b.length&&!b.some(x=>x.def))b[0].def=true;save();render();logA('Xóa liên kết ngân hàng')})}


/* Nhật ký: tối đa 10 dòng / trang */
lg={f:'',t:'',m:'',p:0};


/* Báo cáo: lọc theo danh mục và giá */
let rf={c:'',a:'',b:''};

const catOf=n=>(S.menu.find(x=>x.name==n)||{}).cat||'Khác';


/* ===== Bổ sung v5: gọi món theo danh mục, tăng/giảm số lượng ===== */
let mcat='';


/* ===== Bổ sung v6: giao diện theo thiết bị, ứng dụng phục vụ, tìm kiếm, bán chạy, hết nguyên liệu ===== */
document.head.insertAdjacentHTML('beforeend','<style>.wg{display:grid;gap:12px;grid-template-columns:repeat(3,1fr)}[data-dev=desktop] #app,[data-dev=tablet] #app{flex-direction:row}[data-dev=tablet] .wg{grid-template-columns:1fr 1fr}[data-dev=tablet] aside{width:176px;position:sticky;top:0;height:100vh;overflow:auto}[data-dev=tablet] .pos{grid-template-columns:1fr 1.5fr}[data-dev=tablet] .stats{grid-template-columns:repeat(4,1fr)}[data-dev=tablet] .tabs{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}[data-dev=tablet] button,[data-dev=tablet] select,[data-dev=tablet] input,[data-dev=phone] button,[data-dev=phone] select,[data-dev=phone] input{min-height:42px}[data-dev=phone] input,[data-dev=phone] select{font-size:16px}[data-dev=phone] .wg,[data-dev=phone] .pos{grid-template-columns:1fr}[data-dev=phone] #app{flex-direction:column;padding-bottom:72px}[data-dev=phone] aside{position:fixed;left:0;right:0;bottom:0;width:auto;z-index:8;display:flex;gap:4px;overflow-x:auto;padding:6px 6px calc(6px + env(safe-area-inset-bottom,0px));border-right:0;border-top:1px solid var(--bd)}[data-dev=phone] aside>:not(a){display:none}[data-dev=phone] aside a{flex:none;white-space:nowrap;padding:9px 12px}[data-dev=phone] main{padding:10px}[data-dev=phone] .stats{grid-template-columns:1fr 1fr}[data-dev=phone] .tabs{grid-template-columns:repeat(2,1fr)}[data-dev=phone] #modal{padding:10px;align-items:center;justify-content:center}[data-dev=phone] #modal>div{width:min(560px,calc(100vw - 20px));max-width:100%;max-height:75vh;max-height:75dvh;border-radius:16px;margin:auto}[data-dev=phone] .menu{grid-template-columns:repeat(2,1fr)}</style>');


function devType(){
  const ua=String(navigator.userAgent||'');
  const width=Math.max(1,Number(window.innerWidth||document.documentElement.clientWidth||1));
  const phoneUA=/(iPhone|iPod|Windows Phone|Android.*Mobile)/i.test(ua);
  const tabletUA=/(iPad|Tablet)/i.test(ua)||(/Android/i.test(ua)&&!/Mobile/i.test(ua))||(navigator.platform==='MacIntel'&&Number(navigator.maxTouchPoints)>1);
  // Device identity takes precedence for phones; tablet UA switches to desktop at laptop-class widths.
  if(phoneUA)return'phone';
  if(tabletUA)return width>=1100?'desktop':'tablet';
  if(width<=767)return'phone';
  if(width<=1023)return'tablet';
  return'desktop';
}


const setDev=()=>document.documentElement.dataset.dev=devType();

setDev();

addEventListener('resize',setDev);

addEventListener('orientationchange',setDev);


const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase();


let mq='',wq='';


function refocus(id){const e=$('#'+id);if(e){e.focus();const n=e.value.length;e.setSelectionRange(n,n)}}


{const o=diffNotify;window.diffNotify=()=>{if(me)S.menu.forEach(m=>{const p=prevS.menu.find(x=>x.id==m.id);if(p&&p.st!='out'&&m.st=='out'&&can('admin','manager','waiter'))toast(m.name+' đã hết nguyên liệu, chuyển Tạm hết','err',9000)});o()}}


/* ===== Bổ sung v7: ẩn/hiện menu điều hướng ===== */
document.head.insertAdjacentHTML('beforeend','<style>#nv{display:none;position:fixed;z-index:7;top:calc(8px + env(safe-area-inset-top,0px));left:8px;box-shadow:0 2px 8px #0003}body.in.nh #nv{display:block}body.nh aside{display:none!important}body.nh main{padding-top:56px}[data-dev=phone] body.nh #app{padding-bottom:0}@media print{#nv{display:none!important}}</style>');


document.body.insertAdjacentHTML('beforeend','<button id=nv class=p onclick="togNav()"><i class="fa-solid fa-bars"></i> Menu</button>');


let nh=false;

try{nh=localStorage.getItem('nh_nav')=='1'}catch(e){}

document.body.classList.toggle('nh',nh);


function togNav(){nh=!nh;document.body.classList.toggle('nh',nh);try{localStorage.setItem('nh_nav',nh?'1':'0')}catch(e){}}


{const o=render;window.render=function(){o();document.body.classList.toggle('in',!!me&&!QR)}}


/* ===== Bổ sung v8: thu gọn menu chỉ còn icon ===== */
document.head.insertAdjacentHTML('beforeend','<style>aside a.cb{border-bottom:1px solid var(--bd);border-radius:0}body.col aside{width:64px!important;padding:12px 6px}body.col aside .tx,body.col aside b,body.col aside .mut,body.col aside h5{display:none}body.col aside a{text-align:center;padding:10px 0;font-size:20px}body.col aside img{height:32px!important;margin:0 auto 6px}[data-dev=phone] body.col aside a{padding:9px 14px}</style>');


function ic(s){const i=s.indexOf(' '),t=s.slice(i+1);return`<span class=ic title="${esc(t)}">${s.startsWith('fa-')?`<i class="fa-solid ${s.slice(0,i)}"></i>`:s.slice(0,i)}</span><span class=tx> ${esc(t)}</span>`}


let colp=false;

try{colp=localStorage.getItem('nh_col')=='1'}catch(e){}

document.body.classList.toggle('col',colp);


function togCol(){colp=!colp;document.body.classList.toggle('col',colp);try{localStorage.setItem('nh_col',colp?'1':'0')}catch(e){}}


/* ===== Bổ sung v9: ghim menu, phân trang thực đơn và QR ===== */
document.head.insertAdjacentHTML('beforeend','<style>html:not([data-dev=phone]) #app{display:flex!important;flex-direction:row!important}html:not([data-dev=phone]) aside{width:250px!important;position:sticky!important;top:0!important;height:100vh!important;height:100dvh!important;min-height:100vh!important;max-height:100vh!important;overflow-y:auto!important;overflow-x:hidden!important;align-self:flex-start!important;flex:none!important;box-sizing:border-box!important;background:var(--card)!important;border-right:1px solid var(--bd)!important}html:not([data-dev=phone]) body.col aside{width:64px!important}</style>');


const PG={menu:0,qr:0,book:0};


function pg(k,n,sz){const pc=Math.max(1,Math.ceil(n/sz));PG[k]=Math.max(0,Math.min(PG[k]||0,pc-1));return PG[k]*sz}


function pager(k,n,sz){const pc=Math.max(1,Math.ceil(n/sz)),p=PG[k]||0;return`<div class=row style="margin-top:8px"><button ${p<=0?'disabled':''} onclick="PG.${k}--;render()"><i class="fa-solid fa-angle-left"></i> Trước</button><span>Trang ${p+1}/${pc} · ${n} mục</span><button ${p>=pc-1?'disabled':''} onclick="PG.${k}++;render()">Sau <i class="fa-solid fa-angle-right"></i></button></div>`}


let _posRzTimer=null;

addEventListener('resize',()=>{clearTimeout(_posRzTimer);_posRzTimer=setTimeout(()=>{if(me&&(page=='qr'||page=='pos'))render()},120)},{passive:true});


/* ===== Bổ sung v10: form đăng nhập, cài đặt chia 1/2 ===== */
document.head.insertAdjacentHTML('beforeend','<style>.login img{margin-left:auto!important;margin-right:auto!important}.login .pw{display:flex;gap:6px;align-items:stretch;margin:4px 0}.login .pw input{margin:0;flex:1;min-width:0}.login .pw button{flex:none;display:flex;align-items:center;justify-content:center}.sg{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}.sg .box{margin:0;min-width:0}.sg .row{flex-wrap:wrap}.sg input,.sg select{min-width:0}[data-dev=phone] .sg{grid-template-columns:1fr}</style>');


document.head.insertAdjacentHTML('beforeend','<style>.sg .row.bk{flex-wrap:nowrap;gap:6px;align-items:stretch}.bk input{flex:1;min-width:0;width:0}.bk select{flex:none;max-width:40%}.bk button{flex:none}</style>');


function base(){return (S.cfg.base||location.origin+'/').replace(/#.*$/,'')}


addEventListener('hashchange', () => {
  if (location.hash && location.hash.match(/^#qr=?\d+/i)) {
    location.reload();
  }
});


/* ===== Bổ sung v11: huy hiệu số đơn trên menu Sơ đồ bàn & POS ===== */
document.head.insertAdjacentHTML('beforeend','<style>aside a{position:relative}.bdg{display:inline-block;min-width:20px;padding:0 6px;margin-left:6px;border-radius:10px;color:#fff;font-size:12px;line-height:20px;text-align:center;font-weight:600}body.col .bdg{position:absolute;top:2px;right:4px;margin:0;font-size:11px;line-height:16px;min-width:16px;padding:0 4px}</style>');


function bdg(k){
  if(k=='book'){
    const L=(S.reservations||[]).filter(r=>r.status==='pending');
    return L.length?`<span class=bdg style="background:var(--bad)" title="${L.length} yêu cầu đặt bàn mới">${L.length}</span>`:'';
  }
  if(k!='pos')return'';
  const L=S.orders.filter(live),n=L.length,pe=L.filter(o=>o.status=='pending').length;
  return n?`<span class=bdg style="background:${pe?'var(--bad)':'var(--w)'}" title="${n} đơn đang xử lý${pe?', '+pe+' chờ xác nhận':''}">${n}</span>`:''
}


/* ===== Bổ sung v12: giao diện Ca & đối soát mới ===== */
document.head.insertAdjacentHTML('beforeend','<style>.cs-card{background:var(--card);border:1px solid var(--bd);border-radius:16px;padding:16px}.cs-h{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.chip,.chip2{border:1px solid var(--bd);border-radius:8px;padding:2px 10px;font-size:13px;background:var(--bg)}.chip2{background:color-mix(in srgb,var(--w) 14%,var(--card));font-weight:600}.cs-sub{margin:8px 0 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}.sep{width:1px;height:18px;background:var(--bd)}.cs-g{display:grid;grid-template-columns:1fr 1.1fr;gap:18px}.cs-l{display:flex;flex-direction:column;gap:14px;padding-right:18px;border-right:1px solid var(--bd)}.cs-sum{background:color-mix(in srgb,var(--w) 12%,var(--card));border:1px solid color-mix(in srgb,var(--w) 30%,var(--bd));border-radius:12px;padding:12px}.cs-sum h4,.cs-l h4{margin:0 0 6px;font-size:14px}.cs-2{display:flex;gap:30px;flex-wrap:wrap}.big{display:block;font-size:20px}.big2{display:block;font-size:19px;margin-top:4px}.cs-r{display:flex;flex-direction:column;gap:8px}.mi{position:relative}.mi input{width:100%;padding-right:40px}.mi span{position:absolute;right:12px;top:50%;transform:translateY(-50%);opacity:.6}.cs-r textarea{width:100%;min-height:90px;border:1px solid var(--bd);border-radius:8px;background:var(--card);color:var(--fg);font:inherit;padding:8px 11px;resize:vertical}.cs-btn{padding:12px;font-weight:700;letter-spacing:.3px;border-radius:10px}.pill,.pillw,.pillm,.pillb{display:inline-block;padding:2px 10px;border-radius:12px;font-size:12px;font-weight:600;background:color-mix(in srgb,var(--pri) 18%,var(--card));color:var(--pri)}.pillw{background:color-mix(in srgb,var(--w) 18%,var(--card));color:var(--w)}.pillm{background:var(--bg);color:var(--mut)}.pillb{background:color-mix(in srgb,var(--bad) 16%,var(--card));color:var(--bad)}.cs-t{font-size:13px}.cs-t th{font-weight:600;vertical-align:bottom}.cs-pg{display:flex;gap:6px;justify-content:flex-end;align-items:center;padding:10px}[data-dev=phone] .cs-g{grid-template-columns:1fr}[data-dev=phone] .cs-l{border-right:0;padding-right:0}</style>');


PG.shift=0;

let csv={id:null,rc:'',rw:''};


function dfb(v,ex){if(v===''||v==null)return['pillm','Chưa nhập'];const d=+v-ex;return[d==0?'pill':d>0?'pillw':'pillb',d==0?'Cân đối':(d>0?'Thừa ':'Thiếu ')+money(Math.abs(d))]}


function csDiff(){const i=$('#rc'),b=$('#rb');csv.rc=i.value;const r=dfb(i.value,+i.dataset.exp);b.className=r[0];b.textContent=r[1]}


/* ===== Bổ sung v13: thêm/sửa món bằng modal, kéo-thả ảnh có xem trước ===== */
document.head.insertAdjacentHTML('beforeend','<style>.addbtn{padding:10px 18px;font-weight:700;border-radius:10px;box-shadow:0 2px 8px #0003}.mf{display:grid;grid-template-columns:1fr 1fr;gap:16px}.mf label{display:block;font-size:13px;font-weight:600;margin:8px 0 3px}.mf input,.mf select{width:100%}.dz{border:2px dashed var(--bd);border-radius:14px;min-height:230px;display:flex;align-items:center;justify-content:center;text-align:center;cursor:pointer;padding:10px;background:var(--card);transition:.15s;overflow:hidden}.dz:hover,.dz.on{border-color:var(--pri);background:color-mix(in srgb,var(--pri) 8%,var(--card))}.dzi{width:100%;height:190px;object-fit:cover;border-radius:10px;display:block}.dzb{margin-top:8px;display:flex;gap:6px;justify-content:center}[data-dev=phone] .mf{grid-template-columns:1fr}</style>');


function dzSet(f){if(!f)return;if(!/^image\//.test(f.type))return alert('Chỉ chấp nhận tệp hình ảnh.');if(f.size>5e6)return alert('Ảnh tối đa 5MB.');rz(f,'image/jpeg',480,d=>{tmpImg=d;dzDraw()})}


function dzDraw(){const e=$('#dzp');if(!e)return;e.innerHTML=tmpImg?`<img src="${imgSrc(tmpImg)}" class=dzi><div class=dzb><button onclick="event.stopPropagation();$('#mf').click()">Đổi ảnh</button><button class=x onclick="event.stopPropagation();tmpImg='';dzDraw()">Xóa ảnh</button></div>`:`<div style="font-size:38px"><i class="fa-solid fa-cloud-arrow-up"></i></div><b>Kéo & thả ảnh vào đây</b><div class=tag>hoặc bấm để chọn ảnh (JPG, PNG, tối đa 5MB)</div>`}


function dzOver(e){e.preventDefault();$('#dz').classList.add('on')}


function dzLeave(){$('#dz').classList.remove('on')}


function dzDrop(e){e.preventDefault();dzLeave();dzSet(e.dataTransfer.files[0])}




/* ===== UI Kit: Modal Nhập Danh Mục Mới (New Category Modal) ===== */
let _prevMenuCategory = 'Khai vị';



window.openNewCategoryModal = openNewCategoryModal;


window.closeNewCategoryModal = closeNewCategoryModal;


window.pickCategoryChip = pickCategoryChip;


window.confirmNewCategory = confirmNewCategory;



if (!window._uikitCatModalKeyListener) {
  window._uikitCatModalKeyListener = true;
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const catModal = document.getElementById('uikit-cat-modal');
      if (catModal && catModal.classList.contains('active')) {
        e.stopPropagation();
        closeNewCategoryModal();
      }
    }
  });
}


/* ===== Bổ sung v14: thanh công cụ tìm kiếm / lọc thực đơn ===== */
document.head.insertAdjacentHTML('beforeend','<style>.tb{display:flex;gap:8px;flex-wrap:wrap;align-items:center;background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:10px;margin-bottom:10px}.tb input{flex:1;min-width:180px}</style>');


let mfl={q:'',c:'',s:''},mFb=false;


/* ===== Bổ sung v15: sidebar gọn, huy hiệu trạng thái, công tắt, nút icon ===== */
document.head.insertAdjacentHTML('beforeend','<style>aside a.lo{display:none}[data-dev=phone] aside a.lo{display:block}[data-dev=desktop] aside,[data-dev=tablet] aside{display:flex;flex-direction:column}.ub{margin-top:auto;padding-top:12px;border-top:1px solid var(--bd)}.ur{display:flex;align-items:center;gap:10px;margin-bottom:10px;font-size:14px}.av{width:34px;height:34px;border-radius:50%;background:color-mix(in srgb,var(--mut) 25%,var(--card));display:inline-flex;align-items:center;justify-content:center;flex:none}.lob{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;border:1px solid var(--bd);background:transparent;border-radius:10px;padding:9px}body.col .ur{justify-content:center}body.col .lob{padding:9px 0}.sb,.sbout,.sbhide{display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:12px;font-size:12px;font-weight:600;white-space:nowrap;background:color-mix(in srgb,#6f8f6b 18%,var(--card));color:var(--pri)}.sb i,.sbout i,.sbhide i{width:7px;height:7px;border-radius:50%;background:currentColor}.sbout{background:color-mix(in srgb,#b08d4c 24%,var(--card));color:var(--w)}.sbhide{background:var(--bg);color:var(--mut);border:1px solid var(--bd)}button.sw{position:relative;width:44px!important;min-width:44px!important;max-width:44px!important;height:24px!important;min-height:24px!important;max-height:24px!important;padding:0;border:0;border-radius:12px;background:var(--bd);vertical-align:middle;margin-left:8px;cursor:pointer;flex:0 0 44px!important;flex-shrink:0!important;box-sizing:border-box!important}button.sw i{position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:#fff;transition:.18s;box-shadow:0 1px 3px rgba(0,0,0,.25)}button.sw.on{background:var(--pri)}button.sw.on i{left:22px}button.ib{width:34px;height:34px;min-height:0;padding:0;display:inline-flex;align-items:center;justify-content:center}</style>');


/* ===== Bổ sung v16: Font Awesome, giao diện sáng/tối trong Cài đặt ===== */
document.head.insertAdjacentHTML('beforeend',`<style>aside .ic{display:inline-block;width:1.4em;text-align:center}#msq,#ms,#wqi{padding-left:34px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'%3E%3Cpath fill='%23888' d='M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z'/%3E%3C/svg%3E") no-repeat 11px center/14px}.ti i{margin-right:4px}</style>`);


let thm='auto';

try{thm=localStorage.getItem('nh_theme')||'auto'}catch(e){}


function applyTheme(){const r=document.documentElement;if(thm=='auto')delete r.dataset.theme;else r.dataset.theme=thm}


applyTheme();


function setTheme(t){thm=t;try{localStorage.setItem('nh_theme',t)}catch(e){}applyTheme();render()}


/* ===== Bổ sung v17: giao diện Cài đặt hệ thống mới ===== */
document.head.insertAdjacentHTML('beforeend','<style>.cg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px;align-items:start}.cg>div{min-width:0;max-width:100%;width:100%;box-sizing:border-box}.cg .box{margin:0 0 16px;padding:16px;border-radius:12px;min-width:0;max-width:100%;box-sizing:border-box}.ph{font-size:22px;font-weight:600;margin:0 0 12px}.st{font-size:18px;font-weight:700;margin:0 0 12px}.fr{display:flex;gap:14px;align-items:center;margin:9px 0;flex-wrap:wrap}.fp{display:flex;gap:8px;align-items:center;flex:1;min-width:230px}.fp>label{white-space:nowrap}.fp>input{flex:1;min-width:0}.lg{display:flex;gap:10px;align-items:center;margin-left:auto}.bi{display:flex;justify-content:space-between;align-items:center;gap:8px;border:1px solid var(--bd);border-radius:10px;padding:10px 12px;margin-bottom:8px;background:var(--bg)}.ia{display:flex;gap:6px;flex:none}.ba{background:color-mix(in srgb,var(--w) 10%,var(--card));border:1px solid var(--bd);border-radius:12px;padding:12px;margin-top:10px}.br{display:flex;gap:8px;margin:8px 0}.br select{flex:none;max-width:42%}.br input{flex:1;min-width:0}.hp-banner-items-list{display:flex;flex-direction:column;gap:8px;min-width:0;max-width:100%;box-sizing:border-box}#sec-banner-admin,.hp-bitem-card{min-width:0;max-width:100%;box-sizing:border-box}[data-dev=phone] .cg{grid-template-columns:1fr}</style>');


function saveCfg(){const v=id=>{const el=$('#'+id);return el?el.value.trim():null};const vat=Math.max(0,Math.min(100,+v('cv')||0)),svc=Math.max(0,Math.min(100,+v('cs2')||0)),late=Math.max(1,Math.round(+v('cl')||10));const getFld=(id,curKey)=>{const val=v(id);return val!==null?val:(S.cfg[curKey]||'')};const descVal=v('cs_desc');const desc=descVal!==null?descVal:(S.cfg.desc||S.cfg.heroDesc||S.cfg.storyDesc||'');const fbInp=v('cs_socialFb');const fbSave=(fbInp!==null)?(fbInp?(fbInp.startsWith('http')?fbInp:'https://facebook.com/'+fbInp.replace(/^facebook\.com\/?/i,'')):'') : (S.cfg.socialFb||'');const zaloInp=v('cs_socialZalo');const zaloSave=(zaloInp!==null)?(zaloInp?(zaloInp.startsWith('http')?zaloInp:'https://zalo.me/'+zaloInp.replace(/^zalo\.me\/?/i,'')):'') : (S.cfg.socialZalo||'');const curSmtp=(S.cfg&&S.cfg.smtp)||{};const smtpEn=$('#cs_smtp_en')?$('#cs_smtp_en').checked:!!curSmtp.enabled;const smtpPortVal=v('cs_smtp_port');const smtpPort=smtpPortVal?(parseInt(smtpPortVal,10)||465):(curSmtp.port||465);const smtpPassVal=v('cs_smtp_pass');const smtp={enabled:smtpEn,host:getFld('cs_smtp_host','host')||curSmtp.host||'smtp.gmail.com',port:smtpPort,secure:smtpPort===465,user:getFld('cs_smtp_user','user')||curSmtp.user||'',pass:(smtpPassVal!==null&&smtpPassVal!=='')?smtpPassVal:(curSmtp.pass||''),fromName:getFld('cs_smtp_from','fromName')||curSmtp.fromName||S.cfg.name||'Hương Vị Việt',adminEmail:getFld('cs_smtp_admin','adminEmail')||curSmtp.adminEmail||getFld('ce','email')||S.cfg.email||'',notifyNewsletter:$('#cs_smtp_nn')?$('#cs_smtp_nn').checked:(curSmtp.notifyNewsletter!==false),notifyReservation:$('#cs_smtp_nr')?$('#cs_smtp_nr').checked:(curSmtp.notifyReservation!==false)};S.cfg={...S.cfg,name:(v('cn')!==null?v('cn'):S.cfg.name)||'Nhà hàng',phone:getFld('cp','phone'),email:getFld('ce','email'),addr:getFld('cd','addr'),msg:getFld('cm','msg'),tax:getFld('ct','tax'),vat,svc,late,base:getFld('cb','base'),qrAuto:$('#ca')?$('#ca').checked:!!S.cfg.qrAuto,open:getFld('co','open')||'08:00',close:getFld('cc','close')||'23:00',sndOrder:S.cfg.sndOrder!==false,sndDone:S.cfg.sndDone!==false,slogan:getFld('cs_slogan','slogan'),desc:desc,heroDesc:desc,storyDesc:desc,socialFb:fbSave,socialZalo:zaloSave,banners:Array.isArray(S.cfg.banners)?S.cfg.banners:[],smtp};save();render();alert('Đã lưu cài đặt.')}


/* ===== Bổ sung v18: Báo cáo doanh thu kiểu dashboard ===== */
document.head.insertAdjacentHTML('beforeend','<style>.rp-kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px 20px;align-items:end;padding:14px 18px;margin-bottom:14px}.rp-kpi div{font-size:12px;color:var(--mut)}.rp-kpi b{display:block;font-size:19px;color:var(--fg);font-weight:700;margin-top:2px}.rd1{display:grid;grid-template-columns:1.5fr 1fr;gap:14px;margin-bottom:14px}.rd2{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin-bottom:14px}.rc{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:16px 18px;min-width:0}.rc h4{font-size:17px;font-weight:600;margin:0}.rhd{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;border-bottom:1px solid var(--bd);padding-bottom:10px;margin-bottom:12px}.rsub{font-size:12px;color:var(--mut);margin:4px 0 0}.seg{display:inline-flex;border:1px solid var(--bd);border-radius:8px;overflow:hidden;flex:none}.seg button{border:0;border-radius:0;padding:5px 12px;min-height:0;background:var(--card)}.seg button.on{background:var(--fg);color:var(--bg)}.hb{display:grid;grid-template-columns:minmax(80px,1.1fr) 2fr 72px 44px;gap:10px;align-items:center;font-size:13px;margin:9px 0}.hb .tk{height:8px;border-radius:4px;background:color-mix(in srgb,var(--bd) 60%,transparent);overflow:hidden}.fl{height:100%;border-radius:4px}.vv{text-align:right;font-weight:600}.pc{text-align:right;color:var(--mut);font-size:12px}.fn{display:grid;grid-template-columns:118px 1fr 40px 52px;gap:10px;align-items:center;font-size:13px;margin:12px 0}.fn .tk{height:22px;border-radius:3px;background:color-mix(in srgb,var(--bd) 50%,transparent);overflow:hidden}.fn .fl{border-radius:3px}.fn .vv{font-weight:700}.dn{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.dl{flex:1;min-width:150px}.dl div{display:grid;grid-template-columns:14px 1fr auto 40px;gap:8px;align-items:center;font-size:13px;margin:9px 0}.dl i{width:10px;height:10px;border-radius:50%}.dl b{font-weight:600}.dl em{font-style:normal;color:var(--mut);text-align:right}@media(max-width:1000px){.rd1{grid-template-columns:1fr}.rd2{grid-template-columns:1fr 1fr}.rd2>:last-child{grid-column:1/-1}}@media(max-width:640px){.rd2{grid-template-columns:1fr}}</style>');


let dbv={g:'d',dm:'p'};

rp='m';


const RPD={d:864e5,w:6048e5,m:2592e6,all:1e15},PMT={cash:'Tiền mặt',transfer:'Chuyển khoản',card:'Thẻ',mixed:'Hỗn hợp'},PAL=['#1f3350','#b08d4c','#6f8f6b','#5b7f9b','#d9c9a3','#a0793e','#7d6a8f','#c08a6b'];


const nice=(x,d)=>{if(!(x>0))return d;const p=Math.pow(10,Math.floor(Math.log10(x))),f=x/p;return(f<=1?1:f<=2?2:f<=5?5:10)*p};


const fmtTr=v=>v>=1e6?(v/1e6).toLocaleString('vi-VN',{maximumFractionDigits:1})+' tr':v>=1e3?Math.round(v/1e3)+'k':String(Math.round(v));


/* ===== Bổ sung v19: báo cáo dùng Arial, giá không âm ===== */
document.head.insertAdjacentHTML('beforeend','<style>.rp-wrap,.rp-wrap :not(i){font-family:"Noto Sans", system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif!important}</style>');


/* ===== Bổ sung v21: khung chi tiết hóa đơn có tìm kiếm và phân trang ===== */
document.head.insertAdjacentHTML('beforeend',`<style>.hdq{width:280px;max-width:100%}#hdq{padding-left:34px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'%3E%3Cpath fill='%23888' d='M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z'/%3E%3C/svg%3E") no-repeat 11px center/14px}.hdf{display:flex;justify-content:flex-end;align-items:center;gap:14px;flex-wrap:wrap;padding:12px 16px;border-top:1px solid var(--bd);font-size:13px;color:var(--mut)}.pgs{display:inline-flex;gap:8px}.pgb{width:40px;height:40px;min-height:0;padding:0;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;border:1px solid var(--bd);background:var(--card);color:var(--fg)}.pgb:disabled{opacity:.35;cursor:default}</style>`);


let hdq='';


/* ===== Bổ sung v22: In / PDF báo cáo và phân trang thực đơn ===== */
document.head.insertAdjacentHTML('beforeend',`<style>#rpt-print{display:none}@media print{body>*:not(#rpt-print){display:none!important}#rpt-print{display:block!important;position:static;background:#fff;color:#111;padding:0;font-family:"Noto Sans", system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif;--fg:#111;--mut:#555;--card:#fff;--bg:#fff;--bd:#cfcfcf;--pri:#1f3350;--w:#b08d4c}#rpt-print *{font-family:"Noto Sans", system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif!important;color:#111}#rpt-print h2{margin:0 0 4px;font-size:20px}#rpt-print h4{break-after:avoid;margin:14px 0 6px;font-size:14px}#rpt-print .pr-k{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:10px 0}#rpt-print .pr-k div{border:1px solid #cfcfcf;border-radius:6px;padding:8px;font-size:11px}#rpt-print .pr-k b{display:block;font-size:15px;margin-top:3px}#rpt-print table{width:100%;border-collapse:collapse;font-size:10px}#rpt-print td,#rpt-print th{border-bottom:1px solid #ddd;padding:4px;text-align:left}#rpt-print .hb,#rpt-print .fn,#rpt-print .dn{break-inside:avoid}}</style>`);


/* ===== Bổ sung v23: In thực đơn và In mã QR ===== */
document.head.insertAdjacentHTML('beforeend',`<style>#prn{display:none}@media print{body>*:not(#prn){display:none!important}#prn{display:block!important;position:static;background:#fff;color:#111;padding:0;font-family:"Noto Sans", system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif;--fg:#111;--mut:#555;--card:#fff;--bg:#fff;--bd:#cfcfcf;--pri:#1f3350;--w:#b08d4c}#prn *{font-family:"Noto Sans", system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif!important;color:#111}#prn h2{margin:0 0 4px;font-size:20px}#prn table{width:100%;border-collapse:collapse;font-size:11px}#prn td,#prn th{border-bottom:1px solid #ddd;padding:5px;text-align:left;vertical-align:middle}#prn tr{break-inside:avoid}#prn .pm-img{width:44px;height:44px;object-fit:cover;border-radius:4px}#prn .qp-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}#prn .qp-card{border:1px solid #bbb;border-radius:8px;padding:10px;text-align:center;break-inside:avoid}#prn .qp-card b{display:block;font-size:15px;margin-bottom:6px}#prn .qp-card small{display:block;font-size:10px;margin-top:6px}#prn .qp-qr{display:flex;justify-content:center;min-height:130px}}</style>`);


const PRN_ST={on:'Đang bán',out:'Tạm hết',hide:'Ngừng kinh doanh'};


function prnGo(html,after){let b=document.getElementById('prn');if(!b){b=document.createElement('div');b.id='prn';document.body.appendChild(b)}b.innerHTML=html;if(after)after();try{window.print()}catch(e){toast('Trình duyệt không cho phép in trong khung này. Hãy mở trang ở tab mới rồi thử lại.','err',9000)}}



/* ===== Bổ sung v24: Nhật ký thao tác gọn, phân trang kiểu mới ===== */
function pgBar(n,sz,p,unit,key){const pc=Math.max(1,Math.ceil(n/sz));p=Math.max(0,Math.min(p||0,pc-1));return`<div class=hdf><span>Trang ${p+1}/${pc} · ${n} ${unit}</span><span class=pgs><button class=pgb ${p<=0?'disabled':''} onclick="${key}=${p-1};render()"><i class="fa-solid fa-chevron-left"></i></button><button class=pgb ${p>=pc-1?'disabled':''} onclick="${key}=${p+1};render()"><i class="fa-solid fa-chevron-right"></i></button><button class=pgb ${p>=pc-1?'disabled':''} onclick="${key}=${pc-1};render()"><i class="fa-solid fa-angles-right"></i></button></span></div>`}


/* ===== Bổ sung: Giao diện Quản lý mã QR bàn chuyên nghiệp v2 ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
/* CSS Nâng cấp giao diện Mã QR theo bàn */
.qr-v2-wrap{display:flex;flex-direction:column;gap:14px}
.qr-v2-hd{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}
.qr-v2-hd h3{margin:0 0 3px;font-size:22px;display:flex;align-items:center;gap:8px}
.qr-v2-sub{font-size:13px;color:var(--mut)}

.qr-alert-box{border-radius:12px;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.qr-alert-box.warn{background:color-mix(in srgb,var(--w) 14%,var(--card));border:1px solid color-mix(in srgb,var(--w) 40%,transparent);color:var(--fg)}
.qr-alert-box.ok{background:color-mix(in srgb,var(--ok) 12%,var(--card));border:1px solid color-mix(in srgb,var(--ok) 35%,transparent);color:var(--fg)}
.qr-alert-info{display:flex;align-items:center;gap:12px;font-size:13px}
.qr-alert-info i{font-size:20px;flex:none}
.qr-alert-info code{background:var(--card);padding:2px 7px;border-radius:6px;border:1px solid var(--bd);font-size:12px;color:var(--pri);font-weight:600}

.qr-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px}
.qr-kpi{background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:10px 14px;display:flex;align-items:center;gap:12px}
.qr-kpi-ic{width:38px;height:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:17px;flex:none;background:color-mix(in srgb,var(--c) 15%,var(--card));color:var(--c)}
.qr-kpi small{display:block;font-size:11px;color:var(--mut)}
.qr-kpi b{font-size:20px;line-height:1.2}

.qr-toolbar{background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.qr-search-wrap{position:relative!important;display:flex!important;align-items:center!important;gap:8px!important;min-width:220px!important;max-width:340px!important;flex:1!important;height:38px!important;box-sizing:border-box!important;border:1px solid var(--bd)!important;border-radius:10px!important;background:var(--card)!important;padding:0 12px!important;transition:border-color .15s,box-shadow .15s}
.qr-search-wrap:focus-within{border-color:var(--pri)!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--pri) 15%,transparent)!important}
.qr-search-wrap>i,.qr-search-wrap>svg{position:static!important;transform:none!important;top:auto!important;left:auto!important;color:var(--mut)!important;flex:none!important;pointer-events:none!important;font-size:14px!important;width:14px!important;height:14px!important;line-height:1!important}
.qr-search-wrap input{flex:1 1 auto!important;width:auto!important;min-width:0!important;height:100%!important;border:0!important;outline:none!important;background:transparent!important;padding:0!important;margin:0!important;box-shadow:none!important;color:var(--fg)!important;font-size:13px!important}
.qr-tab-pills{display:flex;gap:6px;flex-wrap:wrap}
.qr-pill-btn{padding:5px 12px;border-radius:999px;border:1px solid var(--bd);background:var(--bg);color:var(--mut);font-size:12px;cursor:pointer;transition:all .15s}
.qr-pill-btn.on{background:var(--pri);color:#fff;border-color:var(--pri);font-weight:600}
.qr-btns-right{display:flex;gap:8px;align-items:center;flex-wrap:wrap}

.qr-grid-v2{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px}
.qcard-v2{background:var(--card);border:1px solid var(--bd);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:10px;box-shadow:0 2px 6px rgba(0,0,0,.03);transition:transform .15s,box-shadow .15s}
.qcard-v2:hover{transform:translateY(-2px);box-shadow:0 6px 14px rgba(0,0,0,.06)}
.qcard-v2.off{opacity:.6;border-style:dashed}
.qcard-v2-top{display:flex;justify-content:space-between;align-items:center;gap:8px}
.qcard-v2-title{font-size:17px;font-weight:700;color:var(--fg);display:flex;align-items:center;gap:6px}
.qcard-v2-st{font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;display:inline-flex;align-items:center;gap:4px}
.qcard-v2-st.on{background:color-mix(in srgb,var(--ok) 18%,var(--card));color:var(--ok)}
.qcard-v2-st.off{background:var(--bg);color:var(--mut);border:1px solid var(--bd)}

.qcard-v2-frame{background:#fff;border:1px solid var(--bd);border-radius:12px;padding:14px 10px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;min-height:190px;box-shadow:inset 0 0 8px rgba(0,0,0,.02)}
.qcard-v2-qr{display:flex;justify-content:center;align-items:center;min-height:150px;width:100%}
.qcard-v2-qr canvas,.qcard-v2-qr img{border-radius:4px;max-width:100%;height:auto}
.qcard-v2-hint{font-size:11px;color:#666;margin-top:6px;display:flex;align-items:center;gap:5px}

.qcard-v2-link{display:flex;align-items:center;gap:6px;background:var(--bg);border:1px solid var(--bd);border-radius:8px;padding:5px 8px;font-size:11px}
.qcard-v2-link span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--mut);direction:rtl;text-align:left}
.qcard-v2-link button{background:transparent;border:none;color:var(--pri);cursor:pointer;padding:2px 4px;font-size:12px}
.qcard-v2-link button:hover{color:var(--ok)}

.qcard-v2-btns{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.qcard-v2-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;font-size:12px;padding:6px 6px;border-radius:8px;border:1px solid var(--bd);background:var(--bg);color:var(--fg);text-decoration:none;cursor:pointer;transition:all .15s}
.qcard-v2-btn:hover{background:var(--card);border-color:var(--pri);color:var(--pri)}
.qcard-v2-btn.p{background:var(--pri);color:#fff;border-color:var(--pri)}
.qcard-v2-btn.p:hover{opacity:.9}

/* Standee Modal */
.sm-wrap{max-width:390px;margin:0 auto;text-align:center}
.sm-card{background:#fff;color:#111;border-radius:16px;padding:22px;border:2px solid #ddd;box-shadow:0 8px 24px rgba(0,0,0,.1);margin-bottom:14px}
.sm-res{font-size:15px;font-weight:700;text-transform:uppercase;letter-spacing:.8px;color:#1f3350;margin-bottom:2px}
.sm-table{display:inline-block;background:#1f3350;color:#fff!important;font-size:18px;font-weight:800;padding:4px 20px;border-radius:999px;margin:6px 0 12px;letter-spacing:.5px}
.sm-table *{color:#fff!important}
.sm-qbox{background:#fdfdfd;border:2px solid #eee;border-radius:12px;padding:10px;display:inline-flex;justify-content:center;align-items:center;margin:0 auto 10px}
.sm-guide{background:#f8f9fa;border-radius:10px;padding:10px 12px;text-align:left;font-size:12px;color:#333;margin-bottom:10px}
.sm-grow{display:flex;align-items:center;gap:8px;margin:3px 0}
.sm-num{width:18px;height:18px;border-radius:50%;background:#1f3350;color:#fff;font-size:10px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;flex:none}
.sm-wish{font-size:11px;color:#777;font-style:italic}

/* Print Layout */
#prn .st-prn-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:18px;padding:10px}
#prn .st-prn-card{border:2px solid #222;border-radius:14px;padding:18px 12px;text-align:center;break-inside:avoid;page-break-inside:avoid;background:#fff;display:flex;flex-direction:column;align-items:center}
#prn .st-prn-brand{font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:#111;margin-bottom:3px}
#prn .st-prn-tab{border:2px solid #111;border-radius:999px;padding:4px 18px;font-size:18px;font-weight:800;display:inline-block;margin:6px 0 10px;background:#111;color:#fff!important}
#prn .st-prn-tab *{color:#fff!important}
#prn .st-prn-qr{display:flex;justify-content:center;align-items:center;min-height:140px;margin:4px 0 10px}
#prn .st-prn-steps{font-size:11px;color:#333;margin:6px 0;line-height:1.4;text-align:center}
#prn .st-prn-wish{font-size:10px;color:#666;font-style:italic;margin-top:6px;border-top:1px dashed #ddd;padding-top:6px;width:90%}
</style>`);



let qrSearchText = '', qrFilterStatus = 'all', qrFb = false, qrTableType = 'all';


/* ===== Bổ sung v28: giao diện Sơ đồ bàn & POS, Quản lý bàn, KDS, Ứng dụng phục vụ, bộ lọc Nhật ký ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.v2-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:14px}
.v2-head h3{margin:0 0 2px;font-size:22px}
.v2-sub{font-size:12px;color:var(--mut)}
.v2-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:0 0 14px}
.v2-kpi{display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--bd);border-left:4px solid var(--c);border-radius:14px;padding:12px 14px;min-width:0}
.v2-kpi small{display:block;color:var(--mut);font-size:12px}
.v2-kpi b{font-size:22px;line-height:1.2}
.v2-kic{width:38px;height:38px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;flex:none;background:color-mix(in srgb,var(--c) 16%,var(--card));color:var(--c)}
.v2-pos{display:grid;grid-template-columns:minmax(280px,1fr) minmax(0,2fr);gap:16px;align-items:stretch}
.v2-panel{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:14px 16px;min-width:0}
.v2-ph{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;border-bottom:1px solid var(--bd);padding-bottom:10px;margin-bottom:12px}
.v2-ph h4{margin:0 0 2px;font-size:16px}
.v2-list{display:flex;flex-direction:column;gap:10px;max-height:68vh;overflow:auto;padding-right:2px}
.v2-ocard{border:1px solid var(--bd);border-left:4px solid var(--c);border-radius:12px;padding:10px 12px;background:var(--bg)}
.v2-oh{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}
.v2-pill{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:600;border-radius:999px;padding:3px 9px;white-space:nowrap;color:var(--c);background:color-mix(in srgb,var(--c) 16%,var(--card))}
.v2-pill i{font-size:7px}
.v2-oi{display:flex;justify-content:space-between;gap:8px;font-size:13px;padding:2px 0}
.v2-of{display:flex;justify-content:space-between;align-items:center;margin-top:8px;padding-top:8px;border-top:1px dashed var(--bd)}
.v2-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.v2-tile{display:flex;flex-direction:column;gap:4px;text-align:left;background:var(--card);border:1px solid var(--bd);border-left:4px solid var(--c);border-radius:12px;padding:12px;min-height:104px;cursor:pointer}
.v2-tile:disabled{opacity:.55;cursor:not-allowed;border-style:dashed}
.v2-tile b{font-size:16px}
.v2-tile small{color:var(--mut);font-size:12px}
.v2-tfoot{margin-top:auto;display:flex;justify-content:space-between;align-items:center;font-size:13px;gap:6px}
.v2-legend{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--mut)}
.v2-legend span{display:inline-flex;align-items:center}
.v2-legend i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;background:var(--c)}
.v2-empty{text-align:center;color:var(--mut);padding:22px 12px;border:1px dashed var(--bd);border-radius:12px}
.v2-empty i{font-size:26px;display:block;margin-bottom:6px}
.v2-empty p{margin:0}
.v2-modal-h{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:12px}
.v2-chips{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}
.v2-add{display:flex;gap:8px;margin-bottom:12px}
.v2-add input{flex:1;min-width:0}
.v2-trow{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--bd);border-radius:12px;background:var(--bg);margin-bottom:8px}
.v2-trow small{display:block;color:var(--mut);font-size:12px}
.v2-trow.off{opacity:.65;border-style:dashed}
.v2-acts{display:flex;gap:6px;flex:none}
.v2-kgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(315px,1fr));gap:14px}
.v2-kcard{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px;min-width:0}
.v2-kcard.late{border-color:var(--bad);box-shadow:0 0 0 1px var(--bad) inset}
.v2-kh{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;border-bottom:1px solid var(--bd);padding-bottom:8px}
.v2-kh b{font-size:15px;display:block}
.v2-kh small{color:var(--mut);font-size:12px}
.v2-timer{font-size:12px;font-weight:600;color:var(--mut);white-space:nowrap}
.v2-kcard.late .v2-timer{color:var(--bad)}
.v2-item{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;background:var(--bg);border-radius:10px;padding:10px}
.v2-iname b{font-size:14px}
.v2-iname small{display:block;color:var(--mut);font-size:12px;font-style:italic}
.v2-st{font-size:11px;font-weight:600;border-radius:999px;padding:3px 8px;white-space:nowrap}
.v2-st.wait{background:color-mix(in srgb,var(--w) 18%,var(--card));color:var(--w)}
.v2-st.cook{background:color-mix(in srgb,var(--pri) 16%,var(--card));color:var(--pri)}
.v2-iacts{grid-column:1/-1;display:flex;gap:8px;align-items:stretch}
.v2-big{flex:1;min-height:44px;border-radius:10px;border:0;font-weight:700;font-size:13.5px;padding:0 10px;color:#fff;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center}
.v2-big.go{background:var(--pri)}
.v2-big.done{background:var(--ok)}
.v2-sm{flex:none;min-height:44px;border-radius:10px;border:1px solid var(--bd);background:var(--card);color:var(--bad);padding:0 10px;font-size:12.5px;font-weight:500;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center}
.v2-search{position:relative;margin-bottom:16px}
.v2-search i{position:absolute;left:14px;top:50%;transform:translateY(-50%);color:var(--mut);pointer-events:none}
.v2-search input{width:100%;padding:13px 14px 13px 42px;font-size:16px;border-radius:12px}
.v2-sec{margin-bottom:18px}
.v2-sec h4{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:15px}
.v2-cnt{background:var(--bd);color:var(--fg);border-radius:999px;padding:1px 9px;font-size:12px;line-height:18px;display:inline-block}
.v2-mgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.v2-mcard{display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:12px;min-height:96px;cursor:pointer}
.v2-mcard:disabled{opacity:.5;cursor:not-allowed}
.v2-mname{font-weight:700;font-size:14px}
.v2-mcard small{color:var(--mut);font-size:12px}
.v2-mfoot{margin-top:auto;display:flex;justify-content:space-between;align-items:center;width:100%;gap:6px}
.v2-serve{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px;border:1px solid var(--bd);border-left:4px solid var(--w);border-radius:12px;background:var(--card);margin-bottom:8px}
.v2-serve small{display:block;color:var(--mut);font-size:12px}
.v2-wgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px}
.v2-wt{display:flex;flex-direction:column;gap:2px;align-items:flex-start;text-align:left;background:var(--card);border:1px solid var(--bd);border-left:4px solid var(--c);border-radius:12px;padding:12px;min-height:88px;cursor:pointer}
.v2-wt small{color:var(--mut);font-size:12px}
.v2-wt span{margin-top:auto;font-size:13px;font-weight:600}
.v2-filter{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:12px 14px;margin-bottom:12px;display:flex;flex-direction:column;gap:10px}
.v2-presets{display:flex;gap:6px;flex-wrap:wrap}
.v2-fields{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end}
.v2-fields label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--mut)}
.v2-fields input{min-width:150px}
.v2-sum{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}
@media(max-width:900px){.v2-pos{grid-template-columns:1fr}}
@media(max-width:640px){.v2-kgrid{grid-template-columns:1fr}.v2-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>`);


const V2TS={free:'var(--ok)',busy:'var(--w)',clean:'#5b7f9b'};


setInterval(()=>{if(typeof me!=='undefined'&&me&&page=='kds'&&!$('#modal').classList.contains('on'))render()},30000);


let logFb=false;


/* ===== Bổ sung v29: menu điện thoại bên trái (ẩn mặc định), logo, trang khách QR, nút POS ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
html[data-dev=phone] #app{flex-direction:row!important;padding-bottom:0!important}
html[data-dev=phone] aside{position:fixed!important;top:0!important;left:0!important;bottom:0!important;right:auto!important;width:250px!important;height:100vh!important;transform:translateX(-102%);transition:transform .22s ease;z-index:30!important;display:flex!important;flex-direction:column!important;flex-wrap:nowrap!important;gap:0!important;padding:14px 10px!important;border-right:1px solid var(--bd)!important;border-top:0!important;overflow-y:auto!important;overflow-x:hidden!important;background:var(--card)!important;box-shadow:0 0 24px #0004}
html[data-dev=phone] body.drawer aside{transform:none}
html[data-dev=phone] aside>:not(a){display:block!important}
html[data-dev=phone] aside a{display:block!important;padding:11px 12px!important;font-size:15px!important;text-align:left!important;white-space:normal!important;flex:none!important}
html[data-dev=phone] aside a.cb,html[data-dev=phone] aside a.lo,html[data-dev=phone] #nv{display:none!important}
html[data-dev=phone] body.col aside{width:100%!important}
html[data-dev=phone] aside .tx,html[data-dev=phone] aside b,html[data-dev=phone] aside .mut,html[data-dev=phone] aside h5{display:revert!important}
html[data-dev=phone] body.nh aside{display:flex!important}
html[data-dev=phone] main{padding-top:64px!important}
aside img{display:block!important;height:auto!important;width:auto!important;max-width:100%!important;max-height:44px!important;object-fit:contain;margin:0 0 8px!important}
body.col aside img{height:auto!important;max-width:44px!important;max-height:36px!important;margin:0 auto 6px!important}
#hbg{position:fixed;top:calc(12px + env(safe-area-inset-top,0px));left:12px;z-index:35;display:none;width:44px;height:44px;padding:0;border-radius:12px;align-items:center;justify-content:center;box-shadow:0 2px 10px #0003;min-height:0}
html[data-dev=phone] body.in #hbg{display:flex}
#bdp{position:fixed;inset:0;background:#0007;z-index:25;display:none}
html[data-dev=phone] body.drawer #bdp{display:block}
body.qrm #app{display:block!important;min-height:100vh;background:var(--bg)}
.qo{max-width:520px;margin:0 auto;min-height:100vh;background:var(--bg);padding-bottom:120px}
.qo-top{background:var(--card);padding:16px;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;border-bottom:1px solid var(--bd)}
.qo-tag{display:inline-block;border:1px solid var(--w);color:var(--w);border-radius:999px;padding:4px 12px;font-size:12px;font-weight:700;letter-spacing:.6px}
.qo-tbl{font-size:28px;font-weight:800;margin-top:10px;line-height:1.15}
.qo-rst{font-size:13px;color:var(--mut);margin-top:2px}
.qo-stat{display:inline-flex;align-items:center;gap:8px;border-radius:999px;padding:8px 14px;font-weight:600;font-size:14px;border:1px solid;white-space:nowrap;margin-top:4px}
.qo-dot{width:9px;height:9px;border-radius:50%;background:currentColor;display:inline-block}
.qo-stat.ok{color:var(--ok);border-color:var(--ok);background:color-mix(in srgb,var(--ok) 12%,var(--card))}
.qo-stat.free{color:var(--pri);border-color:var(--pri);background:color-mix(in srgb,var(--pri) 10%,var(--card))}
.qo-stat.wait{color:var(--w);border-color:var(--w);background:color-mix(in srgb,var(--w) 12%,var(--card))}
.qo-note{background:color-mix(in srgb,var(--w) 12%,var(--card));border-bottom:1px solid var(--bd);padding:10px 16px;font-size:14px;line-height:1.4}
.qo-note b{color:var(--w);letter-spacing:.6px;margin-right:6px}
.qo-tabs{display:flex;gap:10px;overflow-x:auto;padding:12px 16px;background:var(--card);border-bottom:1px solid var(--bd);scrollbar-width:none}
.qo-tabs::-webkit-scrollbar{display:none}
.qo-tab{flex:none;display:inline-flex;align-items:center;gap:8px;border:1px solid var(--bd);border-radius:999px;padding:9px 16px;background:var(--bg);color:var(--fg);font-weight:600;font-size:15px;cursor:pointer;min-height:0}
.qo-tab.on{background:var(--pri);border-color:var(--pri);color:#fff}
.qo-cn{background:var(--bd);border-radius:999px;padding:1px 8px;font-size:12px;color:var(--fg);line-height:18px}
.qo-tab.on .qo-cn{background:rgba(255,255,255,.22);color:#fff}
.qo-sec{padding-top:10px;scroll-margin-top:8px}
.qo-sh{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:0 16px;margin:14px 0 10px}
.qo-sh h3{margin:0;font-size:20px;font-weight:800}
.qo-pillo{border:1px solid var(--w);color:var(--w);border-radius:999px;padding:4px 12px;font-size:12px;font-weight:600;white-space:nowrap}
.qo-hs{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 16px 14px;scrollbar-width:none}
.qo-hs::-webkit-scrollbar{display:none}
.qo-hc{flex:0 0 74%;max-width:290px;scroll-snap-align:start;background:var(--card);border-radius:18px;overflow:hidden;box-shadow:0 2px 12px #0001;display:flex;flex-direction:column}
.qo-hi{position:relative;height:150px;background:var(--bd);display:flex;align-items:center;justify-content:center;font-size:30px;color:var(--mut)}
.qo-hi img,.qo-ii img{width:100%;height:100%;object-fit:cover;display:block}
.qo-best{position:absolute;left:10px;top:10px;background:linear-gradient(90deg,var(--w),var(--pri));color:#fff;font-size:11px;font-weight:800;letter-spacing:.6px;border-radius:8px;padding:4px 9px}
.qo-hb{padding:12px 14px 14px;display:flex;flex-direction:column;gap:10px;flex:1}
.qo-hn{font-weight:800;font-size:17px;line-height:1.3}
.qo-cat{display:flex;align-items:center;gap:10px;padding:0 16px;margin:22px 0 10px}
.qo-bar{width:6px;height:22px;border-radius:3px;background:var(--w);flex:none}
.qo-cat h3{margin:0;font-size:17px;font-weight:800;letter-spacing:.4px}
.qo-cat .qo-pill{margin-left:auto;background:var(--bd);border-radius:999px;padding:3px 10px;font-size:12px;color:var(--mut)}
.qo-list{padding:0 16px;display:flex;flex-direction:column;gap:12px}
.qo-it{display:flex;gap:14px;background:var(--card);border-radius:16px;padding:12px;box-shadow:0 1px 6px #0001}
.qo-ii{flex:0 0 96px;height:96px;border-radius:14px;overflow:hidden;background:var(--bd);display:flex;align-items:center;justify-content:center;font-size:24px;color:var(--mut)}
.qo-ib{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.qo-in{font-weight:700;font-size:16px;line-height:1.3}
.qo-tag2{align-self:flex-start;border:1px solid var(--w);color:var(--w);border-radius:8px;padding:2px 8px;font-size:12px;font-weight:600}
.qo-row{margin-top:auto;display:flex;justify-content:space-between;align-items:center;gap:8px}
.qo-pr{font-weight:800;font-size:16px;color:var(--pri)}
.qo-add{background:var(--pri);color:#fff;border:0;border-radius:12px;padding:9px 14px;font-weight:700;font-size:14px;min-height:0}
.qo-round{width:44px;height:44px;border-radius:50%;background:var(--pri);color:#fff;border:0;font-size:24px;font-weight:700;line-height:1;display:flex;align-items:center;justify-content:center;padding:0;min-height:0}
.qo-step{display:inline-flex;align-items:center;gap:8px;background:var(--bg);border:1px solid var(--bd);border-radius:12px;padding:3px}
.qo-step button{width:34px;height:34px;border-radius:10px;border:1px solid var(--bd);background:var(--card);font-size:18px;font-weight:700;padding:0;min-height:0}
.qo-step b{min-width:22px;text-align:center}
.qo-out{color:var(--bad);font-weight:600;font-size:13px}
.qo-ordh{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px}
.qo-ord{background:var(--card);border-radius:14px;padding:12px 14px;border:1px solid var(--bd)}
.qo-ordi{display:flex;justify-content:space-between;gap:8px;font-size:14px;padding:3px 0}
.qo-bar2{position:fixed;left:50%;transform:translateX(-50%);bottom:14px;width:calc(100% - 24px);max-width:496px;background:var(--pri);color:#fff;border:0;border-radius:16px;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px;box-shadow:0 8px 24px #0004;z-index:40;cursor:pointer;font-size:15px;min-height:0}
.qo-ov{position:fixed;inset:0;background:#0006;z-index:50;display:flex;align-items:flex-end;justify-content:center}
.qo-sheet{background:var(--card);width:100%;max-width:520px;max-height:88vh;overflow:auto;border-radius:20px 20px 0 0;padding:16px;box-sizing:border-box;display:flex;flex-direction:column;gap:10px}
.qo-cl{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--bd)}
.qo-sub{font-size:13px;color:var(--mut)}
.qo-x{width:40px;height:40px;border-radius:50%;border:1px solid var(--bd);background:var(--card);padding:0;min-height:0}
.qo-in2{width:100%;padding:12px 14px;font-size:15px;border-radius:12px}
.qo-send{width:100%;padding:14px;border:0;border-radius:14px;background:var(--pri);color:#fff;font-weight:700;font-size:16px;min-height:0}
.qo-empty{text-align:center;color:var(--mut);padding:40px 20px}
</style>`);


document.body.insertAdjacentHTML('beforeend',`<button id=hbg class=ib aria-label="Mở menu" title="Menu" onclick="document.body.classList.toggle('drawer')"><i class="fa-solid fa-bars"></i></button><div id=bdp onclick="document.body.classList.remove('drawer')"></div>`);


document.addEventListener('click',e=>{const t=e.target;if(t&&t.closest&&t.closest('aside a,aside button'))document.body.classList.remove('drawer')});


{const o=render;window.render=function(){document.body.classList.toggle('qrm',!!QR);o();document.body.classList.toggle('in',!!me&&!QR)}}


let qtab='hot',qsheetOpen=false,qnote='',qname='';


/* ===== Bổ sung v31: giao diện order bàn của nhân viên ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.v2o-hd{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;padding-bottom:12px;border-bottom:1px solid var(--bd);margin-bottom:12px;position:sticky;top:-16px;background:var(--card);z-index:2;padding-top:2px}
.v2o-title{font-size:26px;font-weight:800;line-height:1.1}
.v2o-meta{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:6px}
.v2o-sub{font-size:12px;color:var(--mut)}
.v2o-hacts{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.v2o-hacts button{display:inline-flex;align-items:center;gap:6px}
.v2o-body{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(290px,1fr);gap:16px;align-items:start}
.v2o-menu{min-width:0}
.v2o-mh{margin-bottom:8px}
.v2o-search{width:100%;padding:11px 14px;font-size:15px;border-radius:12px}
.v2o-chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:8px;scrollbar-width:none}
.v2o-chips button{flex:none;border-radius:999px;padding:6px 12px;font-size:13px;min-height:0}
.v2o-chips button.on{background:var(--pri);border-color:var(--pri);color:#fff}
.v2o-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:10px;max-height:58vh;overflow:auto;padding:2px}
.v2o-card{position:relative;display:flex;flex-direction:column;gap:6px;align-items:stretch;text-align:left;padding:8px;border-radius:14px;background:var(--card);border:1px solid var(--bd);min-height:0;cursor:pointer;font-weight:normal}
.v2o-card:hover{border-color:var(--pri)}
.v2o-card.out{opacity:.5;cursor:not-allowed}
.v2o-img{height:84px;border-radius:10px;background:var(--bg);display:flex;align-items:center;justify-content:center;overflow:hidden;color:var(--mut);font-size:22px}
.v2o-img img{width:100%;height:100%;object-fit:cover}
.v2o-nm{font-weight:700;font-size:14px;line-height:1.25}
.v2o-pr{font-size:13px;color:var(--pri);font-weight:700}
.v2o-card.out .v2o-pr{color:var(--bad)}
.v2o-qty{position:absolute;top:6px;right:6px;background:var(--pri);color:#fff;border-radius:999px;min-width:24px;height:24px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;padding:0 6px}
.v2o-side{display:flex;flex-direction:column;gap:12px;min-width:0}
.v2o-box{background:var(--bg);border:1px solid var(--bd);border-radius:14px;padding:12px}
.v2o-bh{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px}
.v2o-line{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:center;padding:6px 0;border-bottom:1px dashed var(--bd)}
.v2o-ln{min-width:0}
.v2o-ln b{font-size:14px;display:block}
.v2o-ln small{color:var(--mut);font-size:12px;display:block}
.v2o-step{display:inline-flex;align-items:center;gap:6px;background:var(--card);border:1px solid var(--bd);border-radius:10px;padding:2px}
.v2o-step button{width:30px;height:30px;border-radius:8px;padding:0;min-height:0}
.v2o-step b{min-width:20px;text-align:center}
.v2o-del{border:0;background:transparent;color:var(--bad);padding:6px;min-height:0}
.v2o-note{width:100%;margin-top:8px;padding:10px 12px;border-radius:10px}
.v2o-sendrow{display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:8px}
.v2o-sendrow b{font-size:16px}
.v2o-item{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 8px;padding:8px 0;border-bottom:1px dashed var(--bd);align-items:center}
.v2o-item .v2o-iact{grid-column:1/-1;display:flex;justify-content:flex-end}
.v2o-st{font-size:11px;font-weight:600;border-radius:999px;padding:3px 8px;white-space:nowrap}
.v2o-st.wait{background:color-mix(in srgb,var(--w) 18%,var(--card));color:var(--w)}
.v2o-st.cook{background:color-mix(in srgb,var(--pri) 16%,var(--card));color:var(--pri)}
.v2o-st.done{background:color-mix(in srgb,var(--ok) 18%,var(--card));color:var(--ok)}
.v2o-st.served{background:var(--bd);color:var(--mut)}
.v2o-sm{min-height:34px;padding:6px 12px;border-radius:9px;font-size:13px}
.v2o-sm.x{color:var(--bad)}
.v2o-sm.ok{background:var(--ok);color:#fff;border-color:var(--ok)}
.v2o-foot{display:flex;justify-content:flex-end;margin-top:10px}
.v2o-empty{text-align:center;color:var(--mut);padding:14px 6px}
.v2o-empty i{font-size:22px;display:block;margin-bottom:6px}
.v2o-empty p{margin:0;font-size:13px}
.v2o-clean{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;background:color-mix(in srgb,#5b7f9b 14%,var(--card));border:1px solid #5b7f9b;border-radius:12px;padding:10px 12px;margin-bottom:12px}
.v2o-ft{position:sticky;bottom:-16px;background:var(--card);border-top:1px solid var(--bd);margin:14px -16px -16px;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:12px;z-index:2}
.v2o-ft b{font-size:20px;display:block}
.v2o-pick{display:flex;flex-direction:column;gap:8px;margin-top:10px}
.v2o-pick button{display:flex;justify-content:space-between;align-items:center;text-align:left;padding:12px 14px;border-radius:12px;min-height:0}
@media(max-width:820px){.v2o-body{grid-template-columns:1fr}.v2o-grid{max-height:40vh}}
</style>`);


let v2note='';


/* ===== Bổ sung v32: sửa giao diện điện thoại cho phục vụ ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.v2o-tabs{display:none;gap:8px;margin:0 0 12px}
.v2o-tabs button{flex:1;min-height:44px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-weight:600}
.v2o-tabs button.on{background:var(--pri);border-color:var(--pri);color:#fff}
.v2-mgrid>p,.v2-wgrid>p,.v2o-grid>p{grid-column:1/-1}
html[data-dev=phone] .v2o-tabs{display:flex}
html[data-dev=phone] .v2o-body[data-tab=menu] .v2o-side{display:none}
html[data-dev=phone] .v2o-body[data-tab=order] .v2o-menu{display:none}
html[data-dev=phone] .v2o-grid{max-height:none;overflow:visible}
html[data-dev=phone] .v2o-hd{margin:-16px -16px 12px;padding:16px 16px 12px;border-radius:16px 16px 0 0}
html[data-dev=phone] .v2o-ft{margin:14px -16px -16px;border-radius:0 0 16px 16px}
html[data-dev=phone] #modal.on~#hbg{display:none!important}
html[data-dev=phone] aside{box-shadow:none!important}
html[data-dev=phone] body.drawer aside{box-shadow:0 0 24px #0004!important;padding-top:0px!important}
</style>`);


let v2oTab='menu',v2oLastCur=null,v2oScrollReset=false;


/* ===== Bổ sung v33: Sơ đồ bàn và Quản lý bàn phân trang 5 hàng, ô tìm bàn ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.v2-tlist{border:1px solid var(--bd);border-radius:14px;overflow:hidden;background:var(--card)}
.v2-tlist .v2-trow{margin:0;border:0;border-bottom:1px solid var(--bd);border-radius:0;background:transparent}
.v2-tlist .v2-tlist-empty{padding:16px;color:var(--mut);text-align:center}
.v2-tlist .hdf{border-top:1px solid var(--bd)}
.v2-pgs-tiles{margin-top:12px}
</style>`);


let tbq='';


function toast(m,t,ms){const box=document.getElementById('ts');if(!box)return;while(box.children.length>=3)box.firstElementChild.remove();const d=document.createElement('div');d.className='ti '+(t||'ok');d.innerHTML='<i class="fa-solid '+({err:'fa-circle-exclamation',warn:'fa-triangle-exclamation'}[t]||'fa-circle-check')+'"></i> '+esc(m);d.onclick=()=>d.remove();box.appendChild(d);setTimeout(()=>d.remove(),ms||4000)}


/* ===== Bổ sung v34: cỡ chữ thống nhất, nút X góc phải, icon tìm kiếm, cài đặt trên điện thoại ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
h3{font-size:24px!important;line-height:1.3!important}
h4{font-size:20px!important;line-height:1.3!important}
h5{font-size:18px!important;line-height:1.3!important}
aside h5{font-size:16px!important}
.ph,.v2-head h3,.v2o-title,.qo-tbl,.v2-kpi b{font-size:24px!important}
.st,.rp-kpi b{font-size:20px!important}
.v2-sec h4,.qo-sh h3,.qo-cat h3{font-size:18px!important}
#rpt-print h4,#prn h4{font-size:16px!important}
.v2o-modal-hd{display:flex!important;justify-content:space-between!important;align-items:flex-start!important;gap:10px!important}
.v2-search{position:relative!important;display:block!important}
.v2-search>input{display:block!important;width:100%!important}
.v2-search>i{position:absolute!important;left:14px!important;top:0!important;bottom:0!important;transform:none!important;display:flex!important;align-items:center!important;pointer-events:none}
#modal>div,#dlg>.box{position:relative}
.mx{position:absolute!important;top:10px!important;right:10px!important;width:36px!important;height:36px!important;min-height:0!important;padding:0!important;border-radius:10px!important;display:flex!important;align-items:center!important;justify-content:center!important;z-index:5}
html[data-dev=phone] .cg{grid-template-columns:minmax(0,1fr)!important;gap:14px!important}
html[data-dev=phone] .cg .box{padding:14px!important;min-width:0!important;max-width:100%!important;box-sizing:border-box!important;overflow:hidden!important}
html[data-dev=phone] .cg .fr{flex-direction:column!important;align-items:stretch!important;gap:8px!important;margin:10px 0!important;min-width:0!important;max-width:100%!important;box-sizing:border-box!important}
html[data-dev=phone] .cg .fp{flex:1 1 auto!important;min-width:0!important;width:100%!important;flex-direction:column!important;align-items:stretch!important;gap:4px!important;box-sizing:border-box!important}
html[data-dev=phone] .cg .fp>input,html[data-dev=phone] .cg .fp>select,html[data-dev=phone] .cg select,html[data-dev=phone] .cg input:not([type=checkbox]):not([type=radio]){width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important}
html[data-dev=phone] .cg input[type=checkbox],html[data-dev=phone] .cg input[type=radio],[data-dev=phone] .cg input[type=checkbox],[data-dev=phone] .cg input[type=radio],.cg input[type=checkbox],.cg input[type=radio]{width:20px!important;min-width:20px!important;max-width:20px!important;height:20px!important;min-height:20px!important;max-height:20px!important;flex:0 0 20px!important;margin:0!important;cursor:pointer!important}
html[data-dev=phone] .cg .fp>label{white-space:normal!important;word-break:break-word!important}
html[data-dev=phone] .cg .lg{margin-left:0!important;flex-wrap:wrap!important;justify-content:flex-start!important}
html[data-dev=phone] .cg .bi{flex-wrap:wrap!important;gap:8px!important}
html[data-dev=phone] .cg .ia{flex-wrap:wrap!important}
html[data-dev=phone] .cg .br{flex-direction:column!important;align-items:stretch!important;gap:8px!important}
html[data-dev=phone] .cg .br select{max-width:100%!important;width:100%!important;box-sizing:border-box!important}
html[data-dev=phone] .cg .br input{width:100%!important;min-width:0!important;box-sizing:border-box!important}
html[data-dev=phone] .cg button{min-height:44px!important}
html[data-dev=phone] .fr.fr-smtp-en,html[data-dev=phone] .cg .fr.fr-smtp-en{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:10px!important;padding:12px 14px!important;box-sizing:border-box!important;width:100%!important;max-width:100%!important;min-width:0!important}
html[data-dev=phone] .fr-smtp-en label{display:flex!important;align-items:center!important;gap:10px!important;width:100%!important;min-width:0!important;white-space:normal!important;word-break:break-word!important;font-size:13.5px!important;line-height:1.45!important}
html[data-dev=phone] .smtp-preset-row{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:6px!important;width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important}
html[data-dev=phone] .smtp-preset-select,html[data-dev=phone] .smtp-preset-row select{width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important;height:42px!important;min-height:42px!important;max-height:42px!important;font-size:13px!important;margin:0!important;flex:none!important}
html[data-dev=phone] .smtp-header-row{flex-direction:column!important;align-items:stretch!important;gap:10px!important}
html[data-dev=phone] .smtp-header-btns{display:flex!important;width:100%!important;gap:8px!important}
html[data-dev=phone] .smtp-header-btns button{flex:1 1 0!important;padding:9px 10px!important;font-size:12.5px!important}
html[data-dev=phone] .smtp-bottom-actions{display:flex!important;flex-direction:column!important;gap:8px!important;width:100%!important}
html[data-dev=phone] .smtp-bottom-actions button{width:100%!important;min-height:44px!important;font-size:13.5px!important;display:flex!important;align-items:center!important;justify-content:center!important}
html[data-dev=phone] .smtp-notif-options label{display:flex!important;align-items:flex-start!important;gap:10px!important;cursor:pointer!important;font-size:13px!important;line-height:1.4!important;width:100%!important;min-width:0!important;white-space:normal!important;word-break:break-word!important}
@media(max-width:768px){
.cg{grid-template-columns:minmax(0,1fr)!important;gap:14px!important}
.cg .box{padding:14px!important;min-width:0!important;max-width:100%!important;box-sizing:border-box!important;overflow:hidden!important}
.cg .fr{flex-direction:column!important;align-items:stretch!important;gap:8px!important;margin:10px 0!important;min-width:0!important;max-width:100%!important;box-sizing:border-box!important}
.cg .fp{flex:1 1 auto!important;min-width:0!important;width:100%!important;flex-direction:column!important;align-items:stretch!important;gap:4px!important;box-sizing:border-box!important}
.cg .fp>input,.cg .fp>select,.cg select,.cg input:not([type=checkbox]):not([type=radio]){width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important}
.cg input[type=checkbox],.cg input[type=radio]{width:20px!important;min-width:20px!important;max-width:20px!important;height:20px!important;min-height:20px!important;max-height:20px!important;flex:0 0 20px!important;margin:0!important;cursor:pointer!important}
.cg .fp>label{white-space:normal!important;word-break:break-word!important}
.fr.fr-smtp-en,.cg .fr.fr-smtp-en{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:10px!important;padding:12px 14px!important;box-sizing:border-box!important;width:100%!important;max-width:100%!important;min-width:0!important}
.fr-smtp-en label{display:flex!important;align-items:center!important;gap:10px!important;width:100%!important;min-width:0!important;white-space:normal!important;word-break:break-word!important;font-size:13.5px!important;line-height:1.45!important}
.smtp-preset-row{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:6px!important;width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important}
.smtp-preset-select,.smtp-preset-row select{width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important;height:42px!important;min-height:42px!important;max-height:42px!important;font-size:13px!important;margin:0!important;flex:none!important}
.smtp-header-row{flex-direction:column!important;align-items:stretch!important;gap:10px!important}
.smtp-header-btns{display:flex!important;width:100%!important;gap:8px!important}
.smtp-header-btns button{flex:1 1 0!important;padding:9px 10px!important;font-size:12.5px!important}
.smtp-notif-options label{display:flex!important;align-items:flex-start!important;gap:10px!important;cursor:pointer!important;font-size:13px!important;line-height:1.4!important;width:100%!important;min-width:0!important;white-space:normal!important;word-break:break-word!important}
.smtp-bottom-actions{display:flex!important;flex-direction:column!important;gap:8px!important;width:100%!important}
.smtp-bottom-actions button{width:100%!important;min-height:44px!important;font-size:13.5px!important;display:flex!important;align-items:center!important;justify-content:center!important}
}
</style>`);


const mxFix=()=>{for(const [sel,fn] of [['#modal>div','closeM()'],['#dlg>div','dx()']]){const c=document.querySelector(sel);if(!c||c.querySelector('.mx,.fa-xmark')||/✕/.test(c.textContent))continue;c.insertAdjacentHTML('afterbegin',`<button class="ib mx" title="Đóng" onclick="${fn}"><i class="fa-solid fa-xmark"></i></button>`)}};


if(typeof MutationObserver!='undefined')new MutationObserver(mxFix).observe(document.body,{childList:true,subtree:true});


/* ===== Bổ sung v35: icon tìm kiếm nằm trong ô nhập (Font Awesome dạng svg) ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.v2-search>i,.v2-search>svg{position:absolute!important;left:14px!important;top:0!important;bottom:0!important;margin:auto 0!important;height:16px!important;width:16px!important;transform:none!important;display:block!important;color:var(--mut);pointer-events:none;z-index:1}
.v2-search>input{padding-left:42px!important}
.v2-empty svg.svg-inline--fa,.v2o-empty svg.svg-inline--fa{font-size:26px!important;height:1em!important;display:block!important;margin:0 auto 6px!important}
.v2-pill svg.svg-inline--fa{font-size:7px!important;height:7px!important;width:7px!important}
</style>`);


/* ===== Bổ sung v36: icon tìm món một lớp, ảnh món bán chạy, bàn tối đa 4 ô mỗi hàng ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
#wqi{background-image:none!important}
.v2-wgrid{grid-template-columns:repeat(4,minmax(0,1fr))!important}
@media(max-width:640px){.v2-wgrid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
.v2-mimg{display:flex;align-items:center;justify-content:center;width:100%;height:96px;border-radius:10px;overflow:hidden;background:var(--bg);color:var(--mut);margin-bottom:6px;font-size:22px!important}
.v2-mimg img{width:100%;height:100%;object-fit:cover;display:block}
.v2-mcard .v2-cnt{white-space:nowrap}
.v2-mfoot{flex-wrap:wrap}
</style>`);


/* ===== Bổ sung v37: Ứng dụng phục vụ: món bán chạy kéo ngang (5 thẻ/màn hình), bàn 4 cột x 5 hàng có phân trang ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.v2-wgrid{grid-template-columns:repeat(var(--cols,4),minmax(0,1fr))!important}
.v2-hscroll{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 10px;-webkit-overflow-scrolling:touch}
.v2-hscroll>.v2-mcard{flex:0 0 calc((100% - 48px)/5);min-width:150px;scroll-snap-align:start;min-height:0}
@media(max-width:640px){.v2-hscroll>.v2-mcard{flex-basis:44%;min-width:140px}}
.v2-wpanel{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:12px 14px 0}
.v2-wpanel .hdf{padding:12px 2px 12px;border-top:1px solid var(--bd);margin-top:12px}
</style>`);


/* ===== Bổ sung v39: Cần mang ra bàn: gom theo bàn, phục vụ từng món hoặc cả bàn ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.v2-rgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.v2-rcard{background:var(--card);border:1px solid var(--bd);border-left:4px solid var(--w);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px;min-width:0}
.v2-rh{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;border-bottom:1px solid var(--bd);padding-bottom:8px}
.v2-ritem{display:flex;justify-content:space-between;align-items:center;gap:8px;background:var(--bg);border-radius:10px;padding:8px 10px}
.v2-ritem b{font-weight:700}
.v2-rbtn{min-height:40px;padding:6px 12px;border-radius:10px;font-weight:600;white-space:nowrap;background:var(--card);border:1px solid var(--ok);color:var(--ok)}
.v2-rbtn:hover{background:var(--ok);color:#fff}
.v2-rf{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:6px}
.v2-rf button{min-height:44px}
@media(max-width:640px){.v2-rgrid{grid-template-columns:1fr}}
</style>`);


/* ===== Bổ sung v41: tiêu đề và nút Thêm/quản lý bàn cùng một hàng trên điện thoại ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
html[data-dev=phone] .v2-head{flex-wrap:nowrap!important;align-items:flex-start!important;gap:10px!important}
html[data-dev=phone] .v2-head>div:first-child:not(:last-child){flex:1 1 0!important;min-width:0!important}
html[data-dev=phone] .v2-head>div:last-child:not(:first-child){flex:none!important}
html[data-dev=phone] .v2-head>div:last-child:not(:first-child) button{white-space:normal!important;text-align:center!important;line-height:1.25!important;padding:10px 12px!important;max-width:150px}
</style>`);


/* ===== Bổ sung v42: nút Thêm/quản lý bàn căn phải trên điện thoại ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
html[data-dev=phone] .v2-head{flex-wrap:wrap!important;align-items:flex-start!important}
html[data-dev=phone] .v2-head>div:first-child:not(:last-child){flex:0 0 100%!important;min-width:0!important}
html[data-dev=phone] .v2-head>div:last-child:not(:first-child){flex:0 0 100%!important;display:flex!important;justify-content:flex-end!important;margin-top:4px!important}
html[data-dev=phone] .v2-head>div:last-child:not(:first-child) button{max-width:none!important;width:auto!important}
</style>`);


/* ===== Bổ sung v43: Đơn đang xử lý trên điện thoại theo bố cục thẻ mới (giữ bảng màu hiện tại) ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
html[data-dev=phone] .v2-ph{align-items:center!important}
.v2m-hd{display:flex;align-items:center;gap:10px;min-width:0}
.v2m-hd h4{margin:0}
.v2m-ic{width:36px;height:36px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;flex:none;background:color-mix(in srgb,var(--pri) 12%,var(--card));color:var(--pri)}
.v2m-cnt{background:var(--bg);border:1px solid var(--bd);border-radius:999px;padding:4px 12px;color:var(--mut);font-weight:600;white-space:nowrap}
.v2m-card{display:flex;flex-direction:column;gap:10px;width:100%;text-align:left;background:var(--bg);border:1px solid var(--bd);border-left:4px solid var(--c);border-radius:16px;padding:14px;cursor:pointer;color:inherit;font:inherit;min-width:0}
.v2m-r1{display:flex;justify-content:space-between;align-items:center;gap:8px;min-width:0}
.v2m-r1 b{min-width:0;overflow-wrap:anywhere}
.v2m-sep{color:var(--mut)}
.v2m-pill{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:4px 10px;font-weight:600;white-space:nowrap;color:var(--c);background:color-mix(in srgb,var(--c) 14%,var(--card));flex:none}
.v2m-dot{width:8px;height:8px;border-radius:50%;background:var(--c);display:inline-block}
.v2m-time{display:flex;align-items:center;gap:8px;color:var(--mut);min-width:0}
.v2m-time i{flex:none}
.v2m-r3{display:flex;justify-content:space-between;align-items:center;gap:8px}
.v2m-chip{display:inline-flex;align-items:center;gap:8px;background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:6px 12px;font-weight:600}
.v2m-go{color:var(--mut)}
.v2m-ok{background:var(--pri);color:#fff;border:0;border-radius:12px;padding:8px 14px;font-weight:600;min-height:40px}
</style>`);


window.posTableTab = (()=>{try{return localStorage.getItem('nh_pos_tab')||window.posTableTab||'all'}catch(_){return window.posTableTab||'all'}})();


/* ===== Bổ sung v45: ô bàn trên Sơ đồ bàn & POS theo bố cục thẻ mới (giữ bảng màu hiện tại) ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.v2t{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:8px;text-align:left;min-height:124px;padding:12px 14px;border-radius:16px;border:1px solid color-mix(in srgb,var(--c) 35%,var(--bd));background:var(--card);box-shadow:0 1px 3px #0001;cursor:pointer;color:inherit;font:inherit;min-width:0;overflow:hidden}
.v2t:disabled{opacity:.5;cursor:not-allowed;border-style:dashed}
.v2t-name{background:var(--card);border:1px solid var(--bd);border-radius:8px;padding:2px 10px;font-weight:700;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.v2t-st{display:flex;align-items:center;gap:6px;color:var(--c);font-weight:600;min-width:0}
.v2t-dot{width:8px;height:8px;border-radius:50%;background:var(--c);flex:none}
.v2t.off .v2t-st{color:var(--mut)}
.v2t-foot{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding-right:48px;min-height:24px}
.v2t-amt{font-weight:700}
.v2t-n{display:inline-flex;align-items:center;gap:6px;color:var(--mut)}
.v2t-go{position:absolute;right:12px;bottom:12px;width:36px;height:36px;display:flex;align-items:center;justify-content:center;background:none;color:var(--c)}
.v2t.off .v2t-go{display:none}
</style>`);


/* ===== Bổ sung v48: nhãn trạng thái luôn nằm cùng hàng với tên bàn ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.v2c{padding:16px 14px!important}
.v2c-top{gap:6px!important}
.v2c-name{font-size:17px!important;padding:3px 8px!important}
.v2c-st{font-size:14px!important;padding:4px 8px!important;gap:5px!important}
.v2c-dot{width:7px!important;height:7px!important}
html[data-dev=phone] .v2-tiles{gap:8px!important}
html[data-dev=phone] .v2c{padding:10px!important;gap:10px!important}
html[data-dev=phone] .v2c-top{gap:6px!important}
html[data-dev=phone] .v2c-name{font-size:16px!important;padding:3px 8px!important}
html[data-dev=phone] .v2c-st{font-size:13px!important;padding:3px 8px!important;gap:5px!important}
html[data-dev=phone] .v2c-dot{display:none!important}
</style>`);


/* ===== Bổ sung v46: thẻ bàn theo mẫu mới (giữ bảng màu cũ); tiêu đề Quản lý thực đơn có mô tả ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.v2c{display:flex;flex-direction:column;gap:14px;text-align:left;min-height:132px;padding:16px 18px;border-radius:20px;border:1px solid var(--bd);background:var(--card);box-shadow:none;cursor:pointer;color:inherit;font:inherit;min-width:0;position:relative;overflow:hidden}
.v2c:disabled{opacity:.5;cursor:not-allowed;border-style:dashed}
.v2c-top{display:flex!important;flex-wrap:wrap!important;justify-content:space-between!important;align-items:center!important;gap:4px 6px!important;min-width:0!important;width:100%!important}
.v2c-name{background:var(--bg)!important;border:1px solid var(--bd)!important;border-radius:8px!important;padding:2px 8px!important;font-weight:800!important;font-size:15px!important;color:var(--fg)!important;white-space:nowrap!important;flex-shrink:0!important;display:inline-flex!important;align-items:center!important}
.v2c-st{display:inline-flex!important;align-items:center!important;gap:5px!important;border-radius:999px!important;padding:2px 8px!important;font-size:11.5px!important;font-weight:600!important;white-space:nowrap!important;color:var(--c)!important;background:color-mix(in srgb,var(--c) 14%,var(--card))!important;flex-shrink:0!important;margin-left:auto!important}
.v2c-dot{width:8px;height:8px;border-radius:50%;background:var(--c);display:inline-block}
.v2c.off .v2c-st{color:var(--mut);background:var(--bg)}
.v2c-n{display:flex;align-items:center;gap:8px;color:var(--mut)}
.v2c-foot{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:auto}
.v2c-amt{font-weight:800;font-size:20px!important;color:var(--fg)}
.v2c-go{color:var(--mut)}
</style>`);


/* ===== Bổ sung v50: Cần mang ra bàn, Món bán chạy nhất, Bàn vào cùng một khung layout ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.v2w-panel{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:14px 16px;margin-bottom:16px;min-width:0}
.v2w-ph{display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid var(--bd);padding-bottom:10px;margin-bottom:12px}
.v2w-ph h4{margin:0;display:flex;align-items:center;gap:8px;min-width:0}
.v2w-panel .v2-hscroll{padding:4px 0 6px}
</style>`);


window.waiterTableTab = (()=>{try{return localStorage.getItem('nh_waiter_tab')||window.waiterTableTab||'all'}catch(_){return window.waiterTableTab||'all'}})();


window.waiterTbSearch = window.waiterTbSearch || '';


/* ===== Bổ sung v51: bỏ viền nhấn màu bên trái ở tất cả các thẻ ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.v2-kpi,.v2m-card,.v2-ocard,.v2-rcard,.v2-tile,.v2-wt,.v2-serve,.v2-kcard,.v2c,.v2-mcard{border-left:1px solid var(--bd)!important}
</style>`);


/* ===== Bổ sung v52: số đếm cạnh tiêu đề, thẻ nền xám, tên bàn không bị cắt ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.v2w-ph{justify-content:flex-start!important}
.v2c{container-type:inline-size;background:var(--bg)!important}
.v2c-name{background:var(--card)!important;flex:0 0 auto!important;min-width:max-content!important}
.v2c-st{min-width:0;overflow:hidden;text-overflow:ellipsis}
.v2-kpi,.v2-rcard,.v2-mcard,.v2-ocard,.v2m-card,.v2-kcard,.v2-tile,.v2-wt,.v2-serve,.v2o-card,.qo-hc,.qo-it,.qo-ord{background:var(--bg)!important}
@container (max-width:160px){
.v2c{padding:12px!important}
.v2c-name{font-size:16px!important;padding:3px 7px!important}
.v2c-st{font-size:13px!important;padding:3px 7px!important;gap:0!important}
.v2c-dot{display:none!important}
}
</style>`);


/* ===== Bổ sung v53: tiêu đề Ca và đối soát, cỡ chữ tiêu đề ca, khung lịch sử ca, mô tả Quản lý nhân viên ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.cs-h h3{font-size:20px!important}
</style>`);


/* ===== Bổ sung v54: khoảng cách vừa đủ giữa khung ca và khung lịch sử ca ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.cs-card+.v2w-panel{margin-top:20px!important}
</style>`);


/* ===== Bổ sung v56: Đơn đang xử lý 1 phần, Sơ đồ bàn 2 phần (chiều cao 2 bên bằng nhau); thẻ thống kê cùng màu với biểu tượng; tên bàn và số tiền 16px, đậm 600 ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.v2-pos{display:grid!important;grid-template-columns:minmax(280px,1fr) minmax(0,2fr)!important;gap:16px!important;align-items:stretch!important}
.v2-pos>.v2-panel{display:flex!important;flex-direction:column!important;height:100%!important;min-height:100%!important;box-sizing:border-box!important}
.v2-pos .v2-list{flex:1 1 auto!important;min-height:0!important;max-height:575px!important;overflow-y:auto!important}
.v2-pos>.v2-panel:last-child{display:flex!important;flex-direction:column!important}
.v2-pos>.v2-panel:last-child .hdf{margin-top:auto!important;padding-top:10px!important}
html[data-dev=phone] .v2-pos{grid-template-columns:1fr!important}
html[data-dev=phone] .v2-pos .v2-list{max-height:480px!important}
@media(max-width:900px){.v2-pos{grid-template-columns:1fr!important}.v2-pos .v2-list{max-height:480px!important}}
.v2-kpi{background:color-mix(in srgb,var(--c) 16%,var(--card))!important}
.v2-kic{background:color-mix(in srgb,var(--c) 16%,var(--card))!important}
.v2c-name,.v2c-amt{font-size:16px!important;font-weight:600!important}
aside{padding:5px 10px}
</style>`);


/* ===== Bổ sung v57: lưới bàn phục vụ 4 hàng; hộp thoại chọn bàn theo kiểu thẻ mới ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.v2-pickgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;max-height:calc(4 * 132px + 36px);overflow:auto;padding:2px}
html[data-dev=phone] .v2-pickgrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-height:calc(4 * 140px + 24px)}
</style>`);


/* ===== Bổ sung v58: hai khung POS cao bằng nhau; thanh tìm kiếm trong khung layout ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.v2-pos{align-items:stretch!important}
.v2w-search-p{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:10px 12px;margin-bottom:16px;min-width:0}
.v2w-search-p .v2-search{margin-bottom:0}
</style>`);


/* ===== Bổ sung v59: bộ lọc nhật ký nằm trên một hàng ngang ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.v2-filter{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:flex-end!important;gap:16px!important;overflow-x:auto;padding-bottom:2px}
.v2-presets{display:flex!important;flex-wrap:nowrap!important;gap:8px!important;flex:none!important}
.v2-presets button{white-space:nowrap}
.v2-fields{display:flex!important;flex-wrap:nowrap!important;align-items:flex-end!important;gap:12px!important;flex:none!important}
.v2-fields button{white-space:nowrap}
</style>`);


/* ===== Bổ sung v60: nhãn bộ lọc nằm bên trái ô nhập ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.v2-fields label{display:flex!important;flex-direction:row!important;align-items:center!important;gap:8px!important;white-space:nowrap}
</style>`);


/* ===== Bổ sung v61: nút X đóng cửa sổ order nằm bên phải, cao bằng các nút còn lại ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
html[data-dev=phone] .v2o-hacts{width:100%!important;flex:1 1 100%!important}
.v2o-hacts .ib{margin-left:auto!important;width:48px!important;height:48px!important;min-height:48px!important;align-self:center!important}
</style>`);


/* ===== Bổ sung v63: mọi nút X đóng đều 34×34px trên máy tính và điện thoại ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
button:not(.uikit-btn):not(.uikit-btn-clear):has(> .fa-xmark),button:not(.uikit-btn):not(.uikit-btn-clear):has(> i.fa-xmark),.ib,.ib.mx,.mx,.qo-x,.v2o-hacts .ib{width:34px!important;height:34px!important;min-width:34px!important;min-height:34px!important;max-width:34px!important;max-height:34px!important;padding:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:none!important}
</style>`);


/* ===== Bổ sung v64: bộ lọc báo cáo thu gọn được trên điện thoại; thống kê có biểu tượng ===== */
let rpFb=false;


document.head.insertAdjacentHTML('beforeend',`<style>
.rp-fsum{display:none}
.rp-fbox{display:block;margin:0}
.rp-kpi{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:stretch!important;gap:0!important;padding:0!important;overflow-x:auto!important;overflow-y:hidden!important}
.rp-kpi::-webkit-scrollbar{height:4px}
.rp-kpi::-webkit-scrollbar-thumb{background:var(--bd);border-radius:2px}
.rp-ki{flex:1 1 0!important;min-width:110px!important;display:flex!important;align-items:center!important;gap:10px!important;padding:12px 10px!important;border-bottom:none!important;border-right:1px solid var(--bd)!important;font-size:14px!important;color:inherit!important}
.rp-ki:last-child{border-right:none!important}
.rp-kic{width:38px!important;height:38px!important;border-radius:10px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:none!important;background:color-mix(in srgb,var(--w) 16%,var(--card))!important;color:var(--w);font-size:16px!important}
.rp-kt{display:block!important;min-width:0!important;overflow:hidden!important}
.rp-kt small{display:block!important;color:var(--mut)!important;font-size:12px!important;font-weight:500!important;line-height:1.25!important}
.rp-kpi b,.rp-kt b{display:block!important;font-size:17px!important;color:var(--fg)!important;font-weight:700!important;margin-top:2px!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
html[data-dev=phone] .rp-fsum{display:flex;list-style:none;align-items:center;gap:10px;padding:12px 14px;cursor:pointer;font-weight:600;font-size:16px!important}
html[data-dev=phone] .rp-fsum::-webkit-details-marker{display:none}
html[data-dev=phone] .rp-fbox{background:var(--card);border:1px solid var(--bd);border-radius:14px;margin-bottom:12px}
html[data-dev=phone] .rp-fi{width:36px;height:36px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;flex:none;background:color-mix(in srgb,var(--w) 16%,var(--card));color:var(--w)}
html[data-dev=phone] .rp-fch{margin-left:auto;transition:transform .2s}
html[data-dev=phone] .rp-fbox:not([open]) .rp-fch{transform:rotate(180deg)}
html[data-dev=phone] .rp-fbody{display:flex!important;flex-wrap:wrap!important;gap:10px!important;align-items:center!important;border:0!important;background:transparent!important;padding:0 14px 14px!important;margin:0!important}
html[data-dev=phone] .rp-fbody select{flex:1 1 calc(50% - 5px);min-width:0}
html[data-dev=phone] .rp-fbody input{width:auto!important;flex:1 1 calc(50% - 20px);min-width:0}
html[data-dev=phone] .rp-fbody .rp-gt{display:none!important}
html[data-dev=phone] .rp-fbody button{margin-left:auto}
html[data-dev=phone] .rp-kpi{display:grid!important;grid-template-columns:1fr 1fr!important;overflow-x:visible!important}
html[data-dev=phone] .rp-ki{min-width:0!important;padding:12px!important;border-bottom:1px solid var(--bd)!important;border-right:none!important}
html[data-dev=phone] .rp-ki:nth-child(odd){border-right:1px solid var(--bd)!important}
html[data-dev=phone] .rp-ki:last-child{border-bottom:none!important}
html[data-dev=phone] .rp-ki:nth-last-child(2):nth-child(odd){border-bottom:none!important}
</style>`);


/* ===== Bổ sung v65: biểu tượng thống kê và bộ lọc báo cáo màu navy ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.rp-kic,.rp-fi{color:var(--pri)!important}
</style>`);


/* ===== Bổ sung v66: thanh lọc thực đơn trên điện thoại: tìm kiếm một dòng, danh mục/trạng thái/số món một dòng, Xóa lọc bên phải dòng cuối ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.mtb-clr{display:contents}
html[data-dev=phone] .m-fbox{background:var(--card);border:1px solid var(--bd);border-radius:14px;margin-bottom:12px}
html[data-dev=phone] .m-fbox .mtb{border:0!important;background:transparent!important;padding:0 14px 14px!important;margin:0!important;gap:6px!important;align-items:center!important}
html[data-dev=phone] .mtb input{flex:1 1 100%!important;width:100%!important;min-width:0!important}
html[data-dev=phone] .mtb select{flex:1 1 0!important;min-width:0!important;width:auto!important;font-size:13px!important;padding:8px 16px 8px 8px!important}
html[data-dev=phone] .mtb .tag{flex:0 0 auto!important;font-size:13px!important;padding:4px 8px!important;white-space:nowrap}
html[data-dev=phone] .mtb .mtb-clr{flex:0 0 100%!important;display:flex!important;justify-content:flex-end!important;order:9}
</style>`);


/* ===== Bổ sung v67: nút Thêm món không xuống dòng; ẩn mã món trên điện thoại ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
html[data-dev=phone] .addbtn{white-space:nowrap!important;flex:none!important}
html[data-dev=phone] .mcode{display:none!important}
</style>`);


/* ===== Bổ sung v68: bộ lọc báo cáo trên điện thoại: nhãn Từ/đến nằm cạnh ô nhập, Xóa lọc xuống hàng riêng bên phải ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.rp-tu{display:none}
.rp-clr{display:contents}
html[data-dev=phone] .rp-tu{display:inline-block!important}
html[data-dev=phone] .rp-fbody .tag{font-size:15px!important;color:var(--mut);flex:0 0 auto!important;white-space:nowrap}
html[data-dev=phone] .rp-fbody input{flex:1 1 calc(100% - 50px)!important;width:auto!important;min-width:0}
html[data-dev=phone] .rp-fbody .rp-clr{flex:0 0 100%!important;display:flex!important;justify-content:flex-end!important}
</style>`);


/* ===== Bổ sung v70: bỏ nút ba gạch góc trên bên trái trên máy tính, giữ nút trong thanh bên; trên điện thoại vẫn giữ nút góc trái để mở menu ===== */
document.head.insertAdjacentHTML('beforeend',`<style>html:not([data-dev=phone]) #hbg{display:none!important}</style>`);


document.head.insertAdjacentHTML('beforeend',`<style>
.lpw{position:relative}
.lpw input{width:100%;padding-right:48px!important}
.lpw-eye{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:36px;height:36px;min-height:0;padding:0;border:0;background:transparent;box-shadow:none;display:inline-flex;align-items:center;justify-content:center;color:var(--mut)}
</style>`);


/* ===== Bổ sung v72: điện thoại: bỏ nút góc trái; thanh bên thu thành dải icon bên trái, nút ba gạch trong thanh bên mở/đóng menu ===== */
function togCol(){if(document.documentElement.getAttribute('data-dev')=='phone'){const want=!document.body.classList.contains('drawer');setTimeout(()=>document.body.classList.toggle('drawer',want),0);return}colp=!colp;document.body.classList.toggle('col',colp);try{localStorage.setItem('nh_col',colp?'1':'0')}catch(e){}}


document.head.insertAdjacentHTML('beforeend',`<style>
#hbg{display:none!important}
html[data-dev=phone] aside a.cb{display:block!important}
html[data-dev=phone] body:not(.drawer) aside{width:52px!important;transform:none!important;overflow:hidden!important;box-shadow:none!important}
html[data-dev=phone] body:not(.drawer) main{padding-left:62px!important}
html[data-dev=phone] body:not(.drawer) aside a,html[data-dev=phone] body:not(.drawer) aside h5,html[data-dev=phone] body:not(.drawer) aside b,html[data-dev=phone] body:not(.drawer) aside .mut,html[data-dev=phone] body:not(.drawer) aside .tx{font-size:0!important;line-height:0!important;white-space:nowrap!important}
html[data-dev=phone] body:not(.drawer) aside .ic,html[data-dev=phone] body:not(.drawer) aside .ic i,html[data-dev=phone] body:not(.drawer) aside a i{font-size:18px!important;line-height:1!important}
html[data-dev=phone] body:not(.drawer) aside img{display:none!important}
</style>`);


/* ===== Bổ sung v73: điện thoại: khi đóng menu chỉ hiện nút ba gạch; bấm nút để mở menu ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
html[data-dev=phone] body:not(.drawer) main{padding-left:10px!important}
html[data-dev=phone] body:not(.drawer) aside{width:52px!important;background:transparent!important;border:0!important;box-shadow:none!important;pointer-events:none!important;overflow:visible!important}
html[data-dev=phone] body:not(.drawer) aside > *{display:none!important}
html[data-dev=phone] body:not(.drawer) aside > a.cb{display:flex!important;width:44px!important;height:44px!important;min-height:44px!important;padding:0!important;margin:12px 0 0 12px!important;border:0!important;border-radius:12px!important;background:var(--card)!important;box-shadow:0 2px 10px #0003!important;align-items:center!important;justify-content:center!important;pointer-events:auto!important}
</style>`);


/* ===== Bổ sung v74: điện thoại: logo trong menu mở được đưa lên sát mép trên ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
html[data-dev=phone] body.drawer aside{padding-top:0px!important}
html[data-dev=phone] body.drawer aside > div:first-child{display:flex!important;align-items:center!important;min-height:36px!important;height:auto!important;margin:0 0 4px!important}
</style>`);


/* ===== Bổ sung v75: điện thoại: nút ba gạch khi thu gọn nằm phía trên, không đè lên tiêu đề trang ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
html[data-dev=phone] body:not(.drawer) aside{padding-top:0!important}
html[data-dev=phone] body:not(.drawer) aside > a.cb{margin:8px 0 0 12px!important}
</style>`);


/* ===== Bổ sung v76: điện thoại: form tạo tài khoản — họ tên, tên đăng nhập, mật khẩu mỗi ô một hàng; vai trò và nút Tạo tài khoản cùng một hàng ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.stf #sn{order:1}
.stf #su{order:2}
.stf #sp{order:3}
.stf #sr{order:4}
.stf button{order:5}
.stf .tag{order:6}
html[data-dev=phone] .stf{display:flex!important;flex-wrap:wrap!important;gap:10px!important;align-items:center!important}
html[data-dev=phone] .stf input{flex:1 1 100%!important;width:100%!important;min-width:0!important;box-sizing:border-box}
html[data-dev=phone] .stf select{flex:1 1 0!important;min-width:0!important;width:auto!important}
html[data-dev=phone] .stf button{flex:0 0 auto!important}
html[data-dev=phone] .stf .tag{flex:1 1 100%!important}
</style>`);


/* ===== Bổ sung v77: điện thoại: ô chọn vai trò và nút Tạo tài khoản cùng chiều cao ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
html[data-dev=phone] .stf{align-items:stretch!important}
html[data-dev=phone] .stf select{height:auto!important;align-self:stretch!important}
html[data-dev=phone] .stf button{align-self:stretch!important}
</style>`);


/* ===== Bổ sung v79: điện thoại: ô chọn và ô nhập trong bộ lọc báo cáo và thực đơn cùng chiều cao 42px ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
html[data-dev=phone] .rp-fbody select,html[data-dev=phone] .rp-fbody input,html[data-dev=phone] .mtb select,html[data-dev=phone] .mtb input{height:42px!important;min-height:42px!important;box-sizing:border-box!important}
</style>`);


/* ===== Bổ sung v80: bộ lọc nhật ký: các phần tử căn đều theo chiều dọc ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.v2-filter{align-items:center!important}
.v2-presets{align-items:center!important}
.v2-fields{align-items:center!important}
.v2-fields label{align-items:center!important}
</style>`);


/* ===== Bổ sung v81: bộ lọc nhật ký: khung cân đối trên dưới; trên điện thoại mỗi bộ lọc một hàng, Xóa lọc ở hàng cuối bên phải ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.lg-clr{display:contents}
.v2-filter{padding-bottom:12px!important}
html[data-dev=phone] .v2-filter{flex-wrap:wrap!important;overflow:visible!important;padding:12px!important}
html[data-dev=phone] .v2-presets{flex:0 0 100%!important;flex-wrap:wrap!important}
html[data-dev=phone] .v2-presets{gap:6px!important;flex-wrap:wrap!important}
html[data-dev=phone] .v2-presets button{padding:8px 9px!important;font-size:14px!important;white-space:nowrap!important}
html[data-dev=phone] .v2-fields{flex:0 0 100%!important;flex-wrap:wrap!important;gap:10px!important}
html[data-dev=phone] .v2-fields label{flex:0 0 100%!important;gap:10px!important}
html[data-dev=phone] .v2-fields label input{flex:1 1 auto!important;min-width:0!important;width:auto!important}
html[data-dev=phone] .lg-clr{flex:0 0 100%!important;display:flex!important;justify-content:flex-end!important}
</style>`);


/* ===== Bổ sung v82: điện thoại: ô ngày và ô tháng trong bộ lọc nhật ký cao 42px ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
html[data-dev=phone] .v2-fields label input{height:42px!important;min-height:42px!important;box-sizing:border-box!important}
</style>`);


/* ===== Bổ sung v83: nút phân trang ở mọi trang 30×30px ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.pgb{width:30px!important;height:30px!important;min-width:30px!important;min-height:30px!important;max-width:30px!important;max-height:30px!important;padding:0!important}
</style>`);


/* ===== Bổ sung v84: nút phân trang lịch sử ca 30×30px ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.cs-pg button{width:30px!important;height:30px!important;min-width:30px!important;min-height:30px!important;max-width:30px!important;max-height:30px!important;padding:0!important}
</style>`);


/* ===== Bổ sung v85: điện thoại: nút Thêm / quản lý bàn căn bên trái ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
html[data-dev=phone] .v2-head>div:last-child:not(:first-child){justify-content:flex-start!important}
</style>`);


/* ===== Bổ sung v88: Quản lý tài khoản — sửa thông tin, chức vụ, trạng thái làm việc, liên hệ; xóa hoặc ngừng hoạt động có điều kiện ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.uf{display:flex;flex-direction:column;gap:4px;margin-bottom:8px;font-size:14px;color:var(--mut);text-align:left}
.uf input,.uf select{width:100%;box-sizing:border-box}
</style>`);


const WSM={working:'Đang làm việc',leave:'Nghỉ phép',absent:'Vắng mặt'},ASM={active:'Đang hoạt động',locked:'Đã khóa',off:'Ngừng hoạt động'};


function uPolicyOk(p){return typeof p==='string'&&p.length>=8&&p.length<=256&&/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,256}$/.test(p)}


function isMe(u){return !!me&&me.u==u.u}


function uOtherActiveAdmins(i){return S.users.filter((x,j)=>j!=i&&x.role=='admin'&&x.st=='active').length}


function uLastLogin(u){const l=(S.log||[]).filter(x=>x.by==u.name&&x.a=='Đăng nhập').pop();return l?new Date(l.t).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'}):'Chưa đăng nhập'}


function uHasHist(u){const parts=Object.entries(S).filter(([k])=>k!='users').map(([,v])=>v);return JSON.stringify(parts).includes('"by":'+JSON.stringify(u.name))}


function reU(i){const u=S.users[i];if(!u)return;u.st='active';save();logA('Kích hoạt tài khoản',u.name);render()}


function addU(){const n=$('#sn').value.trim(),u=$('#su').value.trim(),p=$('#sp').value;if(!n||!u)return alert('Nhập họ tên và tên đăng nhập.');if(S.users.some(x=>x.u==u))return alert('Tên đăng nhập đã tồn tại.');if(!uPolicyOk(p))return alert('Mật khẩu chưa đạt: tối thiểu 8 ký tự, đủ chữ hoa, chữ thường, số, ký tự đặc biệt.');S.users.push({name:n,u,p,role:$('#sr').value,st:'active',t:Date.now(),ws:'working',ph:'',em:'',ad:''});save();logA('Tạo tài khoản',n);render()}


/* ===== Bổ sung v89: Chấm công — vào/ra ca, lịch sử, thống kê công, duyệt và chỉnh sửa công ===== */
const attF={uid:'',month:'',date:''};


document.head.insertAdjacentHTML('beforeend',`<style>
.attk{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.attk div{background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:12px;min-width:0}
.attk small{color:var(--mut);display:block}
.attk b{display:block;font-size:20px;color:var(--fg)}
.att-btns{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}
.att-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-bottom:10px}
.att-bar label{display:flex;flex-direction:column;gap:4px;font-size:14px;color:var(--mut)}
</style>`);


/* ===== Bổ sung v93: Quản lý nhân viên — ba tab Nhân viên, Chấm công, Thống kê; bỏ mã NV và ô tick ===== */
const qlF={tab:'',q:'',role:'',ws:''};


const qlAttOld=PAGES.attendance;


document.head.insertAdjacentHTML('beforeend',`<style>
.qltabs{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 12px}
.qltab{border:1px solid var(--bd);background:var(--card);color:var(--mut);border-radius:12px;padding:9px 16px;font-weight:600;display:inline-flex;align-items:center;gap:8px;cursor:pointer}
.qltab.on{background:var(--pri);border-color:var(--pri);color:#fff}
.qlbar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:10px 0 14px}
.qlin{height:42px;box-sizing:border-box;border:1px solid var(--bd);border-radius:10px;background:var(--card);padding:0 12px;color:var(--fg);min-width:150px}
.qlin.qlq{min-width:240px;flex:1 1 240px}
.qlbtn{height:42px;display:inline-flex;align-items:center;gap:8px}
.qlstats{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:14px}
.qlst{display:flex;align-items:center;gap:12px;background:color-mix(in srgb,var(--c) 10%,var(--card));border:1px solid color-mix(in srgb,var(--c) 30%,var(--bd));border-radius:14px;padding:14px;min-width:0}
.qlst>i{width:44px;height:44px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--c) 18%,var(--card));color:var(--c);font-size:18px;flex:none}
.qlst small{display:block;color:var(--mut)}
.qlst b{font-size:22px;color:var(--fg)}
.qlpill{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:3px 10px;font-size:13px;font-weight:600;color:var(--c);background:color-mix(in srgb,var(--c) 14%,var(--card));white-space:nowrap}
.qlact{white-space:nowrap}
</style>`);


const qlRC={admin:'var(--pri)',manager:'var(--w)',waiter:'var(--ok)',kitchen:'#5b7f9b'};


const qlSC={working:'var(--ok)',leave:'var(--w)',absent:'#5b7f9b',locked:'var(--mut)',off:'var(--mut)'};


/* ===== Bổ sung v94: Quản lý nhân viên — tab + nút Thêm cùng hàng, tìm kiếm có icon, phân trang, nhãn không viền ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.qltabbar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin:8px 0 12px}
.qltabbar .qltabs{margin:0}
.qlsearch{position:relative;flex:1 1 240px;min-width:0}
.qlsearch>i{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--mut);pointer-events:none}
.qlsearch input{width:100%!important;min-width:0!important;flex:none!important;box-sizing:border-box;padding-left:36px!important}
.qlpill{border:0!important;box-shadow:none!important;outline:0}
</style>`);


/* ===== Bổ sung v95: icon tìm kiếm nằm trong khung ô nhập; chức vụ và trạng thái không còn màu ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.qlsearch{position:relative!important;display:flex!important;align-items:center!important;gap:8px!important;flex:1 1 240px!important;min-width:0!important;height:42px!important;box-sizing:border-box!important;border:1px solid var(--bd)!important;border-radius:10px!important;background:var(--card)!important;padding:0 12px!important}
.qlsearch>i{position:static!important;transform:none!important;top:auto!important;left:auto!important;color:var(--mut)!important;flex:none!important;pointer-events:none!important;font-size:15px!important;line-height:1!important}
.qlsearch input{flex:1 1 auto!important;width:auto!important;min-width:0!important;height:100%!important;border:0!important;outline:none!important;background:transparent!important;padding:0!important;margin:0!important;box-shadow:none!important;color:var(--fg)!important}
.qlpill{color:var(--fg)!important;background:var(--bg)!important}
</style>`);


/* ===== Bổ sung v96: nhãn chức vụ và trạng thái không có màu nền ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.qlpill{background:transparent!important;color:var(--fg)!important;padding-left:0!important;padding-right:0!important}
</style>`);


/* ===== Bổ sung v97: ẩn mã món (M1, M2...) trong cột Món trên mọi thiết bị ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.mcode{display:none!important}
</style>`);


/* ===== Bổ sung v98: giao diện hộp thoại sửa nhân viên gọn hơn: nhóm thông tin, hai cột, nội dung cuộn, nút cố định ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.eu-wrap{display:flex;flex-direction:column;max-height:88vh;min-height:0}
.eu-hd{padding-bottom:10px;border-bottom:1px solid var(--bd);margin-bottom:12px;flex:none}
.eu-hd h4{margin:0 0 2px}
.eu-body{overflow:auto;min-height:0;flex:1 1 auto;padding-right:4px}
.eu-sec{margin-bottom:16px}
.eu-st{font-weight:700;color:var(--pri);margin:0 0 8px;padding-bottom:6px;border-bottom:1px dashed var(--bd)}
.eu-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px}
.eu-grid .eu-full{grid-column:1/-1}
.eu-grid .uf{margin:0}
.eu-grid .uf input,.eu-grid .uf select{height:42px}
.eu-note{font-size:13px;color:var(--mut);margin:0 0 8px;grid-column:1/-1}
.eu-ft{display:flex;justify-content:flex-end;gap:10px;padding-top:12px;border-top:1px solid var(--bd);margin-top:4px;flex:none}
#dlg input:disabled,#dlg select:disabled{background:var(--bg);color:var(--mut);cursor:not-allowed}
html[data-dev=phone] .eu-grid{grid-template-columns:1fr}
</style>`);


/* ===== Bổ sung v100: form xem thông tin nhân viên có bố cục giống form sửa, trên điện thoại và máy tính ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.vw-f{display:flex;flex-direction:column;gap:4px;min-width:0}
.vw-l{font-size:14px;color:var(--mut)}
.vw-v{background:var(--bg);border:1px solid var(--bd);border-radius:10px;padding:9px 12px;min-height:42px;box-sizing:border-box;color:var(--fg);font-weight:600;display:flex;align-items:center;word-break:break-word}
.vw-v.vw-n{font-weight:400}
.vw-full{grid-column:1/-1}
</style>`);


/* ===== Bổ sung v101: xuất công nhân viên ra Excel (.xlsx) — từng nhân viên hoặc tất cả ===== */
const XL_CRC=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);t[n]=c>>>0}return t})();


function xlCrc(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=XL_CRC[(c^b[i])&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0}


function xlEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[ch]))}


function xlCol(n){let s='';n++;while(n>0){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s}


function xlSheetXml(rows,widths){
 const cols=widths?`<cols>${widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols>`:'';
 const body=rows.map((row,r)=>{const cells=row.map((c,ci)=>{if(c===null||c===undefined||c==='')return '';const ref=xlCol(ci)+(r+1);const isObj=c&&typeof c=='object';const bold=isObj&&c.b;const v=isObj?c.v:c;
   if(typeof v=='number'&&isFinite(v))return `<c r="${ref}"${bold?' s="1"':''}><v>${v}</v></c>`;
   return `<c r="${ref}" t="inlineStr"${bold?' s="1"':''}><is><t xml:space="preserve">${xlEsc(v)}</t></is></c>`}).join('');
   return `<row r="${r+1}">${cells}</row>`}).join('');
 return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${cols}<sheetData>${body}</sheetData></worksheet>`}


function xlZip(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
 const u16=v=>[v&255,(v>>>8)&255],u32=v=>[v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255];
 files.forEach(f=>{const nm=enc.encode(f.name),data=typeof f.data=='string'?enc.encode(f.data):f.data,crc=xlCrc(data),sz=data.length;
  const lh=new Uint8Array([...u32(0x04034b50),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(sz),...u32(sz),...u16(nm.length),...u16(0)]);
  const ch=new Uint8Array([...u32(0x02014b50),...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(sz),...u32(sz),...u16(nm.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]);
  parts.push(lh,nm,data);cen.push(ch,nm);off+=lh.length+nm.length+sz});
 const cenSz=cen.reduce((s,a)=>s+a.length,0);
 const end=new Uint8Array([...u32(0x06054b50),...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(cenSz),...u32(off),...u16(0)]);
 const all=[...parts,...cen,end];const total=all.reduce((s,a)=>s+a.length,0);const out=new Uint8Array(total);let p=0;all.forEach(a=>{out.set(a,p);p+=a.length});return out}


function xlBuild(sheets){
 const safe=n=>(String(n).replace(/[\[\]\:\*\?\/\\]/g,' ').slice(0,31).trim())||'Sheet';
 const used=new Set();const names=sheets.map(s=>{const base=safe(s.name);let nm=base,k=2;while(used.has(nm.toLowerCase())){nm=base.slice(0,27)+' '+(k++)}used.add(nm.toLowerCase());return nm});
 const X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
 const files=[];
 files.push({name:'[Content_Types].xml',data:X+`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`});
 files.push({name:'_rels/.rels',data:X+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`});
 files.push({name:'xl/workbook.xml',data:X+`<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${names.map((n,i)=>`<sheet name="${xlEsc(n)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`});
 files.push({name:'xl/_rels/workbook.xml.rels',data:X+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`});
 files.push({name:'xl/styles.xml',data:X+`<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`});
 sheets.forEach((s,i)=>files.push({name:`xl/worksheets/sheet${i+1}.xml`,data:xlSheetXml(s.rows,s.widths)}));
 return xlZip(files)}


const XL_WD=['Chủ nhật','Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7'];


/* ===== Bổ sung v102: xác nhận tiếng Việt trước khi xuất Excel; nút Xóa lọc ở danh sách nhân viên ===== */
let attPending=null;


/* ===== Bổ sung v103: nút Xóa lọc không có màu nền ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
button[onclick="qlClear()"]{background:transparent!important;color:var(--fg)!important;border:1px solid var(--bd)!important;box-shadow:none!important}
</style>`);


/* ===== Bổ sung v104: trên máy tính, nút Hủy nằm cạnh nút Lưu ở bên phải của form ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
html:not([data-dev=phone]) #dlg .row,html:not([data-dev=phone]) #modal .row:has(> button.p){justify-content:flex-end!important}
</style>`);


/* ===== Bổ sung v105: nút X của hộp thoại được đưa lên, chữ không bị che ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
#dlg .mx{top:2px!important;right:2px!important}
#dlg>.box>p,#dlg>.box>h4,#dlg .eu-hd{padding-right:44px!important}
</style>`);


document.head.insertAdjacentHTML('beforeend',`<style>
button[onclick="qlClear()"]{color:var(--fg)!important}
button[onclick="qlClear()"]:disabled{color:var(--mut)!important;border-color:var(--bd)!important;opacity:.55;cursor:not-allowed}
</style>`);


/* ===== Bổ sung v107: nút Xóa lọc khi xám thì không nhận rê chuột và không bấm được ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
button[onclick="qlClear()"]:disabled{pointer-events:none!important}
button[onclick="qlClear()"]:disabled:hover,button[onclick="qlClear()"]:disabled:focus,button[onclick="qlClear()"]:disabled:active{background:transparent!important;color:var(--mut)!important;border-color:var(--bd)!important;box-shadow:none!important;transform:none!important;filter:none!important;opacity:.55!important}
</style>`);


/* ===== Đồng bộ dữ liệu giữa các thiết bị (máy chủ Node.js): gộp ba chiều theo mã ===== */
let ver=0,tok=null,busy=false,again=false,needInit=false,syncBase=null,pushFail=0;


try {
  try { localStorage.removeItem('nh_token'); } catch(_) {}
  const _sm = localStorage.getItem('nh_user');
  if (_sm) {
    // Session token is held only in an HttpOnly cookie, never in localStorage.
    tok = null;
    me = JSON.parse(_sm);
    // Khi load lại trang: nếu đã đăng nhập và không phải đang mở các hash trang chủ khách (#home, #full-menu, #about, #membership, #promotions, #recruitment)
    // thì giữ nguyên đúng trang quản trị người dùng đang thao tác trước đó
    const isCustomerHash = ['#home', '#full-menu', '#about', '#membership', '#promotions', '#recruitment'].some(h => location.hash.startsWith(h));
    if (me && !isCustomerHash) {
      const savedAdminPage = localStorage.getItem('nh_admin_page');
      const hashPage = (location.hash || '').replace(/^#admin-?/, '').replace(/^#/, '').toLowerCase();
      const isValidAdminPage = (p) => {
        if (!p || p === 'home') return false;
        if (typeof NAV !== 'undefined' && NAV[p]) return NAV[p][1].split(',').includes(me.role);
        return ['shift', 'log', 'staff'].includes(p) && (me.role === 'admin' || me.role === 'manager');
      };
      let targetPage = null;
      if (hashPage && isValidAdminPage(hashPage === 'staff' ? 'attendance' : hashPage)) {
        targetPage = (hashPage === 'staff' ? 'attendance' : hashPage);
      } else if (savedAdminPage && isValidAdminPage(savedAdminPage === 'staff' ? 'attendance' : savedAdminPage)) {
        targetPage = (savedAdminPage === 'staff' ? 'attendance' : savedAdminPage);
      }
      if (targetPage) {
        page = targetPage;
      } else {
        page = (me.role === 'admin' || me.role === 'manager' || (typeof can === 'function' && can('admin', 'manager'))) ? 'overview' : (Object.keys(NAV).find(k => k !== 'home' && NAV[k][1].includes(me.role)) || 'pos');
      }
      try {
        localStorage.setItem('nh_in_admin', '1');
        localStorage.setItem('nh_admin_page', page);
      } catch(_) {}
    }
  }
} catch(_) {}


const jf=async(u,o={})=>{o=Object.assign({},o);o.headers=Object.assign({},tok?{'x-token':tok}:{},o.headers||{});const r=await fetch(u,o);let j=null;try{j=await r.json()}catch(e){}return{ok:r.ok,s:r.status,j}};


const eqj=(a,b)=>JSON.stringify(a)===JSON.stringify(b),cloneJ=x=>JSON.parse(JSON.stringify(x));


const ckey=x=>x&&typeof x=='object'?(x.id!==undefined?x.id:x.u!==undefined?x.u:x.acc!==undefined?x.acc:undefined):undefined;


function m3(b,l,r){if(eqj(l,r))return r;if(eqj(l,b))return r;if(eqj(r,b))return l;
 if(Array.isArray(l)&&Array.isArray(r)){
  if([...l,...r].every(x=>ckey(x)!==undefined)){const bm=new Map((Array.isArray(b)?b:[]).filter(x=>ckey(x)!==undefined).map(x=>[ckey(x),x])),lm=new Map(l.map(x=>[ckey(x),x])),rm=new Map(r.map(x=>[ckey(x),x])),out=[],seen=new Set();
   for(const k of [...r.map(ckey),...l.map(ckey)]){if(seen.has(k))continue;seen.add(k);const inL=lm.has(k),inR=rm.has(k),inB=bm.has(k);
    if(inL&&inR)out.push(m3(bm.get(k),lm.get(k),rm.get(k)));
    else if(inL){if(!inB||!eqj(lm.get(k),bm.get(k)))out.push(lm.get(k))}
    else if(!inB||!eqj(rm.get(k),bm.get(k)))out.push(rm.get(k))}
   return out}
  const seen=new Set(),out=[];for(const x of [...r,...l]){const j=JSON.stringify(x);if(!seen.has(j)){seen.add(j);out.push(x)}}return out}
 if(l&&r&&typeof l=='object'&&typeof r=='object'&&!Array.isArray(l)&&!Array.isArray(r)){const bb=b&&typeof b=='object'?b:{},o={};for(const k of new Set([...Object.keys(l),...Object.keys(r)]))o[k]=m3(bb[k],l[k],r[k]);return o}
 return l}


function setSync(st){const e=document.getElementById('sbadge');if(!e)return;const L={ok:'Đã đồng bộ',busy:'Đang đồng bộ...',off:'Chưa kết nối'};e.className='sbadge '+st;e.innerHTML='<i></i>'+L[st]}


async function pull(){let x;try{x=!me?await jf('/api/public?table='+(QR||0)):await jf('/api/state',{headers:{'x-token':tok||''}})}catch(e){setSync('off');return false}
 if(!x.ok||!x.j){if(x.s==401&&me){toast('Phiên đăng nhập đã hết hạn','err');tok=null;me=null;try{localStorage.removeItem('nh_token');localStorage.removeItem('nh_user')}catch(_){}render()}setSync('off');return false}
 ver=x.j.v;const rem=x.j.state||{};needInit=!rem.menu&&!(QR&&!me);
 S=Object.assign(seed(),syncBase?m3(syncBase,S,rem):rem);syncBase=cloneJ(rem);setSync('ok');return true}


function save(){prevS=cloneJ(S);if(!me)return;if(busy){again=true;return}push()}


async function push(){busy=true;setSync('busy');let ok=false,lost=false;
 try{for(let n=0;n<4&&!ok&&!lost;n++){const snap=cloneJ(S);const x=await jf('/api/state',{method:'PUT',headers:{'Content-Type':'application/json','x-token':tok||''},body:JSON.stringify({v:ver,state:snap})});
  if(x.ok){ver=x.j.v;syncBase=snap;ok=true}
  else if(x.s==409&&x.j&&x.j.state){const rem=x.j.state;S=Object.assign(seed(),syncBase?m3(syncBase,S,rem):rem);syncBase=cloneJ(rem);ver=x.j.v;render()}
  else if(x.s==401){toast('Phiên đăng nhập đã hết hạn','err');tok=null;me=null;try{localStorage.removeItem('nh_token');localStorage.removeItem('nh_user')}catch(_){}lost=true;render()}
  else lost=true}
 }catch(e){lost=true}
 busy=false;const ag=again;again=false;
 if(ok){pushFail=0;setSync('ok');if(ag)push()}
 else if(me){setSync('off');if(++pushFail<=10)setTimeout(()=>{if(!busy&&me)push()},5000)}
 else setSync('off')}


async function sync(){const before=JSON.stringify(S);if(!await pull())return;if(JSON.stringify(S)===before)return;if(me)diffNotify();render();if(me&&cur&&$('#modal').classList.contains('on'))drawT()}


{const o=logout;window.logout=()=>{
  const wasHome=(page==='home');
  o();
  tok=null;
  syncBase=null;
  try{localStorage.removeItem('nh_token');localStorage.removeItem('nh_user');localStorage.removeItem('nh_in_admin');localStorage.removeItem('nh_admin_page')}catch(_){}
  fetch('/api/logout',{method:'POST',headers:{'Content-Type':'application/json'}}).catch(()=>{});
  loginModalOpen=false;
  if(!wasHome)page='pos';
  render();
}}







/* ===== Bổ sung v109: Giao diện đăng nhập hiện đại, căn giữa hoàn hảo, tương thích cả máy tính và điện thoại ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
body:not(.in):not(.qrm):not(.home-page){min-height:100vh;overflow-y:auto}
body:not(.in):not(.qrm):not(.home-page) #app,html[data-dev=phone] body:not(.in):not(.qrm):not(.home-page) #app{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;min-height:100vh!important;min-height:100dvh!important;width:100%!important;padding:32px 16px!important;background:var(--bg)!important;box-sizing:border-box!important;margin:0!important}
.login-card{width:100%!important;max-width:420px!important;margin:0 auto!important;padding:32px 28px!important;background:var(--card)!important;border:1px solid var(--bd)!important;border-radius:22px!important;box-shadow:0 14px 40px rgba(27,38,59,.08),0 2px 6px rgba(0,0,0,.03)!important;display:flex!important;flex-direction:column!important;align-items:stretch!important;height:auto!important;align-self:center!important;box-sizing:border-box!important}
.login-hd{text-align:center;margin-bottom:22px}
.login-brand-icon{width:56px;height:56px;border-radius:16px;background:color-mix(in srgb,var(--pri) 12%,var(--card));color:var(--pri);font-size:24px;display:inline-flex;align-items:center;justify-content:center;margin-bottom:12px;box-shadow:0 4px 12px rgba(27,38,59,.08)}
.login-title{margin:0 0 4px!important;font-size:22px!important;font-weight:800!important;color:var(--fg)}
.login-sub{margin:0!important;color:var(--mut)!important;font-size:14px!important}
.login-form{display:flex;flex-direction:column;gap:12px}
.login-field{position:relative;width:100%}
.login-field .lf-ic{position:absolute;left:14px;top:50%;transform:translateY(-50%);color:var(--mut);font-size:15px;pointer-events:none;z-index:2}
.login-field input{width:100%!important;margin:0!important;padding:12px 14px 12px 42px!important;border:1px solid var(--bd)!important;border-radius:12px!important;background:var(--bg)!important;font-size:15px!important;color:var(--fg);box-sizing:border-box!important;transition:border-color .15s,box-shadow .15s}
.login-field input:focus{border-color:var(--pri)!important;outline:none;box-shadow:0 0 0 3px color-mix(in srgb,var(--pri) 18%,transparent)!important}
.login-field.lpw input{padding-right:44px!important}
.login-field .lpw-eye{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:36px;height:36px;border:0;background:transparent;color:var(--mut);cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:2;font-size:15px}
#er.err{margin:0!important;font-size:13px!important;color:var(--bad)!important;font-weight:500!important;text-align:left!important}
#er.err:not(:empty){padding:9px 12px!important;background:color-mix(in srgb,var(--bad) 10%,var(--card))!important;border:1px solid color-mix(in srgb,var(--bad) 25%,transparent)!important;border-radius:10px!important;margin:4px 0!important}
.login-btn{width:100%!important;min-height:48px!important;margin-top:6px!important;border-radius:12px!important;font-size:16px!important;font-weight:700!important;background:var(--pri)!important;color:#fff!important;border:0!important;cursor:pointer;box-shadow:0 4px 14px rgba(27,38,59,.2)!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;transition:transform .1s,opacity .15s,filter .15s}
.login-btn:hover{filter:brightness(1.1)!important}
.login-btn:active{transform:scale(.99)!important}
.login-extra{text-align:center;margin-top:4px}
.login-forgot{color:var(--mut)!important;font-size:13px!important;text-decoration:none!important;display:inline-block;padding:4px 8px}
.login-forgot:hover{color:var(--pri)!important;text-decoration:underline!important}
/* Modal Quên mật khẩu */
.fp-overlay{position:fixed;inset:0;background:rgba(15,23,42,0.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:none;align-items:center;justify-content:center;z-index:99999;padding:16px;box-sizing:border-box}
.fp-overlay.on{display:flex}
.fp-box{background:var(--card,#fff);color:var(--fg,#1e293b);width:min(460px,96vw);border-radius:20px;padding:28px 24px;box-shadow:0 24px 50px rgba(0,0,0,0.32);border:1px solid var(--bd,#e2e8f0);position:relative;animation:fpIn .2s cubic-bezier(.16,1,.3,1);box-sizing:border-box}
@keyframes fpIn{from{opacity:0;transform:scale(.95) translateY(10px)}to{opacity:1;transform:scale(1) translateY(0)}}
.fp-close{position:absolute;top:16px;right:16px;background:none;border:none;font-size:18px;color:var(--mut,#64748b);cursor:pointer;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;transition:all .15s}
.fp-close:hover{background:rgba(0,0,0,0.06);color:var(--fg,#0f172a)}
.fp-icon{width:56px;height:56px;border-radius:16px;background:color-mix(in srgb,var(--pri,#1b263b) 12%,transparent);color:var(--pri,#1b263b);display:flex;align-items:center;justify-content:center;font-size:24px;margin:0 auto 14px}
.fp-title{text-align:center;font-size:20px;font-weight:700;margin:0 0 6px;color:var(--fg,#0f172a)}
.fp-sub{text-align:center;font-size:13px;color:var(--mut,#64748b);margin:0 0 18px;line-height:1.5}
.fp-alert{padding:12px 14px;border-radius:12px;font-size:13px;line-height:1.5;margin-bottom:14px;display:flex;align-items:flex-start;gap:10px;box-sizing:border-box}
.fp-alert-info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
.fp-alert-demo{background:#fef9c3;color:#854d0e;border:1px solid #fef08a}
.fp-resend{display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:12px;border-top:1px dashed var(--bd,#e2e8f0);font-size:13px;color:var(--mut,#64748b)}
.fp-resend a{color:var(--pri,#1b263b);text-decoration:none;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:4px}
.fp-resend a:hover{text-decoration:underline}
@media (max-width:480px),(max-device-width:480px){
 body:not(.in):not(.qrm) #app,html[data-dev=phone] body:not(.in):not(.qrm) #app{padding:16px 12px!important}
 .login-card{padding:24px 18px!important;border-radius:18px!important;max-width:100%!important}
 .login-brand-icon{width:50px;height:50px;font-size:22px;margin-bottom:10px}
 .login-title{font-size:20px!important}
 .fp-box{padding:20px 16px!important;border-radius:16px!important}
}
</style>`);


/* ===== Bổ sung v110: bộ lọc mã QR theo bàn thu gọn trên điện thoại (giống hình 2), ô tìm kiếm 1 hàng, 3 nút trạng thái cùng 1 hàng ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
html:not([data-dev=phone]) .qr-fbox{display:block;margin-bottom:12px}
html[data-dev=phone] .qr-fbox{background:var(--card);border:1px solid var(--bd);border-radius:14px;margin-bottom:12px}
html[data-dev=phone] .qr-fbox .qr-toolbar{border:0!important;background:transparent!important;padding:0 14px 14px!important;margin:0!important;display:flex!important;flex-direction:column!important;gap:10px!important;align-items:stretch!important}
html[data-dev=phone] .qr-fbox .qr-search-wrap{width:100%!important;max-width:100%!important;min-width:0!important;flex:0 0 100%!important;box-sizing:border-box!important}
html[data-dev=phone] .qr-fbox .qr-tab-pills{width:100%!important;display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;gap:6px!important;overflow:visible!important}
html[data-dev=phone] .qr-fbox .qr-pill-btn{flex:1 1 0!important;min-width:0!important;white-space:nowrap!important;text-align:center!important;padding:8px 4px!important;font-size:13px!important;display:flex!important;align-items:center!important;justify-content:center!important}
</style>`);


/* ===== Bổ sung v112: bộ lọc Quản lý nhân viên thu gọn trên điện thoại (giống hình 2), ô tìm kiếm 1 hàng, chức vụ & trạng thái 1 hàng, tháng & xóa lọc 1 hàng ===== */
let staffFb=false;


document.head.insertAdjacentHTML('beforeend',`<style>
html:not([data-dev=phone]) .staff-fbox{display:block;margin:0 0 10px;border:none!important;background:transparent!important;padding:0!important}
html:not([data-dev=phone]) .staff-fbox>summary{display:none!important}
html:not([data-dev=phone]) .staff-frow2,
html:not([data-dev=phone]) .staff-frow3{display:contents!important}

html[data-dev=phone] .staff-fbox{background:var(--card);border:1px solid var(--bd);border-radius:14px;margin-bottom:12px;overflow:hidden}
html[data-dev=phone] .staff-fbody{border:0!important;background:transparent!important;padding:0 14px 14px!important;margin:0!important;display:flex!important;flex-direction:column!important;gap:8px!important;width:100%!important;box-sizing:border-box!important}
html[data-dev=phone] .staff-fbox .qlsearch{width:100%!important;flex:0 0 100%!important;min-width:0!important;box-sizing:border-box!important}
html[data-dev=phone] .staff-frow2{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;gap:8px!important;width:100%!important;box-sizing:border-box!important}
html[data-dev=phone] .staff-frow2 .qlin{flex:1 1 0!important;min-width:0!important;width:50%!important;box-sizing:border-box!important;font-size:16px!important;padding:0 8px!important;text-overflow:ellipsis!important}
html[data-dev=phone] .staff-frow3{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;gap:8px!important;width:100%!important;align-items:center!important;box-sizing:border-box!important}
html[data-dev=phone] .staff-frow3 .staff-fm{flex:1 1 0!important;min-width:0!important;box-sizing:border-box!important;font-size:16px!important;padding:0 8px!important}
html[data-dev=phone] .staff-frow3 .staff-fclr{flex:0 0 auto!important;min-width:80px!important;white-space:nowrap!important;height:42px!important;padding:0 14px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important}
html[data-dev=phone] .staff-fbox .qlsearch input,html[data-dev=phone] .staff-frow2 select,html[data-dev=phone] .staff-frow3 input{font-size:16px!important}
</style>`);


/* ===== Bổ sung v111: Chặn triệt để số âm trên tất cả các ô nhập số không được âm (bàn phím, dán, lăn chuột) ===== */
function isDisallowNegInput(t){
  if(!t||t.tagName!=='INPUT')return false;
  const isNum=t.type==='number'||t.inputMode==='numeric'||t.inputMode==='decimal';
  if(!isNum)return false;
  const min=t.getAttribute('min');
  if(min!==null&&!isNaN(+min))return +min>=0;
  return true;
}


document.addEventListener('keydown',function(e){
  const t=e.target;
  if(!isDisallowNegInput(t))return;
  if(e.key==='-'||e.key==='Subtract'||e.code==='NumpadSubtract'||e.code==='Minus'){
    e.preventDefault();
  }
},true);


document.addEventListener('input',function(e){
  const t=e.target;
  if(!isDisallowNegInput(t))return;
  if(t.value!==''){
    if(+t.value<0||String(t.value).includes('-')){
      const clean=String(t.value).replace(/-/g,'');
      const minAttr=t.getAttribute('min');
      const minVal=minAttr!==null&&!isNaN(+minAttr)?+minAttr:0;
      t.value=clean&&+clean>=minVal?clean:String(minVal);
    }
  }
},true);


document.addEventListener('paste',function(e){
  const t=e.target;
  if(!isDisallowNegInput(t))return;
  const text=(e.clipboardData||window.clipboardData)?.getData('text');
  if(text&&text.includes('-')){
    e.preventDefault();
    const sanitized=text.replace(/-/g,'');
    try{document.execCommand('insertText',false,sanitized)}catch(_){t.value=sanitized}
    t.dispatchEvent(new Event('input',{bubbles:true}));
  }
},true);


document.addEventListener('keydown',e=>{if(e.key=='Escape')closeM()});


/* ===== Bổ sung v113: Thêm tài khoản ngân hàng thu gọn dạng accordion ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.bank-fbox{background:color-mix(in srgb,var(--w) 10%,var(--card));border:1px solid var(--bd);border-radius:12px;margin-top:12px;overflow:hidden}
.bank-fbox summary.rp-fsum{display:flex!important;list-style:none;align-items:center;gap:10px;padding:12px 14px;cursor:pointer;font-weight:600;font-size:15px!important;color:var(--fg);user-select:none}
.bank-fbox summary.rp-fsum::-webkit-details-marker{display:none}
.bank-fbox .rp-fi{width:34px!important;height:34px!important;border-radius:8px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:none!important;background:color-mix(in srgb,var(--w) 18%,var(--card))!important;color:var(--pri)!important;font-size:14px!important}
.bank-fbox .rp-fch{margin-left:auto!important;transition:transform .2s!important;color:var(--mut)!important;font-size:14px!important}
.bank-fbox:not([open]) .rp-fch{transform:rotate(180deg)!important}
.bank-fbox .bank-fbody{padding:0 14px 14px!important;margin:0!important;border:0!important;background:transparent!important}
.bank-fbox .br{display:flex;gap:8px;margin:8px 0 12px!important}
.bank-fbox .br select{flex:none;max-width:42%}
.bank-fbox .br input{flex:1;min-width:0}
html[data-dev=phone] .bank-fbox .br{flex-direction:column!important;gap:8px!important}
html[data-dev=phone] .bank-fbox .br select,html[data-dev=phone] .bank-fbox .br input{width:100%!important;max-width:none!important}
/* ===== Bổ sung v114: Tự động tiếp nhận đơn QR, Giờ mở/đóng cửa, VAT & Phí DV, QR & Link cùng hàng ===== */
.cg .fr.fr-qr-auto,html[data-dev=phone] .cg .fr.fr-qr-auto{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;margin:12px 0!important}
.cg .fr.fr-hours,.cg .fr.fr-vat-svc,html[data-dev=phone] .cg .fr.fr-hours,html[data-dev=phone] .cg .fr.fr-vat-svc{display:grid!important;grid-template-columns:1fr 1fr!important;gap:10px!important;align-items:start!important;margin:10px 0!important}
.cg .fr.fr-hours .fp,.cg .fr.fr-vat-svc .fp,html[data-dev=phone] .cg .fr.fr-hours .fp,html[data-dev=phone] .cg .fr.fr-vat-svc .fp{display:flex!important;flex-direction:column!important;align-items:stretch!important;width:100%!important;min-width:0!important;gap:4px!important}
.cg .fr.fr-hours .fp input,.cg .fr.fr-vat-svc .fp input,html[data-dev=phone] .cg .fr.fr-hours .fp input,html[data-dev=phone] .cg .fr.fr-vat-svc .fp input{width:100%!important;min-width:0!important;box-sizing:border-box!important}
.cg .fr.fr-qr-link,html[data-dev=phone] .cg .fr.fr-qr-link{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:4px!important;margin:10px 0!important}
.cg .fr.fr-qr-link .qr-link-row,html[data-dev=phone] .cg .fr.fr-qr-link .qr-link-row{display:flex!important;flex-direction:row!important;align-items:center!important;gap:8px!important;width:100%!important}
.cg .fr.fr-qr-link .qr-link-row .ib,html[data-dev=phone] .cg .fr.fr-qr-link .qr-link-row .ib{flex:0 0 38px!important;width:38px!important;min-width:38px!important;max-width:38px!important;height:38px!important;min-height:38px!important;max-height:38px!important;padding:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;border-radius:8px!important}
.cg .fr.fr-qr-link .qr-link-row input,html[data-dev=phone] .cg .fr.fr-qr-link .qr-link-row input{flex:1 1 auto!important;min-width:0!important;width:auto!important}
/* ===== Bổ sung v115: Nhật ký thao tác - bộ lọc thu gọn dạng accordion ===== */
html[data-dev=phone] .log-fbox .v2-filter{border:0!important;background:transparent!important;padding:0 12px 12px!important;margin:0!important;box-shadow:none!important}
/* ===== Bổ sung v116: Quản lý nhân viên - ẩn Số điện thoại, Email, Ngày vào làm trên điện thoại ===== */
html[data-dev=phone] .col-ph,html[data-dev=phone] .col-em,html[data-dev=phone] .col-st{display:none!important}
/* ===== Bổ sung v117: Chấm công tháng trong popup xem chi tiết nhân viên ===== */
.att-view-row1{display:grid!important;grid-template-columns:1fr 1fr!important;gap:10px 14px!important;margin-bottom:10px!important}
.att-view-row2{display:grid!important;grid-template-columns:1fr 1fr 1fr!important;gap:10px 14px!important}
html[data-dev=phone] .att-view-row1{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px 10px!important;margin-bottom:8px!important}
html[data-dev=phone] .att-view-row2{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important}
html[data-dev=phone] .att-view-row1 .vw-f,html[data-dev=phone] .att-view-row2 .vw-f{min-width:0!important}
.att-view-row1 .vw-l,.att-view-row2 .vw-l,html[data-dev=phone] .att-view-row1 .vw-l,html[data-dev=phone] .att-view-row2 .vw-l{font-size:14px!important;white-space:normal!important;overflow-wrap:anywhere!important}
.att-view-row1 .vw-v,.att-view-row2 .vw-v,html[data-dev=phone] .att-view-row1 .vw-v,html[data-dev=phone] .att-view-row2 .vw-v{font-size:15px!important;font-weight:600!important}
html[data-dev=phone] .att-view-row2 .vw-v{padding:9px 6px!important;white-space:normal!important;overflow-wrap:anywhere!important;text-overflow:clip!important;overflow:visible!important}
html[data-dev=phone] .att-act-row .vw-v{font-size:13.5px!important;padding:9px 8px!important;white-space:nowrap!important}
html[data-dev=phone] .att-status-row .vw-l{font-size:14px!important;white-space:nowrap!important;text-overflow:ellipsis!important;overflow:hidden!important}
html[data-dev=phone] .att-status-row .vw-v{font-size:15px!important;padding:9px 8px!important;white-space:nowrap!important;text-overflow:ellipsis!important;overflow:hidden!important}
</style>`);



/* ===== Bổ sung v117b: Responsive cho Danh sách khách đăng ký nhận ưu đãi trên điện thoại ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.sub-meta-mobile { display: none; }
table.sub-table { width: 100% !important; border-collapse: collapse !important; }
table.sub-table th, table.sub-table td { box-sizing: border-box; }
@media (max-width: 768px) {
  .sub-hide-mobile { display: none !important; }
  .sub-meta-mobile { display: block !important; }
  .sub-col-stt { width: 38px !important; padding: 8px 4px !important; text-align: center !important; }
  .sub-col-email { min-width: 0 !important; width: auto !important; }
  .sub-col-actions { width: 76px !important; padding: 8px 4px !important; text-align: center !important; white-space: nowrap !important; }
  .sub-modal-acts { width: 100% !important; display: flex !important; gap: 8px !important; }
  .sub-modal-acts button { flex: 1 1 0 !important; font-size: 12.5px !important; padding: 8px 6px !important; white-space: nowrap !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important; }
}
html[data-dev=phone] .sub-hide-mobile { display: none !important; }
html[data-dev=phone] .sub-meta-mobile { display: block !important; }
html[data-dev=phone] .sub-col-stt { width: 38px !important; padding: 8px 4px !important; text-align: center !important; }
html[data-dev=phone] .sub-col-email { min-width: 0 !important; width: auto !important; }
html[data-dev=phone] .sub-col-actions { width: 76px !important; padding: 8px 4px !important; text-align: center !important; white-space: nowrap !important; }
html[data-dev=phone] .sub-modal-acts { width: 100% !important; display: flex !important; gap: 8px !important; }
html[data-dev=phone] .sub-modal-acts button { flex: 1 1 0 !important; font-size: 12.5px !important; padding: 8px 6px !important; white-space: nowrap !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 5px !important; }

/* ===== Trang Thực đơn đầy đủ (Full Menu Page) ===== */
.hp-fullmenu-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.hp-fullmenu-breadcrumb-bar {
  background: #ffffff;
  border-bottom: 1px solid #ebdccb;
  position: relative;
  z-index: 10;
}
.hp-fullmenu-breadcrumb-bar .hp-container {
  max-width: 1200px;
  margin: 0 auto;
}
.hp-fullmenu-back-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #182d24;
  font-weight: 700;
  font-size: 14px;
  text-decoration: none;
  padding: 8px 16px;
  border-radius: 999px;
  background: #f5efe6;
  border: 1px solid #ebdccb;
  transition: all .2s ease;
}
.hp-fullmenu-back-link:hover {
  background: #b8863b;
  color: #ffffff;
  border-color: #b8863b;
  transform: translateX(-3px);
}
.hp-fullmenu-hero { padding: 235px clamp(24px, 5vw, 72px) !important;
  background: linear-gradient(rgba(14, 27, 21, 0.78), rgba(18, 36, 29, 0.88)), url('https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600&auto=format&fit=crop&q=80') center/cover no-repeat;
  color: #ffffff;
  text-align: left;
  position: relative;
  overflow: hidden;
}
.hp-fullmenu-hero::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -20%;
  width: 140%;
  height: 200%;
  background: radial-gradient(circle at center, rgba(184,134,59,0.14) 0%, transparent 60%);
  pointer-events: none;
}
.hp-fullmenu-hero-content {
  position: relative;
  z-index: 2;
  max-width: 1200px !important;
  margin: 0 auto !important;
  padding: 0 24px;
  box-sizing: border-box !important;
  text-align: left !important;
}
.hp-fullmenu-hero h1 {
  font-family: var(--hp-font-serif);
  font-size: clamp(28px, 4.5vw, 42px);
  color: #ffffff;
  margin: 12px 0 10px;
  line-height: 1.25;
  text-align: left;
}
.hp-fullmenu-hero p {
  color: #cfdcd5;
  font-size: 15px;
  line-height: 1.6;
  margin: 0;
  max-width: 680px;
  text-align: left;
}
.hp-fullmenu-search-box {
  max-width: 580px;
  margin: 0 auto;
  position: relative;
  display: flex;
  align-items: center;
}
.hp-fullmenu-search-box input {
  width: 100%;
  height: 48px;
  padding: 0 46px 0 46px;
  border-radius: 999px;
  border: 2px solid rgba(230,184,106,0.4);
  background: #ffffff;
  color: #231d17;
  font-size: 15px;
  outline: none;
  box-shadow: 0 4px 18px rgba(0,0,0,0.15);
  transition: all .2s;
  box-sizing: border-box;
}
.hp-fullmenu-search-box input:focus {
  border-color: #b8863b;
  box-shadow: 0 6px 24px rgba(184,134,59,0.3);
}
.hp-fullmenu-search-icon {
  position: absolute;
  left: 18px;
  color: #b8863b;
  font-size: 17px;
  pointer-events: none;
}
.hp-fullmenu-search-clear {
  position: absolute;
  right: 14px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #f1ebd8;
  border: none;
  color: #665;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}
.hp-fullmenu-search-clear:hover {
  background: #e2d7be;
  color: #222;
}
.hp-fullmenu-cats-nav {
  position: sticky;
  top: 72px;
  z-index: 95;
  background: #faf7f2;
  border-bottom: 1px solid #ebdccb;
  padding: 12px 0;
  box-shadow: 0 2px 10px rgba(0,0,0,0.04);
}
.hp-fullmenu-cats-wrap {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px 4px;
  display: flex;
  gap: 10px;
  overflow-x: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
  -webkit-overflow-scrolling: touch;
  box-sizing: border-box;
}
.hp-fullmenu-cats-wrap::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}
.hp-fullmenu-cat-btn {
  padding: 8px 18px;
  border-radius: 999px;
  border: 1px solid #ebdccb;
  background: #ffffff;
  color: #4a4034;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  transition: all .2s ease;
  flex-shrink: 0;
}
.hp-fullmenu-cat-btn:hover {
  border-color: #b8863b;
  color: #b8863b;
  transform: translateY(-1px);
}
.hp-fullmenu-cat-btn.active {
  background: #182d24 !important;
  color: #ffffff !important;
  border-color: #182d24 !important;
  box-shadow: 0 4px 12px rgba(24,45,36,0.25);
}
.hp-fullmenu-cat-btn.active .hp-cat-count {
  background: #b8863b !important;
  color: #ffffff !important;
}
.hp-cat-count {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 999px;
  background: #f5efe6;
  color: #887a68;
  font-weight: 700;
}
.hp-fullmenu-content-sec {
  max-width: 1200px !important;
  margin: 0 auto !important;
  padding: 30px 24px 60px !important;
  width: 100% !important;
  box-sizing: border-box !important;
}

.hp-fullmenu-cat-block {
  margin-bottom: 48px;
  scroll-margin-top: 90px;
}
.hp-fullmenu-cat-header {
  text-align: left;
  margin: 32px 0 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}
.hp-fullmenu-cat-block:first-of-type .hp-fullmenu-cat-header {
  margin-top: 8px;
}
.hp-fullmenu-cat-title-row {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.hp-fullmenu-cat-title-row .hp-badge-gold {
  margin: 0;
  display: inline-flex;
}
.hp-fullmenu-cat-title-row .hp-cat-count {
  font-size: 13px;
  padding: 5px 14px;
  background: #f3ece0;
  color: #766a5c;
  font-weight: 700;
  border-radius: 999px;
  border: 1px solid #ebdccb;
  display: inline-flex;
  align-items: center;
  line-height: 1.4;
}
.hp-fullmenu-cat-title {
  font-family: var(--hp-font-serif);
  font-size: 26px;
  color: #182d24;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
}
.hp-fullmenu-cat-title i {
  color: #b8863b;
  font-size: 22px;
}
.hp-fullmenu-cat-meta {
  font-size: 13px;
  color: #887a68;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 8px;
  margin-top: 2px;
}
.hp-fullmenu-cat-meta .hp-cat-count {
  font-size: 12px;
  padding: 3px 12px;
  background: #f3ece0;
  color: #766a5c;
  font-weight: 700;
  border-radius: 999px;
  border: 1px solid #ebdccb;
  display: inline-block;
}
.hp-fullmenu-cat-divider-left {
  width: 50px;
  height: 2.5px;
  background: #b8863b;
  border-radius: 2px;
  margin-top: 2px;
}

/* Lưới món ăn trang Tất cả thực đơn: 4 thẻ 1 hàng căn trái thẳng hàng với thanh danh mục */
.hp-fullmenu-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  gap: 20px;
  max-width: 1200px;
  margin: 0;
}
.hp-fullmenu-grid .hp-dish-box {
  width: calc(25% - 15px);
  min-width: 220px;
  max-width: calc(25% - 15px);
  flex: 0 0 calc(25% - 15px);
  box-sizing: border-box;
  text-decoration: none;
  color: inherit;
  cursor: pointer;
  background: #ffffff;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid var(--hp-card-border);
  box-shadow: 0 4px 18px rgba(0,0,0,0.03);
  display: flex;
  flex-direction: column;
  transition: transform .25s ease, box-shadow .25s ease;
}
.hp-fullmenu-grid .hp-dish-box:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 24px rgba(0,0,0,0.08);
}
.hp-fullmenu-dish-box .hp-dish-price-badge {
  transition: background .2s ease, transform .2s ease;
}
.hp-fullmenu-dish-box:hover .hp-dish-price-badge {
  background: #a37228;
  transform: scale(1.04);
}
.hp-fullmenu-special-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 700;
  background: linear-gradient(135deg, #b8863b, #d4af37);
  color: #ffffff;
  letter-spacing: 0.2px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.2);
  z-index: 2;
}
.hp-fullmenu-status-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  box-shadow: 0 2px 6px rgba(0,0,0,0.15);
  z-index: 2;
}
.hp-fullmenu-status-badge.in-stock {
  background: rgba(255,255,255,0.92);
  color: #15803d;
  border: 1px solid #bbf7d0;
}
.hp-fullmenu-status-badge.out-of-stock {
  background: rgba(254,242,242,0.95);
  color: #b91c1c;
  border: 1px solid #fecaca;
}

.hp-fullmenu-empty {
  text-align: center;
  padding: 60px 20px;
  color: #766a5c;
  background: #ffffff;
  border: 1px solid #ebdccb;
  border-radius: 16px;
  margin: 20px 0;
}
.hp-fullmenu-empty i {
  font-size: 46px;
  color: #d1c0a5;
  margin-bottom: 16px;
}
.hp-fullmenu-empty h3 {
  font-family: var(--hp-font-serif);
  font-size: 22px;
  color: #231d17;
  margin: 0 0 8px;
}
.hp-fullmenu-empty p {
  font-size: 14.5px;
  margin: 0 0 20px;
}
.hp-fullmenu-cta {
  background: #f3ece0;
  border-top: 1px solid #ebdccb;
  border-bottom: 1px solid #ebdccb;
  padding: 48px 20px;
  text-align: center;
}
.hp-fullmenu-cta-inner {
  max-width: 680px;
  margin: 0 auto;
}
.hp-fullmenu-cta h2 {
  font-family: var(--hp-font-serif);
  font-size: clamp(24px, 3.5vw, 32px);
  color: #182d24;
  margin: 0 0 10px;
}
.hp-fullmenu-cta p {
  color: #766a5c;
  font-size: 15px;
  margin: 0 0 22px;
  line-height: 1.6;
}

/* Nút phụ chuyển đến Thực đơn đầy đủ (.hp-fullmenu-btn-order) */
.hp-fullmenu-btn-order {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 8px !important;
  text-decoration: none !important;
  cursor: pointer !important;
  border-radius: 8px !important;
  font-weight: 600 !important;
  transition: all 0.25s ease !important;
}
.hp-fullmenu-btn-order:link,
.hp-fullmenu-btn-order:visited {
  text-decoration: none !important;
}

/* Biến thể nút trên nền tối (Hero trang Giới thiệu) */
.hp-aboutpage-hero .hp-fullmenu-btn-order {
  padding: 11px 24px !important;
  font-size: 14.5px !important;
  color: #ffffff !important;
  background: rgba(255, 255, 255, 0.15) !important;
  border: 1px solid rgba(255, 255, 255, 0.4) !important;
  backdrop-filter: blur(8px) !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12) !important;
}
.hp-aboutpage-hero .hp-fullmenu-btn-order:link,
.hp-aboutpage-hero .hp-fullmenu-btn-order:visited {
  color: #ffffff !important;
  text-decoration: none !important;
}
.hp-aboutpage-hero .hp-fullmenu-btn-order:hover {
  background: rgba(255, 255, 255, 0.28) !important;
  color: #ffffff !important;
  border-color: rgba(255, 255, 255, 0.75) !important;
  transform: translateY(-2px) !important;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.22) !important;
}

/* Biến thể nút trên nền sáng (Khu vực Đặt bàn CTA) */
.hp-fullmenu-cta .hp-fullmenu-btn-order {
  padding: 12px 26px !important;
  font-size: 15px !important;
  color: #182d24 !important;
  background: #ffffff !important;
  border: 1.5px solid #ebdccb !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04) !important;
}
.hp-fullmenu-cta .hp-fullmenu-btn-order:link,
.hp-fullmenu-cta .hp-fullmenu-btn-order:visited {
  color: #182d24 !important;
  text-decoration: none !important;
}
.hp-fullmenu-cta .hp-fullmenu-btn-order:hover {
  background: #fffcf8 !important;
  border-color: var(--hp-gold) !important;
  color: var(--hp-gold) !important;
  transform: translateY(-2px) !important;
  box-shadow: 0 4px 14px rgba(184, 134, 59, 0.18) !important;
}

/* Phân trang danh sách món ăn trang Thực đơn nằm ở giữa */
.hp-fullmenu-pagination {
  display: flex !important;
  justify-content: center !important;
  align-items: center !important;
  gap: 8px !important;
  margin: 32px auto 16px !important;
  padding: 0 16px !important;
  flex-wrap: wrap !important;
  width: 100% !important;
  box-sizing: border-box !important;
}
.hp-fullmenu-pagination .hp-pg-btn {
  width: 40px !important;
  height: 40px !important;
  min-width: 40px !important;
  max-width: 40px !important;
  padding: 0 !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  border-radius: 8px !important;
  border: 1px solid #ebdccb !important;
  background: #ffffff !important;
  color: #182d24 !important;
  font-family: "Noto Sans", system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif !important;
  font-size: 15px !important;
  font-weight: 600 !important;
  cursor: pointer !important;
  transition: all 0.2s ease !important;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04) !important;
}
.hp-fullmenu-pagination .hp-pg-btn:hover:not(:disabled):not(.active) {
  border-color: var(--hp-gold, #b8863b) !important;
  color: var(--hp-gold, #b8863b) !important;
  background: #fffdfa !important;
  transform: translateY(-2px) !important;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08) !important;
}
.hp-fullmenu-pagination .hp-pg-btn.active {
  background: var(--hp-gold, #b8863b) !important;
  color: #ffffff !important;
  border-color: var(--hp-gold, #b8863b) !important;
  box-shadow: 0 4px 12px rgba(184, 134, 59, 0.28) !important;
  cursor: default !important;
}
.hp-fullmenu-pagination .hp-pg-btn:disabled {
  opacity: 0.35 !important;
  cursor: not-allowed !important;
  pointer-events: none !important;
  background: #f8f6f0 !important;
  border-color: #eee7dc !important;
  color: #a09789 !important;
}
.hp-fullmenu-pagination .hp-pg-btn i {
  font-size: 13px !important;
}
.hp-fullmenu-pagination .hp-pg-ellipsis {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 32px !important;
  height: 40px !important;
  color: #766a5c !important;
  font-weight: 600 !important;
}

@media (max-width: 960px) {
  .hp-fullmenu-grid .hp-dish-box {
    width: calc(50% - 10px);
    max-width: calc(50% - 10px);
    flex: 0 0 calc(50% - 10px);
  }
}
@media (max-width: 1180px) {
  .hp-fullmenu-hero-content,
  .hp-aboutpage-hero-inner {
    padding: 0 16px !important;
  }
}
@media (max-width: 768px) {
  .hp-fullmenu-hero { padding: 36px 0 40px !important; }
  .hp-aboutpage-hero { padding: 48px 0 52px !important; }
  .hp-fullmenu-cats-nav { top: 58px; padding: 10px 0; }
  .hp-fullmenu-cats-wrap { padding: 0 16px 4px !important; }
  .hp-fullmenu-content-sec { padding: 20px 16px 44px !important; }
}
@media (max-width: 680px) {
  .hp-fullmenu-hero-content,
  .hp-aboutpage-hero-inner {
    padding: 0 14px !important;
  }
  .hp-fullmenu-cats-wrap { padding: 0 14px 4px !important; }
  .hp-fullmenu-content-sec { padding: 18px 14px 40px !important; }
  .hp-fullmenu-grid {
    gap: 16px;
  }
  .hp-fullmenu-grid .hp-dish-box {
    width: 100%;
    max-width: 100%;
    flex: 0 0 100%;
  }
  .hp-fullmenu-grid .hp-dish-img-wrap {
    height: 175px;
  }
}
html[data-dev=phone] .hp-fullmenu-grid .hp-dish-box {
  width: 100% !important;
  max-width: 100% !important;
  flex: 0 0 100% !important;
}
html[data-dev=phone] .hp-fullmenu-cats-nav {
  top: 56px !important;
  padding: 8px 0 !important;
}

/* ===== Trang Giới Thiệu / Về Chúng Tôi (About Us Dedicated Page) ===== */
.hp-aboutpage {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.hp-aboutpage-hero {
  background: linear-gradient(rgba(14, 27, 21, 0.78), rgba(18, 36, 29, 0.88)), url('https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=1600&auto=format&fit=crop&q=80') center/cover no-repeat;
  color: #ffffff;
  padding: 150px 100px;
  text-align: left;
  position: relative;
  overflow: hidden;
}
.hp-aboutpage-hero::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -20%;
  width: 140%;
  height: 200%;
  background: radial-gradient(circle at center, rgba(184,134,59,0.15) 0%, transparent 60%);
  pointer-events: none;
}
.hp-aboutpage-hero-inner {
  position: relative;
  z-index: 2;
  max-width: 1200px !important;
  margin: 0 auto !important;
  padding: 0 24px;
  box-sizing: border-box !important;
  text-align: left !important;
}
.hp-aboutpage-hero h1 {
  font-family: var(--hp-font-serif);
  font-size: clamp(28px, 4.5vw, 44px);
  color: #ffffff;
  margin: 12px 0 14px;
  line-height: 1.25;
  text-align: left;
}
.hp-aboutpage-hero p {
  color: #d1ded7;
  font-size: 16px;
  line-height: 1.7;
  margin: 0 0 24px;
  max-width: 680px;
  text-align: left;
}

/* Story Section */
.hp-aboutpage-story-sec {
  max-width: 1200px;
  margin: 0 auto;
  padding: 60px 24px;
  width: 100%;
  box-sizing: border-box;
}
.hp-aboutpage-story-grid {
  display: grid;
  grid-template-columns: 1.05fr 1fr;
  gap: 48px;
  align-items: center;
}
.hp-aboutpage-story-media {
  position: relative;
}
.hp-aboutpage-story-img-main {
  width: 100%;
  height: 440px;
  object-fit: cover;
  border-radius: 20px;
  box-shadow: 0 16px 36px rgba(0,0,0,0.12);
  display: block;
}
.hp-aboutpage-story-badge-exp {
  position: absolute;
  bottom: -20px;
  right: -15px;
  background: #182d24;
  color: #ffffff;
  padding: 16px 22px;
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.18);
  border: 2px solid #b8863b;
  display: flex;
  align-items: center;
  gap: 12px;
}
.hp-aboutpage-story-badge-exp b {
  font-size: 32px;
  color: #b8863b;
  font-family: var(--hp-font-serif);
  line-height: 1;
}
.hp-aboutpage-story-badge-exp span {
  font-size: 13px;
  line-height: 1.3;
  color: #d1ded7;
  display: block;
}
.hp-aboutpage-story-text h2 {
  font-family: var(--hp-font-serif);
  font-size: 32px;
  color: #182d24;
  margin: 10px 0 18px;
  line-height: 1.3;
}
.hp-aboutpage-story-text p {
  font-size: 15.5px;
  line-height: 1.8;
  color: #4a4034;
  margin-bottom: 16px;
  text-align: justify;
}
.hp-aboutpage-story-acts {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 24px;
  flex-wrap: wrap;
}

/* ===== Hiệu ứng Scroll Animation: Chạy từ ngoài vào (Brand Story Section) ===== */
.hp-aboutpage-story-sec {
  overflow-x: hidden;
}

.hp-aboutpage-story-sec.hp-story-scroll-ready .hp-aboutpage-story-media {
  opacity: 0;
  transform: translateX(-90px);
  transition: opacity 0.85s cubic-bezier(0.16, 1, 0.3, 1), transform 0.85s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, opacity;
}

.hp-aboutpage-story-sec.hp-story-scroll-ready .hp-aboutpage-story-text .hp-badge-gold {
  opacity: 0;
  transform: translateX(90px);
  transition: opacity 0.75s cubic-bezier(0.16, 1, 0.3, 1), transform 0.75s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, opacity;
}

.hp-aboutpage-story-sec.hp-story-scroll-ready .hp-aboutpage-story-text h2 {
  opacity: 0;
  transform: translateX(90px);
  transition: opacity 0.75s cubic-bezier(0.16, 1, 0.3, 1), transform 0.75s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, opacity;
}

.hp-aboutpage-story-sec.hp-story-scroll-ready .hp-aboutpage-story-text p {
  opacity: 0;
  transform: translateX(90px);
  transition: opacity 0.75s cubic-bezier(0.16, 1, 0.3, 1), transform 0.75s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, opacity;
}

.hp-aboutpage-story-sec.hp-story-scroll-ready .hp-aboutpage-story-acts {
  opacity: 0;
  transform: translateX(90px);
  transition: opacity 0.75s cubic-bezier(0.16, 1, 0.3, 1), transform 0.75s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, opacity;
}

/* Khi cuộn tới phần Brand Story (hp-in-view): Chạy từ ngoài vào tuần tự */
.hp-aboutpage-story-sec.hp-story-scroll-ready.hp-in-view .hp-aboutpage-story-media {
  opacity: 1;
  transform: translateX(0);
  transition-delay: 0.05s;
}

.hp-aboutpage-story-sec.hp-story-scroll-ready.hp-in-view .hp-aboutpage-story-text .hp-badge-gold {
  opacity: 1;
  transform: translateX(0);
  transition-delay: 0.16s;
}

.hp-aboutpage-story-sec.hp-story-scroll-ready.hp-in-view .hp-aboutpage-story-text h2 {
  opacity: 1;
  transform: translateX(0);
  transition-delay: 0.28s;
}

.hp-aboutpage-story-sec.hp-story-scroll-ready.hp-in-view .hp-aboutpage-story-text p:nth-of-type(1) {
  opacity: 1;
  transform: translateX(0);
  transition-delay: 0.42s;
}

.hp-aboutpage-story-sec.hp-story-scroll-ready.hp-in-view .hp-aboutpage-story-text p:nth-of-type(2) {
  opacity: 1;
  transform: translateX(0);
  transition-delay: 0.56s;
}

.hp-aboutpage-story-sec.hp-story-scroll-ready.hp-in-view .hp-aboutpage-story-acts {
  opacity: 1;
  transform: translateX(0);
  transition-delay: 0.70s;
}

@media (max-width: 768px) {
  .hp-aboutpage-story-sec.hp-story-scroll-ready:not(.hp-in-view) .hp-aboutpage-story-media {
    transform: translateX(-50px);
  }
  .hp-aboutpage-story-sec.hp-story-scroll-ready:not(.hp-in-view) .hp-aboutpage-story-text .hp-badge-gold,
  .hp-aboutpage-story-sec.hp-story-scroll-ready:not(.hp-in-view) .hp-aboutpage-story-text h2,
  .hp-aboutpage-story-sec.hp-story-scroll-ready:not(.hp-in-view) .hp-aboutpage-story-text p,
  .hp-aboutpage-story-sec.hp-story-scroll-ready:not(.hp-in-view) .hp-aboutpage-story-acts {
    transform: translateX(50px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hp-aboutpage-story-sec.hp-story-scroll-ready .hp-aboutpage-story-media,
  .hp-aboutpage-story-sec.hp-story-scroll-ready .hp-aboutpage-story-text .hp-badge-gold,
  .hp-aboutpage-story-sec.hp-story-scroll-ready .hp-aboutpage-story-text h2,
  .hp-aboutpage-story-sec.hp-story-scroll-ready .hp-aboutpage-story-text p,
  .hp-aboutpage-story-sec.hp-story-scroll-ready .hp-aboutpage-story-acts {
    opacity: 1 !important;
    transform: none !important;
    transition: none !important;
  }
}

/* Pillars Section */
.hp-aboutpage-pillars-sec {
  background: #f4eee5;
  border-top: 1px solid #ebdccb;
  border-bottom: 1px solid #ebdccb;
  padding: 60px 24px;
  width: 100%;
  box-sizing: border-box;
}
.hp-aboutpage-pillars-inner {
  max-width: 1200px;
  margin: 0 auto;
}
.hp-aboutpage-pillars-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  margin-top: 36px;
}
.hp-aboutpage-pillar-card {
  background: #ffffff;
  border: 1px solid #ebdccb;
  border-radius: 16px;
  padding: 28px 22px;
  box-shadow: 0 4px 16px rgba(0,0,0,0.04);
  transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease;
  text-align: center;
}
.hp-aboutpage-pillar-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 28px rgba(0,0,0,0.08);
  border-color: #b8863b;
}
.hp-aboutpage-pillar-icon {
  width: 60px;
  height: 60px;
  margin: 0 auto 16px;
  border-radius: 50%;
  background: #fdf8f0;
  border: 1px solid #e8dbcb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #b8863b;
}
.hp-aboutpage-pillar-card h3 {
  font-family: var(--hp-font-serif);
  font-size: 18px;
  color: #182d24;
  margin: 0 0 10px;
}
.hp-aboutpage-pillar-card p {
  font-size: 13.5px;
  color: #766a5c;
  line-height: 1.6;
  margin: 0;
}

/* ===== Hiệu ứng Scroll Animation: Chạy từ ngoài vào (Core Pillars Section) ===== */
.hp-aboutpage-pillars-sec {
  overflow-x: hidden;
}

/* 1. Header: Chạy từ trên đỉnh xuống */
.hp-aboutpage-pillars-sec.hp-pillars-scroll-ready .hp-aboutpage-pillars-inner > div:first-child {
  opacity: 0;
  transform: translateY(-40px);
  transition: opacity 0.75s cubic-bezier(0.16, 1, 0.3, 1), transform 0.75s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, opacity;
}

/* 2. 4 Thẻ Pillars: Hội tụ đa hướng từ ngoài vào trung tâm (khác kiểu chạy ngang ở trên) */
.hp-aboutpage-pillars-sec.hp-pillars-scroll-ready .hp-aboutpage-pillar-card {
  opacity: 0;
  will-change: transform, opacity;
  transition: opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease, border-color 0.25s ease;
}

/* Thẻ 1: Chạy từ ngoài cùng bên trái vào */
.hp-aboutpage-pillars-sec.hp-pillars-scroll-ready .hp-aboutpage-pillar-card:nth-child(1) {
  transform: translateX(-110px) scale(0.92);
}

/* Thẻ 2: Chạy từ dưới đáy trồi lên */
.hp-aboutpage-pillars-sec.hp-pillars-scroll-ready .hp-aboutpage-pillar-card:nth-child(2) {
  transform: translateY(85px) scale(0.92);
}

/* Thẻ 3: Chạy từ dưới đáy trồi lên */
.hp-aboutpage-pillars-sec.hp-pillars-scroll-ready .hp-aboutpage-pillar-card:nth-child(3) {
  transform: translateY(85px) scale(0.92);
}

/* Thẻ 4: Chạy từ ngoài cùng bên phải vào */
.hp-aboutpage-pillars-sec.hp-pillars-scroll-ready .hp-aboutpage-pillar-card:nth-child(4) {
  transform: translateX(110px) scale(0.92);
}

/* Khi cuộn tới phần Pillars (hp-in-view): Tất cả hội tụ vào vị trí chuẩn */
.hp-aboutpage-pillars-sec.hp-pillars-scroll-ready.hp-in-view .hp-aboutpage-pillars-inner > div:first-child {
  opacity: 1;
  transform: translateY(0);
  transition-delay: 0.05s;
}

.hp-aboutpage-pillars-sec.hp-pillars-scroll-ready.hp-in-view .hp-aboutpage-pillar-card:nth-child(1) {
  opacity: 1;
  transform: translateX(0) scale(1);
  transition-delay: 0.18s;
}

.hp-aboutpage-pillars-sec.hp-pillars-scroll-ready.hp-in-view .hp-aboutpage-pillar-card:nth-child(4) {
  opacity: 1;
  transform: translateX(0) scale(1);
  transition-delay: 0.18s;
}

.hp-aboutpage-pillars-sec.hp-pillars-scroll-ready.hp-in-view .hp-aboutpage-pillar-card:nth-child(2) {
  opacity: 1;
  transform: translateY(0) scale(1);
  transition-delay: 0.34s;
}

.hp-aboutpage-pillars-sec.hp-pillars-scroll-ready.hp-in-view .hp-aboutpage-pillar-card:nth-child(3) {
  opacity: 1;
  transform: translateY(0) scale(1);
  transition-delay: 0.34s;
}

/* Responsive Tablet (2 cột: 4 góc hội tụ) */
@media (max-width: 991px) and (min-width: 577px) {
  .hp-aboutpage-pillars-sec.hp-pillars-scroll-ready:not(.hp-in-view) .hp-aboutpage-pillar-card:nth-child(1) {
    transform: translateX(-60px) translateY(-20px) scale(0.95);
  }
  .hp-aboutpage-pillars-sec.hp-pillars-scroll-ready:not(.hp-in-view) .hp-aboutpage-pillar-card:nth-child(2) {
    transform: translateX(60px) translateY(-20px) scale(0.95);
  }
  .hp-aboutpage-pillars-sec.hp-pillars-scroll-ready:not(.hp-in-view) .hp-aboutpage-pillar-card:nth-child(3) {
    transform: translateX(-60px) translateY(20px) scale(0.95);
  }
  .hp-aboutpage-pillars-sec.hp-pillars-scroll-ready:not(.hp-in-view) .hp-aboutpage-pillar-card:nth-child(4) {
    transform: translateX(60px) translateY(20px) scale(0.95);
  }
}

/* Responsive Mobile (1 cột: so le trái/phải xen kẽ từ ngoài vào) */
@media (max-width: 576px) {
  .hp-aboutpage-pillars-sec.hp-pillars-scroll-ready:not(.hp-in-view) .hp-aboutpage-pillars-inner > div:first-child {
    transform: translateY(-25px);
  }
  .hp-aboutpage-pillars-sec.hp-pillars-scroll-ready:not(.hp-in-view) .hp-aboutpage-pillar-card:nth-child(odd) {
    transform: translateX(-50px);
  }
  .hp-aboutpage-pillars-sec.hp-pillars-scroll-ready:not(.hp-in-view) .hp-aboutpage-pillar-card:nth-child(even) {
    transform: translateX(50px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hp-aboutpage-pillars-sec.hp-pillars-scroll-ready .hp-aboutpage-pillars-inner > div:first-child,
  .hp-aboutpage-pillars-sec.hp-pillars-scroll-ready .hp-aboutpage-pillar-card {
    opacity: 1 !important;
    transform: none !important;
    transition: none !important;
  }
}

/* Chef & Philosophy Section */
.hp-aboutpage-chef-sec {
  max-width: 1200px;
  margin: 0 auto;
  padding: 70px 24px;
  width: 100%;
  box-sizing: border-box;
}
.hp-aboutpage-chef-grid {
  display: grid;
  grid-template-columns: 1fr 1.1fr;
  gap: 50px;
  align-items: center;
}
.hp-aboutpage-chef-img {
  width: 100%;
  height: 420px;
  object-fit: cover;
  border-radius: 20px;
  box-shadow: 0 14px 34px rgba(0,0,0,0.1);
  display: block;
}
.hp-aboutpage-chef-info > p {
  text-align: justify;
}
.hp-aboutpage-chef-quote {
  background: #ffffff;
  border-left: 4px solid #b8863b;
  border-radius: 0 16px 16px 0;
  padding: 24px 28px;
  box-shadow: 0 4px 18px rgba(0,0,0,0.05);
  margin-top: 22px;
}
.hp-aboutpage-chef-quote p {
  font-family: var(--hp-font-serif);
  font-size: 16.5px;
  font-style: italic;
  color: #182d24;
  line-height: 1.6;
  margin: 0 0 10px;
  min-height: 52px;
  text-align: justify;
}
.hp-aboutpage-chef-quote .hp-chef-quote-author,
.hp-aboutpage-chef-quote > span:not(.hp-typewriter-glue):not(.hp-typewriter-cursor) {
  font-size: 13.5px;
  font-weight: 700;
  color: #b8863b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  display: block;
  transition: opacity 0.6s ease;
}
.hp-aboutpage-chef-quote.hp-typing .hp-chef-quote-author,
.hp-aboutpage-chef-quote.hp-typing > span:not(.hp-typewriter-glue):not(.hp-typewriter-cursor) {
  opacity: 0.35;
}
.hp-aboutpage-chef-quote.hp-typed .hp-chef-quote-author,
.hp-aboutpage-chef-quote.hp-typed > span:not(.hp-typewriter-glue):not(.hp-typewriter-cursor) {
  opacity: 1;
}
.hp-typewriter-glue {
  display: inline !important;
  white-space: nowrap !important;
}
.hp-typewriter-cursor {
  display: inline !important;
  color: #b8863b !important;
  font-weight: 300 !important;
  font-style: normal !important;
  margin-left: 1px !important;
  animation: hpBlink 0.75s infinite !important;
  vertical-align: baseline !important;
  white-space: nowrap !important;
  letter-spacing: normal !important;
}
@keyframes hpBlink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

@media (max-width: 768px) {
  .hp-aboutpage-chef-quote p {
    min-height: 78px;
  }
}

/* Stats counter strip - 4 Layout riêng (Nền nhạt & Số to hơn) */
.hp-aboutpage-stats-sec {
  background: #fbf8f2;
  color: #2b2118;
  border-top: 1px solid #ebdccb;
  border-bottom: 1px solid #ebdccb;
  padding: 68px 20px;
  width: 100%;
  box-sizing: border-box;
  position: relative;
  overflow: hidden;
}
.hp-aboutpage-stats-sec::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: radial-gradient(circle at 50% 50%, rgba(184, 134, 59, 0.05) 0%, transparent 70%);
  pointer-events: none;
}
.hp-aboutpage-stats-inner {
  max-width: 1180px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 22px;
  position: relative;
  z-index: 2;
}
.hp-aboutpage-stat-item {
  background: #ffffff;
  border: 1px solid #ebd9c2;
  border-radius: 20px;
  padding: 38px 20px 32px;
  text-align: center;
  box-shadow: 0 8px 24px rgba(43, 33, 24, 0.06);
  transition: transform 0.3s cubic-bezier(0.2, 0, 0, 1), border-color 0.3s ease, box-shadow 0.3s ease;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.hp-aboutpage-stat-item:hover {
  transform: translateY(-6px);
  border-color: #b8863b;
  box-shadow: 0 16px 36px rgba(184, 134, 59, 0.16);
}
.hp-aboutpage-stat-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 20%;
  right: 20%;
  height: 3px;
  background: linear-gradient(90deg, transparent, #b8863b, transparent);
  border-radius: 3px;
}
.hp-aboutpage-stat-icon {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: #fdf6ec;
  color: #b8863b;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  margin-bottom: 14px;
  border: 1px solid #edd4b3;
  transition: transform 0.3s ease, background 0.3s ease, color 0.3s ease;
}
.hp-aboutpage-stat-item:hover .hp-aboutpage-stat-icon {
  transform: scale(1.08);
  background: #b8863b;
  color: #ffffff;
}
.hp-aboutpage-stat-item b {
  font-family: var(--hp-font-serif);
  font-size: clamp(42px, 4.2vw, 54px);
  color: #b8863b;
  display: block;
  line-height: 1.1;
  margin-bottom: 8px;
  font-weight: 800;
  letter-spacing: -0.5px;
}
.hp-aboutpage-stat-item span {
  font-size: 15px;
  color: #384a40;
  line-height: 1.45;
  font-weight: 600;
}

@media (max-width: 900px) {
  .hp-aboutpage-story-grid { grid-template-columns: 1fr; gap: 32px; }
  .hp-aboutpage-story-badge-exp { right: 10px; bottom: -15px; }
  .hp-aboutpage-pillars-grid { grid-template-columns: repeat(2, 1fr); gap: 16px; }
  .hp-aboutpage-chef-grid { grid-template-columns: 1fr; gap: 32px; }
  .hp-aboutpage-stats-inner { grid-template-columns: repeat(2, 1fr); gap: 18px; }
}

@media (max-width: 680px) {
  .hp-aboutpage-story-acts {
    flex-wrap: nowrap !important;
    align-items: stretch !important;
    gap: 8px !important;
    width: 100% !important;
  }
  .hp-aboutpage-story-acts > a {
    flex: 1 1 0 !important;
    min-width: 0 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    text-align: center !important;
    padding: 10px 8px !important;
    font-size: 12.5px !important;
    gap: 5px !important;
    white-space: nowrap !important;
    box-sizing: border-box !important;
  }
}

@media (max-width: 600px) {
  .hp-aboutpage-hero { padding: 36px 0 40px !important; }
  .hp-aboutpage-story-sec { padding: 36px 16px; }
  .hp-aboutpage-story-img-main { height: 260px; }
  .hp-aboutpage-pillars-sec { padding: 40px 16px; }
  .hp-aboutpage-pillars-grid { grid-template-columns: 1fr; }
  .hp-aboutpage-chef-sec { padding: 40px 16px; }
  .hp-aboutpage-chef-img { height: 260px; }
  .hp-aboutpage-stats-sec { padding: 44px 14px; background: #fbf8f2; }
  .hp-aboutpage-stats-inner { grid-template-columns: 1fr 1fr; gap: 12px; }
  .hp-aboutpage-stat-item { padding: 24px 10px 20px; border-radius: 16px; background: #ffffff; }
  .hp-aboutpage-stat-icon { width: 42px; height: 42px; font-size: 18px; margin-bottom: 8px; }
  .hp-aboutpage-stat-item b { font-size: clamp(28px, 6.5vw, 36px); margin-bottom: 5px; }
  .hp-aboutpage-stat-item span { font-size: 13px; line-height: 1.35; color: #384a40; }
}

html[data-dev=phone] .hp-aboutpage-stats-sec { padding: 44px 14px !important; background: #fbf8f2 !important; }
html[data-dev=phone] .hp-aboutpage-stats-inner { grid-template-columns: 1fr 1fr !important; gap: 12px !important; }
html[data-dev=phone] .hp-aboutpage-stat-item { padding: 24px 10px 20px !important; border-radius: 16px !important; background: #ffffff !important; }
html[data-dev=phone] .hp-aboutpage-stat-icon { width: 42px !important; height: 42px !important; font-size: 18px !important; margin-bottom: 8px !important; }
html[data-dev=phone] .hp-aboutpage-stat-item b { font-size: clamp(28px, 6.5vw, 36px) !important; margin-bottom: 5px !important; }
html[data-dev=phone] .hp-aboutpage-stat-item span { font-size: 13px !important; line-height: 1.35 !important; color: #384a40 !important; }

</style>`);



/* ===== Bổ sung v118: Trang chủ giới thiệu về nhà hàng (Landing Page & Đặt bàn) ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
html{scroll-behavior:smooth}
:root {
  --hp-cream-bg: #faf7f2;
  --hp-text-dark: #2b2118;
  --hp-gold: #b8863b;
  --hp-gold-hover: #9e712f;
  --hp-gold-badge: #e6b86a;
  --hp-gold-badge-text: #422904;
  --hp-dark-green: #182d24;
  --hp-footer-dark: #14261e;
  --hp-mut-text: #766a5c;
  --hp-card-border: #eee7dc;
  --hp-font-serif: "Noto Sans", system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif;
  --hp-font-sans: "Noto Sans", system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif;
}

body.home-page, .hp-wrapper {
  background-color: var(--hp-cream-bg) !important;
  color: var(--hp-text-dark) !important;
  font-family: var(--hp-font-sans) !important;
  line-height: 1.6;
}

body.home-page #app, html[data-dev=phone] body.home-page #app {
  display: block !important;
  width: 100% !important;
  min-height: 100vh !important;
  padding: 0 !important;
  margin: 0 !important;
  background: var(--hp-cream-bg) !important;
  box-sizing: border-box !important;
  overflow: visible !important;
  overflow-x: clip !important;
}
body.home-page aside,
body.home-page #sbadge,
body.home-page .sbadge { display: none !important; }

html { scroll-behavior: smooth; }
.hp-banner-sec, .hp-about-sec, .hp-services-sec, .hp-featured-sec, .hp-res-card-wrap, .hp-footer {
  scroll-margin-top: 80px;
}
.hp-brand-logo-img {
  height: 40px; width: auto; max-width: 140px; object-fit: contain;
  border-radius: 6px; flex-shrink: 0; display: block;
}
.hp-footer-logo-img {
  height: 42px; width: auto; max-width: 150px; object-fit: contain;
  border-radius: 6px; flex-shrink: 0; display: block;
}
body.home-page main { padding: 0 !important; max-width: 100% !important; }
main:has(.hp-wrapper) { padding: 0 !important; }

/* Modal Đăng nhập */
.login-modal-overlay {
  position: fixed; inset: 0;
  background: rgba(15, 23, 42, 0.75);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  display: none; align-items: center; justify-content: center;
  z-index: 1000; padding: 20px 16px; overflow-y: auto;
  box-sizing: border-box;
}
.login-modal-overlay.on { display: flex !important; }
.login-modal-box { position: relative; width: 100%; max-width: 440px; margin: auto; }
.login-modal-close {
  position: absolute; top: 14px; right: 14px; width: 36px; height: 36px;
  border-radius: 50%; background: #ffffff; border: 1px solid #ddd;
  color: #666; display: flex; align-items: center; justify-content: center;
  cursor: pointer; z-index: 10; transition: all .2s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}
.login-modal-close:hover { color: #d00; transform: rotate(90deg); }
.login-modal-overlay .login-card { margin: 0 auto !important; max-width: 440px !important; }

.hp-preview-banner {
  position: sticky; top: 0; z-index: 105;
  background: #182d24; color: #f8fafc; padding: 10px 20px;
  display: flex; align-items: center; justify-content: space-between;
  gap: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.25); font-size: 13.5px;
  box-sizing: border-box; width: 100%;
}
.hp-preview-banner .hp-pb-info { display: flex; align-items: center; gap: 10px; min-width: 0; }
.hp-preview-banner .hp-pb-info i { color: var(--hp-gold, #c89d53); font-size: 14px; flex-shrink: 0; }
.hp-preview-banner .hp-pb-acts { display: flex; gap: 8px; align-items: center; flex-shrink: 0; }
.hp-preview-banner button { padding: 6px 13px; font-size: 13px; border-radius: 8px; cursor: pointer; white-space: nowrap; }
.hp-pb-txt-short { display: none; }

/* Header & Navigation Bar */
.hp-header {
  position: sticky; top: 0; z-index: 100;
  background: #ffffff;
  border-bottom: 1px solid var(--hp-card-border);
  box-shadow: 0 2px 10px rgba(0,0,0,0.03);
  transform: none !important;
}
body.home-page.has-preview .hp-header,
body.home-page:has(.hp-preview-banner) .hp-header {
  top: var(--hp-pb-h, 45px);
}
.hp-nav-container {
  max-width: 1200px; margin: 0 auto;
  padding: 12px 24px;
  display: flex; align-items: center; justify-content: space-between;
  gap: 20px;
}
.hp-brand {
  display: flex; align-items: center; gap: 12px;
  text-decoration: none; color: inherit; flex: none;
}
.hp-lotus-icon {
  width: 38px; height: 38px; color: var(--hp-gold); flex-shrink: 0;
}
.hp-brand-text { display: flex; flex-direction: column; }
.hp-brand-title {
  font-family: var(--hp-font-serif);
  font-size: 22px; font-weight: 700; color: #231d17; line-height: 1.15;
}
.hp-brand-sub {
  font-size: 11px; color: #887a68; letter-spacing: 0.5px; font-weight: 500;
}

.hp-nav-links {
  display: flex; align-items: center; gap: 8px;
}
.hp-nav-drawer-header {
  display: none !important;
}
.hp-nav-drawer-content {
  display: contents !important;
}
.hp-nav-links a {
  text-decoration: none;
  font-size: 14.5px; font-weight: 500;
  color: #4a4034; padding: 7px 15px;
  border-radius: 999px; transition: all .18s ease;
  white-space: nowrap !important;
}
.hp-nav-links a:hover {
  color: var(--hp-gold);
}
.hp-nav-links a.active:not(.hp-submenu-item) {
  background: var(--hp-gold);
  color: #ffffff !important;
  font-weight: 600;
  padding: 7px 18px;
}

/* Homepage Navigation Sub-Menu (Synchronized with Menu Categories) */
.hp-nav-item-dropdown {
  position: relative;
  display: inline-flex;
  align-items: center;
}
.hp-nav-dropdown-trigger {
  display: inline-flex;
  align-items: center;
}
.hp-nav-link-menu {
  display: inline-flex !important;
  align-items: center !important;
  gap: 6px !important;
}
.hp-nav-caret {
  font-size: 10px;
  margin-left: 2px;
  transition: transform .22s ease;
  opacity: 0.75;
}
.hp-nav-item-dropdown:hover .hp-nav-caret {
  transform: rotate(180deg);
  opacity: 1;
}
.hp-mobile-submenu-toggle {
  display: none;
}
.hp-mobile-submenu-toggle i,
.hp-mobile-submenu-toggle svg {
  transition: transform .25s ease !important;
  display: inline-block !important;
  transform-origin: center center !important;
}
.hp-nav-item-dropdown.open .hp-mobile-submenu-toggle i,
.hp-nav-item-dropdown.open .hp-mobile-submenu-toggle svg {
  transform: rotate(180deg) !important;
}

.hp-nav-submenu {
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%) translateY(10px);
  min-width: 230px;
  background: #ffffff;
  border: 1px solid var(--hp-card-border);
  border-radius: 14px;
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.12);
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 3px;
  z-index: 1100;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity .2s ease, transform .2s ease, visibility .2s ease;
}
.hp-nav-submenu::before {
  content: '';
  position: absolute;
  top: -12px;
  left: 0;
  right: 0;
  height: 14px;
}
.hp-nav-item-dropdown:not(.hp-dropdown-force-close):hover .hp-nav-submenu:not(.hp-closed),
.hp-nav-item-dropdown:not(.hp-dropdown-force-close):focus-within .hp-nav-submenu:not(.hp-closed) {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translateX(-50%) translateY(6px);
}
.hp-nav-item-dropdown.hp-dropdown-force-close .hp-nav-submenu,
.hp-nav-submenu.hp-closed {
  opacity: 0 !important;
  visibility: hidden !important;
  pointer-events: none !important;
  transform: translateX(-50%) translateY(10px) !important;
  display: none !important;
}
.hp-submenu-item {
  display: flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
  padding: 9px 14px !important;
  border-radius: 8px !important;
  text-decoration: none !important;
  color: #2b2118 !important;
  font-size: 14px !important;
  font-weight: 500 !important;
  background: transparent !important;
  transition: all .15s ease !important;
  white-space: nowrap !important;
  box-sizing: border-box !important;
  text-align: left !important;
}

.hp-submenu-item.active,
.hp-nav-submenu .hp-submenu-item.active,
.hp-nav-links .hp-nav-submenu a.active,
.hp-other-submenu a.active,
.hp-nav-links.open .hp-submenu-item.active,
.hp-nav-drawer-content .hp-submenu-item.active {
  background: transparent !important;
  color: #8c5812 !important;
  font-weight: 700 !important;
  padding: 9px 14px 9px 28px !important;
  border: none !important;
  border-left: none !important;
}

.hp-submenu-item.active span,
.hp-nav-submenu .hp-submenu-item.active span,
.hp-nav-links .hp-nav-submenu a.active span,
.hp-other-submenu a.active span,
.hp-nav-links.open .hp-submenu-item.active span,
.hp-nav-drawer-content .hp-submenu-item.active span {
  background: transparent !important;
  color: #8c5812 !important;
  font-weight: 700 !important;
  padding: 0 !important;
  margin: 0 !important;
}

.hp-submenu-item.active:hover,
.hp-nav-submenu .hp-submenu-item.active:hover,
.hp-other-submenu a.active:hover {
  background: transparent !important;
  color: #8c5812 !important;
  padding: 9px 14px 9px 28px !important;
}

.hp-submenu-item.active:hover span,
.hp-nav-submenu .hp-submenu-item.active:hover span,
.hp-other-submenu a.active:hover span {
  background: transparent !important;
  color: #8c5812 !important;
  padding: 0 !important;
  margin: 0 !important;
}

.hp-submenu-item:hover {
  background: transparent !important;
  color: var(--hp-gold, #b8863b) !important;
  padding-left: 14px !important;
}
.hp-submenu-sep {
  height: 1px;
  background: #f0eae1;
  margin: 4px 6px;
}
.hp-nav-actions {
  display: flex; align-items: center; gap: 12px; flex: none;
}
.hp-search-btn {
  width: 38px; height: 38px; border-radius: 50%;
  border: 1px solid transparent; background: transparent;
  color: #4a4034; font-size: 16px; display: flex;
  align-items: center; justify-content: center; cursor: pointer;
  transition: all .2s;
}
.hp-search-btn:hover {
  background: #f5efe6; color: var(--hp-gold);
}
/* Custom Homepage Search Modal Overlay (Spotlight Command Palette) */
.hp-search-overlay {
  position: fixed;
  inset: 0;
  z-index: 99999;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 85px 16px 24px;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.2s cubic-bezier(0.16, 1, 0.3, 1), visibility 0.2s;
}
.hp-search-overlay.active {
  opacity: 1;
  visibility: visible;
}
.hp-search-modal {
  width: 100%;
  max-width: 660px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  box-shadow: 0 25px 60px -15px rgba(15, 23, 42, 0.25), 0 0 1px 1px rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  max-height: calc(100vh - 120px);
  transform: translateY(-12px) scale(0.98);
  transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}
.hp-search-overlay.active .hp-search-modal {
  transform: translateY(0) scale(1);
}

/* Modal Header Bar */
.hp-spotlight-hdr {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  background: #ffffff;
  border-bottom: 1px solid #f1f5f9;
}
.hp-spotlight-icon {
  color: #64748b;
  font-size: 17px;
  margin-left: 2px;
  flex-shrink: 0;
}
.hp-spotlight-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 15.5px;
  font-weight: 400;
  color: #1e293b;
  outline: none;
  font-family: inherit;
  padding: 0;
}
.hp-spotlight-input::placeholder {
  color: #94a3b8;
  font-weight: 400;
}
.hp-spotlight-esc-btn {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 5px;
  font-size: 12px !important;
  min-height: unset !important;
  height: auto !important;
  font-weight: 500;
  color: #64748b;
  font-family: inherit;
  cursor: pointer;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  transition: all 0.15s ease;
  flex-shrink: 0;
  line-height: 1.4;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
[data-dev="tablet"] .hp-spotlight-esc-btn,
[data-dev="phone"] .hp-spotlight-esc-btn {
  min-height: unset !important;
  padding: 5px !important;
  font-size: 12px !important;
}
.hp-spotlight-esc-btn:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
  color: #1e293b;
}

/* Modal Body */
.hp-spotlight-body {
  flex: 1;
  overflow-y: auto;
  padding: 0;
  min-height: 160px;
}

/* Empty Initial State - matches screenshot */
.hp-spotlight-empty-state {
  text-align: center;
  padding: 46px 28px 50px;
}
.hp-spotlight-empty-title {
  font-size: 17.5px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 10px;
  letter-spacing: -0.01em;
}
.hp-spotlight-empty-desc {
  font-size: 14px;
  color: #64748b;
  line-height: 1.6;
  max-width: 530px;
  margin: 0 auto;
}

/* Search Results List */
.hp-spotlight-list {
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.hp-spotlight-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 12px;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
  border: 1px solid transparent;
}
.hp-spotlight-item:hover,
.hp-spotlight-item.selected {
  background: #f8fafc;
  border-color: #e2e8f0;
}
.hp-spotlight-item-icon {
  width: 38px;
  height: 38px;
  border-radius: 8px;
  overflow: hidden;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  font-size: 15px;
  flex-shrink: 0;
}
.hp-spotlight-item-icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.hp-spotlight-item-content {
  flex: 1;
  min-width: 0;
}
.hp-spotlight-item-name {
  font-size: 14.5px;
  font-weight: 600;
  color: #1e293b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.hp-spotlight-item-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #64748b;
  margin-top: 2px;
}
.hp-spotlight-item-badge {
  display: inline-block;
  padding: 1px 6px;
  border-radius: 4px;
  background: #f1f5f9;
  color: #475569;
  font-weight: 500;
  font-size: 11px;
}
.hp-spotlight-item-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}
.hp-spotlight-item-price {
  font-size: 14px;
  font-weight: 600;
  color: #b8863b;
}
.hp-spotlight-item-enter {
  display: none;
  align-items: center;
  font-size: 12px;
  color: #94a3b8;
}
.hp-spotlight-item.selected .hp-spotlight-item-enter,
.hp-spotlight-item:hover .hp-spotlight-item-enter {
  display: flex;
}

/* Not Found State */
.hp-spotlight-not-found {
  text-align: center;
  padding: 40px 20px 44px;
}
.hp-spotlight-not-found-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  color: #94a3b8;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  margin-bottom: 12px;
}
.hp-spotlight-not-found-title {
  font-size: 16px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 6px;
}
.hp-spotlight-not-found-desc {
  font-size: 13.5px;
  color: #64748b;
  max-width: 440px;
  margin: 0 auto 16px;
  line-height: 1.5;
}

/* Modal Footer Bar - matches screenshot */
.hp-spotlight-ftr {
  padding: 10px 18px;
  background: #f8fafc;
  border-top: 1px solid #f1f5f9;
  display: flex;
  align-items: center;
  font-size: 13px;
  color: #64748b;
  gap: 4px;
  line-height: 1.4;
}
.hp-spotlight-kbd {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 5px;
  padding: 2px 7px;
  font-size: 12px;
  font-weight: 500;
  color: #475569;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 22px;
  font-family: inherit;
}
.hp-spotlight-hint-txt {
  color: #64748b;
  margin-right: 4px;
}
.hp-spotlight-dot {
  color: #94a3b8;
  margin: 0 6px;
  font-weight: 600;
}

@media (max-width: 640px) {
  .hp-search-overlay {
    padding: 30px 10px 16px;
  }
  .hp-search-modal {
    border-radius: 14px;
    max-height: calc(100vh - 50px);
  }
  .hp-spotlight-hdr {
    padding: 12px 14px;
  }
  .hp-spotlight-input {
    font-size: 14.5px;
  }
  .hp-spotlight-empty-state {
    padding: 30px 16px 36px;
  }
  .hp-spotlight-empty-title {
    font-size: 16px;
  }
  .hp-spotlight-empty-desc {
    font-size: 13px;
  }
  .hp-spotlight-ftr {
    padding: 8px 12px;
    font-size: 12px;
    flex-wrap: wrap;
    justify-content: center;
  }
  .hp-spotlight-kbd {
    padding: 1px 5px;
    font-size: 10.5px;
    height: 20px;
  }
}

.hp-lang-btn {
  width: 38px;
  height: 38px;
  min-width: 0 !important;
  min-height: 0 !important;
  border-radius: 50%;
  border: 1px solid #ebdccb;
  background: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all .2s ease;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
  padding: 0 !important;
  flex-shrink: 0;
}
.hp-lang-btn:hover {
  border-color: var(--hp-gold, #b8863b);
  background: #fdfaf6;
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(184, 134, 59, 0.16);
}
.hp-lang-btn:active {
  transform: translateY(0);
}
.hp-lang-btn .hp-flag-svg {
  display: block;
  border-radius: 2px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.22);
  pointer-events: none;
}
.hp-nav-mobile-acts .hp-lang-btn {
  width: auto !important;
  height: auto !important;
  min-width: 0 !important;
  min-height: 0 !important;
  border-radius: 8px !important;
  padding: 6px 10px !important;
  gap: 0;
}
.hp-nav-mobile-acts .hp-lang-btn .hp-flag-svg {
  width: 26px;
  height: 18px;
}
.hp-btn-nav-book {
  background: var(--hp-gold);
  color: #ffffff !important;
  border-radius: 8px;
  padding: 9px 18px;
  font-size: 13.5px; font-weight: 600;
  text-decoration: none; display: inline-flex;
  align-items: center; gap: 8px;
  box-shadow: 0 4px 12px rgba(184, 134, 59, 0.25);
  transition: all .2s;
}
.hp-btn-nav-book:hover {
  background: var(--hp-gold-hover);
  transform: translateY(-1px);
}
.hp-btn-nav-staff {
  background: #f5efe6; border: 1px solid var(--hp-card-border);
  color: #4a4034; border-radius: 8px; padding: 7px 14px;
  font-size: 13px; font-weight: 600; display: inline-flex;
  align-items: center; gap: 6px; cursor: pointer;
}
.hp-btn-nav-staff:hover { background: #ede2d2; }
.hp-menu-toggle {
  display: none; width: 38px; height: 38px; border-radius: 8px;
  background: #f5efe6; border: 1px solid var(--hp-card-border);
  color: #231d17; font-size: 17px; align-items: center;
  justify-content: center; cursor: pointer;
}
.hp-nav-mobile-acts,
.hp-nav-mobile-info { display: none !important; }

/* Banner / Hero Carousel (Slick Full Width) */
.hp-banner-sec {
  width: 100%; position: relative; overflow: hidden;
  background: #111e17;
}
.hp-slider-wrap {
  position: relative; width: 100%; height: 530px;
  overflow: hidden; user-select: none;
}
.hp-slider-track {
  display: flex; width: 100%; height: 100%;
  transition: transform .75s cubic-bezier(.25,1,.5,1);
  will-change: transform;
}
.hp-slide {
  flex: 0 0 100%; width: 100%; height: 100%;
  position: relative; background-size: cover; background-position: center;
  display: flex; align-items: center; cursor: pointer;
}
.hp-slide-overlay {
  position: absolute; inset: 0;
  background: linear-gradient(90deg, rgba(14,24,19,0.88) 0%, rgba(14,24,19,0.72) 48%, rgba(14,24,19,0.18) 100%);
  pointer-events: none;
}
.hp-slide-inner {
  max-width: 1200px; width: 100%; margin: 0 auto;
  padding: 0 32px; position: relative; z-index: 2; box-sizing: border-box;
}
.hp-slide-content {
  max-width: 600px; color: #fff;
}
.hp-slide-curved-tag {
  font-family: var(--hp-font-serif);
  font-style: italic;
  font-size: 20px;
  color: #e6b86a;
  letter-spacing: 1px;
  margin-bottom: 12px;
  display: block;
}
.hp-slide-title {
  font-family: var(--hp-font-serif);
  font-size: 52px; font-weight: 800; line-height: 1.15;
  margin: 0 0 16px; color: #ffffff;
  text-shadow: 0 2px 12px rgba(0,0,0,0.4);
}
.hp-slide-sub {
  font-size: 15.5px; line-height: 1.6;
  color: rgba(255,255,255,0.88); margin: 0 0 28px;
  text-shadow: 0 1px 4px rgba(0,0,0,0.5);
  max-width: 480px;
}
.hp-slide-actions {
  display: flex; gap: 14px; flex-wrap: wrap;
}
.hp-btn-hero-primary {
  background: var(--hp-gold); color: #ffffff !important;
  border-radius: 999px; padding: 12px 26px;
  font-size: 14.5px; font-weight: 600; text-decoration: none;
  display: inline-flex; align-items: center; gap: 8px;
  box-shadow: 0 4px 16px rgba(184, 134, 59, 0.4);
  transition: all .2s; border: none; cursor: pointer;
}
.hp-btn-hero-primary:hover {
  background: var(--hp-gold-hover); transform: translateY(-2px);
}
.hp-btn-hero-secondary {
  background: rgba(20,20,20,0.45); backdrop-filter: blur(8px);
  border: 1px solid rgba(255,255,255,0.4); color: #ffffff !important;
  border-radius: 999px; padding: 12px 24px;
  font-size: 14.5px; font-weight: 600; text-decoration: none;
  display: inline-flex; align-items: center; gap: 8px;
  transition: all .2s; cursor: pointer;
}
.hp-btn-hero-secondary:hover {
  background: rgba(255,255,255,0.2); transform: translateY(-2px);
}
.hp-slide-quick-edit {
  position: absolute; top: 20px; left: 24px;
  background: rgba(184, 134, 59, 0.95); backdrop-filter: blur(8px);
  color: #fff; font-size: 12px; font-weight: 700;
  padding: 6px 14px; border-radius: 999px; border: 0;
  cursor: pointer; z-index: 8; display: flex; align-items: center; gap: 6px;
  box-shadow: 0 4px 14px rgba(0,0,0,0.3); transition: all .2s;
}
.hp-slide-quick-edit:hover { background: #d4a359; transform: scale(1.05); }

/* Hero Slider Dots (Bottom-Left) */
.hp-slider-dots-bottomleft {
  position: absolute; bottom: 28px; left: calc((100% - 1200px)/2 + 32px);
  display: flex; gap: 9px; z-index: 8; align-items: center;
}
@media(max-width: 1240px) {
  .hp-slider-dots-bottomleft { left: 32px; }
}
.hp-slider-dot {
  position: relative !important;
  display: inline-block !important;
  width: 10px !important; height: 10px !important;
  min-width: 10px !important; min-height: 10px !important;
  max-width: 10px !important; max-height: 10px !important;
  line-height: 0 !important; font-size: 0 !important;
  border-radius: 50% !important;
  background: transparent !important;
  border: 1.5px solid rgba(255,255,255,0.75) !important;
  cursor: pointer !important; padding: 0 !important; margin: 0 !important;
  box-sizing: border-box !important; flex: 0 0 10px !important;
  transition: all .25s ease !important; outline: none !important;
}
.hp-slider-dot::before {
  content: '';
  position: absolute;
  top: -10px; bottom: -10px;
  left: -6px; right: -6px;
}
.hp-slider-dot:hover {
  border-color: #ffffff !important;
  background: rgba(255,255,255,0.35) !important;
  transform: scale(1.2) !important;
}
.hp-slider-dot.active {
  background: var(--hp-gold) !important;
  border-color: var(--hp-gold) !important;
  box-shadow: 0 0 6px rgba(184, 134, 59, 0.85) !important;
  transform: scale(1.15) !important;
}

/* Hero Slider Arrows (Bottom-Right Glassmorphism) */
.hp-slider-arrows-bottomright {
  position: absolute; bottom: 28px; right: calc((100% - 1200px)/2 + 32px);
  display: flex !important; gap: 10px; z-index: 8;
  align-items: center !important; justify-content: center !important;
}
@media(max-width: 1240px) {
  .hp-slider-arrows-bottomright { right: 32px; }
}
.hp-slider-arrow-btn {
  position: relative !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 36px !important;
  height: 36px !important;
  min-width: 36px !important;
  min-height: 36px !important;
  max-width: 36px !important;
  max-height: 36px !important;
  flex: 0 0 36px !important;
  flex-shrink: 0 !important;
  aspect-ratio: 1 / 1 !important;
  border-radius: 50% !important;
  background: rgba(0,0,0,0.35) !important;
  backdrop-filter: blur(8px) !important;
  -webkit-backdrop-filter: blur(8px) !important;
  border: 1px solid rgba(255,255,255,0.35) !important;
  color: #fff !important;
  padding: 0 !important;
  margin: 0 !important;
  box-sizing: border-box !important;
  cursor: pointer !important;
  transition: all .2s !important;
  font-size: 13px !important;
  line-height: 1 !important;
  -webkit-appearance: none !important;
  appearance: none !important;
  outline: none !important;
}
.hp-slider-arrow-btn:hover {
  background: rgba(184, 134, 59, 0.85) !important;
  border-color: var(--hp-gold) !important;
}
.hp-slider-arrow-btn i,
.hp-slider-arrow-btn svg {
  display: inline-block !important;
  width: 1em !important;
  height: 1em !important;
  line-height: 1 !important;
  margin: 0 !important;
  padding: 0 !important;
  flex-shrink: 0 !important;
  pointer-events: none !important;
  vertical-align: middle !important;
}

/* 4 Feature Highlights Strip */
.hp-features-strip {
  max-width: 1200px; margin: -15px auto 48px;
  background: #ffffff; border-radius: 16px;
  border: 1px solid var(--hp-card-border);
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
  display: grid; grid-template-columns: repeat(4, 1fr);
  padding: 24px 20px; position: relative; z-index: 10;
  box-sizing: border-box;
}
.hp-feature-item {
  display: flex; flex-direction: column; align-items: center;
  text-align: center; padding: 0 16px;
  border-right: 1px solid #f0eae1;
}
.hp-feature-item:last-child { border-right: none; }
.hp-feature-icon {
  font-size: 24px; color: var(--hp-gold); margin-bottom: 10px;
}
.hp-feature-title {
  font-size: 14.5px; font-weight: 700; color: #231d17; margin-bottom: 4px;
}
.hp-feature-desc {
  font-size: 12.5px; color: var(--hp-mut-text); line-height: 1.4;
}


.hp-feat-svg {
  font-size: 26px; color: var(--hp-gold); margin-bottom: 8px; display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px;
}
.hp-search-btn {
  width: 36px; height: 36px; border-radius: 50%; border: none;
  background: transparent; color: #33261a; font-size: 16px;
  cursor: pointer; display: flex; align-items: center; justify-content: center;
  transition: all .2s;
}
.hp-search-btn:hover {
  color: var(--hp-gold); background: rgba(0,0,0,0.05);
}
.hp-slide-quick-edit {
  display: none !important;
}


/* ===== Homepage Visual Editor Modal & Floating Bar ===== */
.hp-floating-admin {
  position: fixed; bottom: 24px; right: 24px; z-index: 9999;
  display: flex; gap: 8px; align-items: center;
}
.hp-btn-float-edit {
  background: var(--hp-gold, #b8863b); color: #ffffff !important;
  border: 2px solid #ffffff; box-shadow: 0 8px 24px rgba(0,0,0,0.28);
  border-radius: 999px; padding: 10px 18px;
  font-size: 13.5px; font-weight: 700; cursor: pointer;
  display: flex; align-items: center; gap: 8px;
  transition: all .25s ease; text-decoration: none;
}
.hp-btn-float-edit:hover {
  background: var(--hp-gold-hover, #9e712f); transform: translateY(-3px) scale(1.02);
  box-shadow: 0 12px 30px rgba(0,0,0,0.35);
}
.hp-btn-footer-edit {
  background: rgba(255,255,255,0.08); color: #ffffff;
  border: 1px solid rgba(255,255,255,0.2); border-radius: 8px;
  padding: 8px 14px; font-size: 13px; font-weight: 600;
  cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
  margin-top: 10px; transition: all .2s;
}
.hp-btn-footer-edit:hover {
  background: rgba(255,255,255,0.16); border-color: var(--hp-gold, #b8863b);
  color: var(--hp-gold, #b8863b);
}

.hp-modal-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.68);
  display: none; align-items: center; justify-content: center;
  z-index: 999999!important; backdrop-filter: blur(5px); padding: 16px;
}
.hp-modal-overlay.on { display: flex !important; }
.hp-editor-box {
  background: #ffffff; border-radius: 16px; width: 1150px; max-width: 100%;
  max-height: 92vh; display: flex; flex-direction: column;
  box-shadow: 0 24px 64px rgba(0,0,0,0.35); overflow: hidden;
  font-family: "Noto Sans", system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif;
  color: #231d17;
}
.hp-editor-head {
  padding: 16px 22px; border-bottom: 1px solid #eee; display: flex;
  justify-content: space-between; align-items: center; background: #faf8f5; flex-shrink: 0;
}
.hp-editor-head h3 { margin: 0; font-size: 18.5px; font-weight: 700; color: #182d24; display: flex; align-items: center; gap: 8px; }
.hp-editor-head p { margin: 3px 0 0; font-size: 12.5px; color: #766a5c; }
.hp-editor-tabs-bar {
  display: flex; gap: 4px; padding: 10px 20px 0; background: #faf8f5;
  border-bottom: 1px solid #e8e0d5; overflow-x: auto; flex-shrink: 0;
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.hp-editor-tabs-bar::-webkit-scrollbar { display: none; }
.hp-ed-tab-btn {
  padding: 9px 15px; font-size: 13px; font-weight: 600; color: #63574c;
  background: transparent; border: none; border-bottom: 3px solid transparent;
  cursor: pointer; white-space: nowrap; transition: all .2s; border-radius: 6px 6px 0 0;
  display: flex; align-items: center; gap: 6px;
}
.hp-ed-tab-btn:hover { color: #b8863b; background: rgba(184,134,59,0.06); }
.hp-ed-tab-btn.active {
  color: #b8863b; border-bottom-color: #b8863b; background: #ffffff; font-weight: 700;
}
.hp-editor-body {
  padding: 22px; overflow-y: auto; flex: 1; max-height: calc(92vh - 170px);
  background: #ffffff;
}
.hp-editor-foot {
  padding: 12px 22px; border-top: 1px solid #eee; background: #faf8f5;
  display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; flex-shrink: 0;
}
.hp-ed-card {
  background: #fdfcfb; border: 1px solid #eee5da; border-radius: 12px;
  padding: 16px; margin-bottom: 16px;
}
.hp-ed-card-head {
  font-size: 14.5px; font-weight: 700; color: #231d17; margin: 0 0 12px;
  display: flex; align-items: center; gap: 8px;
}
.hp-ed-grid-2 {
  display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 12px;
}
.hp-ed-grid-3 {
  display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 12px;
}
.hp-ed-grid-4 {
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 12px;
}
.hp-ed-field { display: flex; flex-direction: column; gap: 4px; }
.hp-ed-field label { font-size: 12.5px; font-weight: 600; color: #42362b; }
.hp-ed-field input, .hp-ed-field textarea, .hp-ed-field select {
  padding: 8px 12px; border: 1px solid #dcd3c7; border-radius: 8px;
  font-size: 13.5px; outline: none; background: #ffffff; color: #231d17;
  transition: border .2s; width: 100%; box-sizing: border-box; font-family: inherit;
}
.hp-ed-field input:focus, .hp-ed-field textarea:focus, .hp-ed-field select:focus {
  border-color: #b8863b; box-shadow: 0 0 0 2px rgba(184,134,59,0.18);
}
.hp-img-upload-row {
  display: flex; gap: 10px; align-items: center;
}
.hp-img-thumb-preview {
  width: 54px; height: 54px; object-fit: cover; border-radius: 8px;
  border: 1px solid #dcd3c7; background: #f8f6f2; flex-shrink: 0; display: block;
}

/* ==========================================================================
   UI KIT - BỘ GIAO DIỆN CHUẨN CHO PHẦN NHẬP LIỆU DỰ ÁN (FORM & INPUT KIT)
   Giúp các form đồng bộ thẩm mỹ, giảm lặp code, dễ mở rộng và bảo trì.
   ========================================================================== */
.uikit-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
  padding: 20px;
  margin-bottom: 18px;
  transition: all .2s ease;
}
.uikit-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid #f1f5f9;
  flex-wrap: wrap;
}
.uikit-card-header-main {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  flex: 1;
  min-width: 240px;
}
.uikit-card-icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: #fbf5eb;
  color: #b8863b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
  border: 1px solid rgba(184, 134, 59, 0.25);
}
.uikit-card-title {
  font-size: 16px;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.35;
}
.uikit-card-desc {
  font-size: 13px;
  color: #64748b;
  margin-top: 4px;
  line-height: 1.45;
}
.uikit-subcard {
  background: #fafaf9;
  border: 1px solid #e7e5e4;
  border-radius: 12px;
  padding: 16px;
  transition: all .2s ease;
}
.uikit-subcard:hover {
  border-color: #d6d3d1;
  background: #f5f5f4;
}
.uikit-subcard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px dashed #e7e5e4;
  gap: 8px;
  flex-wrap: wrap;
}
.uikit-subcard-title {
  font-size: 14px;
  font-weight: 700;
  color: #b8863b;
}
.uikit-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 6px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.uikit-badge-gold {
  background: #fbf5eb;
  color: #b8863b;
  border: 1px solid rgba(184, 134, 59, 0.3);
  margin-bottom: 6px;
}
.uikit-badge-sm {
  font-size: 11px;
  padding: 2px 7px;
  background: #f1f5f9;
  color: #475569;
  border-radius: 4px;
}
.uikit-grid {
  display: grid;
  margin-bottom: 12px;
}
.uikit-grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.uikit-grid-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.uikit-grid-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.uikit-grid-settings-tax {
  display: grid !important;
  grid-template-columns: minmax(75px, 0.85fr) minmax(105px, 1.15fr) minmax(105px, 1.15fr) minmax(120px, 1.4fr) !important;
  gap: 10px !important;
  align-items: start !important;
}
.uikit-grid-settings-tax .uikit-field {
  min-width: 0 !important;
  margin-bottom: 0 !important;
}
.uikit-grid-settings-tax .uikit-label-row {
  height: 22px !important;
  line-height: 22px !important;
  display: flex !important;
  align-items: center !important;
  margin-bottom: 6px !important;
  overflow: hidden !important;
}
.uikit-grid-settings-tax .uikit-label {
  font-size: 12px !important;
  font-weight: 600 !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  display: inline-flex !important;
  align-items: center !important;
  gap: 4px !important;
  max-width: 100% !important;
  margin: 0 !important;
  color: #334155 !important;
}
.uikit-grid-settings-tax .uikit-label-icon {
  font-size: 11px !important;
  color: #b8863b !important;
  flex-shrink: 0 !important;
}
.uikit-grid-settings-tax input.uikit-input {
  height: 42px !important;
  padding: 0 10px !important;
  font-size: 13.5px !important;
  box-sizing: border-box !important;
}
@media (max-width: 1100px) {
  .cg {
    grid-template-columns: 1fr !important;
    gap: 18px !important;
  }
}
@media (max-width: 768px) {
  .uikit-grid-settings-tax {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 12px 10px !important;
  }
}
@media (max-width: 420px) {
  .uikit-grid-settings-tax {
    grid-template-columns: 1fr !important;
    gap: 10px !important;
  }
}
@media (max-width: 768px) {
  .uikit-grid-2, .uikit-grid-3, .uikit-grid-4 {
    grid-template-columns: 1fr;
  }

  /* Modal centered in viewport on mobile devices (height max 75dvh) */
  #modal, #dlg {
    padding: 10px !important;
    align-items: center !important;
    justify-content: center !important;
  }
  #modal > div, #dlg > .box, #dlg > div {
    width: min(560px, calc(100vw - 20px)) !important;
    max-width: 100% !important;
    max-height: 75vh !important;
    max-height: 75dvh !important;
    border-radius: 16px !important;
    margin: auto !important;
    padding: 16px 14px !important;
    box-sizing: border-box !important;
    box-shadow: 0 16px 40px rgba(0,0,0,0.35) !important;
    overflow-y: auto !important;
    -webkit-overflow-scrolling: touch !important;
  }
  #modal .row {
    flex-wrap: wrap !important;
    gap: 8px !important;
  }
  #modal .row input, #modal .row select {
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
  }
  #modal button {
    min-height: 40px !important;
  }

  /* POS Order Modal responsive layout */
  .v2o-tabs {
    display: flex !important;
    gap: 8px !important;
    margin: 0 0 12px !important;
  }
  .v2o-tabs button {
    flex: 1 !important;
    min-height: 42px !important;
    border-radius: 10px !important;
    font-weight: 600 !important;
  }
  .v2o-body {
    display: grid !important;
    grid-template-columns: 1fr !important;
    gap: 12px !important;
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
  }
  .v2o-body[data-tab=menu] .v2o-side {
    display: none !important;
  }
  .v2o-body[data-tab=order] .v2o-menu {
    display: none !important;
  }
  .v2o-menu, .v2o-side {
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
  }
  .v2o-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 8px !important;
    max-height: none !important;
    overflow: visible !important;
  }
  .v2o-card {
    padding: 8px !important;
    border-radius: 10px !important;
  }
  .v2o-img {
    height: 72px !important;
  }
  .v2o-hd {
    flex-direction: column !important;
    align-items: stretch !important;
    gap: 8px !important;
    margin: -14px -14px 12px !important;
    padding: 14px 14px 10px !important;
    border-radius: 20px 20px 0 0 !important;
  }
  .v2o-hd > div:first-child {
    width: 100% !important;
  }
  .v2o-hacts {
    width: 100% !important;
    display: flex !important;
    justify-content: flex-end !important;
    align-items: center !important;
    gap: 6px !important;
    flex-wrap: wrap !important;
  }
  .v2o-hacts button {
    font-size: 13px !important;
    padding: 7px 10px !important;
  }
  .v2o-hacts button.ib {
    flex: 0 0 36px !important;
    width: 36px !important;
    height: 36px !important;
    padding: 0 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
  }
  .v2o-ft {
    margin: 14px -14px calc(-14px - env(safe-area-inset-bottom, 0px)) !important;
    padding: 12px 14px !important;
    flex-wrap: wrap !important;
    gap: 10px !important;
  }
  .v2o-ft > div {
    flex: 1 1 auto !important;
  }
  .v2o-ft button.p {
    flex: 1 1 auto !important;
    min-height: 42px !important;
    justify-content: center !important;
  }

  /* POS Tables & Layout: 2 columns on mobile */
  .v2-pos {
    grid-template-columns: 1fr !important;
    gap: 12px !important;
  }
  .v2-tiles {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 10px !important;
  }
  .tabs {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 8px !important;
  }
  .pos-type-filter {
    flex-wrap: nowrap !important;
    overflow-x: auto !important;
    -webkit-overflow-scrolling: touch !important;
    padding-bottom: 6px !important;
  }
  .pos-type-filter button {
    flex: 0 0 auto !important;
    white-space: nowrap !important;
  }

  /* Customer QR Order View & Login Form */
  .qo {
    width: 100% !important;
    max-width: 520px !important;
    margin: 0 auto !important;
    box-sizing: border-box !important;
  }
  .qo-bar2 {
    width: calc(100% - 24px) !important;
    max-width: 496px !important;
    left: 50% !important;
    transform: translateX(-50%) !important;
    box-sizing: border-box !important;
  }
  .qo-sheet {
    width: 100% !important;
    max-width: 520px !important;
    box-sizing: border-box !important;
    border-radius: 20px 20px 0 0 !important;
  }
  .login {
    width: 100% !important;
    max-width: 100% !important;
    padding: 14px !important;
    margin: 10px auto !important;
    box-sizing: border-box !important;
  }
  .login .menu {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 8px !important;
  }
  .login-card {
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
    padding: 20px 16px !important;
  }
  .qrs {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 8px !important;
  }

  /* Layout & Sidebar on Mobile */
  #app {
    flex-direction: column !important;
    width: 100% !important;
    max-width: 100vw !important;
    overflow-x: clip !important;
    overflow-y: visible !important;
  }
  aside, body.col aside, html[data-dev=phone] aside {
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    bottom: 0 !important;
    width: 260px !important;
    max-width: 80vw !important;
    transform: translateX(-105%) !important;
    z-index: 9999 !important;
    transition: transform .25s ease !important;
    box-shadow: 4px 0 20px rgba(0,0,0,0.15) !important;
  }
  body.drawer aside, body.col.drawer aside, html[data-dev=phone] body.drawer aside {
    transform: translateX(0) !important;
    width: 100% !important;
    max-width: 100% !important;
    right: 0 !important;
    border-right: 0 !important;
    box-shadow: none !important;
  }
  main {
    width: 100% !important;
    max-width: 100vw !important;
    padding: 12px !important;
    margin: 0 !important;
    box-sizing: border-box !important;
    min-width: 0 !important;
    overflow-x: hidden !important;
  }

  /* Overview Dashboard on Mobile */
  .ov-container {
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    overflow-x: hidden !important;
    gap: 12px !important;
  }
  .ov-header {
    flex-direction: column !important;
    align-items: stretch !important;
    gap: 12px !important;
    padding: 12px 14px !important;
    border-radius: 14px !important;
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
  }
  .ov-header-left {
    width: 100% !important;
    max-width: 100% !important;
    gap: 10px !important;
  }
  .ov-title-box {
    min-width: 0 !important;
    flex: 1 1 auto !important;
  }
  .ov-title-box h3 {
    font-size: 15px !important;
    flex-wrap: wrap !important;
    white-space: normal !important;
    word-break: break-word !important;
    gap: 6px !important;
  }
  .ov-date-sub {
    font-size: 11.5px !important;
    white-space: normal !important;
  }
  .ov-header-actions {
    display: grid !important;
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 8px !important;
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
    flex-wrap: wrap !important;
  }
  .ov-btn-act {
    width: 100% !important;
    min-height: 40px !important;
    height: auto !important;
    padding: 8px 6px !important;
    justify-content: center !important;
    font-size: 12.5px !important;
    border-radius: 8px !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    text-align: center !important;
  }
  .ov-kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 10px !important;
    width: 100% !important;
  }
  .ov-kpi-card {
    padding: 12px 14px !important;
    border-radius: 12px !important;
  }
  .ov-kpi-val {
    font-size: 18px !important;
  }
  .ov-col {
    min-width: 0 !important;
    max-width: 100% !important;
    width: 100% !important;
    box-sizing: border-box !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 12px !important;
    overflow: hidden !important;
  }
  .ov-main-grid {
    grid-template-columns: minmax(0, 1fr) !important;
    gap: 12px !important;
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    box-sizing: border-box !important;
  }
  .ov-card, .ov-card-trend {
    padding: 12px 14px !important;
    border-radius: 12px !important;
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    box-sizing: border-box !important;
    overflow: hidden !important;
  }
  .ov-card-head {
    display: flex !important;
    flex-direction: column !important;
    align-items: flex-start !important;
    gap: 6px !important;
    width: 100% !important;
    box-sizing: border-box !important;
    padding-bottom: 8px !important;
    margin-bottom: 10px !important;
  }
  .ov-card-head h4 {
    font-size: 14px !important;
    white-space: normal !important;
    word-break: break-word !important;
    line-height: 1.3 !important;
    gap: 6px !important;
    color: var(--fg) !important;
  }
  .ov-card-head .ov-more-link, .ov-card-head .tag {
    font-size: 12px !important;
    align-self: flex-start !important;
    white-space: normal !important;
  }
  .ov-trend-head {
    display: flex !important;
    flex-direction: column !important;
    align-items: flex-start !important;
    gap: 6px !important;
    width: 100% !important;
    box-sizing: border-box !important;
    margin-bottom: 10px !important;
  }
  .ov-trend-title {
    font-size: 14px !important;
    white-space: normal !important;
    word-break: break-word !important;
    line-height: 1.3 !important;
    gap: 6px !important;
    color: var(--fg) !important;
  }
  .ov-trend-today-badge {
    align-self: flex-start !important;
    font-size: 12px !important;
    padding: 3px 8px !important;
    border-radius: 6px !important;
    background: var(--card) !important;
    border: 1.5px solid var(--bd) !important;
    color: var(--fg) !important;
  }
  .ov-trend-chart-scroll {
    width: 100% !important;
    max-width: 100% !important;
    overflow-x: auto !important;
    -webkit-overflow-scrolling: touch !important;
    box-sizing: border-box !important;
  }
  .ov-trend-chart-box {
    display: flex !important;
    gap: 4px !important;
    width: 100% !important;
    box-sizing: border-box !important;
    height: 145px !important;
    margin-bottom: 4px !important;
  }
  .ov-trend-yaxis {
    width: 20px !important;
    font-size: 10px !important;
    flex-shrink: 0 !important;
    color: var(--mut) !important;
  }
  .ov-trend-stage {
    flex: 1 !important;
    min-width: 0 !important;
    position: relative !important;
  }
  .ov-trend-bars {
    gap: 4px !important;
    padding: 0 2px !important;
    width: 100% !important;
    box-sizing: border-box !important;
  }
  .ov-trend-bar-col {
    min-width: 0 !important;
    flex: 1 !important;
  }
  .ov-trend-bar {
    max-width: 26px !important;
    width: 100% !important;
    border-radius: 4px 4px 0 0 !important;
  }
  .ov-trend-bar-val {
    font-size: 9px !important;
    padding: 1px 3px !important;
  }
  .ov-trend-labels-row {
    display: flex !important;
    gap: 4px !important;
    width: 100% !important;
    box-sizing: border-box !important;
    margin-bottom: 8px !important;
  }
  .ov-trend-yaxis-spacer {
    width: 20px !important;
    flex-shrink: 0 !important;
  }
  .ov-trend-labels {
    flex: 1 !important;
    min-width: 0 !important;
    display: flex !important;
    justify-content: space-between !important;
    gap: 4px !important;
    padding: 0 2px !important;
    box-sizing: border-box !important;
  }
  .ov-trend-lbl {
    flex: 1 !important;
    min-width: 0 !important;
    font-size: 9.5px !important;
    text-align: center !important;
    white-space: normal !important;
    word-break: break-all !important;
    line-height: 1.15 !important;
    color: var(--mut) !important;
  }
  .ov-trend-lbl.is-today {
    font-size: 9px !important;
    font-weight: 700 !important;
    color: var(--fg) !important;
  }
  .ov-trend-lbl.is-today .ov-trend-subdate {
    font-size: 8px !important;
    white-space: nowrap !important;
    color: var(--mut) !important;
  }
  .ov-trend-footer {
    display: flex !important;
    flex-direction: column !important;
    align-items: flex-start !important;
    gap: 6px !important;
    width: 100% !important;
    box-sizing: border-box !important;
    padding-top: 10px !important;
  }
  .ov-trend-footer-total {
    font-size: 12.5px !important;
    color: var(--mut) !important;
  }
  .ov-trend-footer-total b {
    color: var(--fg) !important;
  }
  .ov-trend-footer-link {
    font-size: 12px !important;
    align-self: flex-start !important;
    white-space: normal !important;
    color: var(--pri) !important;
  }
  .ov-space-group {
    width: 100% !important;
    box-sizing: border-box !important;
    margin-bottom: 10px !important;
  }
  .ov-space-title {
    font-size: 12px !important;
    margin-bottom: 6px !important;
  }
  .ov-space-tables {
    display: flex !important;
    flex-wrap: wrap !important;
    gap: 6px !important;
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
  }
  .ov-tbl-chip {
    padding: 5px 8px !important;
    font-size: 11px !important;
    gap: 4px !important;
    border-radius: 6px !important;
    flex: 0 0 auto !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
  }
}
html[data-dev=phone] #modal, html[data-dev=phone] #dlg {
  padding: 10px !important;
  align-items: center !important;
  justify-content: center !important;
}
html[data-dev=phone] #modal > div, html[data-dev=phone] #dlg > .box, html[data-dev=phone] #dlg > div {
  width: min(560px, calc(100vw - 20px)) !important;
  max-width: 100% !important;
  max-height: 75vh !important;
  max-height: 75dvh !important;
  border-radius: 16px !important;
  margin: auto !important;
  padding: 16px 14px !important;
  box-sizing: border-box !important;
  box-shadow: 0 16px 40px rgba(0,0,0,0.35) !important;
  overflow-y: auto !important;
  -webkit-overflow-scrolling: touch !important;
}
html[data-dev=phone] .ov-container, html[data-dev=tablet] .ov-container {
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  overflow-x: hidden !important;
  gap: 12px !important;
  box-sizing: border-box !important;
}
html[data-dev=phone] .ov-main-grid, html[data-dev=tablet] .ov-main-grid {
  grid-template-columns: minmax(0, 1fr) !important;
  gap: 12px !important;
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  box-sizing: border-box !important;
}
html[data-dev=phone] .ov-col, html[data-dev=tablet] .ov-col {
  min-width: 0 !important;
  max-width: 100% !important;
  width: 100% !important;
  box-sizing: border-box !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 12px !important;
  overflow: hidden !important;
}
html[data-dev=phone] .ov-card, html[data-dev=tablet] .ov-card,
html[data-dev=phone] .ov-card-trend, html[data-dev=tablet] .ov-card-trend {
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  box-sizing: border-box !important;
  overflow: hidden !important;
  padding: 12px 14px !important;
  border-radius: 12px !important;
}
html[data-dev=phone] .ov-trend-head, html[data-dev=tablet] .ov-trend-head,
html[data-dev=phone] .ov-card-head, html[data-dev=tablet] .ov-card-head,
html[data-dev=phone] .ov-trend-footer, html[data-dev=tablet] .ov-trend-footer {
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-start !important;
  gap: 6px !important;
  width: 100% !important;
  box-sizing: border-box !important;
}
html[data-dev=phone] .ov-trend-title, html[data-dev=tablet] .ov-trend-title,
html[data-dev=phone] .ov-card-head h4, html[data-dev=tablet] .ov-card-head h4 {
  font-size: 14px !important;
  white-space: normal !important;
  word-break: break-word !important;
  line-height: 1.3 !important;
  gap: 6px !important;
  color: var(--fg) !important;
  margin: 0 !important;
}
html[data-dev=phone] .ov-trend-today-badge, html[data-dev=tablet] .ov-trend-today-badge {
  align-self: flex-start !important;
  font-size: 12px !important;
  padding: 3px 8px !important;
  border-radius: 6px !important;
  background: var(--card) !important;
  border: 1.5px solid var(--bd) !important;
  color: var(--fg) !important;
  white-space: nowrap !important;
}
html[data-dev=phone] .ov-card-head .ov-more-link, html[data-dev=tablet] .ov-card-head .ov-more-link,
html[data-dev=phone] .ov-card-head .tag, html[data-dev=tablet] .ov-card-head .tag {
  font-size: 12px !important;
  align-self: flex-start !important;
  white-space: normal !important;
  color: var(--pri) !important;
  text-decoration: none !important;
}
html[data-dev=phone] .ov-trend-chart-scroll, html[data-dev=tablet] .ov-trend-chart-scroll {
  width: 100% !important;
  max-width: 100% !important;
  overflow-x: hidden !important;
  box-sizing: border-box !important;
}
html[data-dev=phone] .ov-trend-chart-box, html[data-dev=tablet] .ov-trend-chart-box {
  display: flex !important;
  gap: 4px !important;
  width: 100% !important;
  box-sizing: border-box !important;
  height: 145px !important;
  margin-bottom: 4px !important;
}
html[data-dev=phone] .ov-trend-yaxis, html[data-dev=tablet] .ov-trend-yaxis {
  width: 20px !important;
  font-size: 10px !important;
  flex-shrink: 0 !important;
  color: var(--mut) !important;
}
html[data-dev=phone] .ov-trend-stage, html[data-dev=tablet] .ov-trend-stage {
  flex: 1 !important;
  min-width: 0 !important;
  position: relative !important;
}
html[data-dev=phone] .ov-trend-bars, html[data-dev=tablet] .ov-trend-bars {
  position: absolute !important;
  inset: 0 !important;
  display: flex !important;
  align-items: flex-end !important;
  justify-content: space-between !important;
  gap: 4px !important;
  padding: 0 2px !important;
  width: 100% !important;
  box-sizing: border-box !important;
}
html[data-dev=phone] .ov-trend-bar-col, html[data-dev=tablet] .ov-trend-bar-col {
  min-width: 0 !important;
  flex: 1 1 0 !important;
}
html[data-dev=phone] .ov-trend-bar, html[data-dev=tablet] .ov-trend-bar {
  max-width: 26px !important;
  width: 100% !important;
  border-radius: 4px 4px 0 0 !important;
}
html[data-dev=phone] .ov-trend-labels-row, html[data-dev=tablet] .ov-trend-labels-row {
  display: flex !important;
  gap: 4px !important;
  width: 100% !important;
  box-sizing: border-box !important;
  margin-bottom: 8px !important;
}
html[data-dev=phone] .ov-trend-yaxis-spacer, html[data-dev=tablet] .ov-trend-yaxis-spacer {
  width: 20px !important;
  flex-shrink: 0 !important;
}
html[data-dev=phone] .ov-trend-labels, html[data-dev=tablet] .ov-trend-labels {
  flex: 1 !important;
  min-width: 0 !important;
  display: flex !important;
  justify-content: space-between !important;
  gap: 4px !important;
  padding: 0 2px !important;
  box-sizing: border-box !important;
}
html[data-dev=phone] .ov-trend-lbl, html[data-dev=tablet] .ov-trend-lbl {
  flex: 1 1 0 !important;
  min-width: 0 !important;
  font-size: 9.5px !important;
  text-align: center !important;
  white-space: normal !important;
  word-break: normal !important;
  line-height: 1.15 !important;
  color: var(--mut) !important;
}
html[data-dev=phone] .ov-trend-lbl.is-today, html[data-dev=tablet] .ov-trend-lbl.is-today {
  font-size: 9px !important;
  font-weight: 700 !important;
  color: var(--fg) !important;
}
html[data-dev=phone] .ov-trend-lbl.is-today .ov-trend-subdate, html[data-dev=tablet] .ov-trend-lbl.is-today .ov-trend-subdate {
  font-size: 8px !important;
  white-space: nowrap !important;
  color: var(--mut) !important;
}
html[data-dev=phone] .ov-trend-footer-total, html[data-dev=tablet] .ov-trend-footer-total {
  font-size: 12.5px !important;
  color: var(--mut) !important;
}
html[data-dev=phone] .ov-trend-footer-total b, html[data-dev=tablet] .ov-trend-footer-total b {
  color: var(--fg) !important;
}
html[data-dev=phone] .ov-trend-footer-link, html[data-dev=tablet] .ov-trend-footer-link {
  font-size: 12px !important;
  align-self: flex-start !important;
  white-space: normal !important;
  color: var(--pri) !important;
  text-decoration: none !important;
}
html[data-dev=phone] .ov-space-group, html[data-dev=tablet] .ov-space-group {
  width: 100% !important;
  box-sizing: border-box !important;
  margin-bottom: 10px !important;
}
html[data-dev=phone] .ov-space-title, html[data-dev=tablet] .ov-space-title {
  font-size: 12px !important;
  margin-bottom: 6px !important;
}
html[data-dev=phone] .ov-space-tables, html[data-dev=tablet] .ov-space-tables {
  display: flex !important;
  flex-wrap: wrap !important;
  gap: 6px !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
html[data-dev=phone] .ov-tbl-chip, html[data-dev=tablet] .ov-tbl-chip {
  padding: 5px 8px !important;
  font-size: 11px !important;
  gap: 4px !important;
  border-radius: 6px !important;
  flex: 0 0 auto !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
html[data-dev=phone] .ov-header, html[data-dev=tablet] .ov-header {
  flex-direction: column !important;
  align-items: stretch !important;
  gap: 12px !important;
  padding: 12px 14px !important;
  border-radius: 14px !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
html[data-dev=phone] .ov-header-actions, html[data-dev=tablet] .ov-header-actions {
  display: grid !important;
  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
  gap: 8px !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
  flex-wrap: wrap !important;
}
html[data-dev=phone] .ov-btn-act, html[data-dev=tablet] .ov-btn-act {
  width: 100% !important;
  min-height: 40px !important;
  height: auto !important;
  padding: 8px 6px !important;
  justify-content: center !important;
  font-size: 12.5px !important;
  border-radius: 8px !important;
  box-sizing: border-box !important;
  white-space: nowrap !important;
  text-align: center !important;
}
.uikit-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-bottom: 12px;
}
.uikit-field:last-child {
  margin-bottom: 0;
}
.uikit-label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
}
.uikit-label {
  font-size: 13px;
  font-weight: 600;
  color: #334155;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 0;
}
.uikit-label-icon {
  color: #b8863b;
  font-size: 13px;
  display: inline-flex;
}
.uikit-req {
  color: #ef4444;
  font-weight: 700;
  margin-left: 2px;
}
.uikit-hint {
  font-size: 12px;
  color: #64748b;
  line-height: 1.4;
  margin-top: 2px;
}
.uikit-input, .uikit-textarea, .uikit-select {
  width: 100%;
  box-sizing: border-box;
  padding: 9px 13px;
  border: 1.5px solid #cbd5e1;
  border-radius: 9px;
  font-size: 13.5px;
  color: #0f172a;
  background: #ffffff;
  outline: none;
  font-family: inherit;
  transition: all .2s ease;
}
.uikit-input:hover, .uikit-textarea:hover, .uikit-select:hover {
  border-color: #94a3b8;
}
.uikit-input:focus, .uikit-textarea:focus, .uikit-select:focus {
  border-color: #b8863b;
  box-shadow: 0 0 0 3px rgba(184, 134, 59, 0.16);
  background: #ffffff;
}
.uikit-textarea {
  resize: vertical;
  line-height: 1.55;
  min-height: 80px;
}
.uikit-select-sm {
  padding: 5px 10px;
  font-size: 12.5px;
  border-radius: 7px;
  max-width: 260px;
}
.uikit-img-uploader {
  display: flex;
  gap: 12px;
  align-items: center;
  background: #fafaf9;
  border: 1px solid #e7e5e4;
  border-radius: 12px;
  padding: 10px 12px;
}
.uikit-img-thumb-box {
  width: 62px;
  height: 62px;
  border-radius: 10px;
  overflow: hidden;
  border: 1.5px solid #cbd5e1;
  background: #f1f5f9;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.uikit-img-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.uikit-img-inputs {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.uikit-img-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}
.uikit-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all .18s ease;
  border: 1px solid transparent;
  white-space: nowrap;
}
.uikit-btn-primary {
  background: #b8863b;
  color: #ffffff;
  border-color: #b8863b;
  box-shadow: 0 2px 6px rgba(184, 134, 59, 0.25);
}
.uikit-btn-primary:hover {
  background: #9a6f2e;
  border-color: #9a6f2e;
}
.uikit-btn-outline {
  background: #ffffff;
  color: #1e293b;
  border-color: #cbd5e1;
}
.uikit-btn-outline:hover {
  background: #f8fafc;
  border-color: #94a3b8;
}
.uikit-btn-secondary {
  background: #f1f5f9;
  color: #334155;
  border-color: #cbd5e1;
}
.uikit-btn-secondary:hover {
  background: #e2e8f0;
  color: #0f172a;
}
.uikit-btn-danger {
  background: #fef2f2;
  color: #dc2626;
  border-color: #fecaca;
}
.uikit-btn-danger:hover {
  background: #fee2e2;
  color: #b91c1c;
  border-color: #fca5a5;
}
.uikit-btn-sm {
  padding: 5px 10px !important;
  font-size: 12px !important;
  border-radius: 6px !important;
}
.uikit-img-actions {
  display: flex !important;
  gap: 10px !important;
  align-items: center !important;
  flex-wrap: wrap !important;
  margin-top: 4px !important;
}
.uikit-btn-upload {
  background: #f1f5f9 !important;
  color: #334155 !important;
  border: 1px solid #cbd5e1 !important;
  height: 38px !important;
  min-height: 38px !important;
  max-height: 38px !important;
  padding: 0 14px !important;
  font-size: 13px !important;
  font-weight: 600 !important;
  border-radius: 8px !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 6px !important;
  cursor: pointer !important;
  white-space: nowrap !important;
  width: auto !important;
  max-width: none !important;
  flex: 0 0 auto !important;
  box-sizing: border-box !important;
  transition: all .18s ease !important;
}
.uikit-btn-upload:hover {
  background: #e2e8f0 !important;
  color: #0f172a !important;
}
.uikit-btn-clear, button.uikit-btn-clear {
  background: #fef2f2 !important;
  color: #dc2626 !important;
  border: 1px solid #fecaca !important;
  height: 38px !important;
  min-height: 38px !important;
  max-height: 38px !important;
  padding: 0 14px !important;
  font-size: 13px !important;
  font-weight: 600 !important;
  border-radius: 8px !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 6px !important;
  cursor: pointer !important;
  white-space: nowrap !important;
  width: auto !important;
  min-width: fit-content !important;
  max-width: none !important;
  flex: 0 0 auto !important;
  box-sizing: border-box !important;
  transition: all .18s ease !important;
}
.uikit-btn-clear:hover, button.uikit-btn-clear:hover {
  background: #fee2e2 !important;
  border-color: #fca5a5 !important;
  color: #b91c1c !important;
}
.uikit-alert {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  border-radius: 12px;
  margin-bottom: 18px;
  gap: 14px;
  flex-wrap: wrap;
}
.uikit-alert-left {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  flex: 1;
  min-width: 240px;
}
.uikit-alert-icon {
  font-size: 18px;
  line-height: 1;
  margin-top: 2px;
  flex-shrink: 0;
}
.uikit-alert-title {
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 4px;
}
.uikit-alert-msg {
  font-size: 13px;
  line-height: 1.5;
}
.uikit-alert-sync {
  background: #f0f9ff;
  border: 1px solid #bae6fd;
  color: #0369a1;
}
.uikit-alert-sync .uikit-alert-title {
  color: #0c4a6e;
}
.uikit-alert-sync .uikit-alert-icon {
  color: #0284c7;
}
.uikit-info-grid {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 16px;
  align-items: center;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 16px;
}
.uikit-info-logo-box {
  width: 68px;
  height: 68px;
  border-radius: 12px;
  border: 1px dashed #cbd5e1;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}
.uikit-info-logo {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.uikit-info-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 8px 18px;
  font-size: 13px;
}
.uikit-info-lbl {
  color: #64748b;
  font-weight: 500;
}
.uikit-info-val {
  color: #0f172a;
  font-weight: 600;
}


/* Tag Badge (Gold) */
.hp-badge-gold {
  display: inline-flex; align-items: center; gap: 6px;
  background: var(--hp-gold); color: #ffffff;
  padding: 4px 12px; border-radius: 6px;
  font-size: 11.5px; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.6px;
  margin-bottom: 12px;
}

/* About Section */
.hp-about-sec {
  padding: 30px 0 60px; position: relative; overflow: hidden;
}
.hp-about-container {
  max-width: 1200px; margin: 0 auto; padding: 0 24px;
  display: grid; grid-template-columns: 1fr 1.15fr; gap: 48px;
  align-items: center; position: relative;
}
.hp-about-img-wrap {
  border-radius: 16px; overflow: hidden; height: 380px;
  box-shadow: 0 12px 32px rgba(0,0,0,0.08); border: 1px solid var(--hp-card-border);
}
.hp-about-img {
  width: 100%; height: 100%; object-fit: cover; display: block;
}
.hp-about-content {
  position: relative; z-index: 2;
}
.hp-about-heading {
  font-family: var(--hp-font-serif);
  font-size: 30px; font-weight: 700; color: #231d17;
  line-height: 1.3; margin: 12px 0 18px;
}
.hp-about-text {
  font-size: 14.5px; color: #63574c; line-height: 1.7;
  margin-bottom: 24px;
  text-align: justify;
}
.hp-btn-gold-pill {
  background: var(--hp-gold); color: #ffffff !important;
  padding: 10px 22px; border-radius: 999px;
  font-size: 14px; font-weight: 600; text-decoration: none;
  display: inline-flex; align-items: center; gap: 8px;
  box-shadow: 0 4px 14px rgba(184, 134, 59, 0.25);
  transition: all .2s; border: none; cursor: pointer;
}
.hp-btn-gold-pill:hover {
  background: var(--hp-gold-hover); transform: translateY(-1px);
}
.hp-about-watermark {
  display: none !important;
}

/* ===== Hiệu ứng Scroll Animation cho phần Về Chúng Tôi (About Section) ===== */
.hp-about-sec.hp-about-scroll-ready .hp-about-img-wrap {
  opacity: 0;
  transform: translateX(-80px);
  transition: opacity 0.85s cubic-bezier(0.16, 1, 0.3, 1), transform 0.85s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, opacity;
}
.hp-about-sec.hp-about-scroll-ready .hp-about-content .hp-badge-gold {
  opacity: 0;
  transform: translateX(80px);
  transition: opacity 0.75s cubic-bezier(0.16, 1, 0.3, 1), transform 0.75s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, opacity;
}
.hp-about-sec.hp-about-scroll-ready .hp-about-content .hp-about-heading {
  opacity: 0;
  transform: translateX(80px);
  transition: opacity 0.75s cubic-bezier(0.16, 1, 0.3, 1), transform 0.75s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, opacity;
}
.hp-about-sec.hp-about-scroll-ready .hp-about-content .hp-about-text {
  opacity: 0;
  transform: translateX(80px);
  transition: opacity 0.75s cubic-bezier(0.16, 1, 0.3, 1), transform 0.75s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, opacity;
}
.hp-about-sec.hp-about-scroll-ready .hp-about-content .hp-btn-gold-pill {
  opacity: 0;
  transform: translateX(80px);
  transition: opacity 0.75s cubic-bezier(0.16, 1, 0.3, 1), transform 0.75s cubic-bezier(0.16, 1, 0.3, 1), background 0.2s, box-shadow 0.2s;
  will-change: transform, opacity;
}
.hp-about-sec.hp-about-scroll-ready .hp-about-watermark { display: none !important; }

/* Khi cuộn tới phần About (hp-in-view): lần lượt xuất hiện từ ngoài vào */
.hp-about-sec.hp-about-scroll-ready.hp-in-view .hp-about-img-wrap {
  opacity: 1;
  transform: translateX(0);
  transition-delay: 0.05s;
}
.hp-about-sec.hp-about-scroll-ready.hp-in-view .hp-about-content .hp-badge-gold {
  opacity: 1;
  transform: translateX(0);
  transition-delay: 0.22s;
}
.hp-about-sec.hp-about-scroll-ready.hp-in-view .hp-about-content .hp-about-heading {
  opacity: 1;
  transform: translateX(0);
  transition-delay: 0.38s;
}
.hp-about-sec.hp-about-scroll-ready.hp-in-view .hp-about-content .hp-about-text {
  opacity: 1;
  transform: translateX(0);
  transition-delay: 0.54s;
}
.hp-about-sec.hp-about-scroll-ready.hp-in-view .hp-about-content .hp-btn-gold-pill {
  opacity: 1;
  transform: translateX(0);
  transition-delay: 0.70s;
}
.hp-about-sec.hp-about-scroll-ready.hp-in-view .hp-about-content .hp-btn-gold-pill:hover {
  background: var(--hp-gold-hover);
  transform: translateY(-2px);
  transition-delay: 0s;
  transition-duration: 0.2s;
}
.hp-about-sec.hp-about-scroll-ready.hp-in-view .hp-about-watermark { display: none !important; }

@media (max-width: 768px) {
  .hp-about-sec.hp-about-scroll-ready:not(.hp-in-view) .hp-about-img-wrap {
    transform: translateX(-50px);
  }
  .hp-about-sec.hp-about-scroll-ready:not(.hp-in-view) .hp-about-content .hp-badge-gold,
  .hp-about-sec.hp-about-scroll-ready:not(.hp-in-view) .hp-about-content .hp-about-heading,
  .hp-about-sec.hp-about-scroll-ready:not(.hp-in-view) .hp-about-content .hp-about-text,
  .hp-about-sec.hp-about-scroll-ready:not(.hp-in-view) .hp-about-content .hp-btn-gold-pill {
    transform: translateX(50px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hp-about-sec.hp-about-scroll-ready .hp-about-img-wrap,
  .hp-about-sec.hp-about-scroll-ready .hp-about-content .hp-badge-gold,
  .hp-about-sec.hp-about-scroll-ready .hp-about-content .hp-about-heading,
  .hp-about-sec.hp-about-scroll-ready .hp-about-content .hp-about-text,
  .hp-about-sec.hp-about-scroll-ready .hp-about-content .hp-btn-gold-pill,
  .hp-about-sec.hp-about-scroll-ready .hp-about-watermark { display: none !important; }
}

/* Services Section */
.hp-services-sec {
  padding: 30px 0 60px;
}
.hp-sec-center-head {
  text-align: center; margin-bottom: 36px;
}
.hp-sec-subtitle-gold {
  color: var(--hp-gold); font-size: 13px; font-weight: 700;
  letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 6px;
  display: block;
}
.hp-sec-title-serif {
  font-family: var(--hp-font-serif);
  font-size: 32px; font-weight: 700; color: #231d17; margin: 0;
}
.hp-services-grid {
  max-width: 1200px; margin: 0 auto; padding: 0 24px;
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px;
}
.hp-service-card {
  background: #ffffff; border-radius: 16px; overflow: hidden;
  border: 1px solid var(--hp-card-border);
  box-shadow: 0 4px 18px rgba(0,0,0,0.03);
  display: flex; flex-direction: column; text-align: center;
  transition: transform .25s ease, box-shadow .25s ease;
}
.hp-service-card:hover {
  transform: translateY(-4px); box-shadow: 0 10px 24px rgba(0,0,0,0.08);
}
.hp-service-img {
  width: 100%; height: 160px; object-fit: cover; display: block;
}
.hp-service-icon-circle {
  width: 48px; height: 48px; border-radius: 50%;
  background: #fff9f2; border: 2px solid var(--hp-gold);
  color: var(--hp-gold); display: flex; align-items: center;
  justify-content: center; font-size: 18px;
  margin: -24px auto 12px; position: relative; z-index: 2;
  box-shadow: 0 4px 10px rgba(0,0,0,0.08);
}
.hp-service-body {
  padding: 0 16px 20px; display: flex; flex-direction: column; flex: 1;
}
.hp-service-title {
  font-size: 16.5px; font-weight: 700; color: #231d17; margin: 0 0 6px;
}
.hp-service-desc {
  font-size: 13px; color: var(--hp-mut-text); line-height: 1.45;
  margin: 0 0 16px; flex: 1;
}
.hp-service-link {
  font-size: 13px; font-weight: 700; color: var(--hp-gold);
  text-decoration: none; display: inline-flex; align-items: center;
  justify-content: center; gap: 6px; transition: gap .2s;
}
.hp-service-link:hover { gap: 10px; color: var(--hp-gold-hover); }

/* ===== Hiệu ứng Scroll Animation cho phần Dịch Vụ (Services Section) ===== */
.hp-services-sec {
  position: relative;
  overflow: hidden;
}
.hp-services-grid {
  perspective: 1000px;
}

/* Trạng thái chuẩn bị: Tiêu đề từ trên xuống, 4 card từ dưới bay lên với hiệu ứng 3D lượn sóng */
.hp-services-sec.hp-services-scroll-ready .hp-sec-center-head {
  opacity: 0;
  transform: translateY(-45px);
  transition: opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, opacity;
}

.hp-services-sec.hp-services-scroll-ready .hp-service-card {
  opacity: 0;
  transform: translateY(75px) rotateX(12deg) scale(0.92);
  transition: opacity 0.85s cubic-bezier(0.16, 1, 0.3, 1), transform 0.85s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease;
  will-change: transform, opacity;
  transform-origin: center bottom;
}

/* Khi cuộn tới phần Dịch vụ (hp-in-view): Lần lượt xuất hiện */
.hp-services-sec.hp-services-scroll-ready.hp-in-view .hp-sec-center-head {
  opacity: 1;
  transform: translateY(0);
  transition-delay: 0.05s;
}

.hp-services-sec.hp-services-scroll-ready.hp-in-view .hp-service-card {
  opacity: 1;
  transform: translateY(0) rotateX(0) scale(1);
}

.hp-services-sec.hp-services-scroll-ready.hp-in-view .hp-service-card:nth-child(1) {
  transition-delay: 0.20s;
}

.hp-services-sec.hp-services-scroll-ready.hp-in-view .hp-service-card:nth-child(2) {
  transition-delay: 0.35s;
}

.hp-services-sec.hp-services-scroll-ready.hp-in-view .hp-service-card:nth-child(3) {
  transition-delay: 0.50s;
}

.hp-services-sec.hp-services-scroll-ready.hp-in-view .hp-service-card:nth-child(4) {
  transition-delay: 0.65s;
}

.hp-services-sec.hp-services-scroll-ready.hp-in-view .hp-service-card:nth-child(n+5) {
  transition-delay: 0.80s;
}

/* Giữ hiệu ứng hover mượt mà sau khi đã bay vào vị trí */
.hp-services-sec.hp-services-scroll-ready.hp-in-view .hp-service-card:hover {
  transform: translateY(-4px) rotateX(0) scale(1);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.08);
  transition-delay: 0s;
  transition-duration: 0.25s;
}

@media (max-width: 768px) {
  .hp-services-sec.hp-services-scroll-ready:not(.hp-in-view) .hp-sec-center-head {
    transform: translateY(-30px);
  }
  .hp-services-sec.hp-services-scroll-ready:not(.hp-in-view) .hp-service-card {
    transform: translateY(50px) rotateX(8deg) scale(0.95);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hp-services-sec.hp-services-scroll-ready .hp-sec-center-head,
  .hp-services-sec.hp-services-scroll-ready .hp-service-card {
    opacity: 1 !important;
    transform: none !important;
    transition: none !important;
  }
}

/* Featured Menu Section */
.hp-featured-sec {
  padding: 30px 0 60px;
}
.hp-featured-head {
  max-width: 1200px; margin: 0 auto 28px; padding: 0 24px;
  display: flex; align-items: flex-end; justify-content: space-between;
  gap: 16px; flex-wrap: wrap;
}
.hp-btn-view-all {
  background: #ffffff; border: 1px solid #d8cdbe; color: #4a4034;
  border-radius: 999px; padding: 8px 18px; font-size: 13px;
  font-weight: 600; text-decoration: none; display: inline-flex;
  align-items: center; gap: 6px; transition: all .2s;
}
.hp-btn-view-all:hover {
  background: #f5efe6; border-color: var(--hp-gold); color: var(--hp-gold);
}
.hp-dishes-row {
  max-width: 1200px; margin: 0 auto; padding: 0 24px;
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px;
}
.hp-dish-box {
  background: #ffffff; border-radius: 16px; overflow: hidden;
  border: 1px solid var(--hp-card-border);
  box-shadow: 0 4px 18px rgba(0,0,0,0.03);
  display: flex; flex-direction: column;
  transition: transform .25s ease, box-shadow .25s ease;
}
.hp-dish-box:hover {
  transform: translateY(-4px); box-shadow: 0 10px 24px rgba(0,0,0,0.08);
}
.hp-dish-img-wrap {
  position: relative; width: 100%; height: 165px; overflow: hidden;
}
.hp-dish-img-wrap img {
  width: 100%; height: 100%; object-fit: cover; display: block;
  transition: transform .4s ease;
}
.hp-dish-box:hover .hp-dish-img-wrap img {
  transform: scale(1.05);
}
.hp-dish-info {
  padding: 12px 14px 14px; display: flex; flex-direction: column;
}
.hp-dish-row-top {
  display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;
}
.hp-dish-title {
  font-size: 16px; font-weight: 700; color: #231d17; margin: 0;
}
.hp-dish-price-badge {
  background: var(--hp-gold-badge); color: var(--hp-gold-badge-text);
  font-weight: 800; font-size: 13px; padding: 4px 10px;
  border-radius: 6px; white-space: nowrap; line-height: 1.2;
}
.hp-dish-rating {
  font-size: 12.5px; color: var(--hp-mut-text);
  display: flex; align-items: center; gap: 4px;
}
.hp-dish-rating .fa-star { color: #f59e0b; font-size: 12px; }
.hp-rev-count { color: #887a68; font-size: 12px; }

/* ===== Hiệu ứng Scroll Animation cho phần Thực Đơn Nổi Bật (Featured Menu) ===== */
.hp-featured-sec {
  position: relative;
  overflow: hidden;
}

/* Trạng thái chuẩn bị: Tiêu đề 2 bên hông đáp xuống, 4 món ăn từ 4 góc ngoài hội tụ vào tâm */
.hp-featured-sec.hp-featured-scroll-ready .hp-featured-head > div:first-child {
  opacity: 0;
  transform: translate(-45px, -25px);
  transition: opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, opacity;
}

.hp-featured-sec.hp-featured-scroll-ready .hp-btn-view-all {
  opacity: 0;
  transform: translate(45px, -25px);
  transition: opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1), background 0.2s, border-color 0.2s, color 0.2s;
  will-change: transform, opacity;
}

.hp-featured-sec.hp-featured-scroll-ready .hp-dish-box {
  opacity: 0;
  transition: opacity 0.85s cubic-bezier(0.16, 1, 0.3, 1), transform 0.85s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease;
  will-change: transform, opacity;
}

/* 4 góc ngoài bay chéo xiên vào trung tâm (4-Corner Diagonal Convergence) */
.hp-featured-sec.hp-featured-scroll-ready .hp-dish-box:nth-child(1) {
  transform: translate(-70px, -45px) rotate(-3deg) scale(0.92);
}
.hp-featured-sec.hp-featured-scroll-ready .hp-dish-box:nth-child(2) {
  transform: translate(-30px, 55px) rotate(2deg) scale(0.92);
}
.hp-featured-sec.hp-featured-scroll-ready .hp-dish-box:nth-child(3) {
  transform: translate(30px, 55px) rotate(-2deg) scale(0.92);
}
.hp-featured-sec.hp-featured-scroll-ready .hp-dish-box:nth-child(4) {
  transform: translate(70px, -45px) rotate(3deg) scale(0.92);
}
.hp-featured-sec.hp-featured-scroll-ready .hp-dish-box:nth-child(n+5) {
  transform: translate(0, 50px) scale(0.92);
}

/* Khi cuộn tới phần Thực đơn nổi bật (hp-in-view): Lần lượt chạy vào vị trí chuẩn */
.hp-featured-sec.hp-featured-scroll-ready.hp-in-view .hp-featured-head > div:first-child {
  opacity: 1;
  transform: translate(0, 0);
  transition-delay: 0.05s;
}

.hp-featured-sec.hp-featured-scroll-ready.hp-in-view .hp-btn-view-all {
  opacity: 1;
  transform: translate(0, 0);
  transition-delay: 0.16s;
}

.hp-featured-sec.hp-featured-scroll-ready.hp-in-view .hp-dish-box {
  opacity: 1;
  transform: translate(0, 0) rotate(0deg) scale(1);
}

.hp-featured-sec.hp-featured-scroll-ready.hp-in-view .hp-dish-box:nth-child(1) {
  transition-delay: 0.26s;
}
.hp-featured-sec.hp-featured-scroll-ready.hp-in-view .hp-dish-box:nth-child(2) {
  transition-delay: 0.40s;
}
.hp-featured-sec.hp-featured-scroll-ready.hp-in-view .hp-dish-box:nth-child(3) {
  transition-delay: 0.54s;
}
.hp-featured-sec.hp-featured-scroll-ready.hp-in-view .hp-dish-box:nth-child(4) {
  transition-delay: 0.68s;
}
.hp-featured-sec.hp-featured-scroll-ready.hp-in-view .hp-dish-box:nth-child(n+5) {
  transition-delay: 0.82s;
}

/* Giữ hiệu ứng hover mượt mà sau khi đã bay vào vị trí */
.hp-featured-sec.hp-featured-scroll-ready.hp-in-view .hp-dish-box:hover {
  transform: translateY(-4px) scale(1);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.08);
  transition-delay: 0s;
  transition-duration: 0.25s;
}
.hp-featured-sec.hp-featured-scroll-ready.hp-in-view .hp-btn-view-all:hover {
  transform: translateY(-1px);
  transition-delay: 0s;
  transition-duration: 0.2s;
}

@media (max-width: 768px) {
  .hp-featured-sec.hp-featured-scroll-ready:not(.hp-in-view) .hp-featured-head > div:first-child {
    transform: translate(-30px, -15px);
  }
  .hp-featured-sec.hp-featured-scroll-ready:not(.hp-in-view) .hp-btn-view-all {
    transform: translate(30px, -15px);
  }
  .hp-featured-sec.hp-featured-scroll-ready:not(.hp-in-view) .hp-dish-box:nth-child(1) {
    transform: translate(-35px, -20px) scale(0.95);
  }
  .hp-featured-sec.hp-featured-scroll-ready:not(.hp-in-view) .hp-dish-box:nth-child(2) {
    transform: translate(35px, 20px) scale(0.95);
  }
  .hp-featured-sec.hp-featured-scroll-ready:not(.hp-in-view) .hp-dish-box:nth-child(3) {
    transform: translate(-35px, -20px) scale(0.95);
  }
  .hp-featured-sec.hp-featured-scroll-ready:not(.hp-in-view) .hp-dish-box:nth-child(4) {
    transform: translate(35px, 20px) scale(0.95);
  }
  .hp-featured-sec.hp-featured-scroll-ready.hp-in-view .hp-dish-box {
    transform: translate(0, 0) rotate(0deg) scale(1) !important;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hp-featured-sec.hp-featured-scroll-ready .hp-featured-head > div:first-child,
  .hp-featured-sec.hp-featured-scroll-ready .hp-btn-view-all,
  .hp-featured-sec.hp-featured-scroll-ready .hp-dish-box {
    opacity: 1 !important;
    transform: none !important;
    transition: none !important;
  }
}

/* Reservation Section (Dark Green Card - 3 Columns Layout) */
.hp-res-card-wrap {
  max-width: 1200px; margin: 30px auto 60px; padding: 0 24px; box-sizing: border-box;
}
.hp-res-card {
  background: #10261c;
  background-image: radial-gradient(circle at 12% 20%, rgba(26, 62, 45, 0.75) 0%, transparent 60%);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 18px; color: #ffffff;
  padding: 0;
  display: grid;
  grid-template-columns: 1fr 1.4fr 0.85fr;
  gap: 16px; align-items: stretch;
  box-shadow: 0 16px 40px rgba(10,30,20,0.18);
  position: relative; overflow: hidden;
  box-sizing: border-box;
}
.hp-res-watermark {
  display: none !important;
}
.hp-res-watermark svg { width: 100%; height: 100%; }
.hp-res-card-content {
  position: relative; z-index: 2; display: flex; flex-direction: column; justify-content: center;
  padding: 26px 0 26px 30px; box-sizing: border-box;
}
.hp-res-card-content .hp-badge-gold {
  margin-bottom: 0; align-self: flex-start;
  font-size: 11px; padding: 4px 10px; border-radius: 6px; letter-spacing: 0.5px;
  display: inline-flex; align-items: center; gap: 6px; font-weight: 700;
  background: var(--hp-gold); color: #ffffff;
}
.hp-res-heading {
  font-family: var(--hp-font-serif);
  font-size: 26px; font-weight: 700; color: #ffffff;
  line-height: 1.25; margin: 12px 0 8px;
}
.hp-res-desc {
  font-size: 12.5px; color: rgba(255,255,255,0.72);
  line-height: 1.55; margin: 0 0 14px; max-width: 320px;
}
.hp-res-decor-line {
  display: flex; align-items: center; gap: 8px; width: 75px; margin-top: 2px;
}
.hp-res-decor-line .hp-rd-l {
  height: 1px; flex: 1; background: rgba(184, 134, 59, 0.45);
}
.hp-res-decor-line .hp-rd-diamond {
  color: var(--hp-gold); font-size: 7px; opacity: 0.8; line-height: 1;
}
.hp-res-form-wrap {
  position: relative; z-index: 2; width: 100%; display: flex; align-items: center;
  padding: 26px 0; box-sizing: border-box;
}
.hp-res-form {
  display: flex; flex-direction: column; gap: 10px; width: 100%;
}
.hp-res-row-3 {
  display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px;
}
.hp-res-row-2 {
  display: grid; grid-template-columns: 1fr 1fr; gap: 10px;
}
.hp-res-input-wrap {
  position: relative; display: flex; align-items: center; width: 100%;
}
.hp-res-input-wrap .hp-rw-left-icon {
  position: absolute; left: 12px; color: #55665d; font-size: 13.5px;
  pointer-events: none; z-index: 2;
}
.hp-res-input-wrap .hp-rw-right-icon {
  position: absolute; right: 12px; color: #6b7a71; font-size: 10.5px;
  pointer-events: none; z-index: 2;
}
.hp-res-input-wrap input, .hp-res-input-wrap select {
  width: 100%; height: 42px; border-radius: 8px;
  border: 1px solid transparent; background: #ffffff;
  color: #231d17; font-size: 13.5px; font-weight: 500;
  padding: 0 24px 0 32px; box-sizing: border-box; outline: none;
  font-family: inherit; appearance: none; -webkit-appearance: none; -moz-appearance: none;
  background-image: none;
  transition: all .2s;
  min-width: 0;
  white-space: nowrap;
  text-overflow: ellipsis;
  line-height: normal;
}
.hp-res-input-wrap select {
  appearance: none !important;
  -webkit-appearance: none !important;
  -moz-appearance: none !important;
  background: #ffffff !important;
  background-image: none !important;
  border: 1px solid transparent !important;
  cursor: pointer;
}
.hp-res-input-wrap select::-ms-expand {
  display: none;
}
.hp-res-input-wrap input::placeholder {
  color: #231d17; opacity: 0.88; font-weight: 500; font-size: 13.5px; font-family: inherit;
}
.hp-res-input-wrap input::-webkit-input-placeholder {
  color: #231d17; opacity: 0.88; font-weight: 500; font-size: 13.5px; font-family: inherit;
}
.hp-res-input-wrap input::-moz-placeholder {
  color: #231d17; opacity: 0.88; font-weight: 500; font-size: 13.5px; font-family: inherit;
}
.hp-res-input-wrap input:-ms-input-placeholder {
  color: #231d17; opacity: 0.88; font-weight: 500; font-size: 13.5px; font-family: inherit;
}
#hp-bk-date,
#hp-bk-time,
#hp-bk-guests,
#hp-bk-name,
#hp-bk-phone,
#hp-bk-space {
  font-size: 13.5px !important;
  font-weight: 500 !important;
  font-family: inherit !important;
  color: #231d17 !important;
}
#hp-bk-date::placeholder,
#hp-bk-name::placeholder,
#hp-bk-phone::placeholder {
  font-size: 13.5px !important;
  font-weight: 500 !important;
  font-family: inherit !important;
  color: #231d17 !important;
  opacity: 0.88 !important;
}
.hp-res-input-wrap input:focus, .hp-res-input-wrap select:focus {
  border-color: var(--hp-gold);
  box-shadow: 0 0 0 2px rgba(184, 134, 59, 0.35);
}
.hp-btn-res-submit {
  background: var(--hp-gold); color: #ffffff !important;
  border: none; border-radius: 8px; height: 42px; width: 100%;
  font-size: 14px; font-weight: 700; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  gap: 8px; transition: all .2s;
  box-shadow: 0 4px 14px rgba(0,0,0,0.18);
}
.hp-btn-res-submit:hover {
  background: var(--hp-gold-hover); transform: translateY(-1px);
}
.hp-res-holiday-row {
  display: flex;
  align-items: center;
  margin: -2px 0 2px;
}
.hp-res-holiday-lbl {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #f1dfc3;
  font-size: 12px;
  cursor: pointer;
  user-select: none;
}
.hp-res-holiday-lbl input[type="checkbox"] {
  width: 16px;
  height: 16px;
  accent-color: var(--hp-gold);
  cursor: pointer;
  margin: 0;
}
.hp-res-deposit-box {
  background: rgba(0, 0, 0, 0.32);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 10px;
  padding: 10px 14px;
  transition: all 0.25s ease;
  font-size: 12px;
  line-height: 1.45;
  margin: 2px 0 4px;
  box-sizing: border-box;
}
.hp-res-deposit-box.lvl-none,
.hp-res-deposit-box.lvl-flexible,
.hp-res-deposit-box.lvl-recommended,
.hp-res-deposit-box.lvl-required {
  border-color: rgba(255, 255, 255, 0.2);
  background: rgba(0, 0, 0, 0.32);
}
.hp-dp-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 5px;
  flex-wrap: wrap;
}
.hp-dp-badge,
.hp-dp-badge.green,
.hp-dp-badge.yellow,
.hp-dp-badge.orange,
.hp-dp-badge.red,
span.hp-dp-badge {
  background: transparent !important;
  color: #ef4444 !important;
  font-size: 13px !important;
  font-weight: 700 !important;
  padding: 0 !important;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  display: inline-flex !important;
  align-items: center !important;
  text-transform: uppercase !important;
  letter-spacing: 0.3px !important;
  white-space: nowrap !important;
}
.hp-dp-title {
  font-weight: 700;
  color: #ffffff;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.hp-dp-pills {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin: 6px 0;
}
.hp-dp-pill {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 6px;
  padding: 3px 8px;
  font-size: 11.5px;
  color: #e2e8f0;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.hp-dp-pill b {
  color: #ffd89b;
}
.hp-dp-note {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.8);
  margin: 4px 0 0;
  display: flex;
  align-items: flex-start;
  gap: 6px;
}
.hp-dp-note i {
  color: #ffd89b;
  margin-top: 2px;
  flex-shrink: 0;
}
.hp-res-img-wrap {
  position: relative; z-index: 2; width: 100%; height: 100%; min-height: 100%;
  margin: 0; padding: 0;
  border-radius: 14px 18px 18px 14px;
  overflow: hidden;
}
.hp-res-img {
  position: absolute; top: 0; left: 0;
  width: 100%; height: 100%; object-fit: cover; display: block;
}

/* Footer (Deep Dark Forest Green) */
.hp-footer {
  background: var(--hp-footer-dark);
  color: #9bb0a4; padding: 56px 0 24px;
  position: relative;
  overflow: hidden;
}
.hp-footer-container {
  max-width: 1200px; margin: 0 auto; padding: 0 24px;
}
.hp-footer-grid {
  display: grid; grid-template-columns: 1.3fr 1fr 1.2fr 1.3fr;
  gap: 36px; margin-bottom: 40px;
}
.hp-footer-brand {
  display: flex; align-items: center; gap: 10px; margin-bottom: 14px;
}
.hp-footer-brand-title {
  font-family: var(--hp-font-serif);
  font-size: 20px; font-weight: 700; color: #ffffff; margin: 0; line-height: 1.15;
}
.hp-footer-brand-sub {
  font-size: 11px; color: #8fa096; letter-spacing: 0.5px;
}
.hp-footer-bio {
  font-size: 13.5px; line-height: 1.6; color: #8fa096; margin-bottom: 18px;
}
.hp-footer-social, .hp-footer-socials { display: flex; gap: 10px; }
.hp-footer-social a, .hp-footer-soc-link {
  width: 36px; height: 36px; border-radius: 50%;
  background: rgba(255,255,255,0.08); color: #ffffff;
  display: flex; align-items: center; justify-content: center;
  font-size: 14px; text-decoration: none;
  transition: transform 0.25s ease, background 0.25s ease, color 0.25s ease, box-shadow 0.25s ease;
  position: relative;
}

/* Hiệu ứng cuộn đến cuối trang: các icon mạng xã hội chạy lần lượt từ bên trái vào */
.hp-footer-socials.hp-social-ready .hp-footer-soc-link {
  opacity: 0;
  transform: translateX(-70px) scale(0.8);
  transition: transform 0.75s cubic-bezier(0.16, 1, 0.3, 1),
              opacity 0.75s cubic-bezier(0.16, 1, 0.3, 1),
              background 0.25s ease,
              color 0.25s ease,
              box-shadow 0.25s ease;
  will-change: transform, opacity;
}

.hp-footer-socials.hp-social-ready .hp-footer-soc-link:nth-child(1) {
  transition-delay: 0.05s;
}
.hp-footer-socials.hp-social-ready .hp-footer-soc-link:nth-child(2) {
  transition-delay: 0.18s;
}
.hp-footer-socials.hp-social-ready .hp-footer-soc-link:nth-child(3) {
  transition-delay: 0.31s;
}
.hp-footer-socials.hp-social-ready .hp-footer-soc-link:nth-child(4) {
  transition-delay: 0.44s;
}

/* Khi cuộn đến footer (vào khung nhìn): lướt từ trái vào vị trí chuẩn */
.hp-footer-socials.hp-social-ready.hp-in-view .hp-footer-soc-link {
  opacity: 1;
  transform: translateX(0) scale(1);
}

.hp-footer-social a:hover,
.hp-footer-soc-link:hover,
.hp-footer-socials.hp-in-view .hp-footer-soc-link:hover {
  background: var(--hp-gold, #b8863b) !important;
  color: #ffffff !important;
  transform: translateY(-3px) scale(1.12) !important;
  box-shadow: 0 6px 18px rgba(184, 134, 59, 0.4) !important;
  transition-delay: 0s !important;
  transition: transform 0.2s ease, background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease !important;
}
.hp-footer-title {
  font-size: 15px; font-weight: 700; color: #ffffff; margin: 0 0 16px;
}
.hp-footer-links { list-style: none; padding: 0; margin: 0; }
.hp-footer-links li { margin-bottom: 10px; }
.hp-footer-links a {
  color: #9bb0a4; text-decoration: none; font-size: 13.5px;
  transition: color .15s;
}
.hp-footer-links a:hover { color: #ffffff; }
.hp-footer-contact-list { list-style: none; padding: 0; margin: 0; }
.hp-footer-contact-list li {
  display: flex; gap: 10px; align-items: flex-start;
  font-size: 13.5px; color: #9bb0a4; margin-bottom: 12px; line-height: 1.45;
}
.hp-footer-contact-list i {
  color: var(--hp-gold); margin-top: 3px; font-size: 14px; flex-shrink: 0;
}
.hp-footer-sub-form { display: flex; gap: 8px; margin-top: 14px; width: 100%; max-width: 360px; align-items: center; }
.hp-footer-sub-form input {
  height: 42px; border-radius: 8px; border: 1px solid transparent;
  background: #ffffff; color: #231d17; font-size: 13.5px;
  padding: 0 14px; flex: 1 1 auto; min-width: 0; outline: none; box-sizing: border-box;
}
.hp-footer-sub-form input:focus {
  border-color: var(--hp-gold);
  box-shadow: 0 0 0 2px rgba(184, 134, 59, 0.25);
}
.hp-footer-sub-btn {
  height: 42px; border-radius: 8px; background: var(--hp-gold);
  color: #ffffff !important; border: none; font-weight: 700; font-size: 14px;
  padding: 0 20px; cursor: pointer; transition: all .2s;
  white-space: nowrap !important; flex: 0 0 auto;
  display: inline-flex; align-items: center; justify-content: center;
}
.hp-footer-sub-btn:hover { background: var(--hp-gold-hover); transform: translateY(-1px); }
.hp-footer-admin-wrap {
  margin-top: 14px;
}
.hp-footer-admin-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #8fa096;
  font-size: 13px;
  text-decoration: none;
  padding: 6px 12px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  transition: all .2s ease;
  cursor: pointer;
}
.hp-footer-admin-link:hover {
  color: #ffffff;
  background: rgba(184, 134, 59, 0.16);
  border-color: rgba(184, 134, 59, 0.4);
  transform: translateY(-1px);
}
.hp-footer-admin-link i {
  font-size: 12px;
  color: var(--hp-gold);
}
.hp-footer-bottom {
  border-top: 1px solid rgba(255,255,255,0.1);
  padding-top: 20px; display: flex; justify-content: space-between;
  align-items: center; font-size: 12.5px; color: #788a80; flex-wrap: wrap; gap: 12px;
}
.hp-footer-bottom-links a {
  color: inherit; text-decoration: none; margin-left: 14px;
}
.hp-footer-bottom-links a:hover { color: #ffffff; }

/* Booking Success Modal */
.hp-book-success { text-align: center; padding: 10px 4px; }
.hp-bs-icon {
  width: 56px; height: 56px; border-radius: 50%;
  background: rgba(111, 143, 107, 0.2); color: #2e7d32;
  font-size: 30px; display: inline-flex; align-items: center;
  justify-content: center; margin-bottom: 8px;
}
.hp-bs-details {
  background: #fbf9f4; border: 1px solid var(--hp-card-border);
  border-radius: 12px; padding: 12px 16px; margin: 14px 0; text-align: left;
}
.hp-bs-details .hp-bs-row,
.hp-bs-details .row {
  display: flex !important;
  justify-content: space-between !important;
  align-items: center !important;
  padding: 7px 0;
  font-size: 13.5px;
  border-bottom: 1px solid #ede6dc;
}
.hp-bs-details .hp-bs-row:last-child,
.hp-bs-details .row:last-child {
  border-bottom: none;
}
.hp-bs-details .hp-bs-row > span,
.hp-bs-details .row > span {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #665b4c;
}
.hp-bs-details .hp-bs-row > b,
.hp-bs-details .row > b {
  color: #1f1b15;
  font-weight: 600;
  text-align: right;
}
.hp-bs-details .hp-bs-row > em,
.hp-bs-details .row > em {
  color: #554838;
  font-style: normal;
  text-align: right;
  max-width: 60%;
  word-break: break-word;
}
.hp-bs-alert {
  background: #fff8ee; border: 1px solid #eedec4;
  border-radius: 10px; padding: 10px 14px; color: #634b22;
  font-size: 12.5px; text-align: left; line-height: 1.45;
}

/* ==========================================================================
   HOMEPAGE RESPONSIVE STYLES (ĐIỆN THOẠI, IPAD, MÁY TÍNH)
   ========================================================================== */

/* 1. Ngăn chặn triệt để thanh cuộn ngang trên Trang Chủ (Overflow-X Protection) */
body.home-page {
  overflow-x: clip !important;
  max-width: 100vw;
  width: 100%;
}
.hp-wrapper {
  width: 100% !important;
  max-width: 100% !important;
  overflow-x: clip !important;
  box-sizing: border-box !important;
}

/* 2. Ô nhập liệu và icon form đặt bàn co giãn mượt mà */
.hp-res-input-wrap input,
.hp-res-input-wrap select {
  font-size: 13.5px;
  padding: 0 24px 0 32px;
  min-width: 0;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.hp-res-input-wrap input::placeholder {
  font-size: 13.5px;
  color: #231d17;
  opacity: 0.88;
}
.hp-res-input-wrap .hp-rw-left-icon {
  left: 10px;
  font-size: 13px;
}
.hp-res-input-wrap .hp-rw-right-icon {
  right: 8px;
  font-size: 10px;
}

/* 3. MÀN HÌNH MÁY TÍNH NHỎ & IPAD PRO 12.9" (961px - 1180px) */
@media(max-width: 1180px) {
  .hp-nav-container { padding: 10px 16px; gap: 10px; }
  .hp-brand { gap: 10px; }
  .hp-brand-title { font-size: 20px; }
  .hp-brand-sub { font-size: 10.5px; }
  .hp-nav-links { gap: 4px; flex-shrink: 0; }
  .hp-nav-links a {
    padding: 6px 10px !important;
    font-size: 13.5px !important;
    white-space: nowrap !important;
  }
  .hp-nav-links a.active:not(.hp-submenu-item) {
    padding: 6px 14px !important;
    font-size: 13.5px !important;
  }
  .hp-nav-link-menu {
    gap: 4px !important;
    white-space: nowrap !important;
  }
  .hp-btn-nav-book { padding: 8px 12px; font-size: 13px; white-space: nowrap !important; }
  .hp-search-btn { width: 34px; height: 34px; font-size: 14px; }
  .hp-lang-btn { width: 34px; height: 34px; }
  .hp-nav-actions { gap: 8px; }
  .hp-res-card {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  .hp-res-card-content {
    padding: 28px 24px 0;
    text-align: center;
    align-items: center;
  }
  .hp-res-card-content .hp-badge-gold {
    align-self: center;
  }
  .hp-res-desc {
    max-width: 560px;
    text-align: center;
  }
  .hp-res-form-wrap {
    padding: 0 24px 8px;
  }
  .hp-res-img-wrap {
    height: 240px;
    min-height: 240px;
    border-radius: 0 0 18px 18px;
    margin: 0;
  }
  .hp-res-watermark { display: none; }
  .hp-services-grid { grid-template-columns: repeat(2, 1fr); gap: 18px; }
  .hp-dishes-row { grid-template-columns: repeat(2, 1fr); gap: 18px; }
  .hp-footer-grid { grid-template-columns: repeat(2, 1fr); gap: 30px; }
}

/* 4. IPAD / TABLET DỌC & THIẾT BỊ BẢNG (681px - 960px) */
@media(max-width: 960px) {
  .hp-nav-actions .hp-lang-btn { display: none !important; }
  .hp-nav-container { width: 100%; max-width: 100%; box-sizing: border-box; }
  .hp-header .hp-brand { flex: 1 1 auto; min-width: 0; overflow: hidden; }
  .hp-header .hp-brand-text { min-width: 0; overflow: hidden; }
  .hp-header .hp-brand-title,
  .hp-header .hp-brand-sub { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .hp-nav-actions { flex-shrink: 0; }
  .hp-nav-links { display: none; }
  .hp-nav-links.open {
    display: flex !important;
    flex-direction: column !important;
    align-items: stretch !important;
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    width: 100% !important;
    height: 100vh !important;
    height: 100dvh !important;
    max-height: 100dvh !important;
    background: #ffffff !important;
    border-bottom: none !important;
    padding: 0 !important;
    gap: 0 !important;
    box-shadow: 0 20px 40px rgba(0,0,0,0.15) !important;
    z-index: 100000 !important;
    overflow: hidden !important;
    box-sizing: border-box !important;
  }
  .hp-nav-drawer-header {
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    padding: 12px 20px !important;
    border-bottom: 1px solid #f0eae1 !important;
    background: #ffffff !important;
    flex-shrink: 0 !important;
    box-sizing: border-box !important;
    width: 100% !important;
  }
  .hp-nav-drawer-header .hp-brand {
    display: flex !important;
    align-items: center !important;
    gap: 12px !important;
    text-decoration: none !important;
    flex: 1 !important;
    min-width: 0 !important;
  }
  .hp-nav-drawer-header .hp-brand-logo-img,
  .hp-nav-drawer-header .hp-lotus-icon {
    width: 38px !important;
    height: 38px !important;
    object-fit: contain !important;
    flex-shrink: 0 !important;
  }
  .hp-nav-drawer-header .hp-brand-text {
    display: flex !important;
    flex-direction: column !important;
    min-width: 0 !important;
  }
  .hp-nav-drawer-header .hp-brand-title {
    font-size: 17.5px !important;
    font-weight: 700 !important;
    color: #1a1510 !important;
    line-height: 1.2 !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
  }
  .hp-nav-drawer-header .hp-brand-sub {
    font-size: 11.5px !important;
    color: #766a5c !important;
    letter-spacing: 0.3px !important;
    line-height: 1.2 !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
  }
  .hp-nav-drawer-close {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    width: 38px !important;
    height: 38px !important;
    border-radius: 8px !important;
    background: #f5efe6 !important;
    border: 1px solid #ede4d6 !important;
    color: #231d17 !important;
    font-size: 18px !important;
    cursor: pointer !important;
    flex-shrink: 0 !important;
    padding: 0 !important;
    transition: all .15s ease !important;
  }
  .hp-nav-drawer-close:hover {
    background: #ede2d2 !important;
    color: #182d24 !important;
  }
  .hp-nav-drawer-content {
    display: flex !important;
    flex-direction: column !important;
    flex: 1 1 auto !important;
    min-height: 0 !important;
    overflow-y: auto !important;
    -webkit-overflow-scrolling: touch !important;
    touch-action: pan-y !important;
    padding: 8px 24px calc(24px + env(safe-area-inset-bottom, 0px)) !important;
    box-sizing: border-box !important;
    width: 100% !important;
  }
  .hp-nav-links.open > a,
  .hp-nav-drawer-content > a {
    display: flex !important; align-items: center !important;
    justify-content: flex-start !important; text-align: left !important;
    width: 100% !important; padding: 13px 6px !important;
    border: none !important; border-bottom: 1px solid #f0eae1 !important;
    border-radius: 0 !important; background: transparent !important;
    color: #2b2118 !important; font-size: 15.5px !important;
    font-weight: 500 !important; box-sizing: border-box !important;
    transition: all .15s ease !important;
    text-decoration: none !important;
  }
  .hp-nav-links.open > a:last-of-type,
  .hp-nav-drawer-content > a:last-of-type {
    border-bottom: 1px solid #f0eae1 !important;
  }
  .hp-nav-links.open > a:hover,
  .hp-nav-drawer-content > a:hover {
    background: #faf7f2 !important; color: #182d24 !important;
    padding-left: 10px !important;
  }
  .hp-nav-links.open a.active,
  .hp-nav-drawer-content a.active,
  .hp-nav-links.open a.active:not(.hp-submenu-item),
  .hp-nav-drawer-content a.active:not(.hp-submenu-item),
  .hp-nav-links.open > a.active,
  .hp-nav-drawer-content > a.active {
    background: transparent !important;
    color: var(--hp-gold) !important;
    font-weight: 700 !important;
  }

  /* Mobile & iPad Navigation Drawer Sub-Menu */
  .hp-nav-links.open .hp-nav-item-dropdown,
  .hp-nav-drawer-content .hp-nav-item-dropdown {
    width: 100% !important;
    display: flex !important;
    flex-direction: column !important;
    border-bottom: 1px solid #f0eae1 !important;
    margin: 0 !important;
  }
  .hp-nav-links.open .hp-nav-dropdown-trigger,
  .hp-nav-drawer-content .hp-nav-dropdown-trigger {
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    width: 100% !important;
    box-sizing: border-box !important;
  }
  .hp-nav-links.open .hp-nav-link-menu,
  .hp-nav-drawer-content .hp-nav-link-menu {
    display: flex !important;
    align-items: center !important;
    justify-content: flex-start !important;
    text-align: left !important;
    flex: 1 !important;
    padding: 13px 6px !important;
    border: none !important;
    border-radius: 0 !important;
    background: transparent !important;
    color: #2b2118 !important;
    font-size: 15.5px !important;
    font-weight: 500 !important;
    box-sizing: border-box !important;
    text-decoration: none !important;
    transition: all .15s ease !important;
  }
  .hp-nav-links.open .hp-nav-link-menu.active,
  .hp-nav-drawer-content .hp-nav-link-menu.active {
    background: transparent !important;
    color: #182d24 !important;
    font-weight: 700 !important;
  }
  .hp-nav-links.open .hp-nav-link-menu:hover,
  .hp-nav-drawer-content .hp-nav-link-menu:hover {
    background: #faf7f2 !important;
    color: #182d24 !important;
    padding-left: 10px !important;
  }
  .hp-nav-links.open .hp-nav-link-menu .hp-nav-caret,
  .hp-nav-drawer-content .hp-nav-link-menu .hp-nav-caret {
    display: none !important;
  }
  .hp-mobile-submenu-toggle,
  .hp-nav-links.open .hp-mobile-submenu-toggle,
  .hp-nav-drawer-content .hp-mobile-submenu-toggle {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    width: 38px !important;
    height: 38px !important;
    border: none !important;
    border-radius: 0 !important;
    background: transparent !important;
    box-shadow: none !important;
    outline: none !important;
    color: #4a4034 !important;
    font-size: 14px !important;
    cursor: pointer !important;
    padding: 0 !important;
    margin-right: 0 !important;
    flex-shrink: 0 !important;
    transition: color .15s ease !important;
  }
  .hp-mobile-submenu-toggle:hover,
  .hp-mobile-submenu-toggle:active {
    background: transparent !important;
    color: var(--hp-gold) !important;
  }
  .hp-mobile-submenu-toggle i,
  .hp-mobile-submenu-toggle svg {
    transition: transform .25s ease !important;
    display: inline-block !important;
    transform-origin: center center !important;
  }
  .hp-nav-item-dropdown.open .hp-mobile-submenu-toggle i,
  .hp-nav-item-dropdown.open .hp-mobile-submenu-toggle svg {
    transform: rotate(180deg) !important;
  }
  .hp-nav-links.open .hp-nav-submenu,
  .hp-nav-drawer-content .hp-nav-submenu {
    position: static !important;
    transform: none !important;
    box-shadow: none !important;
    border: none !important;
    border-left: none !important;
    border-radius: 0 !important;
    margin: 2px 0 8px 0 !important;
    padding: 2px 0 6px 14px !important;
    min-width: 0 !important;
    width: 100% !important;
    opacity: 1 !important;
    visibility: visible !important;
    pointer-events: auto !important;
    background: transparent !important;
    gap: 2px !important;
    display: none !important;
    box-sizing: border-box !important;
  }
  .hp-nav-links.open .hp-nav-submenu.show,
  .hp-nav-drawer-content .hp-nav-submenu.show {
    display: flex !important;
    flex-direction: column !important;
  }
  .hp-nav-links.open .hp-submenu-item,
  .hp-nav-drawer-content .hp-submenu-item {
    display: flex !important;
    align-items: center !important;
    justify-content: flex-start !important;
    text-align: left !important;
    padding: 10px 8px !important;
    font-size: 14.5px !important;
    font-weight: 500 !important;
    border: none !important;
    border-radius: 6px !important;
    color: #3d342a !important;
    background: transparent !important;
    width: 100% !important;
    box-sizing: border-box !important;
    text-decoration: none !important;
    transition: all .15s ease !important;
  }
  .hp-nav-links.open .hp-submenu-item:hover,
  .hp-nav-links.open .hp-submenu-item:active,
  .hp-nav-drawer-content .hp-submenu-item:hover,
  .hp-nav-drawer-content .hp-submenu-item:active {
    background: transparent !important;
    color: var(--hp-gold, #b8863b) !important;
    padding-left: 10px !important;
  }
  .hp-nav-links.open .hp-submenu-sep,
  .hp-nav-drawer-content .hp-submenu-sep {
    display: none !important;
  }
  .hp-nav-mobile-acts {
    display: block !important;
    margin-top: 14px !important;
    padding-top: 6px !important;
    width: 100% !important;
    flex-shrink: 0 !important;
  }
  .hp-nav-mobile-acts .hp-btn-nav-book {
    display: flex !important;
    justify-content: center !important;
    align-items: center !important;
    width: 100% !important;
    padding: 12px 18px !important;
    font-size: 14.5px !important;
    font-weight: 700 !important;
    text-align: center !important;
    background: #182d24 !important;
    color: #ffffff !important;
    border: none !important;
    border-radius: 10px !important;
    box-shadow: 0 4px 14px rgba(24, 45, 36, 0.22) !important;
    box-sizing: border-box !important;
    text-decoration: none !important;
    transition: all .2s ease !important;
  }
  .hp-nav-mobile-acts .hp-btn-nav-book:hover {
    background: #0f1d17 !important;
    color: #ffffff !important;
  }
  .hp-nav-mobile-info {
    margin-top: auto !important;
    padding-top: 18px !important;
    margin-bottom: 6px !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 8px !important;
    font-size: 13.5px !important;
    color: #766a5c !important;
    border-top: 1px dashed #e8ded2 !important;
    width: 100% !important;
    flex-shrink: 0 !important;
    box-sizing: border-box !important;
  }
  .hp-nav-mobile-info-item {
    display: flex !important;
    align-items: center !important;
    gap: 10px !important;
  }
  .hp-nav-mobile-info-item i {
    color: var(--hp-gold) !important;
    width: 16px !important;
    text-align: center !important;
  }
  .hp-menu-toggle { display: flex; }

  /* Hero Slider iPad */
  .hp-slider-wrap { height: 460px; }
  .hp-slide-inner { padding: 0 24px; }
  .hp-slide-title { font-size: 38px; }
  .hp-slide-sub { font-size: 14.5px; margin-bottom: 22px; max-width: 440px; }
  .hp-slider-dots-bottomleft { left: 24px !important; bottom: 22px !important; }
  .hp-slider-arrows-bottomright {
    right: 24px !important; bottom: 22px !important;
    display: flex !important; gap: 8px !important; align-items: center !important;
  }
  .hp-slider-arrow-btn {
    width: 36px !important; height: 36px !important;
    min-width: 36px !important; min-height: 36px !important;
    max-width: 36px !important; max-height: 36px !important;
    flex: 0 0 36px !important; flex-shrink: 0 !important;
    aspect-ratio: 1 / 1 !important; border-radius: 50% !important;
    padding: 0 !important; margin: 0 !important;
    box-sizing: border-box !important; font-size: 13px !important;
    line-height: 1 !important;
  }

  /* 4 Highlights iPad */
  .hp-features-strip {
    grid-template-columns: repeat(2, 1fr); gap: 20px 24px;
    margin: -15px 20px 40px; padding: 22px 20px;
  }
  .hp-feature-item {
    border-right: none;
    border-bottom: 1px solid #f0eae1;
    padding-bottom: 14px;
  }
  .hp-feature-item:nth-last-child(-n+2) {
    border-bottom: none; padding-bottom: 0;
  }

  /* About iPad */
  .hp-about-container { grid-template-columns: 1fr; gap: 28px; padding: 0 20px; }
  .hp-about-img-wrap { height: 300px; }
  .hp-about-heading { font-size: 26px; }
  .hp-about-watermark { display: none; }

  /* Services & Dishes iPad */
  .hp-services-grid { grid-template-columns: repeat(2, 1fr); padding: 0 20px; }
  .hp-featured-head { padding: 0 20px; }
  .hp-dishes-row { grid-template-columns: repeat(2, 1fr); padding: 0 20px; }

  /* Booking iPad: 2 cột nhập liệu thoáng đãng */
  .hp-res-card-wrap { padding: 0 20px; }
  .hp-res-row-3 { grid-template-columns: 1fr 1fr; gap: 10px; }
  .hp-res-row-3 > :last-child { grid-column: 1 / -1; }
  .hp-res-row-2 { grid-template-columns: 1fr 1fr; gap: 10px; }
  .hp-res-img-wrap { height: 230px; min-height: 230px; }

  /* Footer iPad */
  .hp-footer-container { padding: 0 20px; }
  .hp-footer-grid { grid-template-columns: repeat(2, 1fr); gap: 30px; }

  /* Editor modal on iPad */
  .hp-editor-box { width: 100%; max-height: 96vh; border-radius: 12px; }
}

/* Responsive Preview Banner & Sticky Header cho màn hình <= 768px (Điện thoại & Tablet) */
@media(max-width: 768px) {
  .hp-header,
  body.home-page.has-preview .hp-header,
  body.home-page:has(.hp-preview-banner) .hp-header {
    position: sticky !important;
    top: 0 !important;
    z-index: 1000 !important;
    background: #ffffff !important;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08) !important;
  }
  .hp-preview-banner {
    position: relative !important;
    flex-direction: column !important;
    align-items: stretch !important;
    padding: 8px 12px !important;
    gap: 7px !important;
    width: 100% !important;
    box-sizing: border-box !important;
  }
  .hp-preview-banner .hp-pb-info {
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
    font-size: 12.5px !important;
    line-height: 1.35 !important;
    white-space: normal !important;
    color: #f1f5f9 !important;
  }
  .hp-preview-banner .hp-pb-info b {
    color: #ffffff !important;
    white-space: nowrap !important;
  }
  .hp-preview-banner .hp-pb-acts {
    display: flex !important;
    align-items: center !important;
    gap: 6px !important;
    width: 100% !important;
    box-sizing: border-box !important;
  }
  .hp-preview-banner button {
    flex: 1 1 0 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 5px !important;
    padding: 7px 4px !important;
    font-size: 12px !important;
    font-weight: 600 !important;
    white-space: nowrap !important;
    border-radius: 6px !important;
    box-sizing: border-box !important;
    min-height: 32px !important;
  }
  .hp-pb-txt-full { display: none !important; }
  .hp-pb-txt-short { display: inline !important; }
  .hp-fullmenu-hero p,
  .hp-fullmenu-cta p,
  .hp-aboutpage-hero p,
  .hp-footer-desc,
  .hp-footer-bio,
  .hp-res-desc,
  .hp-slide-sub {
    text-align: justify !important;
  }
}

/* 5. ĐIỆN THOẠI DI ĐỘNG (SMARTPHONES: <= 680px) */
@media(max-width: 680px) {
  /* Header Mobile: ẩn nút đặt bàn trên thanh topbar để tránh tràn, chuyển vào menu dropdown */
  .hp-nav-container { padding: 10px 14px; gap: 8px; }
  .hp-nav-actions .hp-btn-nav-book { display: none !important; }
  .hp-brand { gap: 8px; flex: 1 1 auto; min-width: 0; }
  .hp-lotus-icon, .hp-brand-logo-img { width: 32px; height: 32px; flex-shrink: 0; }
  .hp-brand-title { font-size: 17.5px; }
  .hp-brand-sub { font-size: 10px; letter-spacing: 0.2px; }
  .hp-nav-drawer-header {
    padding: 10px 14px !important;
  }
  .hp-nav-drawer-header .hp-brand {
    gap: 8px !important;
  }
  .hp-nav-drawer-header .hp-brand-title {
    font-size: 16.5px !important;
  }
  .hp-nav-drawer-header .hp-brand-sub {
    font-size: 10px !important;
  }
  .hp-nav-drawer-content {
    padding: 6px 16px calc(20px + env(safe-area-inset-bottom, 0px)) !important;
  }
  .hp-nav-links.open > a,
  .hp-nav-drawer-content > a { padding: 12px 2px !important; font-size: 15px !important; }
  .hp-nav-links.open .hp-nav-link-menu,
  .hp-nav-drawer-content .hp-nav-link-menu { padding: 12px 2px !important; font-size: 15px !important; }
  .hp-nav-links.open .hp-submenu-item,
  .hp-nav-drawer-content .hp-submenu-item { padding: 9px 4px !important; font-size: 14px !important; }
  .hp-nav-links.open .hp-submenu-item.active,
  .hp-nav-drawer-content .hp-submenu-item.active { padding: 9px 4px 9px 18px !important; }

  /* Hero Slider Mobile */
  .hp-slider-wrap { height: 420px; }
  .hp-slide-inner { padding: 0 16px; }
  .hp-slide-curved-tag { font-size: 15px; margin-bottom: 6px; }
  .hp-slide-title { font-size: 27px; line-height: 1.2; margin-bottom: 10px; }
  .hp-slide-sub { font-size: 13px; line-height: 1.5; margin-bottom: 18px; max-width: 100%; }
  .hp-slide-actions { gap: 8px; }
  .hp-btn-hero-primary { padding: 10px 18px; font-size: 13px; }
  .hp-btn-hero-secondary { padding: 10px 16px; font-size: 13px; }
  .hp-slider-dots-bottomleft { left: 16px !important; bottom: 16px !important; gap: 6px !important; }
  .hp-slider-arrows-bottomright {
    right: 16px !important; bottom: 16px !important;
    display: flex !important; gap: 6px !important; align-items: center !important;
  }
  .hp-slider-arrow-btn {
    width: 32px !important; height: 32px !important;
    min-width: 32px !important; min-height: 32px !important;
    max-width: 32px !important; max-height: 32px !important;
    flex: 0 0 32px !important; flex-shrink: 0 !important;
    aspect-ratio: 1 / 1 !important; border-radius: 50% !important;
    padding: 0 !important; margin: 0 !important;
    box-sizing: border-box !important; font-size: 11px !important;
    line-height: 1 !important;
  }

  /* 4 Highlights Mobile: 1 cột */
  .hp-features-strip {
    grid-template-columns: 1fr; gap: 14px;
    margin: 16px 14px 32px; padding: 18px 14px; border-radius: 14px;
  }
  .hp-feature-item {
    border-right: none;
    border-bottom: 1px solid #f0eae1; padding-bottom: 12px;
  }
  .hp-feature-item:last-child {
    border-bottom: none; padding-bottom: 0;
  }

  /* About Mobile */
  .hp-about-sec { padding: 20px 0 36px; }
  .hp-about-container { padding: 0 14px; gap: 18px; }
  .hp-about-img-wrap { height: 210px; border-radius: 12px; }
  .hp-about-heading { font-size: 22px; margin: 8px 0 10px; }
  .hp-about-text { font-size: 13.5px; line-height: 1.6; margin-bottom: 16px; }

  /* Services Mobile */
  .hp-services-sec { padding: 20px 0 36px; }
  .hp-sec-center-head { margin-bottom: 20px; }
  .hp-sec-title-serif { font-size: 24px; }
  .hp-services-grid { grid-template-columns: 1fr; gap: 16px; padding: 0 14px; }
  .hp-service-img { height: 165px; }

  /* Dishes Mobile */
  .hp-featured-sec { padding: 20px 0 36px; }
  .hp-featured-head { padding: 0 14px; margin-bottom: 16px; }
  .hp-dishes-row { grid-template-columns: 1fr; gap: 16px; padding: 0 14px; }
  .hp-dish-img-wrap { height: 175px; }

  /* Booking Mobile: 1 cột mỗi ô, rộng rãi dễ bấm ngón tay */
  .hp-res-card-wrap { padding: 0 14px; margin: 20px auto 36px; }
  .hp-res-card { border-radius: 14px; }
  .hp-res-card-content { padding: 20px 16px 0; }
  .hp-res-heading { font-size: 21px; margin: 8px 0 6px; }
  .hp-res-desc { font-size: 12px; margin: 0 0 12px; }
  .hp-res-form-wrap { padding: 0 16px 6px; }
  .hp-res-row-3 { grid-template-columns: 1fr; gap: 8px; }
  .hp-res-row-3 > :last-child { grid-column: auto; }
  .hp-res-row-2 { grid-template-columns: 1fr; gap: 8px; }
  .hp-res-input-wrap input, .hp-res-input-wrap select { height: 42px; font-size: 13.5px; }
  .hp-res-input-wrap input::placeholder { font-size: 13.5px; color: #231d17; opacity: 0.88; }
  .hp-res-holiday-row { margin: 2px 0 4px; }
  .hp-res-holiday-lbl { font-size: 11.5px; line-height: 1.35; }
  .hp-btn-res-submit { height: 44px; font-size: 14px; border-radius: 10px; }
  .hp-res-img-wrap { height: 180px; min-height: 180px; border-radius: 0 0 14px 14px; margin-top: 8px; }

  /* Footer Mobile */
  .hp-footer { padding: 36px 0 20px; }
  .hp-footer-container { padding: 0 14px; }
  .hp-footer-grid { grid-template-columns: 1fr; gap: 24px; margin-bottom: 22px; }
  .hp-footer-links {
    display: grid;
    grid-template-rows: repeat(3, auto);
    grid-auto-flow: column;
    grid-template-columns: 1fr 1fr;
    gap: 10px 24px;
  }
  .hp-footer-links li { margin-bottom: 0; }
  .hp-footer-sub-form { flex-direction: column; align-items: stretch; max-width: 100%; gap: 8px; }
  .hp-footer-sub-btn { width: 100%; height: 42px; }
  .hp-footer-bottom { flex-direction: column; text-align: center; gap: 10px; align-items: center; }
  .hp-footer-bottom-links { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
  .hp-footer-bottom-links a { margin: 0; }

  /* Nút chỉnh sửa nổi */
  .hp-floating-admin { bottom: 14px; right: 14px; }
  .hp-btn-float-edit { padding: 8px 14px; font-size: 12px; }

  /* Editor modal mobile */
  .hp-ed-grid-2, .hp-ed-grid-3, .hp-ed-grid-4 { grid-template-columns: 1fr; gap: 8px; }
  .hp-editor-body { padding: 12px; }
  .hp-editor-head { padding: 10px 14px; }
  .hp-editor-foot { padding: 8px 12px; }
}

/* 6. MÀN HÌNH ĐIỆN THOẠI CỰC NHỎ (<= 380px) */
@media(max-width: 380px) {
  .hp-preview-banner .hp-pb-info { font-size: 11.5px !important; gap: 6px !important; }
  .hp-preview-banner button { font-size: 11px !important; padding: 6px 2px !important; gap: 3px !important; }
  .hp-brand-sub { display: none; }
  .hp-slide-title { font-size: 23px; }
  .hp-slide-actions .hp-btn-hero-secondary { display: none; }
  .hp-btn-hero-primary { width: 100%; justify-content: center; }
  .hp-res-heading { font-size: 19px; }
  .hp-sec-title-serif { font-size: 21px; }
  .hp-about-heading { font-size: 20px; }
}

/* Khóa cuộn trang nền khi mở menu toàn màn hình trên điện thoại / iPad */
body.hp-menu-opened {
  overflow: hidden !important;
  touch-action: none !important;
}

/* Homepage Toast Notification: hiển thị nổi lên trên và offset dưới thanh menu ngang */
body.home-page #ts {
  position: fixed !important;
  top: calc(84px + env(safe-area-inset-top, 0px)) !important;
  right: 18px !important;
  z-index: 999999 !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 8px !important;
  max-width: 380px !important;
  pointer-events: none !important;
}
body.home-page:has(.hp-preview-banner) #ts,
body.home-page.has-preview #ts {
  top: calc(134px + env(safe-area-inset-top, 0px)) !important;
}
body.home-page .ti {
  background: #ffffff !important;
  color: #2b2118 !important;
  border: 1px solid #e7ded0 !important;
  border-left: 4px solid var(--hp-gold) !important;
  border-radius: 10px !important;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12) !important;
  padding: 11px 16px !important;
  font-family: var(--hp-font-sans) !important;
  font-size: 14px !important;
  pointer-events: auto !important;
}
body.home-page .ti.ok {
  border-left-color: #10b981 !important;
}
body.home-page .ti.ok i {
  color: #10b981 !important;
}
body.home-page .ti.err {
  border-left-color: #ef4444 !important;
}
body.home-page .ti.err i {
  color: #ef4444 !important;
}
body.home-page .ti.warn {
  border-left-color: #f59e0b !important;
}
body.home-page .ti.warn i {
  color: #f59e0b !important;
}
@media (max-width: 600px) {
  body.home-page #ts {
    top: calc(76px + env(safe-area-inset-top, 0px)) !important;
    left: 14px !important;
    right: 14px !important;
    max-width: none !important;
  }
  body.home-page:has(.hp-preview-banner) #ts,
  body.home-page.has-preview #ts {
    top: calc(126px + env(safe-area-inset-top, 0px)) !important;
  }
}

html[data-dev=phone] .hp-header,
html[data-dev=phone] body.home-page .hp-header,
html[data-dev=phone] body.home-page.has-preview .hp-header,
html[data-dev=phone] body.home-page:has(.hp-preview-banner) .hp-header,
body.home-page .hp-header {
  position: sticky !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  width: 100% !important;
  z-index: 1000 !important;
  background: #ffffff !important;
  transform: none !important;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08) !important;
}
html[data-dev=phone] .hp-preview-banner,
body.home-page .hp-preview-banner {
  position: relative !important;
}
html:has(body.home-page),
body.home-page {
  overflow-x: clip !important;
  overflow-y: visible !important;
}
body.home-page #app,
html[data-dev=phone] body.home-page #app {
  overflow: visible !important;
  overflow-x: clip !important;
}
body.home-page .hp-wrapper {
  overflow: visible !important;
  overflow-x: clip !important;
}
html[data-dev=phone] .hp-nav-links.open a.active,
html[data-dev=phone] .hp-nav-drawer-content a.active,
html[data-dev=phone] .hp-nav-links.open a.active:not(.hp-submenu-item),
html[data-dev=phone] .hp-nav-drawer-content a.active:not(.hp-submenu-item) {
  background: transparent !important;
  color: var(--hp-gold) !important;
  font-weight: 700 !important;
}
</style>`);



/* ===== JavaScript Logic: Trang chủ giới thiệu nhà hàng ===== */
let loginModalOpen = (location.hash === '#login');


let hpNavOpen = false;


let hpCat = 'all';


let hpSubMenuOpen = false;


let hpOtherMenuOpen = false;



const HP_CANONICAL_CATS = [
  'Khai vị',
  'Món chính',
  'Món nướng & Lẩu',
  'Món phụ',
  'Tráng miệng',
  'Đồ uống',
  'Khác'
];


window.addEventListener('resize', () => {
  if (typeof hpSyncHdrHeight === 'function') hpSyncHdrHeight();
});


window.addEventListener('orientationchange', () => {
  if (typeof hpSyncHdrHeight === 'function') setTimeout(hpSyncHdrHeight, 100);
});



let hpLang = (function() {
  try {
    return localStorage.getItem('nh_lang') || 'vi';
  } catch(e) {
    return 'vi';
  }
})();



const hpFlagUkSvg = `<svg class="hp-flag-svg" viewBox="0 0 60 40" width="22" height="15" aria-hidden="true" style="border-radius:2px;box-shadow:0 1px 3px rgba(0,0,0,0.22);overflow:hidden;display:block">
  <clipPath id="uk-flag-clip"><rect width="60" height="40" rx="2"/></clipPath>
  <g clip-path="url(#uk-flag-clip)">
    <path fill="#012169" d="M0 0h60v40H0z"/>
    <path stroke="#ffffff" stroke-width="6" d="M0 0l60 40M60 0L0 40"/>
    <path stroke="#c8102e" stroke-width="3.6" d="M0 0l60 40M60 0L0 40"/>
    <path stroke="#ffffff" stroke-width="10" d="M30 0v40M0 20h60"/>
    <path stroke="#c8102e" stroke-width="6" d="M30 0v40M0 20h60"/>
  </g>
</svg>`;



const hpFlagVnSvg = `<svg class="hp-flag-svg" viewBox="0 0 60 40" width="22" height="15" aria-hidden="true" style="border-radius:2px;box-shadow:0 1px 3px rgba(0,0,0,0.22);overflow:hidden;display:block">
  <rect width="60" height="40" fill="#da251d" rx="2"/>
  <polygon fill="#ffde00" points="30,8 32.7,16.3 41.4,16.3 34.4,21.4 37.1,29.7 30,24.6 22.9,29.7 25.6,21.4 18.6,16.3 27.3,16.3"/>
</svg>`;



const HP_TRANSLATIONS = {
  vi: {
    restName: 'Hương Vị Việt',
    slogan: 'Tinh Hoa Ẩm Thực Việt',
    home: 'Trang chủ',
    about: 'Giới thiệu',
    menu: 'Thực đơn',
    allMenu: 'Tất cả thực đơn',
    space: 'Không gian',
    contact: 'Liên hệ',
    otherNav: 'Khác',
    membership: 'Ưu đãi hội viên',
    promotions: 'Khuyến mãi',
    recruitment: 'Tuyển dụng',
    bookTableBtn: 'Đặt bàn',
    searchTitle: 'Tìm kiếm món ăn',
    searchPlaceholderSpotlight: 'Tìm món ăn, ưu đãi, khuyến mãi, tuyển dụng, trang...',
    searchEmptyTitle: 'Tìm gì trên website?',
    searchEmptyDesc: 'Gõ tên món ăn, ưu đãi hội viên, khuyến mãi, tuyển dụng...',
    searchFooterSelect: 'chọn',
    searchFooterOpen: 'mở',
    searchFooterClose: 'đóng',
    searchPrompt: 'Nhập tên món ăn Quý khách muốn tìm kiếm:',
    searchNotFound: 'Không tìm thấy món nào với từ khóa "{kw}". Quý khách có thể xem toàn bộ menu bằng nút "Xem tất cả menu".',
    searchResultsFor: 'Kết quả tìm kiếm:',
    searchFoundCount: 'Tìm thấy {n} món ăn phù hợp.',
    close: 'Đóng',
    searchPlaceholder: 'Tìm theo tên món, danh mục, khu chế biến...',
    searchEmpty: 'Không tìm thấy món ăn phù hợp.',
    hotline: 'Hotline:',
    openingHours: 'Mở cửa: 10:00 - 22:30 hàng ngày',
    specialDishesSuffix: 'món ăn đặc sắc',
    pagePrev: 'Trang trước',
    pageNext: 'Trang sau',
    aboutBadge: 'VỀ CHÚNG TÔI',
    aboutTitle: 'Hương Vị Việt – Nơi hội tụ\ntinh hoa ẩm thực Việt',
    aboutDesc: 'Hơn cả một bữa ăn, chúng tôi mang đến không gian sum vầy ấm cúng cùng những phong vị truyền thống thuần khiết, đánh thức trọn vẹn mọi giác quan của thực khách.',
    exploreMenu: 'Khám phá thực đơn',
    learnMore: 'Tìm hiểu thêm',
    bookExp: 'Đặt bàn trải nghiệm',
    viewFullMenu: 'Xem tất cả menu',
    viewFullMenuBtn: 'Xem toàn bộ menu',
    viewSpace: 'Xem không gian quán',
    featuredBadge: 'THỰC ĐƠN NỔI BẬT',
    featuredTitle: 'Những món ăn được yêu thích',
    servicesBadge: '— DỊCH VỤ CỦA CHÚNG TÔI —',
    servicesTitle: 'Trải nghiệm ẩm thực trọn vẹn',
    spaceBadge: 'KHÔNG GIAN NHÀ HÀNG',
    spaceTitle: 'Tinh tế trong từng góc nhìn',
    spaceDesc: 'Mỗi góc tại nhà hàng đều được bài trí chỉn chu, kết hợp hài hòa giữa nét văn hóa mộc mạc và sự sang trọng hiện đại.',
    bookingBadge: 'ĐẶT BÀN NGAY',
    bookingTitle: 'Đặt bàn dễ dàng,\nthưởng thức trọn vẹn',
    bookingDesc: 'Chọn thời gian, số lượng khách và để chúng tôi chuẩn bị một trải nghiệm tuyệt vời nhất cho bạn.',
    bookFormDatePlaceholder: 'Ngày đặt',
    bookFormTimePlaceholder: 'Giờ đến',
    bookFormGuestsTitle: 'Số khách',
    bookFormNamePlaceholder: 'Họ và tên',
    bookFormPhonePlaceholder: 'Số điện thoại',
    bookFormAreaTitle: 'Khu vực / Loại đặt bàn',
    bookFormAreaStandard: 'Bàn tiêu chuẩn',
    bookFormAreaVip: 'Phòng riêng VIP (4-12 người)',
    bookFormAreaOutdoor: 'Khu vực ngoài trời',
    bookFormAreaParty: 'Đặt tiệc, sự kiện',
    bookFormHolidayNote: 'Đặt bàn dịp Lễ, Tết / Sự kiện đặc biệt (Nên đặt cọc giữ chỗ)',
    bookFormSubmit: 'Xác nhận đặt bàn',
    footerBio: 'Mang đến những món ăn ngon và trải nghiệm tuyệt vời nhất cho bạn.',
    footerContact: 'Thông tin liên hệ',
    footerHours: 'Giờ mở cửa',
    footerQuickLinks: 'Liên kết nhanh',
    footerHoliday: 'Mở cửa cả ngày lễ và Tết',
    footerNewsletter: 'Đăng ký nhận ưu đãi',
    footerNewsletterSub: 'Nhận thông tin khuyến mãi mới nhất',
    footerEmailPlaceholder: 'Nhập email của bạn',
    footerSubscribeBtn: 'Đăng ký',
    footerStaffLogin: 'Đăng nhập',
    footerAllDays: 'Tất cả các ngày',
    footerPrivacy: 'Chính sách bảo mật',
    footerTerms: 'Điều khoản sử dụng',
    footerSitemap: 'Sitemap',
    privacyAlert: 'Chính sách bảo mật thông tin khách hàng tuyệt đối.',
    termsAlert: 'Điều khoản sử dụng dịch vụ.',
    sitemapAlert: 'Sitemap hệ thống website Hương Vị Việt.',
    reviews: 'đánh giá',
    soldOut: 'Tạm hết',
    fullMenuHeroBadge: 'THỰC ĐƠN NHÀ HÀNG',
    fullMenuHeroTitle: 'Danh Sách Món Ăn Nhà Hàng',
    fullMenuHeroDesc: 'Khám phá trọn vẹn tinh hoa ẩm thực truyền thống và hiện đại của Hương Vị Việt với nguyên liệu tươi ngon được chế biến tỉ mỉ mỗi ngày.',
    fullMenuCtaTitle: 'Quý khách đã chọn được món ăn ưng ý?',
    fullMenuCtaDesc: 'Đặt bàn ngay hôm nay để nhận chỗ ngồi đẹp nhất cùng các ưu đãi đặc quyền từ nhà hàng. Gọi món nhanh chóng qua mã QR tại bàn.',
    bookOnlineBtn: 'Đặt bàn trực tuyến ngay',
    viewMenuDishesBtn: 'Xem thực đơn món ăn',
    emptyMenuTitle: 'Không tìm thấy món ăn nào phù hợp',
    emptyMenuDesc: 'Chưa có món ăn nào trong danh mục này.',
    emptyMenuBtn: 'Xem tất cả món ăn',
    aboutPageHeroTitle: 'Hương Vị Việt – Tinh Hoa Ẩm Thực Việt',
    aboutPageHeroDesc: 'Hơn cả một bữa ăn, chúng tôi mang đến không gian sum vầy ấm cúng cùng những phong vị truyền thống thuần khiết, đánh thức trọn vẹn mọi giác quan của thực khách.',
    brandStoryBadge: 'CÂU CHUYỆN THƯƠNG HIỆU',
    brandStoryTitle: 'Khởi Nguồn Từ Tình Yêu Với Nền Ẩm Thực Quê Hương',
    brandStoryP1: 'Nhà hàng <b>Hương Vị Việt</b> được thành lập với khát khao lưu giữ và lan tỏa những phong vị truyền thống mộc mạc nhưng tinh tế của dải đất hình chữ S. Trong nhịp sống hiện đại vội vã, chúng tôi mong muốn tạo nên một chốn dừng chân bình yên, nơi thực khách được tìm về với những bữa cơm nhà chuẩn vị, thơm nồng và ngập tràn ký ức.',
    brandStoryP2: 'Mỗi món ăn tại nhà hàng là kết tinh từ sự am hiểu sâu sắc về văn hóa ẩm thực từng vùng miền — từ nét thanh tao của đất Bắc, vị đậm đà sâu lắng của miền Trung cho đến sự hào sảng, tươi mới của miền Nam ruột thịt.',
    expBadgeText: 'Năm gìn giữ<br>tinh hoa ẩm thực',
    pillarsBadge: 'NỀN TẢNG CHẤT LƯỢNG',
    pillarsTitle: '4 Giá Trị Cốt Lõi Tạo Nên Uy Tín',
    pillarsSubtitle: 'Chúng tôi cam kết mang lại sự an tâm tuyệt đối và trải nghiệm hài lòng nhất cho từng thực khách khi đặt chân đến quán.',
    pillar1Title: 'Nguyên Liệu Tươi Sạch',
    pillar1Desc: '100% nguyên liệu tự nhiên được tuyển chọn khắt khe mỗi sớm, nguồn gốc rõ ràng, nói không với phụ gia độc hại.',
    pillar2Title: 'Nghệ Nhân Ẩm Thực',
    pillar2Desc: 'Bếp trưởng hơn 15 năm kinh nghiệm, lưu giữ trọn vẹn công thức gia truyền và kỹ thuật chế biến chuẩn chỉ.',
    pillar3Title: 'Không Gian Ấm Cúng',
    pillar3Desc: 'Thiết kế sang trọng kết hợp vật liệu gỗ truyền thống, tạo cảm giác thân mật, thư thái cho mọi cuộc gặp gỡ.',
    pillar4Title: 'Phục Vụ Tận Tâm',
    pillar4Desc: 'Đội ngũ nhân viên nồng hậu, chuyên nghiệp, phục vụ chu đáo như đón tiếp những người thân trở về nhà.',
    chefBadge: 'TRIẾT LÝ NẤU ĂN',
    chefTitle: 'Tâm Huyết Gửi Gắm Trong Từng Đĩa Ăn',
    chefDesc: 'Người xưa có câu "Bát ngát phong vị là bởi người đầu bếp có tâm". Tại Hương Vị Việt, mỗi món ăn từ nồi nước dùng hầm xương trên 12 tiếng đến đĩa rau ghém giòn mát đều trải qua quá trình nêm nếm nghiêm ngặt, giữ trọn vị ngọt tự nhiên không phụ thuộc mì chính hay hương liệu nhân tạo.',
    chefQuote: '"Ẩm thực không đơn thuần là bữa ăn no, mà là phương tiện chuyên chở tình cảm, kết nối con người và lưu giữ văn hóa nguồn cội."',
    chefAuthor: '— Bếp Trưởng Nhà Hàng Hương Vị Việt',
    stat1: 'Năm phát triển & phục vụ',
    stat2: 'Món ăn truyền thống chuẩn vị',
    stat3: 'Lượt thực khách hài lòng mỗi năm',
    stat4: 'Đánh giá từ khách hàng',
    aboutCtaTitle: 'Trải nghiệm bữa tiệc đầm ấm tại Hương Vị Việt',
    aboutCtaDesc: 'Hãy để chúng tôi đồng hành cùng Quý khách và người thân trong những phút giây sum vầy ý nghĩa nhất.',
    switchLangTooltipEn: 'Switch to English',
    switchLangTooltipVi: 'Chuyển sang Tiếng Việt'
  },
  en: {
    restName: 'Huong Vi Viet',
    slogan: 'Vietnamese Culinary Essence',
    home: 'Home',
    about: 'About Us',
    menu: 'Menu',
    allMenu: 'All Menu',
    space: 'Ambiance',
    contact: 'Contact',
    otherNav: 'More',
    membership: 'Membership',
    promotions: 'Promotions',
    recruitment: 'Recruitment',
    bookTableBtn: 'Book a Table',
    searchTitle: 'Search Dishes',
    searchPlaceholderSpotlight: 'Search dishes, membership, promos, careers, pages...',
    searchEmptyTitle: 'What are you looking for?',
    searchEmptyDesc: 'Type dish names, membership perks, promotions, job openings...',
    searchFooterSelect: 'navigate',
    searchFooterOpen: 'open',
    searchFooterClose: 'close',
    searchPrompt: 'Enter dish name you want to search:',
    searchNotFound: 'No dishes found matching "{kw}". You can explore our full menu using the "View Full Menu" button.',
    searchResultsFor: 'Search results for:',
    searchFoundCount: 'Found {n} matching dishes.',
    close: 'Close',
    searchPlaceholder: 'Search dishes, category, cooking station...',
    searchEmpty: 'No dishes found matching your search.',
    hotline: 'Hotline:',
    openingHours: 'Open: 10:00 - 22:30 Daily',
    specialDishesSuffix: 'specialty dishes',
    pagePrev: 'Previous Page',
    pageNext: 'Next Page',
    aboutBadge: 'ABOUT US',
    aboutTitle: 'Huong Vi Viet – Where Vietnamese\nCulinary Essence Gathers',
    aboutDesc: 'More than just a meal, we offer a cozy gathering space with pure authentic flavors that awaken every sense of our guests.',
    exploreMenu: 'Explore Menu',
    learnMore: 'Learn More',
    bookExp: 'Book a Table',
    viewFullMenu: 'View Full Menu',
    viewFullMenuBtn: 'View Entire Menu',
    viewSpace: 'Explore Our Space',
    featuredBadge: 'FEATURED MENU',
    featuredTitle: 'Our Signature Dishes',
    servicesBadge: '— OUR SERVICES —',
    servicesTitle: 'A Complete Culinary Experience',
    spaceBadge: 'RESTAURANT AMBIANCE',
    spaceTitle: 'Refined in Every Detail',
    spaceDesc: 'Every corner of the restaurant is thoughtfully designed, blending rustic cultural charm with contemporary elegance.',
    bookingBadge: 'RESERVATION',
    bookingTitle: 'Easy Reservation,\nMemorable Dining',
    bookingDesc: 'Select your preferred time and party size, and let us prepare an unforgettable dining experience for you.',
    bookFormDatePlaceholder: 'Date',
    bookFormTimePlaceholder: 'Arrival Time',
    bookFormGuestsTitle: 'Guests',
    bookFormNamePlaceholder: 'Full Name',
    bookFormPhonePlaceholder: 'Phone Number',
    bookFormAreaTitle: 'Seating Area / Booking Type',
    bookFormAreaStandard: 'Standard Dining Table',
    bookFormAreaVip: 'VIP Private Dining Room (4-12 guests)',
    bookFormAreaOutdoor: 'Outdoor Garden Area',
    bookFormAreaParty: 'Banquet & Events',
    bookFormHolidayNote: 'Holiday / Special Event Booking (Deposit recommended)',
    bookFormSubmit: 'Confirm Reservation',
    footerBio: 'Delivering exquisite Vietnamese flavors and memorable dining experiences.',
    footerContact: 'Contact Info',
    footerHours: 'Opening Hours',
    footerQuickLinks: 'Quick Links',
    footerHoliday: 'Open on all holidays and weekends',
    footerNewsletter: 'Exclusive Newsletter',
    footerNewsletterSub: 'Receive exclusive offers and seasonal updates',
    footerEmailPlaceholder: 'Enter your email address',
    footerSubscribeBtn: 'Subscribe',
    footerStaffLogin: 'Staff Login',
    footerAllDays: 'Daily',
    footerPrivacy: 'Privacy Policy',
    footerTerms: 'Terms of Service',
    footerSitemap: 'Sitemap',
    privacyAlert: 'Strict customer data privacy policy.',
    termsAlert: 'Terms and conditions of service.',
    sitemapAlert: 'Huong Vi Viet website sitemap.',
    reviews: 'reviews',
    soldOut: 'Sold Out',
    fullMenuHeroBadge: 'RESTAURANT MENU',
    fullMenuHeroTitle: 'Full Restaurant Menu',
    fullMenuHeroDesc: 'Discover the exquisite blend of traditional and contemporary Vietnamese flavors of Huong Vi Viet, prepared with the freshest ingredients every day.',
    fullMenuCtaTitle: 'Found Your Favorite Dishes?',
    fullMenuCtaDesc: 'Reserve your table today to secure the best seats and exclusive perks. Enjoy quick and easy ordering via QR code at your table.',
    bookOnlineBtn: 'Book a Table Online Now',
    viewMenuDishesBtn: 'Explore Food Menu',
    emptyMenuTitle: 'No Matching Dishes Found',
    emptyMenuDesc: 'There are currently no dishes in this category.',
    emptyMenuBtn: 'View All Dishes',
    aboutPageHeroTitle: 'Huong Vi Viet – Essence of Vietnamese Cuisine',
    aboutPageHeroDesc: 'More than just a meal, we bring you a warm and cozy gathering space with pure authentic traditional flavors, awakening every sense of our guests.',
    brandStoryBadge: 'BRAND STORY',
    brandStoryTitle: 'Born from a Passion for Homeland Culinary Heritage',
    brandStoryP1: '<b>Huong Vi Viet</b> was founded with a deep yearning to preserve and celebrate the rustic yet refined traditional flavors of Vietnam. In the rush of modern life, we aspire to create a tranquil sanctuary where guests can return to authentic, hearty home-cooked meals brimming with warmth and nostalgia.',
    brandStoryP2: 'Every dish at our restaurant is the culmination of profound insight into regional culinary heritage — from the delicate subtleties of the North, the deep and rich notes of the Central region, to the vibrant and soulful flavors of the South.',
    expBadgeText: 'Years Preserving<br>Culinary Heritage',
    pillarsBadge: 'QUALITY FOUNDATION',
    pillarsTitle: '4 Core Values Defining Our Reputation',
    pillarsSubtitle: 'We are committed to delivering absolute peace of mind and the most delightful experience to every guest.',
    pillar1Title: 'Fresh & Pure Ingredients',
    pillar1Desc: '100% natural ingredients rigorously selected every morning, with clear traceability and zero harmful additives.',
    pillar2Title: 'Master Culinary Craft',
    pillar2Desc: 'Executive chef with over 15 years of experience, faithfully preserving time-honored recipes and master culinary techniques.',
    pillar3Title: 'Cozy & Refined Ambiance',
    pillar3Desc: 'Elegant interior design harmoniously blended with traditional natural wood, creating a warm, relaxed atmosphere.',
    pillar4Title: 'Heartfelt Hospitality',
    pillar4Desc: 'Warm, attentive, and professional staff welcoming you like cherished family returning home.',
    chefBadge: 'CULINARY PHILOSOPHY',
    chefTitle: 'Heart & Soul Poured into Every Dish',
    chefDesc: 'There is an ancient saying: "Exquisite flavor comes from a devoted chef". At Huong Vi Viet, every dish—from the slow-simmered 12-hour bone broth to crisp garden herbs—undergoes meticulous seasoning to preserve its wholesome natural sweetness without artificial additives.',
    chefQuote: '"Cuisine is not merely about feeding the appetite; it is a vessel of love, connecting souls and preserving cultural roots."',
    chefAuthor: '— Executive Chef of Huong Vi Viet',
    stat1: 'Years of Heritage & Service',
    stat2: 'Authentic Traditional Dishes',
    stat3: 'Delighted Guests Annually',
    stat4: 'Customer Satisfaction Rating',
    aboutCtaTitle: 'Experience a Warm Gathering at Huong Vi Viet',
    aboutCtaDesc: 'Let us accompany you and your beloved ones in the most memorable gathering moments.',
    switchLangTooltipEn: 'Switch to English',
    switchLangTooltipVi: 'Chuyển sang Tiếng Việt'
  }
};


window.removeVietnameseTones = removeVietnameseTones;


window.hpEnNoTone = hpEnNoTone;



const HP_DISH_NAMES = {
  'phở bò': 'Traditional Beef Pho',
  'phở gà': 'Traditional Chicken Pho',
  'bún chả': 'Hanoi Grilled Pork Noodles',
  'cơm rang': 'Crispy Egg Fried Rice',
  'gỏi cuốn': 'Fresh Spring Rolls',
  'nem rán': 'Crispy Fried Spring Rolls',
  'cà phê sữa': 'Vietnamese Iced Milk Coffee',
  'trà đá': 'Iced Jasmine Tea',
  'nước cam': 'Fresh Orange Juice',
  'chè': 'Lotus Seed Sweet Soup',
  'lẩu nấm đặc biệt': 'Special Mushroom Hotpot',
  'salat': 'Fresh Garden Salad',
  'sanngoft': 'SannGoft Charcuterie Platter',
  'cá hồi': 'Pan-Seared Salmon',
  'habbit': 'Habbit Specialty Dish',
  'sup bí đỏ': 'Creamy Pumpkin Soup',
  'súp bí đỏ': 'Creamy Pumpkin Soup',
  'shashimi cá hồi': 'Salmon Sashimi',
  'sashimi cá hồi': 'Salmon Sashimi',
  'thịt cuộn chiên': 'Crispy Rolled Pork',
  'nước tiên': 'Fairy Nectar Elixir',
  'hải sản': 'Premium Seafood Hotpot',
  'tráng miệng': 'Signature Dessert',
  'trung tôm': 'Chinese Shrimp Delicacy',
  'canh thịt': 'Minced Meat Soup',
  'bò áp chảo': 'Pan-Seared Beef Steak',
  'mì shoe': 'House Stir-Fried Noodles',
  'bánh trứng cá tầm': 'Caviar Blinis',
  'cơm tấm': 'Broken Rice with Grilled Pork',
  'cơm tấm sườn': 'Broken Rice with Grilled Pork Ribs',
  'bánh xèo': 'Crispy Vietnamese Crepe'
};



const HP_DISH_NAMES_EN_TO_VI = {
  'traditional beef pho': 'Phở Bò',
  'traditional chicken pho': 'Phở Gà',
  'hanoi grilled pork noodles': 'Bún Chả',
  'crispy egg fried rice': 'Cơm Rang',
  'fresh spring rolls': 'Gỏi Cuốn',
  'crispy fried spring rolls': 'Nem Rán',
  'vietnamese iced milk coffee': 'Cà Phê Sữa',
  'iced jasmine tea': 'Trà Đá',
  'fresh orange juice': 'Nước Cam',
  'lotus seed sweet soup': 'Chè',
  'special mushroom hotpot': 'Lẩu Nấm Đặc Biệt',
  'broken rice with grilled pork': 'Cơm Tấm Sườn',
  'broken rice with grilled pork ribs': 'Cơm Tấm Sườn',
  'crispy vietnamese crepe': 'Bánh Xèo'
};



let hpSubPage = 'home';

 // 'home' | 'fullmenu' | 'about'
let hpFullMenuSelectedCat = 'all';


let hpFullMenuSearchKeyword = '';


/* hpCheckHashRoute() runs from frontend entry after page functions load. */

window.addEventListener('hashchange', () => {
  const prevSubPage = hpSubPage;
  hpCheckHashRoute();
  if (!me || page === 'home') {
    if (prevSubPage !== hpSubPage || ['about', 'membership', 'promotions', 'recruitment'].includes(hpSubPage)) {
      render();
    } else if (hpSubPage === 'fullmenu') {
      if (prevSubPage !== 'fullmenu') {
        render();
      } else if (hpFullMenuSelectedCat && hpFullMenuSelectedCat !== 'all' && typeof hpScrollToCategory === 'function') {
        hpScrollToCategory(hpFullMenuSelectedCat);
      }
    }
  }
});



window.hpNavToMembership = hpNavToMembership;


window.hpNavToPromotions = hpNavToPromotions;


window.hpNavToRecruitment = hpNavToRecruitment;





/* ==========================================================================
   UI KIT - BỘ GIAO DIỆN CHUẨN CHO PHẦN NHẬP LIỆU DỰ ÁN (FORM & INPUT KIT)
   Giúp các form đồng bộ thẩm mỹ, giảm lặp code, dễ mở rộng và bảo trì.
   ========================================================================== */
const UiKit = {
  // 1. Khung card chứa form
  card: ({ id = '', title = '', icon = '', desc = '', badge = '', headerRight = '', content = '', style = '', className = '' } = {}) => {
    return `
      <div ${id ? `id="${id}"` : ''} class="uikit-card ${className}" ${style ? `style="${style}"` : ''}>
        ${(title || icon || desc || badge || headerRight) ? `
          <div class="uikit-card-header">
            <div class="uikit-card-header-main">
              ${icon ? `<span class="uikit-card-icon">${icon.startsWith('<') ? icon : `<i class="${icon}"></i>`}</span>` : ''}
              <div>
                ${badge ? `<span class="uikit-badge uikit-badge-gold">${esc(badge)}</span>` : ''}
                <div class="uikit-card-title">${esc(title)}</div>
                ${desc ? `<div class="uikit-card-desc">${desc}</div>` : ''}
              </div>
            </div>
            ${headerRight ? `<div class="uikit-card-header-right">${headerRight}</div>` : ''}
          </div>
        ` : ''}
        <div class="uikit-card-body">
          ${content}
        </div>
      </div>
    `;
  },

  // 2. Sub-card cho các khối lặp (Item 1, 2, 3, 4)
  subCard: ({ id = '', title = '', badge = '', headerRight = '', content = '', style = '', className = '' } = {}) => {
    return `
      <div ${id ? `id="${id}"` : ''} class="uikit-subcard ${className}" ${style ? `style="${style}"` : ''}>
        ${(title || badge || headerRight) ? `
          <div class="uikit-subcard-header">
            <div style="display:flex;align-items:center;gap:8px">
              ${title ? `<span class="uikit-subcard-title">${esc(title)}</span>` : ''}
              ${badge ? `<span class="uikit-badge uikit-badge-sm">${esc(badge)}</span>` : ''}
            </div>
            ${headerRight ? `<div>${headerRight}</div>` : ''}
          </div>
        ` : ''}
        <div class="uikit-subcard-body">
          ${content}
        </div>
      </div>
    `;
  },

  // 3. Grid bố cục nhiều cột
  grid: ({ cols = 2, gap = 14, content = '', style = '', className = '' } = {}) => {
    return `
      <div class="uikit-grid uikit-grid-${cols} ${className}" style="gap:${gap}px;${style}">
        ${content}
      </div>
    `;
  },

  // 4. Trường nhập cơ sở (Form Field Wrapper)
  field: ({ id = '', label = '', icon = '', hint = '', required = false, controlHtml = '', style = '', className = '', labelRight = '' } = {}) => {
    return `
      <div class="uikit-field ${className}" ${style ? `style="${style}"` : ''}>
        ${label ? `
          <div class="uikit-label-row">
            <label ${id ? `for="${id}"` : ''} class="uikit-label">
              ${icon ? `<span class="uikit-label-icon">${icon.startsWith('<') ? icon : `<i class="${icon}"></i>`}</span>` : ''}
              <span>${esc(label)}</span>
              ${required ? `<span class="uikit-req" title="Bắt buộc">*</span>` : ''}
            </label>
            ${labelRight ? `<div class="uikit-label-right">${labelRight}</div>` : ''}
          </div>
        ` : ''}
        <div class="uikit-control-wrap">
          ${controlHtml}
        </div>
        ${hint ? `<div class="uikit-hint">${hint}</div>` : ''}
      </div>
    `;
  },

  // 5. Ô nhập liệu Text / Number / Email / URL / Password
  input: ({ id, label = '', value = '', placeholder = '', type = 'text', icon = '', hint = '', required = false, oninput = '', onchange = '', onkeydown = '', disabled = false, min, max, step, style = '', prefix = '', suffix = '' } = {}) => {
    const val = value == null ? '' : String(value);
    const hasAffix = prefix || suffix;
    const inputTag = `
      <input id="${id}" type="${type}" value="${esc(val)}" placeholder="${esc(placeholder)}"
        ${oninput ? `oninput="${oninput}"` : ''}
        ${onchange ? `onchange="${onchange}"` : ''}
        ${onkeydown ? `onkeydown="${onkeydown}"` : ''}
        ${disabled ? 'disabled' : ''}
        ${min !== undefined ? `min="${min}"` : ''}
        ${max !== undefined ? `max="${max}"` : ''}
        ${step !== undefined ? `step="${step}"` : ''}
        ${required ? 'required' : ''}
        class="uikit-input" ${style ? `style="${style}"` : ''}>
    `;

    const controlHtml = hasAffix ? `
      <div class="uikit-affix-wrap">
        ${prefix ? `<span class="uikit-prefix">${prefix}</span>` : ''}
        ${inputTag}
        ${suffix ? `<span class="uikit-suffix">${suffix}</span>` : ''}
      </div>
    ` : inputTag;

    return UiKit.field({ id, label, icon, hint, required, controlHtml });
  },

  // 6. Ô nhập văn bản dài (Textarea)
  textarea: ({ id, label = '', value = '', placeholder = '', rows = 3, icon = '', hint = '', required = false, oninput = '', style = '' } = {}) => {
    const val = value == null ? '' : String(value);
    const controlHtml = `
      <textarea id="${id}" rows="${rows}" placeholder="${esc(placeholder)}"
        ${oninput ? `oninput="${oninput}"` : ''}
        ${required ? 'required' : ''}
        class="uikit-textarea" ${style ? `style="${style}"` : ''}>${esc(val)}</textarea>
    `;
    return UiKit.field({ id, label, icon, hint, required, controlHtml });
  },

  // 7. Hộp chọn (Select)
  select: ({ id, label = '', value = '', options = [], icon = '', hint = '', required = false, onchange = '', style = '' } = {}) => {
    const optHtml = Array.isArray(options) ? options.map(opt => {
      if (typeof opt === 'object' && opt !== null) {
        const oVal = opt.value ?? opt.id ?? '';
        const oText = opt.text ?? opt.name ?? opt.label ?? oVal;
        const isSel = String(oVal) === String(value);
        return `<option value="${esc(oVal)}" ${isSel ? 'selected' : ''}>${esc(oText)}</option>`;
      }
      const isSel = String(opt) === String(value);
      return `<option value="${esc(opt)}" ${isSel ? 'selected' : ''}>${esc(opt)}</option>`;
    }).join('') : '';

    const controlHtml = `
      <select id="${id}" ${onchange ? `onchange="${onchange}"` : ''} ${required ? 'required' : ''} class="uikit-select" ${style ? `style="${style}"` : ''}>
        ${optHtml}
      </select>
    `;
    return UiKit.field({ id, label, icon, hint, required, controlHtml });
  },

  // 7.1. Hộp chọn giờ định dạng 24 giờ (24-Hour Time Select)
  time24h: ({ id, label = '', value = '08:00', icon = 'fa-regular fa-clock', hint = '', required = false, onchange = '', style = '', step = 30 } = {}) => {
    const rawVal = value == null || value === '' ? '08:00' : String(value).trim();
    let val = rawVal;
    if (/^\d:\d{2}$/.test(val)) val = '0' + val;
    const times = [];
    const stepMin = step || 30;
    for (let h = 0; h < 24; h++) {
      for (let m = 0; m < 60; m += stepMin) {
        const hh = String(h).padStart(2, '0');
        const mm = String(m).padStart(2, '0');
        times.push(`${hh}:${mm}`);
      }
    }
    if (val && !times.includes(val) && /^([01]\d|2[0-3]):[0-5]\d$/.test(val)) {
      times.push(val);
      times.sort();
    }
    const options = times.map(t => {
      let desc = '';
      if (t === '00:00') desc = ' (Nửa đêm)';
      else if (t === '12:00') desc = ' (Trưa)';
      return { value: t, text: t + desc };
    });
    options.push({ value: '__custom__', text: '✏️ Nhập giờ khác...' });

    const changeHandler = `
      if (this.value === '__custom__') {
        const cur = '${esc(val)}';
        const inp = prompt('Nhập giờ theo định dạng 24h (HH:mm, ví dụ 07:15 hoặc 22:45):', cur);
        if (inp && /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(inp.trim())) {
          let formatted = inp.trim();
          if (formatted.length === 4 && formatted.indexOf(':') === 1) formatted = '0' + formatted;
          let opt = Array.from(this.options).find(o => o.value === formatted);
          if (!opt) {
            opt = new Option(formatted, formatted, true, true);
            this.add(opt, this.options.length - 1);
          }
          this.value = formatted;
          ${onchange || ''};
        } else {
          if (inp !== null) alert('Định dạng giờ không hợp lệ. Vui lòng nhập dạng HH:mm (00:00 - 23:59).');
          this.value = cur;
        }
      } else {
        ${onchange || ''};
      }
    `.replace(/\\n\\s*/g, ' ').trim();

    return UiKit.select({
      id,
      label,
      value: val,
      options,
      icon,
      hint,
      required,
      onchange: changeHandler,
      style
    });
  },

  // 8. Tải và xem trước ảnh chuẩn hóa (Image Upload)
  imageUpload: ({ id, label = '', value = '', previewId = '', fileId = '', placeholder = 'Nhập URL hình ảnh hoặc tải ảnh lên từ máy', hint = '', required = false, defaultImg = '' } = {}) => {
    const prvId = previewId || (id + '_prv');
    const fId = fileId || (id + '_f');
    const val = value == null ? '' : String(value);
    const displayImg = val || defaultImg || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&auto=format&fit=crop&q=80';

    const controlHtml = `
      <div class="uikit-img-uploader">
        <div class="uikit-img-thumb-box">
          <img id="${prvId}" src="${imgSrc(displayImg)}" class="uikit-img-thumb" alt="Xem trước" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'60\' height=\'60\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23cbd5e1\' stroke-width=\'1.5\'><rect width=\'18\' height=\'18\' x=\'3\' y=\'3\' rx=\'2\'/><circle cx=\'9\' cy=\'9\' r=\'2\'/><path d=\'m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\'/></svg>'">
        </div>
        <div class="uikit-img-inputs">
          <input id="${id}" value="${esc(val)}" oninput="const p=$('#${prvId}');if(p)p.src=this.value.trim()||'${esc(defaultImg)}'" placeholder="${esc(placeholder)}" class="uikit-input">
          <div class="uikit-img-actions">
            <button type="button" class="uikit-btn uikit-btn-upload" onclick="$('#${fId}').click()"><i class="fa-solid fa-cloud-arrow-up"></i> Tải ảnh từ máy</button>
            <input id="${fId}" type="file" accept="image/png,image/jpeg,image/webp" style="display:none" onchange="hpPickLocalImg(this, '${id}', '${prvId}')">
            ${val ? `<button type="button" class="uikit-btn uikit-btn-clear" onclick="$('#${id}').value='';$('#${prvId}').src='${esc(defaultImg)}'"><i class="fa-solid fa-trash-can"></i> Xóa ảnh</button>` : ''}
          </div>
        </div>
      </div>
    `;
    return UiKit.field({ id, label, hint, required, controlHtml });
  },

  // 9. Alert / Notice Box
  alert: ({ type = 'info', icon = '', title = '', message = '', action = '' } = {}) => {
    const typeIcons = {
      info: 'fa-circle-info',
      success: 'fa-circle-check',
      warning: 'fa-triangle-exclamation',
      danger: 'fa-circle-xmark',
      sync: 'fa-arrows-rotate'
    };
    const ic = icon || typeIcons[type] || 'fa-circle-info';
    return `
      <div class="uikit-alert uikit-alert-${type}">
        <div class="uikit-alert-left">
          <span class="uikit-alert-icon"><i class="fa-solid ${ic}"></i></span>
          <div class="uikit-alert-text">
            ${title ? `<div class="uikit-alert-title">${esc(title)}</div>` : ''}
            <div class="uikit-alert-msg">${message}</div>
          </div>
        </div>
        ${action ? `<div class="uikit-alert-action">${action}</div>` : ''}
      </div>
    `;
  },

  // 10. Button chuẩn
  button: ({ text = '', icon = '', variant = 'primary', onclick = '', type = 'button', style = '', title = '' } = {}) => {
    return `
      <button type="${type}" class="uikit-btn uikit-btn-${variant}" ${onclick ? `onclick="${onclick}"` : ''} ${title ? `title="${esc(title)}"` : ''} ${style ? `style="${style}"` : ''}>
        ${icon ? `<i class="${icon}"></i>` : ''}
        ${text ? `<span>${esc(text)}</span>` : ''}
      </button>
    `;
  },

  // 11. Hộp soạn thảo văn bản (Editor Box)
  editorBox: ({ id, label = '', value = '', placeholder = '', rows = 3, icon = 'fa-solid fa-paragraph', hint = '', helpText = '', required = false } = {}) => {
    return UiKit.textarea({ id, label, value, placeholder, rows, icon, hint: hint || helpText, required });
  },

  // 12. Hộp kiểm tra chuẩn hóa (Checkbox)
  checkbox: ({ id, label = '', checked = false, onchange = '', hint = '', style = '' } = {}) => {
    return `
      <div class="uikit-field" style="margin:8px 0 12px;${style}">
        <label for="${id}" style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;font-weight:600;color:#3d332a">
          <input type="checkbox" id="${id}" ${checked ? 'checked' : ''} ${onchange ? `onchange="${onchange}"` : ''} class="uikit-checkbox" style="width:16px;height:16px;accent-color:#b8863b;cursor:pointer">
          <span>${esc(label)}</span>
        </label>
        ${hint ? `<div class="uikit-hint" style="margin-left:24px">${hint}</div>` : ''}
      </div>
    `;
  }
};


window.UiKit = UiKit;



/* ===== Trình chỉnh sửa nội dung Trang chủ (Visual Homepage Editor) ===== */

let hpActiveNav = 'home';



// Outside click: Đóng mọi dropdown khi click ra ngoài (không áp dụng trên mobile nav / toggle)
document.addEventListener('click', function(e) {
  // [FIX] Bỏ qua ngay lập tức nếu người dùng click vào bất kỳ ô nhập liệu, form hoặc modal nào
  if (e.target.closest('input, textarea, select, button, label, .uikit-input, [contenteditable], #modal, #dlg, #hp-editor-modal, aside, .box, form')) {
    return;
  }
  if (e.target.closest('.hp-menu-toggle') || e.target.closest('.hp-nav-links') || e.target.closest('.hp-nav-drawer-header')) {
    return;
  }
  if (!e.target.closest('.hp-nav-item-dropdown')) {
    hpCloseAllDropdowns();
  }
});



// Global click capture: bấm 1 lần chuyển ngay lập tức đến mục cần đến, không cần bấm lần 2
document.addEventListener('click', function(e) {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  if (a.hasAttribute('data-menu-cat')) {
    e.preventDefault();
    e.stopPropagation();
    const cat = a.getAttribute('data-menu-cat');
    hpNavToMenuCat(cat, e);
    return;
  }
  const hash = a.getAttribute('href');
  if (hash === '#full-menu') {
    e.preventDefault();
    e.stopPropagation();
    hpNavToFullMenu('all', e);
    return;
  }
  if (hash === '#about-us' || hash === '#about-page') {
    e.preventDefault();
    e.stopPropagation();
    hpNavToAboutUs(e);
    return;
  }
  if (hash === '#membership') {
    e.preventDefault();
    e.stopPropagation();
    hpNavToMembership(e);
    return;
  }
  if (hash === '#promotions') {
    e.preventDefault();
    e.stopPropagation();
    hpNavToPromotions(e);
    return;
  }
  if (hash === '#recruitment') {
    e.preventDefault();
    e.stopPropagation();
    hpNavToRecruitment(e);
    return;
  }
  if (!hash || hash === '#' || hash === '#login') return;
  const targetId = hash.replace(/^#/, '');
  if (['fullmenu', 'about', 'membership', 'promotions', 'recruitment'].includes(hpSubPage)) {
    e.preventDefault();
    e.stopPropagation();
    hpNavTo(targetId, e);
    return;
  }
  const sec = document.getElementById(targetId);
  if (sec) {
    e.preventDefault();
    e.stopPropagation();
    hpNavTo(targetId);
  }
}, true);



let hpEditorOpen = false;


let hpEditorTab = 'general';



const HP_DEFAULT_FEATURES_VI = [
  { title: 'Đầu bếp chuyên nghiệp', desc: 'Tinh hoa ẩm thực Việt' },
  { title: 'Nguyên liệu tươi sạch', desc: 'An toàn, chất lượng' },
  { title: 'Không gian sang trọng', desc: 'Ấm cúng, hiện đại' },
  { title: 'Dịch vụ tận tâm', desc: 'Luôn đặt khách hàng lên đầu' }
];


const HP_DEFAULT_FEATURES_EN = [
  { title: 'Master Chefs', desc: 'Essence of culinary craft' },
  { title: 'Fresh & Clean Ingredients', desc: 'Safe, premium quality daily' },
  { title: 'Cozy & Elegant Ambiance', desc: 'Warm and modern dining hall' },
  { title: 'Dedicated Hospitality', desc: 'Customer satisfaction always first' }
];



const HP_DEFAULT_SERVICES_VI = [
  {
    title: 'Thực đơn đa dạng',
    desc: 'Hương vị phong phú, đậm đà bản sắc Việt',
    img: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&auto=format&fit=crop&q=80',
    icon: 'fa-utensils',
    link: '#menu',
    linkText: 'Xem thực đơn'
  },
  {
    title: 'Không gian ấm cúng',
    desc: 'Sang trọng, phù hợp mọi dịp',
    img: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=600&auto=format&fit=crop&q=80',
    icon: 'fa-chair',
    link: '#booking',
    linkText: 'Đặt bàn ngay'
  },
  {
    title: 'Tiệc & Sự kiện',
    desc: 'Tổ chức chuyên nghiệp, đáng nhớ',
    img: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&auto=format&fit=crop&q=80',
    icon: 'fa-gift',
    link: '#contact',
    linkText: 'Liên hệ ngay'
  },
  {
    title: 'Giao hàng tận nơi',
    desc: 'Nhanh chóng, tiện lợi',
    img: 'https://images.unsplash.com/photo-1526367790999-0150786686a2?w=600&auto=format&fit=crop&q=80',
    icon: 'fa-motorcycle',
    link: '#menu',
    linkText: 'Đặt món ngay'
  }
];


const HP_DEFAULT_SERVICES_EN = [
  {
    title: 'Diverse Menu',
    desc: 'Rich flavors reflecting authentic Vietnamese identity',
    img: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&auto=format&fit=crop&q=80',
    icon: 'fa-utensils',
    link: '#menu',
    linkText: 'Explore Menu'
  },
  {
    title: 'Cozy Ambiance',
    desc: 'Elegant and perfect for every gathering',
    img: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=600&auto=format&fit=crop&q=80',
    icon: 'fa-chair',
    link: '#booking',
    linkText: 'Book a Table'
  },
  {
    title: 'Parties & Events',
    desc: 'Professional organization for memorable events',
    img: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&auto=format&fit=crop&q=80',
    icon: 'fa-gift',
    link: '#contact',
    linkText: 'Contact Us'
  },
  {
    title: 'Doorstep Delivery',
    desc: 'Fast, convenient, hot & fresh',
    img: 'https://images.unsplash.com/photo-1526367790999-0150786686a2?w=600&auto=format&fit=crop&q=80',
    icon: 'fa-motorcycle',
    link: '#menu',
    linkText: 'Order Now'
  }
];



const HP_DEFAULT_DISHES_VI = [
  {
    name: 'Phở Bò',
    price: '89.000đ',
    rating: '4.8',
    reviews: '1.2k đánh giá',
    img: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: 'Bún Chả',
    price: '79.000đ',
    rating: '4.8',
    reviews: '980 đánh giá',
    img: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: 'Cơm Tấm Sườn',
    price: '69.000đ',
    rating: '4.7',
    reviews: '760 đánh giá',
    img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: 'Bánh Xèo',
    price: '79.000đ',
    rating: '4.8',
    reviews: '820 đánh giá',
    img: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop&q=80'
  }
];


const HP_DEFAULT_DISHES_EN = [
  {
    name: 'Traditional Beef Pho',
    price: '89.000đ',
    rating: '4.8',
    reviews: '1.2k reviews',
    img: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: 'Hanoi Grilled Pork Noodles',
    price: '79.000đ',
    rating: '4.8',
    reviews: '980 reviews',
    img: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: 'Broken Rice with Grilled Pork',
    price: '69.000đ',
    rating: '4.7',
    reviews: '760 reviews',
    img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80'
  },
  {
    name: 'Crispy Vietnamese Crepe',
    price: '79.000đ',
    rating: '4.8',
    reviews: '820 reviews',
    img: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop&q=80'
  }
];




// =============================================================================
// SUBPAGES DATA: RECRUITMENT, PROMOTIONS, MEMBERSHIP (DEFAULT DATA & GETTERS)
// =============================================================================

const HP_DEFAULT_REC_PERKS = [
  {
    icon: "fa-solid fa-sack-dollar",
    title: "Thu Nhập Hấp Dẫn",
    desc: "Lương cứng cạnh tranh + Thưởng doanh thu + Phụ cấp ăn ca + 100% tiền Tip / Service charge."
  },
  {
    icon: "fa-solid fa-graduation-cap",
    title: "Đào Tạo Chuẩn 5 Sao",
    desc: "Học hỏi nghiệp vụ F&B bài bản, tiếng Anh giao tiếp chuyên ngành và kỹ năng chăm sóc khách hàng."
  },
  {
    icon: "fa-solid fa-stairs",
    title: "Lộ Trình Thăng Tiến",
    desc: "Đánh giá năng lực 6 tháng/lần, cơ hội thăng tiến lên Trưởng ca, Quản lý cơ sở và Bếp trưởng."
  },
  {
    icon: "fa-solid fa-umbrella-beach",
    title: "Phúc Lợi Toàn Diện",
    desc: "Tham gia đầy đủ BHXH/BHYT, nghỉ phép năm hưởng lương, thưởng Lễ Tết và du lịch hàng năm."
  }
];


const HP_DEFAULT_REC_PERKS_EN = [
  {
    icon: "fa-solid fa-sack-dollar",
    title: "Attractive Income",
    desc: "Competitive base salary + Revenue bonus + Meal allowance + 100% Tips / Service charge."
  },
  {
    icon: "fa-solid fa-graduation-cap",
    title: "5-Star F&B Training",
    desc: "Professional F&B operations training, industry English communication, and customer care skills."
  },
  {
    icon: "fa-solid fa-stairs",
    title: "Clear Career Path",
    desc: "Performance reviews every 6 months, with opportunities to advance to Shift Leader, Branch Manager, and Head Chef."
  },
  {
    icon: "fa-solid fa-umbrella-beach",
    title: "Comprehensive Benefits",
    desc: "Full social & health insurance, paid annual leave, holiday bonuses, and annual company trips."
  }
];



const HP_DEFAULT_REC_JOBS = [
  {
    id: "job1",
    title: "Nhân Viên Phục Vụ Bàn",
    dept: "Bộ phận Dịch vụ",
    type: "Full-time / Part-time",
    salary: "7.000.000đ - 10.000.000đ / tháng (hoặc 28k - 35k/h)",
    reqs: "Nhanh nhẹn, trung thực, giao tiếp niềm nở. Được đào tạo bài bản từ đầu, không yêu cầu kinh nghiệm."
  },
  {
    id: "job2",
    title: "Nhân Viên Thu Ngân",
    dept: "Bộ phận Kế toán - Thu ngân",
    type: "Full-time / Part-time",
    salary: "7.500.000đ - 9.500.000đ / tháng",
    reqs: "Cẩn thận, trung thực, thành thạo máy tính cơ bản. Có thưởng doanh số và phụ cấp ăn ca."
  },
  {
    id: "job3",
    title: "Nhân Viên Pha Chế / Bartender",
    dept: "Quầy Bar - Đồ uống",
    type: "Full-time",
    salary: "8.500.000đ - 12.000.000đ / tháng",
    reqs: "Có kiến thức pha chế trà, cà phê truyền thống & mocktail. Sạch sẽ, thẩm mỹ cao."
  },
  {
    id: "job4",
    title: "Đầu Bếp / Phụ Bếp Món Việt",
    dept: "Bếp nóng - Bếp truyền thống",
    type: "Full-time",
    salary: "9.000.000đ - 15.000.000đ / tháng",
    reqs: "Nắm vững kỹ thuật chế biến món Việt truyền thống, tuân thủ nghiêm ngặt vệ sinh an toàn thực phẩm."
  },
  {
    id: "job5",
    title: "Quản Lý Ca / Giám Sát Nhà Hàng",
    dept: "Ban Quản trị Cơ sở",
    type: "Full-time",
    salary: "14.000.000đ - 20.000.000đ / tháng + Thưởng KPI",
    reqs: "Tối thiểu 1 năm kinh nghiệm quản lý nhà hàng F&B. Kỹ năng lãnh đạo đội ngũ và giải quyết khiếu nại tốt."
  }
];


const HP_DEFAULT_REC_JOBS_EN = [
  {
    id: "job1",
    title: "Waiter / Waitress",
    dept: "Service Department",
    type: "Full-time / Part-time",
    salary: "7,000,000 – 10,000,000 VND / month (or 28k – 35k/hr)",
    reqs: "Agile, honest, friendly communicator. Full training provided — no prior experience required."
  },
  {
    id: "job2",
    title: "Cashier",
    dept: "Accounting & Cashier",
    type: "Full-time / Part-time",
    salary: "7,500,000 – 9,500,000 VND / month",
    reqs: "Detail-oriented, trustworthy, basic computer skills. Sales bonus and meal allowance included."
  },
  {
    id: "job3",
    title: "Bartender / Mixologist",
    dept: "Bar & Beverages",
    type: "Full-time",
    salary: "8,500,000 – 12,000,000 VND / month",
    reqs: "Knowledge of traditional tea, Vietnamese coffee & mocktail preparation. High standards of cleanliness and aesthetics."
  },
  {
    id: "job4",
    title: "Chef / Sous Chef – Vietnamese Cuisine",
    dept: "Hot Kitchen – Traditional Cuisine",
    type: "Full-time",
    salary: "9,000,000 – 15,000,000 VND / month",
    reqs: "Proficient in traditional Vietnamese cooking techniques. Strict adherence to food safety and hygiene standards."
  },
  {
    id: "job5",
    title: "Shift Manager / Restaurant Supervisor",
    dept: "Branch Management",
    type: "Full-time",
    salary: "14,000,000 – 20,000,000 VND / month + KPI Bonus",
    reqs: "Minimum 1 year F&B management experience. Strong team leadership and complaint resolution skills."
  }
];



const HP_DEFAULT_PROMOS = [
  {
    id: "p1",
    cat: "ongoing happyhour",
    badge: "GIẢM 20%",
    title: "Đại Tiệc Mùa Lễ Hội - Giảm 20% Toàn Thực Đơn",
    desc: "Áp dụng cho khách đặt bàn trước qua website vào khung giờ vàng (11:00 - 13:30 & 18:00 - 20:30). Thưởng thức trọn vẹn ẩm thực truyền thống với giá ưu đãi.",
    code: "LEHOI20",
    img: "https://images.unsplash.com/photo-1544025162-d76694265947?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "p2",
    cat: "ongoing party",
    badge: "TẶNG MÓN SIGNATURE",
    title: "Tiệc Đoàn Viên - Tặng 1 Suất Cho Nhóm Từ 6 Khách",
    desc: "Tặng ngay 01 đĩa Nem rán đặc biệt hoặc 01 nồi Lẩu nấm thanh ngọt khi đặt bàn họp mặt gia đình, tiệc bạn bè từ 6 người lớn trở lên.",
    code: "DOANVIEN6",
    img: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "p3",
    cat: "birthday member",
    badge: "SINH NHẬT VÀNG",
    title: "Ưu Đãi Sinh Nhật - Tặng Bánh Kem & Giảm 15%",
    desc: "Nhà hàng chuẩn bị bánh kem trang trí theo tên và giảm 15% tổng hóa đơn cho thực khách tổ chức sinh nhật tại quán trong tuần sinh nhật.",
    code: "HPBD15",
    img: "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "p4",
    cat: "happyhour ongoing",
    badge: "HAPPY HOUR",
    title: "Giờ Vàng Trà Chiều - Mua 2 Tặng 1 Toàn Bộ Đồ Uống",
    desc: "Khung giờ thư giãn từ 14:00 - 17:00 các ngày từ Thứ 2 đến Thứ 6. Thưởng thức Cà phê sữa Phin, Trà sen long nhãn cùng bạn bè và đồng nghiệp.",
    code: "HAPPYHOUR",
    img: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "p5",
    cat: "member ongoing",
    badge: "KHÁCH MỚI",
    title: "Chào Bạn Mới - Tặng Voucher 100.000đ Lần Đầu Đặt Bàn",
    desc: "Dành riêng cho thực khách lần đầu trải nghiệm ẩm thực tại Hương Vị Việt. Nhập mã khi đặt bàn để nhận ngay ưu đãi khấu trừ trực tiếp.",
    code: "WELCOME100",
    img: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "p6",
    cat: "party",
    badge: "MIỄN PHÍ PHÒNG VIP",
    title: "Tiệc Doanh Nghiệp & Hội Thảo - Miễn Phí Phòng VIP",
    desc: "Đoàn khách công ty từ 12 người được miễn phí 100% chi phí sử dụng phòng tiệc VIP riêng biệt với đầy đủ âm thanh, màn hình chiếu sang trọng.",
    code: "BIZVIP",
    img: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=700&auto=format&fit=crop&q=80"
  }
];



const HP_DEFAULT_PROMOS_EN = [
  {
    id: "p1",
    cat: "ongoing happyhour",
    badge: "20% OFF",
    title: "Holiday Feast – 20% Off Entire Menu",
    desc: "Applicable for guests booking in advance via website during happy hours (11:00 - 13:30 & 18:00 - 20:30). Enjoy traditional culinary delights at preferential prices.",
    code: "LEHOI20",
    img: "https://images.unsplash.com/photo-1544025162-d76694265947?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "p2",
    cat: "ongoing party",
    badge: "FREE SIGNATURE DISH",
    title: "Reunion Gathering – Free Dish For Groups From 6",
    desc: "Receive a complimentary plate of Special Crispy Spring Rolls or a naturally sweet Mushroom Hotpot when booking for family gatherings or friend parties of 6 adults or more.",
    code: "DOANVIEN6",
    img: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "p3",
    cat: "birthday member",
    badge: "GOLDEN BIRTHDAY",
    title: "Birthday Special – Complimentary Cake & 15% Off",
    desc: "We prepare a personalized birthday cake and offer 15% off the total bill for guests celebrating their birthday at the restaurant during their birthday week.",
    code: "HPBD15",
    img: "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "p4",
    cat: "happyhour ongoing",
    badge: "HAPPY HOUR",
    title: "Afternoon Tea Happy Hour – Buy 2 Get 1 Free All Drinks",
    desc: "Relaxing hours from 14:00 - 17:00, Monday through Friday. Enjoy Phin Milk Coffee, Longan Lotus Seed Tea with friends and colleagues.",
    code: "HAPPYHOUR",
    img: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "p5",
    cat: "member ongoing",
    badge: "NEW GUEST",
    title: "Welcome New Friend – 100,000 VND First Booking Voucher",
    desc: "Exclusively for guests experiencing Huong Vi Viet for the first time. Enter code when booking table to receive an instant direct deduction.",
    code: "WELCOME100",
    img: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=700&auto=format&fit=crop&q=80"
  },
  {
    id: "p6",
    cat: "party",
    badge: "FREE VIP ROOM",
    title: "Corporate Banquets & Seminars – Free VIP Private Room",
    desc: "Corporate groups of 12 or more enjoy 100% complimentary private VIP banquet room rental equipped with premium sound systems and projector screens.",
    code: "BIZVIP",
    img: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=700&auto=format&fit=crop&q=80"
  }
];



const HP_DEFAULT_MEM_PERKS = [
  {
    icon: "fa-solid fa-user-xmark",
    title: "1. Không Cần Đăng Nhập",
    desc: "Khách hàng thoải mái xem trọn vẹn bảng ưu đãi, chính sách hạng thẻ và quyền lợi mà không cần đăng ký tài khoản hay ghi nhớ mật khẩu."
  },
  {
    icon: "fa-solid fa-calendar-plus",
    title: "2. Tự Động Gắn Hồ Sơ",
    desc: "Khách chỉ cần đặt bàn trực tiếp trên website bằng SĐT -> Hệ thống tự động tạo hồ sơ thành viên ngầm gắn với SĐT đó và tự cộng điểm sau khi ăn xong."
  },
  {
    icon: "fa-solid fa-receipt",
    title: "3. Giảm Giá Tại Thu Ngân",
    desc: "Khi thanh toán tại nhà hàng, khách chỉ cần đọc SĐT là nhân viên thu ngân tự động áp dụng mức giảm giá theo hạng thẻ và tích lũy điểm thưởng."
  }
];


const HP_DEFAULT_MEM_PERKS_EN = [
  {
    icon: "fa-solid fa-user-xmark",
    title: "1. No Login Required",
    desc: "Browse our entire rewards catalogue, tier policies and privileges freely without creating accounts or memorizing passwords."
  },
  {
    icon: "fa-solid fa-calendar-plus",
    title: "2. Auto-Linked Profile",
    desc: "Simply book a table on our website using your Phone Number -> The system automatically links a background member profile and accrues points after your meal."
  },
  {
    icon: "fa-solid fa-receipt",
    title: "3. Direct Discounts at Checkout",
    desc: "When paying at the restaurant, just quote your Phone Number for instant tier discounts and automatic reward points accrual."
  }
];



const HP_DEFAULT_MEM_TIERS = [
  {
    id: "tier1",
    name: "Thành Viên Mới",
    spend: "Chi tiêu từ 0đ",
    badge: "Tích 3% điểm",
    icon: "fa-solid fa-user",
    iconBg: "#f8fafc",
    iconColor: "#475569",
    highlight: false,
    perks: [
      "Kích hoạt tự động khi đặt bàn qua SĐT",
      "Tích lũy 3% giá trị hóa đơn thành điểm",
      "Voucher chào mừng 50.000đ lần đầu",
      "Ưu đãi giảm 5% trong tuần sinh nhật"
    ]
  },
  {
    id: "tier2",
    name: "Hạng Bạc",
    spend: "Tổng chi tiêu từ 3.000.000đ",
    badge: "Giảm 5% + Tích 5%",
    icon: "fa-solid fa-medal",
    iconBg: "#f1f5f9",
    iconColor: "#64748b",
    highlight: false,
    perks: [
      "Giảm ngay 5% trực tiếp khi đọc SĐT",
      "Tích lũy 5% điểm thưởng trên mọi đơn",
      "Tặng 01 món tráng miệng Signature khi đặt trước",
      "Ưu tiên sắp xếp bàn đẹp vào cuối tuần"
    ]
  },
  {
    id: "tier3",
    name: "Hạng Vàng",
    spend: "Tổng chi tiêu từ 10.000.000đ",
    badge: "Giảm 10% + Tích 8%",
    icon: "fa-solid fa-crown",
    iconBg: "#fef3c7",
    iconColor: "#d97706",
    highlight: true,
    perks: [
      "Giảm ngay 10% trực tiếp khi đọc SĐT",
      "Tích lũy 8% điểm thưởng mọi hóa đơn",
      "Tặng bánh sinh nhật hoặc chai vang thượng hạng",
      "Ưu tiên giữ bàn đẹp & phòng tiệc VIP",
      "Miễn phí 100% phí dịch vụ vào dịp Lễ, Tết"
    ]
  },
  {
    id: "tier4",
    name: "Kim Cương",
    spend: "Tổng chi tiêu từ 25.000.000đ",
    badge: "Giảm 15% + Tích 10%",
    icon: "fa-solid fa-gem",
    iconBg: "#e0f2fe",
    iconColor: "#0284c7",
    highlight: false,
    perks: [
      "Giảm ngay 15% trực tiếp khi đọc SĐT",
      "Tích lũy 10% điểm thưởng tối đa",
      "Miễn phí 100% phòng VIP riêng biệt",
      "Bếp trưởng thiết kế thực đơn tiệc riêng",
      "Hotline trợ lý đặt bàn ưu tiên 24/7"
    ]
  }
];


const HP_DEFAULT_MEM_TIERS_EN = [
  {
    id: "tier1",
    name: "New Member",
    spend: "Spending from 0 VND",
    badge: "Earn 3% points",
    icon: "fa-solid fa-user",
    iconBg: "#f8fafc",
    iconColor: "#475569",
    highlight: false,
    perks: [
      "Automatically activated when booking via Phone Number",
      "Accumulate 3% of bill value into reward points",
      "50,000 VND welcome voucher for first visit",
      "5% birthday discount throughout birthday week"
    ]
  },
  {
    id: "tier2",
    name: "Silver Member",
    spend: "Total spending from 3,000,000 VND",
    badge: "5% off + Earn 5%",
    icon: "fa-solid fa-medal",
    iconBg: "#f1f5f9",
    iconColor: "#64748b",
    highlight: false,
    perks: [
      "Instant 5% discount when quoting Phone Number",
      "Accumulate 5% reward points on every order",
      "Complimentary Signature dessert with prior booking",
      "Priority prime table seating on weekends"
    ]
  },
  {
    id: "tier3",
    name: "Gold Member",
    spend: "Total spending from 10,000,000 VND",
    badge: "10% off + Earn 8%",
    icon: "fa-solid fa-crown",
    iconBg: "#fef3c7",
    iconColor: "#d97706",
    highlight: true,
    perks: [
      "Instant 10% discount when quoting Phone Number",
      "Accumulate 8% reward points on all bills",
      "Complimentary birthday cake or premium wine bottle",
      "Priority reservations & VIP private banquet rooms",
      "100% service fee waived during Holidays & Festivals"
    ]
  },
  {
    id: "tier4",
    name: "Diamond Member",
    spend: "Total spending from 25,000,000 VND",
    badge: "15% off + Earn 10%",
    icon: "fa-solid fa-gem",
    iconBg: "#e0f2fe",
    iconColor: "#0284c7",
    highlight: false,
    perks: [
      "Instant 15% discount when quoting Phone Number",
      "Maximum 10% reward points accumulation",
      "100% complimentary private VIP room usage",
      "Customized banquet menu crafted by Head Chef",
      "Dedicated 24/7 priority concierge booking hotline"
    ]
  }
];



const HP_DEFAULT_MEM_FAQS = [
  {
    q: "1. Tôi có cần nhớ mật khẩu hay tải thêm ứng dụng không?",
    a: "Hoàn toàn không! Với mô hình Hybrid, Số Điện Thoại chính là mã định danh duy nhất của bạn. Không cần mật khẩu, không cần tải app, chỉ cần đọc SĐT cho thu ngân hoặc nhập khi đặt bàn trên website."
  },
  {
    q: "2. Làm sao để tôi biết mình đã tích lũy được bao nhiêu điểm?",
    a: "Quý khách có thể nhập SĐT vào ô tra cứu ở đầu trang này để xem ngay thứ hạng thẻ và số điểm tích lũy, hoặc hỏi trực tiếp nhân viên thu ngân khi thanh toán hóa đơn."
  },
  {
    q: "3. Tôi có thể dùng chung SĐT cho cả gia đình hoặc công ty không?",
    a: "Rất khuyến khích! Cả gia đình hoặc nhóm bạn có thể dùng chung một Số Điện Thoại để dồn chi tiêu, giúp nhanh chóng thăng hạng thẻ Vàng và Kim Cương để nhận mức giảm giá 10% - 15%."
  }
];


const HP_DEFAULT_MEM_FAQS_EN = [
  {
    q: "1. Do I need to remember a password or install an app?",
    a: "Not at all! Under our Hybrid model, your Phone Number is your sole identifier. No passwords, no app downloads required — simply quote your phone number to cashiers or enter it when booking online."
  },
  {
    q: "2. How can I check how many points I have accumulated?",
    a: "You can enter your Phone Number into the lookup box at the top of this page to view your tier status and accumulated points instantly, or ask our cashier directly when paying your bill."
  },
  {
    q: "3. Can I share one Phone Number across my entire family or company?",
    a: "Highly recommended! Family members or corporate teams can pool spending under a single Phone Number, accelerating upgrades to Gold and Diamond tiers for generous 10% - 15% discounts."
  }
];



// Temporary in-memory state for dynamic lists in Editor
let hpEdTemp = {
  promos: null,
  jobs: null,
  faqs: null
};



function ensureHpEditorModal(refresh = false) {
  let modal = document.getElementById('hp-editor-modal');
  if (!modal) {
    initHpEdTemp();
    document.body.insertAdjacentHTML('beforeend', getHpEditorModalHtml());
    modal = document.getElementById('hp-editor-modal');
  } else if (refresh) {
    initHpEdTemp();
    const cont = document.getElementById('hp-ed-tab-content');
    if (cont) cont.innerHTML = renderHpEditorTabPanes();
    document.querySelectorAll('.hp-ed-tab-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.tab === hpEditorTab);
    });
  }
  return modal;
}



function openHpEditor(tab = 'general') {
  if (!me || !can('admin', 'manager')) {
    fillLogin('admin', '');
    openLoginModal();
    toast('Vui lòng đăng nhập quyền Quản trị / Admin để chỉnh sửa nội dung trang chủ', 'warn', 6000);
    return;
  }
  hpEditorTab = tab;
  hpEditorOpen = true;
  const modal = ensureHpEditorModal(true);
  if (modal) {
    modal.classList.add('on');
    switchHpEditorTab(tab);
  }
}



function closeHpEditor() {
  hpEditorOpen = false;
  const modal = document.getElementById('hp-editor-modal');
  if (modal) {
    modal.classList.remove('on');
  }
}



function resetHpEditorLogo() {
  S.cfg.logo = '';
  save();
  render();
  const cont = document.getElementById('hp-ed-tab-content');
  if (cont && typeof renderHpEditorTabPanes === 'function') cont.innerHTML = renderHpEditorTabPanes();
  toast('Đã khôi phục biểu tượng hoa sen mặc định.', 'ok');
}



function editRestaurantInfoFromModal() {
  closeHpEditor();
  page = 'set';
  render();
  setTimeout(() => {
    const box = document.getElementById('sec-restaurant-info');
    if (box) {
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const nameInp = document.getElementById('cn');
      if (nameInp) {
        nameInp.focus();
        nameInp.style.transition = 'all .3s';
        nameInp.style.boxShadow = '0 0 0 4px rgba(2, 132, 199, 0.4)';
        nameInp.style.borderColor = '#0284c7';
        setTimeout(() => {
          nameInp.style.boxShadow = '';
          nameInp.style.borderColor = '';
        }, 2000);
      }
    }
  }, 100);
}



function switchHpEditorTab(tab) {
  hpEditorTab = tab;
  const panes = document.querySelectorAll('.hp-ed-tab-pane');
  if (panes && panes.length) {
    panes.forEach(p => {
      p.style.display = p.id === 'hp-ed-tab-' + tab ? 'block' : 'none';
    });
  } else {
    const cont = document.getElementById('hp-ed-tab-content');
    if (cont) cont.innerHTML = renderHpEditorTabPanes();
  }
  document.querySelectorAll('.hp-ed-tab-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });
}



function saveHpEditor() {
  const v = id => {
    const el = document.getElementById(id);
    return el ? el.value.trim() : null;
  };

  // General (Homepage specific)
  if (v('hp_ed_slogan') !== null) S.cfg.slogan = v('hp_ed_slogan') || 'Tinh Hoa Ẩm Thực Việt';
  if (v('hp_ed_footerBio') !== null) S.cfg.hpFooterBio = v('hp_ed_footerBio');

  // Features
  const newFeats = [];
  for (let i = 0; i < 4; i++) {
    const t = v('hp_ed_feat_t_' + i);
    const d = v('hp_ed_feat_d_' + i);
    if (t !== null && d !== null) {
      newFeats.push({ title: t, desc: d });
    }
  }
  if (newFeats.length === 4) S.cfg.hpFeatures = newFeats;

  // About
  if (v('hp_ed_about_badge') !== null) S.cfg.hpAboutBadge = v('hp_ed_about_badge');
  if (v('hp_ed_about_btn') !== null) S.cfg.hpAboutBtnText = v('hp_ed_about_btn');
  if (v('hp_ed_about_title') !== null) S.cfg.hpAboutTitle = v('hp_ed_about_title');
  if (v('hp_ed_about_desc') !== null) {
    const d = v('hp_ed_about_desc');
    S.cfg.desc = d;
    S.cfg.heroDesc = d;
    S.cfg.storyDesc = d;
  }
  if (v('hp_ed_about_img') !== null) S.cfg.hpAboutImg = v('hp_ed_about_img');
  if (v('hp_ed_about_hero_bg') !== null) S.cfg.hpAboutHeroBg = v('hp_ed_about_hero_bg');

  // Services
  if (v('hp_ed_serv_sub') !== null) S.cfg.hpServicesSub = v('hp_ed_serv_sub');
  if (v('hp_ed_serv_title') !== null) S.cfg.hpServicesTitle = v('hp_ed_serv_title');
  const newServs = [];
  const curServs = getHpServices(true);
  for (let i = 0; i < 4; i++) {
    const t = v('hp_ed_s_title_' + i);
    const d = v('hp_ed_s_desc_' + i);
    const b = v('hp_ed_s_btn_' + i);
    const img = v('hp_ed_s_img_' + i);
    if (t !== null && d !== null) {
      newServs.push({
        title: t,
        desc: d,
        linkText: b || curServs[i].linkText,
        link: curServs[i].link,
        icon: curServs[i].icon,
        img: img || curServs[i].img
      });
    }
  }
  if (newServs.length === 4) S.cfg.hpServices = newServs;

  // Dishes
  if (v('hp_ed_dish_badge') !== null) S.cfg.hpDishesBadge = v('hp_ed_dish_badge');
  if (v('hp_ed_dish_title') !== null) S.cfg.hpDishesTitle = v('hp_ed_dish_title');
  if (v('hp_ed_menu_hero_bg') !== null) S.cfg.hpMenuHeroBg = v('hp_ed_menu_hero_bg');
  const newDishes = [];
  const curDishes = getHpDishes(true);
  for (let i = 0; i < 4; i++) {
    const n = v('hp_ed_d_name_' + i);
    const p = v('hp_ed_d_price_' + i);
    const r = v('hp_ed_d_rate_' + i);
    const rev = v('hp_ed_d_rev_' + i);
    const img = v('hp_ed_d_img_' + i);
    if (n !== null && p !== null) {
      newDishes.push({
        name: n,
        price: p,
        rating: r || '4.8',
        reviews: rev || '1k đánh giá',
        img: img || curDishes[i].img
      });
    }
  }
  if (newDishes.length === 4) S.cfg.hpDishes = newDishes;

  // Membership, Promotions, Recruitment subpages
  // TAB PROMOTIONS
  if (v('hp_ed_promo_badge') !== null) S.cfg.hpPromoBadge = v('hp_ed_promo_badge');
  if (v('hp_ed_promo_title') !== null) S.cfg.hpPromoTitle = v('hp_ed_promo_title');
  if (v('hp_ed_promo_desc') !== null) S.cfg.hpPromoDesc = v('hp_ed_promo_desc');
  const currentPromos = readCurrentPromosFromForm();
  if (currentPromos && currentPromos.length) {
    S.cfg.hpPromos = currentPromos;
  }

  // TAB RECRUITMENT
  if (v('hp_ed_rec_badge') !== null) S.cfg.hpRecBadge = v('hp_ed_rec_badge');
  if (v('hp_ed_rec_title') !== null) S.cfg.hpRecTitle = v('hp_ed_rec_title');
  if (v('hp_ed_rec_desc') !== null) S.cfg.hpRecDesc = v('hp_ed_rec_desc');
  if (v('hp_ed_rec_phone') !== null) S.cfg.hpRecPhone = v('hp_ed_rec_phone');
  if (v('hp_ed_rec_email') !== null) S.cfg.hpRecEmail = v('hp_ed_rec_email');
  if (v('hp_ed_rec_perks_badge') !== null) S.cfg.hpRecPerksBadge = v('hp_ed_rec_perks_badge');
  if (v('hp_ed_rec_perks_title') !== null) S.cfg.hpRecPerksTitle = v('hp_ed_rec_perks_title');
  if (v('hp_ed_rec_perks_desc') !== null) S.cfg.hpRecPerksDesc = v('hp_ed_rec_perks_desc');
  if (v('hp_ed_rec_jobs_badge') !== null) S.cfg.hpRecJobsBadge = v('hp_ed_rec_jobs_badge');
  if (v('hp_ed_rec_jobs_title') !== null) S.cfg.hpRecJobsTitle = v('hp_ed_rec_jobs_title');
  const newRecPerks = [];
  const curRecPerks = getHpRecPerks(true);
  for (let i = 0; i < 4; i++) {
    const t = v('hp_ed_rec_pk_title_' + i);
    const d = v('hp_ed_rec_pk_desc_' + i);
    const ic = v('hp_ed_rec_pk_icon_' + i);
    if (t !== null && d !== null) {
      newRecPerks.push({
        title: t,
        desc: d,
        icon: ic || (curRecPerks[i] ? curRecPerks[i].icon : 'fa-solid fa-heart')
      });
    }
  }
  if (newRecPerks.length === 4) S.cfg.hpRecPerks = newRecPerks;
  const currentJobs = readCurrentJobsFromForm();
  if (currentJobs && currentJobs.length) {
    S.cfg.hpRecJobs = currentJobs;
  }

  // TAB MEMBERSHIP
  if (v('hp_ed_mem_badge') !== null) S.cfg.hpMemBadge = v('hp_ed_mem_badge');
  if (v('hp_ed_mem_title') !== null) S.cfg.hpMemTitle = v('hp_ed_mem_title');
  if (v('hp_ed_mem_desc') !== null) S.cfg.hpMemDesc = v('hp_ed_mem_desc');
  if (v('hp_ed_mem_perks_badge') !== null) S.cfg.hpMemPerksBadge = v('hp_ed_mem_perks_badge');
  if (v('hp_ed_mem_perks_title') !== null) S.cfg.hpMemPerksTitle = v('hp_ed_mem_perks_title');
  if (v('hp_ed_mem_perks_desc') !== null) S.cfg.hpMemPerksDesc = v('hp_ed_mem_perks_desc');
  if (v('hp_ed_mem_tiers_badge') !== null) S.cfg.hpMemTiersBadge = v('hp_ed_mem_tiers_badge');
  if (v('hp_ed_mem_tiers_title') !== null) S.cfg.hpMemTiersTitle = v('hp_ed_mem_tiers_title');
  if (v('hp_ed_mem_tiers_desc') !== null) S.cfg.hpMemTiersDesc = v('hp_ed_mem_tiers_desc');
  if (v('hp_ed_mem_faq_title') !== null) S.cfg.hpMemFaqTitle = v('hp_ed_mem_faq_title');
  if (v('hp_ed_mem_faq_desc') !== null) S.cfg.hpMemFaqDesc = v('hp_ed_mem_faq_desc');
  const newMemPerks = [];
  const curMemPerks = getHpMemPerks(true);
  for (let i = 0; i < 3; i++) {
    const t = v('hp_ed_mem_pk_title_' + i);
    const d = v('hp_ed_mem_pk_desc_' + i);
    const ic = v('hp_ed_mem_pk_icon_' + i);
    if (t !== null && d !== null) {
      newMemPerks.push({
        title: t,
        desc: d,
        icon: ic || (curMemPerks[i] ? curMemPerks[i].icon : 'fa-solid fa-star')
      });
    }
  }
  if (newMemPerks.length === 3) S.cfg.hpMemPerks = newMemPerks;
  const newTiers = [];
  const curTiers = getHpMemTiers(true);
  for (let i = 0; i < 4; i++) {
    const name = v('hp_ed_mem_tier_name_' + i);
    const spend = v('hp_ed_mem_tier_spend_' + i);
    const badge = v('hp_ed_mem_tier_badge_' + i);
    const perksRaw = v('hp_ed_mem_tier_perks_' + i);
    const hlEl = document.getElementById('hp_ed_mem_tier_hl_' + i);
    if (name !== null && spend !== null) {
      const curT = curTiers[i] || {};
      newTiers.push({
        id: curT.id || ('tier' + (i + 1)),
        name: name,
        spend: spend,
        badge: badge || curT.badge,
        icon: curT.icon || 'fa-solid fa-crown',
        iconBg: curT.iconBg || '#fcf6eb',
        iconColor: curT.iconColor || '#cd7f32',
        highlight: hlEl ? hlEl.checked : !!curT.highlight,
        perks: perksRaw ? perksRaw.split('\n').map(s => s.trim()).filter(Boolean) : (curT.perks || [])
      });
    }
  }
  if (newTiers.length === 4) S.cfg.hpMemTiers = newTiers;
  const currentFaqs = readCurrentFaqsFromForm();
  if (currentFaqs && currentFaqs.length) {
    S.cfg.hpMemFaqs = currentFaqs;
  }

  // Booking
  if (v('hp_ed_bk_badge') !== null) S.cfg.hpBookingBadge = v('hp_ed_bk_badge');
  if (v('hp_ed_bk_btn') !== null) S.cfg.hpBookingBtnText = v('hp_ed_bk_btn');
  if (v('hp_ed_bk_title') !== null) S.cfg.hpBookingTitle = v('hp_ed_bk_title');
  if (v('hp_ed_bk_desc') !== null) S.cfg.hpBookingDesc = v('hp_ed_bk_desc');
  if (v('hp_ed_bk_img') !== null) S.cfg.hpBookingImg = v('hp_ed_bk_img');

  // Social
  if (v('hp_ed_soc_fb') !== null) S.cfg.socialFb = v('hp_ed_soc_fb');
  if (v('hp_ed_soc_zalo') !== null) S.cfg.socialZalo = v('hp_ed_soc_zalo');
  if (v('hp_ed_soc_yt') !== null) S.cfg.socialYoutube = v('hp_ed_soc_yt');
  if (v('hp_ed_soc_tt') !== null) S.cfg.socialTiktok = v('hp_ed_soc_tt');
  if (v('hp_ed_copyright') !== null) S.cfg.hpCopyright = v('hp_ed_copyright');

  save();
  hpEditorOpen = false;
  const modal = document.getElementById('hp-editor-modal');
  if (modal) modal.classList.remove('on');
  render();
  toast('Đã lưu và cập nhật toàn bộ thông tin Trang chủ thành công!', 'ok');
}



function resetHpCfg() {
  if (!confirm('Khôi phục toàn bộ nội dung Trang chủ về mẫu thiết kế chuẩn ban đầu?')) return;
  delete S.cfg.hpFeatures;
  delete S.cfg.hpServices;
  delete S.cfg.hpDishes;
  delete S.cfg.hpAboutBadge;
  delete S.cfg.hpAboutTitle;
  delete S.cfg.hpAboutImg;
  delete S.cfg.hpAboutBtnText;
  delete S.cfg.hpServicesSub;
  delete S.cfg.hpPromoBadge;
  delete S.cfg.hpPromoTitle;
  delete S.cfg.hpPromoDesc;
  delete S.cfg.hpPromos;
  delete S.cfg.hpRecBadge;
  delete S.cfg.hpRecTitle;
  delete S.cfg.hpRecDesc;
  delete S.cfg.hpRecPhone;
  delete S.cfg.hpRecEmail;
  delete S.cfg.hpRecPerksBadge;
  delete S.cfg.hpRecPerksTitle;
  delete S.cfg.hpRecPerksDesc;
  delete S.cfg.hpRecPerks;
  delete S.cfg.hpRecJobsBadge;
  delete S.cfg.hpRecJobsTitle;
  delete S.cfg.hpRecJobs;
  delete S.cfg.hpMemBadge;
  delete S.cfg.hpMemTitle;
  delete S.cfg.hpMemDesc;
  delete S.cfg.hpMemPerksBadge;
  delete S.cfg.hpMemPerksTitle;
  delete S.cfg.hpMemPerksDesc;
  delete S.cfg.hpMemPerks;
  delete S.cfg.hpMemTiersBadge;
  delete S.cfg.hpMemTiersTitle;
  delete S.cfg.hpMemTiersDesc;
  delete S.cfg.hpMemTiers;
  delete S.cfg.hpMemFaqTitle;
  delete S.cfg.hpMemFaqDesc;
  delete S.cfg.hpMemFaqs;
  delete S.cfg.hpServicesTitle;
  delete S.cfg.hpDishesBadge;
  delete S.cfg.hpDishesTitle;
  delete S.cfg.hpBookingBadge;
  delete S.cfg.hpBookingTitle;
  delete S.cfg.hpBookingDesc;
  delete S.cfg.hpBookingImg;
  delete S.cfg.hpBookingBtnText;
  delete S.cfg.hpFooterBio;
  delete S.cfg.hpCopyright;
  save();
  hpEditorOpen = false;
  const m = document.getElementById('hp-editor-modal');
  if (m) m.classList.remove('on');
  render();
  toast('Đã khôi phục nội dung trang chủ về mặc định.', 'ok');
}



function openHpEditModal(){
  page = 'set';
  render();
}



function openLoginModal(){
  loginModalOpen = true;
  hpNavOpen = false;
  document.body.classList.remove('hp-menu-opened');
  render();
  setTimeout(()=>{
    const u = document.getElementById('u');
    if (u) u.focus();
  }, 100);
}



function closeLoginModal(){
  loginModalOpen = false;
  if (location.hash === '#login'){
    try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){}
  }
  render();
}



/* ===== Quản lý & Trình chiếu Banner Slide (Slick Slider Infinite Loop) ===== */
let hpSliderIdx = 0;


let hpVisualIdx = 1;


let hpSliderTimer = null;


let hpTransitionTimer = null;


let hpIsTransitioning = false;


let hpSliderPaused = false;


let tmpBannerImg = '';



const HP_EN_BANNERS = {
  'bn_1': {
    tag: '— Huong Vi Viet —',
    title: 'Essence of\nVietnamese Cuisine',
    sub: 'Discover authentic traditional flavors in an elegant, cozy, and contemporary setting.'
  },
  'bn_2': {
    tag: '— Huong Vi Viet —',
    title: 'Cozy & Refined\nAmbiance',
    sub: 'The ideal destination for family gatherings, romantic dates, and corporate dining.'
  },
  'bn_3': {
    tag: '— Huong Vi Viet —',
    title: 'Exquisite\nVietnamese Cuisine',
    sub: 'Savor culinary masterpieces rich in Vietnamese heritage, crafted from fresh daily ingredients.'
  },
  'bn_1794534181460': {
    tag: '🔥 NEW SPECIALTY',
    title: 'Pinnacle of\nCulinary Flavor',
    sub: 'Savor exquisite culinary masterpieces every day at Huong Vi Viet.'
  }
};



const hpSliderGoTo = hpSliderGo;


window.hpSliderGoTo = hpSliderGo;



window.bannerAdminCollapsed = true;


try {
  localStorage.removeItem('nh_banner_collapsed');
} catch (e) {}



/* ===== Quản lý Danh sách đăng ký nhận ưu đãi & Cấu hình SMTP ===== */
let subSearchQ = '';


if (!window.PG) window.PG = {};


if (window.PG.subs === undefined) window.PG.subs = 0;



const lotusSvg = `<svg class="hp-lotus-icon" viewBox="0 0 100 70" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
  <path d="M50 4 C46 20 44 42 50 58 C56 42 54 20 50 4 Z"/>
  <path d="M48 22 C37 26 26 40 32 58 C38 58 45 54 48 48 Z" opacity="0.9"/>
  <path d="M52 22 C63 26 74 40 68 58 C62 58 55 54 52 48 Z" opacity="0.9"/>
  <path d="M46 36 C30 38 14 50 18 64 C28 65 40 60 46 54 Z" opacity="0.8"/>
  <path d="M54 36 C70 38 86 50 82 64 C72 65 60 60 54 54 Z" opacity="0.8"/>
  <path d="M38 62 C44 65 56 65 62 62 C58 66 42 66 38 62 Z"/>
</svg>`;



const lotusWatermarkSvg = '';



/* Modern Custom Search Modal System for Homepage (Spotlight Command Palette) */
let hpSpotlightItems = [];


let hpSpotlightIndex = 0;



function ensureHpSearchModal() {
  let overlay = document.getElementById('hp-search-overlay');
  if (overlay) return overlay;

  overlay = document.createElement('div');
  overlay.id = 'hp-search-overlay';
  overlay.className = 'hp-search-overlay';
  overlay.innerHTML = `
    <div class="hp-search-modal" role="dialog" aria-modal="true" aria-label="Tìm kiếm trên website" onclick="event.stopPropagation()">
      <div class="hp-spotlight-hdr">
        <i class="fa-solid fa-magnifying-glass hp-spotlight-icon"></i>
        <input type="text" id="hp-search-input-field" class="hp-spotlight-input" placeholder="${esc(hpT('searchPlaceholderSpotlight', 'Tìm món ăn, ưu đãi, khuyến mãi, tuyển dụng, trang...'))}" autocomplete="off" oninput="hpOnSearchInput(this.value)" onkeydown="hpOnSearchKeyDown(event)">
        <button type="button" class="hp-spotlight-esc-btn" style="font-size:12px!important" onclick="hpCloseSearchModal()" title="Đóng (Esc)">Esc</button>
      </div>

      <div class="hp-spotlight-body" id="hp-search-body-content"></div>

      <div class="hp-spotlight-ftr" id="hp-search-ftr-content">
        <div style="display:flex;align-items:center;gap:4px">
          <kbd class="hp-spotlight-kbd">↑</kbd>
          <kbd class="hp-spotlight-kbd">↓</kbd>
          <span class="hp-spotlight-hint-txt">${hpT('searchFooterSelect', 'chọn')}</span>
          <span class="hp-spotlight-dot">·</span>
          <kbd class="hp-spotlight-kbd">↵</kbd>
          <span class="hp-spotlight-hint-txt">${hpT('searchFooterOpen', 'mở')}</span>
          <span class="hp-spotlight-dot">·</span>
          <kbd class="hp-spotlight-kbd">Esc</kbd>
          <span class="hp-spotlight-hint-txt">${hpT('searchFooterClose', 'đóng')}</span>
        </div>
      </div>
    </div>
  `;

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      hpCloseSearchModal();
    }
  });

  document.body.appendChild(overlay);

  if (!window._hpSearchHotkeysAttached) {
    window._hpSearchHotkeysAttached = true;
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        hpOpenSearchModal();
      }
      if (e.key === 'Escape') {
        const ov = document.getElementById('hp-search-overlay');
        if (ov && ov.classList.contains('active')) {
          hpCloseSearchModal();
        }
      }
    });
  }

  return overlay;
}



let hpModalMenuCat = 'all';



let hpFullMenuCatPages = {};


let HP_FULLMENU_PAGE_SIZE = 8;




/* ==========================================================================
   PROMOTIONS & RECRUITMENT INTERACTIVE HANDLERS
   ========================================================================== */
let hpCurrentPromoFilter = 'all';



/* ===== Quản lý Đặt bàn trực tuyến & Nội bộ (Staff / Manager / Admin) ===== */
let bookFilterStatus = (()=>{try{return localStorage.getItem('nh_book_filter')||'all'}catch(_){return 'all'}})();


let bookFilterDate = 'all';


let bookSearch = '';


window.refreshBookings = refreshBookings;



window.assignTabState = window.assignTabState || {};



// Lắng nghe thông báo khi có khách đặt bàn hoặc đăng ký ưu đãi mới từ trang chủ
{
  const oldDiffNotify = diffNotify;
  window.diffNotify = () => {
    if (me && Array.isArray(S.reservations) && prevS && Array.isArray(prevS.reservations)) {
      const prevIds = new Set(prevS.reservations.map(r => r.id));
      S.reservations.forEach(r => {
        if (!prevIds.has(r.id) && can('admin', 'manager', 'waiter')) {
          toast(`Khách vừa đặt bàn: ${r.name} (${r.guests} người lúc ${r.time} ${dmy(r.date)})`, 'warn', 10000);
          if (typeof playSoundOrder === 'function') playSoundOrder();
        }
      });
    }

    if (me && Array.isArray(S.subscribers) && prevS && Array.isArray(prevS.subscribers)) {
      const prevSubs = new Set(prevS.subscribers.map(s => s.id || s.email));
      S.subscribers.forEach(sub => {
        if (!prevSubs.has(sub.id || sub.email) && can('admin', 'manager')) {
          toast(`Khách vừa đăng ký nhận ưu đãi: ${sub.email}`, 'ok', 10000);
          if (typeof playSoundOrder === 'function') playSoundOrder();
        }
      });
    }

    oldDiffNotify();
  };
}



/* ===== Quên mật khẩu: Khôi phục qua Email hoặc Số điện thoại ===== */
let fpState = { step: 1, identifier: '', username: '', name: '', maskedTarget: '', method: '', otp: '' };



function ensureFpModal() {
  if (document.getElementById('fp-overlay')) return;
  const html = `
    <div id="fp-overlay" class="fp-overlay" onclick="if(event.target===this)closeForgotPasswordModal()">
      <div id="fp-container" class="fp-box"></div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', html);
}



window.addEventListener('hashchange', () => {
  const h = location.hash || '';
  if (h === '#login' && !me) {
    openLoginModal();
  } else if (h.startsWith('#admin') || h === '#overview' || h === '#quanly' || (window.me && h.replace(/^#/, '') in NAV)) {
    if (window.me) {
      const rawH = h.replace(/^#admin-?/, '').replace(/^#/, '').toLowerCase();
      const target = (rawH === '' || rawH === 'admin' || rawH === 'quanly')
        ? (localStorage.getItem('nh_admin_page') || 'overview')
        : rawH;
      const isValidAdminPage = (p) => {
        if (!p || p === 'home') return false;
        if (typeof NAV !== 'undefined' && NAV[p]) return NAV[p][1].split(',').includes(me.role);
        return ['shift', 'log', 'staff'].includes(p) && (me.role === 'admin' || me.role === 'manager');
      };
      if (isValidAdminPage(target === 'staff' ? 'attendance' : target)) {
        page = (target === 'staff' ? 'attendance' : target);
      } else {
        page = (can('admin', 'manager') || me.role === 'admin' || me.role === 'manager') ? 'overview' : (Object.keys(NAV).find(k=>k!='home'&&NAV[k][1].includes(me.role))||'pos');
      }
      try {
        localStorage.setItem('nh_in_admin', '1');
        localStorage.setItem('nh_admin_page', page);
      } catch(_) {}
      render();
    } else {
      openLoginModal();
    }
  }
});



window.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (document.getElementById('hp-editor-modal') && document.getElementById('hp-editor-modal').classList.contains('on')) {
      closeHpEditor();
      return;
    }
    if (document.getElementById('fp-overlay') && document.getElementById('fp-overlay').classList.contains('on')) {
      closeForgotPasswordModal();
      return;
    }
    if (loginModalOpen) {
      closeLoginModal();
    }
  }
});


window.backToApp = backToApp;



/* ===== Bổ sung: Giao diện Trang Tổng quan trong Quản trị (Executive Restaurant Dashboard) ===== */
document.head.insertAdjacentHTML('beforeend', `<style>
.ov-container {
  display: flex;
  flex-direction: column;
  gap: 18px;
  max-width: 1400px;
  margin: 0 auto;
  animation: ovFadeIn .25s ease;
}
@keyframes ovFadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.ov-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  background: var(--card);
  border: 1px solid var(--bd);
  border-radius: 16px;
  padding: 12px 18px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.03);
}
.ov-header-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1 1 auto;
}
.ov-avatar {
  width: 42px;
  height: 42px;
  min-width: 42px;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--pri), color-mix(in srgb, var(--pri) 70%, #2563eb));
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(31,51,80,0.18);
}
.ov-title-box {
  min-width: 0;
}
.ov-title-box h3 {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}
.ov-role-badge {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  padding: 2px 7px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--w) 18%, var(--card));
  color: var(--w);
  border: 1px solid color-mix(in srgb, var(--w) 35%, var(--bd));
}
.ov-date-sub {
  font-size: 12px;
  color: var(--mut);
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
@media (max-width: 1250px) {
  .ov-date-desc {
    display: none !important;
  }
}
.ov-header-actions {
  display: flex;
  gap: 7px;
  align-items: center;
  flex-wrap: wrap;
  flex-shrink: 0;
}
.ov-btn-act {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 7px 11px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 12.5px;
  cursor: pointer;
  transition: all 0.15s ease;
  border: 1px solid var(--bd);
  background: var(--card);
  color: var(--fg);
  white-space: nowrap;
  flex-shrink: 0;
}
.ov-btn-act:hover {
  background: color-mix(in srgb, var(--pri) 8%, var(--card)) !important;
  border-color: var(--pri) !important;
}
.ov-btn-act.primary {
  background: var(--pri) !important;
  color: #fff !important;
  border-color: var(--pri) !important;
}
.ov-btn-act.primary:hover {
  opacity: 0.92 !important;
  transform: translateY(-1px) !important;
}

/* KPI Cards Grid */
.ov-kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}
.ov-kpi-card {
  background: var(--card);
  border: 1px solid var(--bd);
  border-radius: 14px;
  padding: 16px 18px;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-shadow: 0 2px 8px rgba(0,0,0,0.03);
  transition: transform 0.15s, box-shadow 0.15s;
}
.ov-kpi-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0,0,0,0.06);
}
.ov-kpi-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
}
.ov-kpi-label {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--mut);
  text-transform: uppercase;
  letter-spacing: 0.3px;
}
.ov-kpi-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}
.ov-kpi-val {
  font-size: 24px;
  font-weight: 800;
  line-height: 1.2;
  margin-bottom: 4px;
  font-family: "Noto Sans", system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif;
}
.ov-kpi-sub {
  font-size: 12px;
  color: var(--mut);
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.ov-kpi-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 4px;
}

/* 2-Column Main Section */
.ov-main-grid {
  display: grid;
  grid-template-columns: 1.35fr 1fr;
  gap: 18px;
}
.ov-col {
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.ov-card {
  background: var(--card);
  border: 1px solid var(--bd);
  border-radius: 16px;
  padding: 18px 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.03);
}
.ov-card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
  padding-bottom: 10px;
  border-bottom: 1px solid color-mix(in srgb, var(--bd) 70%, transparent);
}
.ov-card-head h4 {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
}
.ov-card-head .ov-more-link {
  font-size: 12px;
  font-weight: 600;
  color: var(--pri);
  text-decoration: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.ov-card-head .ov-more-link:hover {
  text-decoration: underline;
}

/* ===== Biểu đồ xu hướng doanh thu 7 ngày gần nhất (Design theo mẫu chuẩn Image 2) ===== */
.ov-card-trend {
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  background: var(--card);
  border: 1px solid var(--bd);
  border-radius: 16px;
  padding: 18px 20px 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.03);
}
.ov-trend-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}
.ov-trend-title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: var(--fg);
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}
.ov-trend-title i {
  color: var(--pri);
  font-size: 15px;
}
.ov-trend-today-badge {
  background: var(--card);
  border: 1.5px solid var(--bd);
  border-radius: 8px;
  padding: 4px 10px;
  font-size: 13px;
  font-weight: 700;
  color: var(--fg);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
}
.ov-trend-chart-scroll {
  width: 100%;
  box-sizing: border-box;
}
.ov-trend-chart-box {
  display: flex;
  gap: 8px;
  height: 165px;
  position: relative;
  margin-bottom: 4px;
}
.ov-trend-yaxis {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: flex-end;
  width: 24px;
  font-size: 11px;
  font-weight: 500;
  color: #94a3b8;
  padding: 0 0 1px;
  user-select: none;
}
.ov-trend-stage {
  flex: 1;
  position: relative;
  height: 100%;
}
.ov-trend-gridlines {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  pointer-events: none;
  padding: 0 0 1px;
}
.ov-trend-gridline {
  border-top: 1px dashed rgba(148, 163, 184, 0.28);
  width: 100%;
  height: 0;
}
.ov-trend-gridline.baseline {
  border-top: 1.5px solid rgba(148, 163, 184, 0.45);
}
.ov-trend-bars {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
  padding: 0 4px;
}
.ov-trend-bar-col {
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  position: relative;
  cursor: pointer;
}
.ov-trend-bar {
  width: 100%;
  max-width: 44px;
  border-radius: 6px 6px 0 0;
  background: #cbd5e1;
  min-height: 4px;
  transition: all 0.25s ease;
}
.ov-trend-bar:hover {
  background: #94a3b8;
  filter: brightness(1.05);
}
.ov-trend-bar.is-today {
  background: #f59e0b;
}
.ov-trend-bar.is-today:hover {
  background: #d97706;
  filter: brightness(1.08);
}
.ov-trend-bar-val {
  position: absolute;
  top: -24px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 10px;
  font-weight: 700;
  white-space: nowrap;
  color: var(--fg);
  opacity: 0;
  transition: opacity 0.15s;
  pointer-events: none;
  background: var(--card);
  padding: 2px 5px;
  border-radius: 4px;
  border: 1px solid var(--bd);
  box-shadow: 0 2px 6px rgba(0,0,0,0.12);
  z-index: 5;
}
.ov-trend-bar-col:hover .ov-trend-bar-val {
  opacity: 1;
}
.ov-trend-labels-row {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  margin-bottom: 12px;
}
.ov-trend-yaxis-spacer {
  width: 24px;
  flex-shrink: 0;
}
.ov-trend-labels {
  flex: 1;
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding: 0 4px;
}
.ov-trend-lbl {
  flex: 1;
  font-size: 11px;
  font-weight: 500;
  color: var(--mut);
  text-align: center;
  line-height: 1.25;
  white-space: nowrap !important;
}
.ov-trend-lbl.is-today {
  font-weight: 700;
  color: var(--fg);
}
.ov-trend-subdate {
  font-size: 10px;
  color: var(--mut);
  font-weight: 400;
  white-space: nowrap !important;
}
.ov-trend-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  color: var(--mut);
  padding-top: 12px;
  margin-top: 4px;
  border-top: 1px solid rgba(0,0,0,0.06);
}
.ov-trend-footer-total {
  font-size: 13px;
  color: var(--mut);
}
.ov-trend-footer-total b {
  font-weight: 700;
  color: var(--fg);
}
.ov-trend-footer-link {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--pri);
  text-decoration: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
  transition: color 0.15s ease;
}
.ov-trend-footer-link:hover {
  color: var(--pri);
  text-decoration: underline;
}

/* Mini Table Map */
.ov-space-group {
  margin-bottom: 12px;
}
.ov-space-title {
  font-size: 12px;
  font-weight: 700;
  color: var(--mut);
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
}
.ov-space-tables {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.ov-tbl-chip {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid var(--bd);
  background: var(--card);
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  transition: transform 0.1s, box-shadow 0.1s;
}
.ov-tbl-chip:hover {
  transform: translateY(-1px);
  box-shadow: 0 3px 8px rgba(0,0,0,0.08);
}
.ov-tbl-chip.free {
  border-color: color-mix(in srgb, var(--ok) 40%, var(--bd));
  background: color-mix(in srgb, var(--ok) 8%, var(--card));
  color: var(--ok);
}
.ov-tbl-chip.busy {
  border-color: color-mix(in srgb, var(--w) 60%, var(--bd));
  background: color-mix(in srgb, var(--w) 14%, var(--card));
  color: var(--w);
  font-weight: 700;
}
.ov-tbl-chip.clean {
  border-color: #93c5fd;
  background: #eff6ff;
  color: #1d4ed8;
}

/* Pay Progress Bar */
.ov-pay-bar-wrap {
  height: 10px;
  border-radius: 5px;
  background: color-mix(in srgb, var(--bd) 50%, var(--bg));
  overflow: hidden;
  display: flex;
  margin: 12px 0 8px;
}
.ov-pay-seg {
  height: 100%;
  transition: width 0.3s;
}

/* Top Dishes List */
.ov-dish-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid color-mix(in srgb, var(--bd) 50%, transparent);
}
.ov-dish-item:last-child {
  border-bottom: 0;
}
.ov-dish-rank {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--pri) 12%, var(--card));
  color: var(--pri);
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.ov-dish-rank.top-1 {
  background: #fef08a;
  color: #854d0e;
}
.ov-dish-rank.top-2 {
  background: #e2e8f0;
  color: #334155;
}
.ov-dish-rank.top-3 {
  background: #ffedd5;
  color: #9a3412;
}
.ov-dish-info {
  flex: 1;
  min-width: 0;
}
.ov-dish-name {
  font-weight: 600;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ov-dish-bar {
  height: 5px;
  border-radius: 3px;
  background: color-mix(in srgb, var(--pri) 18%, var(--card));
  margin-top: 4px;
  overflow: hidden;
}
.ov-dish-bar-fill {
  height: 100%;
  background: var(--pri);
  border-radius: 3px;
}
.ov-dish-qty {
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
}

/* Reservations List */
.ov-res-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid color-mix(in srgb, var(--bd) 50%, transparent);
}
.ov-res-item:last-child {
  border-bottom: 0;
}
.ov-res-main {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.ov-res-icon {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--w) 14%, var(--card));
  color: var(--w);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.ov-res-name {
  font-weight: 600;
  font-size: 13px;
  line-height: 1.3;
}
.ov-res-meta {
  font-size: 12px;
  color: var(--mut);
}

/* Activity Log */
.ov-log-item {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  padding: 8px 0;
  border-bottom: 1px solid color-mix(in srgb, var(--bd) 50%, transparent);
  font-size: 12.5px;
}
.ov-log-item:last-child {
  border-bottom: 0;
}
.ov-log-bullet {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--pri);
  margin-top: 6px;
  flex-shrink: 0;
}

/* Mobile and Tablet responsive */
@media(max-width: 1024px) {
  .ov-container {
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    overflow-x: hidden !important;
    gap: 12px !important;
  }
  .ov-header {
    flex-direction: column !important;
    align-items: stretch !important;
    gap: 12px !important;
    padding: 12px 14px !important;
    border-radius: 14px !important;
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
  }
  .ov-header-left {
    width: 100% !important;
    max-width: 100% !important;
    gap: 10px !important;
  }
  .ov-title-box {
    min-width: 0 !important;
    flex: 1 1 auto !important;
  }
  .ov-title-box h3 {
    font-size: 15px !important;
    flex-wrap: wrap !important;
    white-space: normal !important;
    word-break: break-word !important;
    gap: 6px !important;
  }
  .ov-date-sub {
    font-size: 11.5px !important;
    white-space: normal !important;
  }
  .ov-header-actions {
    display: grid !important;
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 8px !important;
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
    flex-wrap: wrap !important;
  }
  .ov-btn-act {
    width: 100% !important;
    min-height: 40px !important;
    height: auto !important;
    padding: 8px 6px !important;
    justify-content: center !important;
    font-size: 12.5px !important;
    border-radius: 8px !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    text-align: center !important;
  }
  .ov-kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 10px !important;
    width: 100% !important;
  }
  .ov-kpi-card {
    padding: 12px 14px !important;
    border-radius: 12px !important;
  }
  .ov-kpi-val {
    font-size: 18px !important;
  }
  .ov-col {
    min-width: 0 !important;
    max-width: 100% !important;
    width: 100% !important;
    box-sizing: border-box !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 12px !important;
    overflow: hidden !important;
  }
  .ov-main-grid {
    grid-template-columns: minmax(0, 1fr) !important;
    gap: 12px !important;
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    box-sizing: border-box !important;
  }
  .ov-card, .ov-card-trend {
    padding: 12px 14px !important;
    border-radius: 12px !important;
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    box-sizing: border-box !important;
    overflow: hidden !important;
  }
  .ov-card-head {
    display: flex !important;
    flex-direction: column !important;
    align-items: flex-start !important;
    gap: 6px !important;
    width: 100% !important;
    box-sizing: border-box !important;
    padding-bottom: 8px !important;
    margin-bottom: 10px !important;
  }
  .ov-card-head h4 {
    font-size: 14px !important;
    white-space: normal !important;
    word-break: break-word !important;
    line-height: 1.3 !important;
    gap: 6px !important;
    color: var(--fg) !important;
  }
  .ov-card-head .ov-more-link, .ov-card-head .tag {
    font-size: 12px !important;
    align-self: flex-start !important;
    white-space: normal !important;
  }
  .ov-trend-head {
    display: flex !important;
    flex-direction: column !important;
    align-items: flex-start !important;
    gap: 6px !important;
    width: 100% !important;
    box-sizing: border-box !important;
    margin-bottom: 10px !important;
  }
  .ov-trend-title {
    font-size: 14px !important;
    white-space: normal !important;
    word-break: break-word !important;
    line-height: 1.3 !important;
    gap: 6px !important;
    color: var(--fg) !important;
  }
  .ov-trend-today-badge {
    align-self: flex-start !important;
    font-size: 12px !important;
    padding: 3px 8px !important;
    border-radius: 6px !important;
    background: var(--card) !important;
    border: 1.5px solid var(--bd) !important;
    color: var(--fg) !important;
  }
  .ov-trend-chart-scroll {
    width: 100% !important;
    max-width: 100% !important;
    overflow-x: auto !important;
    -webkit-overflow-scrolling: touch !important;
    box-sizing: border-box !important;
  }
  .ov-trend-chart-box {
    display: flex !important;
    gap: 4px !important;
    width: 100% !important;
    box-sizing: border-box !important;
    height: 145px !important;
    margin-bottom: 4px !important;
  }
  .ov-trend-yaxis {
    width: 20px !important;
    font-size: 10px !important;
    flex-shrink: 0 !important;
    color: var(--mut) !important;
  }
  .ov-trend-stage {
    flex: 1 !important;
    min-width: 0 !important;
    position: relative !important;
  }
  .ov-trend-bars {
    gap: 4px !important;
    padding: 0 2px !important;
    width: 100% !important;
    box-sizing: border-box !important;
  }
  .ov-trend-bar-col {
    min-width: 0 !important;
    flex: 1 !important;
  }
  .ov-trend-bar {
    max-width: 26px !important;
    width: 100% !important;
    border-radius: 4px 4px 0 0 !important;
  }
  .ov-trend-bar-val {
    font-size: 9px !important;
    padding: 1px 3px !important;
  }
  .ov-trend-labels-row {
    display: flex !important;
    gap: 4px !important;
    width: 100% !important;
    box-sizing: border-box !important;
    margin-bottom: 8px !important;
  }
  .ov-trend-yaxis-spacer {
    width: 20px !important;
    flex-shrink: 0 !important;
  }
  .ov-trend-labels {
    flex: 1 !important;
    min-width: 0 !important;
    display: flex !important;
    justify-content: space-between !important;
    gap: 4px !important;
    padding: 0 2px !important;
    box-sizing: border-box !important;
  }
  .ov-trend-lbl {
    flex: 1 !important;
    min-width: 0 !important;
    font-size: 9.5px !important;
    text-align: center !important;
    white-space: normal !important;
    word-break: break-all !important;
    line-height: 1.15 !important;
    color: var(--mut) !important;
  }
  .ov-trend-lbl.is-today {
    font-size: 9px !important;
    font-weight: 700 !important;
    color: var(--fg) !important;
  }
  .ov-trend-lbl.is-today .ov-trend-subdate {
    font-size: 8px !important;
    white-space: nowrap !important;
    color: var(--mut) !important;
  }
  .ov-trend-footer {
    display: flex !important;
    flex-direction: column !important;
    align-items: flex-start !important;
    gap: 6px !important;
    width: 100% !important;
    box-sizing: border-box !important;
    padding-top: 10px !important;
  }
  .ov-trend-footer-total {
    font-size: 12.5px !important;
    color: var(--mut) !important;
  }
  .ov-trend-footer-total b {
    color: var(--fg) !important;
  }
  .ov-trend-footer-link {
    font-size: 12px !important;
    align-self: flex-start !important;
    white-space: normal !important;
    color: var(--pri) !important;
  }
  .ov-space-group {
    width: 100% !important;
    box-sizing: border-box !important;
    margin-bottom: 10px !important;
  }
  .ov-space-title {
    font-size: 12px !important;
    margin-bottom: 6px !important;
  }
  .ov-space-tables {
    display: flex !important;
    flex-wrap: wrap !important;
    gap: 6px !important;
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
  }
  .ov-tbl-chip {
    padding: 5px 8px !important;
    font-size: 11px !important;
    gap: 4px !important;
    border-radius: 6px !important;
    flex: 0 0 auto !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
  }
}
@media(max-width: 480px) {
  .ov-kpi-grid {
    grid-template-columns: 1fr !important;
  }
}
html[data-dev=phone] body.drawer aside {
  left: 0 !important;
  right: 0 !important;
  width: 100% !important;
  max-width: 100% !important;
  height: 100dvh !important;
  z-index: 9999 !important;
  border-right: 0 !important;
  box-shadow: none !important;
}
html[data-dev=phone] #modal, html[data-dev=phone] #dlg {
  padding: 10px !important;
  align-items: center !important;
  justify-content: center !important;
}
html[data-dev=phone] #modal > div, html[data-dev=phone] #dlg > .box, html[data-dev=phone] #dlg > div {
  width: min(560px, calc(100vw - 20px)) !important;
  max-width: 100% !important;
  max-height: 75vh !important;
  max-height: 75dvh !important;
  border-radius: 16px !important;
  margin: auto !important;
  padding: 16px 14px !important;
  box-sizing: border-box !important;
  box-shadow: 0 16px 40px rgba(0,0,0,0.35) !important;
  overflow-y: auto !important;
  -webkit-overflow-scrolling: touch !important;
}
html[data-dev=phone] .ov-container, html[data-dev=tablet] .ov-container {
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  overflow-x: hidden !important;
  gap: 12px !important;
  box-sizing: border-box !important;
}
html[data-dev=phone] .ov-main-grid, html[data-dev=tablet] .ov-main-grid {
  grid-template-columns: minmax(0, 1fr) !important;
  gap: 12px !important;
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  box-sizing: border-box !important;
}
html[data-dev=phone] .ov-col, html[data-dev=tablet] .ov-col {
  min-width: 0 !important;
  max-width: 100% !important;
  width: 100% !important;
  box-sizing: border-box !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 12px !important;
  overflow: hidden !important;
}
html[data-dev=phone] .ov-card, html[data-dev=tablet] .ov-card,
html[data-dev=phone] .ov-card-trend, html[data-dev=tablet] .ov-card-trend {
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  box-sizing: border-box !important;
  overflow: hidden !important;
  padding: 12px 14px !important;
  border-radius: 12px !important;
}
html[data-dev=phone] .ov-trend-head, html[data-dev=tablet] .ov-trend-head,
html[data-dev=phone] .ov-card-head, html[data-dev=tablet] .ov-card-head,
html[data-dev=phone] .ov-trend-footer, html[data-dev=tablet] .ov-trend-footer {
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-start !important;
  gap: 6px !important;
  width: 100% !important;
  box-sizing: border-box !important;
}
html[data-dev=phone] .ov-trend-title, html[data-dev=tablet] .ov-trend-title,
html[data-dev=phone] .ov-card-head h4, html[data-dev=tablet] .ov-card-head h4 {
  font-size: 14px !important;
  white-space: normal !important;
  word-break: break-word !important;
  line-height: 1.3 !important;
  gap: 6px !important;
  color: var(--fg) !important;
  margin: 0 !important;
}
html[data-dev=phone] .ov-trend-today-badge, html[data-dev=tablet] .ov-trend-today-badge {
  align-self: flex-start !important;
  font-size: 12px !important;
  padding: 3px 8px !important;
  border-radius: 6px !important;
  background: var(--card) !important;
  border: 1.5px solid var(--bd) !important;
  color: var(--fg) !important;
  white-space: nowrap !important;
}
html[data-dev=phone] .ov-card-head .ov-more-link, html[data-dev=tablet] .ov-card-head .ov-more-link,
html[data-dev=phone] .ov-card-head .tag, html[data-dev=tablet] .ov-card-head .tag {
  font-size: 12px !important;
  align-self: flex-start !important;
  white-space: normal !important;
  color: var(--pri) !important;
  text-decoration: none !important;
}
html[data-dev=phone] .ov-trend-chart-scroll, html[data-dev=tablet] .ov-trend-chart-scroll {
  width: 100% !important;
  max-width: 100% !important;
  overflow-x: hidden !important;
  box-sizing: border-box !important;
}
html[data-dev=phone] .ov-trend-chart-box, html[data-dev=tablet] .ov-trend-chart-box {
  display: flex !important;
  gap: 4px !important;
  width: 100% !important;
  box-sizing: border-box !important;
  height: 145px !important;
  margin-bottom: 4px !important;
}
html[data-dev=phone] .ov-trend-yaxis, html[data-dev=tablet] .ov-trend-yaxis {
  width: 20px !important;
  font-size: 10px !important;
  flex-shrink: 0 !important;
  color: var(--mut) !important;
}
html[data-dev=phone] .ov-trend-stage, html[data-dev=tablet] .ov-trend-stage {
  flex: 1 !important;
  min-width: 0 !important;
  position: relative !important;
}
html[data-dev=phone] .ov-trend-bars, html[data-dev=tablet] .ov-trend-bars {
  position: absolute !important;
  inset: 0 !important;
  display: flex !important;
  align-items: flex-end !important;
  justify-content: space-between !important;
  gap: 4px !important;
  padding: 0 2px !important;
  width: 100% !important;
  box-sizing: border-box !important;
}
html[data-dev=phone] .ov-trend-bar-col, html[data-dev=tablet] .ov-trend-bar-col {
  min-width: 0 !important;
  flex: 1 1 0 !important;
}
html[data-dev=phone] .ov-trend-bar, html[data-dev=tablet] .ov-trend-bar {
  max-width: 26px !important;
  width: 100% !important;
  border-radius: 4px 4px 0 0 !important;
}
html[data-dev=phone] .ov-trend-labels-row, html[data-dev=tablet] .ov-trend-labels-row {
  display: flex !important;
  gap: 4px !important;
  width: 100% !important;
  box-sizing: border-box !important;
  margin-bottom: 8px !important;
}
html[data-dev=phone] .ov-trend-yaxis-spacer, html[data-dev=tablet] .ov-trend-yaxis-spacer {
  width: 20px !important;
  flex-shrink: 0 !important;
}
html[data-dev=phone] .ov-trend-labels, html[data-dev=tablet] .ov-trend-labels {
  flex: 1 !important;
  min-width: 0 !important;
  display: flex !important;
  justify-content: space-between !important;
  gap: 4px !important;
  padding: 0 2px !important;
  box-sizing: border-box !important;
}
html[data-dev=phone] .ov-trend-lbl, html[data-dev=tablet] .ov-trend-lbl {
  flex: 1 1 0 !important;
  min-width: 0 !important;
  font-size: 9.5px !important;
  text-align: center !important;
  white-space: normal !important;
  word-break: normal !important;
  line-height: 1.15 !important;
  color: var(--mut) !important;
}
html[data-dev=phone] .ov-trend-lbl.is-today, html[data-dev=tablet] .ov-trend-lbl.is-today {
  font-size: 9px !important;
  font-weight: 700 !important;
  color: var(--fg) !important;
}
html[data-dev=phone] .ov-trend-lbl.is-today .ov-trend-subdate, html[data-dev=tablet] .ov-trend-lbl.is-today .ov-trend-subdate {
  font-size: 8px !important;
  white-space: nowrap !important;
  color: var(--mut) !important;
}
html[data-dev=phone] .ov-trend-footer-total, html[data-dev=tablet] .ov-trend-footer-total {
  font-size: 12.5px !important;
  color: var(--mut) !important;
}
html[data-dev=phone] .ov-trend-footer-total b, html[data-dev=tablet] .ov-trend-footer-total b {
  color: var(--fg) !important;
}
html[data-dev=phone] .ov-trend-footer-link, html[data-dev=tablet] .ov-trend-footer-link {
  font-size: 12px !important;
  align-self: flex-start !important;
  white-space: normal !important;
  color: var(--pri) !important;
  text-decoration: none !important;
}
html[data-dev=phone] .ov-space-group, html[data-dev=tablet] .ov-space-group {
  width: 100% !important;
  box-sizing: border-box !important;
  margin-bottom: 10px !important;
}
html[data-dev=phone] .ov-space-title, html[data-dev=tablet] .ov-space-title {
  font-size: 12px !important;
  margin-bottom: 6px !important;
}
html[data-dev=phone] .ov-space-tables, html[data-dev=tablet] .ov-space-tables {
  display: flex !important;
  flex-wrap: wrap !important;
  gap: 6px !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
html[data-dev=phone] .ov-tbl-chip, html[data-dev=tablet] .ov-tbl-chip {
  padding: 5px 8px !important;
  font-size: 11px !important;
  gap: 4px !important;
  border-radius: 6px !important;
  flex: 0 0 auto !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
html[data-dev=phone] .ov-header, html[data-dev=tablet] .ov-header {
  flex-direction: column !important;
  align-items: stretch !important;
  gap: 12px !important;
  padding: 12px 14px !important;
  border-radius: 14px !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
html[data-dev=phone] .ov-header-actions, html[data-dev=tablet] .ov-header-actions {
  display: grid !important;
  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
  gap: 8px !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
  flex-wrap: wrap !important;
}
html[data-dev=phone] .ov-btn-act, html[data-dev=tablet] .ov-btn-act {
  width: 100% !important;
  min-height: 40px !important;
  height: auto !important;
  padding: 8px 6px !important;
  justify-content: center !important;
  font-size: 12.5px !important;
  border-radius: 8px !important;
  box-sizing: border-box !important;
  white-space: nowrap !important;
  text-align: center !important;
}
</style>`);

// Revalidate a remembered profile against the HttpOnly session cookie on page load.
if (typeof me !== 'undefined' && me) setTimeout(() => pull(), 0);


/* ===== Responsive V5: unified device breakpoints and layout corrections ===== */
document.head.insertAdjacentHTML('beforeend', `<style id="responsive-v7">
/* Shared sizing and horizontal overflow guards */
html, body, #app { max-width:100%; }
#app > main { min-width:0; }
img, video, canvas, table { max-width:100%; }

/* Phone: device identity applies in portrait and landscape, independent of CSS width media queries. */
html[data-dev=phone] #app {
  display:flex !important;
  flex-direction:column !important;
  width:100% !important;
  max-width:100vw !important;
  min-width:0 !important;
  overflow-x:clip !important;
  padding:0 !important;
}
html[data-dev=phone] #app > aside {
  position:sticky !important;
  inset:auto !important;
  top:0 !important;
  left:auto !important;
  right:auto !important;
  bottom:auto !important;
  display:flex !important;
  flex:0 0 56px !important;
  flex-direction:row !important;
  align-items:center !important;
  width:100% !important;
  min-width:0 !important;
  max-width:100% !important;
  height:56px !important;
  min-height:56px !important;
  max-height:56px !important;
  padding:6px 10px !important;
  margin:0 !important;
  overflow:visible !important;
  transform:none !important;
  border:0 !important;
  border-bottom:1px solid var(--bd) !important;
  background:var(--card) !important;
  box-shadow:none !important;
  z-index:40 !important;
  pointer-events:auto !important;
}
html[data-dev=phone] body:not(.drawer) #app > aside > * { display:none !important; }
html[data-dev=phone] body:not(.drawer) #app > aside > a.cb {
  display:inline-flex !important;
  align-items:center !important;
  justify-content:center !important;
  flex:0 0 44px !important;
  width:44px !important;
  min-width:44px !important;
  max-width:44px !important;
  height:44px !important;
  min-height:44px !important;
  max-height:44px !important;
  margin:0 !important;
  padding:0 !important;
  position:static !important;
  border:1px solid var(--bd) !important;
  border-radius:12px !important;
  background:var(--card) !important;
  box-shadow:0 2px 8px #0002 !important;
  pointer-events:auto !important;
}
html[data-dev=phone] body.drawer #app > aside {
  position:fixed !important;
  top:0 !important;
  left:0 !important;
  right:auto !important;
  bottom:0 !important;
  width:100vw !important;
  min-width:100vw !important;
  max-width:100vw !important;
  height:100vh !important;
  height:100dvh !important;
  min-height:100dvh !important;
  max-height:100dvh !important;
  flex:0 0 100vw !important;
  flex-direction:column !important;
  align-items:stretch !important;
  padding:calc(14px + env(safe-area-inset-top, 0px)) 12px calc(14px + env(safe-area-inset-bottom, 0px)) !important;
  margin:0 !important;
  overflow-y:auto !important;
  overflow-x:hidden !important;
  transform:none !important;
  border:0 !important;
  border-right:1px solid var(--bd) !important;
  background:var(--card) !important;
  box-shadow:4px 0 24px #0003 !important;
  z-index:10001 !important;
  pointer-events:auto !important;
}
html[data-dev=phone] body.drawer #app > aside > * { display:revert !important; }
html[data-dev=phone] body.drawer #app > aside > a { display:block !important; width:100% !important; min-height:44px !important; }
html[data-dev=phone] body.drawer #app > aside > a.cb { display:none !important; }
html[data-dev=phone] #bdp { z-index:10000 !important; }
html[data-dev=phone] body:not(.drawer) #bdp { display:none !important; }
html[data-dev=phone] #hbg { display:none !important; }
html[data-dev=phone] #app > main {
  width:100% !important;
  max-width:100vw !important;
  min-width:0 !important;
  padding:12px 10px calc(20px + env(safe-area-inset-bottom, 0px)) !important;
  margin:0 !important;
  overflow-x:clip !important;
}
html[data-dev=phone] .wg,
html[data-dev=phone] .pos,
html[data-dev=phone] .v2-pos { grid-template-columns:minmax(0,1fr) !important; }

/* Phone controls and text density */
html[data-dev=phone] .v2-presets { flex-wrap:wrap !important; flex:1 1 100% !important; }
html[data-dev=phone] .v2-filter {
  flex-direction:column !important;
  flex-wrap:wrap !important;
  align-items:stretch !important;
  overflow:visible !important;
  gap:10px !important;
}
html[data-dev=phone] .v2-filter .v2-presets,
html[data-dev=phone] .v2-filter .v2-fields { width:100% !important; min-width:0 !important; }
html[data-dev=phone] .v2-filter .v2-fields { flex-wrap:wrap !important; }
html[data-dev=phone] .v2-filter .v2-fields label { flex:1 1 100% !important; min-width:0 !important; white-space:normal !important; }
html[data-dev=phone] .v2-filter .v2-fields input { min-width:0 !important; max-width:100% !important; }
html[data-dev=phone] .qr-fbox .qr-tab-pills {
  display:flex !important;
  flex-wrap:wrap !important;
  justify-content:flex-start !important;
  overflow:visible !important;
  gap:6px !important;
}
html[data-dev=phone] .qr-fbox .qr-tab-pills > * {
  flex:1 1 auto !important;
  min-width:0 !important;
  max-width:100% !important;
  min-height:44px !important;
  padding:8px 10px !important;
  white-space:normal !important;
  overflow-wrap:anywhere !important;
}
html[data-dev=phone] .att-view-row2 {
  grid-template-columns:repeat(2,minmax(0,1fr)) !important;
  gap:8px !important;
}
html[data-dev=phone] .att-view-row1 .vw-f,
html[data-dev=phone] .att-view-row2 .vw-f { min-width:0 !important; }
html[data-dev=phone] .att-view-row1 .vw-l,
html[data-dev=phone] .att-view-row2 .vw-l,
html[data-dev=phone] .att-view-row1 .vw-v,
html[data-dev=phone] .att-view-row2 .vw-v {
  white-space:normal !important;
  overflow:visible !important;
  text-overflow:clip !important;
  overflow-wrap:anywhere !important;
  word-break:normal !important;
}
html[data-dev=phone] .hp-aboutpage-story-acts {
  flex-wrap:wrap !important;
  align-items:stretch !important;
  justify-content:flex-start !important;
}
html[data-dev=phone] .hp-aboutpage-story-acts > a {
  flex:1 1 140px !important;
  min-width:0 !important;
  min-height:44px !important;
  height:auto !important;
  white-space:normal !important;
  overflow-wrap:anywhere !important;
}
html[data-dev=phone] .hp-fullmenu-hero { padding:52px 0 56px !important; }
html[data-dev=tablet] .hp-fullmenu-hero { padding:clamp(64px, 10vw, 120px) clamp(18px, 4vw, 40px) !important; }
html[data-dev=phone] .hp-fullmenu-grid .hp-dish-box {
  width:100% !important;
  max-width:100% !important;
  flex:0 0 100% !important;
}

/* Touch targets: minimum 44px on phones; keep the POS order close control visually aligned at 48px. */
html[data-dev=phone] .pgb,
html[data-dev=phone] .cs-pg button {
  width:44px !important;
  min-width:44px !important;
  max-width:44px !important;
  height:44px !important;
  min-height:44px !important;
  max-height:44px !important;
  padding:0 !important;
}
html[data-dev=phone] .mx,
html[data-dev=phone] .qo-x,
html[data-dev=phone] .v2o-hacts .ib,
html[data-dev=phone] .v2o-modal-hd .ib {
  width:44px !important;
  min-width:44px !important;
  max-width:44px !important;
  height:44px !important;
  min-height:44px !important;
  max-height:44px !important;
  padding:0 !important;
  display:inline-flex !important;
  align-items:center !important;
  justify-content:center !important;
}
html[data-dev=phone] .v2o-hacts .ib { width:48px !important; min-width:48px !important; max-width:48px !important; height:48px !important; min-height:48px !important; max-height:48px !important; }
.v2o-hacts .ib {
  width:48px !important;
  min-width:48px !important;
  max-width:48px !important;
  height:48px !important;
  min-height:48px !important;
  max-height:48px !important;
}

/* Phone modal: stay inside the keyboard-reduced dynamic viewport and keep actions scroll-reachable. */
html[data-dev=phone] #modal,
html[data-dev=phone] #dlg {
  align-items:flex-start !important;
  justify-content:center !important;
  padding:calc(8px + env(safe-area-inset-top, 0px)) 8px calc(8px + env(safe-area-inset-bottom, 0px)) !important;
  overflow-x:hidden !important;
  overflow-y:auto !important;
  -webkit-overflow-scrolling:touch !important;
}
html[data-dev=phone] #modal > div,
html[data-dev=phone] #dlg > .box,
html[data-dev=phone] #dlg > div {
  width:min(560px, calc(100vw - 16px)) !important;
  max-width:100% !important;
  max-height:calc(100dvh - 16px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px)) !important;
  margin:0 auto !important;
  overflow-x:hidden !important;
  overflow-y:auto !important;
  -webkit-overflow-scrolling:touch !important;
  flex:0 0 auto !important;
}
@supports not (height: 100dvh) {
  html[data-dev=phone] #modal > div,
  html[data-dev=phone] #dlg > .box,
  html[data-dev=phone] #dlg > div { max-height:calc(100vh - 16px) !important; }
}

/* Tablet: keep a compact sidebar and stack space-hungry administrative panels. */
html[data-dev=tablet] #app { display:flex !important; flex-direction:row !important; width:100% !important; min-width:0 !important; }
html[data-dev=tablet] #app > aside {
  width:176px !important;
  min-width:176px !important;
  max-width:176px !important;
  flex:0 0 176px !important;
  position:sticky !important;
  top:0 !important;
  height:100vh !important;
  height:100dvh !important;
  max-height:100dvh !important;
  overflow-y:auto !important;
}
html[data-dev=tablet] #app > main { flex:1 1 0 !important; width:auto !important; min-width:0 !important; padding:12px !important; }
html[data-dev=tablet] .v2-pos { grid-template-columns:minmax(0,1fr) !important; }
html[data-dev=tablet] .cg { grid-template-columns:minmax(0,1fr) !important; gap:16px !important; }
html[data-dev=tablet] .cg > div { min-width:0 !important; }
html[data-dev=tablet] .hp-fullmenu-grid .hp-dish-box {
  width:calc(33.333% - 14px) !important;
  max-width:calc(33.333% - 14px) !important;
  flex:0 0 calc(33.333% - 14px) !important;
  min-width:0 !important;
}
html[data-dev=tablet] .v2-filter {
  flex-wrap:wrap !important;
  overflow:visible !important;
  align-items:stretch !important;
}
html[data-dev=tablet] .v2-filter .v2-presets { flex-wrap:wrap !important; flex:1 1 100% !important; }
html[data-dev=tablet] .v2-filter .v2-fields { flex-wrap:wrap !important; flex:1 1 100% !important; min-width:0 !important; }
html[data-dev=tablet] .v2-filter .v2-fields label { flex:1 1 190px !important; min-width:0 !important; white-space:normal !important; }

/* Tablet portrait and narrower: two menu cards per row. */
@media(max-width:960px) {
  html[data-dev=tablet] .hp-fullmenu-grid .hp-dish-box {
    width:calc(50% - 10px) !important;
    max-width:calc(50% - 10px) !important;
    flex:0 0 calc(50% - 10px) !important;
  }
}

/* Laptop and desktop: let the activity-log filter wrap instead of hiding its reset action off-screen. */
html[data-dev=desktop] .v2-filter {
  flex-direction:row !important;
  flex-wrap:wrap !important;
  align-items:center !important;
  overflow:visible !important;
}
html[data-dev=desktop] .v2-filter .v2-presets {
  flex:0 1 auto !important;
  flex-wrap:wrap !important;
  min-width:0 !important;
}
html[data-dev=desktop] .v2-filter .v2-fields {
  flex:1 1 480px !important;
  flex-wrap:wrap !important;
  min-width:0 !important;
  overflow:visible !important;
}
html[data-dev=desktop] .v2-filter .v2-fields label {
  flex:1 1 200px !important;
  min-width:0 !important;
  white-space:normal !important;
}
html[data-dev=desktop] .v2-filter .v2-fields input { min-width:0 !important; max-width:100% !important; }
html[data-dev=desktop] .v2-filter .lg-clr {
  display:flex !important;
  flex:0 0 auto !important;
  justify-content:flex-end !important;
  margin-left:auto !important;
}
@media(min-width:961px) {
  html[data-dev=desktop] .hp-fullmenu-hero,
  html[data-dev=tablet] .hp-fullmenu-hero {
    padding-block:clamp(140px, 18vw, 235px) !important;
    padding-inline:clamp(24px, 5vw, 72px) !important;
  }
}

/* V7: admin drawer fills the entire phone viewport. */
html[data-dev=phone] body.drawer #app > aside {
  width:100vw !important;
  min-width:100vw !important;
  max-width:100vw !important;
  flex:0 0 100vw !important;
  left:0 !important;
  right:auto !important;
  box-sizing:border-box !important;
}
html[data-dev=phone] body.drawer #app > aside > a.lo { display:none !important; }
html[data-dev=phone] body.drawer #app > aside .ub,
html[data-dev=phone] body.drawer #app > aside .lob { box-sizing:border-box !important; width:100% !important; }
html[data-dev=phone] body.drawer #app > aside .lob { min-height:44px !important; justify-content:center !important; }
</style>`);

