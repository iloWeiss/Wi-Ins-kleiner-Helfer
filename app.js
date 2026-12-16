/* Wi-Ins kleiner Helfer. Daten und Login: Supabase. Zugangsdaten stehen in config.js */
(()=>{
const $=i=>document.getElementById(i),LV=['','Grundlagen','Anwenden','Knifflig'],C=window.WH_CONFIG||{};
let M={},S={},Q=[],byId={},U=null,P=null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const prefs=()=>{try{return JSON.parse(localStorage.getItem('wh.prefs'))||{}}catch(e){return{}}};
let st={s:{},m:[],n:10,mode:'lern',l:0};
const save=()=>{try{localStorage.setItem('wh.prefs',JSON.stringify({m:st.m,n:st.n,mode:st.mode,l:st.l}))}catch(e){}};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let R=null,tick=0;
const show=v=>{for(const x of['auth','home','quiz','done'])$(x).hidden=x!==v;scrollTo(0,0)};
const known=q=>st.s[q.id]&&st.s[q.id][2];
const pool=()=>Q.filter(q=>st.m.includes(q.m)&&(!st.l||q.l===st.l));
const seg=(id,opts,cur,set)=>{$(id).innerHTML=opts.map(o=>`<button aria-pressed="${o[0]===cur}">${o[1]}</button>`).join('');[...$(id).children].forEach((b,i)=>b.onclick=()=>{set(opts[i][0]);save();home()})};
function home(){
 const k=Q.filter(known).length;$('stand').textContent=(P&&P.name?`Hallo ${P.name}. `:'')+(k?`${k} von ${Q.length} Fragen sitzen.`:`${Q.length} Praxisfragen aus ${Object.keys(M).length} Themen.`);
 seg('mode',[['lern','Lernen'],['test','Probeprüfung']],st.mode,v=>st.mode=v);
 $('mnote').textContent=st.mode==='lern'?'Nach jeder Frage siehst du die Lösung mit Erklärung. Schwieriges kommt zuerst wieder.':'90 Sekunden pro Frage, die Lösungen kommen erst am Schluss.';
 seg('len',[[10,'10'],[20,'20'],[40,'40']],st.n,v=>st.n=v);
 seg('lvl',[[0,'Alle'],[1,LV[1]],[2,LV[2]],[3,LV[3]]],st.l,v=>st.l=v);
 $('mods').innerHTML=Object.keys(M).map(m=>{const a=Q.filter(q=>q.m===m),o=a.filter(known).length;return`<button data-m="${m}" aria-pressed="${st.m.includes(m)}"><i></i><span>${esc(M[m])}</span><small>${o} von ${a.length}</small><span class="bar"><b style="width:${o/a.length*100}%"></b></span></button>`}).join('');
 const n=Math.min(st.n,pool().length);$('go').disabled=!n;$('go').textContent=n?`${n} Fragen starten`:'Wähle mindestens ein Thema';
}
$('mods').onclick=e=>{const b=e.target.closest('button');if(!b)return;const m=b.dataset.m;st.m=st.m.includes(m)?st.m.filter(x=>x!==m):[...st.m,m];save();home();$('mods').querySelector(`[data-m="${CSS.escape(m)}"]`).focus()};
$('all').onclick=()=>{st.m=Object.keys(M);save();home()};$('none').onclick=()=>{st.m=[];save();home()};
function begin(list,mode){R={ids:list.map(q=>q.id),ord:list.map(q=>q.a?shuf(q.a.map((_,i)=>i)):0),i:0,mode,ans:[],pick:[],val:'',shown:false,end:mode==='test'?Date.now()+list.length*9e4:0};draw()}
$('go').onclick=()=>{let p=shuf(pool());if(st.mode==='lern'){const w=q=>!st.s[q.id]?1:st.s[q.id][2]?2:0;p.sort((a,b)=>w(a)-w(b))}begin(shuf(p.slice(0,st.n)),st.mode)};
const parse=t=>{t=t.replace(/[\s'’‘%]/g,'');if(/,\d*\./.test(t))t=t.replace(/,/g,'');t=t.replace(',','.');return/^-?\d*\.?\d+$/.test(t)?+t:NaN};
const good=(q,a)=>q.a?a.length===q.k.length&&q.k.every(x=>a.includes(x)):Math.abs(parse(String(a))-q.n)<=q.tol+1e-9;
const fmt=q=>String(q.n>=10000?String(q.n).replace(/\B(?=(\d{3})+$)/g,"'"):q.n).replace('.',',')+(q.u?' '+q.u:'');
const sol=q=>q.a?q.k.map(x=>q.a[x]).join(' · '):fmt(q);
const src=q=>q.s?`<p class="mut">Quelle: <a href="${esc(S[q.s][1])}" target="_blank" rel="noopener">${esc(S[q.s][0])}</a></p>`:'';
function draw(){
 show('quiz');const q=byId[R.ids[R.i]],n=R.ids.length,d=R.shown;
 $('cnt').textContent=`Frage ${R.i+1} von ${n}`;$('qb').firstChild.style.width=(R.i+(d?1:0))/n*100+'%';
 $('meta').textContent=`${M[q.m]} · ${LV[q.l]}`;$('qt').textContent=q.f;
 $('hint').textContent=q.a?'Wähle alles, was zutrifft. Es können eine oder mehrere Antworten sein.':'Rechne aus und gib die Zahl ein.';
 $('ops').hidden=!q.a;$('num').hidden=!!q.a;
 if(q.a)$('ops').innerHTML=R.ord[R.i].map(x=>{const p=R.pick.includes(x),k=q.k.includes(x);return`<button data-x="${x}" aria-pressed="${p}" ${d?'disabled':''} class="${d?(k?'ok':p?'no':''):''}"><i>${p?'✓':''}</i><span>${esc(q.a[x])}${d&&k?`<em>${p?'Richtig':'Richtig, hast du übersehen'}</em>`:d&&p?'<em>Trifft nicht zu</em>':''}</span></button>`}).join('');
 else{$('nv').value=R.val;$('nv').disabled=d;$('unit').textContent=q.u||''}
 const r=d&&good(q,q.a?R.pick:R.val);
 $('fb').innerHTML=d?`<div class="fb ${r?'ok':'no'}"><h3>${r?'Richtig':'Noch nicht ganz'}</h3>${r||q.a?'':`<p><b>Lösung: ${esc(fmt(q))}</b></p>`}<p>${esc(q.e)}</p>${src(q)}</div>`:'';
 btn();clock();
}
function btn(){const q=byId[R.ids[R.i]],last=R.i===R.ids.length-1,has=q.a?R.pick.length:!isNaN(parse(R.val));
 $('next').textContent=R.mode==='lern'&&!R.shown?'Prüfen':last?'Ergebnis ansehen':has||R.shown?'Weiter':'Überspringen';$('next').disabled=R.mode==='lern'&&!R.shown&&!has}
$('ops').onclick=e=>{const b=e.target.closest('button');if(!b||R.shown)return;const x=+b.dataset.x;R.pick=R.pick.includes(x)?R.pick.filter(y=>y!==x):[...R.pick,x];const p=R.pick.includes(x);b.setAttribute('aria-pressed',p);b.querySelector('i').textContent=p?'✓':'';btn()};
$('nv').oninput=()=>{R.val=$('nv').value;btn()};$('num').onsubmit=e=>{e.preventDefault();if(!$('next').disabled)$('next').click()};
const rec=()=>{const q=byId[R.ids[R.i]],a=q.a?R.pick:R.val,ok=good(q,a);R.ans[R.i]={a,ok};const s=st.s[q.id]||[0,0,0];st.s[q.id]=[s[0]+(ok?1:0),s[1]+(ok?0:1),ok?1:0];put(q.id,ok)};
$('next').onclick=()=>{if(R.mode==='lern'&&!R.shown){rec();R.shown=true;draw();return}
 if(R.mode==='test')rec();if(++R.i>=R.ids.length)return finish();R.pick=[];R.val='';R.shown=false;draw();$('qt').focus({preventScroll:true})};
$('quit').onclick=()=>R.ans.length?finish():(R=null,clock(),home(),show('home'));
function clock(){clearInterval(tick);$('clock').textContent='';if(!R||!R.end||R.i>=R.ids.length)return;const f=()=>{const s=Math.max(0,Math.ceil((R.end-Date.now())/1e3));$('clock').textContent=(s/60|0)+':'+String(s%60).padStart(2,'0');if(!s){rec();finish(true)}};tick=setInterval(f,1e3);f()}
function finish(late){clearInterval(tick);const a=R.ans,n=R.mode==='test'?R.ids.length:a.length,ok=a.filter(x=>x.ok).length,p=Math.round(ok/n*100);R.i=R.ids.length;R.over=1;
 $('big').textContent=p+' %';$('dt').textContent=`${ok} von ${n} richtig`;$('dm').textContent=(late===true?'Die Zeit ist abgelaufen. ':'')+(R.mode==='test'&&a.length<n?'Nicht beantwortete Fragen zählen als falsch. ':'')+(p===100?'Alles richtig. Versuch es eine Stufe schwieriger.':p>=80?'Das sitzt gut.':p>=60?'Eine solide Basis, ein paar Lücken bleiben.':'Hier lohnt sich eine zweite Runde.');
 const ids=R.ids.slice(0,n),bad=ids.map((id,i)=>[byId[id],a[i]]).filter(x=>!x[1]||!x[1].ok);
 $('again').textContent=bad.length?(bad.length===1?'Die falsche Frage üben':`${bad.length} falsche Fragen üben`):'Neue Runde';$('again').onclick=()=>bad.length?begin(shuf(bad.map(x=>x[0])),'lern'):(home(),show('home'));
 const g={};ids.forEach((id,i)=>{const m=byId[id].m;g[m]=g[m]||[0,0];g[m][1]++;if(a[i]&&a[i].ok)g[m][0]++});
 $('per').innerHTML='<h2>Nach Thema</h2>'+Object.entries(g).sort((x,y)=>x[1][0]/x[1][1]-y[1][0]/y[1][1]).map(([m,v])=>`<div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;gap:10px"><span>${esc(M[m])}</span><b>${v[0]} von ${v[1]}</b></div><span class="bar"><b style="width:${v[0]/v[1]*100}%"></b></span></div>`).join('');
 $('rev').innerHTML=bad.length?'<h2>Nochmals anschauen</h2>'+bad.map(([q,x])=>`<div class="rv"><p class="mut">${esc(q.t)}</p><h3>${esc(q.f)}</h3>${x&&x.a.length?`<p>Deine Antwort: ${esc(q.a?x.a.map(y=>q.a[y]).join(' · '):x.a)}</p>`:'<p>Nicht beantwortet</p>'}<p><b>Richtig: ${esc(sol(q))}</b></p><p>${esc(q.e)}</p>${src(q)}</div>`).join(''):'';
 show('done')}
$('back').onclick=()=>{R=null;home();show('home')};

/* ---------- Supabase: Login, Fragen laden, Fortschritt speichern ---------- */
let sb=null,busy=false,lastUid=null,recovery=false;
const note=(t,ok)=>{const m=$('amsg');m.textContent=t||'';m.className='msg '+(ok?'ok':'no')};
const view=(v,t,ok)=>{show('auth');for(const x of['load','login','reg','forgot','new','wait'])$('a-'+x).hidden=x!==v;note(t,ok)};
const ERR={invalid_credentials:'E-Mail oder Passwort stimmt nicht.',email_not_confirmed:'Bitte bestätige zuerst deine E-Mail-Adresse. Den Link findest du in der Mail, schau auch im Spam-Ordner.',user_already_exists:'Für diese Adresse gibt es schon ein Konto. Melde dich an oder setze das Passwort zurück.',email_exists:'Für diese Adresse gibt es schon ein Konto. Melde dich an oder setze das Passwort zurück.',weak_password:'Das Passwort ist zu schwach. Nimm mindestens 10 Zeichen und kein häufig verwendetes Wort.',same_password:'Das neue Passwort muss anders sein als das alte.',over_email_send_rate_limit:'Es wurden gerade zu viele Mails verschickt. Versuch es später nochmals.',over_request_rate_limit:'Zu viele Versuche. Warte ein paar Minuten.',email_address_not_authorized:'An diese Adresse kann noch keine Mail verschickt werden, weil der Mailversand nicht fertig eingerichtet ist.',signup_disabled:'Neue Konten sind im Moment nicht möglich.',email_address_invalid:'Diese E-Mail-Adresse wird nicht akzeptiert.',otp_expired:'Dieser Link ist abgelaufen oder wurde schon verwendet. Fordere einen neuen an.',reauthentication_needed:'Melde dich bitte ab und wieder an, dann kannst du das Passwort ändern.',validation_failed:'Bitte prüfe deine Eingaben.'};
const why=e=>ERR[e&&e.code]||(e&&(e.name==='AuthRetryableFetchError'||/fetch|network/i.test(e.message||''))?'Keine Verbindung zum Server. Prüfe dein Internet und versuch es nochmals.':'Das hat nicht geklappt. Versuch es nochmals.');
const here=()=>location.origin+location.pathname;
const form=(id,fn)=>{$(id).onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;const b=e.target.querySelector('.go');b.disabled=true;note('');try{await fn()}catch(x){note(why(x))}finally{busy=false;b.disabled=false}}};
const must=r=>{if(r.error)throw r.error;return r.data};

/* Antworten, die wegen fehlender Verbindung warten, pro Benutzer */
const qkey=()=>'wh.warten.'+U.id;
const qget=()=>{try{const a=JSON.parse(localStorage.getItem(qkey()));return Array.isArray(a)?a:[]}catch(e){return mem}};
let mem=[],sending=null;
const qset=a=>{mem=a;try{localStorage.setItem(qkey(),JSON.stringify(a))}catch(e){}};
const bar=()=>{const n=U?qget().length:0;$('sync').hidden=!n;$('sync').textContent=n?`${n===1?'Eine Antwort ist':n+' Antworten sind'} noch nicht gespeichert. Die App versucht es automatisch wieder.`:''};
function put(id,ok){qset([...qget(),[id,ok]]);flush()}
function flush(){if(sending||!U)return sending;const uid=U.id;sending=(async()=>{
 while(U&&U.id===uid){const a=qget();if(!a.length)break;const[id,ok]=a[0],r=await sb.rpc('antwort_speichern',{p_frage:id,p_richtig:ok});
  if(r.error&&r.error.code!=='23503')break; /* 23503: Frage gibt es nicht mehr, überspringen */
  if(U&&U.id===uid)qset(qget().slice(1))}
 })().catch(()=>{}).finally(()=>{sending=null;bar()});return sending}
addEventListener('online',flush);setInterval(()=>{if(U&&qget().length)flush()},20000);

async function all(make){let out=[],n=0;for(;;){const d=must(await make().range(n,n+999));out=out.concat(d);if(d.length<1000)return out;n+=1000}}
async function enter(user){
 U=user;view('load');
 try{
  P=must(await sb.from('profile').select('name,email,aktiv,gueltig_bis').eq('id',user.id).maybeSingle());
  if(!must(await sb.rpc('mein_zugang'))){
   const ende=P&&P.aktiv&&P.gueltig_bis;$('a-wait').querySelector('h2').textContent=ende?'Dein Zugang ist abgelaufen':'Dein Zugang ist noch nicht offen';
   $('w-txt').textContent=ende?`Er war gültig bis ${P.gueltig_bis.slice(0,10).split('-').reverse().join('.')}. Dein Fortschritt ist noch da.`:`Dein Konto ${user.email} ist erstellt. Sobald es freigeschaltet ist, kannst du hier üben.`;return view('wait')}
  await flush();
  const[t,s,f,p]=await Promise.all([all(()=>sb.from('themen').select('id,titel').order('sortierung').order('id')),all(()=>sb.from('quellen').select('id,titel,url').order('titel').order('id')),all(()=>sb.from('fragen').select('id,thema,stufe,titel,frage,antworten,richtig,loesung,toleranz,einheit,erklaerung,quelle').order('id')),all(()=>sb.from('fortschritt').select('frage_id,richtig,falsch,sitzt').order('frage_id'))]);
  S=Object.fromEntries(s.map(x=>[x.id,[x.titel,x.url]]));
  Q=f.map(x=>({id:x.id,m:x.thema,l:x.stufe,t:x.titel,f:x.frage,e:x.erklaerung,s:S[x.quelle]?x.quelle:null,...(x.antworten?{a:x.antworten,k:x.richtig}:{n:+x.loesung,tol:+x.toleranz,u:x.einheit})}));
  byId=Object.fromEntries(Q.map(q=>[q.id,q]));M=Object.fromEntries(t.filter(x=>Q.some(q=>q.m===x.id)).map(x=>[x.id,x.titel]));
  const o=prefs(),m=Array.isArray(o.m)?o.m.filter(x=>M[x]):[];
  st={s:Object.fromEntries(p.map(x=>[x.frage_id,[x.richtig,x.falsch,x.sitzt?1:0]])),m:m.length?m:Object.keys(M),n:[10,20,40].includes(o.n)?o.n:10,mode:o.mode==='test'?'test':'lern',l:[1,2,3].includes(o.l)?o.l:0};
  for(const[id,ok]of qget())if(byId[id]){const z=st.s[id]||[0,0,0];st.s[id]=[z[0]+(ok?1:0),z[1]+(ok?0:1),ok?1:0]}
  $('konto').textContent=`Angemeldet als ${user.email}.`+(P&&P.gueltig_bis?` Zugang bis ${P.gueltig_bis.slice(0,10).split('-').reverse().join('.')}.`:'');
  $('srcs').innerHTML=s.map(x=>`<p><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.titel)}</a></p>`).join('');
  $('hmsg').textContent='';bar();home();show('home');
 }catch(e){$('a-wait').querySelector('h2').textContent='Laden hat nicht geklappt';$('w-txt').textContent=why(e);view('wait')}
}
function leave(t,ok){clearInterval(tick);U=P=R=null;Q=[];byId={};M={};st.s={};lastUid=null;bar();for(const i of['l-pw','r-pw','n-pw','kdel'])$(i).value='';$('kgo').disabled=true;view('login',t,ok)}
const logout=async()=>{if(U)await flush();await sb.auth.signOut({scope:'local'})};
const kill=async m=>{try{must(await sb.rpc('konto_loeschen'));qset([]);try{localStorage.removeItem(qkey())}catch(e){}await sb.auth.signOut({scope:'local'});leave('Dein Konto und deine Ergebnisse sind gelöscht.',true)}catch(e){m(why(e))}};

document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>view(b.dataset.v));
form('f-login',async()=>{must(await sb.auth.signInWithPassword({email:$('l-mail').value.trim(),password:$('l-pw').value}))});
form('f-reg',async()=>{const d=must(await sb.auth.signUp({email:$('r-mail').value.trim(),password:$('r-pw').value,options:{data:{name:$('r-name').value.trim()},emailRedirectTo:here()}}));$('r-pw').value='';if(!d.session)view('login','Fast geschafft. Wenn die Adresse neu ist, erhältst du jetzt eine Mail mit einem Bestätigungslink.',true)});
form('f-forgot',async()=>{must(await sb.auth.resetPasswordForEmail($('g-mail').value.trim(),{redirectTo:here()}));view('login','Wenn es zu dieser Adresse ein Konto gibt, ist die Mail mit dem Link unterwegs.',true)});
form('f-new',async()=>{must(await sb.auth.updateUser({password:$('n-pw').value}));$('n-pw').value='';recovery=false;const d=must(await sb.auth.getSession());await enter(d.session.user);$('hmsg').textContent='Dein neues Passwort ist gespeichert.'});
$('n-no').onclick=async()=>{const r=recovery;recovery=false;$('n-pw').value='';if(r)await logout();else{home();show('home')}};
$('pwneu').onclick=()=>view('new');$('out').onclick=$('w-out').onclick=logout;$('w-re').onclick=()=>U&&enter(U);
$('del').onclick=async()=>{try{qset([]);if(sending)await sending;must(await sb.from('fortschritt').delete().eq('user_id',U.id));st.s={};home();scrollTo(0,0);$('hmsg').textContent='Deine Ergebnisse sind gelöscht.'}catch(e){$('hmsg').textContent=why(e)}};
$('kdel').oninput=()=>{$('kgo').disabled=!U||$('kdel').value.trim().toLowerCase()!==String(U.email).toLowerCase()};
$('kgo').onclick=()=>kill(t=>$('hmsg').textContent=t);
let sure=false;$('w-del').onclick=()=>{if(!sure){sure=true;$('w-del').textContent='Wirklich löschen?';setTimeout(()=>{sure=false;$('w-del').textContent='Konto löschen'},5000);return}kill(t=>note(t))};

const role=k=>{try{return JSON.parse(atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role}catch(e){return''}};
if(!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(C.url||'')||!C.key||/HIER/.test(C.key))view('none','Die App ist noch nicht verbunden. Trage in config.js die Projekt-URL und den Publishable Key aus Supabase ein.');
else if(/^sb_secret_/.test(C.key)||role(C.key)==='service_role')view('none','Stopp: In config.js steht ein geheimer Schlüssel. Ersetze ihn durch den Publishable Key und erneuere den geheimen Schlüssel in Supabase.');
else{
 const bad=new URLSearchParams(location.hash.slice(1)),code=bad.get('error_code')||bad.get('error');
 if(bad.get('type')==='recovery')recovery=true;
 sb=supabase.createClient(C.url.replace(/\/$/,''),C.key);
 sb.auth.onAuthStateChange((ev,se)=>setTimeout(()=>{ /* setTimeout: innerhalb des Callbacks keine Supabase-Aufrufe */
  if(ev==='PASSWORD_RECOVERY'){recovery=true;U=se.user;lastUid=se.user.id;return view('new')}
  if(!se){if(ev==='SIGNED_OUT'&&!lastUid)return;if(code){history.replaceState(null,'',here());return view('login',ERR[code]||'Der Link ist ungültig. Fordere einen neuen an.')}return leave()}
  if(recovery){U=se.user;lastUid=se.user.id;return view('new')}
  if(se.user.id!==lastUid){lastUid=se.user.id;enter(se.user)}
 },0));
}
})();
