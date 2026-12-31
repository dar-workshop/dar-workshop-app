/* ورشة الصيانة — نسخة الويب. كل الاتصال بالسيرفر من هنا. */
/* دور الحساب الحالي لأي بلوك في الملف: بيقرا W.actingRole اللي بيتعرّف وقت التحميل،
   ولو مش موجود بيرجع من شكل الشاشة بدل ما يرمي ReferenceError. */
function darRole(){
  try{var r=window.W&&window.W.actingRole?window.W.actingRole():'';if(r)return r;}catch(_){}
  try{if(document.querySelector('.office-strip'))return 'admin';}catch(_){}
  return 'supervisor';
}
var CLIENT_BUILD='69';
var SHOW_TECH_LOGIN=false; /* الفني متوقف مؤقتًا: القيمة العامة اللي بيقراها الكود بره الـIIFE (النسخة المحلية جوه الـIIFE بتفضل زي ما هي) */

/* حارس التحميل: لو أي سطر وقع أثناء فتح الشاشة، تظهر رسالة عربية بدل شاشة فاضية. */
(function(){
  var shown=false;
  function guard(){
    if(shown)return;
    try{
      var v=document.getElementById('view');
      if(!v||v.firstChild)return;           /* لو فيه أي حاجة اترسمت، مانلمسهاش */
      try{
        var had=false;
        for(var li=localStorage.length-1;li>=0;li--){var lk=localStorage.key(li);if(lk&&lk.indexOf('dar-workshop-')===0){had=true;localStorage.removeItem(lk);}}
        if(had&&!sessionStorage.getItem('dw_relogin')){sessionStorage.setItem('dw_relogin','1');location.reload();return;}
      }catch(_){}
      shown=true;
      v.setAttribute('data-fatal','1');
      var s=document.createElement('section');
      s.className='panel wtitle';s.setAttribute('dir','rtl');
      var h=document.createElement('h2');h.textContent='التطبيق ما فتحش';
      var p=document.createElement('p');p.textContent='حصل خطأ أثناء فتح الشاشة. دوس «تحديث» فوق، ولو المشكلة كملت كلّم مكتب الصيانة.';
      s.appendChild(h);s.appendChild(p);v.appendChild(s);
    }catch(_){}
  }
  window.addEventListener('error',function(e){if(e&&e.message)guard();});
  window.addEventListener('unhandledrejection',function(){guard();});
})();
/* جلسة فني قديمة متخزنة على الجهاز: تتشال بهدوء لأن دخول الفنيين متوقف. */
try{var _tk='dar-workshop-'+window.STORAGE_SCOPE+'-tech';if(!SHOW_TECH_LOGIN&&localStorage.getItem(_tk))localStorage.removeItem(_tk);}catch(_){}
const DAR_BACKEND = window.DAR_BACKEND;
const DAR_WRITES = ['apiSign','apiSignOut','apiPinChange','apiPinReset','apiStart','apiBegin','apiFinish','apiClose','apiCreate','apiAdminEdit','apiReject','apiDeleteJob','apiTeamSave','apiVoice'];
window.__darInline=true;
function darJsonp(fn,args){
  return new Promise((yes,no)=>{
    const cb='__dar'+Math.random().toString(36).slice(2);
    const url=DAR_BACKEND+'?fn='+encodeURIComponent(fn)+'&args='+encodeURIComponent(JSON.stringify(args||[]))+'&callback='+cb;
    const s=document.createElement('script');
    let done=false;
    const finish=(ok,val)=>{if(done)return;done=true;clearTimeout(timer);try{delete window[cb];}catch(_){window[cb]=undefined;}s.remove();ok?yes(val):no(val);};
    const timer=setTimeout(()=>{const err=new Error('السيرفر اتأخر. جرّب تاني.');err.net=true;finish(false,err);},25000);
    window[cb]=payload=>{ if(payload&&payload.ok){finish(true,payload.result);return;} const err=new Error((payload&&payload.error)||'خطأ من السيرفر'); if(payload&&payload.code)err.code=payload.code; if(payload&&payload.pending)err.pending=true; finish(false,err); };
    s.onerror=()=>{const err=new Error('مش قادر أوصل للسيرفر. راجع النت.');err.net=true;finish(false,err);};
    s.src=url;document.head.append(s);
  });
}
function darFrame(){
  let f=document.getElementById('dar-post-frame');
  if(!f){f=document.createElement('iframe');f.name='dar-post-frame';f.id='dar-post-frame';f.style.display='none';f.title='post';document.body.append(f);}
  return f;
}
function darPost(fn,args){
  const id='w'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
  return new Promise((yes,no)=>{
    darFrame();
    const form=document.createElement('form');
    form.method='POST';form.action=DAR_BACKEND;form.target='dar-post-frame';form.style.display='none';
    const add=(k,v)=>{const i=document.createElement('input');i.type='hidden';i.name=k;i.value=v;form.append(i);};
    add('id',id);add('fn',fn);add('args',JSON.stringify(args||[]));
    document.body.append(form);form.submit();form.remove();
    let tries=0,net=0;
    const poll=()=>{darJsonp('__result',[id]).then(v=>yes(v)).catch(e=>{
      if(e&&e.pending){if(++tries>50){no(new Error('الحفظ ما اتأكدش. جرّب تاني.'));return;}setTimeout(poll,800);return;}
      if(e&&e.net){if(++net>8){no(e);return;}setTimeout(poll,1200);return;}
      no(e);
    });};
    setTimeout(poll,900);
  });
}
function transportCall(name,args){
  if(DAR_WRITES.indexOf(name)>=0)return darPost(name,args);
  return darJsonp(name,args);
}
;
const W=window.W={};
const $=s=>document.querySelector(s), E=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
const B=(text,cls,fn,icon)=>{const b=E('button',cls);if(icon)b.append(W.icon(icon));b.append(document.createTextNode(text));b.onclick=fn;return b;};
const rpc=(name,...args)=>window.demo?window.demo(name,args):transportCall(name,args);
const notice=(msg,err=false)=>{const n=$('#notice');n.hidden=!msg;n.className=err?'error':'';n.textContent=msg;};
const DEVICE_LOCKED_TEXT='الجهاز ده مش مربوط بحسابك، اطلب من مكتب الصيانة يفكوا ربط الجهاز القديم من شاشة «الفريق» وبعدها ادخل هنا برقمك السري.';
const errCode=(e,k)=>{if(!e)return false;if(e.code===k)return true;const m=String(e.message||'');if(k==='DEVICE_LOCKED')return m.indexOf('مش مربوط بحسابك')>=0;if(k==='PIN_SETUP')return m.indexOf('لازم تختار رقم سري')>=0||m.indexOf('مش مسموح')>=0;return false;};
const IDLE_MS=1800000;
let REF=null,refCheckAt=0,refChecking=false;
function refStored(){try{const x=JSON.parse(localStorage.getItem('dw_ref')||'null');return x&&Array.isArray(x.types)&&Array.isArray(x.items)?x:null;}catch(_){return null;}}
function refSave(x){try{localStorage.setItem('dw_ref',JSON.stringify(x));}catch(_){}}
const refEmpty=x=>!x||!Array.isArray(x.items)||!x.items.length||!Array.isArray(x.types)||!x.types.length; const refRole=()=>{try{const r=W.actingRole&&W.actingRole();return r||'supervisor';}catch(_){return 'supervisor';}}; let refErr='';
function refTake(r,fromCheck){const next=Object.assign({},r,{at:Date.now(),v:String(r&&r.v==null?'':r.v)});const changed=!REF||String(REF.v||'')!==next.v||(REF.items||[]).length!==next.items.length;REF=next;refSave(next);if(changed&&fromCheck){try{if(draft)render();}catch(_){}}return REF;}
function refCheck(){if(refChecking||Date.now()-refCheckAt<300000)return;refChecking=true;refCheckAt=Date.now();try{rpc('apiRef',W.credential(refRole())).then(r=>{if(r&&Array.isArray(r.items)&&r.items.length){refErr='';refTake(r,true);}}).catch(()=>{}).finally(()=>{refChecking=false;});}catch(_){refChecking=false;}}
async function refGet(){
 const c=refStored();
 if(REF&&!refEmpty(REF)){refCheck();return REF;}
 if(c&&!refEmpty(c)&&Date.now()-((c.at||0))<86400000){REF=c;refCheck();return REF;}
 try{const r=await rpc('apiRef',W.credential(refRole()));if(r&&Array.isArray(r.items)&&r.items.length){refErr='';return refTake(r,false);}}catch(e){refErr=String(e&&e.message||e);notice('قائمة البنود مش راضية تحمّل — '+refErr+'. جرّب تحديث الصفحة.',true);}
 if(c&&!refEmpty(c)){REF=c;return REF;}
 REF=REF||{types:[],items:[],v:''};return REF;
}
const refTypes=()=>((REF&&REF.types)||[]);
const refItems=()=>((REF&&REF.items)||[]);
const roleOfTab=k=>k==='board'?'supervisor':k;
const seenKey=r=>'dar-workshop-'+window.STORAGE_SCOPE+'-seen-'+r;
const touchRole=r=>{try{localStorage.setItem(seenKey(r),String(Date.now()));}catch(_){}};
function needsUnlock(k){return false;if(data&&data.admin)return false;const r=roleOfTab(k),c=W.credential(r);if(!c)return false;if(draft)return false;let seen=0;try{seen=Number(localStorage.getItem(seenKey(r))||0);}catch(_){seen=0;}if(!seen){touchRole(r);return false;}return Date.now()-seen>IDLE_MS;}
let data, tab=window.START, adminSession=false, draft=null, busy=false, loading=false, adminDirty=false, reportDate='', reportSite='', queueDate='', boardDate='', adminStage='', adminLimit=200, officeStage='جديدة', officeQuery='', teamQuery='';
let team=null, teamErr='';
const datefmt=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'});
const day=ms=>{if(!ms)return '';const p=Object.fromEntries(datefmt.formatToParts(ms).map(x=>[x.type,x.value]));return [p.year,p.month,p.day].join('-');};
const prettyDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')?s.split('-').reverse().join('/'):'غير مسجل';
const dateBadge=j=>{const d=E('span','request-date','تاريخ الطلب: ');const b=E('bdi','',prettyDate(j.requestDate||day(j.requested)));d.append(b);return d;};
const time=ms=>ms?new Intl.DateTimeFormat('ar-EG',{timeZone:'Africa/Cairo',hour:'2-digit',minute:'2-digit',dateStyle:undefined}).format(ms):'غير مسجل';
const statusLabel=s=>s==='مرفوعة للإداريات'?'مرفوعة لمكتب الصيانة':s;
function statusClass(s){return s==='جديدة'?'new':['مستلمة','شغالة','مراجعة المشرف'].includes(s)?'work':s==='مرفوعة للإداريات'?'done':'closed';}
const screenCred=()=>W.credential(((data&&data.admin)||adminSession)?'admin':tab==='board'?'supervisor':tab);
async function load(silent=false){if(loading||busy||draft||silent&&(adminDirty||tab==='admin'))return;loading=true;try{if($('#view .pin-panel'))return;const cred=screenCred();if(!cred&&!window.demo){W.loginPage();return;}const requested=tab,next=await rpc('apiGet',cred);if(tab!==requested){setTimeout(()=>load(),0);return;}data=next;adminSession=!!next.admin;render();W.workshopAlerts?.observe(next);notice('');}catch(e){if(errCode(e,'DEVICE_LOCKED')){W.deviceBlocked(()=>load());return;}if(String(e.message).includes('LOGIN_REQUIRED')){W.loginPage(true);return;}notice(e.message||'التحديث ما تمش. جرّب تاني.',true);}finally{loading=false;}}
function roleCan(k){const r=data&&data.role,adm=!!(data&&data.admin);if(k==='admin')return adm;if(k==='board')return adm||r==='supervisor';if(k==='tech')return SHOW_TECH_LOGIN&&(adm||r==='supervisor'||r==='tech');return false;}
function render(){if(!data)return;if(!roleCan(tab))tab=data.role==='tech'?'tech':'board';try{localStorage.setItem('dar-workshop-'+window.STORAGE_SCOPE+'-lasttab',tab);}catch(_){}W.header(({board:'لوحة المشرف',tech:'شاشة الفني',admin:'مكتب الصيانة'})[tab]||'ورشة الصيانة',data.meta.site);const v=$('#view'), nav=$('#tabbar');v.replaceChildren();nav.replaceChildren();if(tab==='board'){const bd=E('div','ws-band');bd.setAttribute('aria-hidden','true');v.append(bd);}if(data.admin&&tab!=='admin'){const who={board:'المشرف',tech:'الفني'}[tab]||'';const strip=E('div','office-strip');strip.append(E('span','office-strip-text','أنت داخل شاشة '+who+' بحساب مكتب الصيانة'),B('رجوع لمكتب الصيانة','secondary office-back',()=>{tab='admin';data=null;$('#view').replaceChildren();load();},'back'));v.append(strip);}nav.hidden=!!draft;
[['board','المشرف','grid'],['tech','الفني','helmet'],['admin','مكتب الصيانة','clip']].filter(([k])=>roleCan(k)).forEach(([k,t,i])=>nav.append(B(t,tab===k?'on':'',()=>{if(k!==tab&&adminDirty&&!confirm('هتسيب التعديلات من غير حفظ؟'))return;adminDirty=false;const go=()=>{tab=k;if(window.demo){render();return;}data=null;$('#view').replaceChildren();load();};if(k!==tab&&needsUnlock(k))return W.unlock(k,go);go();},i)));
W.workshopAlerts?.paint();if(tab==='board'&&!draft)W.workshopAlerts?.opened?.();if(draft){if(draft.create)W.createIntake(v);else if(draft.adminEdit)adminEdit(v);else W.supervisorDetail(v);return;}W.alertView.reset();if(tab==='admin'&&data.admin){admin(v);return;}if(tab==='tech'){W.tech(v);return;}if(data.role==='supervisor')v.append(W.newIntakeButton());
const dayOf=j=>String(j.requestDate||day(j.requested)||day(j.start)||day(j.done)||day(j.closedAt)||'none');const todayKey=day(Date.now()),yKey=day(Date.now()-86400000);const dayKeys=[];data.jobs.forEach(j=>{const k=dayOf(j);if(dayKeys.indexOf(k)<0)dayKeys.push(k);});if(dayKeys.indexOf(todayKey)<0)dayKeys.push(todayKey);dayKeys.sort((a,b)=>a===b?0:a==='none'?1:b==='none'?-1:a<b?1:-1);const dayName=k=>k==='none'?'بدون تاريخ':k===todayKey?'النهارده':k===yKey?'امبارح':prettyDate(k);if(!boardDate||dayKeys.indexOf(boardDate)<0)boardDate=todayKey;const dayJobs=data.jobs.filter(j=>dayOf(j)===boardDate);const fday=E('section','panel board-day');const dsel=E('select','entry');dsel.setAttribute('aria-label','يوم الطلبات');dayKeys.forEach(k=>dsel.append(new Option(dayName(k),k)));dsel.value=boardDate;dsel.onchange=()=>{boardDate=dsel.value;render();};fday.append(E('h2','','طلبات يوم '+dayName(boardDate)),dsel);if(boardDate!==todayKey)fday.append(B('رجوع للنهارده','secondary',()=>{boardDate=todayKey;render();},'back'));v.append(fday);const summary=E('div','summary');for(const [k,t] of [['جديدة','جديدة'],['مستلمة','مستلمة'],['شغالة','شغالة'],['مراجعة المشرف','للمراجعة'],['مرفوعة للإداريات','لمكتب الصيانة'],['مقفولة','مقفولة']]){const tile=E('div','s'+(summary.children.length+1));tile.append(E('b','',dayJobs.filter(j=>j.status===k).length),E('span','',t));summary.append(tile);}v.append(summary);
const board=E('div','board');const rejectedJobs=dayJobs.filter(j=>j.status==='مرفوض');const showRej=!!window.__showRejected&&!!data.admin;const active=[...dayJobs.filter(j=>j.status!=='مقفولة'&&j.status!=='مرفوض'),...dayJobs.filter(j=>j.status==='مقفولة').sort((a,b)=>b.closedAt-a.closedAt).slice(0,20)];active.sort((a,b)=>['مراجعة المشرف','جديدة','مستلمة','شغالة','مرفوعة للإداريات','مقفولة'].indexOf(a.status)-['مراجعة المشرف','جديدة','مستلمة','شغالة','مرفوعة للإداريات','مقفولة'].indexOf(b.status)||a.requested-b.requested);if(showRej)active.push(...rejectedJobs);const closeView=j=>{v.replaceChildren();v.append(B('رجوع للطلبات','secondary',()=>render(),'back'));adminJob(v,j,true);window.scrollTo(0,0);};if(data.admin&&rejectedJobs.length)v.append(B((showRej?'إخفاء المرفوضة':'المرفوضة')+' ('+rejectedJobs.length+')','secondary',()=>{window.__showRejected=!window.__showRejected;render();},'filter'));active.forEach(j=>board.append(card(j,()=>{if(data.admin&&j.status!=='مقفولة'){closeView(j);return;}if((j.status==='مرفوعة للإداريات'||j.status==='مرفوض')&&data.role==='supervisor'){closeView(j);return;}if(['مرفوعة للإداريات','مقفولة','مرفوض'].includes(j.status)){showTrail(j);return;}if(data.role==='supervisor'||window.demo)W.open(j);})));v.append(board);if(!active.length)v.append(E('p','empty','مفيش طلبات في اليوم ده.'));
}
const STAGES=[['جديدة','requested'],['مستلمة','start'],['شغالة','workAt'],['مراجعة المشرف','reviewAt'],['مرفوعة للإداريات','done'],['مقفولة','closedAt']];
function stageDots(j){const n=E('div','stage-dots'), k=STAGES.findIndex(([s])=>s===j.status);n.setAttribute('aria-label','المرحلة '+(k+1)+' من 6: '+statusLabel(j.status));STAGES.forEach(([stage,field],i)=>{const dot=E('span',i===k?'now':j[field]?'past':'',String(i+1));dot.title=statusLabel(stage);n.append(dot);});return n;}
function stageTrail(j){const list=E('ol','stage-trail');STAGES.forEach(([s,k])=>{const d=j[k],l=E('li',s===j.status?'now':'');l.append(E('strong','',statusLabel(s)),E('span','',d?prettyDate(day(d))+' · '+time(d):'غير مسجلة'));list.append(l);});return list;}
function showTrail(j){const box=E('dialog','panel stage-dialog');box.append(E('h2','',j.car+' · '+j.id),stageTrail(j),B('رجوع','secondary',()=>box.close()));box.addEventListener('close',()=>box.remove());document.body.append(box);box.showModal();}
function card(j,action){const cls=statusClass(j.status), b=E('button','card '+cls), m=E('div','main');m.append(E('div','car'+(function(n){return n>7?' xs':(n>4?' sm':'');})(String(j.car==null?'':j.car).trim().length),j.car),E('div','sub',[j.type,j.model].filter(Boolean).map(function(x){return String(x).trim().replace(/\s+/g,' ').replace(/([A-Za-z0-9])\s+(?=[A-Za-z0-9])/g,'$1\u00A0');}).join(' • ')),E('div','age',j.id),dateBadge(j),stageDots(j));const side=E('div','side'),facts=E('div','cardfacts');const addFact=(l,v,k)=>{const t=String(v==null?'':v).trim();const row=E('div','fact'+(k?' '+k:''));const vv=E('span','fval'+(t?'':' na'),t||'—');if(t)vv.title=t;row.append(E('span','flabel',l),vv);facts.append(row);};addFact('موقع السيارة',j.site,'site');addFact('الورشة',j.place,'place');addFact('المشرف',j.supervisor);addFact('الفني',j.tech);side.append(facts,E('span','pill '+cls,statusLabel(j.status)));b.append(m,side);b.onclick=action;return b;}
function admin(v){if(!reportDate)reportDate=day(Date.now());
const f=E('section','panel');f.append(E('h2','','بيان عمل الورشة اليومي'));const ds=E('input','entry');ds.type='date';ds.value=reportDate;ds.setAttribute('aria-label','التاريخ');ds.onchange=()=>{reportDate=ds.value;render();};const ss=E('select','entry');ss.setAttribute('aria-label','موقع الورشة');ss.append(new Option('كل المواقع',''));[...new Set([data.meta.site,...data.jobs.map(j=>j.site)].map(x=>String(x==null?'':x).trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ar')).forEach(s=>{ss.append(new Option(s,s));});ss.value=reportSite||'';ss.onchange=()=>{reportSite=ss.value;render();};f.append(ds,ss);v.append(f);
const exportButtons=E('div','row report-exports');f.append(exportButtons);exportButtons.append(B('طباعة البيان أو حفظ PDF','secondary',()=>{if(adminDirty){notice('احفظ التعديلات قبل طباعة البيان.',true);return;}printDaily(reportJobs());},'clip'),B('تنزيل Excel','secondary',()=>{if(adminDirty){notice('احفظ التعديلات قبل تنزيل البيان.',true);return;}W.downloadExcel(reportJobs(),reportSite||'كل المواقع',reportDate);},'grid'));v.append(teamPanel(),adminAll(),W.newIntakeButton());const queue=E('section','admin-queue');const reports=E('section','admin-report');v.append(queue,reports);W.alertView.mount(queue,reports);if(!team&&!teamErr)loadTeam();}
const reportJobs=()=>data.jobs.filter(j=>(!reportSite||j.site===reportSite||(!String(j.site==null?'':j.site).trim()&&reportSite===data.meta.site))&&day(j.done||j.closedAt)===reportDate&&['مرفوعة للإداريات','مقفولة'].includes(j.status));

function printDaily(jobs){
 const root=$('#daily-print');root.replaceChildren();
 const head=E('header','print-heading');const info=E('div');info.append(E('h1','','بيان عمل الورشة اليومي'),E('p','','الموقع: '+(reportSite||'كل المواقع')+' | تاريخ الانتهاء: '+prettyDate(reportDate)));head.append(W.logo('report-seal'),info);root.append(head,W.logoRow());
 if(!jobs.length)root.append(E('p','','مفيش أعمال منتهية للموقع والتاريخ المختارين.'));
 else root.append(W.reportTable(jobs));
 const images=Array.from(root.querySelectorAll('img'));
 Promise.all(images.map(img=>img.decode?img.decode().catch(()=>{}):Promise.resolve())).then(()=>window.print());
}
function adminJob(v,j,canClose){const a=E('section','panel');a.append(E('h2','',j.car+' · '+j.id),E('span','pill '+statusClass(j.status),statusLabel(j.status)),dateBadge(j),E('p','','الورشة: '+j.site+' · العداد: '+j.odo+' كم'+(j.oil!==''?' · كمية الزيت: '+j.oil+' لتر · فلتر زيت: '+j.filter+' · زيت قديم مسحوب: '+j.oldOil+' لتر':'')),E('p','','الفني: '+j.tech+' · المشرف: '+j.supervisor),E('p','','الدخول: '+time(j.start)+' · الخروج: '+time(j.done)+' · المدة: '+j.duration+' دقيقة'),E('p','',j.works));const trail=E('details','stage-details');trail.append(E('summary','','مراحل الطلب وتوقيتها'),stageTrail(j));a.append(trail);if(j.photo)a.append(W.photoPanel(j,false));if(!canClose&&j.note)a.append(E('p','','ملاحظة الإداريات: '+j.note));if(j.arrival)a.append(E('p','','وقت قدم: '+time(j.arrival)));const edits=[];const byPlace=new Map();(j.lines||[]).forEach((l,i)=>{const k=l.place||'مكان العمل غير مسجل';if(!byPlace.has(k))byPlace.set(k,[]);byPlace.get(k).push([l,i]);});for(const [place,lines] of byPlace){const group=E('section','admin-place');group.append(E('h3','place-header',place));lines.forEach(([l,i])=>{group.append(E('strong','',l.cat+(l.source?' · '+l.source:''))); if(canClose){const t=E('textarea','entry');t.value=l.text;t.oninput=()=>{adminDirty=true;a.dataset.edited='1';};t.setAttribute('aria-label','وصف بند الصيانة');group.append(t);edits[i]=t;}else group.append(E('p','',l.text));if(l.audio&&v.id!=='daily-print')group.append(W.voicePlay(j.id,i));});a.append(group);}if(data.admin){const bar=E('div','office-actions');bar.append(B('رفض الطلب','secondary',async()=>{if(busy)return;if(!confirm('ترفض الطلب '+j.id+'؟ هيختفي من المشرف ومش هيرجع بالـ sync.'))return;busy=true;try{await rpc('apiReject',W.credential('admin'),j.id);busy=false;await load();notice('اترفض ✓');}catch(e){notice(e.message,true);}finally{busy=false;}}),B('حذف الطلب نهائي','secondary',async()=>{if(busy)return;if(!confirm('حذف نهائي للطلب '+j.id+' وبنوده وأي سطر تقرير؟ مفيش رجوع.'))return;busy=true;try{await rpc('apiDeleteJob',W.credential('admin'),j.id);busy=false;await load();notice('اتمسح ✓');}catch(e){notice(e.message,true);}finally{busy=false;}}));a.append(bar);}if(j.review&&canClose)a.append(E('p','error','راجع صياغة الوصف قبل القفل.'));if(canClose){const n=E('input','entry');n.placeholder='ملاحظة (اختياري)';n.oninput=()=>{adminDirty=true;a.dataset.edited='1';};a.append(n,B('قفل الطلب','primary',async()=>{if(busy)return;busy=true;try{await rpc('apiClose',W.credential(darRole()),j.id,n.value,edits.map(t=>t.value));adminDirty=false;busy=false;await load();notice('اتقفل ✓');}catch(e){notice(e.message,true);}finally{busy=false;}},'check'));}v.append(a);return a;}
function loadTeam(){teamErr='';rpc('apiTeamRead',W.credential('admin')).then(t=>{team=t;if(tab==='admin'&&data&&data.admin&&!draft)render();}).catch(e=>{teamErr=e.message||'الفريق ما اتحملش.';if(tab==='admin'&&data&&data.admin&&!draft)render();});}
function teamPanel(){const box=E('section','panel');box.append(E('h2','','الفريق'),E('p','tagline','كل واحد له رقم وظيفي ودور. أول مرة يدخل بيعمل رقمه السري بنفسه. لو نسي الرقم: «حدد رقم سري». لو غيّر تليفونه: «فك ربط الجهاز».'));
 const list=E('div','admin-list');
 if(!team){list.append(E('p','empty',teamErr||'جاري التحميل…'));box.append(list,B('جرّب تاني','secondary',()=>{team=null;teamErr='';render();}));return box;}
 const search=E('input','entry office-search');search.type='search';search.placeholder='ابحث بالاسم أو الرقم الوظيفي';search.value=teamQuery;search.setAttribute('aria-label','بحث بالاسم أو الرقم الوظيفي');search.autocomplete='off';box.append(search);
 const heads=[];const rows=[];
 ['admin','supervisor','tech'].forEach(role=>{const people=team.people.filter(p=>p.role===role);if(!people.length)return;
  const h=E('h3','place-header team-head');const label=((team.roles.find(r=>r.k===role)||{}).t||role);h.textContent=label+' ('+people.length+')';heads.push({h,role,label,n:people.length});list.append(h);
  people.forEach(p=>{const row=E('button','office-row team-row');
   row.append(E('strong','or-code',p.name||'—'),E('span','pill '+(p.bound?'closed':'new'),(p.devices>1?'مربوط على '+p.devices+' أجهزة':p.bound?'مربوط':'مش مربوط')),E('span','or-site','رقم '+p.number),E('span','or-time',p.last?'آخر دخول '+p.last:''));
   row.onclick=()=>personDialog(p);rows.push({row,p,role});list.append(row);});});
 const paintCount=()=>{const q=teamQuery.trim().toLowerCase();const seen={};rows.forEach(({row,p,role})=>{const hit=!q||String(p.name||'').toLowerCase().indexOf(q)>=0||String(p.number||'').indexOf(q)>=0;row.hidden=!hit;if(hit)seen[role]=(seen[role]||0)+1;});heads.forEach(({h,role,label,n})=>{const k=seen[role]||0;h.textContent=label+' ('+(q?k+' من '+n:n)+')';h.hidden=q&&!k;});};
 search.oninput=()=>{teamQuery=search.value;paintCount();};
 paintCount();
 box.append(list,B('أضف شخص','secondary',()=>personDialog(null),'plus'));
 return box;}
function personDialog(p){const isNew=!p;const d=E('dialog','panel');d.append(E('h2','',isNew?'إضافة شخص':p.name));
 const mkf=(label,value,type)=>{const l=E('label','admin-field');l.append(E('span','',label));const f=E('input','entry');if(type)f.type=type;f.value=value==null?'':String(value);l.append(f);d.append(l);return f;};
 const num=mkf('الرقم الوظيفي',isNew?'':p.number,'text');num.inputMode='numeric';num.autocomplete='off';
 const nm=mkf('الاسم',isNew?'':p.name);
 let role=isNew?'tech':p.role;
 if(isNew){const l=E('label','admin-field');l.append(E('span','','الدور'));const s=E('select','entry');[['tech','فني'],['supervisor','مشرف'],['admin','مكتب الصيانة']].forEach(([k,t])=>s.append(new Option(t,k)));s.value=role;s.onchange=()=>{role=s.value;};l.append(s);d.append(l);}
 else{const l=E('label','admin-field');l.append(E('span','','الدور'));const s=E('select','entry');[['tech','فني'],['supervisor','مشرف'],['admin','مكتب الصيانة']].forEach(([k,t])=>s.append(new Option(t,k)));s.value=p.role;s.onchange=()=>{role=s.value;};l.append(s);d.append(l,E('p','tagline',(p.bound?'مربوط':'مش مربوط')+' · الرقم السري والجهاز بيفضلوا زي ما هما، وهيدخل من شاشة الدور الجديد'));}
 const msg=E('p','tagline','');d.append(msg);
 const act=(payload,ok)=>{if(busy)return;busy=true;msg.className='tagline';msg.textContent='جاري الحفظ…';
  rpc('apiTeamSave',W.credential('admin'),payload).then(t=>{team=t;busy=false;d.close();d.remove();notice(ok);load();}).catch(e=>{busy=false;msg.className='error';msg.textContent=e.message||'الحفظ ما تمش';});};
 d.append(B('حفظ','primary',()=>act(isNew?{op:'add',number:num.value,name:nm.value,role}:{op:'save',number:p.number,newNumber:num.value,name:nm.value,role:role},'اتحفظ ✓'),'check'));
 if(!isNew){
  const pin=E('input','entry');pin.type='password';pin.inputMode='numeric';pin.maxLength=4;pin.autocomplete='off';pin.placeholder='رقم سري جديد (٤ أرقام)';
  d.append(pin,B('حدد رقم سري','secondary',()=>act({op:'pin',number:p.number,role:p.role,pin:pin.value},'الرقم السري اتحدد ✓')));
  d.append(B('فك ربط الجهاز','secondary',()=>{if(!confirm('هيتشال ربط الجهاز القديم بس، والرقم السري بتاعه هيفضل زي ما هو. بعدها يدخل برقمه السري من تليفونه الجديد.'))return;act({op:'reset',number:p.number,role:p.role},'اتفك ربط الجهاز ✓');}));
  d.append(B('صفّر الرقم السري','secondary',()=>{if(busy)return;if(!confirm('هيمسح الرقم السري وربط الجهاز لـ '+p.name+'، وأول دخول هيطلب منه يختار رقم سري جديد. نكمل؟'))return;busy=true;msg.className='tagline';msg.textContent='جاري التصفير…';rpc('apiPinReset',W.credential('admin'),p.number,p.role).then(()=>{busy=false;msg.className='tagline';msg.textContent='';notice('الرقم السري اتصفّر ✓ — أول دخول هيختار رقم جديد');load();}).catch(e=>{busy=false;msg.className='error';msg.textContent=e.message||'التصفير ما تمش';});}));
  d.append(B('امسح الشخص','secondary',()=>{if(!confirm('هيتشال '+p.name+' من السجل؟ الطلبات القديمة هتفضل باسمه.'))return;act({op:'delete',number:p.number,role:p.role},'اتمسح ✓');}));
 }
 d.append(B('رجوع','secondary',()=>{d.close();d.remove();}));
 d.addEventListener('close',()=>d.remove());document.body.append(d);d.showModal();}
function adminAll(){const box=E('section','panel office-panel');
 box.append(E('h2','','كل الطلبات'),E('p','tagline','اختار المرحلة، ودوس على الطلب تفتحه زي ما هو.'));
 const counts={};STAGES.forEach(([st])=>counts[st]=0);data.jobs.forEach(j=>{if(counts[j.status]!=null)counts[j.status]++;});
 const seg=E('div','office-seg');seg.setAttribute('role','tablist');seg.setAttribute('aria-label','مراحل الطلبات');
 STAGES.forEach(([st])=>{const b=E('button','seg'+(officeStage===st?' on':''));b.setAttribute('role','tab');b.setAttribute('aria-selected',String(officeStage===st));
  b.append(E('span','seg-n',String(counts[st]||0)),E('span','seg-t',statusLabel(st)));
  b.onclick=()=>{officeStage=st;officeQuery='';render();};seg.append(b);});
 box.append(seg);
 const search=E('input','entry office-search');search.type='search';search.placeholder='ابحث بكود المعدة';search.value=officeQuery;search.setAttribute('aria-label','بحث بكود المعدة');search.autocomplete='off';
 box.append(search);
 const all=data.jobs.filter(j=>j.status===officeStage).sort((a,b)=>(b.requested||0)-(a.requested||0)||String(a.id).localeCompare(String(b.id)));
 const wrap=E('div','office-rows');const rows=[];
 all.forEach(j=>{const row=E('button','office-row');
  row.append(E('strong','or-code',j.car||'—'),E('span','pill '+statusClass(j.status),statusLabel(j.status)),E('span','or-site',j.site||'—'),E('span','or-time',j.requested?prettyDate(day(j.requested)):''));
  row.onclick=()=>openAdminEdit(j);rows.push(row);wrap.append(row);});
 if(!all.length)wrap.append(E('p','empty','مفيش طلبات في المرحلة دي.'));
 const countLine=E('p','tagline list-count','');
 const paintCount=()=>{const q=officeQuery.trim().toLowerCase();let n=0;rows.forEach((r,i)=>{const hit=!q||String(all[i].car||'').toLowerCase().indexOf(q)>=0;r.hidden=!hit;if(hit)n++;});countLine.textContent=q?('الظاهر '+n+' من '+all.length+' طلب في '+statusLabel(officeStage)):(all.length+' طلب في '+statusLabel(officeStage));};
 search.oninput=()=>{officeQuery=search.value;paintCount();};
 paintCount();
 box.append(countLine,wrap);return box;}
async function openAdminEdit(j){if(busy||draft)return;busy=true;notice('');try{const D=await rpc('apiAdminRead',W.credential('admin'),j.id);busy=false;adminDirty=false;draft={adminEdit:true,j,data:D};render();window.scrollTo(0,0);}catch(e){busy=false;notice(e.message||'الطلب ما اتفتحش.',true);}}
function adminEdit(v){const d=draft,D=d.data,j=d.j;const mark=()=>{adminDirty=true;};
 const p=E('section','panel wtitle'),h=E('div','carhead'),idn=E('div');
 idn.append(E('div','car',String(D.form[3]||'')),E('div','tagline',j.id+' · '+statusLabel(D.status)));
 h.append(idn,B('رجوع','secondary',()=>{if(busy)return;if(adminDirty&&!confirm('هتسيب التعديلات من غير حفظ؟'))return;adminDirty=false;draft=null;notice('');render();load();},'back'));
 p.append(h,E('p','tagline','تعديل مكتب الصيانة: الخانات والمرحلة والتوقيتات.'));v.append(p);
 const mk=(parent,label,value,type,area)=>{const l=E('label','admin-field');l.append(E('span','',label));const f=E(area?'textarea':'input','entry');if(type)f.type=type;f.value=type==='datetime-local'?String(value||'').slice(0,16):String(value??'');if(area)f.maxLength=700;f.oninput=mark;l.append(f);parent.append(l);return f;};
 const sel=(parent,label,options,value,cb)=>{const l=E('label','admin-field');l.append(E('span','',label));const s=E('select','entry');const opts=options.slice();if(!opts.includes(value||''))opts.push(value||'');opts.forEach(o=>s.append(new Option(o===''?'بدون':o,o)));s.value=value||'';s.onchange=()=>{if(cb)cb(s.value);mark();};l.append(s);parent.append(l);return s;};
 const formSec=E('section','panel');formSec.append(E('h2','','بيانات الطلب'));const formInputs=[];
 [0,3,11,1,2,5,6].forEach(i=>{formInputs[i]=mk(formSec,D.formLabels[i],D.form[i],i===0?'datetime-local':null,i===6);});
 const more=E('details','admin-more');more.append(E('summary','','بقية بيانات الطلب'));const moreBody=E('div','');more.append(moreBody);
 [4,7,8,9,10,12].forEach(i=>{formInputs[i]=mk(moreBody,D.formLabels[i],D.form[i]);});formSec.append(more);v.append(formSec);
 const shop=E('section','panel');shop.append(E('h2','','بيانات الورشة'));
 const site=mk(shop,'موقع السيارة',D.site),odo=mk(shop,'عداد الورشة (كم)',D.odo),oil=mk(shop,'كمية الزيت (لتر)',D.oil),filter=sel(shop,'فلتر زيت',D.filters,D.filter),oldOil=mk(shop,'كمية الزيت القديم المسحوب (لتر)',D.oldOil),sup=sel(shop,'مشرف الصيانة (تلقائي)',[D.supervisor||''],D.supervisor),tech=sel(shop,'اسم الفني',[''].concat(D.techs),D.tech),works=mk(shop,'الأعمال المنفذة',D.works),note=mk(shop,'ملاحظات الإداريات',D.note,null,true);sup.disabled=true;
 v.append(shop);const extraP=E('section','panel');extraP.append(E('h2','','البنود والمطلوب للاستكمال'));extraP.append(E('p','','البنود المطلوبة: '+(D.reqItems||'—')));extraP.append(E('p','','المطلوب لاستكمال الصيانة: '+(D.need||'—')));v.append(extraP);
 const st=E('section','panel');st.append(E('h2','','المرحلة وتوقيتها'),E('p','tagline','غيّر المرحلة أو صحّح أي وقت. الترتيب لازم يكون من الأول للآخر.'));const status=sel(st,'الحالة',D.stages,D.status);[...status.options].forEach(o=>{o.textContent=statusLabel(o.value);});const times=D.times.map(t=>mk(st,t.label,t.value,'datetime-local'));v.append(st);
 const ln=E('section','panel');ln.append(E('h2','','بنود الصيانة'));const state=D.lines.map(l=>({cat:l.cat,place:l.place,source:l.source||'',q:l.q||1,text:l.text,index:l.index,audio:l.audio||null,remove:false,node:null}));
 const draw=s=>{const b=E('div','admin-line');s.node=b;const cat=sel(b,'التصنيف',D.cats,s.cat,x=>{s.cat=x;if((x==='قطع غيار'||x==='مواد تشغيل')&&!(Number(s.q)>0))s.q=1;b.replaceWith(draw(s));});sel(b,'مكان التنفيذ',D.places,s.place,x=>{s.place=x;});sel(b,'الكمية',['1','2','3','4','5','6','7','8','9','10','11','12'],String(s.q||1),x=>{s.q=Number(x);});
  if(s.cat===D.cats[0])sel(b,'مصدر القطعة',D.partSources,s.source,x=>{s.source=x;});
  const t=E('label','admin-field');t.append(E('span','','وصف البند'));const ta=E('textarea','entry');ta.maxLength=700;ta.value=s.text;ta.oninput=()=>{s.text=ta.value;mark();};t.append(ta);b.append(t);
  if(s.audio){const c=E('label','admin-check'),cb=E('input');cb.type='checkbox';cb.checked=s.remove;cb.onchange=()=>{s.remove=cb.checked;mark();};c.append(cb,E('span','','امسح التسجيل الصوتي'));b.append(c,E('p','tagline','فيه تسجيل صوتي محفوظ للبند ده.'));}
  b.append(B('امسح البند','secondary',()=>{if(busy)return;const i=state.indexOf(s);if(i>-1)state.splice(i,1);b.remove();mark();}));return b;};
 const boxes=E('div','');state.forEach(s=>boxes.append(draw(s)));ln.append(boxes);
 ln.append(B('أضف بند','secondary',()=>{if(busy)return;if(state.length>=12)return notice('الحد 12 بند.',true);const s={cat:D.cats[0],place:D.places[0],source:D.partSources[0]||'',text:'',index:null,audio:null,remove:false,node:null};state.push(s);boxes.append(draw(s));mark();},'plus'));
 v.append(ln);
 const fin=E('section','panel');fin.append(E('h2','','حفظ التصحيح'));
 const reasonEl=E('input','entry');reasonEl.placeholder='سبب التصحيح (مطلوب)';reasonEl.maxLength=250;reasonEl.oninput=mark;fin.append(reasonEl);
 fin.append(B('حفظ التعديلات','primary',async()=>{if(busy)return;if(!reasonEl.value.trim()){notice('اكتب سبب التصحيح.',true);reasonEl.focus();return;}busy=true;
  try{await rpc('apiAdminEdit',W.credential('admin'),j.id,{stamp:D.stamp,form:formInputs.map((f,i)=>f?f.value:D.form[i]),times:times.map(f=>f.value),status:status.value,site:site.value,odo:odo.value,oil:oil.value,filter:filter.value,oldOil:oldOil.value,tech:tech.value,supervisor:sup.value,works:works.value,note:note.value,lines:state.map(s=>({cat:s.cat,place:s.place,source:s.source,q:s.q,text:s.text,index:s.index,removeAudio:!!s.remove})),reason:reasonEl.value});
   adminDirty=false;busy=false;draft=null;notice('اتحفظ التصحيح ✓');await load();}catch(e){busy=false;notice(e.message||'الحفظ ما تمش.',true);}},'check'));
 if(D.audit.length){const a=E('details','admin-more');a.append(E('summary','','آخر تعديلات مكتب الصيانة'));D.audit.forEach(x=>a.append(E('p','',x.actor+' · '+time(x.at)+' · '+x.reason+' · '+((x.fields||[]).join('، ')))));fin.append(a);}
 v.append(fin);}
window.addEventListener('load',()=>{if(SHOW_TECH_LOGIN&&tab==='board'&&!W.credential('supervisor')&&W.credential('tech'))tab='tech';W.refresh=()=>{if(draft)return notice('كمّل الطلب أو ارجع للقائمة عشان تحدّث.');if(adminDirty&&!confirm('التحديث هيمسح أي تعديلات ما اتحفظتش. تحدّث؟'))return;adminDirty=false;load();};$('#refresh').onclick=()=>W.refresh();const acct=$('#account');if(acct)acct.onclick=()=>W.accountSheet();if(W.accountPaint)W.accountPaint();load();});
;
(()=>{
const assets=[["DAR GROUP / مجموعة دار","data:image/png;base64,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"],["Alshorouk Contracting Company","data:image/png;base64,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"],["DAR Developments","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAE4AAABYCAMAAABs+zGpAAABBmlDQ1BJQ0MgUHJvZmlsZQAAeJxjYGCSYAACJgEGhty8kqIgdyeFiMgoBQYkkJhcXMCAGzAyMHy7BiIZGC7r4lGHC3CmpBYnA+kPQFxSBLQcaGQKkC2SDmFXgNhJEHYPiF0UEuQMZC8AsjXSkdhJSOzykoISIPsESH1yQRGIfQfItsnNKU1GuJuBJzUvNBhIRwCxDEMxQxCDO4MTGX7ACxDhmb+IgcHiKwMD8wSEWNJMBobtrQwMErcQYipAP/C3MDBsO1+QWJQIFmIBYqa0NAaGT8sZGHgjGRiELzAwcEVj2oGICxx+VQD71Z0hHwjTGXIYUoEingx5DMkMekCWEYMBgyGDGQBMpUCRBqmilgAAAwBQTFRF+/z8CClP6OnrNTU10dbaKioqDzRXp6ipcXV4lZaYtba2zdnjxcjLlaOvT2R3h4eIZmhqR0ZIjJqlCzRj2uXubnqDVlZXJTpSCBozDSQ7rbnGGRoaLkNWOVVveIWRBS5gSlxsTGaFLUdnepaxucXPbImpkarHl7HMutPsVnOTYF5fYF9imrrkvtDbAA0tIB8iIjxjQT0+foB+tcrp4d7e4uHfCwkKAR5IQD9EQkE/YWBegn5/vsC/wL+9wcG/w87g3vD/4d/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYXwFWwAAAQB0Uk5T////////////////////////////////////////////////////////////////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADEigjMAAAYNSURBVHja5Vlpe6I6GCUhkIVAABF3q22n7ezb3ff7///UPW9ARVu9lfo882HesRhIcnLeNcEJgm8hPPhOpKouCpcO7SXhykk2vSTcaDJKL+fadB6P42FyMThGsppeDC6OGZvMl5fxcDoCGhuxyVJcBA5oA8ZiNhlexhXM4zGWXSIpwK7hx1YvLyXTtGzBGFskL3IvD6pyXt54zxLD9W1WvsS9fw/n7KZRlggu7uL5MunN7ev1iI1e3VwTNUJcP4wm897xPF2Qjjc38QhI1wBcfGXxhM37KZyO2CfAgd0kvnt4QOKu74loHL9OeqEBgbFXN2yd/HO/mI7Y+h15eMzi7Gx+STbxwcFe3d1hcjmel9ev35EFofDibHoi8/afxKlnUo4J+D5ulli9P58dG8RsPEobL5cfRuzD4t3r3nBrirRMtHvscjxmn35miwYuE72UXW9sxJcTuMAb7uoKcEkPZePrdHu7HDdVKo4Hg55wbLRLgBvPDc6JB73YWYK731apRVtC+8LBFWyrLGkOcldwdl84YtfC3Wdks6urqziOe3qW4OK0rXmxd8FgELd4/eGQEHFjM9Kylex9b7hkRdXYs2tqct8wbuEWQBu8FG7rimoRx43tOsr2gYsbuKxxQ+sJ74ysR4GaTDbsWhW3MnnEjv/fQb1azuuVobZeZatsX/T5u4Ww1vpZiU0gD7e4COH/xMUOe9/oZUNIqaU0xkj8s0I8sbQbqnyodqK1OWUq44owDJ01xhqJ0T/uqyNmOZbEmo24PCrqWp5gKMMoirQH4YksfnXdeOBu5rr4PJAzLK+O29CAHOA2BbSOfutow4uo/vdgfBSGWCN4FhzIhoXZLm1nYXhgK16ERRSKZ8JxF0aF3eiioog025MazzoTTsMFZh7NVLu4wMRodRC/b6Ii/OieCydqPJCNrSXaUXGgbQ7XhfIEXNSF4wr3ijdNeOaRYl5ZezxQwijsztCAq/1wowKHqWo/EuGIKOfHIuUJODzwZcUZHxZ1V1vhollUi6Nxtw/HG7hIoyHAQcCQBfVy8YMgcXX4xolTWYHZ8oCdV1A6YhiFI7oRSDXtlHLaCB6cC0fGUX8FnOvwl5AsyZHSUqs6B9ypKvUEHCIhF4HNOTdGF5Btt9DIidycxQ5oUJZrHQjULlXUhfMFgrwJtjCmPQ8ujBwXlBqAsAVl8dZRPAdefgaci3zFkm2uJsUY9XBXkSRy7HgUN/WuA8d/94nFndzUBLDNd6GBPA4psPjJ8rkbTtq8ERR0GzpR2MlRisTQnVZW77Yp2AoZzo3bwNmQqhTvwkUny+ceO/kZkSGQ/dv5b6NovHPmht0xZane6G0vR8X8LJGaW2txPQ47FcnC0Udcy1t2PmcbQIMS5xB05qAi5pt3F89OHd3ATdiWNAoqhNVPiLkOOTy1bz/6IsqbWypQhTi+k8H2csOtiHIJUKm7uyHKQFg43rXOU77gHNs2bDWLlKWjQKqKQv/AuXThW41TQWP6qUE5n81CJS33kNicZrNcP9p9rFZO5Xleq1qpXKkvym+JqGl4lreZLoc0BA9q4t3o4Gi4PNSXUz3kJIlv7FijBuEI1t5spDPi0ueuE/3tontHEf54Nj//bMefwYwf48eNpWCzog06HNA42YrcYaw/sFEXzmj4En+SQT1FBAQnwx/ml3ISYaHgQmkFYu+LA4j8A1O0o7xQDscxoykMuYYruXZCU9HRqP3a7BNE+S6RT44C1CCqAqGkCCqNpYWyEltF7VSCk4XLUesd/c64rDX22IDqw62T+0d5LvMyrQKZT6lm06pO4+xU6gQtmaIs5Ni1SAe3BN+lwVYkFZ2ASrKBPNxubZlaCuapNxPFZ0nL0gVdGOxfHoVJkmYYD6aclA1uK/qRb3roDc+2SqrGTfiq/JGWXlgErv7W91EjadxOv8bTp6oO0W7TMk1lij9pqIlv/0VSQrTUJRp0lzpq4FHpe5ox9vB3+lwNh/TxMuwKErXpW6qM3gUylWeZypRqLhlNONi+K9EIMtb6N6WmvZUE71DWP7CbLjygq6VP9fI3IM6/p/+1eUL+A0TTWFjjDrlmAAAAAElFTkSuQmCC"],["Engineering Industries Company","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIkAAABECAMAAACCjOaRAAABBmlDQ1BJQ0MgUHJvZmlsZQAAeJxjYGCSYAACJgEGhty8kqIgdyeFiMgoBQYkkJhcXMCAGzAyMHy7BiIZGC7r4lGHC3CmpBYnA+kPQFxSBLQcaGQKkC2SDmFXgNhJEHYPiF0UEuQMZC8AsjXSkdhJSOzykoISIPsESH1yQRGIfQfItsnNKU1GuJuBJzUvNBhIRwCxDEMxQxCDO4MTGX7ACxDhmb+IgcHiKwMD8wSEWNJMBobtrQwMErcQYipAP/C3MDBsO1+QWJQIFmIBYqa0NAaGT8sZGHgjGRiELzAwcEVj2oGICxx+VQD71Z0hHwjTGXIYUoEingx5DMkMekCWEYMBgyGDGQBMpUCRBqmilgAAAwBQTFRF/Pz89ertixUVjgkM/tbSdRQVdwsO/cnH09nksrnGq1dXxcrVkpilcHeFsGdn2+PvpKm1u8LOtXZ1xnh3Ullmm6OvZGt4W2Rxg4qVzoeHdiYoiScozdPce4OP/uLcsVxi0ZaVjJObrLO7ihwipAgLp0tL8bi3aXJ8/t3hjDU1+sK8RUtXlkZH6aenyIF46ZqXeBohphQStIaG1qimjyEcw2dtMjpGrmBcTlNdk1dX+b7DO0NOdTQ1eSEb2LSyd0ZGrDs8vJOQxFhSyXuCWA0TWxUX2J6h7YmGXCMil2JdJDE6ez1Cf0Y/Z26Ajz1BgEE4nmBhk3Fol6CdoycbpioqoD9Gt0Ezrn2A2l5gxM/h5Jyg6aaeAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAguFM2gAAAQB0Uk5T//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHZ5Nx4AAAklSURBVHja7ZkHc9s8EoaxrIBICKTEJpGUVWzJtiT3uKbX+673+v//x+0ClGMnise5GduZm2AcRSRVHi12330BMvZz/Bz/PwMYOAA/AsnAOVoc+fCUMPq7AY4vnvf7r471wVPCgNPu990Dt/OUUSEM3/HbrmVZB20fpv4TBQXAP3p1BP6CSLyW77Qvjh14Cg5n+KrfP/Iv2xPbsr2277c/9H/xH51l4CwXruv13/n+hmtblrtFTzy37D4uCji7Cw/nxC67/mXLsy3XIxLPtj13sXw8lG3ALEUQCkXX94nE0iQunfLcjjN4nHhsO70d/E4bs8Mu95xrEqft4RmMlLszdFby+6ATs9zy8CutTUKxiMQiplZDgmNiuWe7D5su2GEGxxdmYmybUJBkV5N4Dcnm4SZFy+t3H1TpwJm2+1gx+pdvNiT+LRJ9Gi+47mL/wcICg93uDnLobLDNA5GcWStlwys6JDQ8r99aOg8TFxguXJOntmftdP+ps7OLJKSxLpI8swjv8K+WSRfM3O50G3TaVnEcc6iAKcUYx+cM9B8DxSoRVABxLAIWiDhmEAD+4VVgVSCqNSDHv3eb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"],["Dnmix","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIIAAAApCAMAAADOBgHiAAABBmlDQ1BJQ0MgUHJvZmlsZQAAeJxjYGCSYAACJgEGhty8kqIgdyeFiMgoBQYkkJhcXMCAGzAyMHy7BiIZGC7r4lGHC3CmpBYnA+kPQFxSBLQcaGQKkC2SDmFXgNhJEHYPiF0UEuQMZC8AsjXSkdhJSOzykoISIPsESH1yQRGIfQfItsnNKU1GuJuBJzUvNBhIRwCxDEMxQxCDO4MTGX7ACxDhmb+IgcHiKwMD8wSEWNJMBobtrQwMErcQYipAP/C3MDBsO1+QWJQIFmIBYqa0NAaGT8sZGHgjGRiELzAwcEVj2oGICxx+VQD71Z0hHwjTGXIYUoEingx5DMkMekCWEYMBgyGDGQBMpUCRBqmilgAAAwBQTFRF/Pz6/ufW/NjI/uvmsUkw+ceyyWhP87istWhRtFhG/tS5sVQ076eR/vPa1YZvzHloxVtGynRX6pmH9baYuHNWyFU21piI98vF15R644hx16eWtHVo7qmk2bSq6pV0zUoqtmpizmxhtYRzm0xDrTwarD0trUgcrExD0YyFmUY4lldN1a2n5Xxr/eG6lzwrmmhcumY+xjgZzWk92rKd4HxW5IBanndyv4BfvYaDzD8jxksf2oFZ3aF83sSz4GRK/6B997zA9cmcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAsC7iOgAAAQB0Uk5T////////////////////////////////////////////////////////////////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADEigjMAAARlSURBVHja7ZbXduM2EECFXgn2qu6+9nr7pieb/P9PZYawbNmmnJycOHnRvIgCQeBOn9nsKEc5ylFQGPurDa8MQH4VlE6/SsiMUMaoEpQkiPo6LGQ5DGo5aRtChA9XLROp7Fc+YrwKglLXSjxjSEB5H1JpNooqyetPOk3DIMjLvmP/yNdkKRbt7+1TD1B1tZUZ5yZQovILB8IzWX3foTXIvxyLNzd0sXhMCQ5IpTTcpIUShJQfLj6tVsFw7pzROnQlYOwrzqL6uzPIvSdHzyUJOWyDcS+jbfuYgAad8fN3phMWNSZC8ry0VpQh1w45XB4awUZrwbKlKNaOWIRaKoRoYQF+8J0FEe14FYnklNEdFKFUTOQCE5rzrPciKsEIxIIs4Q8cL1SRf3AX4KAGviRDVaV5Vc31vNL6BAKKfNZGapRKS5Aqitbj9ub9Cd7Xfjf/QUVeler3w4RxRM7r0pLkLgEYIuwCEWwmylXPOZzJSACjcH7OR3El5NAAD2fxP1+vazAZH/dASM1o+kYLvHm4PtWKJglt9OVpM+UmkTspHjLwEQKeQGgp0QqM9nUt3/Z9mqayXnNPCPGcyzyHhZDX6/Vv8JTnUtaIwGjKtUhQ+YU22lvrIdwKOhXctnLaPtSApwgYrtJ1sIN2zq2iw8svPPMQOd5h3GBsiK+1LMT4tJLRCm8BIQaF0sYURcYNfDOVygIR9rRW2TME7X6xYMiOu6gFsV/PAIERDwpbjJvE9rz20eM+4z1liCBVPId6eY5u8nS63IEjtHgJYQZWWCFCwTkiQPrR/CyD1CZwW7AJ6mWDy3zMADD4iJAiAouZ4OsfP9Yre6DEIIJlL1pB8hU6YkQYKwP9gggzQMiCnUUE/oBgVhFBi3huIny9/lh7mxxC4C87AqwAYQT3Qiz4qBb9+cKMCDLraVQ03DkCFo3pwTQ0uErE8GqLzK1/WteekoMIexnxDAHSecyI2T5C4EbBq1LWIwLDlWyHoE1Av+0QWAuugdbHuYbPJ6KRtVv4WNzu1YXzXRhhRlrhe+M6CCTaGLMgO521YohgOhsLCEAtHhBABygjcwE3MlpIB8WKdtptoiOfIWwguUP3x20yjghMbflWocXgflEWQTqD1RFqf3Npbu4QoOyo8TaAG9sFTd+ha8ZSZE4xKUl4M8d+CBXJSU/Bmp05TRdTwwq92kBLAgpsRySJBdoSrM7QvbHWZekVmoV83sxVVII0mxMINaLmeohnknC9iS+Zms8HICWNPgGd2fKkmnsINkbsALV9OWEG8HURtuaS69gpIf7lt9KHHJa4MTItFqKNEaDUTgcYrcYiIO5XxLCkd0VdKdzPxHJMiHYpYm8Cqyq1bA9MbODwkBpjNDixhJFFShevx05N72NoL5aehdXDnMeedHN2/8jY4WkQhpZWFf3W6PK2xEbjtAzNOK8krzS/TU4z0MyHRhBRaRgQcIYljPyH99+lIMP2Mig0Ppn9j8Jea3w/ylGOcpS/IX8CJc4/HmPTkXUAAAAASUVORK5CYII="],["MST Lator","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJYAAAAtCAMAAAB70mJmAAABBmlDQ1BJQ0MgUHJvZmlsZQAAeJxjYGCSYAACJgEGhty8kqIgdyeFiMgoBQYkkJhcXMCAGzAyMHy7BiIZGC7r4lGHC3CmpBYnA+kPQFxSBLQcaGQKkC2SDmFXgNhJEHYPiF0UEuQMZC8AsjXSkdhJSOzykoISIPsESH1yQRGIfQfItsnNKU1GuJuBJzUvNBhIRwCxDEMxQxCDO4MTGX7ACxDhmb+IgcHiKwMD8wSEWNJMBobtrQwMErcQYipAP/C3MDBsO1+QWJQIFmIBYqa0NAaGT8sZGHgjGRiELzAwcEVj2oGICxx+VQD71Z0hHwjTGXIYUoEingx5DMkMekCWEYMBgyGDGQBMpUCRBqmilgAAAwBQTFRF+/z80fj+BQUGDmmp6enpFWWVEXOvFRYWiIiIxsbGKGmR19fXp6eol5eXK3ept7e3MnSWRkZGbqfLsuX8d3h4yur6Z2hoODc3lNb7EFyOKCgoSniPTIitrdr0iLnPNISzV1hYjsfpVJS3kcLVuPX+KWykeLTTVZrEapqykaevb7boRXuleae7GXKcVIOWYp3Fjp2mrLzGx9zoWKPLesXupsTVKlt3IV6HdHyCga3Hpsznp9HZG1l8CF6jMWN6Q216Rm2DT3J7aq3hm+L/EnfCwr28wL/CF4a+N0RKPZXFfIeLbpWanrC+ir7mpqKfx8S/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAl9qywQAAAQB0Uk5T//////////////////////////////////////////////////////////////////////////////////////////////////////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP4seqMAAAcsSURBVHja7Vhpd9s4EhQkQiRB8L4vUZR12c5hO3buZJLJnHv+/3+z1QAly5Z3XmbnZV8+uG2JFAgTperqQtOj0WM8xmN8/8EQ+jBi3wmkdDbr/9mfIHoKHC+/A2hsVotg5XmBpyJAPIu/KS7j62AJsZrsYzp9KupvCcvxpe/cy1cbI9o2TuNdMPYm4ITH+zCZTjy8Ol63LG1T+sWElAIH9tVf9I+pktk8k3fHLppm0S0WDQ6bBY74fccicUsVyMLbeRsvmnM9b3hvmpP/JVnG0Yjju6Hl3qXrWRCIgHt86k25JwTOxYydaUjlZMo53gDMK750Hvc8HmBSIATnE0zEXY2/riUnsax7bLGAB0EXlN7012nnrSBuIU6WChb31n1RXK87rmAVHfLJ1QSBtxVgvXkgiYYxIMVBnR5cN2x7ryF1dZhru9K+exvWNAWUFXkdMsUjaKwPNCy+aJmKfjMFkW3RAWexbAsoEfrqG/5qNjqd5+Hl4f3sLMxDlzKThDpyvCyCIZM8r/I8lAqqxF/miDCznJFzn3P2LFjS2lh66r2A2llcrwkWD2JtqYwVgCXauPNEvFQeS4PxRohZmpnj8cUhVwkGxhnBCsd0OqZ3M7NHTlaN9Yg5d4DLGu8jtI+9oBaqnuKg401Lp209Yz+WYA5rX263J8vlC6grKAqIKh6sH8Da5tWrKM1w19NDskJap5IK1ngHaxw6xnxsmjscGXBZ5i2u7KicWV3rdVpRv1NnbX2CSuRlwUZXn15+FFEDInlXFAsuNi+i7TtMPm22jVeWUfraHJsHsAzXVEASqnrL9Qla6Lqur1Hk0pZzwomkEluhJd0QH0PjmK1g+Po3N9owr8DWGqV2DV5uttvgfUAmAcl78DIuXs7YKK3flxTRKDlgC/IlsqrKHIe+tgKsbSZ7FueULKJtnDuE07Qwya8IlvEALKa3Ze2Oiq01DKBTuoqX7cZDAayoEgkeJ1jn5aTknEcpSen0wBcrrOViIVrQ2MMy1OKVr+0Ac5BlBWukYJnVQ2xBxunflWTSf1wNSVwhb4ulVjyZKwcsT+1DO1gTOJqGJffKcDLSr59r0Q+wrB2sUNWbMcqgMpdgUX6pEKCthyQP/X58w1JIpr7B+bMTdrYiXpp1/zYlxhbiDiy2g/Wcvca6F3tYNgHS+XHJtgZYOHNxhQqQZs4xKHUlmigDc1zZR5JP609YORaiT0d9UL8FrPpk+aMHA/VWq9V5HeHyGaxfJXGqYbGmJGNDsZK29gZBZJlhYs1JR8YtW1iTYA0+YIQKljt4B8bl8U6R1j9oWF5fNOX5W/KtEwZY09XmrFmJl4S0x1ZAsPZJ1LDKiJFv7e/qVNoQiAJTpXafROKRFA6oEn9S2ao0q3lu6oQfJ/EHyKqAxL1uWno9lZneE6Mli2fb03dKXDxoVRIn03KnLQWLtPVa+r4vpWMk2qe0IakCTHawiMhxZTmGIyvFpWFRdThuPhTkfVifP5N6UFZPsfsCltJWtJqU/U7xrGiGJCKeAhaLvZKrJKakLROWUFVYk756OJ/PsxAekdt7WLSqsjATGxGhylGTrhYgGV3uPMzWMuZTSpCCFRMsMSm761iZelw0QpSeNghQtF4ul12pGoyIfb716oSMIfcdMGJn0DJVPyXR1bs1qWuInHZFaKtKQOMcd0icY1h1G3+5ppYKW/X07Au26hlgCVDXRLPZbL1QnYynKxG4XvT9NTnr5ANfs4vfaLetsOuGVlaF+ZAPH7tworBUoT94mj8HiaA1zNQItuqcVGnP8ddHpZh+Chab3zsFC9F1XSMI1iu0L6Ku60B3MmKQPPVgHsoU8RNtm1eX9r9/9m370rcN+2fVtigTsBFUBOhk9u2f4UvLUi2M+mT7uplxIMwH2Ar406kKlUaIDLD6iOKJivVsHUXr9XJgi+KDbltFxP7UI8JXzjNoKwwCjWryk26PPS56JXS061rxKVMnbYOaKCcHAVhpCo+0fyECDAcEgAQD2lKn1Pbhs+oHyUnVMDk9TtTLsB190T9mKxADLJXFga2jpxxsm23N+ZTf9vhosd+wy78l8l8y+QX9pZR+5voycX03oXRB125m+6507ZGPQSkT6SdQtyETdBT44FqW7+Opx51bxy4Py6LlsJeUXKH6OHvw2euqfo85XPHFVbw8ZRd4ZLGMxJJZgg0use0kySzLsgEDTVWSJa5N3aeEa2BEGi7q0k7wFZLMpWn4EpaLaffpYk+2i2izQSO1j2378JP26ZPt9nm0iTbPI/w8j7bbG3YKh3RBA5bKJBD4lpUAHghL0DlLgDEsm3ovILcz15GSYAG466LXQgHg3L3/1LP7V8O9+IN/StyJFOpBy0FrQUUQClm9g+pDtUmqLltCYUpNBikPw7pMLdshmdEAeHUcY/RNw/hvg8bdy8afrN+/BMk4APF/WPAxHuMxHuM7if8A0GuZN89li50AAAAASUVORK5CYII="],["Buildzan","data:image/png;base64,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"]];
W.logo=(cls)=>{const n=E('img',cls);n.src=assets[0][1];n.alt=assets[0][0];return n;};
W.logoRow=()=>{const n=E('div','logo-row');n.setAttribute('aria-label','شعارات الشركات');assets.slice(1).forEach(([label,src])=>{const img=E('img');img.alt=label;img.src=src;n.append(img);});return n;};
W.header=(title,site='')=>{$('#screen-title').textContent=title;$('#site').textContent=site;if(W.accountPaint)W.accountPaint();};
W.brandedCard=p=>{p.prepend(W.logo('login-seal'));p.append(W.logoRow());return p;};
$('#header-mark').replaceWith(W.logo('header-mark'));
})();
;
(()=>{
const names={tech:'الفني',supervisor:'المشرف',admin:'مكتب الصيانة'};const SHOW_TECH_LOGIN=false;const mem={};
function saved(k){try{return JSON.parse(localStorage.getItem('dar-workshop-'+window.STORAGE_SCOPE+'-'+k)||'null');}catch(_){return null;}}
function store(k,s){mem[k]=s;try{localStorage.setItem('dar-workshop-'+window.STORAGE_SCOPE+'-'+k,JSON.stringify(s));}catch(_){notice('المتصفح مش قادر يفتكر الجهاز. خليه مفتوح أو راجع الإداريات.',true);}}
W.credential=k=>{const c=mem[k]||saved(k);return c?.token?c:null;};
const DEVICE_LOCKED_TEXT='الجهاز ده مش مربوط بحسابك، اطلب من مكتب الصيانة يفكوا ربط الجهاز القديم من شاشة «الفريق» وبعدها ادخل هنا برقمك السري.';
W.promptSign=(role,next,again=false)=>{
const old=mem[role]||saved(role),existing=!again&&W.credential(role);if(existing){next();return;}
let device=(old&&old.device)||'',number=(old&&old.number)||'',stage='number',locked=false,busy=false;
const panel=E('section','panel wtitle pin-panel');
const status=E('p','tagline',''),box=E('div','');
panel.append(E('h2','','دخول '+names[role]),status,box);
const pinField=ph=>{const i=E('input','entry');i.type='password';i.inputMode='numeric';i.maxLength=4;i.autocomplete='off';i.placeholder=ph;i.setAttribute('aria-label',ph);return i;};
const draw=()=>{box.replaceChildren();status.className='tagline';
 if(stage==='number'){
  status.textContent='اكتب رقمك الوظيفي.';
  const num=E('input','entry');num.type='text';num.inputMode='numeric';num.autocomplete='off';num.spellcheck=false;num.placeholder='الرقم الوظيفي';num.maxLength=12;num.value=number;num.setAttribute('aria-label','الرقم الوظيفي');
  const go=B('التالي','primary',async()=>{if(busy)return;const v=num.value.trim();if(!v){status.textContent='اكتب رقمك الوظيفي.';status.className='error';return;}
   busy=true;go.disabled=true;
   try{const r=await rpc('apiNames',role,v);number=r.number;locked=!!r.locked;stage=locked?'locked':((r.first||r.shared)?'newpin':'pin');draw();}
   catch(e){status.textContent=e.message||'الرقم مش موجود';status.className='error';}
   finally{busy=false;go.disabled=false;}},'search');
  num.onkeydown=e=>{if(e.key==='Enter')go.click();};
  box.append(num,go,B('رجوع','secondary',()=>{panel.remove();if(draft){render();return;}tab='board';if(data)render();else W.loginPage();}));
  setTimeout(()=>num.focus(),50);
 } else if(stage==='locked'){
  status.textContent='';
  box.append(E('p','error','دخول مكتب الصيانة بيتفتح من الشيت أول مرة: قائمة «الورشة» ← «كلمة سر الإداريات».'));
  box.append(B('رجوع','secondary',()=>{stage='number';draw();}));
 } else if(stage==='blocked'){
  status.textContent='';
  const b=E('div','pin-blocked');b.append(E('p','',DEVICE_LOCKED_TEXT));
  box.append(b,B('جرّب تاني بعد ما يفكوا الربط','primary',()=>{stage='pin';draw();}),B('مش أنت؟ غيّر الرقم','secondary',()=>{stage='number';draw();}));
 } else {
  const setup=stage==='newpin';
  status.textContent=setup?'أول مرة تدخل من التليفون ده. اختار رقمك السري بنفسك واكتبه مرتين.':'اكتب رقمك السري.';
  const pin=pinField(setup?'اختار رقم سري من ٤ أرقام':'الرقم السري');
  const pin2=pinField('أكد الرقم السري');
  const submit=B(setup?'احفظ وادخل':'دخول','primary',async()=>{if(busy)return;
   if(setup&&pin.value.trim()!==pin2.value.trim()){status.textContent='الرقمين مش زي بعض. اكتبهم تاني.';status.className='error';pin.value=pin2.value='';pin.focus();return;}
   if(!pin.value.trim()){status.textContent=setup?'اختار رقمك السري.':'اكتب رقمك السري.';status.className='error';return;}
   busy=true;submit.disabled=true;
   try{const r=await rpc('apiSign',role,number,setup?'':pin.value,device,setup?pin.value:'');store(role,r);touchRole(role);adminSession=(role==='admin');panel.remove();notice('أهلاً '+r.name+' ✓');next();}
   catch(e){
    if(errCode(e,'DEVICE_LOCKED')){stage='blocked';draw();return;}
    if(errCode(e,'PIN_SETUP')&&!setup){stage='newpin';draw();return;}
    status.textContent=e.message||'الدخول ما تمش';status.className='error';pin.value='';if(setup)pin2.value='';
   }
   finally{busy=false;submit.disabled=false;}},'key');
  pin.onkeydown=e=>{if(e.key==='Enter'){(setup?pin2:submit).focus?.();if(!setup)submit.click();}};
  pin2.onkeydown=e=>{if(e.key==='Enter')submit.click();};
  box.append(pin);
  if(setup)box.append(pin2);
  box.append(submit,B('مش أنت؟ غيّر الرقم','secondary',()=>{stage='number';draw();}));
  setTimeout(()=>pin.focus(),50);
 }
};
draw();W.header('ورشة الصيانة');$('#view').replaceChildren(W.brandedCard(panel));$('#tabbar').hidden=true;};
W.deviceBlocked=(retry)=>{
 const panel=E('section','panel wtitle pin-panel'),box=E('div','pin-blocked');
 box.append(E('p','',DEVICE_LOCKED_TEXT));
 panel.append(E('h2','','تأكيد الجهاز'),box,
  B('جرّب تاني بعد ما يفكوا الربط','primary',()=>{panel.remove();retry();}),
  B('رجوع','secondary',()=>{panel.remove();render();}));
 $('#view').replaceChildren(W.brandedCard(panel));$('#tabbar').hidden=true;
};
W.unlock=(k,next)=>{
 const role=(data&&data.admin)?'admin':roleOfTab(k),c=W.credential(role);if(!c)return next();
 const panel=E('section','panel wtitle pin-panel'),status=E('p','tagline',''),box=E('div','');
 panel.append(E('h2','','تأكيد الدخول'),status,box);
 status.textContent='الشاشة دي مفتوحة من شوية. اكتب رقمك السري عشان تكمّل.';
 const pin=E('input','entry');pin.type='password';pin.inputMode='numeric';pin.maxLength=4;pin.autocomplete='off';pin.placeholder='الرقم السري';pin.setAttribute('aria-label','الرقم السري');
 const ok=B('دخول','primary',async()=>{
  if(!pin.value.trim()){status.textContent='اكتب رقمك السري.';status.className='error';return;}
  ok.disabled=true;
  try{const r=await rpc('apiSign',role,c.number,pin.value,c.device||'');store(role,r);touchRole(role);adminSession=(role==='admin');panel.remove();notice('');next();}
  catch(e){ok.disabled=false;if(errCode(e,'DEVICE_LOCKED')){panel.remove();W.deviceBlocked(next);return;}status.textContent=e.message||'الدخول ما تمش';status.className='error';pin.value='';}
 },'key');
 pin.onkeydown=e=>{if(e.key==='Enter')ok.click();};
 box.append(pin,ok,B('رجوع','secondary',()=>{panel.remove();render();},'back'));
 $('#view').replaceChildren(W.brandedCard(panel));$('#tabbar').hidden=true;
 setTimeout(()=>pin.focus(),60);
};
let lastTouch=0;
const touchNow=()=>{const now=Date.now();if(now-lastTouch<60000)return;lastTouch=now;const r=acctRole();if(W.credential(r))touchRole(r);};
document.addEventListener('pointerdown',touchNow,true);document.addEventListener('keydown',touchNow,true);
const roleAr={tech:'فني',supervisor:'مشرف',admin:'مكتب الصيانة'};
const acctRole=()=>((data&&data.admin)?'admin':tab==='admin'?'admin':tab==='tech'?'tech':'supervisor');
const initialsOf=n=>{const w=String(n||'').trim().split(/\s+/).filter(Boolean);return ((w[0]||'؟').slice(0,1)+(w[1]||'').slice(0,1));};
const pinDigits=v=>String(v==null?'':v).replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776)).replace(/\D/g,'');
W.accountPaint=()=>{const b=$('#account');if(!b)return;const c=W.credential(acctRole());if(!c){b.hidden=true;b.textContent='';return;}b.hidden=false;b.textContent=initialsOf(c.name);b.setAttribute('aria-label','الحساب: '+c.name);};
W.accountSheet=()=>{
 const role=acctRole(),c=W.credential(role);if(!c)return;
 document.querySelectorAll('.sheet-back').forEach(x=>x.remove());
 const back=E('div','sheet-back'),panel=E('section','sheet'),head=E('div','sheet-head'),body=E('div','sheet-body');
 head.append(E('h2','','حسابي'),B('إغلاق','sheet-close',()=>back.remove(),'back'));
 const verLine=E('div','acct-meta','إصدار التطبيق '+CLIENT_BUILD+' · نسخة السيرفر …');body.append(E('div','acct-name',c.name),E('div','acct-meta',roleAr[role]||''),E('div','acct-meta','رقمك الوظيفي: '+c.number),verLine);rpc('apiWorkshopVersion',c).then(v=>{verLine.textContent='إصدار التطبيق '+CLIENT_BUILD+' · نسخة السيرفر '+(v||'—');}).catch(()=>{verLine.textContent='إصدار التطبيق '+CLIENT_BUILD+' · نسخة السيرفر غير متاحة';});
 const openPin=()=>{
  body.replaceChildren();
  const msg=E('p','tagline','اكتب رقمك الحالي، وبعدين الجديد مرتين.');
  const cur=E('input','entry'),nw=E('input','entry'),cf=E('input','entry');
  [[cur,'الرقم السري الحالي'],[nw,'الرقم السري الجديد'],[cf,'أكد الرقم الجديد']].forEach(([el,ph])=>{el.type='password';el.inputMode='numeric';el.maxLength=4;el.autocomplete='off';el.placeholder=ph;el.setAttribute('aria-label',ph);});
  const save=B('احفظ الرقم الجديد','primary',async()=>{
   if(pinDigits(cur.value).length!==4){msg.textContent='اكتب الرقم الحالي 4 أرقام.';msg.className='error';cur.focus();return;}
   if(pinDigits(nw.value).length!==4){msg.textContent='الرقم الجديد 4 أرقام.';msg.className='error';nw.focus();return;}
   if(pinDigits(nw.value)!==pinDigits(cf.value)){msg.textContent='الرقمين الجداد مش زي بعض.';msg.className='error';cf.value='';cf.focus();return;}
   save.disabled=true;msg.className='tagline';msg.textContent='بنحفظ…';
   try{await rpc('apiPinChange',W.credential(role),pinDigits(cur.value),pinDigits(nw.value));
    msg.className='';msg.textContent='الرقم السري اتغير ✓';cur.value=nw.value=cf.value='';
    setTimeout(()=>{back.remove();notice('الرقم السري اتغير ✓');},1200);
   }catch(e){msg.className='error';msg.textContent=e.message||'ما اتحفظش. جرّب تاني.';save.disabled=false;}
  },'check');save.id='pin-save';
  body.append(msg,cur,nw,cf,save,B('رجوع','secondary',()=>W.accountSheet(),'back'));
  setTimeout(()=>cur.focus(),80);
 };
 const out=B('تسجيل الخروج','secondary danger',async()=>{
  if(!confirm('تسجيل الخروج؟ هترجع تختار مين هيفتح الشاشة.'))return;
  const live=W.credential(role);
  try{await rpc('apiSignOut',live);}catch(_){}
  store(role,{role:live.role,number:live.number,name:live.name,device:live.device||''});adminSession=false;
  back.remove();draft=null;data=null;tab='board';W.loginPage();
 },'back');out.id='sign-out';
 body.append(B('تغيير الرقم السري','primary',openPin,'key'),B('تحديث البيانات','secondary',()=>{back.remove();if(W.refresh)W.refresh();},'grid'),out);
 panel.append(head,body);back.append(panel);document.body.append(back);
 back.onclick=e=>{if(e.target===back)back.remove();};
 if(W.accountPaint)W.accountPaint();
};

/* ---- تحميل التطبيق على الشاشة الرئيسية ---- */
const INSTALL_KEY='install';
const installKey=()=>'dar-workshop-'+window.STORAGE_SCOPE+'-'+INSTALL_KEY;
const installStandalone=()=>{try{if(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)return true;}catch(_){}return navigator.standalone===true;};
const installIOS=()=>{const ua=String(navigator.userAgent||'');if(/iPad|iPhone|iPod/.test(ua))return true;return navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;};
const installEvt=()=>window.__darInstall||null;
const installMark=()=>{try{store(INSTALL_KEY,{v:1,at:Date.now()});}catch(_){}};
function installPaint(){
 const box=document.getElementById('install-box');if(!box)return;
 box.replaceChildren();
 if(installStandalone()){installMark();return;}
 const savedFlag=saved(INSTALL_KEY);
 if(savedFlag&&savedFlag.v===1){try{localStorage.removeItem(installKey());}catch(_){}}
 const ev=installEvt();
 if(ev){
  const b=B('تحميل التطبيق','secondary install-btn',async()=>{
   const live=installEvt();
   if(!live){box.replaceChildren(E('p','tagline install-hint','افتح قائمة المتصفح ← تثبيت التطبيق'));return;}
   window.__darInstall=null;b.disabled=true;
   try{live.prompt();}catch(_){}
   let outcome='';
   try{const r=await live.userChoice;outcome=String(r&&r.outcome||'');}catch(_){}
   if(outcome==='accepted'){installMark();box.replaceChildren();return;}
   b.disabled=false;
   box.replaceChildren(E('p','tagline install-hint','التثبيت اتلغى. تقدر تجربه تاني في أي وقت.'),b);
  },'download');
  b.id='install-btn';
  box.append(b);
  return;
 }
 if(installIOS()){box.append(E('p','tagline install-hint','من قائمة المشاركة ← إضافة إلى الشاشة الرئيسية'));return;}
}
window.addEventListener('dar-install',()=>{try{installPaint();}catch(_){}});
window.addEventListener('appinstalled',()=>{try{installMark();installPaint();}catch(_){}});
W.loginPage=(again=false)=>{if(tab==='tech'&&!SHOW_TECH_LOGIN){tab='board';notice('الدخول للفنيين متوقف مؤقتًا. الشغل بيمشي من المشرف.');}if(tab==='admin')return W.promptSign('admin',()=>{load();},again);if(tab==='tech')return W.promptSign('tech',()=>{load();},again);if(again&&tab==='board')return W.promptSign('supervisor',()=>load(),true);const p=E('section','panel wtitle');p.append(E('h2','','ورشة الصيانة'),E('p','tagline','اختار مين هيفتح الشاشة.'));for(const [k,v] of Object.entries(names))if(k!=='tech'||SHOW_TECH_LOGIN)p.append(B(v,'primary',()=>{tab=k==='admin'?'admin':k==='tech'?'tech':'board';W.promptSign(k,()=>load(),again);},k==='admin'?'clip':'helmet'));W.header('ورشة الصيانة');p.append(E('p','tagline','إصدار التطبيق '+CLIENT_BUILD));const card=W.brandedCard(p);const hero=E('div','ws-hero');hero.append(E('span','ws-hero-cap','ورشة الصيانة · الشروق للمقاولات'));$('#view').replaceChildren(hero,card);const ib=E('div','install-box');ib.id='install-box';card.append(ib);$('#tabbar').hidden=true;installPaint();};
})();
;
(()=>{
const WAIT=10000, FULL=300000;
let queue, report, known=null, ctx, primed=false, checking=false, lastFull=0, mute=false;
const storageKey='dar-admin-mute-'+window.STORAGE_SCOPE;
try{mute=localStorage.getItem(storageKey)==='1';}catch(_){}
const canPoll=()=>tab==='admin'&&data?.admin&&queue?.isConnected&&!busy&&!loading&&!draft&&document.visibilityState==='visible';
const waiting=()=>data.jobs.filter(j=>j.status==='مرفوعة للإداريات').sort((a,b)=>b.done-a.done||String(a.id).localeCompare(String(b.id)));
function ready(){return !!(primed&&ctx&&ctx.state==='running');}
function prime(){try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;ctx=ctx||new Audio();if(ctx.state!=='running')ctx.resume().then(()=>{primed=ctx.state==='running';W.alertSound.announce();}).catch(()=>{primed=false;W.alertSound.announce();});else{primed=true;W.alertSound.announce();}}catch(_){} }
function chime(){if(!ready()){try{if(ctx)ctx.resume();}catch(_){}if(!ready())return;}try{const now=ctx.currentTime;[[880,0],[1174,.2],[880,.4]].forEach(([freq,off])=>{const a=ctx.createOscillator(),g=ctx.createGain(),t=now+off;a.type='square';a.frequency.value=freq;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.26,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+.27);a.connect(g).connect(ctx.destination);a.start(t);a.stop(t+.28);});const o=ctx.createOscillator(),g2=ctx.createGain();o.type='triangle';o.frequency.value=440;g2.gain.setValueAtTime(.001,now);g2.gain.exponentialRampToValueAtTime(.3,now+.05);g2.gain.exponentialRampToValueAtTime(.001,now+.7);o.connect(g2).connect(ctx.destination);o.start(now);o.stop(now+.72);}catch(_){} }
function buzz(){try{if(navigator&&navigator.vibrate)navigator.vibrate([320,140,320,140,640]);}catch(_){} }
let ringTimers=[];
function stopRing(){ringTimers.forEach(t=>clearTimeout(t));ringTimers=[];}
function ring(alive){stopRing();const fire=()=>{if(alive&&!alive()){stopRing();return;}chime();buzz();};fire();[60000,150000].forEach(ms=>ringTimers.push(setTimeout(fire,ms)));}
W.alertSound={prime,play:chime,ready,ring,stopRing,buzz,announce:()=>{try{document.dispatchEvent(new Event('dar-sound-state'));}catch(_){}},text:(muted,workshop)=>{const pre=workshop?'صوت الورشة ':'الصوت ';if(muted)return pre+'مكتوم';return pre+'شغال';}};
function label(b){b.textContent=W.alertSound.text(mute);b.setAttribute('aria-pressed',String(!mute));}
function paint(keep){
 const jobs=waiting(), title=E('div','queue-meta');const count=E('h3','','مستني القفل: '+jobs.length);count.setAttribute('role','status');title.append(count);const choices=E('select','queue-date');choices.setAttribute('aria-label','فلتر تاريخ انتهاء الطلبات');choices.append(new Option('كل تواريخ الانتهاء',''));[...new Set(jobs.map(j=>day(j.done)).filter(Boolean).concat(queueDate?[queueDate]:[]))].sort().reverse().forEach(d=>choices.append(new Option(prettyDate(d),d)));choices.value=queueDate;choices.onchange=()=>{queueDate=choices.value;paint(true);};title.append(choices);if(queueDate){const hidden=jobs.filter(j=>day(j.done)!==queueDate).length;if(hidden)title.append(B(hidden+' طلب خارج التاريخ المختار · عرض الكل','secondary',()=>{queueDate='';paint(true);}));}
 const sound=B('','sound-toggle',()=>{mute=!mute;try{localStorage.setItem(storageKey,mute?'1':'0');}catch(_){}label(sound);if(!mute)prime();});label(sound);title.append(sound);
 if(queue.firstChild)queue.replaceChild(title,queue.firstChild);else queue.append(title);
 const existing=new Map([...queue.querySelectorAll('[data-job]')].map(n=>[n.dataset.job,n]));
 const wanted=new Set(jobs.map(j=>j.id));for(const [id,n] of existing)if(!wanted.has(id)&&!n.dataset.edited)n.remove();
 queue.querySelectorAll('.date-group').forEach(n=>n.remove());let previous=title,group=null;
 jobs.forEach(j=>{const d=day(j.done);if(queueDate&&d!==queueDate){const c=existing.get(j.id);if(c)c.hidden=true;return;}if(group!==d){group=d;const heading=E('h3','date-group','تاريخ الانتهاء: '+prettyDate(d));previous.after(heading);previous=heading;}let card=existing.get(j.id);const sig=JSON.stringify(j);if(!card||(!card.dataset.edited&&card.dataset.sig!==sig)||!keep){card?.remove();card=adminJob(queue,j,true);card.dataset.job=j.id;card.dataset.sig=sig;card.querySelector('h2').after(E('span','arrived-badge','وصل من الورشة'));}card.hidden=false;if(previous.nextSibling!==card)previous.after(card);previous=card;});
 for(const [id,n] of existing)if(!wanted.has(id)&&n.dataset.edited){n.querySelectorAll('button').forEach(b=>b.disabled=true);if(!n.querySelector('.external-change'))n.prepend(E('p','error external-change','الطلب اتقفل من شاشة تانية. انسخ أي ملاحظات تحتاجها قبل التحديث.'));}
 const rj=reportJobs();report.replaceChildren(E('h3','sect','الشغل المنتهي في اليوم والموقع المختارين: عدد الطلبات '+rj.length+' · عدد البنود '+W.reportRows(rj).length));if(rj.length)report.append(W.reportTable(rj));else report.append(E('p','tagline','مفيش أعمال منتهية'+(reportSite?' للموقع «'+reportSite+'»':'')+' في '+prettyDate(reportDate)+'.'));
}
W.alertView={mount(q,r){queue=q;report=r;const ids=new Set(waiting().map(j=>j.id));const added=known&&[...ids].some(id=>!known.has(id));known=ids;lastFull=Date.now();paint(true);if(added&&!mute){chime();buzz();}},reset(){known=null;queue=null;report=null;}};
async function check(){if(!canPoll()||checking)return;checking=true;const active=queue;
 try{const cred=W.credential('admin'), version=await rpc('apiAdminVersion',cred);if(!canPoll()||queue!==active)return;if(version===data.version&&Date.now()-lastFull<FULL)return;const next=await rpc('apiGet',cred);if(!canPoll()||queue!==active)return;data=next;lastFull=Date.now();const ids=new Set(data.jobs.filter(j=>j.status==='مرفوعة للإداريات'||j.status==='جديدة').map(j=>j.id+':'+j.status));const added=known?[...ids].filter(k=>!known.has(k)).length:0;known=ids;paint(true);if(added&&!mute)chime();}
 catch(e){if(String(e.message).includes('LOGIN_REQUIRED')&&canPoll()&&!adminDirty)W.loginPage(true);}
 finally{checking=false;}
}
document.addEventListener('pointerdown',()=>{if(!mute)prime();},true);document.addEventListener('dar-sound-state',()=>{const b=queue?.querySelector('.sound-toggle');if(b)label(b);});
document.addEventListener('keydown',()=>{if(!mute)prime();},true);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){check();W.alertSound.prime();}});
window.addEventListener('focus',()=>{check();W.alertSound.prime();});
setInterval(check,WAIT);
})();
;
(()=>{
const WAIT=10000,FULL=60000;
const key='dar-workshop-sound-'+window.STORAGE_SCOPE;
let muted=false,stage='idle',seen=null,previousVersion,lastFull=0,checking=false,arrived=0,showStatus='';
const seenKey='dar-seen-'+window.STORAGE_SCOPE, arrivedKey='dar-arrived-'+window.STORAGE_SCOPE;
function saveState(){try{if(seen)localStorage.setItem(seenKey,JSON.stringify([...seen]));localStorage.setItem(arrivedKey,String(arrived));}catch(_){}}
try{const s=localStorage.getItem(seenKey);if(s){const a=JSON.parse(s);if(Array.isArray(a))seen=new Set(a);}const n=Number(localStorage.getItem(arrivedKey));if(isFinite(n)&&n>0)arrived=n;}catch(_){}
try{muted=localStorage.getItem(key)==='0';}catch(_){}
const authorized=()=>screenCred();
const allowed=()=>tab!=='admin'&&!!data&&(!!authorized()||!!window.demo)&&!$('#view .pin-panel');
const notifyApi=()=>globalThis.Notification;
function tellBrowser(n){const api=notifyApi();if(api?.permission!=='granted')return;try{const opts={body:n===1?'افتح لوحة الورشة عشان تشوفه.':n+' طلبات جديدة في لوحة الورشة.',tag:'dar-workshop-new',silent:true};if(globalThis.navigator?.serviceWorker?.controller){navigator.serviceWorker.getRegistration().then(r=>r?r.showNotification('طلب صيانة جديد',opts):new api('طلب صيانة جديد',opts)).catch(()=>{});}else new api('طلب صيانة جديد',opts);}catch(_){/* Browser or embedded page does not allow system notifications. */}}
async function permit(){if(stage==='pending')return;W.alertSound.prime();const api=notifyApi();if(!api?.requestPermission){showStatus='المتصفح ده ما بيدعمش إشعارات النظام هنا. تنبيه الشاشة شغال.';paint();return;}stage='pending';try{const result=await api.requestPermission();if(result==='granted'){try{const t=new api('إشعارات الورشة',{body:'إشعار تجريبي',tag:'dar-workshop-check',silent:true});setTimeout(()=>t.close(),4000);showStatus='المتصفح سمح بالإشعار وقت فتح الصفحة.';}catch(_){showStatus='المتصفح سمح بالإذن لكن صفحة التطبيق ما قدرتش تعرض إشعار النظام. تنبيه الشاشة شغال.';}}else showStatus='إشعار النظام مش مفعّل في المتصفح. تنبيه الشاشة شغال.';}catch(_){showStatus='إشعار النظام مش متاح من الصفحة دي. تنبيه الشاشة شغال.';}finally{stage='idle';paint();}}
function paint(){const a=$('#workshop-alert');if(!allowed()){a.hidden=true;a.replaceChildren();return;}a.hidden=false;a.replaceChildren();const row=E('div','workshop-alert-controls');const sound=B(W.alertSound.text(muted,true),'sound-toggle',()=>{muted=!muted;try{localStorage.setItem(key,muted?'0':'1');}catch(_){}if(!muted)W.alertSound.prime();paint();});sound.setAttribute('aria-pressed',String(!muted));row.append(sound,B('إشعارات المتصفح','sound-toggle',permit));a.append(row);if(showStatus)a.append(E('p','tagline',showStatus));if(arrived){const banner=E('div','workshop-new-banner');const msg=E('strong','',arrived===1?'وصل طلب صيانة جديد — افتح اللوحة':'وصل '+arrived+' طلبات صيانة جديدة — افتح اللوحة');msg.setAttribute('role','status');banner.append(msg);banner.tabIndex=0;banner.setAttribute('role','button');const go=()=>{arrived=0;saveState();W.alertSound.stopRing();tab='board';data=null;$('#view').replaceChildren();load();};banner.onclick=go;banner.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}};a.append(banner);}}
function observe(next){if(!allowed())return;const list=new Set(next.jobs.filter(j=>j.status==='جديدة'||tab==='tech'&&['مستلمة','شغالة'].includes(j.status)).map(j=>j.id));if(seen){const added=[...list].filter(id=>!seen.has(id)).length;if(added){const onBoard=tab==='board'&&document.visibilityState==='visible'&&!draft;if(onBoard){if(!muted)W.alertSound.play();W.alertSound.buzz();}else{arrived+=added;saveState();if(muted)W.alertSound.buzz();else W.alertSound.ring(()=>arrived>0&&!muted);tellBrowser(added);paint();}}}seen=list;saveState();previousVersion=next.workshopVersion;lastFull=Date.now();paint();}
async function check(){if(!allowed()||checking||loading||busy||document.visibilityState!=='visible')return;checking=true;const current=tab,cred=authorized();try{const v=await rpc('apiWorkshopVersion',cred);if(!allowed()||tab!==current||busy||loading)return;if(v===previousVersion&&Date.now()-lastFull<FULL)return;const next=await rpc('apiGet',cred);if(!allowed()||tab!==current||busy||loading)return;if(!draft){data=next;render();}observe(next);}catch(e){if(!draft&&String(e.message).includes('LOGIN_REQUIRED'))W.loginPage(true);}finally{checking=false;}}
W.workshopAlerts={paint,observe,opened(){if(arrived){arrived=0;saveState();W.alertSound.stopRing();paint();}},acceptOwn(next){seen=new Set(next.jobs.filter(j=>j.status==='جديدة').map(j=>j.id));previousVersion=next.workshopVersion;lastFull=Date.now();}};
const gesture=()=>{if(allowed()&&!muted)W.alertSound.prime();};document.addEventListener('dar-sound-state',()=>{if(allowed())paint();});document.addEventListener('pointerdown',gesture,true);document.addEventListener('keydown',gesture,true);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){check();W.alertSound.prime();}});window.addEventListener('focus',()=>{check();W.alertSound.prime();});setInterval(check,WAIT);
})();
;
(()=>{
const NS='http://schemas.openxmlformats.org', SS=NS+'/spreadsheetml/2006/main', DRAW=NS+'/drawingml/2006/spreadsheetDrawing', A=NS+'/drawingml/2006/main', PKG=NS+'/package/2006/relationships', REL=NS+'/officeDocument/2006/relationships', esc=x=>String(x??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
const decl='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const xml=s=>decl+s, enc=new TextEncoder(), col=i=>String.fromCharCode(65+i);
const types=(a)=>xml(`<Types xmlns="${NS}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>${a.map(([p,t])=>`<Override PartName="/${p}" ContentType="application/vnd.openxmlformats-officedocument.${t}"/>`).join('')}</Types>`);
const rels=a=>xml(`<Relationships xmlns="${PKG}">${a.map(([type,p],i)=>`<Relationship Id="rId${i+1}" Type="${REL}/${type}" Target="${p}"/>`).join('')}</Relationships>`);
const nums=new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Cairo',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function serialDate(d){const [y,m,day]=String(d).split('-').map(Number);return /^\d{4}-\d{2}-\d{2}$/.test(d||'')?(Date.UTC(y,m-1,day)-Date.UTC(1899,11,30))/86400000:'';}
function serialTime(t){if(!t)return '';const p=Object.fromEntries(nums.formatToParts(t).map(v=>[v.type,v.value]));return (+p.hour*3600 + +p.minute*60 + +p.second)/86400;}
const hdr=['م','التاريخ','موديل السيارة','فئة السيارة','كود السيارة','العداد','اعمال الصيانة','قطع الغيار','عدد المواد/الكمية','نوع الصيانة','فني الصيانة','مشرف الصيانة','موقع الورش','دخول السيارة','خروج السيارة','مدة العمل','حالة الصيانة','ورش (داخليه/خارجه/توكيل/تامين)','ملاحظات الصيانة'];
const widths=[6,12,16,10,12,10,32,24,14,16,16,16,18,16,16,10,14,26,32];
function bytes(s){if(typeof s!=='string')return s;return enc.encode(s);}
const crcTable=Uint32Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0);return n>>>0;});
function crc(b){let c=0xffffffff;for(const n of b)c=(c>>>8)^crcTable[(c^n)&255];return (c^0xffffffff)>>>0;}
function zip(entries){let off=0,centralSize=0;const chunks=[],central=[];const make=n=>new Uint8Array(n);const u16=(b,o,v)=>new DataView(b.buffer).setUint16(o,v,true),u32=(b,o,v)=>new DataView(b.buffer).setUint32(o,v,true);for(const [path,raw] of Object.entries(entries)){const name=bytes(path),b=bytes(raw),sum=crc(b),h=make(30),c=make(46);u32(h,0,0x04034b50);u16(h,4,20);u16(h,12,33);u32(h,14,sum);u32(h,18,b.length);u32(h,22,b.length);u16(h,26,name.length);chunks.push(h,name,b);u32(c,0,0x02014b50);u16(c,4,20);u16(c,6,20);u16(c,14,33);u32(c,16,sum);u32(c,20,b.length);u32(c,24,b.length);u16(c,28,name.length);u32(c,42,off);central.push(c,name);centralSize+=c.length+name.length;off+=h.length+name.length+b.length;}
const end=make(22),count=central.length/2;u32(end,0,0x06054b50);u16(end,8,count);u16(end,10,count);u32(end,12,centralSize);u32(end,16,off);return new Blob([...chunks,...central,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});}
const repStatus=v=>(typeof statusLabel==='function'?statusLabel(v):String(v==null?'':v));
const repPlace=p=>{const s=String(p==null?'':p).trim();return s==='داخل الورشة'?'داخليه':s==='ورشة خارجية'?'خارجه':(s==='توكيل'||s==='تامين')?s:'';};
const repClock=v=>(v==null||v==='')?'':(typeof time==='function'?time(v):'');
/* صفوف التقرير: سطر لكل بند، بترتيب الـ19 اللي المستخدم حدده: م، التاريخ، موديل، فئة، كود، العداد، اعمال الصيانة، قطع الغيار، عدد المواد/الكمية، نوع الصيانة، فني، مشرف، موقع، دخول، خروج، مدة، حالة، ورش، ملاحظات. كود الطلب مش من الـ19، فبيتحفظ في _id للعرض والتجميع بس. */
W.reportRows=(jobs)=>{
 const partsCat=String((data&&data.cats&&data.cats[0])||'قطع غيار');
 const workOf={};try{refItems().forEach(x=>{if(x&&x.n&&!workOf[x.n])workOf[x.n]=x.w||'';});}catch(_){}
 const out=[];let sn=0;
 (jobs||[]).forEach(j=>{
  const lines=(j&&j.lines)||[];
  const note=lines.map(l=>String((l&&l.text)||'').trim()).filter(Boolean).join('\n');
  const base=[0,String(j.requestDate||(typeof day==='function'?day(j.requested):'')||''),String(j.model||''),String(j.cat||''),String(j.car||''),String(j.odo==null?'':j.odo),'','','',String(j.type||''),String(j.tech||''),String(j.supervisor||''),String(j.site||''),j.start||'',j.done||'',String(j.duration==null?'':j.duration),repStatus(j.status),'',note];
  const put=r=>{r[0]=++sn;r._id=String(j.id==null?'':j.id);out.push(r);};
  if(lines.length){lines.forEach(l=>{const nm=String((l&&(l.item||l.text))||'').trim();const cat=String((l&&l.cat)||'').trim();const q=Number(l&&l.q);const r=base.slice();r[6]=workOf[nm]||nm||String(j.type||'');r[7]=cat===partsCat?nm:'';r[8]=q>0?q:'';r[17]=repPlace(l&&l.place);put(r);});}
  else put(base.slice());
 });
 return out;
};
/* نفس الصفوف كجدول على الشاشة وفي الطباعة. */
W.reportTable=(jobs)=>{
 const rows=W.reportRows(jobs);
 const block=E('div','rep-block'),box=E('div','rep-scroll'),t=E('table','rep-table');
 const thead=E('thead'),hr=E('tr');
 hdr.forEach((h,i)=>{const th=E('th',i===0?'rep-stick':'',h);th.setAttribute('scope','col');hr.append(th);});
 thead.append(hr);t.append(thead);
 const tb=E('tbody');let lastId=null;
 rows.forEach(cells=>{
  const tr=E('tr');const id=String(cells._id==null?'':cells._id);
  if(id!==lastId){tr.className='rep-first';lastId=id;}
  cells.forEach((v,i)=>{
   let txt;
   if(i===1)txt=v?prettyDate(String(v)):'';
   else if(i===13||i===14)txt=repClock(v);
   else txt=String(v==null?'':v);
   tr.append(E('td',i===0?'rep-stick':'',txt));
  });
  tb.append(tr);
 });
 t.append(tb);box.append(t);
 block.append(box,E('p','rep-hint','الجدول ١٩ عمود — اسحب لليسار تشوف باقي الأعمدة.'));
 return block;
};
function build(jobs,site,date){
 const pics=[W.logo(''),...W.logoRow().querySelectorAll('img')];
 const files={};pics.forEach((p,i)=>{const s=p.src.split(',')[1];if(!s)throw Error('missing asset');files[`xl/media/logo${i+1}.png`]=Uint8Array.from(atob(s),c=>c.charCodeAt(0));});
 files['[Content_Types].xml']=types([['xl/workbook.xml','spreadsheetml.sheet.main+xml'],['xl/worksheets/sheet1.xml','spreadsheetml.worksheet+xml'],['xl/styles.xml','spreadsheetml.styles+xml'],['xl/drawings/drawing1.xml','drawing+xml']]);
 files['_rels/.rels']=rels([['officeDocument','xl/workbook.xml']]);files['xl/_rels/workbook.xml.rels']=rels([['worksheet','worksheets/sheet1.xml'],['styles','styles.xml']]);files['xl/worksheets/_rels/sheet1.xml.rels']=rels([['drawing','../drawings/drawing1.xml']]);files['xl/drawings/_rels/drawing1.xml.rels']=rels(pics.map((_,i)=>['image',`../media/logo${i+1}.png`]));
 files['xl/workbook.xml']=xml(`<workbook xmlns="${SS}" xmlns:r="${REL}"><sheets><sheet name="بيان عمل الورشة اليومي" sheetId="1" r:id="rId1"/></sheets></workbook>`);
 const sizes=[[203,172],[122,84],[78,88],[137,68],[130,41],[150,45],[133,40]];
 files['xl/drawings/drawing1.xml']=xml(`<xdr:wsDr xmlns:xdr="${DRAW}" xmlns:a="${A}" xmlns:r="${REL}">${pics.map((p,i)=>{const [sw,sh]=sizes[i],ratio=Math.min(89/sw,55/sh),w=Math.round(sw*ratio)*9525,h=Math.round(sh*ratio)*9525;return `<xdr:oneCellAnchor><xdr:from><xdr:col>${i}</xdr:col><xdr:colOff>65000</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>45000</xdr:rowOff></xdr:from><xdr:ext cx="${w}" cy="${h}"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${i+1}" name="${esc(p.alt)}"/><xdr:cNvPicPr/></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="rId${i+1}"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>`;}).join('')}</xdr:wsDr>`);
 files['xl/styles.xml']=xml(`<styleSheet xmlns="${SS}"><numFmts count="2"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/><numFmt numFmtId="165" formatCode="hh:mm"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><b/><sz val="16"/><color rgb="FF0A2A4D"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0A2A4D"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment vertical="top"/></xf><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment vertical="top"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
 const cell=(r,i,v,style=0)=>typeof v==='number'&&Number.isFinite(v)?`<c r="${col(i)}${r}" s="${style}"><v>${v}</v></c>`:`<c r="${col(i)}${r}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`;
 const row=(r,a,styles={},h=0)=>`<row r="${r}"${h?' ht="'+h+'" customHeight="1"':''}>${a.map((v,i)=>cell(r,i,v,styles[i])).join('')}</row>`;
  let rn=5;
 const dataRows=W.reportRows(jobs).map(cells=>{const out=row(rn,cells.map((v,i)=>i===1?serialDate(String(v==null?'':v)):(i===13||i===14)?serialTime(v):v),{1:2,13:3,14:3},Math.min(409,Math.max(20,Math.max(String(cells[18]||'').split('\n').length,1)*17)));rn++;return out;}).join('');
files['xl/worksheets/sheet1.xml']=xml(`<worksheet xmlns="${SS}" xmlns:r="${REL}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" rightToLeft="1"><pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A5" sqref="A5"/></sheetView></sheetViews><cols>${widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${row(1,[],{},47)}${row(2,['بيان عمل الورشة اليومي'],{0:4},27)}${row(3,['الموقع: '+site,'', 'تاريخ الانتهاء',serialDate(date)],{3:2},21)}${row(4,hdr,Object.fromEntries(hdr.map((_,i)=>[i,1])),46)}${dataRows}</sheetData><autoFilter ref="A4:S${Math.max(4,rn-1)}"/><mergeCells count="2"><mergeCell ref="A2:S2"/><mergeCell ref="A3:B3"/></mergeCells><pageMargins left="0.28" right="0.28" top="0.35" bottom="0.35" header="0.15" footer="0.15"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/><drawing r:id="rId1"/></worksheet>`);
 return zip(files);
}
W.xlsxBuild=build;
W.downloadExcel=(jobs,site,date)=>{let url;try{if(!serialDate(date))throw Error('date');const blob=build(jobs,site,date);if(!blob.size)throw Error('empty');url=URL.createObjectURL(blob);const link=E('a');link.href=url;link.download='بيان-الورشة-'+date+'.xlsx';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);notice('ملف Excel جاهز للتنزيل.');}catch(_){if(url)URL.revokeObjectURL(url);notice('ما قدرناش ننزّل ملف Excel. جرّب تاني.',true);}};
})();
;
(()=>{
const max=800000;
let current=null,preparing=false,reading=false;
const aliases={'audio/x-wav':'audio/wav','audio/x-m4a':'audio/mp4','audio/m4a':'audio/mp4','application/ogg':'audio/ogg','audio/3gpp':'audio/mp4'};
const formats={webm:'audio/webm',ogg:'audio/ogg',m4a:'audio/mp4',mp4:'audio/mp4',mp3:'audio/mpeg',wav:'audio/wav',aac:'audio/aac',amr:'audio/amr', '3gp':'audio/mp4'};
const types=Object.values(formats);
const VST={
 idle:{label:'ابدأ التسجيل',cls:'primary',say:'دوس على الزرار واتكلم، وبعد ما تخلص هتقدر تسمع التسجيل قبل ما تبعته.'},
 recording:{label:'إنهاء التسجيل',cls:'danger',say:'بنسجل دلوقتي… اتكلم وبعدين دوس إنهاء التسجيل.'},
 stopped:{label:'تم التسجيل ✓',cls:'ok',say:'التسجيل خلص. اسمعه، ولو تمام دوس ابعت التسجيل.'},
 uploading:{label:'بيترفع…',cls:'grey',say:'بنرفع التسجيل ونحوّله لكلام… استنى شوية.'},
 done:{label:'التسجيل اترفع ✓',cls:'ok',say:'التسجيل اتحفظ، والنص تحت — راجعه وعدله لو محتاج.'}
};
let vTimer=null,lastBox=null;
function vStopTimer(){if(vTimer){clearInterval(vTimer);vTimer=null;}}
function vClock(ms){const s=Math.max(0,Math.round(ms/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
function vPaint(line,state,extra){
 if(!line.voice)line.voice={};
 line.voice.state=state;Object.assign(line.voice,extra||{});
 const q=id=>document.getElementById(id)||(lastBox?lastBox.querySelector('[id="'+id+'"]'):null);
 const st=VST[state]||VST.idle,go=q('voice-go'),timer=q('voice-timer'),say=q('voice-state'),play=q('voice-play'),send=q('voice-send'),box=q('voice-rec'),pick=q('voice-file');
 if(box)box.dataset.state=state;
 if(go){go.textContent=st.label;go.className='voice-go '+st.cls;go.setAttribute('aria-label',st.label);go.disabled=state==='uploading'||state==='done';}
 if(timer){timer.hidden=state!=='recording';if(state!=='recording')timer.textContent='';}
 if(say)say.textContent=st.say+(line.voice.note?' '+line.voice.note:'');
 if(play){if(line.voice.url){play.src=line.voice.url;play.hidden=false;}else{play.hidden=true;play.removeAttribute('src');}}
 if(send){send.hidden=state!=='stopped';send.disabled=state!=='stopped';send.textContent='ابعت التسجيل';}
 if(pick)pick.hidden=!(state==='idle'||state==='stopped');
 const again=q('voice-again');if(again)again.hidden=state!=='stopped';
 vStopTimer();
 if(state==='recording'){const from=Date.now();if(timer)timer.textContent='00:00';vTimer=setInterval(()=>{const el=$('#voice-timer');if(el)el.textContent=vClock(Date.now()-from);},500);}
}
function sync(line){vPaint(line,line.voice&&line.voice.state||'idle');}
function attach(line,file){const mimeRaw=(file.type||'').split(';')[0].toLowerCase(), ext=(file.name||'').split('.').pop().toLowerCase();const mime=aliases[mimeRaw]|| (types.includes(mimeRaw)?mimeRaw:formats[ext]);if(!mime||file.size>max||file.size<24){notice('التسجيل مش مدعوم أو حجمه كبير. جرّب مقطع قصير بصيغة M4A أو MP3.',true);return;}reading=true;const fr=new FileReader();fr.onload=()=>{reading=false;const match=String(fr.result||'').match(/,([A-Za-z0-9+/=]+)$/);if(!match)return notice('التسجيل ما اتقرأش. جرّب تاني.',true);line.audio={mime,b64:match[1]};line.voice={state:'stopped',blob:file,url:URL.createObjectURL(file),mime,text:''};sync(line);notice('التسجيل جاهز. دوس ابعت التسجيل.');};fr.onerror=()=>{reading=false;notice('التسجيل ما اتقرأش. جرّب تاني.',true);};fr.readAsDataURL(file);}
function blobB64(blob){return new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>{const m=String(fr.result||'').match(/,([A-Za-z0-9+/=]+)$/);m?ok(m[1]):no(new Error('التسجيل ما اتقرأش'));};fr.onerror=()=>no(new Error('التسجيل ما اتقرأش'));fr.readAsDataURL(blob);});}
let uploading=false;
W.voiceBusy=()=>!!current||preparing||reading||uploading;
W.voiceCapture=async(line)=>{
 if(!line)return;
 const v=line.voice||{};
 if(v.state==='recording'){if(current&&current.rec.state==='recording')current.rec.stop();return;}
 if(v.state==='uploading'||preparing||reading||busy||uploading)return;
 const fallback=()=>{vPaint(line,'idle',{note:'المايك مش متاح هنا. ارفق تسجيل من ملف.'});notice('المتصفح ما سمحش بالتسجيل هنا. سجل من تطبيق مسجل الصوت وبعدين دوس أرفق تسجيل.',true);};
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return fallback();
 preparing=true;let stream;
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:true});
  const choices=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'];
  const type=choices.find(t=>MediaRecorder.isTypeSupported(t));
  const rec=new MediaRecorder(stream,{...(type?{mimeType:type}:{}),audioBitsPerSecond:48000});
  const chunks=[];current={rec};
  const stopTracks=()=>{try{stream.getTracks().forEach(t=>t.stop());}catch(_){}};
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
  rec.onstop=()=>{current=null;stopTracks();
   if(!chunks.length){vPaint(line,'idle',{note:'التسجيل طلع فاضي. جرّب تاني.'});return;}
   const blob=new Blob(chunks,{type:rec.mimeType||chunks[0].type||'audio/webm'});
   const url=URL.createObjectURL(blob);
   vPaint(line,'stopped',{blob,url,mime:(blob.type||'audio/webm').split(';')[0],text:''});
  };
  rec.onerror=()=>{current=null;stopTracks();vPaint(line,'idle',{note:'التسجيل وقف لوحده. جرّب تاني.'});};
  rec.start();
  vPaint(line,'recording',{blob:null,url:'',mime:'',text:''});
  current.timer=setTimeout(()=>{if(rec.state==='recording')rec.stop();},45000);
 }catch(_){current=null;stream?.getTracks().forEach(t=>t.stop());fallback();}
 finally{preparing=false;}
};
W.voiceSend=async(line)=>{
 const v=line.voice||{};
 if(v.state!=='stopped'||!v.blob||uploading)return;
 const ctx=W.voiceCtx?W.voiceCtx():null;
 if(!ctx||!ctx.job)return notice('افتح الطلب تاني وجرّب.',true);
 if(v.blob.size>max)return notice('التسجيل طويل. سجل مقطع أقصر.',true);
 uploading=true;vPaint(line,'uploading');
 try{
  const b64=await blobB64(v.blob);
  const res=await rpc('apiVoice',W.credential(ctx.role),ctx.job,ctx.index,{token:ctx.token,audio:{mime:v.mime,b64}});
  line.audio=res.audio;line.keepAudio=undefined;
  const text=String(res.text||'').trim();if(res.item&&!line.item){line.item=res.item;notice('اتعرف البند: '+res.item);}
  if(text){line.text=(line.text?line.text+' ':'')+text;const box=$('#transcript');if(box)box.value=line.text;}
  vPaint(line,'done',{text,note:text?'':'مقدرناش نحوّل الصوت لكلام — اكتب الوصف بإيدك.'});
 }catch(e){vPaint(line,'stopped',{note:'ما اترفعش. جرّب تاني.'});notice(e.message||'ما اترفعش. جرّب تاني.',true);}
 finally{uploading=false;}
};

const POPUP_HEAD='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>تسجيل</title><style>body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;background:#f4f7fb;color:#0a2a4d;padding:16px} h1{font-size:22px;margin:6px 0 14px;text-align:center} .big{display:block;width:100%;border:0;border-radius:16px;padding:22px 12px;font-size:22px;font-weight:800;color:#fff;background:#0a2a4d;margin:10px 0} .rec{background:#b3261e} .stop{background:#8a1c16} .ok{background:#176934} .grey{background:#e3e8ee;color:#0a2a4d} .st{text-align:center;font-size:16px;color:#415369;min-height:24px;margin:8px 0} .err{color:#8a1c16;font-weight:700} .small{font-size:12px;color:#5b6b7d;word-break:break-word;text-align:center} audio{width:100%;margin:10px 0} .hide{display:none}</style></head><body><h1>سجل اللي عملته</h1><p class="st" id="st">دوس على الزرار الأحمر واتكلم</p><button class="big rec" id="go">ابدأ التسجيل</button><audio id="play" class="hide" controls></audio><button class="big ok hide" id="send">ابعت التسجيل</button><button class="big grey hide" id="again">سجل تاني</button><p class="small" id="detail"></p><script>';
const POPUP_TAIL='<'+'/script>';
const POPUP_BODY=[
"var st=document.getElementById('st'),go=document.getElementById('go'),play=document.getElementById('play'),send=document.getElementById('send'),again=document.getElementById('again'),detail=document.getElementById('detail');",
"var rec=null,chunks=[],blob=null,stream=null,stopped=false;",
"function say(t,bad){st.textContent=t;st.className='st'+(bad?' err':'');}",
"function fail(e){var name=(e&&e.name)||'Error',msg=(e&&e.message)||String(e);say('المايك مش متاح',true);detail.textContent=name+': '+msg;try{if(window.opener)window.opener.postMessage({type:'dar-voice',error:name+': '+msg},'*');}catch(_){}}",
"function start(){if(rec)return;say('جاري فتح المايك…');if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder)return fail({name:'NotSupported',message:'المتصفح مش بيدعم التسجيل'});",
"navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){stream=s;var types=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'],type=null;for(var i=0;i<types.length;i++){if(MediaRecorder.isTypeSupported(types[i])){type=types[i];break;}}",
"rec=new MediaRecorder(s,type?{mimeType:type,audioBitsPerSecond:48000}:{audioBitsPerSecond:48000});chunks=[];rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data);};",
"rec.onstop=function(){blob=new Blob(chunks,{type:rec.mimeType||'audio/webm'});play.src=URL.createObjectURL(blob);play.classList.remove('hide');send.classList.remove('hide');again.classList.remove('hide');go.classList.add('hide');say('اسمع التسجيل، ولو تمام دوس ابعت');try{stream.getTracks().forEach(function(t){t.stop();});}catch(_){}};",
"rec.start();go.textContent='وقف التسجيل';go.className='big stop';say('سجل دلوقتي… دوس تاني لما تخلص');stopped=false;setTimeout(function(){if(rec&&rec.state==='recording')stop();},90000);}).catch(fail);}",
"function stop(){if(!rec||rec.state!=='recording')return;try{rec.stop();}catch(e){fail(e);}}",
"go.onclick=function(){if(rec&&rec.state==='recording')stop();else start();};",
"again.onclick=function(){blob=null;chunks=[];rec=null;play.classList.add('hide');send.classList.add('hide');again.classList.add('hide');go.classList.remove('hide');go.textContent='ابدأ التسجيل';go.className='big rec';detail.textContent='';say('دوس على الزرار الأحمر واتكلم');};",
"send.onclick=function(){if(!blob)return;say('جاري الإرسال…');var fr=new FileReader();fr.onload=function(){var b64=String(fr.result||'').replace(/^data:[^,]*,/,'');try{window.opener.postMessage({type:'dar-voice',b64:b64,mime:(blob.type||'audio/webm').split(';')[0]},'*');}catch(e){say('ما اتبعتش. جرّب تاني',true);return;}say('اتبعت ✓');setTimeout(function(){try{window.close();}catch(_){}},300);};fr.onerror=function(){say('ما اتبعتش. جرّب تاني',true);};fr.readAsDataURL(blob);};"
].join('');
W.popupHtml=()=>POPUP_HEAD+POPUP_BODY+POPUP_TAIL;
W.voicePopup=(line)=>{
  if(preparing||reading||busy)return;
  let win=null;
  try{win=window.open('','dar-voice','width=380,height=640,menubar=no,toolbar=no,location=no,status=no');}catch(_){}
  if(!win||win.closed||!win.document){notice('المتصفح منع نافذة التسجيل. اسمح بالنوافذ المنبثقة وجرّب تاني.',true);return;}
  const doc=win.document;doc.open();doc.write(POPUP_HEAD+POPUP_BODY+POPUP_TAIL);doc.close();
  const onMsg=e=>{if(e.source!==win)return;const d=e.data||{};if(d.type!=='dar-voice')return;window.removeEventListener('message',onMsg);try{win.close();}catch(_){}
    if(d.error){notice('التسجيل ما اشتغلش على المتصفح ده: '+d.error,true);return;}
    try{const bin=atob(d.b64||'');const bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
      const mime=(d.mime||'audio/webm').split(';')[0];const file=new File([bytes],'voice.'+(mime.indexOf('mp4')>-1?'m4a':'webm'),{type:mime});attach(line,file);
    }catch(err){notice('التسجيل ما اتقرأش. جرّب تاني.',true);}
  };
  window.addEventListener('message',onMsg);
};

W.voiceRecorder=(line)=>{
 const box=E('div','voice-rec');box.id='voice-rec';lastBox=box;
 const go=B('ابدأ التسجيل','voice-go primary',()=>window.__darInline?W.voiceCapture(line):W.voicePopup(line),'mic');go.id='voice-go';
 const timer=E('span','voice-timer');timer.id='voice-timer';timer.hidden=true;
 const say=E('p','voice-status');say.id='voice-state';say.setAttribute('role','status');say.setAttribute('aria-live','polite');
 const play=E('audio','voice-audio');play.id='voice-play';play.controls=true;play.hidden=true;
 const send=B('ابعت التسجيل','voice-send',()=>W.voiceSend(line),'check');send.id='voice-send';send.hidden=true;
 const file=E('input');file.type='file';file.accept='audio/*,.m4a,.mp3,.wav,.webm,.ogg,.aac,.amr,.3gp';file.hidden=true;file.onchange=()=>{if(file.files[0])attach(line,file.files[0]);file.value='';};
 const pick=B('أرفق تسجيل من ملف','secondary voice-file',()=>{if(!W.voiceBusy())file.click();},'clip');pick.id='voice-file';
 const again=B('سجل تاني','secondary voice-file',()=>{line.voice={state:'idle'};vPaint(line,'idle');},'mic');again.id='voice-again';again.hidden=true;
 box.append(go,timer,say,play,send,again,pick,file);
 vPaint(line,(line.voice&&line.voice.state)||'idle');
 return box;
};
W.voicePlay=(id,i,role='admin')=>{const wrap=E('div','voice-play');const play=B('اسمع التسجيل','secondary',async()=>{play.disabled=true;try{const res=await rpc('apiPlayVoice',W.credential(role),id,i);const audio=E('audio');audio.controls=true;const url=URL.createObjectURL(new Blob([Uint8Array.from(atob(res.b64),c=>c.charCodeAt(0))],{type:res.mime}));audio.src=url;audio.onerror=()=>notice('التسجيل ما اشتغلش في المتصفح. افتحه من Drive.',true);new MutationObserver((_,o)=>{if(!audio.isConnected){URL.revokeObjectURL(url);o.disconnect();}}).observe($('#view'),{childList:true,subtree:true});wrap.replaceChildren(audio);audio.play().catch(()=>{});}catch(_){notice('ما قدرناش نفتح التسجيل. جرّب تاني أو افتحه من Drive.',true);play.disabled=false;}},'mic');wrap.append(play);return wrap;};
})();
;
/* أيقونات SVG — بتترسم على أي موبايل بنفس الشكل، مش معتمدة على إيموجي */
(function () {
  var W = window.W;
  var P = {
    oil:     ['M12 3.2c3.3 4.3 6 7.2 6 10.3a6 6 0 0 1-12 0c0-3.1 2.7-6 6-10.3z', 'M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5'],
    filter:  ['M3.5 4.5h17l-6.5 7.6V19l-4 2v-8.9L3.5 4.5z'],
    air:     ['M3 7.5h10a2.8 2.8 0 1 0-2.8-2.8', 'M3 12h13.5a2.8 2.8 0 1 1-2.8 2.8', 'M3 16.5h7'],
    brake:   ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7.2a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6z', 'M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21'],
    tire:    ['M12 2.8a9.2 9.2 0 1 0 0 18.4 9.2 9.2 0 0 0 0-18.4z', 'M12 7.4a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2z', 'M12 2.8v4.6M12 16.6v4.6M2.8 12h4.6M16.6 12h4.6'],
    bolt:    ['M13.2 2.5 4.5 13.8h6.2l-1.4 7.7 8.7-11.3h-6.2l1.4-7.7z'],
    snow:    ['M12 2.5v19M2.5 12h19M5.2 5.2l13.6 13.6M18.8 5.2 5.2 18.8', 'M12 2.5 9.6 5M12 2.5 14.4 5M12 21.5 9.6 19M12 21.5 14.4 19'],
    gear:    ['M12 8.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z', 'M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.2 5.2l1.9 1.9M16.9 16.9l1.9 1.9M18.8 5.2l-1.9 1.9M7.1 16.9l-1.9 1.9'],
    battery: ['M2.5 7.5h15v9h-15z', 'M17.5 10.5h3.5v3h-3.5z', 'M6 10.5v3M9.5 10.5v3M13 10.5v3'],
    water:   ['M12 3c3.3 4.3 6 7.2 6 10.3a6 6 0 0 1-12 0C6 10.2 8.7 7.3 12 3z', 'M9 13.5h6'],
    hammer:  ['M14.5 3.5 20.5 9.5 17.5 12.5 11.5 6.5z', 'M10.8 7.2 3.5 14.5V20.5h6l7.3-7.3'],
    window:  ['M3.5 4.5h17v15h-17z', 'M12 4.5v15M3.5 12h17'],
    bottle:  ['M9.5 2.5h5v3.6l2.2 3v13.4H7.3V9.1l2.2-3z', 'M7.3 12.5h9.4'],
    search:  ['M11 3.8a7.2 7.2 0 1 0 0 14.4 7.2 7.2 0 0 0 0-14.4z', 'M16.3 16.3 21 21'],
    plus:    ['M12 4.5v15M4.5 12h15'],
    mic:     ['M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z', 'M5.5 11.5a6.5 6.5 0 0 0 13 0', 'M12 18v3.2M8.8 21.2h6.4'],
    camera:  ['M3.5 8.5h3.2l1.8-2.4h7l1.8 2.4h3.2v10.5h-17z', 'M12 11a3.2 3.2 0 1 0 0 6.4A3.2 3.2 0 0 0 12 11z'],
    check:   ['M4.5 12.5 9.5 17.5 19.5 6.5'],
    back:    ['M14.5 4.5 7.5 12l7 7.5'],
    refresh: ['M20.5 12a8.5 8.5 0 1 1-2.6-6.1', 'M20.5 3v5.2h-5.2'],
    grid:    ['M3.5 3.5h7v7h-7zM13.5 3.5h7v7h-7zM3.5 13.5h7v7h-7zM13.5 13.5h7v7h-7z'],
    helmet:  ['M3.5 18.5h17v-2.2H3.5z', 'M5.5 16.3a6.5 6.5 0 0 1 13 0', 'M12 6.5v9.8'],
    download:['M12 3.8v10.4','M7.6 10.2 12 14.6l4.4-4.4','M4.6 18.6h14.8'],
    clip:    ['M8.5 4.5h7v2.6h-7z', 'M5.5 6.5h13v14h-13z', 'M8.5 11.5h7M8.5 15.5h4.5'],
    car:     ['M3 15.5h18l-1.8-5.5H4.8L3 15.5z', 'M3 15.5v3h3.2v-3M17.8 15.5v3H21v-3', 'M7 12.5h10'],
    clock:   ['M12 3.2a8.8 8.8 0 1 0 0 17.6 8.8 8.8 0 0 0 0-17.6z', 'M12 7.2V12l3.4 2'],
    wrench:  ['M15.5 3.2a4.6 4.6 0 0 0-4.2 6.4L3.6 17.3v3.1h3.1l7.7-7.7a4.6 4.6 0 0 0 5.9-6.3l-3 3-2.6-2.6 3-3a4.6 4.6 0 0 0-2.2-.6z'],
    skip:    ['M5 5.5 13 12l-8 6.5z', 'M18 5.5v13'],
    trash:   ['M4.5 7h15', 'M9 7V4.5h6V7', 'M6.5 7l1 13h9l1-13'],
    retry:   ['M3.5 12a8.5 8.5 0 1 0 2.6-6.1', 'M3.5 3v5.2h5.2'],
    key:     ['M15 3.2a5.3 5.3 0 1 0-4 8.8L3.5 19.5v2h3.2l1.6-1.6v-2.2h2.2v-2.2h2.2l1.4-1.4A5.3 5.3 0 0 0 15 3.2z']
  };
  W.ICONS = P;
  W.icon = function (name, size) {
    var d = P[name] || P.wrench;
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.9');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.width = (size || 24) + 'px';
    svg.style.height = (size || 24) + 'px';
    svg.style.display = 'block';
    for (var i = 0; i < d.length; i++) {
      var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', d[i]);
      svg.appendChild(p);
    }
    return svg;
  };
  /* اسم الأيقونة من الشيت: لو مفتاح معروف نرسمه، لو إيموجي نعرضه زي ما هو */
  W.workIcon = function (v, size) {
    if (v && P[v]) return W.icon(v, size);
    var s = document.createElement('span');
    s.textContent = v || '🔧';
    s.style.fontSize = (size ? size * 0.9 : 22) + 'px';
    s.style.lineHeight = '1';
    return s;
  };
})();
;
(()=>{
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null,recordTarget=null;
const actingTech=()=>tab==='tech'&&!(data&&data.admin);const actingRole=()=>((data&&data.admin)?'admin':tab==='admin'?'admin':actingTech()?'tech':'supervisor');W.actingRole=actingRole;const REVIEW='مراجعة المشرف';
W.tech=v=>{if(draft){job(v);return;}v.append(E('h2','sect','طلبات الورشة'),E('p','sect tagline','سجّل الشغل داخل الورشة وابعته للمشرف.'));const board=E('div','board');const name=W.credential('tech')?.name;const mine=(data&&data.admin)?data.jobs.filter(j=>j.status!=='مقفولة'):data.jobs.filter(j=>j.tech===name&&['مستلمة','شغالة',REVIEW,'مرفوعة للإداريات','مقفولة'].includes(j.status)||j.status==='جديدة'&&(!j.tech||j.tech===name));mine.forEach(j=>board.append(card(j,()=>{if(j.status===REVIEW)W.techReview(j);else if(['مرفوعة للإداريات','مقفولة'].includes(j.status))showTrail(j);else W.open(j);})));v.append(board);if(!mine.length)v.append(E('p','empty','مفيش طلبات متاحة دلوقتي.'));};
W.photoPanel=(j,auto)=>{
 const box=E('section','panel fault'),slot=E('div','fault-slot');
 box.append(E('h2','','صورة العطل'));
 const load=()=>{
  slot.replaceChildren(E('p','tagline','بنجيب الصورة…'));
  rpc('apiPhoto',W.credential(darRole()),j.id).then(res=>{
   const img=E('img','fault-photo');img.alt='صورة العطل';img.src='data:'+res.mime+';base64,'+res.b64;slot.replaceChildren(img);
  }).catch(e=>{
   slot.replaceChildren(E('p','tagline',e.message||'الصورة مش متاحة.'),B('جرّب تاني','secondary',load));
  });
 };
 box.append(slot);
 if(auto)load();else slot.append(B('شوف صورة العطل','secondary',load,'search'));
 return box;
};
W.techReview=j=>{
 const v=$('#view'),p=E('section','panel wtitle');
 p.append(E('div','carhead',j.car),E('div','tagline',[j.type,j.model,j.id].filter(Boolean).join(' • ')));
 p.append(E('h2','','الشغل اللي بعته للمشرف'),E('p','tagline','مستني مراجعة المشرف. تقدر تسمع تسجيلك تاني من هنا.'));
 const lines=j.lines||[];
 lines.forEach((l,i)=>{const box=E('div','admin-line');box.append(E('strong','',l.cat+(l.place?' · '+l.place:'')));if(l.text)box.append(E('p','',l.text));if(l.audio)box.append(W.voicePlay(j.id,i,'tech'));p.append(box);});
 if(!lines.length)p.append(E('p','empty','مفيش بنود مسجلة.'));
 p.append(B('رجوع','secondary',()=>{render();load();},'back'));
 v.replaceChildren(p);window.scrollTo(0,0);
};
W.supervisorDetail=v=>job(v);
const localToken=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
W.open=j=>{if(busy)return;const u=W.credential(darRole()), isTech=actingTech(), admin=!!(data&&data.admin);if(!window.demo&&!u)return;
 if(!window.demo&&!admin){
  if(isTech){if(j.tech&&j.tech!==u.name)return notice('الطلب شغال عليه حد تاني.',true);}
  else if(j.supervisor&&j.supervisor!==u.name){if(j.status!==REVIEW)return notice('الطلب شغال عليه حد تاني.',true);if(!confirm('الطلب ده في مراجعة '+j.supervisor+'. تاخده انت؟'))return;}
 }
 notice('');const fromReview=j.status===REVIEW;
 draft={j,fromReview,tech:isTech?u?.name:(j.tech||((data&&data.admin)?'مكتب الصيانة':'')),step:j.status==='جديدة'?'start':j.status==='مستلمة'?'begin':fromReview?'lines':'odo',odo:fromReview?String(j.odo??''):'',oil:fromReview?String(j.oil??''):'',oldOil:fromReview?String(j.oldOil??''):'',filters:fromReview?String(j.filter||'').split(' • ').filter(Boolean):[],works:fromReview?String(j.works||'').split(' • ').filter(Boolean):[],lines:fromReview?(j.lines||[]).map(({audio,...l},i)=>({...l,...(audio?{keepAudio:i}:{})})):(j.items?String(j.items).split(' • ').filter(Boolean).map(n=>({item:n,cat:'مواد تشغيل',text:n,place:'داخل الورشة',q:1})):[]),lineIndex:0,token:localToken()};render();window.scrollTo(0,0);};
function techPicker(selected,change){const s=E('select','entry');s.setAttribute('aria-label','الفني اللي اشتغل');s.append(new Option('اختار الفني',''),...(data.techs||[]).map(t=>new Option(t,t)));s.value=selected||'';s.onchange=()=>change(s.value);return s;}
W.newIntakeButton=()=>{const p=E('section','panel');p.append(B('طلب صيانة جديد','primary',()=>{draft={create:true,token:localToken()};render();window.scrollTo(0,0);},'plus'));return p;};
W.createIntake=v=>{const p=E('section','panel wtitle'), d=draft; p.append(E('h2','','طلب صيانة جديد'));
 if(!d.items)d.items=[];if(d.need===undefined)d.need='';if(d.car===undefined)d.car='';if(d.desc===undefined)d.desc='';
 const lab=t=>{const l=E('label');l.append(E('span','',t));return l;};
 const carL=lab('كود العربية');const car=E('input','entry');car.maxLength=35;car.value=d.car||'';carL.append(car);p.append(carL);
 const vehBox=E('div','vehcard');p.append(vehBox);
 const paintVeh=()=>{vehBox.replaceChildren();if(!d.veh){vehBox.className='vehcard';vehBox.append(E('p','tagline','اكتب الكود، وبيانات العربية هتظهر لوحدها.'));return;}
  if(d.veh.inList){vehBox.className='vehcard ok';vehBox.append(E('div','vehname',d.veh.label||''),E('p','tagline','الكود موجود في قائمة الورشة.'));}
  else{vehBox.className='vehcard warn';vehBox.append(E('div','vehname','كود مش في القائمة'),E('p','tagline','ممكن تكمل الطلب عادي.'));const mi=E('input','entry');mi.placeholder='الموديل (اختياري)';mi.value=d.model||'';mi.oninput=()=>{d.model=mi.value;};vehBox.append(mi);}};
 let vtimer=null;const look=()=>{clearTimeout(vtimer);vtimer=setTimeout(async()=>{const code=(car.value||'').trim();d.car=car.value;if(code.length<2){d.veh=null;paintVeh();return;}try{const r=await rpc('apiCar',W.credential(darRole()),code);if((car.value||'').trim()!==code)return;d.veh=r;paintVeh();paintItems();}catch(_){d.veh=null;paintVeh();}},450);};
 car.oninput=()=>{d.car=car.value;look();};
 const typeL=lab('نوع أعمال الصيانة');const typeSel=E('select','entry');typeSel.append(new Option('اختار نوع العمل',''));refTypes().forEach(t=>typeSel.append(new Option(t,t)));typeSel.append(new Option('مش في القائمة','__free'));typeSel.value=d.type&&refTypes().indexOf(d.type)>=0?d.type:(d.type?'__free':'');typeL.append(typeSel);const typeFree=E('input','entry');typeFree.placeholder='اكتب نوع العمل';typeFree.value=d.typeFree||'';typeFree.hidden=typeSel.value!=='__free';typeL.append(typeFree);p.append(typeL);
 typeSel.onchange=()=>{const v=typeSel.value;d.type=v==='__free'?'':v;typeFree.hidden=v!=='__free';if(v&&v!=='__free'){d.pickType=v;}else{d.pickType='';}paintItems();};typeFree.oninput=()=>{d.typeFree=typeFree.value;};
 const itemBox=E('div','itembox');p.append(itemBox);
 const paintItems=()=>{itemBox.replaceChildren();
  if(d.items.length){const chips=E('div','chips');d.items.forEach(n=>{const c=E('span','chip');c.append(E('span','',n));const qb=B('×'+((d.qty&&d.qty[n])||1),'chipq',()=>{d.qty=d.qty||{};const q=((d.qty[n]||1)+1);d.qty[n]=q>9?1:q;paintItems();});qb.setAttribute('aria-label','الكمية');c.append(qb);c.append(B('×','chipx',()=>{d.items=d.items.filter(y=>y!==n);paintItems();}));chips.append(c);});itemBox.append(chips);}
  const own=(d.veh&&d.veh.inList&&d.veh.items)?d.veh.items.filter(n=>d.items.indexOf(n)<0):[];
  if(own.length){itemBox.append(E('p','tagline','بنود العربية دي:'));const row=E('div','row');own.slice(0,4).forEach(n=>row.append(B(n,'secondary ownitem',()=>{d.items.push(n);paintItems();},'check')));itemBox.append(row);}
  const pick=E('div','pick');
  const search=E('input','entry pick-search');search.type='search';search.placeholder='دوّر على البند أو نوع العمل: اعمال ميكانيكا مثلًا';search.setAttribute('aria-label','بحث في بنود الورشة أو نوع العمل');search.value=d.pickQ||'';
  const typesBox=E('div','pick-types');typesBox.setAttribute('role','group');typesBox.setAttribute('aria-label','أنواع أعمال الصيانة');
  const listBox=E('div','pick-list');listBox.setAttribute('role','group');listBox.setAttribute('aria-label','بنود الورشة');
  const norm=t=>String(t==null?'':t).replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim();
  const chosen=()=>{d.pickChosen=d.pickChosen||[];return d.pickChosen;};
  const countOf=w=>refItems().filter(it=>it.w===w).length;
  const drawTypes=()=>{typesBox.replaceChildren();
   const allChip=B(d.pickType?'كل الأنواع':'كل البنود ('+refItems().length+')','pick-chip'+(d.pickType?'':' on'),()=>{d.pickType='';drawTypes();drawList();});
   allChip.setAttribute('aria-pressed',String(!d.pickType));typesBox.append(allChip);
   const shown=d.pickType?[d.pickType]:refTypes();
   shown.forEach(t=>{const c=B(t+' ('+countOf(t)+')','pick-chip'+(d.pickType===t?' on':''),()=>{d.pickType=d.pickType===t?'':t;d.type=d.pickType;d.typeFree='';try{typeSel.value=d.type;}catch(_){}try{typeFree.hidden=true;}catch(_){}drawTypes();drawList();try{if(d.pickType)listBox.scrollIntoView({block:'nearest'});}catch(_){}});c.setAttribute('aria-pressed',String(d.pickType===t));typesBox.append(c);});};
  const drawList=()=>{listBox.replaceChildren();const q=norm(d.pickQ||'');
   let pool=refItems();if(d.pickType)pool=pool.filter(it=>it.w===d.pickType);
   if(q)pool=pool.filter(it=>norm(it.n).indexOf(q)>=0||norm(it.w).indexOf(q)>=0);
   const hits=pool.slice(0,60).map(it=>it.n);
   if(!hits.length){listBox.append(E('p','tagline',d.pickType?'مفيش بنود تحت النوع ده بالحرف اللي كتبته.':'مفيش بند بالحرف ده. اكتبه تحت لو مش موجود.'));return;}
   hits.forEach(n=>{const on=chosen().indexOf(n)>=0||d.items.indexOf(n)>=0;const b=B(n,'pick-row'+(on?' on':''),()=>{const c=chosen();const i=c.indexOf(n);if(i>=0)c.splice(i,1);else if(d.items.indexOf(n)<0)c.push(n);drawList();},on?'check':'plus');b.setAttribute('aria-pressed',String(on));listBox.append(b);});};
  const addAll=B('أضف المحدد','primary',()=>{let added=0;chosen().forEach(n=>{if(d.items.indexOf(n)<0&&d.items.length<12){d.items.push(n);added++;}});d.pickChosen=[];if(added)paintItems();else notice('اختار بند من القائمة الأول.',true);},'plus');
  search.oninput=()=>{d.pickQ=search.value;drawList();};
  pick.append(typesBox,search,listBox,addAll);itemBox.append(pick);drawTypes();drawList();
  const fl=E('input','entry');fl.placeholder='بند مش في القائمة';const add=B('اضف','secondary',()=>{const n=(fl.value||'').trim();if(!n)return;if(d.items.indexOf(n)<0)d.items.push(n);fl.value='';paintItems();},'plus');const fr=E('div','row');fr.append(fl,add);itemBox.append(fr);
 };
 const needL=lab('المطلوب لاستكمال الصيانة');const need=E('textarea','entry');need.maxLength=400;need.value=d.need||'';need.oninput=()=>{d.need=need.value;};needL.append(need);p.append(needL);
 const descL=lab('وصف الطلب (اختياري)');const desc=E('textarea','entry');desc.maxLength=600;desc.value=d.desc||'';desc.oninput=()=>{d.desc=desc.value;};descL.append(desc);p.append(descL);
 paintVeh();paintItems();
 if(!refTypes().length&&!d.refTried){d.refTried=true;refGet().then(()=>{if(draft===d)render();}).catch(()=>{});}
 if(d.car&&String(d.car).trim().length>=2)look();
 const submit=B('سجّل وافتح الطلب','primary',async()=>{if(busy)return;if(!(car.value||'').trim()){notice('اكتب كود العربية.',true);car.focus();return;}const type=d.type||(d.typeFree||'').trim();if(!type){notice('اختار نوع أعمال الصيانة.',true);typeSel.focus();return;}busy=true;submit.disabled=true;const cred=W.credential(darRole());const model=d.veh&&d.veh.inList?(d.veh.label||''):(d.model||'');try{const x=await rpc('apiCreate',cred,{token:d.token,car:car.value,model:model,type:type,desc:desc.value,need:need.value,items:d.items});data=await rpc('apiGet',cred);const j=data.jobs.find(j=>j.id===x.id);busy=false;draft=null;if(j&&tab!=='admin'){W.workshopAlerts?.acceptOwn?.(data);W.open(j);}else{render();notice('الطلب اتسجل. اضغط تحديث لو مش ظاهر.');}}catch(e){notice((e.message||'الحفظ ما اتأكدش')+'، جرّب تاني من نفس الشاشة.',true);}finally{busy=false;submit.disabled=false;}},'check');
 p.append(submit,B('إلغاء','secondary',()=>{if(!busy){draft=null;render();}},'back'));v.append(p);};
function move(s){if(rec||busy||W.voiceBusy?.())return;notice('');draft.step=s;render();window.scrollTo(0,0);}
function job(v){const d=draft,j=d.j,p=E('section','panel wtitle');const h=E('div','carhead');const identity=E('div');identity.append(E('div','car',j.car),dateBadge(j));h.append(identity,B('رجوع','secondary',()=>{if(busy||rec||W.voiceBusy?.())return;if((d.odo||d.lines.length)&&!confirm('هتسيب البيانات اللي ما اتحفظتش؟'))return;draft=null;notice('');render();load();},'back'));p.append(h,E('div','tagline',[j.type,j.model,j.id].filter(Boolean).join(' • ')));if(j.photo)p.append(W.photoPanel(j,actingTech()));if(j.items)p.append(E('p','tagline','البنود المطلوبة: '+j.items));if(j.need)p.append(E('p','tagline','المطلوب لاستكمال الصيانة: '+j.need));if(j.desc&&d.step==='start')p.append(E('h3','line-subheading','المشكلة اللي العميل كتبها'),E('p','desc-text',j.desc));const tline=E('details','stage-details');tline.append(E('summary','','مراحل الطلب وتوقيتها'),stageTrail(j));p.append(tline);v.append(p);
const s=E('section','panel step-body');v.append(s);
if(d.step==='start'){const role=darRole(), u=W.credential(role);s.append(E('h2','','استلام الشغل'));if(role==='tech')s.append(E('p','','الفني: '+(u?.name||'')));else s.append(E('p','','اللي بيسجل: '+(u?.name||'')),E('h3','','اختار الفني'),techPicker(d.tech,x=>{d.tech=x;}));s.append(B('استلمت العربية','primary',async()=>{if(busy)return;if(!d.tech){notice('اختار الفني اللي هيشتغل.',true);return;}busy=true;try{const result=await rpc('apiStart',u,j.id,d.tech);j.start=result.at;j.status='مستلمة';j.tech=d.tech;if(role==='supervisor')j.supervisor=u?.name;busy=false;move('begin');}catch(e){if(String(e.message).includes('LOGIN_REQUIRED')){busy=false;W.promptSign(role,()=>render(),true);}else notice(e.message,true);}finally{busy=false;}},'check'));return;}

if(d.step==='begin'){s.append(E('h2','','العربية مستلمة'),B('ابدأ الشغل','primary',async()=>{if(busy)return;busy=true;try{const x=await rpc('apiBegin',W.credential(darRole()),j.id);j.status='شغالة';j.workAt=x.at;busy=false;move('odo');}catch(e){notice(e.message||'بدء الشغل ما اتسجلش.',true);}finally{busy=false;}},'wrench'));return;}

const steps=E('div','steps');[['odo','العداد','clock'],['work','الشغل','wrench'],['lines','الوصف','mic']].forEach(([k,t,i])=>{const b=B(t,'st '+(d.step===k?'on':''),()=>{if(k!=='odo'&&!validOdo())return notice('سجل العداد الأول.',true);if(k==='lines'&&!validWork())return notice('اختار الشغل وسجل الزيت الجديد والقديم والفلتر لو فيه.',true);move(k);},i);steps.append(b);});v.insertBefore(steps,s);
if(d.step==='odo'){s.append(E('h2','','عداد الكيلومترات'));s.append(pad(()=>d.odo,v=>d.odo=v,false));s.append(B('التالي','primary',()=>validOdo()?move('work'):notice('دخل رقم العداد.',true),'check'));}
if(d.step==='work'){s.append(E('h2','','اختار الشغل اللي عملته'));const g=E('div','image-grid');data.works.forEach(w=>{const selected=d.works.includes(w.label);const b=B(w.label,'wtile'+(selected?' on':''),()=>{if(busy)return;d.works=selected?d.works.filter(x=>x!==w.label):[...d.works,w.label];if(!oilOn()){d.oil='';d.oldOil='';d.filters=[];}render();},w.icon);b.setAttribute('aria-pressed',String(selected));g.append(b);});s.append(g);if(oilOn()){s.append(E('h2','','كمية الزيت (لتر)'),pad(()=>d.oil,v=>d.oil=v,true),E('h2','','نوع فلتر الزيت'));const r=E('div','row');data.filters.forEach(x=>r.append(B(x,'secondary '+((d.filters||[]).indexOf(x)>=0?'current':''),()=>{d.filters=d.filters||[];if(x==='لم يتغير'){d.filters=['لم يتغير'];}else{d.filters=d.filters.filter(y=>y!=='لم يتغير');const i=d.filters.indexOf(x);if(i>=0)d.filters.splice(i,1);else d.filters.push(x);}render();},x!=='لم يتغير'?'filter':null)));s.append(r,E('h2','','الزيت القديم المسحوب (لتر)'),pad(()=>d.oldOil,v=>d.oldOil=v,true));}s.append(B('التالي','primary',()=>validWork()?move('lines'):notice('اختار الشغل وسجل الزيت الجديد والقديم والفلتر لو فيه.',true),'check'));}
if(d.step==='lines'){
 if(!d.lines.length)d.lines.push({cat:'',text:'',place:actingTech()?'داخل الورشة':'',q:1});
 const l=d.lines[d.lineIndex]; const free=()=>!busy&&!rec&&!W.voiceBusy?.();
 if(d.lines.length>1){const picker=E('select','entry');picker.setAttribute('aria-label','اختار البند للمراجعة');d.lines.forEach((x,i)=>picker.append(new Option('بند '+(i+1)+' · '+(x.place||'اختار المكان'),i)));picker.value=d.lineIndex;picker.onchange=()=>{if(!free()){picker.value=d.lineIndex;return;}d.lineIndex=+picker.value;d.lineQ='';d.lineType=undefined;render();};s.append(picker);}if(d.fromReview)s.append(E('p','tagline','مراجعة شغل الفني: '+d.tech));s.append(E('p','tagline','بند '+(d.lineIndex+1)));if(!actingTech())s.append(E('h2','','الشغل اتعمل فين؟'));
 const places=E('div','row place-choices');places.setAttribute('role','group');places.setAttribute('aria-label','مكان العمل');
 data.places.forEach((x,i)=>{const selected=l.place===x;const button=B(x,'secondary place-button '+(selected?'current':''),()=>{
   if(!free()||l.place===x)return;if((l.text||l.audio)&&!confirm('تنقل وصف البند وتسجيله للمكان التاني؟'))return;
   l.place=x;if(x==='داخل الورشة'&&l.cat==='بند ورشة خارجية')l.cat='';notice('');render();
 },selected?'check':i?'car':'wrench');button.setAttribute('aria-pressed',String(selected));places.append(button);});if(!actingTech())s.append(places);
 if(!l.place){s.append(E('p','tagline','اختار المكان الأول عشان تكتب أو تسجل.'));if(d.lines.length>1)s.append(B('إلغاء البند الجديد','secondary',()=>{if(free()){d.lines.splice(d.lineIndex,1);d.lineIndex=Math.max(0,Math.min(d.lineIndex,d.lines.length-1));render();}},'back'));return;}
 const details=E('div','place-details');details.append(E('h3','place-header',l.place),E('p','tagline','اكتب أو سجّل الشغل اللي اتعمل هنا.'));
 if(!refItems().length&&!d.refTried2){d.refTried2=true;refGet().then(()=>{if(draft===d)render();}).catch(()=>{});}
 if(l.item){if(!l.cat)l.cat='مواد تشغيل';if(!String(l.text||'').trim())l.text=l.item;if(!l.place)l.place='داخل الورشة';}
 if(l.item)s.append(E('div','lineitem','البند: '+l.item));
 const wOf={};refItems().forEach(it=>{if(it&&it.n&&!wOf[it.n])wOf[it.n]=it.w||'';});
 const lineType=()=>{if(d.lineType!=null)return d.lineType;if(l.item&&wOf[l.item])return wOf[l.item];return refTypes().indexOf(j.type)>=0?j.type:'';};
 const pt=lineType();
 const tWrap=E('div','line-pick');s.append(tWrap);
 const tChips=E('div','pick-types');tChips.setAttribute('role','group');tChips.setAttribute('aria-label','نوع أعمال الصيانة للبند');
 const allC=B(pt?'كل الأنواع':'كل البنود ('+refItems().length+')','pick-chip'+(pt?'':' on'),()=>{if(!free())return;d.lineType='';render();});
 allC.setAttribute('aria-pressed',String(!pt));tChips.append(allC);
 refTypes().forEach(t=>{const c=B(t+' ('+refItems().filter(it=>it.w===t).length+')','pick-chip'+(pt===t?' on':''),()=>{if(!free())return;d.lineType=d.lineType===t?'':t;render();});c.setAttribute('aria-pressed',String(pt===t));tChips.append(c);});
 const ql=E('input','entry line-search');ql.type='search';ql.placeholder='دوّر على البند';ql.value=d.lineQ||'';ql.setAttribute('aria-label','بحث في بنود الصيانة');
 const normB=t=>String(t==null?'':t).replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim();
 const listSel=E('select','entry');listSel.setAttribute('aria-label','بند الصيانة من القائمة');
 const fillSel=()=>{const q=normB(d.lineQ||'');listSel.replaceChildren();listSel.append(new Option(pt?('اختار بند من '+pt):'بدون بند من القائمة',''));
  const ig={};refItems().forEach(it=>{if(pt&&it.w!==pt)return;if(q&&normB(it.n).indexOf(q)<0&&normB(it.w).indexOf(q)<0)return;const w=it.w||'بنود تانية';(ig[w]=ig[w]||[]).push(it.n);});
  Object.keys(ig).forEach(w=>{const g=document.createElement('optgroup');g.label=w;ig[w].forEach(n=>g.append(new Option(n,n)));listSel.append(g);});
  listSel.value=l.item||'';};
 ql.oninput=()=>{d.lineQ=ql.value;fillSel();};
 listSel.onchange=()=>{if(!free())return;l.item=listSel.value;if(l.item){if(!String(l.text||'').trim())l.text=l.item;if(!l.cat)l.cat='مواد تشغيل';if(!l.place)l.place='داخل الورشة';}d.lineQ='';render();};
 fillSel();tWrap.append(tChips,ql,listSel);
 if(pt&&!refItems().some(it=>it.w===pt))tWrap.append(E('p','tagline','مفيش بنود تحت النوع «'+pt+'» في القائمة. اضغط «كل الأنواع» أو اكتب البند تحت.'));
 if(l.item&&!String(l.text||'').trim())s.append(B('البند اتعمل','primary',()=>{if(!free())return;l.text=l.item;render();},'check'));
 details.append(W.voiceRecorder(l));
 const f=E('textarea','entry');f.id='transcript';f.value=l.text;f.placeholder='وصف الشغل';f.setAttribute('aria-label','وصف الشغل في '+l.place);f.oninput=()=>{l.text=f.value;};details.append(f);if(Number.isInteger(l.keepAudio))details.append(W.voicePlay(d.j.id,l.keepAudio,'supervisor'));s.append(details);
 s.append(E('h3','line-subheading','صنف البند'));
 const cats=E('div','image-grid');data.cats.forEach((c,i)=>{if(c==='بند ورشة خارجية'&&l.place==='داخل الورشة')return;const b=B(c,'secondary '+(l.cat===c?'current':''),()=>{if(free()){l.cat=c;if((c==='قطع غيار'||c==='مواد تشغيل')&&!(Number(l.q)>0))l.q=1;notice('');render();}},['gear','bottle','wrench'][i]);b.setAttribute('aria-pressed',String(l.cat===c));cats.append(b);});s.append(cats);if(l.cat==='قطع غيار'||l.cat==='مواد تشغيل'){const qn=Number(l.q)>0?Number(l.q):1;if(!(Number(l.q)>0))l.q=1;const qw=E('div','qty-line'),ql=E('label','qty-label');ql.append(E('span','qty-title',l.cat==='قطع غيار'?'الكمية (عدد قطع الغيار)':'الكمية (عدد المواد)'));const step=E('div','qty-stepper');step.style.cssText='display:flex;align-items:center;gap:18px;justify-content:center;margin-top:6px';const minus=B('−','secondary',()=>{if(!free())return;l.q=Math.max(1,(Number(l.q)||1)-1);notice('');render();});const val=E('span','qty-value',String(qn));val.style.cssText='font-size:30px;font-weight:800;min-width:52px;text-align:center;line-height:1';const plus=B('+','secondary',()=>{if(!free())return;l.q=Math.min(12,(Number(l.q)||1)+1);notice('');render();});minus.setAttribute('aria-label','أنقص الكمية');plus.setAttribute('aria-label','زوّد الكمية');val.setAttribute('aria-live','polite');step.append(minus,val,plus);ql.append(step);qw.append(ql);s.append(qw);}
 if(l.cat==='قطع غيار'){s.append(E('h3','line-subheading','مصدر القطعة'));const sources=E('div','row');data.partSources.forEach(x=>sources.append(B(x,'secondary '+(l.source===x?'current':''),()=>{if(free()){l.source=x;render();}})));s.append(sources);}
 if(!actingTech())s.append(E('h3','line-subheading','الفني اللي اشتغل'),techPicker(d.tech,x=>{d.tech=x;}));const r=E('div','row');r.append(B('بند تاني','secondary',()=>{if(!free())return;if(!validLine(l))return notice('كمّل المكان والوصف والصنف قبل البند اللي بعده.',true);if(d.lines.length>=12)return notice('الحد 12 بند.',true);d.lines.push({cat:'',text:'',place:actingTech()?'داخل الورشة':'',q:1});d.lineIndex=d.lines.length-1;move('lines');},'plus'),B(actingTech()?'إرسال للمشرف':'رفع للإداريات','primary',finish,'check'));s.append(r);
 if(d.lines.length>1)s.append(B('امسح البند ده','secondary',()=>{if(free()){d.lines.splice(d.lineIndex,1);d.lineIndex=Math.max(0,Math.min(d.lineIndex,d.lines.length-1));render();}},'trash'));
}}

function pad(read,write,decimal){const p=E('div','pad'),n=E('div','odo-disp',read()||'–'),g=E('div','keypad');n.setAttribute('aria-live','polite');p.append(n,g);for(const ch of ['1','2','3','4','5','6','7','8','9',decimal?'.':'', '0','⌫']){if(!ch){g.append(E('div'));continue;}const b=B(ch,'key '+(ch==='⌫'?'del':''),()=>{if(busy||rec||W.voiceBusy?.())return;let v=read();if(ch==='⌫')v=v.slice(0,-1);else if(ch==='.') {if(!v.includes('.'))v=(v||'0')+'.';}else if(v.includes('.')?v.split('.')[1].length<2:v.length<7)v+=ch;write(v);n.textContent=v||'–';});if(ch==='⌫')b.setAttribute('aria-label','امسح رقم');g.append(b);}return p;}
const validOdo=()=>/^\d{1,7}$/.test(draft.odo);const num=x=>/^\d{1,7}(\.\d{1,2})?$/.test(x);const oilOn=()=>draft.works.includes('تغيير زيت');const validWork=()=>draft.works.length&&(!oilOn()||num(draft.oil)&&Number(draft.oil)>0&&Number(draft.oil)<=9999&&num(draft.oldOil)&&Number(draft.oldOil)<=9999&&(draft.filters||[]).length>0);const validLine=l=>!!l.cat&&!!l.place&&(l.cat!=='بند ورشة خارجية'||l.place==='ورشة خارجية')&&(l.cat!=='قطع غيار'||!!l.source)&&((l.cat!=='قطع غيار'&&l.cat!=='مواد تشغيل')||Number(l.q)>0)&&l.text.trim().length>=3&&(!l.spoken||!!l.audio||Number.isInteger(l.keepAudio));
function digits(t){const s=t.trim().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)<1776?1632:1776)));if(/^\d{1,7}$/.test(s))return s;if(/^\d(?:\s+\d){0,6}$/.test(s))return s.replace(/\s+/g,'');if(/^\d{1,3}(?:[,٬]\d{3}){1,2}$/.test(s))return s.replace(/[,٬]/g,'');const m={'صفر':'0','واحد':'1','اتنين':'2','اثنين':'2','تلاتة':'3','ثلاثة':'3','اربعة':'4','أربعة':'4','خمسة':'5','ستة':'6','سبعة':'7','تمانية':'8','ثمانية':'8','تسعة':'9'};const parts=s.split(/\s+/);return parts.length<=7&&parts.every(x=>Object.hasOwn(m,x))?parts.map(x=>m[x]).join(''):'';}
function focusKeyboard(){const t=$('#transcript');if(t){t.focus();t.scrollIntoView({block:'center'});}notice('دوس على المايك اللي في الكيبورد واتكلم، وبعدين دوس تم.');}
function speak(kind,line){if(busy)return;if(rec){try{rec.stop();}catch(_){}return;}const fallback=()=>{notice(kind==='odo'?'استخدم الأرقام تحت.':'جرب مايك كيبورد أندرويد جوه خانة الوصف، أو خلي المشرف يساعدك.',true);if(kind==='text')$('#transcript')?.focus();};if(!SR)return fallback();const box=draft;let r;try{r=new SR();}catch(_){return fallback();}rec=r;recordTarget=kind;r.lang='ar-EG';r.continuous=false;r.interimResults=false;r.onstart=()=>{notice(kind==='odo'?'قول العداد رقم رقم.':'اتكلم دلوقتي…');$('#mic')?.classList.add('rec');};r.onresult=e=>{if(draft!==box)return;const text=e.results[0][0].transcript.trim();if(kind==='odo'){const s=digits(text);if(!s){notice('مفهمتش الرقم. قوله رقم رقم أو استخدم اللوحة.',true);return;}draft.odo=s;render();notice('راجع الرقم الظاهر وبعدين دوس التالي.');}else{line.spoken=true;line.text=(line.text+' '+text).trim();$('#transcript').value=line.text;notice('الوصف اتلقط ✓');}};r.onerror=fallback;r.onend=()=>{rec=null;recordTarget=null;$('#mic')?.classList.remove('rec');};try{r.start();}catch(_){rec=null;fallback();}}
W.voiceCtx=()=>draft?{job:draft.j.id,index:draft.lineIndex,token:draft.token,role:darRole()}:null;
async function finish(){if(rec||busy||W.voiceBusy?.())return;if(!validOdo())return notice('اكتب عداد العربية بالأرقام.',true);if(!validWork())return notice('اختار الأعمال اللي اتعملت.',true);if(!draft.tech)return notice('اختار الفني اللي اشتغل.',true);const badLine=(draft.lines||[]).findIndex(l=>!validLine(l));if(badLine>=0){const l=draft.lines[badLine];let why='';if(!l.cat)why='اختار صنف البند';else if(!l.place)why='اختار مكان التنفيذ';else if(l.cat==='بند ورشة خارجية'&&l.place!=='ورشة خارجية')why='البند ده ورشة خارجية، اختار «ورشة خارجية» في المكان';else if(l.cat==='قطع غيار'&&!l.source)why='اختار مصدر القطعة';else if((l.cat==='قطع غيار'||l.cat==='مواد تشغيل')&&!(Number(l.q)>0))why='حدد الكمية';else if(String(l.text||'').trim().length<3)why='اكتب وصف البند';else why='سجّل صوت البند أو امسح التسجيل';draft.lineIndex=badLine;render();return notice('البند '+(badLine+1)+': '+why+'.',true);}const d=draft;busy=true;notice('جاري الحفظ…');try{await rpc('apiFinish',W.credential(darRole()),d.j.id,{tech:d.tech,fromReview:d.fromReview,revision:d.j.revision,token:d.token,odo:d.odo,oil:d.oil,oldOil:d.oldOil,filter:(d.filters||[]).join(' • '),works:d.works,lines:d.lines});draft=null;busy=false;render();await load();notice(actingTech()?'اترسل للمشرف للمراجعة ✓':'اتسجل وبقى عند الإداريات ✓');}catch(e){if(String(e.message).includes('LOGIN_REQUIRED')){busy=false;W.promptSign(darRole(),()=>finish(),true);return;}notice((e.message||'الحفظ ما اتأكدش')+' — البيانات لسه على الشاشة. دوس خلصت تاني.',true);}finally{busy=false;}}
})();
/* ---- UI sounds (build 67) -------------------------------------------------
   Short, quiet tones for taps, navigation, opening a request, saving and
   completing an action. On from the first touch; one mute control, remembered
   on the device. The new-request alert keeps its own sound and is not affected.
--------------------------------------------------------------------------- */
(function(){
  var KEY='dar-workshop-uimute';
  var muted=false;try{muted=localStorage.getItem(KEY)==='1';}catch(_){}
  var ctx=null;
  function ac(){
    if(ctx)return ctx;
    try{ctx=new (window.AudioContext||window.webkitAudioContext)();}catch(_){ctx=null;}
    return ctx;
  }
  function tone(c,f,dur,type,gain,at,slide){
    var t0=c.currentTime+at;
    var o=c.createOscillator(),g=c.createGain();
    o.type=type||'sine';o.frequency.setValueAtTime(f,t0);
    if(slide)o.frequency.exponentialRampToValueAtTime(slide,t0+dur);
    g.gain.setValueAtTime(0.0001,t0);
    g.gain.exponentialRampToValueAtTime(gain,t0+0.012);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    o.connect(g);g.connect(c.destination);
    o.start(t0);o.stop(t0+dur+0.03);
  }
  var S={
    tap:  [[880,0.045,'sine',0.030,0]],
    nav:  [[620,0.055,'sine',0.026,0],[520,0.070,'sine',0.022,0.055]],
    open: [[330,0.090,'sine',0.038,0],[247,0.120,'sine',0.030,0.070]],
    save: [[700,0.055,'triangle',0.030,0],[1050,0.075,'triangle',0.026,0.060]],
    done: [[523,0.095,'sine',0.034,0],[784,0.160,'sine',0.030,0.100]]
  };
  function play(name){
    if(muted)return;
    var c=ac();if(!c)return;
    if(c.state==='suspended'){try{c.resume();}catch(_){}}
    (S[name]||S.tap).forEach(function(x){try{tone(c,x[0],x[1],x[2],x[3],x[4],x[5]);}catch(_){}});
  }
  window.W=window.W||{};
  window.W.uiSound={play:play,get muted(){return muted;}};
  function paint(){
    var b=document.getElementById('ui-mute');if(!b)return;
    b.textContent=muted?'🔇':'🔊';
    b.setAttribute('aria-pressed',String(muted));
    b.setAttribute('aria-label',muted?'الصوت مكتوم':'الصوت شغال');
    b.title=muted?'الصوت مكتوم':'الصوت شغال';
  }
  function mount(){
    var tools=document.querySelector('.head-tools');
    if(!tools||document.getElementById('ui-mute'))return;
    var b=document.createElement('button');
    b.id='ui-mute';b.type='button';
    b.style.cssText='font-size:15px;line-height:1;min-width:34px';
    b.onclick=function(e){
      e.stopPropagation();
      muted=!muted;
      try{localStorage.setItem(KEY,muted?'1':'0');}catch(_){}
      paint();
      if(!muted)play('tap');
    };
    tools.insertBefore(b,tools.firstChild);
    paint();
  }
  mount();
  document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('button'):null;
    if(!t||t.id==='ui-mute')return;
    var txt=(t.textContent||'').replace(/\s+/g,' ').trim();
    if(/^(قفل الطلب|رفع للإداريات|اتمسح|اترفض|حذف الطلب)/.test(txt))play('done');
    else if(/^(سجّل|احفظ|حفظ|استلمت العربية|ابدأ الشغل|دخول|التالي|تسجيل)/.test(txt))play('save');
    else if((t.closest&&t.closest('#tabbar'))||/^(رجوع|المشرف|مكتب الصيانة)$/.test(txt))play('nav');
    else if(/^[A-Za-z]{1,3}\d{2,4}/.test(txt)||(/·/.test(txt)&&/جديدة|مستلمة|شغالة|مرفوعة/.test(txt)))play('open');
    else play('tap');
  },true);
})();

/* ---- app icon badge (build 68): the number of requests still «جديدة» ---- */
(function(){
  function sync(){
    try{
      if(!navigator||!('setAppBadge' in navigator))return;
      var t=(document.body&&document.body.innerText)||'';
      var m=t.match(/([0-9٠-٩]+)\s*جديدة/);
      var n=0;
      if(m){var s=m[1].replace(/[٠-٩]/g,function(d){return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d));});n=parseInt(s,10)||0;}
      if(n>0)navigator.setAppBadge(n);else navigator.clearAppBadge();
    }catch(_){}
  }
  window.addEventListener('load',sync);
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')sync();});
  setInterval(sync,15000);
})();
