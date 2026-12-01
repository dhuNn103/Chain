/* Extracted from the original application bundle. Global classic-script scope is intentional for legacy inline handlers. */

/* ---------- Đăng nhập ---------- */
function fillLogin(u,p){const iu=$('#u'),ip=$('#p'),er=$('#er');if(iu)iu.value=u;if(ip)ip.value=p;if(er)er.textContent='';if(ip)ip.focus()}

function loginView(){const lg=logo();return`<div class="box login login-card"><div class=login-hd>${lg||'<div class=login-brand-icon><i class="fa-solid fa-utensils"></i></div>'}<h3 class=login-title>${esc(S.cfg.name)}</h3><p class=login-sub>Đăng nhập hệ thống quản lý</p></div><div class=login-form><div class=login-field><i class="fa-solid fa-user lf-ic"></i><input id=u placeholder="Tên đăng nhập" autocomplete=username onkeydown="if(event.key=='Enter')$('#p').focus()"></div><div class="login-field lpw"><i class="fa-solid fa-lock lf-ic"></i><input id=p type=password placeholder="Mật khẩu" autocomplete=current-password onkeydown="if(event.key=='Enter')login()"><button type=button class=lpw-eye aria-label="Hiện mật khẩu" title="Hiện mật khẩu" onclick="lpwTog()"><i class="fa-solid fa-eye-slash"></i></button></div><div id=er class=err></div><button type=button class="p login-btn" onclick="login()">Đăng nhập</button><div class=login-extra><a href="javascript:void(0)" class=login-forgot onclick="openForgotPasswordModal();return false"><i class="fa-solid fa-key" style="font-size:11px;margin-right:4px"></i>Quên mật khẩu?</a></div></div></div></div>`}

function login(){const u=$('#u').value.trim(),p=$('#p').value,a=S.users.find(x=>x.u==u),f=S.fails[u]||{n:0,until:0},e=m=>$('#er').textContent=m;
if(a&&a.role!='admin'&&f.until>Date.now())return e('Tài khoản bị khóa 15 phút do nhập sai quá 5 lần.');
if(!a||a.p!=p){if(a&&a.role!='admin'){if(++f.n>=5){f.until=Date.now()+9e5;f.n=0}S.fails[u]=f;save()}return e('Tên đăng nhập hoặc mật khẩu không chính xác.')}
if(a.st!='active')return e('Tài khoản đã bị khóa hoặc vô hiệu hóa.');S.fails[u]={n:0,until:0};save();me=a;page=Object.keys(NAV).find(k=>k!='home'&&NAV[k][1].includes(a.role))||'pos';last=Date.now();loginModalOpen=false;render()}

function logout(){const wasHome=(page==='home');me=null;cart=[];loginModalOpen=false;if(!wasHome)page='pos';try{localStorage.removeItem('nh_in_admin');localStorage.removeItem('nh_admin_page')}catch(_){};render()}

/* ===== Bổ sung v71: nút hiện/ẩn mật khẩu nằm trong ô nhập; mặc định ẩn mật khẩu với biểu tượng gạch chéo ===== */
function lpwTog(){const i=$('#p'),b=$('.lpw-eye'),show=i.type=='password';i.type=show?'text':'password';b.querySelector('i').className=show?'fa-solid fa-eye':'fa-solid fa-eye-slash';const lbl=show?'Ẩn mật khẩu':'Hiện mật khẩu';b.setAttribute('aria-label',lbl);b.title=lbl}

async function login(){
  if(window.isLoggingIn)return;
  const uInp=$('#u'),pInp=$('#p'),e=m=>{const er=$('#er');if(er)er.textContent=m};
  if(!uInp||!pInp)return;
  const u=uInp.value.trim(),p=pInp.value;
  if(!u)return e('Vui lòng nhập tên đăng nhập.');
  if(!p)return e('Vui lòng nhập mật khẩu.');
  const btn=document.querySelector('.login-btn');
  const orgBtnText=btn?btn.innerHTML:'Đăng nhập';
  window.isLoggingIn=true;
  if(btn){btn.disabled=true;btn.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i> Đang đăng nhập...';}
  let x;
  try{
    x=await jf('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({u,p})});
  }catch(_){
    window.isLoggingIn=false;
    if(btn){btn.disabled=false;btn.innerHTML=orgBtnText;}
    return e('Không kết nối được máy chủ.');
  }
  if(!x.ok){
    window.isLoggingIn=false;
    if(btn){btn.disabled=false;btn.innerHTML=orgBtnText;}
    return e((x.j&&x.j.error)||'Đăng nhập thất bại.');
  }
  getSndCtx();
  tok=null;
  me=x.j.user;
  if(!await pull()){
    tok=null;
    me=null;
    try{localStorage.removeItem('nh_token');localStorage.removeItem('nh_user')}catch(_){}
    window.isLoggingIn=false;
    if(btn){btn.disabled=false;btn.innerHTML=orgBtnText;}
    return e('Không tải được dữ liệu.');
  }
  try{
    localStorage.setItem('nh_user',JSON.stringify(me));
  }catch(_){}
  if(needInit){needInit=false;save()}
  page=(can('admin','manager')||me.role==='admin'||me.role==='manager')?'overview':(Object.keys(NAV).find(k=>k!='home'&&NAV[k][1].includes(me.role))||'pos');
  try{localStorage.setItem('nh_in_admin','1');localStorage.setItem('nh_admin_page',page)}catch(_){};
  last=Date.now();
  loginModalOpen=false;
  window.isLoggingIn=false;
  if(btn){btn.disabled=false;btn.innerHTML=orgBtnText;}
  render();
  logA('Đăng nhập',R[me.role])
}


function openForgotPasswordModal() {
  ensureFpModal();
  const curU = ($('#u') && $('#u').value.trim()) || '';
  fpState = { step: 1, identifier: curU, username: '', name: '', maskedTarget: '', method: '', otp: '' };
  renderFpModal();
  const el = $('#fp-overlay');
  if (el) el.classList.add('on');
  setTimeout(() => {
    const inp = $('#fp-identifier');
    if (inp) {
      if (curU) inp.value = curU;
      inp.focus();
    }
  }, 100);
}


function closeForgotPasswordModal() {
  const el = $('#fp-overlay');
  if (el) el.classList.remove('on');
}


function fillFpOtp(val) {
  const inp = $('#fp-otp');
  if (inp) {
    inp.value = val;
    const np = $('#fp-new-pwd');
    if (np) np.focus();
    const err = $('#fp-err2');
    if (err) err.textContent = '';
  }
}


function toggleFpPwd(id) {
  const inp = document.getElementById(id);
  if (!inp) return;
  const isPwd = inp.type === 'password';
  inp.type = isPwd ? 'text' : 'password';
  const btn = inp.nextElementSibling;
  if (btn) {
    btn.innerHTML = isPwd ? '<i class="fa-solid fa-eye"></i>' : '<i class="fa-solid fa-eye-slash"></i>';
  }
}


function renderFpModal() {
  const cont = $('#fp-container');
  if (!cont) return;
  if (fpState.step === 1) {
    cont.innerHTML = `
      <button type="button" class="fp-close" onclick="closeForgotPasswordModal()" title="Đóng"><i class="fa-solid fa-xmark"></i></button>
      <div class="fp-icon"><i class="fa-solid fa-key"></i></div>
      <h3 class="fp-title">Quên Mật Khẩu</h3>
      <p class="fp-sub">Nhập <b>Email</b>, <b>Số điện thoại</b> hoặc <b>Tên đăng nhập</b> để nhận mã xác thực OTP khôi phục mật khẩu.</p>
      <div class="login-form">
        <div class="login-field">
          <i class="fa-solid fa-address-card lf-ic"></i>
          <input id="fp-identifier" placeholder="Email / Số điện thoại / Tên đăng nhập" value="${esc(fpState.identifier)}" onkeydown="if(event.key==='Enter')submitFpStep1()">
        </div>
        <div id="fp-err" class="err" style="margin-bottom:8px"></div>
        <button type="button" id="fp-btn-submit1" class="p login-btn" onclick="submitFpStep1()">
          <i class="fa-solid fa-paper-plane"></i> Gửi mã xác thực OTP
        </button>
        <div style="text-align:center;margin-top:14px">
          <a href="javascript:void(0)" class="login-forgot" onclick="closeForgotPasswordModal()"><i class="fa-solid fa-arrow-left"></i> Quay lại đăng nhập</a>
        </div>
      </div>
    `;
  } else {
    // Step 2: OTP & New Password
    cont.innerHTML = `
      <button type="button" class="fp-close" onclick="closeForgotPasswordModal()" title="Đóng"><i class="fa-solid fa-xmark"></i></button>
      <div class="fp-icon" style="background:#f0fdf4;color:#16a34a"><i class="fa-solid fa-lock-open"></i></div>
      <h3 class="fp-title">Đặt Lại Mật Khẩu</h3>
      <div class="fp-alert fp-alert-info">
        <i class="fa-solid fa-envelope-circle-check" style="font-size:18px;margin-top:2px"></i>
        <div>
          Mã xác thực đã được gửi tới <b>${esc(fpState.maskedTarget)}</b> cho tài khoản <b>${esc(fpState.username)}</b>. Vui lòng kiểm tra hộp thư hoặc tin nhắn.
        </div>
      </div>
      ${fpState.otp ? `
        <div class="fp-alert fp-alert-demo">
          <i class="fa-solid fa-wand-magic-sparkles" style="font-size:18px;margin-top:2px"></i>
          <div style="flex:1">
            Mã OTP mẫu thử nghiệm: <b style="font-size:16px;letter-spacing:2px">${fpState.otp}</b>
          </div>
          <button type="button" onclick="fillFpOtp('${fpState.otp}')" style="background:#ca8a04;color:#fff;border:0;padding:4px 10px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer">Điền nhanh</button>
        </div>
      ` : ''}
      <div class="login-form">
        <div class="login-field">
          <i class="fa-solid fa-key lf-ic"></i>
          <input id="fp-otp" placeholder="Nhập mã OTP (6 chữ số)" maxlength="6" value="${esc(fpState.otp)}" style="letter-spacing:4px;font-weight:700;font-size:16px" onkeydown="if(event.key==='Enter')$('#fp-new-pwd').focus()">
        </div>
        <div class="login-field lpw">
          <i class="fa-solid fa-lock lf-ic"></i>
          <input id="fp-new-pwd" type="password" maxlength="256" placeholder="Mật khẩu mới (8–256 ký tự, đủ hoa/thường/số/ký tự đặc biệt)" autocomplete="new-password" onkeydown="if(event.key==='Enter')$('#fp-confirm-pwd').focus()">
          <button type="button" class="lpw-eye" onclick="toggleFpPwd('fp-new-pwd')"><i class="fa-solid fa-eye-slash"></i></button>
        </div>
        <div class="login-field lpw">
          <i class="fa-solid fa-circle-check lf-ic"></i>
          <input id="fp-confirm-pwd" type="password" placeholder="Nhập lại mật khẩu mới" autocomplete="new-password" onkeydown="if(event.key==='Enter')submitFpStep2()">
          <button type="button" class="lpw-eye" onclick="toggleFpPwd('fp-confirm-pwd')"><i class="fa-solid fa-eye-slash"></i></button>
        </div>
        <div id="fp-err2" class="err" style="margin-bottom:8px"></div>
        <button type="button" id="fp-btn-submit2" class="p login-btn" onclick="submitFpStep2()">
          <i class="fa-solid fa-check-double"></i> Xác nhận & Đổi mật khẩu
        </button>
        <div class="fp-resend">
          <a href="javascript:void(0)" onclick="resendFpOtp()"><i class="fa-solid fa-rotate-right"></i> Gửi lại mã OTP</a>
          <a href="javascript:void(0)" onclick="fpState.step=1;renderFpModal()"><i class="fa-solid fa-arrow-left"></i> Đổi tài khoản</a>
        </div>
      </div>
    `;
  }
}


async function submitFpStep1() {
  const inp = $('#fp-identifier');
  const err = $('#fp-err');
  const btn = $('#fp-btn-submit1');
  if (!inp || !err) return;
  const val = inp.value.trim();
  if (!val) {
    err.textContent = 'Vui lòng nhập email, số điện thoại hoặc tên đăng nhập.';
    inp.focus();
    return;
  }
  err.textContent = '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang gửi mã xác thực...';
  }

  try {
    const res = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: val })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) {
      err.textContent = data.error || 'Không tìm thấy tài khoản. Vui lòng kiểm tra lại.';
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Gửi mã xác thực OTP';
      }
      return;
    }

    fpState.step = 2;
    fpState.identifier = val;
    fpState.username = data.username || val;
    fpState.name = data.name || '';
    fpState.maskedTarget = data.maskedTarget || '';
    fpState.method = data.method || '';
    fpState.otp = data.otp || '';

    renderFpModal();
    toast(data.message || 'Đã gửi mã xác thực OTP thành công!', 'ok');
    setTimeout(() => {
      const otpInp = $('#fp-otp');
      if (otpInp) otpInp.focus();
    }, 100);
  } catch (e) {
    err.textContent = 'Lỗi kết nối máy chủ. Vui lòng thử lại sau.';
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Gửi mã xác thực OTP';
    }
  }
}


async function resendFpOtp() {
  if (!fpState.identifier && !fpState.username) return;
  toast('Đang gửi lại mã OTP...', 'warn', 2000);
  try {
    const res = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: fpState.username || fpState.identifier })
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success) {
      fpState.otp = data.otp || '';
      renderFpModal();
      toast('Đã gửi lại mã OTP mới thành công!', 'ok');
    } else {
      toast(data.error || 'Gửi lại mã thất bại.', 'err');
    }
  } catch (_) {
    toast('Lỗi kết nối khi gửi lại mã.', 'err');
  }
}


async function submitFpStep2() {
  const otpInp = $('#fp-otp');
  const pInp = $('#fp-new-pwd');
  const cpInp = $('#fp-confirm-pwd');
  const err = $('#fp-err2');
  const btn = $('#fp-btn-submit2');
  if (!otpInp || !pInp || !cpInp || !err) return;

  const otp = otpInp.value.trim();
  const p = pInp.value;
  const cp = cpInp.value;

  if (!otp || otp.length < 4) {
    err.textContent = 'Vui lòng nhập đầy đủ mã xác thực OTP.';
    otpInp.focus();
    return;
  }
  if (!uPolicyOk(p)) {
    err.textContent = 'Mật khẩu phải có 8–256 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.';
    pInp.focus();
    return;
  }
  if (p !== cp) {
    err.textContent = 'Mật khẩu xác nhận không khớp.';
    cpInp.focus();
    return;
  }

  err.textContent = '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang xử lý đổi mật khẩu...';
  }

  try {
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: fpState.username,
        otp,
        newPassword: p
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) {
      err.textContent = data.error || 'Đặt lại mật khẩu thất bại.';
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-check-double"></i> Xác nhận & Đổi mật khẩu';
      }
      return;
    }

    closeForgotPasswordModal();
    toast('🎉 Đặt lại mật khẩu thành công! Bạn có thể đăng nhập với mật khẩu mới.', 'ok', 6000);

    // Auto-fill login fields if available
    const uEl = $('#u');
    const pEl = $('#p');
    if (uEl) uEl.value = fpState.username;
    if (pEl) {
      pEl.value = p;
      pEl.focus();
    }
  } catch (e) {
    err.textContent = 'Lỗi kết nối máy chủ. Vui lòng thử lại sau.';
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-check-double"></i> Xác nhận & Đổi mật khẩu';
    }
  }
}



function backToApp() {
  if (window.me) {
    const savedAdminPage = localStorage.getItem('nh_admin_page');
    const isValidAdminPage = (p) => {
      if (!p || p === 'home') return false;
      if (typeof NAV !== 'undefined' && NAV[p]) return NAV[p][1].split(',').includes(me.role);
      return ['shift', 'log', 'staff'].includes(p) && (me.role === 'admin' || me.role === 'manager');
    };
    if (savedAdminPage && isValidAdminPage(savedAdminPage === 'staff' ? 'attendance' : savedAdminPage)) {
      page = (savedAdminPage === 'staff' ? 'attendance' : savedAdminPage);
    } else {
      page = (can('admin', 'manager') || me.role === 'admin' || me.role === 'manager') ? 'overview' : (Object.keys(NAV).find(k=>k!='home'&&NAV[k][1].includes(me.role))||'pos');
    }
    try { localStorage.setItem('nh_in_admin', '1'); localStorage.setItem('nh_admin_page', page); } catch(_) {}
  } else {
    page = 'pos';
  }
  hpSubPage = 'home';
  render();
}
