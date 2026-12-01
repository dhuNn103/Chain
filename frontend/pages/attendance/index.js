/* Extracted from the original application bundle. Global classic-script scope is intentional for legacy inline handlers. */

function setU(i,s){S.users[i].st=s;save();render()}

function setU(i,s){const u=S.users[i];if(!u)return;
if(s!='active'&&isMe(u))return alert('Không thể khóa hoặc ngừng hoạt động tài khoản đang đăng nhập.');
if(s!='active'&&u.role=='admin'&&u.st=='active'&&uOtherActiveAdmins(i)==0)return alert('Không thể khóa admin cuối cùng đang hoạt động.');
u.st=s;save();render()}

function editU(i){const u=S.users[i];if(!u)return;
const opts=(o,v)=>Object.entries(o).map(([k,l])=>`<option value=${k} ${k==v?'selected':''}>${l}</option>`).join('');
dlg(`<h4 style="margin:0 0 10px">Sửa tài khoản</h4>
<label class=uf>Họ và tên<input id=eu_n value="${esc(u.name)}"></label>
<label class=uf>Tên đăng nhập<input id=eu_u value="${esc(u.u)}"></label>
<label class=uf>Chức vụ<select id=eu_r>${opts(R,u.role)}</select></label>
<label class=uf>Trạng thái làm việc<select id=eu_w>${opts(WSM,u.ws||'working')}</select></label>
<label class=uf>Số điện thoại<input id=eu_ph value="${esc(u.ph||'')}"></label>
<label class=uf>Email<input id=eu_em value="${esc(u.em||'')}"></label>
<label class=uf>Địa chỉ<input id=eu_ad value="${esc(u.ad||'')}"></label>
<label class=uf>Mật khẩu mới (để trống nếu không đổi)<input id=eu_p type=password></label>
<div class=row style="margin-top:10px"><button onclick="dx()">Hủy</button><button class=p onclick="saveU(${i})">Lưu</button></div>`);
const bx=$('#dlg>.box');if(bx)bx.style.width='min(520px,100%)'}

function saveU(i){const u=S.users[i];if(!u)return;
const n=$('#eu_n').value.trim(),nu=$('#eu_u').value.trim(),r=$('#eu_r').value,w=$('#eu_w').value,ph=$('#eu_ph').value.trim(),em=$('#eu_em').value.trim(),ad=$('#eu_ad').value.trim(),np=$('#eu_p').value;
if(!n||!nu)return alert('Nhập họ tên và tên đăng nhập.');
if(S.users.some((x,j)=>j!=i&&x.u==nu))return alert('Tên đăng nhập đã tồn tại.');
if(ph&&!/^[0-9+ ]{8,15}$/.test(ph))return alert('Số điện thoại không hợp lệ (8 đến 15 chữ số).');
if(em&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))return alert('Email không hợp lệ.');
if(np&&!uPolicyOk(np))return alert('Mật khẩu mới chưa đạt: tối thiểu 8 ký tự, đủ chữ hoa, chữ thường, số, ký tự đặc biệt.');
if(r!=u.role){
 if(isMe(u)&&u.role=='admin'&&r!='admin')return alert('Không thể đổi chức vụ admin của chính bạn.');
 if(u.role=='admin'&&u.st=='active'&&uOtherActiveAdmins(i)==0)return alert('Không thể đổi chức vụ admin cuối cùng đang hoạt động.');}
Object.assign(u,{name:n,u:nu,role:r,ws:w,ph,em,ad});if(np)u.p=np;
save();logA('Sửa tài khoản',n);dx();render()}

function delU(i){const u=S.users[i];if(!u)return;
if(isMe(u))return alert('Không thể xóa hoặc ngừng hoạt động tài khoản đang đăng nhập.');
if(u.role=='admin'&&u.st=='active'&&uOtherActiveAdmins(i)==0)return alert('Không thể xóa hoặc ngừng admin cuối cùng đang hoạt động.');
if(uHasHist(u)){ask(`Tài khoản "${u.name}" đã có lịch sử hoạt động nên không thể xóa. Ngừng hoạt động tài khoản này? Tài khoản sẽ không đăng nhập được và lịch sử được giữ nguyên.`,()=>{u.st='off';save();logA('Ngừng hoạt động',u.name);render()});return}
ask(`Xóa vĩnh viễn tài khoản "${u.name}"? Tài khoản chưa có lịch sử hoạt động nên có thể xóa.`,()=>{const k=S.users.indexOf(u);if(k>=0)S.users.splice(k,1);save();logA('Xóa tài khoản',u.name);render()})}

function attList(){S.att=S.att||[];return S.att}

function attCfg(){S.cfg.att=S.cfg.att||{start:'08:00',end:'17:00',grace:10,std:8};return S.cfg.att}

function attAdmin(){return !!me&&me.role=='admin'}

function attCanView(){return !!me&&(me.role=='admin'||me.role=='manager')}

function ymd(t){const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}

function hmOf(t){if(!t)return '—';const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}

function atOn(date,hm){const [y,m,d]=date.split('-').map(Number),[hh,mm]=hm.split(':').map(Number);return new Date(y,m-1,d,hh,mm,0,0).getTime()}

function dmy(s){if(!s)return '—';if(s instanceof Date)return String(s.getDate()).padStart(2,'0')+'/'+String(s.getMonth()+1).padStart(2,'0')+'/'+s.getFullYear();if(typeof s==='number'){const dt=new Date(s);return String(dt.getDate()).padStart(2,'0')+'/'+String(dt.getMonth()+1).padStart(2,'0')+'/'+dt.getFullYear()}const p=String(s).split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:String(s)}

function fmtH(h){if(!h)return '0h00';const hh=Math.floor(h),mm=Math.round((h-hh)*60);return hh+'h'+String(mm).padStart(2,'0')}

function attCalc(r){const c=attCfg();r.late=0;r.early=0;r.hours=0;r.ot=0;
 if(r.inAt){r.late=Math.max(0,Math.round((r.inAt-atOn(r.date,c.start))/6e4))}
 if(r.outAt){r.early=Math.max(0,Math.round((atOn(r.date,c.end)-r.outAt)/6e4));r.hours=Math.max(0,(r.outAt-r.inAt)/36e5);r.ot=Math.max(0,r.hours-c.std)}
 r.hours=Math.round(r.hours*100)/100;r.ot=Math.round(r.ot*100)/100;return r}

function attOpenOf(uid){return attList().find(r=>r.uid==uid&&!r.outAt)}

function attWorkDays(month){const [y,m]=month.split('-').map(Number),last=new Date(y,m,0).getDate(),today=ymd(Date.now()),out=[];
 for(let d=1;d<=last;d++){const dt=new Date(y,m-1,d),s=ymd(dt.getTime());if(s>=today)break;if(dt.getDay()===0)continue;out.push(s)}return out}

function attAbsent(month,uid){const days=attWorkDays(month),res=[],recs=attList();
 S.users.filter(u=>u.st!='off'&&(!uid||u.u==uid)).forEach(u=>{const joined=ymd(u.t);days.forEach(d=>{if(d<joined)return;if(!recs.some(r=>r.uid==u.u&&r.date==d))res.push({uid:u.u,name:u.name,date:d})})});return res}

function attStats(month,uid){const c=attCfg(),recs=attList().filter(r=>(!uid||r.uid==uid)&&r.date.startsWith(month)&&r.outAt);
 return{days:recs.length,hours:recs.reduce((s,r)=>s+r.hours,0),late:recs.filter(r=>r.late>c.grace).length,absent:attAbsent(month,uid).length,ot:recs.reduce((s,r)=>s+r.ot,0)}}

function attStatus(r,today){const c=attCfg(),t=[];
 if(!r.outAt&&r.date<today)t.push('Quên kết thúc ca');
 if(!r.outAt&&r.date==today)t.push('Đang trong ca');
 if(r.late>c.grace)t.push('Đi muộn');
 if(r.outAt&&r.early>0)t.push('Về sớm');
 if(r.status=='manual')t.push('Xác nhận quên chấm công');
 if(r.status=='adjusted')t.push('Đã điều chỉnh');
 return t.length?t.join(', '):(r.outAt?'Đúng giờ':'—')}

function attEditInfo(r){const e=(r.edits||[]);if(!e.length)return '—';const l=e[e.length-1];return `${esc(l.by)} · ${hmOf(l.at)} ${dmy(ymd(l.at))}<br><small>${esc(l.reason)}</small>`}

function attStart(){if(!me)return;const now=Date.now(),td=ymd(now);
 if(attOpenOf(me.u))return alert('Bạn đang trong ca làm việc.');
 if(attList().some(r=>r.uid==me.u&&r.date==td&&r.outAt))return alert('Hôm nay bạn đã kết thúc ca. Liên hệ admin nếu cần điều chỉnh.');
 attList().push(attCalc({id:'AT'+(S.seq++),uid:me.u,name:me.name,date:td,inAt:now,outAt:null,src:'self',status:'open',note:'',edits:[]}));
 save();logA('Bắt đầu ca',me.name);render()}

function attEnd(){const r=me&&attOpenOf(me.u);if(!r)return alert('Bạn chưa bắt đầu ca.');
 r.outAt=Date.now();r.status='closed';attCalc(r);save();logA('Kết thúc ca',me.name);render()}

function attEditOpen(id){if(!attAdmin())return;const r=attList().find(x=>x.id==id);if(!r)return;
 dlg(`<h4 style="margin:0 0 10px">Điều chỉnh công</h4>
<div class=uf>Nhân viên<b>${esc(r.name)}</b></div>
<div class=uf>Ngày<b>${dmy(r.date)}</b></div>
<label class=uf>Giờ vào<input type=time id=ae_in value="${r.inAt?hmOf(r.inAt):''}"></label>
<label class=uf>Giờ ra (để trống nếu chưa kết thúc ca)<input type=time id=ae_out value="${r.outAt?hmOf(r.outAt):''}"></label>
<label class=uf>Lý do chỉnh sửa (bắt buộc)<input id=ae_rs></label>
<div class=row style="margin-top:10px"><button onclick="dx()">Hủy</button><button class=p onclick="attSaveEdit('${id}')">Lưu</button></div>`);
 const bx=$('#dlg>.box');if(bx)bx.style.width='min(520px,100%)'}

function attSaveEdit(id){if(!attAdmin())return;const r=attList().find(x=>x.id==id);if(!r)return;
 const vin=$('#ae_in').value,vout=$('#ae_out').value,rs=$('#ae_rs').value.trim();
 if(!vin)return alert('Nhập giờ vào.');if(!rs)return alert('Nhập lý do chỉnh sửa.');
 const from={in:r.inAt?hmOf(r.inAt):'',out:r.outAt?hmOf(r.outAt):''};
 const inAt=atOn(r.date,vin),outAt=vout?atOn(r.date,vout):null;
 if(outAt&&outAt<=inAt)return alert('Giờ ra phải sau giờ vào.');
 r.inAt=inAt;r.outAt=outAt;r.status=outAt?'adjusted':'open';
 r.edits=r.edits||[];r.edits.push({by:me.name,at:Date.now(),reason:rs,from,to:{in:vin,out:vout||''}});
 attCalc(r);save();logA('Điều chỉnh công',r.name);dx();render()}

function attManualOpen(uid,date){if(!attAdmin())return;const u=S.users.find(x=>x.u==uid);if(!u)return;const c=attCfg();
 dlg(`<h4 style="margin:0 0 10px">Xác nhận quên chấm công</h4>
<div class=uf>Nhân viên<b>${esc(u.name)}</b></div>
<div class=uf>Ngày<b>${dmy(date)}</b></div>
<label class=uf>Giờ vào<input type=time id=am_in value="${c.start}"></label>
<label class=uf>Giờ ra<input type=time id=am_out value="${c.end}"></label>
<label class=uf>Lý do xác nhận (bắt buộc)<input id=am_rs></label>
<div class=row style="margin-top:10px"><button onclick="dx()">Hủy</button><button class=p onclick="attSaveManual('${uid}','${date}')">Xác nhận</button></div>`);
 const bx=$('#dlg>.box');if(bx)bx.style.width='min(520px,100%)'}

function attSaveManual(uid,date){if(!attAdmin())return;const u=S.users.find(x=>x.u==uid);if(!u)return;
 const vin=$('#am_in').value,vout=$('#am_out').value,rs=$('#am_rs').value.trim();
 if(!vin||!vout)return alert('Nhập đủ giờ vào và giờ ra.');if(!rs)return alert('Nhập lý do xác nhận.');
 if(date>=ymd(Date.now()))return alert('Chỉ xác nhận công cho ngày đã qua.');
 const inAt=atOn(date,vin),outAt=atOn(date,vout);if(outAt<=inAt)return alert('Giờ ra phải sau giờ vào.');
 attList().push(attCalc({id:'AT'+(S.seq++),uid,name:u.name,date,inAt,outAt,src:'admin',status:'manual',note:rs,edits:[{by:me.name,at:Date.now(),reason:rs,from:null,to:{in:vin,out:vout}}]}));
 save();logA('Xác nhận quên chấm công',u.name);dx();render()}

function attSaveCfg(){if(!attAdmin())return;const c=attCfg();
 const s=$('#ac_s').value,e=$('#ac_e').value,g=Math.max(0,+$('#ac_g').value||0),hh=Math.max(1,+$('#ac_h').value||8);
 if(!s||!e||s>=e)return alert('Giờ kết thúc ca phải sau giờ vào ca.');
 c.start=s;c.end=e;c.grace=g;c.std=hh;attList().forEach(r=>attCalc(r));save();logA('Cấu hình công',s+' – '+e);render()}

function attSet(k,v){attF[k]=v;render()}

/* ===== Bổ sung v90: bảo vệ tài khoản Admin: không tự xóa, không xóa / khóa / hạ quyền Admin cuối cùng; sửa Admin chỉ thông tin cá nhân và đổi mật khẩu sau xác thực ===== */
function adminOthers(i){return S.users.filter((x,j)=>j!=i&&x.role=='admin'&&x.st=='active').length}

function isLastAdmin(i){const u=S.users[i];return !!u&&u.role=='admin'&&adminOthers(i)==0}

function staffActions(u,i){let a='';
 if(u.role=='admin'){
  if(u.st=='active'){if(!isMe(u)&&adminOthers(i)>0)a+=` <button onclick="setU(${i},'locked')">Khóa</button>`}
  else if(u.st=='locked')a+=` <button onclick="setU(${i},'active')">Mở khóa</button>`;
  else a+=` <button onclick="reU(${i})">Kích hoạt</button>`;
 }else{
  a+=u.st=='active'?` <button onclick="setU(${i},'locked')">Khóa</button>`:u.st=='locked'?` <button onclick="setU(${i},'active')">Mở khóa</button>`:` <button onclick="reU(${i})">Kích hoạt</button>`;
 }
 if(!isMe(u)){const last=isLastAdmin(i);a+=` <button class="ib x" title="${last?'Không thể xóa Admin cuối cùng':'Xóa hoặc ngừng hoạt động'}" ${last?'disabled':''} onclick="delU(${i})"><i class="fa-solid fa-trash-can"></i></button>`}
 return a}

function setU(i,s){const u=S.users[i];if(!u)return;
 if(s!='active'&&isMe(u))return alert('Không thể khóa hoặc ngừng hoạt động tài khoản đang đăng nhập.');
 if(s!='active'&&u.role=='admin'&&u.st=='active'&&adminOthers(i)==0)return alert('Không thể khóa Admin cuối cùng trong hệ thống.');
 u.st=s;save();render()}

function delU(i){const u=S.users[i];if(!u)return;
 if(isMe(u))return alert('Admin không thể tự xóa tài khoản của mình.');
 if(isLastAdmin(i))return alert('Không thể xóa Admin cuối cùng trong hệ thống.');
 if(uHasHist(u)){ask(`Tài khoản "${u.name}" đã có lịch sử hoạt động nên không thể xóa. Ngừng hoạt động tài khoản này? Tài khoản sẽ không đăng nhập được và lịch sử được giữ nguyên.`,()=>{u.st='off';save();logA('Ngừng hoạt động',u.name);render()});return}
 ask(`Xóa vĩnh viễn tài khoản "${u.name}"? Tài khoản chưa có lịch sử hoạt động nên có thể xóa.`,()=>{const k=S.users.indexOf(u);if(k>=0)S.users.splice(k,1);save();logA('Xóa tài khoản',u.name);render()})}

function editU(i){const u=S.users[i];if(!u)return;const adm=u.role=='admin';
 const opts=(o,v)=>Object.entries(o).map(([k,l])=>`<option value=${k} ${k==v?'selected':''}>${l}</option>`).join('');
 const pwBlock=adm?(isMe(u)?`<div class=uf><b>Đổi mật khẩu (xác thực bằng mật khẩu hiện tại)</b></div><label class=uf>Mật khẩu hiện tại<input id=eu_cp type=password></label><label class=uf>Mật khẩu mới (để trống nếu không đổi)<input id=eu_p type=password></label>`:`<label class=uf>Mật khẩu mới<input id=eu_p type=password disabled placeholder="Admin tự đổi mật khẩu của mình"></label>`)
  :`<label class=uf>Mật khẩu mới (để trống nếu không đổi)<input id=eu_p type=password></label>`;
 dlg(`<h4 style="margin:0 0 10px">Sửa tài khoản${adm?' Admin':''}</h4>
${adm?'<p class=mut style="margin:0 0 8px">Tài khoản Admin chỉ được sửa thông tin cá nhân và đổi mật khẩu sau khi xác thực.</p>':''}
<label class=uf>Họ và tên<input id=eu_n value="${esc(u.name)}"></label>
<label class=uf>Tên đăng nhập<input id=eu_u value="${esc(u.u)}" ${adm?'disabled':''}></label>
<label class=uf>Chức vụ<select id=eu_r ${adm?'disabled':''}>${opts(R,u.role)}</select></label>
<label class=uf>Trạng thái làm việc<select id=eu_w ${adm?'disabled':''}>${opts(WSM,u.ws||'working')}</select></label>
<label class=uf>Số điện thoại<input id=eu_ph value="${esc(u.ph||'')}"></label>
<label class=uf>Email<input id=eu_em value="${esc(u.em||'')}"></label>
<label class=uf>Địa chỉ<input id=eu_ad value="${esc(u.ad||'')}"></label>
${pwBlock}
<div class=row style="margin-top:10px"><button onclick="dx()">Hủy</button><button class=p onclick="saveU(${i})">Lưu</button></div>`);
 const bx=$('#dlg>.box');if(bx)bx.style.width='min(520px,100%)'}

async function saveU(i){const u=S.users[i];if(!u)return;const adm=u.role=='admin';
 const n=$('#eu_n').value.trim(),ph=$('#eu_ph').value.trim(),em=$('#eu_em').value.trim(),ad=$('#eu_ad').value.trim(),np=$('#eu_p').value;
 if(!n)return alert('Nhập họ tên.');
 if(ph&&!/^[0-9+ ]{8,15}$/.test(ph))return alert('Số điện thoại không hợp lệ (8 đến 15 chữ số).');
 if(em&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))return alert('Email không hợp lệ.');
 if(adm){
  if(np){
   if(!isMe(u))return alert('Chỉ Admin đó mới được đổi mật khẩu của mình.');
   const cp=$('#eu_cp')?$('#eu_cp').value:'';
   if(!uPolicyOk(np))return alert('Mật khẩu mới chưa đạt: tối thiểu 8 ký tự, đủ chữ hoa, chữ thường, số, ký tự đặc biệt.');
   const changed=await jf('/api/auth/change-password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({currentPassword:cp,newPassword:np})});
   if(!changed.ok)return alert(changed.j?.error||'Không thể đổi mật khẩu.');
   // The endpoint rotates the HttpOnly cookie and revokes the old session.
   // Refresh the user and state version before submitting any pending profile edits.
   if(changed.j?.user){
    me=changed.j.user;
    try{localStorage.setItem('nh_user',JSON.stringify(me))}catch(_){}
   }
   if(!await pull())return alert('Mật khẩu đã đổi thành công nhưng chưa đồng bộ được dữ liệu. Hãy tải lại trang để đồng bộ phiên mới.');
   const freshUser=S.users.find(x=>x.u===me.u);
   if(freshUser)Object.assign(freshUser,{name:n,ph,em,ad});
   Object.assign(me,{name:n,ph,em,ad});
   try{localStorage.setItem('nh_user',JSON.stringify(me))}catch(_){}
  }
  Object.assign(u,{name:n,ph,em,ad});
  const freshAfterSync=S.users.find(x=>x.u===u.u);if(freshAfterSync)Object.assign(freshAfterSync,{name:n,ph,em,ad});
  save();logA('Sửa thông tin Admin',n);dx();render();return;
 }
 const nu=$('#eu_u').value.trim(),r=$('#eu_r').value,w=$('#eu_w').value;
 if(!nu)return alert('Nhập tên đăng nhập.');
 if(S.users.some((x,j)=>j!=i&&x.u==nu))return alert('Tên đăng nhập đã tồn tại.');
 if(np&&!uPolicyOk(np))return alert('Mật khẩu mới chưa đạt: tối thiểu 8 ký tự, đủ chữ hoa, chữ thường, số, ký tự đặc biệt.');
 Object.assign(u,{name:n,u:nu,role:r,ws:w,ph,em,ad});if(np)u.p=np;
 save();logA('Sửa tài khoản',n);dx();render()}

/* ===== Bổ sung v91: nút khóa, mở khóa, kích hoạt tài khoản dùng biểu tượng ===== */
function staffActions(u,i){let a='';
 const lockBtn=`<button class=ib title="Khóa tài khoản" aria-label="Khóa tài khoản" onclick="setU(${i},'locked')"><i class="fa-solid fa-lock"></i></button>`;
 const unlockBtn=`<button class=ib title="Mở khóa tài khoản" aria-label="Mở khóa tài khoản" onclick="setU(${i},'active')"><i class="fa-solid fa-lock-open"></i></button>`;
 const actBtn=`<button class=ib title="Kích hoạt tài khoản" aria-label="Kích hoạt tài khoản" onclick="reU(${i})"><i class="fa-solid fa-user-check"></i></button>`;
 if(u.role=='admin'){
  if(u.st=='active'){if(!isMe(u)&&adminOthers(i)>0)a+=' '+lockBtn}
  else if(u.st=='locked')a+=' '+unlockBtn;
  else a+=' '+actBtn;
 }else{
  a+=' '+(u.st=='active'?lockBtn:u.st=='locked'?unlockBtn:actBtn);
 }
 if(!isMe(u)){const last=isLastAdmin(i);a+=` <button class="ib x" title="${last?'Không thể xóa Admin cuối cùng':'Xóa hoặc ngừng hoạt động'}" aria-label="Xóa hoặc ngừng hoạt động" ${last?'disabled':''} onclick="delU(${i})"><i class="fa-solid fa-trash-can"></i></button>`}
 return a}

function attChangePasswordOpen(){
 dlg(`<div class=eu-wrap><div class=eu-hd><h4>Đổi mật khẩu của tôi</h4><div class=v2-sub>Nhập mật khẩu hiện tại để xác nhận trước khi đổi.</div></div>
 <div class=eu-body><div class=eu-sec><div class=eu-grid>
 <label class=uf>Mật khẩu hiện tại<input id=att_cp type=password autocomplete=current-password></label>
 <label class=uf>Mật khẩu mới<input id=att_np type=password autocomplete=new-password></label>
 <label class=uf>Nhập lại mật khẩu mới<input id=att_npc type=password autocomplete=new-password></label>
 </div><div class=eu-note>Mật khẩu mới tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.</div></div></div>
 <div class=eu-ft><button onclick="dx()">Hủy</button><button class=p onclick="attChangePasswordSave()">Cập nhật mật khẩu</button></div></div>`);
 const bx=$('#dlg>.box');if(bx){bx.style.width='min(520px,96vw)';bx.style.maxHeight='94vh';bx.style.overflow='hidden'}
}
async function attChangePasswordSave(){
 const currentPassword=$('#att_cp')?.value||'',newPassword=$('#att_np')?.value||'',confirmPassword=$('#att_npc')?.value||'';
 if(!currentPassword)return alert('Nhập mật khẩu hiện tại.');
 if(!uPolicyOk(newPassword))return alert('Mật khẩu mới phải có ít nhất 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.');
 if(newPassword!==confirmPassword)return alert('Mật khẩu xác nhận không khớp.');
 const result=await jf('/api/auth/change-password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({currentPassword,newPassword})});
 if(!result.ok)return alert(result.j?.error||'Không thể đổi mật khẩu.');
 if(result.j?.user){
  me=result.j.user;
  try{localStorage.setItem('nh_user',JSON.stringify(me))}catch(_){}
 }
 const synced=await pull();
 dx();
 if(!synced){toast('Mật khẩu đã đổi và phiên mới đã được cấp. Hãy tải lại trang để đồng bộ dữ liệu.','warn',6000);return}
 toast('Đổi mật khẩu thành công. Phiên mới đã được đồng bộ; các phiên đăng nhập khác đã bị thu hồi.','ok');
}

function qlTabs(){return attCanView()?['staff','att','stat']:['att']}

function qlSetTab(t){qlF.tab=t;staffFb=false;render()}

function qlFilter(k,v){qlF[k]=v;render()}

function qlKey(u){return u.st=='off'?'off':u.st=='locked'?'locked':(u.ws||'working')}

function qlLockBtn(u,i){
 if(u.role=='admin'&&u.st=='active'&&(isMe(u)||adminOthers(i)==0))return '';
 if(u.st=='active')return `<button class=ib title="Khóa tài khoản" aria-label="Khóa tài khoản" onclick="setU(${i},'locked')"><i class="fa-solid fa-lock"></i></button>`;
 if(u.st=='locked')return `<button class=ib title="Mở khóa tài khoản" aria-label="Mở khóa tài khoản" onclick="setU(${i},'active')"><i class="fa-solid fa-lock-open"></i></button>`;
 return `<button class=ib title="Kích hoạt tài khoản" aria-label="Kích hoạt tài khoản" onclick="reU(${i})"><i class="fa-solid fa-user-check"></i></button>`}

function qlDelBtn(u,i){if(isMe(u))return '';const last=isLastAdmin(i);
 return `<button class="ib x" title="${last?'Không thể xóa Admin cuối cùng':'Xóa hoặc ngừng hoạt động'}" aria-label="Xóa hoặc ngừng hoạt động" ${last?'disabled':''} onclick="delU(${i})"><i class="fa-solid fa-trash-can"></i></button>`}

function qlViewOpen(i){const u=S.users[i];if(!u)return;const m=attF.month||ymd(Date.now()).slice(0,7),s=attStats(m,u.u);
 dlg(`<h4 style="margin:0 0 10px">Thông tin nhân viên</h4>
<div class=uf>Họ và tên<b>${esc(u.name)}</b></div>
<div class=uf>Tên đăng nhập<b>${esc(u.u)}</b></div>
<div class=uf>Chức vụ<b>${R[u.role]}</b></div>
<div class=uf>Trạng thái làm việc<b>${WSM[u.ws||'working']}</b></div>
<div class=uf>Trạng thái tài khoản<b>${ASM[u.st]||u.st}</b></div>
<div class=uf>Số điện thoại<b>${esc(u.ph||'—')}</b></div>
<div class=uf>Email<b>${esc(u.em||'—')}</b></div>
<div class=uf>Địa chỉ<b>${esc(u.ad||'—')}</b></div>
<div class=uf>Đăng nhập gần nhất<b>${uLastLogin(u)}</b></div>
<div class=uf>Công trong tháng<b>${s.days} ngày · ${fmtH(s.hours)} · ${s.late} lần đi muộn</b></div>
<div class=row style="margin-top:10px"><button class=p onclick="dx()">Đóng</button></div>`);
 const bx=$('#dlg>.box');if(bx)bx.style.width='min(520px,100%)'}

function qlAddOpen(){if(!attAdmin())return;
 dlg(`<h4 style="margin:0 0 10px">Thêm nhân viên</h4>
<label class=uf>Họ và tên<input id=qa_n></label>
<label class=uf>Tên đăng nhập<input id=qa_u></label>
<label class=uf>Chức vụ<select id=qa_r>${Object.entries(R).map(([k,v])=>`<option value=${k}>${v}</option>`).join('')}</select></label>
<label class=uf>Mật khẩu khởi tạo<input id=qa_p type=password></label>
<p class=mut style="font-size:13px;margin:0 0 8px">Mật khẩu tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.</p>
<div class=row style="margin-top:10px"><button onclick="dx()">Hủy</button><button class=p onclick="qlAddSave()">Tạo nhân viên</button></div>`);
 const bx=$('#dlg>.box');if(bx)bx.style.width='min(480px,100%)'}

function qlAddSave(){if(!attAdmin())return;const n=$('#qa_n').value.trim(),u=$('#qa_u').value.trim(),p=$('#qa_p').value,r=$('#qa_r').value;
 if(!n||!u)return alert('Nhập họ tên và tên đăng nhập.');
 if(S.users.some(x=>x.u==u))return alert('Tên đăng nhập đã tồn tại.');
 if(!uPolicyOk(p))return alert('Mật khẩu chưa đạt: tối thiểu 8 ký tự, đủ chữ hoa, chữ thường, số, ký tự đặc biệt.');
 S.users.push({name:n,u,p,role:r,st:'active',t:Date.now(),ws:'working',ph:'',em:'',ad:''});save();logA('Tạo tài khoản',n);dx();render()}

function qlStaffTab(){
 const admin=attAdmin(),q=(qlF.q||'').trim().toLowerCase(),rf=qlF.role||'',wf=qlF.ws||'',month=attF.month||ymd(Date.now()).slice(0,7);
 const rows=S.users.map((u,i)=>[u,i]).filter(([u])=>(!q||(u.name+' '+u.u).toLowerCase().includes(q))&&(!rf||u.role==rf)&&(!wf||qlKey(u)==wf));
 const cnt=f=>S.users.filter(f).length;
 const stats=`<div class=qlstats>
  <div class=qlst style="--c:var(--pri)"><i class="fa-solid fa-users"></i><div><small>Tổng nhân viên</small><b>${S.users.length}</b></div></div>
  <div class=qlst style="--c:var(--ok)"><i class="fa-solid fa-circle-check"></i><div><small>Đang làm việc</small><b>${cnt(u=>u.st=='active'&&(u.ws||'working')=='working')}</b></div></div>
  <div class=qlst style="--c:var(--w)"><i class="fa-solid fa-plane-departure"></i><div><small>Đang nghỉ phép</small><b>${cnt(u=>u.st=='active'&&u.ws=='leave')}</b></div></div>
  <div class=qlst style="--c:var(--mut)"><i class="fa-solid fa-circle-pause"></i><div><small>Ngừng hoạt động</small><b>${cnt(u=>u.st=='off')}</b></div></div></div>`;
 const bar=`<div class=qlbar>
  <input id=qlq class="qlin qlq" placeholder="Tìm kiếm nhân viên..." value="${esc(qlF.q||'')}" oninput="qlF.q=this.value;render();refocus('qlq')">
  <select class=qlin onchange="qlFilter('role',this.value)"><option value="">Tất cả chức vụ</option>${Object.entries(R).map(([k,v])=>`<option value=${k} ${k==rf?'selected':''}>${v}</option>`).join('')}</select>
  <select class=qlin onchange="qlFilter('ws',this.value)"><option value="">Tất cả trạng thái</option>${Object.entries(WSM).map(([k,v])=>`<option value=${k} ${k==wf?'selected':''}>${v}</option>`).join('')}<option value=locked ${wf=='locked'?'selected':''}>Đã khóa</option><option value=off ${wf=='off'?'selected':''}>Ngừng hoạt động</option></select>
  <input class=qlin type=month value="${month}" onchange="attSet('month',this.value)">
  <button class="p qlbtn" onclick="render()"><i class="fa-solid fa-filter"></i> Lọc</button>
  ${admin?`<button class="p qlbtn" onclick="qlAddOpen()"><i class="fa-solid fa-plus"></i> Thêm nhân viên</button>`:''}</div>`;
 const trs=rows.map(([u,i])=>{const k=qlKey(u);const sl=k=='off'?'Ngừng hoạt động':k=='locked'?'Đã khóa':WSM[k];
  return `<tr style="${u.st!='active'?'opacity:.7':''}"><td><b>${esc(u.name)}</b></td><td><span class=qlpill style="--c:${qlRC[u.role]||'var(--mut)'}">${R[u.role]}</span></td><td class=col-ph>${esc(u.ph||'—')}</td><td class=col-em>${esc(u.em||'—')}</td><td><span class=qlpill style="--c:${qlSC[k]||'var(--mut)'}">${sl}</span></td><td class=col-st>${dmy(ymd(u.t))}</td><td class=qlact><button class=ib title="Xem chi tiết" aria-label="Xem chi tiết" onclick="qlViewOpen(${i})"><i class="fa-solid fa-eye"></i></button>${admin?`<button class=ib title="Sửa tài khoản" aria-label="Sửa tài khoản" onclick="editU(${i})"><i class="fa-solid fa-pen"></i></button>`:''}${admin?qlLockBtn(u,i):''}${admin?qlDelBtn(u,i):''}</td></tr>`}).join('');
 return stats+bar+`<section class=v2w-panel style="padding:0;overflow:hidden"><div class=sc><table><tr><th>Họ và tên</th><th>Chức vụ</th><th class=col-ph>Số điện thoại</th><th class=col-em>Email</th><th>Trạng thái</th><th class=col-st>Ngày vào làm</th><th style="text-align:center">Thao tác</th></tr>${trs||'<tr><td colspan=7 class=mut>Không có nhân viên phù hợp.</td></tr>'}</table></div></section>`}

function qlStatTab(){
 const month=attF.month||ymd(Date.now()).slice(0,7);
 const data=S.users.filter(u=>u.st!='off').map(u=>({u,s:attStats(month,u.u)}));
 const T=data.reduce((a,x)=>({d:a.d+x.s.days,h:a.h+x.s.hours,l:a.l+x.s.late,n:a.n+x.s.absent,o:a.o+x.s.ot}),{d:0,h:0,l:0,n:0,o:0});
 const cards=`<div class=qlstats>
  <div class=qlst style="--c:var(--pri)"><i class="fa-solid fa-calendar-check"></i><div><small>Tổng số ngày công</small><b>${T.d}</b></div></div>
  <div class=qlst style="--c:var(--ok)"><i class="fa-solid fa-clock"></i><div><small>Giờ làm</small><b>${fmtH(T.h)}</b></div></div>
  <div class=qlst style="--c:var(--w)"><i class="fa-solid fa-person-walking-luggage"></i><div><small>Đi muộn</small><b>${T.l}</b></div></div>
  <div class=qlst style="--c:#5b7f9b"><i class="fa-solid fa-calendar-xmark"></i><div><small>Nghỉ</small><b>${T.n}</b></div></div>
  <div class=qlst style="--c:var(--mut)"><i class="fa-solid fa-hourglass-half"></i><div><small>Tăng ca</small><b>${fmtH(T.o)}</b></div></div></div>`;
 const bar=`<div class=qlbar><input class=qlin type=month value="${month}" onchange="attSet('month',this.value)"></div>`;
 const trs=data.map(({u,s})=>`<tr><td><b>${esc(u.name)}</b></td><td><span class=qlpill style="--c:${qlRC[u.role]||'var(--mut)'}">${R[u.role]}</span></td><td>${s.days}</td><td>${fmtH(s.hours)}</td><td>${s.late}</td><td>${s.absent}</td><td>${fmtH(s.ot)}</td></tr>`).join('');
 return cards+bar+`<section class=v2w-panel style="padding:0;overflow:hidden"><div class=sc><table><tr><th>Họ và tên</th><th>Chức vụ</th><th>Ngày công</th><th>Giờ làm</th><th>Đi muộn</th><th>Nghỉ</th><th>Tăng ca</th></tr>${trs||'<tr><td colspan=7 class=mut>Chưa có nhân viên.</td></tr>'}</table></div></section>`}

function qlAttBody(){return qlAttOld().replace(/^<div><h3[\s\S]*?<\/div><\/div>/,'')}

function qlStaffTab(){
 const admin=attAdmin(),q=(qlF.q||'').trim().toLowerCase(),rf=qlF.role||'',wf=qlF.ws||'',month=attF.month||ymd(Date.now()).slice(0,7);
 const rows=S.users.map((u,i)=>[u,i]).filter(([u])=>(!q||(u.name+' '+u.u).toLowerCase().includes(q))&&(!rf||u.role==rf)&&(!wf||qlKey(u)==wf));
 const st=pg('qlstaff',rows.length,10),page=rows.slice(st,st+10);
 const cnt=f=>S.users.filter(f).length;
 const stats=`<div class=qlstats>
  <div class=qlst style="--c:var(--pri)"><i class="fa-solid fa-users"></i><div><small>Tổng nhân viên</small><b>${S.users.length}</b></div></div>
  <div class=qlst style="--c:var(--ok)"><i class="fa-solid fa-circle-check"></i><div><small>Đang làm việc</small><b>${cnt(u=>u.st=='active'&&(u.ws||'working')=='working')}</b></div></div>
  <div class=qlst style="--c:var(--w)"><i class="fa-solid fa-plane-departure"></i><div><small>Đang nghỉ phép</small><b>${cnt(u=>u.st=='active'&&u.ws=='leave')}</b></div></div>
  <div class=qlst style="--c:var(--mut)"><i class="fa-solid fa-circle-pause"></i><div><small>Ngừng hoạt động</small><b>${cnt(u=>u.st=='off')}</b></div></div></div>`;
 const bar=`<details class="rp-fbox staff-fbox"${(devType()!='phone'||staffFb)?' open':''} ontoggle="if(devType()=='phone')staffFb=this.open">
  <summary class=rp-fsum><span class=rp-fi><i class="fa-solid fa-filter"></i></span><span>Bộ lọc</span><i class="fa-solid fa-chevron-up rp-fch"></i></summary>
  <div class="qlbar staff-fbody">
   <div class=qlsearch><i class="fa-solid fa-magnifying-glass"></i><input id=qlq class="qlin" placeholder="Tìm kiếm nhân viên..." value="${esc(qlF.q||'')}" oninput="qlF.q=this.value;PG.qlstaff=0;render();refocus('qlq')"></div>
   <div class=staff-frow2>
    <select class="qlin staff-frole" onchange="qlFilter('role',this.value)"><option value="">Tất cả chức vụ</option>${Object.entries(R).map(([k,v])=>`<option value=${k} ${k==rf?'selected':''}>${v}</option>`).join('')}</select>
    <select class="qlin staff-fws" onchange="qlFilter('ws',this.value)"><option value="">Tất cả trạng thái</option>${Object.entries(WSM).map(([k,v])=>`<option value=${k} ${k==wf?'selected':''}>${v}</option>`).join('')}<option value=locked ${wf=='locked'?'selected':''}>Đã khóa</option><option value=off ${wf=='off'?'selected':''}>Ngừng hoạt động</option></select>
   </div>
   <div class=staff-frow3>
    <input class="qlin staff-fm" type=month value="${month}" onchange="attSet('month',this.value)">
    <button class="p qlbtn staff-fclr" onclick="qlClear()" ${qlHasFilter()?'':'disabled'}>Xóa lọc</button>
   </div>
  </div>
 </details>`;
 const trs=page.map(([u,i])=>{const k=qlKey(u);const sl=k=='off'?'Ngừng hoạt động':k=='locked'?'Đã khóa':WSM[k];
  return `<tr style="${u.st!='active'?'opacity:.7':''}"><td><b>${esc(u.name)}</b></td><td><span class=qlpill style="--c:${qlRC[u.role]||'var(--mut)'}">${R[u.role]}</span></td><td class=col-ph>${esc(u.ph||'—')}</td><td class=col-em>${esc(u.em||'—')}</td><td><span class=qlpill style="--c:${qlSC[k]||'var(--mut)'}">${sl}</span></td><td class=col-st>${dmy(ymd(u.t))}</td><td class=qlact><button class=ib title="Xem chi tiết" aria-label="Xem chi tiết" onclick="qlViewOpen(${i})"><i class="fa-solid fa-eye"></i></button>${admin?`<button class=ib title="Sửa tài khoản" aria-label="Sửa tài khoản" onclick="editU(${i})"><i class="fa-solid fa-pen"></i></button>`:''}${admin?qlLockBtn(u,i):''}${admin?qlDelBtn(u,i):''}</td></tr>`}).join('');
 return stats+bar+`<section class=v2w-panel style="padding:0;overflow:hidden"><div class=sc><table><tr><th>Họ và tên</th><th>Chức vụ</th><th class=col-ph>Số điện thoại</th><th class=col-em>Email</th><th>Trạng thái</th><th class=col-st>Ngày vào làm</th><th style="text-align:center">Thao tác</th></tr>${trs||'<tr><td colspan=7 class=mut>Không có nhân viên phù hợp.</td></tr>'}</table></div>${pgBar(rows.length,10,PG.qlstaff,'nhân viên','PG.qlstaff')}</section>`}

function qlFilter(k,v){qlF[k]=v;PG.qlstaff=0;render()}

function editU(i){const u=S.users[i];if(!u)return;const adm=u.role=='admin',self=isMe(u);
 const opts=(o,v)=>Object.entries(o).map(([k,l])=>`<option value=${k} ${k==v?'selected':''}>${l}</option>`).join('');
 const pwFields=adm
  ?(self
    ?`<div class=eu-note>Đổi mật khẩu của chính bạn cần nhập đúng mật khẩu hiện tại.</div>
      <label class=uf>Mật khẩu hiện tại<input id=eu_cp type=password></label>
      <label class=uf>Mật khẩu mới (để trống nếu không đổi)<input id=eu_p type=password></label>`
    :`<div class=eu-note>Chỉ Admin đó mới được đổi mật khẩu của mình.</div>
      <label class=uf>Mật khẩu mới<input id=eu_p type=password disabled placeholder="Không thể đổi"></label>`)
  :`<label class="uf eu-full">Mật khẩu mới (để trống nếu không đổi)<input id=eu_p type=password></label>`;
 dlg(`<div class=eu-wrap>
  <div class=eu-hd><h4>Sửa thông tin nhân viên</h4><div class=v2-sub>${adm?'Tài khoản Admin: chỉ sửa thông tin cá nhân và đổi mật khẩu sau khi xác thực.':'Cập nhật thông tin tài khoản, chức vụ và liên hệ.'}</div></div>
  <div class=eu-body>
   <div class=eu-sec><div class=eu-st>Thông tin tài khoản</div><div class=eu-grid>
    <label class=uf>Họ và tên<input id=eu_n value="${esc(u.name)}"></label>
    <label class=uf>Tên đăng nhập<input id=eu_u value="${esc(u.u)}" ${adm?'disabled':''}></label>
    <label class=uf>Chức vụ<select id=eu_r ${adm?'disabled':''}>${opts(R,u.role)}</select></label>
    <label class=uf>Trạng thái làm việc<select id=eu_w ${adm?'disabled':''}>${opts(WSM,u.ws||'working')}</select></label>
   </div></div>
   <div class=eu-sec><div class=eu-st>Thông tin liên hệ</div><div class=eu-grid>
    <label class=uf>Số điện thoại<input id=eu_ph value="${esc(u.ph||'')}"></label>
    <label class=uf>Email<input id=eu_em value="${esc(u.em||'')}"></label>
    <label class="uf eu-full">Địa chỉ<input id=eu_ad value="${esc(u.ad||'')}"></label>
   </div></div>
   <div class=eu-sec><div class=eu-st>Mật khẩu</div><div class=eu-grid>${pwFields}</div></div>
  </div>
  <div class=eu-ft><button onclick="dx()">Hủy</button><button class=p onclick="saveU(${i})">Lưu thay đổi</button></div>
 </div>`);
 const bx=$('#dlg>.box');if(bx){bx.style.width='min(720px,96vw)';bx.style.maxHeight='94vh';bx.style.overflow='hidden'}}

/* ===== Bổ sung v99: form Thêm nhân viên có bố cục giống form Sửa thông tin nhân viên ===== */
function qlAddOpen(){if(!attAdmin())return;
 const opts=(o,v)=>Object.entries(o).map(([k,l])=>`<option value=${k} ${k==v?'selected':''}>${l}</option>`).join('');
 dlg(`<div class=eu-wrap>
  <div class=eu-hd><h4>Thêm nhân viên</h4><div class=v2-sub>Tạo tài khoản mới và nhập thông tin liên hệ. Có thể chỉnh sửa lại sau khi tạo.</div></div>
  <div class=eu-body>
   <div class=eu-sec><div class=eu-st>Thông tin tài khoản</div><div class=eu-grid>
    <label class=uf>Họ và tên<input id=qa_n></label>
    <label class=uf>Tên đăng nhập<input id=qa_u></label>
    <label class=uf>Chức vụ<select id=qa_r>${opts(R,'waiter')}</select></label>
    <label class=uf>Trạng thái làm việc<select id=qa_w>${opts(WSM,'working')}</select></label>
   </div></div>
   <div class=eu-sec><div class=eu-st>Thông tin liên hệ</div><div class=eu-grid>
    <label class=uf>Số điện thoại<input id=qa_ph></label>
    <label class=uf>Email<input id=qa_em></label>
    <label class="uf eu-full">Địa chỉ<input id=qa_ad></label>
   </div></div>
   <div class=eu-sec><div class=eu-st>Mật khẩu</div><div class=eu-grid>
    <div class="eu-note">Mật khẩu tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt. Nhân viên có thể đổi sau khi đăng nhập.</div>
    <label class="uf eu-full">Mật khẩu khởi tạo<input id=qa_p type=password></label>
   </div></div>
  </div>
  <div class=eu-ft><button onclick="dx()">Hủy</button><button class=p onclick="qlAddSave()">Tạo nhân viên</button></div>
 </div>`);
 const bx=$('#dlg>.box');if(bx){bx.style.width='min(720px,96vw)';bx.style.maxHeight='94vh';bx.style.overflow='hidden'}}

function qlAddSave(){if(!attAdmin())return;
 const n=$('#qa_n').value.trim(),u=$('#qa_u').value.trim(),p=$('#qa_p').value,r=$('#qa_r').value,w=$('#qa_w').value,
  ph=$('#qa_ph').value.trim(),em=$('#qa_em').value.trim(),ad=$('#qa_ad').value.trim();
 if(!n||!u)return alert('Nhập họ tên và tên đăng nhập.');
 if(S.users.some(x=>x.u==u))return alert('Tên đăng nhập đã tồn tại.');
 if(ph&&!/^[0-9+ ]{8,15}$/.test(ph))return alert('Số điện thoại không hợp lệ (8 đến 15 chữ số).');
 if(em&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))return alert('Email không hợp lệ.');
 if(!uPolicyOk(p))return alert('Mật khẩu chưa đạt: tối thiểu 8 ký tự, đủ chữ hoa, chữ thường, số, ký tự đặc biệt.');
 S.users.push({name:n,u,p,role:r,st:'active',t:Date.now(),ws:w,ph,em,ad});save();logA('Tạo tài khoản',n);dx();render()}

function qlViewOpen(i){const u=S.users[i];if(!u)return;
 const m=attF.month||ymd(Date.now()).slice(0,7),s=attStats(m,u.u);
 const wsTxt=u.st=='off'?'Ngừng hoạt động':u.st=='locked'?'Đã khóa':(WSM[u.ws||'working']||'—');
 const f=(l,v,cls='')=>`<div class="vw-f ${cls}"><div class=vw-l>${l}</div><div class=vw-v>${v}</div></div>`;
 dlg(`<div class=eu-wrap>
  <div class=eu-hd><h4>${esc(u.name)}</h4><div class=v2-sub>${R[u.role]} · ${ASM[u.st]||u.st}</div></div>
  <div class=eu-body>
   <div class=eu-sec><div class=eu-st>Thông tin tài khoản</div>
    <div class=eu-grid>
     ${f('Họ và tên',esc(u.name))}
     ${f('Tên đăng nhập',esc(u.u))}
     ${f('Chức vụ',R[u.role],'vw-full')}
    </div>
    <div class="att-view-row1 att-status-row" style="margin-top:10px;margin-bottom:0!important">
     ${f('Trạng thái làm việc',wsTxt)}
     ${f('Trạng thái tài khoản',ASM[u.st]||u.st)}
    </div>
   </div>
   <div class=eu-sec><div class=eu-st>Thông tin liên hệ</div><div class=eu-grid>
    ${f('Số điện thoại',esc(u.ph||'—'))}
    ${f('Email',esc(u.em||'—'))}
    ${f('Địa chỉ',esc(u.ad||'—'),'vw-full')}
   </div></div>
   <div class=eu-sec><div class=eu-st>Hoạt động</div><div class="att-view-row1 att-act-row">
    ${f('Ngày vào làm',dmy(ymd(u.t)))}
    ${f('Đăng nhập gần nhất',uLastLogin(u))}
   </div></div>
   <div class=eu-sec><div class=eu-st>Chấm công tháng ${m.slice(5)}/${m.slice(0,4)}</div>
    <div class=att-view-row1>
     ${f('Ngày công',s.days)}
     ${f('Giờ làm',fmtH(s.hours))}
    </div>
    <div class=att-view-row2>
     ${f('Đi muộn',s.late)}
     ${f('Nghỉ',s.absent)}
     ${f('Tăng ca',fmtH(s.ot))}
    </div>
   </div>
  </div>
  <div class=eu-ft>${attAdmin()?`<button onclick="editU(${i})"><i class="fa-solid fa-pen"></i> Sửa thông tin</button>`:''}<button class=p onclick="dx()">Đóng</button></div>
 </div>`);
 const bx=$('#dlg>.box');if(bx){bx.style.width='min(720px,96vw)';bx.style.maxHeight='94vh';bx.style.overflow='hidden'}}

function attWeekday(d){const [y,m,dd]=d.split('-').map(Number);return XL_WD[new Date(y,m-1,dd).getDay()]}

function xl2(x){return Math.round((x||0)*100)/100}

function attEmpSheet(u,month){
 const c=attCfg(),s=attStats(month,u.u),recs=attList().filter(r=>r.uid==u.u&&r.date.startsWith(month)).sort((a,b)=>a.date.localeCompare(b.date)||a.inAt-b.inAt),abs=attAbsent(month,u.u),today=ymd(Date.now());
 const rows=[];
 rows.push([{v:'BẢNG CÔNG NHÂN VIÊN',b:true}]);
 rows.push([`Họ và tên: ${u.name}`]);
 rows.push([`Tên đăng nhập: ${u.u}`]);
 rows.push([`Chức vụ: ${R[u.role]||u.role}`]);
 rows.push([`Tháng: ${month.slice(5)}/${month.slice(0,4)}`]);
 rows.push([`Ca chuẩn: ${c.start} – ${c.end} · Đi muộn cho phép: ${c.grace} phút · Giờ công chuẩn: ${c.std} giờ/ngày`]);
 rows.push([]);
 rows.push(['Ngày','Thứ','Giờ vào','Giờ ra','Số giờ làm','Đi muộn (phút)','Về sớm (phút)','Tăng ca (giờ)','Trạng thái','Chỉnh sửa gần nhất','Lý do chỉnh sửa'].map(x=>({v:x,b:true})));
 recs.forEach(r=>{const last=(r.edits||[]).slice(-1)[0];
  rows.push([dmy(r.date),attWeekday(r.date),hmOf(r.inAt),hmOf(r.outAt),r.outAt?xl2(r.hours):'',r.late>c.grace?r.late:0,(r.outAt&&r.early>0)?r.early:0,r.ot>0?xl2(r.ot):0,attStatus(r,today),last?`${last.by} · ${hmOf(last.at)} ${dmy(ymd(last.at))}`:'',last?last.reason:'']);});
 abs.forEach(a=>rows.push([dmy(a.date),attWeekday(a.date),'','',0,0,0,0,'Nghỉ (chưa chấm công)','','']));
 rows.push([]);
 rows.push([{v:'TỔNG HỢP',b:true}]);
 rows.push(['Số ngày công',s.days]);
 rows.push(['Tổng số giờ làm',xl2(s.hours)]);
 rows.push(['Số lần đi muộn',s.late]);
 rows.push(['Số ngày nghỉ',s.absent]);
 rows.push(['Số giờ tăng ca',xl2(s.ot)]);
 const nm=('NV '+u.name).replace(/\s+/g,' ');
 return {name:nm,rows,widths:[12,12,10,10,12,14,14,14,26,30,36]}}

function attSummarySheet(users,month){
 const rows=[];
 rows.push([{v:`TỔNG HỢP CÔNG NHÂN VIÊN THÁNG ${month.slice(5)}/${month.slice(0,4)}`,b:true}]);
 rows.push([]);
 rows.push(['Họ và tên','Tên đăng nhập','Chức vụ','Ngày công','Tổng giờ làm','Số lần đi muộn','Số ngày nghỉ','Giờ tăng ca'].map(x=>({v:x,b:true})));
 users.forEach(u=>{const s=attStats(month,u.u);rows.push([u.name,u.u,R[u.role]||u.role,s.days,xl2(s.hours),s.late,s.absent,xl2(s.ot)])});
 return {name:'Tổng hợp',rows,widths:[24,16,20,12,14,16,14,14]}}

async function attDownload(filename,bytes){
 let dl=null;
 if(window.claude&&typeof window.claude.use==='function'){try{dl=await window.claude.use('downloads')}catch(e){dl=null}
  if(!dl){toast('Không thể xuất tệp trong chế độ xem này.','err');return}
  try{await dl.save({filename,data:bytes});toast('Đã xuất '+filename,'ok')}
  catch(e){const code=e&&e.code;if(code=='declined')toast('Đã hủy lưu tệp.','err');else toast('Không thể lưu tệp Excel.','err')}
  return}
 const blob=new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
 const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
 toast('Đã xuất '+filename,'ok')}

function attExportUsers(users){if(!attCanView())return;const month=attF.month||ymd(Date.now()).slice(0,7);
 if(!users.length)return alert('Không có nhân viên để xuất.');
 const sheets=[attSummarySheet(users,month)].concat(users.map(u=>attEmpSheet(u,month)));
 const fname=users.length==1?`bang-cong-${users[0].u.replace(/[^A-Za-z0-9_-]/g,'_')}-${month}.xlsx`:`tong-hop-cong-${month}.xlsx`;
 attDownload(fname,xlBuild(sheets))}

function attExportOne(i){const u=S.users[i];if(!u)return;attExportUsers([u])}

function attExportAll(){attExportUsers(S.users.filter(u=>u.st!='off'))}

function qlStaffTab(){
 const admin=attAdmin(),view=attCanView(),q=(qlF.q||'').trim().toLowerCase(),rf=qlF.role||'',wf=qlF.ws||'',month=attF.month||ymd(Date.now()).slice(0,7);
 const rows=S.users.map((u,i)=>[u,i]).filter(([u])=>(!q||(u.name+' '+u.u).toLowerCase().includes(q))&&(!rf||u.role==rf)&&(!wf||qlKey(u)==wf));
 const st=pg('qlstaff',rows.length,10),page=rows.slice(st,st+10);
 const cnt=f=>S.users.filter(f).length;
 const stats=`<div class=qlstats>
  <div class=qlst style="--c:var(--pri)"><i class="fa-solid fa-users"></i><div><small>Tổng nhân viên</small><b>${S.users.length}</b></div></div>
  <div class=qlst style="--c:var(--ok)"><i class="fa-solid fa-circle-check"></i><div><small>Đang làm việc</small><b>${cnt(u=>u.st=='active'&&(u.ws||'working')=='working')}</b></div></div>
  <div class=qlst style="--c:var(--w)"><i class="fa-solid fa-plane-departure"></i><div><small>Đang nghỉ phép</small><b>${cnt(u=>u.st=='active'&&u.ws=='leave')}</b></div></div>
  <div class=qlst style="--c:var(--mut)"><i class="fa-solid fa-circle-pause"></i><div><small>Ngừng hoạt động</small><b>${cnt(u=>u.st=='off')}</b></div></div></div>`;
 const bar=`<details class="rp-fbox staff-fbox"${(devType()!='phone'||staffFb)?' open':''} ontoggle="if(devType()=='phone')staffFb=this.open">
  <summary class=rp-fsum><span class=rp-fi><i class="fa-solid fa-filter"></i></span><span>Bộ lọc</span><i class="fa-solid fa-chevron-up rp-fch"></i></summary>
  <div class="qlbar staff-fbody">
   <div class=qlsearch><i class="fa-solid fa-magnifying-glass"></i><input id=qlq class="qlin" placeholder="Tìm kiếm nhân viên..." value="${esc(qlF.q||'')}" oninput="qlF.q=this.value;PG.qlstaff=0;render();refocus('qlq')"></div>
   <div class=staff-frow2>
    <select class="qlin staff-frole" onchange="qlFilter('role',this.value)"><option value="">Tất cả chức vụ</option>${Object.entries(R).map(([k,v])=>`<option value=${k} ${k==rf?'selected':''}>${v}</option>`).join('')}</select>
    <select class="qlin staff-fws" onchange="qlFilter('ws',this.value)"><option value="">Tất cả trạng thái</option>${Object.entries(WSM).map(([k,v])=>`<option value=${k} ${k==wf?'selected':''}>${v}</option>`).join('')}<option value=locked ${wf=='locked'?'selected':''}>Đã khóa</option><option value=off ${wf=='off'?'selected':''}>Ngừng hoạt động</option></select>
   </div>
   <div class=staff-frow3>
    <input class="qlin staff-fm" type=month value="${month}" onchange="attSet('month',this.value)">
    <button class="p qlbtn staff-fclr" onclick="qlClear()" ${qlHasFilter()?'':'disabled'}>Xóa lọc</button>
   </div>
  </div>
 </details>`;
 const trs=page.map(([u,i])=>{const k=qlKey(u);const sl=k=='off'?'Ngừng hoạt động':k=='locked'?'Đã khóa':WSM[k];
  return `<tr style="${u.st!='active'?'opacity:.7':''}"><td><b>${esc(u.name)}</b></td><td><span class=qlpill style="--c:${qlRC[u.role]||'var(--mut)'}">${R[u.role]}</span></td><td class=col-ph>${esc(u.ph||'—')}</td><td class=col-em>${esc(u.em||'—')}</td><td><span class=qlpill style="--c:${qlSC[k]||'var(--mut)'}">${sl}</span></td><td class=col-st>${dmy(ymd(u.t))}</td><td class=qlact><button class=ib title="Xem chi tiết" aria-label="Xem chi tiết" onclick="qlViewOpen(${i})"><i class="fa-solid fa-eye"></i></button>${view?`<button class=ib title="Xuất công ra Excel" aria-label="Xuất công ra Excel" onclick="attExportOne(${i})"><i class="fa-solid fa-file-excel"></i></button>`:''}${admin?qlLockBtn(u,i):''}${admin?qlDelBtn(u,i):''}</td></tr>`}).join('');
 return stats+bar+`<section class=v2w-panel style="padding:0;overflow:hidden"><div class=sc><table><tr><th>Họ và tên</th><th>Chức vụ</th><th class=col-ph>Số điện thoại</th><th class=col-em>Email</th><th>Trạng thái</th><th class=col-st>Ngày vào làm</th><th style="text-align:center">Thao tác</th></tr>${trs||'<tr><td colspan=7 class=mut>Không có nhân viên phù hợp.</td></tr>'}</table></div>${pgBar(rows.length,10,PG.qlstaff,'nhân viên','PG.qlstaff')}</section>`}

function qlClear(){qlF.q='';qlF.role='';qlF.ws='';PG.qlstaff=0;render()}

function attExportUsers(users){if(!attCanView())return;const month=attF.month||ymd(Date.now()).slice(0,7);
 if(!users.length)return alert('Không có nhân viên để xuất.');
 const fname=users.length==1?`bang-cong-${users[0].u.replace(/[^A-Za-z0-9_-]/g,'_')}-${month}.xlsx`:`tong-hop-cong-${month}.xlsx`;
 attPending={users,month,fname};
 dlg(`<div class=eu-wrap>
  <div class=eu-hd><h4>Xác nhận xuất công</h4><div class=v2-sub>Kiểm tra thông tin trước khi xuất file Excel.</div></div>
  <div class=eu-body>
   <div class=eu-sec><div class=eu-st>Thông tin xuất</div><div class=eu-grid>
    <div class=vw-f><div class=vw-l>Kỳ công</div><div class=vw-v>Tháng ${month.slice(5)}/${month.slice(0,4)}</div></div>
    <div class=vw-f><div class=vw-l>Đối tượng</div><div class=vw-v>${users.length==1?esc(users[0].name):`Tất cả nhân viên (${users.length} người)`}</div></div>
    <div class="vw-f vw-full"><div class=vw-l>Tên tệp</div><div class=vw-v>${esc(fname)}</div></div>
    <div class="vw-f vw-full"><div class=vw-l>Nội dung</div><div class=vw-v>${users.length==1?'Sheet tổng hợp và bảng công chi tiết theo ngày của nhân viên':'Sheet tổng hợp và một sheet bảng công cho từng nhân viên'}</div></div>
   </div></div>
  </div>
  <div class=eu-ft><button onclick="attPending=null;dx()">Hủy</button><button class=p onclick="attConfirmExport()">Xuất file Excel</button></div>
 </div>`);
 const bx=$('#dlg>.box');if(bx){bx.style.width='min(560px,96vw)';bx.style.maxHeight='94vh';bx.style.overflow='hidden'}}

function attConfirmExport(){if(!attPending)return;const {users,month,fname}=attPending;attPending=null;dx();
 const sheets=[attSummarySheet(users,month)].concat(users.map(u=>attEmpSheet(u,month)));
 attDownload(fname,xlBuild(sheets))}

/* ===== Bổ sung v106: Quản lý nhân viên — bỏ nút sửa ở thao tác; nút Xóa lọc chỉ bật khi có điều kiện lọc, còn lại xám ===== */
function qlHasFilter(){return !!((qlF.q||'').trim()||qlF.role||qlF.ws)}

/* Page template registrations extracted from PAGES in the legacy runtime. */


/* ---------- Nhân viên ---------- */
PAGES.staff=()=>`<h3>Quản lý nhân viên</h3><div class=box><input id=sn placeholder="Họ và tên"> <input id=su placeholder="Tên đăng nhập"> <select id=sr>${Object.entries(R).map(([k,v])=>`<option value=${k}>${v}</option>`).join('')}</select> <input id=sp type=password placeholder="Mật khẩu khởi tạo"> <button class=p onclick="addU()">Tạo tài khoản</button><div class=tag>Mật khẩu tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.</div></div><div class=sc><table><tr><th>Họ tên</th><th>Đăng nhập</th><th>Vai trò</th><th>Trạng thái</th><th>Ngày tạo</th><th></th></tr>${S.users.map((u,i)=>`<tr><td>${esc(u.name)}</td><td>${esc(u.u)}</td><td>${R[u.role]}</td><td>${{active:'Đang hoạt động',locked:'Đã khóa',off:'Đã vô hiệu hóa'}[u.st]}</td><td>${new Date(u.t).toLocaleDateString('vi-VN')}</td><td>${u.role=='admin'?'':`<button onclick="setU(${i},'${u.st=='active'?'locked':'active'}')">${u.st=='active'?'Khóa':'Mở khóa'}</button> <button class=x onclick="setU(${i},'off')">Vô hiệu hóa</button>`}</td></tr>`).join('')}</table></div>`;


PAGES.staff=()=>`<h3>Quản lý nhân viên</h3><div class=box><input id=sn placeholder="Họ và tên"> <input id=su placeholder="Tên đăng nhập"> <select id=sr>${Object.entries(R).map(([k,v])=>`<option value=${k}>${v}</option>`).join('')}</select> <input id=sp type=password placeholder="Mật khẩu khởi tạo"> <button class=p onclick="addU()">Tạo tài khoản</button><div class=tag>Mật khẩu tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.</div></div><div class=sc><table><tr><th>Họ tên</th><th>Đăng nhập</th><th>Mật khẩu</th><th>Vai trò</th><th>Trạng thái</th><th>Ngày tạo</th><th></th></tr>${S.users.map((u,i)=>`<tr><td>${esc(u.name)}</td><td>${esc(u.u)}</td><td><span id=pw${i}>••••••••</span> <button onclick="togPw(${i})"><i class="fa-solid fa-eye"></i></button></td><td>${R[u.role]}</td><td>${{active:'Đang hoạt động',locked:'Đã khóa',off:'Đã vô hiệu hóa'}[u.st]}</td><td>${new Date(u.t).toLocaleDateString('vi-VN')}</td><td>${u.role=='admin'?'':`<button onclick="setU(${i},'${u.st=='active'?'locked':'active'}')">${u.st=='active'?'Khóa':'Mở khóa'}</button> <button class=x onclick="setU(${i},'off')">Vô hiệu hóa</button>`}</td></tr>`).join('')}</table></div>`;


/* Nhân viên: bỏ vô hiệu hóa, tài khoản khóa màu xám */
PAGES.staff=()=>`<h3>Quản lý nhân viên</h3><div class=box><input id=sn placeholder="Họ và tên"> <input id=su placeholder="Tên đăng nhập"> <select id=sr>${Object.entries(R).map(([k,v])=>`<option value=${k}>${v}</option>`).join('')}</select> <input id=sp type=password placeholder="Mật khẩu khởi tạo"> <button class=p onclick="addU()">Tạo tài khoản</button><div class=tag>Mật khẩu tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.</div></div><div class=sc><table><tr><th>Họ tên</th><th>Đăng nhập</th><th>Mật khẩu</th><th>Vai trò</th><th>Trạng thái</th><th>Ngày tạo</th><th></th></tr>${S.users.map((u,i)=>`<tr style="${u.st!='active'?'color:var(--mut);opacity:.65':''}"><td>${esc(u.name)}</td><td>${esc(u.u)}</td><td><span id=pw${i}>••••••••</span> <button onclick="togPw(${i})"><i class="fa-solid fa-eye"></i></button></td><td>${R[u.role]}</td><td>${u.st=='active'?'Đang hoạt động':'Đã khóa'}</td><td>${new Date(u.t).toLocaleDateString('vi-VN')}</td><td>${u.role=='admin'?'':`<button onclick="setU(${i},'${u.st=='active'?'locked':'active'}')">${u.st=='active'?'Khóa':'Mở khóa'}</button>`}</td></tr>`).join('')}</table></div>`;


/* ===== Bổ sung v25: Quản lý nhân viên trong khung, phân trang 10 dòng ===== */
PAGES.staff=()=>{const st=pg('staff',S.users.length,10),rows=S.users.map((u,i)=>[u,i]).slice(st,st+10);return`<div><h3 style="margin:0 0 2px">Quản lý nhân viên</h3><div class=v2-sub>Theo dõi nhân sự và phân quyền sử dụng</div></div><div class="box stf"><input id=sn placeholder="Họ và tên"> <input id=su placeholder="Tên đăng nhập"> <select id=sr>${Object.entries(R).map(([k,v])=>`<option value=${k}>${v}</option>`).join('')}</select> <input id=sp type=password placeholder="Mật khẩu khởi tạo"> <button class=p onclick="addU()">Tạo tài khoản</button><div class=tag>Mật khẩu tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.</div></div><div class="rc" style="padding:0;overflow:hidden"><div class=sc><table><tr><th>Họ tên</th><th>Đăng nhập</th><th>Mật khẩu</th><th>Vai trò</th><th>Trạng thái</th><th>Ngày tạo</th><th></th></tr>${rows.map(([u,i])=>`<tr style="${u.st!='active'?'color:var(--mut);opacity:.65':''}"><td>${esc(u.name)}</td><td>${esc(u.u)}</td><td><span id=pw${i}>••••••••</span> <button class=ib title="Hiện / ẩn mật khẩu" onclick="togPw(${i})"><i class="fa-solid fa-eye"></i></button></td><td>${R[u.role]}</td><td>${u.st=='active'?'Đang hoạt động':'Đã khóa'}</td><td>${new Date(u.t).toLocaleDateString('vi-VN')}</td><td style="white-space:nowrap">${u.role=='admin'?'':`<button onclick="setU(${i},'${u.st=='active'?'locked':'active'}')">${u.st=='active'?'Khóa':'Mở khóa'}</button>`}</td></tr>`).join('')||'<tr><td colspan=7 class=mut>Chưa có nhân viên nào.</td></tr>'}</table></div>${pgBar(S.users.length,10,PG.staff,'nhân viên','PG.staff')}</div>`};


PAGES.staff=()=>{const st=pg('staff',S.users.length,10),rows=S.users.map((u,i)=>[u,i]).slice(st,st+10);return`<div><h3 style="margin:0 0 2px">Quản lý tài khoản</h3><div class=v2-sub>Theo dõi nhân sự và phân quyền sử dụng</div></div><div class="box stf"><input id=sn placeholder="Họ và tên"> <input id=su placeholder="Tên đăng nhập"> <select id=sr>${Object.entries(R).map(([k,v])=>`<option value=${k}>${v}</option>`).join('')}</select> <input id=sp type=password placeholder="Mật khẩu khởi tạo"> <button class=p onclick="addU()">Tạo tài khoản</button><div class=tag>Mật khẩu tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.</div></div><div class="rc" style="padding:0;overflow:hidden"><div class=sc><table><tr><th>Họ tên</th><th>Đăng nhập</th><th>Mật khẩu</th><th>Chức vụ</th><th>Trạng thái làm việc</th><th>Trạng thái tài khoản</th><th>Liên hệ</th><th>Đăng nhập gần nhất</th><th>Ngày tạo</th><th></th></tr>${rows.map(([u,i])=>`<tr style="${u.st!='active'?'color:var(--mut);opacity:.65':''}"><td>${esc(u.name)}</td><td>${esc(u.u)}</td><td><span id=pw${i}>••••••••</span> <button class=ib title="Hiện / ẩn mật khẩu" onclick="togPw(${i})"><i class="fa-solid fa-eye"></i></button></td><td>${R[u.role]}</td><td>${WSM[u.ws||'working']}</td><td>${ASM[u.st]||u.st}</td><td>${esc(u.ph||'—')}${u.em?`<br><small>${esc(u.em)}</small>`:''}</td><td>${uLastLogin(u)}</td><td>${new Date(u.t).toLocaleDateString('vi-VN')}</td><td style="white-space:nowrap"><button class=ib title="Sửa tài khoản" onclick="editU(${i})"><i class="fa-solid fa-pen"></i></button>${u.role=='admin'?'':(u.st=='active'?` <button onclick="setU(${i},'locked')">Khóa</button>`:u.st=='locked'?` <button onclick="setU(${i},'active')">Mở khóa</button>`:` <button onclick="reU(${i})">Kích hoạt</button>`)}${isMe(u)?'':` <button class="ib x" title="Xóa hoặc ngừng hoạt động" onclick="delU(${i})"><i class="fa-solid fa-trash-can"></i></button>`}</td></tr>`).join('')||'<tr><td colspan=10 class=mut>Chưa có tài khoản nào.</td></tr>'}</table></div>${pgBar(S.users.length,10,PG.staff,'tài khoản','PG.staff')}</div>`};


PAGES.attendance=()=>{
 const today=ymd(Date.now()),month=attF.month||today.slice(0,7),view=attCanView(),c=attCfg(),adm=attAdmin();
 const uid=view?attF.uid:me.u;
 const users=S.users.filter(u=>u.st=='active');
 const mine=attOpenOf(me.u),myToday=attList().find(r=>r.uid==me.u&&r.date==today&&r.outAt);
 const myStatus=mine?`Đang trong ca (vào ${hmOf(mine.inAt)})`:myToday?`Đã kết thúc ca (${hmOf(myToday.inAt)} – ${hmOf(myToday.outAt)})`:'Chưa chấm công hôm nay';
 const recs=attList().filter(r=>(!uid||r.uid==uid)&&r.date.startsWith(month)&&(!attF.date||r.date==attF.date)).sort((a,b)=>b.date.localeCompare(a.date)||a.inAt-b.inAt);
 const st=attStats(month,uid);
 const openRows=attList().filter(r=>!r.outAt&&r.date<today&&(!uid||r.uid==uid)).map(r=>`<tr><td>${dmy(r.date)}</td><td>${esc(r.name)}</td><td>Quên kết thúc ca (vào ${hmOf(r.inAt)})</td><td><button onclick="attEditOpen('${r.id}')">Điều chỉnh</button></td></tr>`).join('');
 const absRows=attAbsent(month,uid).slice(0,50).map(a=>`<tr><td>${dmy(a.date)}</td><td>${esc(a.name)}</td><td>Chưa có chấm công</td><td><button class=p onclick="attManualOpen('${a.uid}','${a.date}')">Xác nhận quên chấm công</button></td></tr>`).join('');
 return`<div><h3 style="margin:0 0 2px">Chấm công</h3><div class=v2-sub>Ghi nhận giờ vào ra, theo dõi đi muộn, về sớm và thống kê công</div></div>
<section class=v2w-panel><div class=v2w-ph><h4>Chấm công của tôi</h4></div>
<div><b>Hôm nay ${dmy(today)}:</b> ${myStatus}</div>
<div class=att-btns><button class=p ${mine||myToday?'disabled':''} onclick="attStart()"><i class="fa-solid fa-play"></i> Bắt đầu ca</button><button class=p ${mine?'':'disabled'} onclick="attEnd()"><i class="fa-solid fa-stop"></i> Kết thúc ca</button></div></section>
${view?`<section class=v2w-panel><div class=v2w-ph><h4>Kiểm tra chấm công hôm nay</h4><span class=v2-cnt>${users.length} nhân viên</span></div>
<div class="rc" style="padding:0;overflow:hidden"><div class=sc><table><tr><th>Nhân viên</th><th>Chức vụ</th><th>Trạng thái</th></tr>${users.map(u=>{const r=attList().find(x=>x.uid==u.u&&x.date==today);const s=r?(r.outAt?`Đã kết thúc ca (${hmOf(r.inAt)} – ${hmOf(r.outAt)})`:`Đang trong ca (vào ${hmOf(r.inAt)})`):'Chưa chấm công';return `<tr><td>${esc(u.name)}</td><td>${R[u.role]}</td><td>${s}</td></tr>`}).join('')}</table></div></div></section>`:''}
<section class=v2w-panel><div class=v2w-ph><h4>Thống kê công</h4></div>
<div class=att-bar>${view?`<label>Nhân viên<select onchange="attSet('uid',this.value)"><option value="">Tất cả nhân viên</option>${users.map(u=>`<option value="${u.u}" ${u.u==uid?'selected':''}>${esc(u.name)}</option>`).join('')}</select></label>`:''}<label>Tháng<input type=month value="${month}" onchange="attSet('month',this.value)"></label><label>Ngày<input type=date value="${attF.date}" onchange="attSet('date',this.value)"></label></div>
<div class=attk><div><small>Ngày công</small><b>${st.days}</b></div><div><small>Giờ làm</small><b>${fmtH(st.hours)}</b></div><div><small>Đi muộn</small><b>${st.late}</b></div><div><small>Nghỉ</small><b>${st.absent}</b></div><div><small>Tăng ca</small><b>${fmtH(st.ot)}</b></div></div></section>
<section class=v2w-panel><div class=v2w-ph><h4>Lịch sử chấm công</h4><span class=v2-cnt>${recs.length} dòng</span></div>
<div class="rc" style="padding:0;overflow:hidden"><div class=sc><table><tr><th>Ngày</th><th>Nhân viên</th><th>Vào</th><th>Ra</th><th>Số giờ</th><th>Đi muộn</th><th>Về sớm</th><th>Tăng ca</th><th>Trạng thái</th><th>Chỉnh sửa gần nhất</th>${adm?'<th></th>':''}</tr>${recs.map(r=>`<tr><td>${dmy(r.date)}</td><td>${esc(r.name)}</td><td>${hmOf(r.inAt)}</td><td>${hmOf(r.outAt)}</td><td>${r.outAt?fmtH(r.hours):'—'}</td><td>${r.late>c.grace?r.late+' phút':'—'}</td><td>${r.outAt&&r.early>0?r.early+' phút':'—'}</td><td>${r.ot>0?fmtH(r.ot):'—'}</td><td>${attStatus(r,today)}</td><td>${attEditInfo(r)}</td>${adm?`<td><button onclick="attEditOpen('${r.id}')"><i class="fa-solid fa-pen"></i> Sửa</button></td>`:''}</tr>`).join('')||`<tr><td colspan=11 class=mut>Chưa có dữ liệu chấm công.</td></tr>`}</table></div></div></section>
${adm?`<section class=v2w-panel><div class=v2w-ph><h4>Duyệt và chỉnh sửa công</h4></div>
<div class="rc" style="padding:0;overflow:hidden"><div class=sc><table><tr><th>Ngày</th><th>Nhân viên</th><th>Vấn đề</th><th></th></tr>${openRows+absRows||'<tr><td colspan=4 class=mut>Không có trường hợp cần duyệt trong kỳ này.</td></tr>'}</table></div></div></section>
<section class=v2w-panel><div class=v2w-ph><h4>Cấu hình ca làm việc</h4></div><div class=att-bar><label>Giờ vào ca chuẩn<input type=time id=ac_s value="${c.start}"></label><label>Giờ kết thúc ca chuẩn<input type=time id=ac_e value="${c.end}"></label><label>Cho phép đi muộn (phút)<input type=number id=ac_g value="${c.grace}" min=0 onkeydown="if(['-','+','e','E'].includes(event.key))event.preventDefault()" oninput="if(+this.value<0)this.value=0"></label><label>Giờ công chuẩn mỗi ngày<input type=number id=ac_h value="${c.std}" min=1 step=0.5 onkeydown="if(['-','+','e','E'].includes(event.key))event.preventDefault()" oninput="if(+this.value<1&&this.value!=='')this.value=1"></label><button class=p onclick="attSaveCfg()">Lưu cấu hình</button></div></section>`:''}`};


PAGES.staff=()=>{const st=pg('staff',S.users.length,10),rows=S.users.map((u,i)=>[u,i]).slice(st,st+10);return`<div><h3 style="margin:0 0 2px">Quản lý tài khoản</h3><div class=v2-sub>Theo dõi nhân sự và phân quyền sử dụng</div></div><div class="box stf"><input id=sn placeholder="Họ và tên"> <input id=su placeholder="Tên đăng nhập"> <select id=sr>${Object.entries(R).map(([k,v])=>`<option value=${k}>${v}</option>`).join('')}</select> <input id=sp type=password placeholder="Mật khẩu khởi tạo"> <button class=p onclick="addU()">Tạo tài khoản</button><div class=tag>Mật khẩu tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.</div></div><div class="rc" style="padding:0;overflow:hidden"><div class=sc><table><tr><th>Họ tên</th><th>Đăng nhập</th><th>Mật khẩu</th><th>Chức vụ</th><th>Trạng thái làm việc</th><th>Trạng thái tài khoản</th><th>Liên hệ</th><th>Đăng nhập gần nhất</th><th>Ngày tạo</th><th></th></tr>${rows.map(([u,i])=>`<tr style="${u.st!='active'?'color:var(--mut);opacity:.65':''}"><td>${esc(u.name)}${u.role=='admin'?' <small class=mut>(Admin)</small>':''}</td><td>${esc(u.u)}</td><td><span id=pw${i}>••••••••</span> <button class=ib title="Hiện / ẩn mật khẩu" onclick="togPw(${i})"><i class="fa-solid fa-eye"></i></button></td><td>${R[u.role]}</td><td>${WSM[u.ws||'working']}</td><td>${ASM[u.st]||u.st}</td><td>${esc(u.ph||'—')}${u.em?`<br><small>${esc(u.em)}</small>`:''}</td><td>${uLastLogin(u)}</td><td>${new Date(u.t).toLocaleDateString('vi-VN')}</td><td style="white-space:nowrap"><button class=ib title="Sửa tài khoản" onclick="editU(${i})"><i class="fa-solid fa-pen"></i></button>${staffActions(u,i)}</td></tr>`).join('')||'<tr><td colspan=10 class=mut>Chưa có tài khoản nào.</td></tr>'}</table></div>${pgBar(S.users.length,10,PG.staff,'tài khoản','PG.staff')}</div>`};


PAGES.attendance=()=>{
 const tabs=qlTabs();const tab=tabs.includes(qlF.tab)?qlF.tab:tabs[0];qlF.tab=tab;
 const tb=(k,l,ic)=>`<button class="qltab ${tab==k?'on':''}" onclick="qlSetTab('${k}')"><i class="fa-solid ${ic}"></i> ${l}</button>`;
 const head=`<div><h3 style="margin:0 0 2px">Quản lý nhân viên</h3><div class=v2-sub>Theo dõi nhân sự, chấm công và thống kê công</div></div>`;
 const tabsHtml=`<div class=qltabs>${tabs.includes('staff')?tb('staff','Nhân viên','fa-users'):''}${tb('att','Chấm công','fa-calendar-check')}${tabs.includes('stat')?tb('stat','Thống kê','fa-chart-column'):''}</div>`;
 const body=tab=='staff'?qlStaffTab():tab=='stat'?qlStatTab():qlAttBody();
 return head+tabsHtml+body};


PAGES.attendance=()=>{
 const tabs=qlTabs();const tab=tabs.includes(qlF.tab)?qlF.tab:tabs[0];qlF.tab=tab;
 const tb=(k,l,ic)=>`<button class="qltab ${tab==k?'on':''}" onclick="qlSetTab('${k}')"><i class="fa-solid ${ic}"></i> ${l}</button>`;
 const head=`<div><h3 style="margin:0 0 2px">Quản lý nhân viên</h3><div class=v2-sub>Theo dõi nhân sự, chấm công và thống kê công</div></div>`;
 const addBtn=(attAdmin()&&tab=='staff')?`<button class="p qlbtn" onclick="qlAddOpen()"><i class="fa-solid fa-plus"></i> Thêm nhân viên</button>`:'';
 const tabsHtml=`<div class=qltabbar><div class=qltabs>${tabs.includes('staff')?tb('staff','Nhân viên','fa-users'):''}${tb('att','Chấm công','fa-calendar-check')}${tabs.includes('stat')?tb('stat','Thống kê','fa-chart-column'):''}</div>${addBtn}</div>`;
 const body=tab=='staff'?qlStaffTab():tab=='stat'?qlStatTab():qlAttBody();
 return head+tabsHtml+body};


PAGES.attendance=()=>{
 const tabs=qlTabs();const tab=tabs.includes(qlF.tab)?qlF.tab:tabs[0];qlF.tab=tab;
 const tb=(k,l,ic)=>`<button class="qltab ${tab==k?'on':''}" onclick="qlSetTab('${k}')"><i class="fa-solid ${ic}"></i> ${l}</button>`;
 const head=`<div><h3 style="margin:0 0 2px">Quản lý nhân viên</h3><div class=v2-sub>Theo dõi nhân sự, chấm công và thống kê công</div></div>`;
 const addBtn=(attAdmin()&&tab=='staff')?`<button class="p qlbtn" onclick="qlAddOpen()"><i class="fa-solid fa-plus"></i> Thêm nhân viên</button>`:'';
 const xBtn=attCanView()?`<button class="p qlbtn" onclick="attExportAll()"><i class="fa-solid fa-file-excel"></i> Xuất Excel</button>`:'';
 const pwdBtn=me?`<button class="qlbtn" onclick="attChangePasswordOpen()"><i class="fa-solid fa-key"></i> Đổi mật khẩu</button>`:'';
 const tabsHtml=`<div class=qltabbar><div class=qltabs>${tabs.includes('staff')?tb('staff','Nhân viên','fa-users'):''}${tb('att','Chấm công','fa-calendar-check')}${tabs.includes('stat')?tb('stat','Thống kê','fa-chart-column'):''}</div><div style="display:flex;gap:8px;flex-wrap:wrap">${pwdBtn}${xBtn}${addBtn}</div></div>`;
 const body=tab=='staff'?qlStaffTab():tab=='stat'?qlStatTab():qlAttBody();
 return head+tabsHtml+body};
