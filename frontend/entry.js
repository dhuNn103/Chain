/* Application boot is intentionally last: all screen functions must exist before boot(). */

async function boot(){document.head.insertAdjacentHTML('beforeend','<style>.sbadge,#sbadge{display:none!important}</style>');
 if(Array.isArray(S&&S.tables)){S.tables.forEach(t=>{if(!t.type){if(t.id<=8)t.type='standard';else if(t.id<=12)t.type='outdoor';else if(t.id<=16)t.type='vip';else t.type='event'}if(t.id>=9&&t.id<=12&&t.name==='B'+t.id)t.name='B'+(t.id-8);else if(t.id>=13&&t.id<=16&&t.name==='B'+t.id)t.name='B'+(t.id-12);else if(t.id>=17&&t.id<=20&&t.name==='B'+t.id)t.name='B'+(t.id-16)});}
 if(QR){$('#app').innerHTML='<div class="box login">Đang tải thực đơn...</div>';if(await pull())render();else $('#app').innerHTML='<div class="box login">Không kết nối được máy chủ. Vui lòng thử lại.</div>'}else{pull().then(()=>{if(!me)render()});render()}
 const es=new EventSource('/api/events');es.onopen=()=>{setSync(busy?'busy':'ok');if(me||QR)sync()};es.onerror=()=>setSync('off');es.onmessage=ev=>{if(+ev.data!==ver&&(me||QR))sync()};
 setInterval(()=>{if(!busy&&(me||QR))sync()},15000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(me||QR))sync()})}



hpCheckHashRoute();
boot();
