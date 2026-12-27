'use strict';
// Preferências do site
const $=(s,root=document)=>root.querySelector(s),$$=(s,root=document)=>Array.from(root.querySelectorAll(s));
function read(k,fallback){try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
function pref(k,fallback){try{return localStorage.getItem(k)||fallback}catch{return fallback}}
function setPref(k,v){try{localStorage.setItem(k,v)}catch{}}
const q=new URLSearchParams(location.search),page=document.body.dataset.page;
let lang=pref('id-language','pt')==='en'?'en':'pt';
let profile=read('id-profile',null);
if(!profile||!PLANS.some(p=>p.id===profile.plan)||!UNITS.some(u=>u.id===profile.unit))profile=null;
let records=read('id-bookings',[]);if(!Array.isArray(records))records=[];
let favorites=read('id-favorites',[]);if(!Array.isArray(favorites))favorites=[];
const L=(pt,en)=>lang==='en'?en:pt;
const tr=o=>L(o.pt,o.en);
const money=n=>Number(n).toLocaleString(lang==='en'?'en-US':'pt-BR',{style:'currency',currency:'BRL'});
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const activity=id=>ACTIVITIES.find(a=>a.id===id),unit=id=>UNITS.find(u=>u.id===id),plan=id=>PLANS.find(p=>p.id===id),trainer=id=>TRAINERS.find(t=>t.id===id);
const photo=(id,alt)=>'<img src="assets/images/'+esc(id)+'.jpg" alt="'+esc(alt)+'" loading="lazy">';
const field=(pt,en,html)=>'<label class="field">'+L(pt,en)+html+'</label>';
const dateStr=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const day=(d,n)=>{const copy=new Date(d);copy.setDate(copy.getDate()+n);return copy};
const pretty=s=>new Date(s+'T12:00:00').toLocaleDateString(lang==='en'?'en-GB':'pt-BR',{weekday:'short',day:'2-digit',month:'short'});
const empty=(pt,en)=>'<div class="empty"><h3>'+L(pt,en)+'</h3><p>'+L('Explore a grade de horários para encontrar aulas.','Explore the schedule to find classes.')+'</p><a class="btn ghost" href="horarios.html">'+L('Ver horários','View schedule')+'</a></div>';
let toastTimer;
function toast(message){let t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),3000)}
function modal(html){$('#modal-body').innerHTML=html;const m=$('#modal');if(!m.open)m.showModal();$('.modal-close').focus()}
$('.modal-close').addEventListener('click',()=>$('#modal').close());
$('#modal').addEventListener('click',e=>{if(e.target===$('#modal'))$('#modal').close()});
function translate(){
 document.documentElement.lang=lang==='en'?'en':'pt-BR';
 document.title=(lang==='en'?document.body.dataset.titleEn:document.body.dataset.titlePt)+' | IRON DISTRICT';
 $$('[data-pt][data-en]').forEach(el=>el.textContent=lang==='en'?el.dataset.en:el.dataset.pt);
 $$('[data-placeholder-pt]').forEach(el=>el.placeholder=lang==='en'?el.dataset.placeholderEn:el.dataset.placeholderPt);
 $('#language').textContent=lang==='en'?'PT':'EN';
}
$('#language').onclick=()=>{captureSchedule();captureEnroll();lang=lang==='en'?'pt':'en';setPref('id-language',lang);translate();render()};
function theme(){const btn=$('#theme');let dark=document.documentElement.dataset.theme==='dark';btn.textContent=dark?'☀':'◐';btn.setAttribute('aria-pressed',String(dark))}
theme();$('#theme').onclick=()=>{document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';setPref('id-theme',document.documentElement.dataset.theme);theme()};
$('#menu').onclick=()=>{const open=$('#nav').classList.toggle('open');$('#menu').setAttribute('aria-expanded',String(open));$('#menu').textContent=open?'×':'☰'};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('open'))$('#menu').click()});
document.addEventListener('click',e=>{if(!e.target.closest('.more'))$$('.more[open]').forEach(el=>el.open=false)});
try{if(!sessionStorage.getItem('id-load')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){sessionStorage.setItem('id-load','1');$('#loader').hidden=false;setTimeout(()=>$('#loader').hidden=true,450)}}catch{}
const observer='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.04}):null;
function animate(){if(!observer||matchMedia('(prefers-reduced-motion: reduce)').matches)return;$$('.activity-card,.plan-card,.visual-card,.section-head').forEach(el=>{if(!el.classList.contains('reveal')){el.classList.add('reveal');observer.observe(el)}})}
// Catálogo de modalidades
function activityCard(a){
 const isFav=favorites.includes(a.id);
 return '<article class="activity-card"><div class="activity-photo">'+photo(a.id,tr(a))+'<span class="badge">'+L(a.type==='open'?'Área supervisionada':'Aula coletiva',a.type==='open'?'Supervised area':'Group class')+'</span><button class="fav '+(isFav?'active':'')+'" data-fav="'+a.id+'" aria-pressed="'+isFav+'" aria-label="'+L(isFav?'Remover favorito':'Salvar favorito',isFav?'Remove favorite':'Save favorite')+'">'+(isFav?'♥':'♡')+'</button></div><div class="activity-content"><h3>'+tr(a)+'</h3><p>'+L(a.descPt,a.descEn)+'</p><p class="small">'+trainer(a.trainer).name+'</p><div class="activity-actions"><a class="btn ghost" href="'+(a.type==='open'?'unidades.html':'horarios.html?activity='+a.id)+'">'+L(a.type==='open'?'Ver unidades':'Ver horários',a.type==='open'?'View locations':'View schedule')+' ↗</a></div></div></article>';
}
function renderActivities(){
 const featured=$('#featured-activities');if(featured)featured.innerHTML=['strength','bike','pilates'].map(id=>activityCard(activity(id))).join('');
 const el=$('#activity-list');if(!el)return;
 let search=$('#activity-search').value.toLowerCase().trim(),type=$('#activity-type').value;
 let as=ACTIVITIES.filter(a=>(a.pt+' '+a.en).toLowerCase().includes(search)&&(type==='all'||a.type===type));
 el.innerHTML=as.length?as.map(activityCard).join(''):empty('Nenhuma modalidade encontrada','No classes found');
}
if($('#activity-search')){$('#activity-search').oninput=()=>{renderActivities();animate()};$('#activity-type').onchange=()=>{renderActivities();animate()}}
// Planos e benefícios
function renderPlans(){
 const el=$('#plan-cards');
 if(el)el.innerHTML=PLANS.map(p=>'<article class="plan-card '+(p.id==='district'?'highlight':'')+'"><h3>'+p.name+'</h3><p class="muted">'+L(p.pt,p.en)+'</p><div class="price">'+money(p.price)+' <small>/ '+L('mês','month')+'</small></div><ul>'+BENEFITS.filter(b=>b.min<=p.level).map(b=>'<li>'+tr(b)+'</li>').join('')+'</ul><a class="btn '+(p.id==='district'?'primary':'ghost')+'" href="matricula.html?plan='+p.id+'">'+L('Simular matrícula','Simulate enrollment')+' ↗</a></article>').join('');
 const cmp=$('#plan-compare');
 if(cmp)cmp.innerHTML='<table><thead><tr><th>'+L('Benefícios','Benefits')+'</th>'+PLANS.map(p=>'<th>'+p.name+'</th>').join('')+'</tr></thead><tbody>'+BENEFITS.map(b=>'<tr><th>'+tr(b)+'</th>'+PLANS.map(p=>'<td>'+L(p.level>=b.min?'Incluído':'—',p.level>=b.min?'Included':'—')+'</td>').join('')+'</tr>').join('')+'<tr><th>'+L('Mensalidade fictícia','Fictional monthly rate')+'</th>'+PLANS.map(p=>'<td><strong>'+money(p.price)+'</strong></td>').join('')+'</tr></tbody></table>';
}
function renderTrainers(){const el=$('#trainers');if(el)el.innerHTML=TRAINERS.map(t=>'<article class="visual-card">'+photo(t.id,t.name)+'<div><h3>'+t.name+'</h3><p>'+L(t.pt,t.en)+'</p><p class="small">'+L('Professor fictício','Fictional instructor')+'</p><a class="link" href="'+(t.activity==='strength'?'unidades.html':'horarios.html?activity='+t.activity)+'">'+L(t.activity==='strength'?'Ver unidades':'Ver agenda',t.activity==='strength'?'View locations':'View schedule')+' ↗</a></div></article>').join('')}
function renderUnits(){const el=$('#units');if(el)el.innerHTML=UNITS.map(u=>'<article class="visual-card">'+photo(u.id,'Iron District '+u.name)+'<div><h3>'+u.name+'</h3><p>'+u.size.toLocaleString(lang==='en'?'en-US':'pt-BR')+' m² · '+L('Unidade fictícia','Fictional location')+'</p><p>'+L(u.pt,u.en)+'</p><p>'+u.activities.map(id=>tr(activity(id))).join(' · ')+'</p><a class="link" href="horarios.html?unit='+u.id+'">'+L('Ver horários','View schedule')+' ↗</a></div></article>').join('')}
// Galeria
let galleryFilter='all';
function renderGallery(){let el=$('#gallery');if(!el)return;
 const fs=[['all','Todas','All'],['spaces','Estrutura','Facilities'],['activities','Modalidades','Classes'],['units','Unidades','Locations']];
 $('#gallery-tabs').innerHTML=fs.map(([id,pt,en])=>'<button class="'+(galleryFilter===id?'active':'')+'" data-gallery="'+id+'" aria-pressed="'+(galleryFilter===id)+'">'+L(pt,en)+'</button>').join('');
 el.innerHTML=GALLERY.filter(g=>galleryFilter==='all'||g[1]===galleryFilter).map(([id,cat,pt,en])=>'<button class="gallery-tile" data-img="'+id+'" data-caption="'+esc(L(pt,en))+'">'+photo(id,L(pt,en))+'<span>'+esc(L(pt,en))+'</span></button>').join('');
 $$('[data-gallery]').forEach(b=>b.onclick=()=>{galleryFilter=b.dataset.gallery;renderGallery();$('[data-gallery="'+galleryFilter+'"]').focus()});
}
// Grade semanal, disponibilidade e regras de agendamento
let weekOffset=0;
const weekStart=(offset=0)=>{let d=new Date();d.setHours(12,0,0,0);return day(d,-((d.getDay()+6)%7)+7*offset+([0,6].includes(d.getDay())?7:0))};
function slots(offset=0){
 let start=weekStart(offset),out=[];
 UNITS.forEach((u,ui)=>GRID.forEach(([time,days],ri)=>days.forEach((aid,di)=>{
  if(!u.activities.includes(aid))return;
  let date=dateStr(day(start,di)),a=activity(aid),id=[u.id,date,time,aid].join('|');
  let cap=aid==='pilates'?8:aid==='bike'?16:20,base=2+((ui+ri+di*2)%5);
  out.push({id,unit:u.id,date,time,activity:aid,capacity:cap,base,trainer:a.trainer});
 })));
 return out.sort((a,b)=>(a.date+a.time+a.unit).localeCompare(b.date+b.time+b.unit));
}
const slotLookup=id=>[...slots(0),...slots(1),...slots(2),...slots(3)].find(s=>s.id===id);
const nowPast=s=>new Date(s.date+'T'+s.time+':00')<new Date();
const isBooked=id=>records.some(r=>r.id===id&&['booked','attended'].includes(r.status));
const seats=s=>Math.max(0,s.capacity-s.base-records.filter(r=>r.id===s.id&&['booked','attended'].includes(r.status)).length);
function eligibility(s){
 if(!profile||!profile.active)return {ok:false,msg:L('Entre como aluno demo para agendar.','Enter as demo member to book.')};
 let p=plan(profile.plan);
 if(p.level<1)return {ok:false,msg:L('O plano Essential não inclui aulas coletivas.','Essential does not include group classes.')};
 if(s.activity==='pilates'&&p.level<2)return {ok:false,msg:L('Pilates está incluído no plano Black.','Pilates is included in Black.')};
 if(nowPast(s))return {ok:false,msg:L('Esta aula já passou.','This class has passed.')};
 if(isBooked(s.id))return {ok:false,msg:L('Esta aula já foi agendada.','This class is already booked.')};
 if(records.some(r=>r.status==='booked'&&r.date===s.date&&r.time===s.time))return {ok:false,msg:L('Você já tem uma aula neste horário.','You already have a class at this time.')};
 if(seats(s)<1)return {ok:false,msg:L('Não há vagas disponíveis.','No places available.')};
 return {ok:true,msg:''}
}
let scheduleState={unit:unit(q.get('unit'))?q.get('unit'):(profile?.unit||'pinheiros'),activity:activity(q.get('activity'))&&q.get('activity')!=='strength'?q.get('activity'):'all',day:'all',time:'all'};
function captureSchedule(){if(!$('#schedule-unit'))return;for(const k of ['unit','activity','day','time'])scheduleState[k]=$('#schedule-'+k).value}
const options=(arr,val)=>arr.map(([id,txt])=>'<option value="'+esc(id)+'" '+(id===val?'selected':'')+'>'+esc(txt)+'</option>').join('');
function scheduleCard(s){
 const a=activity(s.activity),u=unit(s.unit),p=nowPast(s),booked=isBooked(s.id);
 return '<article class="schedule-card"><div class="schedule-time">'+s.time+'</div><h3>'+tr(a)+'</h3><div class="schedule-meta">'+pretty(s.date)+' · '+u.name+'</div><p class="schedule-meta">'+trainer(s.trainer).name+'</p><span class="badge">'+seats(s)+' / '+s.capacity+' '+L('vagas disponíveis','places available')+'</span><button class="btn '+(booked||p?'ghost':'primary')+'" data-book="'+esc(s.id)+'" '+(booked||p||!seats(s)?'disabled':'')+'>'+L(booked?'Agendada':p?'Encerrada':'Agendar (demo)',booked?'Booked':p?'Ended':'Book (demo)')+'</button></article>'
}
function renderSchedule(){
 const el=$('#schedule-root');if(!el)return;
 let first=weekStart(weekOffset), all=L('Todos','All');
 el.innerHTML='<div class="schedule-head"><div><h2>'+L('GRADE SEMANAL','WEEKLY SCHEDULE')+'</h2><p class="muted">'+pretty(dateStr(first))+' — '+pretty(dateStr(day(first,4)))+'</p></div><div><button class="btn ghost" id="prev-week" '+(weekOffset<=0?'disabled':'')+' aria-label="'+L('Semana anterior','Previous week')+'">←</button> <button class="btn ghost" id="next-week" '+(weekOffset>=3?'disabled':'')+' aria-label="'+L('Próxima semana','Next week')+'">→</button></div></div><div class="controls schedule-controls">'+field('Unidade','Location','<select id="schedule-unit">'+options([['all',L('Todas','All')],...UNITS.map(u=>[u.id,u.name])],scheduleState.unit)+'</select>')+field('Modalidade','Class','<select id="schedule-activity">'+options([['all',all],...ACTIVITIES.filter(a=>a.type==='studio').map(a=>[a.id,tr(a)])],scheduleState.activity)+'</select>')+field('Dia','Day','<select id="schedule-day">'+options([['all',all],...Array.from({length:5},(_,i)=>[String(i),pretty(dateStr(day(first,i)))])],scheduleState.day)+'</select>')+field('Horário','Time','<select id="schedule-time">'+options([['all',all],...GRID.map(r=>[r[0],r[0]])],scheduleState.time)+'</select>')+'</div><p class="notice" style="margin-bottom:18px">'+L('Vagas e instrutores são fictícios. Os agendamentos ficam apenas neste navegador.','Places and instructors are fictional. Bookings are stored only in this browser.')+'</p><div id="schedule-list" class="schedule-grid"></div>';
 const cal=document.createElement('div');cal.className='week-calendar';cal.setAttribute('aria-label',L('Selecionar dia da semana','Select day of week'));
 cal.innerHTML='<button data-weekday="all" class="'+(scheduleState.day==='all'?'selected':'')+'">'+L('Semana','Week')+'</button>'+Array.from({length:5},(_,i)=>{let d=day(first,i);return '<button data-weekday="'+i+'" aria-pressed="'+(scheduleState.day===String(i))+'" class="'+(scheduleState.day===String(i)?'selected':'')+'"><small>'+d.toLocaleDateString(lang==='en'?'en-GB':'pt-BR',{weekday:'short'})+'</small><strong>'+d.getDate()+'</strong></button>'}).join('');
 el.insertBefore(cal,$('#schedule-list'));
 $$('[data-weekday]',cal).forEach(b=>b.onclick=()=>{scheduleState.day=b.dataset.weekday;renderSchedule();$('[data-weekday="'+scheduleState.day+'"]')?.focus()});
 $('#prev-week').onclick=()=>{captureSchedule();weekOffset=Math.max(0,weekOffset-1);renderSchedule()};
 $('#next-week').onclick=()=>{captureSchedule();weekOffset=Math.min(3,weekOffset+1);renderSchedule()};
 for(const k of ['unit','activity','day','time'])$('#schedule-'+k).onchange=()=>{captureSchedule();renderSchedule();$('#schedule-'+k)?.focus()};
 renderSlots();
}
function renderSlots(){
 const el=$('#schedule-list');if(!el)return;
 let first=weekStart(weekOffset);
 let list=slots(weekOffset).filter(s=>(scheduleState.unit==='all'||s.unit===scheduleState.unit)&&(scheduleState.activity==='all'||s.activity===scheduleState.activity)&&(scheduleState.day==='all'||s.date===dateStr(day(first,+scheduleState.day)))&&(scheduleState.time==='all'||s.time===scheduleState.time));
 el.innerHTML=list.length?list.map(scheduleCard).join(''):'<div class="empty"><h3>'+L('Nenhuma aula neste filtro','No classes match these filters')+'</h3><button class="btn ghost" id="clear-schedule">'+L('Limpar filtros','Clear filters')+'</button></div>';
 if($('#clear-schedule'))$('#clear-schedule').onclick=()=>{scheduleState={unit:'all',activity:'all',day:'all',time:'all'};renderSchedule()};
}
// Perfil de demonstração, matrícula e painel
const demoDefault=()=>({active:true,plan:'district',unit:'pinheiros'});
function login(){
 profile=profile?{...profile,active:true}:demoDefault();
 if(!save('id-profile',profile)){toast(L('O armazenamento local está indisponível.','Local storage is unavailable.'));return}
 location.href='aluno.html'
}
if($('#demo-login'))$('#demo-login').onclick=login;
let enroll={plan:plan(q.get('plan'))?q.get('plan'):'district',unit:profile?.unit||'pinheiros'};
function captureEnroll(){const f=$('#enroll-form');if(f){enroll.plan=$('[name=plan]',f).value;enroll.unit=$('[name=unit]',f).value}}
function renderEnroll(){
 const el=$('#enrollment');if(!el)return;
 el.innerHTML='<div class="enroll-grid"><form class="panel stack" id="enroll-form"><h2>'+L('SIMULAR MATRÍCULA','SIMULATE ENROLLMENT')+'</h2>'+field('Plano','Membership','<select name="plan">'+options(PLANS.map(p=>[p.id,p.name]),enroll.plan)+'</select>')+field('Unidade principal','Main location','<select name="unit">'+options(UNITS.map(u=>[u.id,u.name]),enroll.unit)+'</select>')+'<div class="notice">'+L('O perfil Aluno Demo será criado localmente. Não solicitamos nome, e-mail, documentos, senha ou pagamento.','The Demo Member profile is created locally. No name, email, documents, password or payment is requested.')+'</div><label class="check-row"><input type="checkbox" required name="confirm">'+L('Entendo que esta matrícula é fictícia.','I understand this is a fictional enrollment.')+'</label><button class="btn primary">'+L('Concluir matrícula demonstrativa','Complete sample enrollment')+'</button></form><aside id="enroll-summary" class="panel"></aside></div>';
 const f=$('#enroll-form');f.onchange=()=>{captureEnroll();renderEnrollSummary()};
 f.onsubmit=e=>{e.preventDefault();captureEnroll();let newProfile={active:true,plan:enroll.plan,unit:enroll.unit};
 if(!save('id-profile',newProfile)){toast(L('Não foi possível salvar o perfil localmente.','Could not save profile locally.'));return}
 profile=newProfile;location.href='aluno.html'};
 renderEnrollSummary();
}
function renderEnrollSummary(){
 const p=plan(enroll.plan),u=unit(enroll.unit);if(!p||!u)return;
 $('#enroll-summary').innerHTML='<h2>'+L('RESUMO','SUMMARY')+'</h2><div class="summary-line"><span>'+L('Plano','Membership')+'</span><strong>'+p.name+'</strong></div><div class="summary-line"><span>'+L('Unidade','Location')+'</span><strong>'+u.name+'</strong></div><div class="summary-line"><span>'+L('Mensalidade fictícia','Fictional monthly rate')+'</span><strong>'+money(p.price)+'</strong></div><p class="notice" style="margin-top:14px">'+L('Nenhuma cobrança será realizada.','No actual charges will be made.')+'</p>'
}
function sidebar(active){return '<aside class="sidebar"><a class="brand" href="index.html">IRON<span class="brand-red">DISTRICT</span></a><p class="member-name">'+L('Aluno Demo','Demo Member')+' · '+plan(profile.plan).name+'</p><a class="'+(active==='dashboard'?'active':'')+'" href="aluno.html">'+L('Visão geral','Overview')+'</a><a class="'+(active==='bookings'?'active':'')+'" href="agendamentos.html">'+L('Meus agendamentos','My bookings')+'</a><a href="horarios.html">'+L('Grade de aulas','Class schedule')+'</a><a href="modalidades.html">'+L('Modalidades','Classes')+'</a><a href="matricula.html">'+L('Alterar plano','Change membership')+'</a><button id="logout">'+L('Sair do perfil demo','Sign out of demo')+'</button></aside>'}
function loginGate(){return '<div class="panel"><h2>'+L('ACESSO DEMONSTRATIVO','DEMO ACCESS')+'</h2><p style="margin:12px 0">'+L('Entre com o perfil fictício para explorar os recursos do aluno.','Enter with a fictional profile to explore member features.')+'</p><a class="btn primary" href="login.html">'+L('Acessar área do aluno','Open member area')+'</a></div>'}
function recordCard(r,controls=true){
 const a=activity(r.activity),u=unit(r.unit);if(!a||!u)return '';
 const status=r.status==='cancelled'?L('Cancelada','Cancelled'):r.status==='attended'?L('Presença simulada','Sample attendance'):L('Agendada','Booked');
 return '<div class="record"><div class="record-info"><strong>'+tr(a)+'</strong><p>'+pretty(r.date)+' · '+esc(r.time)+' · '+u.name+'</p><span class="small '+(r.status==='cancelled'?'cancelled':'positive')+'">'+status+'</span></div>'+(controls&&r.status==='booked'?'<button class="btn ghost" data-cancel="'+esc(r.id)+'">'+L('Cancelar','Cancel')+'</button><button class="btn ghost" data-attend="'+esc(r.id)+'">'+L('Simular presença','Simulate attendance')+'</button>':'')+'</div>'
}
function renderDashboard(){
 const el=$('#dashboard');if(!el)return;if(!profile?.active){el.innerHTML=loginGate();return}
 const booked=records.filter(r=>r.status==='booked'),recent=records.filter(r=>r.status==='attended');const favs=ACTIVITIES.filter(a=>favorites.includes(a.id));
 el.innerHTML='<div class="dashboard-layout">'+sidebar('dashboard')+'<div><div class="dash-head"><div><p class="eyebrow">'+L('ÁREA DO ALUNO','MEMBER AREA')+'</p><h1>'+L('OLÁ, ALUNO DEMO.','HELLO, DEMO MEMBER.')+'</h1><p>'+L('Organize os agendamentos fictícios e explore as modalidades.','Manage fictional bookings and explore classes.')+'</p></div><a class="btn primary" href="horarios.html">'+L('Agendar uma aula','Book a class')+' ↗</a></div><div class="metric-grid"><div class="metric"><span>'+L('Agendamentos','Bookings')+'</span><strong>'+booked.length+'</strong></div><div class="metric"><span>'+L('Presenças simuladas','Sample attendance')+'</span><strong>'+recent.length+'</strong></div><div class="metric"><span>'+L('Plano','Membership')+'</span><strong>'+plan(profile.plan).name+'</strong></div></div><section class="dash-section panel"><h2>'+L('PRÓXIMAS AULAS','UPCOMING CLASSES')+'</h2>'+(booked.length?booked.slice().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,5).map(r=>recordCard(r)).join(''):empty('Nenhuma aula agendada','No classes booked'))+'</section><section class="dash-section panel"><h2>'+L('FAVORITOS','FAVORITES')+'</h2>'+(favs.length?favs.map(a=>'<div class="record"><div class="record-info"><strong>'+tr(a)+'</strong></div><a class="btn ghost" href="'+(a.type==='open'?'unidades.html':'horarios.html?activity='+a.id)+'">'+L(a.type==='open'?'Unidades':'Horários',a.type==='open'?'Locations':'Schedule')+'</a><button class="btn ghost" data-fav="'+a.id+'">'+L('Remover','Remove')+'</button></div>').join(''):'<p>'+L('Salve modalidades no catálogo para acessá-las aqui.','Save classes in the catalogue to access them here.')+'</p>')+'</section><section class="dash-section panel"><h2>'+L('NOTIFICAÇÕES','NOTIFICATIONS')+'</h2><p class="notice">'+L('Ambiente de demonstração. As suas escolhas são armazenadas apenas neste navegador.','Demo environment. Your selections are stored only in this browser.')+'</p><p class="notice" style="margin-top:10px">'+L('Plano ativo: ','Active membership: ')+plan(profile.plan).name+' · '+unit(profile.unit).name+'</p></section></div></div>';
 bindLogout();
}
function renderBookings(){
 const el=$('#bookings');if(!el)return;if(!profile?.active){el.innerHTML=loginGate();return}
 el.innerHTML='<div class="dashboard-layout">'+sidebar('bookings')+'<div><div class="dash-head"><div><h1>'+L('MEUS AGENDAMENTOS','MY BOOKINGS')+'</h1><p>'+L('Consulte, cancele ou simule a presença nas aulas.','View, cancel or simulate attendance for classes.')+'</p></div><a class="btn primary" href="horarios.html">'+L('Ver grade','View schedule')+' ↗</a></div><section class="panel dash-section"><h2>'+L('AGENDADAS','BOOKED')+'</h2>'+(records.filter(r=>r.status==='booked').length?records.filter(r=>r.status==='booked').map(r=>recordCard(r)).join(''):empty('Nenhum agendamento','No bookings'))+'</section><section class="panel"><h2>'+L('HISTÓRICO','HISTORY')+'</h2>'+(records.filter(r=>r.status!=='booked').length?records.filter(r=>r.status!=='booked').slice().reverse().map(r=>recordCard(r,false)).join(''):'<p class="muted">'+L('Nenhum histórico ainda.','No history yet.')+'</p>')+'</section></div></div>';bindLogout()
}
function bindLogout(){if($('#logout'))$('#logout').onclick=()=>{profile={...profile,active:false};save('id-profile',profile);location.href='login.html'}}
function requestBooking(id){
 const s=slotLookup(id);if(!s){toast(L('Aula não encontrada.','Class not found.'));return}
 const check=eligibility(s);
 if(!check.ok){modal('<h2>'+L('AGENDAMENTO DEMONSTRATIVO','DEMO BOOKING')+'</h2><p>'+esc(check.msg)+'</p><br>'+(!profile?.active?'<a class="btn primary" href="login.html">'+L('Entrar no perfil demo','Enter demo profile')+'</a>':check.msg.includes('Essential')||check.msg.includes('Black')?'<a class="btn primary" href="matricula.html">'+L('Comparar planos de demonstração','Compare demo memberships')+'</a>':''));return}
 modal('<h2>'+L('CONFIRMAR AULA','CONFIRM CLASS')+'</h2><p>'+tr(activity(s.activity))+' · '+unit(s.unit).name+' · '+pretty(s.date)+' '+s.time+'</p><p class="notice" style="margin:15px 0">'+L('A confirmação é apenas uma simulação local.','Confirmation is only a local simulation.')+'</p><button class="btn primary" id="confirm-book">'+L('Confirmar agendamento','Confirm booking')+'</button>');
 $('#confirm-book').onclick=()=>{
  const again=eligibility(s);if(!again.ok){toast(again.msg);return}
  records.push({id:s.id,activity:s.activity,unit:s.unit,date:s.date,time:s.time,status:'booked'});
  if(!save('id-bookings',records)){records.pop();toast(L('Falha ao salvar o agendamento.','Could not save booking.'));return}
  $('#modal').close();render();toast(L('Agendamento simulado com sucesso!','Sample booking completed!'))
 }
}
// Ações das páginas
document.addEventListener('click',e=>{
 const f=e.target.closest('[data-fav]');
 if(f){const id=f.dataset.fav;if(!activity(id))return;let had=favorites.includes(id);favorites=had?favorites.filter(x=>x!==id):[...favorites,id];save('id-favorites',favorites);render();toast(L(had?'Favorito removido':'Modalidade salva',had?'Favorite removed':'Class saved'));$('[data-fav="'+id+'"]')?.focus();return}
 const img=e.target.closest('[data-img]');if(img&&GALLERY.some(g=>g[0]===img.dataset.img)){modal(photo(img.dataset.img,img.dataset.caption)+'<p>'+esc(img.dataset.caption)+'</p>');return}
 const book=e.target.closest('[data-book]');if(book){requestBooking(book.dataset.book);return}
 const cancel=e.target.closest('[data-cancel]'),attend=e.target.closest('[data-attend]');
 if(cancel||attend){let btn=cancel||attend,id=cancel?btn.dataset.cancel:btn.dataset.attend,r=records.find(x=>x.id===id&&x.status==='booked');if(!profile?.active||!r)return;
 modal('<h2>'+L(cancel?'CANCELAR AULA?':'SIMULAR PRESENÇA?',cancel?'CANCEL CLASS?':'SIMULATE ATTENDANCE?')+'</h2><p>'+L('Esta ação altera apenas o histórico fictício.','This only updates the fictional history.')+'</p><br><button class="btn primary" id="record-confirm">'+L('Confirmar','Confirm')+'</button>');
 $('#record-confirm').onclick=()=>{r.status=cancel?'cancelled':'attended';save('id-bookings',records);$('#modal').close();render();toast(L('Histórico atualizado.','History updated.'))};
 }
});
if($('#contact-form'))$('#contact-form').onsubmit=e=>{e.preventDefault();e.target.reset();toast(L('Envio simulado. Nenhuma mensagem foi enviada.','Sample submission. No message was sent.'))};
function render(){renderActivities();renderPlans();renderTrainers();renderUnits();renderGallery();renderSchedule();renderEnroll();renderDashboard();renderBookings();animate()}
translate();render();
