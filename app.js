const API='https://api.alquran.cloud/v1';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const arabicDigits=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const state={surahs:[],current:1,filter:'all',reciter:localStorage.getItem('noorReciter')||'',reads:{},selectedRead:null,bookmarks:JSON.parse(localStorage.getItem('noorBookmarks')||'[]'),playing:false,queueToken:0};
const audio=$('#audio');
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600)}
async function getJSON(url){const r=await fetch(url);if(!r.ok)throw Error('تعذر تحميل البيانات');const j=await r.json();if(j.code&&j.code!==200)throw Error(j.status||'API error');return j.data}
async function init(){
 setupWelcome();
 $('#year').textContent=new Date().getFullYear();
 const saved=localStorage.getItem('noorLastSurah');state.current=saved?Number(saved):1;
 const themeBtn=$('#themeBtn');
 const applyTheme=(dark)=>{document.body.classList.toggle('dark',dark);themeBtn.textContent=dark?'☀':'☾';themeBtn.setAttribute('aria-label',dark?'تفعيل الوضع النهاري':'تفعيل الوضع الليلي');themeBtn.title=dark?'تفعيل الوضع النهاري':'تفعيل الوضع الليلي';};
 applyTheme(localStorage.getItem('noorDark')==='true');
 themeBtn.onclick=()=>{const dark=!document.body.classList.contains('dark');applyTheme(dark);localStorage.setItem('noorDark',String(dark));};
 $('#menuBtn').onclick=()=>document.body.classList.toggle('menu-open');
 setupSectionNavigation();
 try{state.surahs=await getJSON(`${API}/surah`);renderSurahs();await loadSurah(state.current)}catch(e){$('#surahList').innerHTML='<p class="loading">تعذر تحميل الفهرس. تحقق من اتصال الإنترنت ثم حدّث الصفحة.</p>';toast(e.message)}
 setupAudio();setupAzkar();setupTasbeeh();setupPrayer();setupDailyVerse();setupKhatma();setupHadith();setupNotifications();setupOffline();setupJourney();setupAcademy();
 setupCreatorContact();
}


function setupWelcome(){
 const splash=$('#noorSplash');if(!splash)return;
 let closed=false,timer;
 const close=()=>{
  if(closed)return;closed=true;
  if(timer)clearTimeout(timer);
  // Remove focus from the intro button before removing the fixed overlay.
  if(document.activeElement&&splash.contains(document.activeElement))document.activeElement.blur();
  splash.classList.add('splash-leave');
  document.body.classList.remove('splash-open');
  try{sessionStorage.setItem('noorWelcomeSeen','1')}catch(e){}
  // Restore the document viewport immediately; prevents landing between sections.
  window.scrollTo({top:0,left:0,behavior:'auto'});
  requestAnimationFrame(()=>{
   window.scrollTo({top:0,left:0,behavior:'auto'});
   setTimeout(()=>{splash.remove();document.body.style.removeProperty('overflow');},650);
  });
 };
 let seen=false;try{seen=sessionStorage.getItem('noorWelcomeSeen')==='1'}catch(e){}
 if(seen){splash.remove();document.body.classList.remove('splash-open');return;}
 document.body.classList.add('splash-open');
 $('#splashEnter')?.addEventListener('click',close);$('#splashSkip')?.addEventListener('click',close);
 timer=setTimeout(close,5200);
 splash.addEventListener('click',e=>{if(e.target===splash)close()});
 document.addEventListener('keydown',function onKey(e){if(e.key==='Escape'&&!closed){close();document.removeEventListener('keydown',onKey)}});
}

function setupCreatorContact(){
 const copyButton=$('#copyPhone');
 if(copyButton)copyButton.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText('01098943082');copyButton.textContent='تم نسخ الرقم ✓';toast('تم نسخ رقم التواصل');}
  catch(e){const field=document.createElement('textarea');field.value='01098943082';field.setAttribute('readonly','');field.style.position='absolute';field.style.opacity='0';document.body.appendChild(field);field.select();try{document.execCommand('copy');copyButton.textContent='تم نسخ الرقم ✓';toast('تم نسخ رقم التواصل')}catch(err){toast('انسخ الرقم يدويًا: 01098943082')}field.remove();}
 });
}

function setupSectionNavigation(){
 const valid=['home','quran','azkar','prayer','tasbeeh','khatma','hadith','reminders','journey','academy','about'];
 const sections=$$('.view-section');
 const moreBtn=$('#mobileMoreBtn'),morePanel=$('#mobileMorePanel'),backdrop=$('#mobileMoreBackdrop');
 function closeMore(){document.body.classList.remove('more-open');moreBtn?.setAttribute('aria-expanded','false');}
 let currentView='';
 function applyView(id){
  sections.forEach(el=>el.classList.toggle('view-active',el.id===id||(!el.id&&el.dataset.view===id)));
  $$('[data-view-link]').forEach(a=>{
   const active=a.dataset.viewLink===id;
   a.classList.toggle('active',active);
   if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  document.body.classList.toggle('inside-view',id!=='home');
 }
 function show(id,update=true){
  if(!valid.includes(id))id='home';
  // Always switch the visible section synchronously. Native View Transitions can
  // occasionally leave a blank captured frame on pages using display:none sections.
  applyView(id);
  currentView=id;
  if(update&&location.hash!=='#'+id)history.pushState({view:id},'',`#${id}`);
  document.body.classList.remove('menu-open');closeMore();
  // Force the browser to commit the new section before restoring the viewport.
  const main=$('main');
  if(main)void main.offsetHeight;
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const active=sections.filter(el=>el.classList.contains('view-active'));
  if(!reduceMotion){
   active.forEach(el=>{el.classList.remove('view-enter');void el.offsetWidth;el.classList.add('view-enter');});
  }
  const restoreTop=()=>{
   window.scrollTo({top:0,left:0,behavior:'auto'});
   if(main)void main.offsetHeight;
  };
  requestAnimationFrame(()=>{restoreTop();requestAnimationFrame(restoreTop);});
 }
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]');if(!link)return;
  const id=link.getAttribute('href').slice(1);
  if(valid.includes(id)){e.preventDefault();show(id);}
 });
 if(moreBtn)moreBtn.addEventListener('click',()=>{
  const opening=!document.body.classList.contains('more-open');
  document.body.classList.toggle('more-open',opening);moreBtn.setAttribute('aria-expanded',String(opening));
 });
 $('#mobileMoreClose')?.addEventListener('click',closeMore);
 backdrop?.addEventListener('click',closeMore);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMore();});
 window.addEventListener('popstate',()=>show(location.hash.slice(1),false));
 const initial=location.hash.slice(1);show(valid.includes(initial)?initial:'home',false);
}
function renderSurahs(){
 const q=$('#surahSearch').value.trim();const filtered=state.surahs.filter(s=>(state.filter==='all'||(state.filter==='meccan'?s.revelationType==='Meccan':s.revelationType==='Medinan'))&&(s.name.includes(q)||s.englishName.toLowerCase().includes(q.toLowerCase())||String(s.number)===q));
 $('#surahCount').textContent=`${arabicDigits(filtered.length)} سورة`;
 $('#surahList').innerHTML=filtered.map(s=>`<button class="surah-item ${s.number===state.current?'selected':''}" data-id="${s.number}"><span class="surah-number"><span>${arabicDigits(s.number)}</span></span><span class="surah-name">${s.name}</span><span class="surah-detail">${arabicDigits(s.numberOfAyahs)} آية</span></button>`).join('')||'<div class="loading">لا توجد نتائج</div>';
 $$('.surah-item').forEach(b=>b.onclick=()=>loadSurah(Number(b.dataset.id)));
}
async function loadSurah(id){
 state.current=id;localStorage.setItem('noorLastSurah',id);renderSurahs();
 const meta=state.surahs.find(s=>s.number===id);if(!meta)return;
 $('#currentSurah').textContent=meta.name;$('#playerSurah').textContent=meta.name;$('#surahMeta').textContent=`${arabicDigits(meta.numberOfAyahs)} آية · ${meta.revelationType==='Meccan'?'مكية':'مدنية'}`;
 $('#lastRead').textContent=`آخر قراءة: ${meta.name}`;$('#ayahContainer').innerHTML='<div class="loading">جارٍ تحميل الآيات...</div>';
 $('#bismillah').style.display=id===1||id===9?'none':'block';
 try{const data=await getJSON(`${API}/surah/${id}/quran-uthmani`);$('#ayahContainer').innerHTML=data.ayahs.map(a=>`<button type="button" class="ayah ayah-save" id="ayah-${a.numberInSurah}" data-ayah="${a.numberInSurah}" aria-label="حفظ الآية ${a.numberInSurah}">${a.text}</button><span class="ayah-num">${arabicDigits(a.numberInSurah)}</span> `).join('');$('#ayahContainer').scrollTop=0}catch(e){$('#ayahContainer').innerHTML='<div class="loading">تعذر تحميل الآيات. حاول مرة أخرى.</div>'}
 $('#bookmarkBtn').textContent=state.bookmarks.includes(id)?'♥':'♡';
 $('#prevSurah').disabled=id===1;$('#nextSurah').disabled=id===114;
 await loadReciters();
}
async function loadReciters(){
 const select=$('#reciterSelect');
 select.innerHTML='<option value="">جارٍ تحميل القراء...</option>';
 select.disabled=true;
 try{
  // MP3Quran returns complete surah files and filters reads that contain this surah.
  const response=await fetch(`https://www.mp3quran.net/api/v3/reciters?language=ar&sura=${state.current}`);
  if(!response.ok)throw Error('تعذر تحميل قائمة القراء');
  const payload=await response.json();
  const reciters=payload.reciters||[];
  const reads={};
  reciters.forEach(reciter=>(reciter.moshaf||[]).forEach(read=>{
   if(!read.server)return;
   const key=`${reciter.id}-${read.id}`;
   reads[key]={key,server:read.server,name:reciter.name,readName:read.name||'رواية القرآن',label:`${reciter.name} — ${read.name||'رواية القرآن'}`};
  }));
  state.reads=reads;
  const options=Object.values(reads);
  if(!options.length)throw Error('لا توجد تلاوات متاحة لهذه السورة');
  if(!state.reciter||!reads[state.reciter])state.reciter=options[0].key;
  state.selectedRead=reads[state.reciter];
  select.innerHTML=options.map(r=>`<option value="${r.key}">${r.label}</option>`).join('');
  select.value=state.reciter;
  localStorage.setItem('noorReciter',state.reciter);
  select.disabled=false;
  await prepareAudioQueue(false);
 }catch(e){
  select.disabled=false;
  select.innerHTML='<option value="">تعذر تحميل القراء</option>';
  $('#playerStatus').textContent='تعذر تحميل قائمة القراء؛ حدّث الصفحة وحاول مجددًا';
  toast('مشكلة في الاتصال بمكتبة القراء');
 }
}
async function prepareAudioQueue(autoplay=false){
 const token=++state.queueToken;
 audio.pause();state.playing=false;
 $('#playBtn').textContent='▶';$('#seekBar').value=0;$('#elapsed').textContent='٠:٠٠';$('#duration').textContent='٠:٠٠';
 const read=state.reads[state.reciter]||state.selectedRead;
 if(!read){$('#playerStatus').textContent='اختر قارئًا لبدء التلاوة';return}
 const file=String(state.current).padStart(3,'0')+'.mp3';
 const url=read.server.replace(/\/$/,'/')+file;
 state.selectedRead=read;
 audio.src=url;
 try{const cache=await caches.open('noor-audio-v1');const cached=await cache.match(url);if(cached){if(window.noorAudioObjectUrl)URL.revokeObjectURL(window.noorAudioObjectUrl);window.noorAudioObjectUrl=URL.createObjectURL(await cached.blob());audio.src=window.noorAudioObjectUrl;$('#downloadStatus').textContent='السورة محفوظة على هذا الجهاز ✓';}else $('#downloadStatus').textContent='يمكنك تحميل السورة للاستماع دون إنترنت';}catch(e){}
 audio.load();
 $('#playerStatus').textContent=`${read.label} · تلاوة السورة كاملة بدون فواصل بين الآيات`;
 if(autoplay){
  try{await audio.play();if(token!==state.queueToken)return;state.playing=true;$('#playBtn').textContent='Ⅱ';$('#playerStatus').textContent=`جاري تشغيل سورة ${$('#currentSurah').textContent} بصوت ${read.name}`}
  catch(e){state.playing=false;$('#playBtn').textContent='▶';toast('اضغط تشغيل لبدء التلاوة')}
 }
}
function setupAudio(){
 $('#reciterSelect').onchange=e=>{state.reciter=e.target.value;localStorage.setItem('noorReciter',state.reciter);state.selectedRead=state.reads[state.reciter];prepareAudioQueue(false);drawAudioFavorites();toast('تم تغيير القارئ')};
 const favKey='noorFavoriteReciters';let favoriteReads=JSON.parse(localStorage.getItem(favKey)||'[]');
 function drawAudioFavorites(){const box=$('#audioFavoriteList');if(!box)return;box.hidden=false;box.innerHTML=favoriteReads.length?favoriteReads.map((r,i)=>`<div class="favorite-reciter-row"><button type="button" class="favorite-reciter-item" data-fav="${i}">${r.label}</button><button type="button" class="favorite-remove" data-remove-fav="${i}" aria-label="إزالة القارئ">×</button></div>`).join(''):'<span class="muted">لم تحفظ قراءً بعد.</span>';box.querySelectorAll('[data-fav]').forEach(b=>b.onclick=()=>{const r=favoriteReads[Number(b.dataset.fav)];const option=[...$('#reciterSelect').options].find(o=>o.textContent===r.label);if(option){$('#reciterSelect').value=option.value;$('#reciterSelect').dispatchEvent(new Event('change'))}else toast('هذا القارئ غير متاح لهذه السورة حاليًا')});box.querySelectorAll('[data-remove-fav]').forEach(b=>b.onclick=()=>{favoriteReads.splice(Number(b.dataset.removeFav),1);localStorage.setItem(favKey,JSON.stringify(favoriteReads));drawAudioFavorites()})}
 $('#favoriteReciter').onclick=()=>{const r=state.selectedRead;if(!r)return;const i=favoriteReads.findIndex(x=>x.label===r.label);if(i>=0)favoriteReads.splice(i,1);else favoriteReads.push({label:r.label,name:r.name});localStorage.setItem(favKey,JSON.stringify(favoriteReads));$('#favoriteReciter').textContent=i>=0?'☆ حفظ القارئ':'★ القارئ محفوظ';drawAudioFavorites();toast(i>=0?'تمت إزالة القارئ من المفضلة':'تم حفظ القارئ في مفضلتك')};
 $('#audioFavorites').onclick=()=>{const box=$('#audioFavoriteList');box.hidden=!box.hidden;if(!box.hidden)drawAudioFavorites()};
 $('#playBtn').onclick=async()=>{
  if(!audio.src){await prepareAudioQueue(false)}
  if(audio.paused){try{await audio.play();state.playing=true;$('#playBtn').textContent='Ⅱ';$('#playerStatus').textContent=`جاري تشغيل سورة ${$('#currentSurah').textContent} كاملة`}
   catch(e){toast('الصوت غير متاح حاليًا. تحقق من الإنترنت أو اختر قارئًا آخر.')}}
  else{audio.pause();state.playing=false;$('#playBtn').textContent='▶';$('#playerStatus').textContent='متوقف مؤقتًا'}
 };
 audio.onplay=()=>{state.playing=true;$('#playBtn').textContent='Ⅱ'};
 audio.onpause=()=>{state.playing=false;$('#playBtn').textContent='▶'};
 audio.onended=()=>{state.playing=false;$('#playBtn').textContent='▶';if($('#repeatCheck').checked){audio.currentTime=0;audio.play().catch(()=>{})}else{$('#playerStatus').textContent='انتهت السورة كاملة';$('#seekBar').value=100}};
 audio.onerror=()=>{state.playing=false;$('#playBtn').textContent='▶';$('#playerStatus').textContent='تعذر تحميل التلاوة؛ جرّب قارئًا آخر';};
 audio.ontimeupdate=()=>{if(audio.duration&&isFinite(audio.duration)){$('#seekBar').value=(audio.currentTime/audio.duration)*100;$('#elapsed').textContent=fmt(audio.currentTime);$('#duration').textContent=fmt(audio.duration);if(Math.floor(audio.currentTime)%5===0)localStorage.setItem('noorAudioProgress',JSON.stringify({surah:state.current,reciter:state.reciter,time:audio.currentTime}))}};
 audio.onloadedmetadata=()=>{if(isFinite(audio.duration))$('#duration').textContent=fmt(audio.duration);const saved=JSON.parse(localStorage.getItem('noorAudioProgress')||'null');if(saved&&saved.surah===state.current&&saved.reciter===state.reciter&&saved.time>0&&saved.time<audio.duration){audio.currentTime=saved.time;$('#playerStatus').textContent='تم استكمال التلاوة من آخر موضع استماع محفوظ'}};
 $('#seekBar').oninput=e=>{if(audio.duration&&isFinite(audio.duration))audio.currentTime=(Number(e.target.value)/100)*audio.duration};
 $('#volumeBtn').onclick=()=>{audio.muted=!audio.muted;$('#volumeBtn').textContent=audio.muted?'×':'◖))'};
 $('#speedSelect').onchange=e=>audio.playbackRate=Number(e.target.value);
 $('#prevSurah').onclick=()=>{if(state.current>1)loadSurah(state.current-1)};
 $('#nextSurah').onclick=()=>{if(state.current<114)loadSurah(state.current+1)};
 $('#bookmarkBtn').onclick=()=>{state.bookmarks=state.bookmarks.includes(state.current)?state.bookmarks.filter(x=>x!==state.current):[...state.bookmarks,state.current];localStorage.setItem('noorBookmarks',JSON.stringify(state.bookmarks));$('#bookmarkBtn').textContent=state.bookmarks.includes(state.current)?'♥':'♡';toast(state.bookmarks.includes(state.current)?'أضيفت السورة للمفضلة':'تمت إزالة السورة من المفضلة')};
 $('#downloadSurah').onclick=async()=>{
  const read=state.selectedRead;if(!read){toast('اختر قارئًا أولًا');return}
  const url=read.server.replace(/\/$/,'/')+String(state.current).padStart(3,'0')+'.mp3';
  const btn=$('#downloadSurah');btn.disabled=true;$('#downloadStatus').textContent='جارٍ تحميل السورة...';
  try{const response=await fetch(url);if(!response.ok)throw Error('download failed');const cache=await caches.open('noor-audio-v1');await cache.put(url,response.clone());const blob=await response.blob();if(window.noorAudioObjectUrl)URL.revokeObjectURL(window.noorAudioObjectUrl);window.noorAudioObjectUrl=URL.createObjectURL(blob);audio.src=window.noorAudioObjectUrl;audio.load();$('#downloadStatus').textContent='تم حفظ السورة على هذا الجهاز ✓';toast('تم تحميل السورة للاستماع دون إنترنت');}
  catch(e){$('#downloadStatus').textContent='تعذر التحميل؛ تحقق من الاتصال أو مساحة الجهاز';toast('لم نتمكن من حفظ الملف')}
  finally{btn.disabled=false;}
 };
 $('#surahSearch').oninput=renderSurahs;$$('.filter').forEach(b=>b.onclick=()=>{$$('.filter').forEach(x=>x.classList.remove('active'));b.classList.add('active');state.filter=b.dataset.kind;renderSurahs()});
}
function fmt(s){if(!isFinite(s))return'٠:٠٠';return `${arabicDigits(Math.floor(s/60))}:${arabicDigits(String(Math.floor(s%60)).padStart(2,'0'))}`}
const azkar={
 morning:[['أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ.','مرة واحدة'],['اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ.','مرة واحدة'],['سُبْحَانَ اللَّهِ وَبِحَمْدِهِ.','١٠٠ مرة'],['رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا.','٣ مرات']],
 evening:[['أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ.','مرة واحدة'],['اللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ أَصْبَحْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ.','مرة واحدة'],['أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.','٣ مرات']],
 sleep:[['بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا.','مرة واحدة'],['اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ.','٣ مرات'],['سُبْحَانَ اللَّهِ.','٣٣ مرة'],['الْحَمْدُ لِلَّهِ.','٣٣ مرة'],['اللَّهُ أَكْبَرُ.','٣٤ مرة']],
 duaa:[['رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ.','دعاء جامع'],['رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي.','سورة طه'],['اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ.','دعاء مأثور']]
};
function setupAzkar(){function render(tab){$('#azkarList').innerHTML=azkar[tab].map((z,i)=>`<article class="zekr-card panel"><p>${z[0]}</p><div class="zekr-bottom"><small>${z[1]}</small><button class="zekr-count" data-i="${i}">تم الذكر ✓</button></div></article>`).join('');$$('.zekr-count').forEach(b=>b.onclick=()=>{b.textContent='أحسنت ✓';b.disabled=true;b.style.opacity='.55'})}render('morning');$$('.tab').forEach(b=>b.onclick=()=>{$$('.tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');render(b.dataset.tab)})}
let count=Number(localStorage.getItem('noorTasbeeh')||0);
function setupTasbeeh(){
 const goal=$('#tasbeehGoal'),vibrate=$('#tasbeehVibrate'),history=JSON.parse(localStorage.getItem('noorTasbeehHistory')||'{}'),today=new Date().toLocaleDateString('en-CA');let sessionData=JSON.parse(localStorage.getItem('noorTasbeehSession')||'null');if(!sessionData||sessionData.date!==today)sessionData={date:today,count:0};let session=sessionData.count;
 const draw=()=>{$('#counter').textContent=arabicDigits(String(count).padStart(3,'0'));$('#tasbeehGoalStatus').textContent=`${arabicDigits(session)} / ${arabicDigits(goal.value)}`;const days=Object.entries(history).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,5);$('#tasbeehHistory').innerHTML=`إجمالي تسبيحاتك المسجلة: ${arabicDigits(count)}<br>${days.length?'آخر إنجازاتك: '+days.map(([d,n])=>`${d}: ${arabicDigits(n)}`).join(' · '):'سيظهر سجل أهدافك هنا.'}`;};draw();
 $('#countBtn').onclick=()=>{count++;session++;localStorage.setItem('noorTasbeeh',count);localStorage.setItem('noorTasbeehSession',JSON.stringify({date:today,count:session}));if(vibrate.checked&&navigator.vibrate)navigator.vibrate(18);if(session===Number(goal.value)){toast('أحسنت! وصلت لهدف الجلسة، تقبل الله منك.');history[new Date().toLocaleDateString('en-CA')]=(history[new Date().toLocaleDateString('en-CA')]||0)+session;localStorage.setItem('noorTasbeehHistory',JSON.stringify(history));}draw()};
 $('#resetCount').onclick=()=>{if(!confirm('إعادة تصفير العداد الحالي؟'))return;count=0;session=0;localStorage.setItem('noorTasbeeh',0);localStorage.setItem('noorTasbeehSession',JSON.stringify({date:today,count:0}));draw()};$('#tasbeehSelect').onchange=e=>$('#tasbeehPhrase').textContent=e.target.value;goal.onchange=draw;
}
function setupPrayer(){
 const load=async(lat,lon,label)=>{try{const d=await (await fetch(`https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lon}&method=5`)).json();const t=d.data.timings;const names=[['الفجر','Fajr'],['الشروق','Sunrise'],['الظهر','Dhuhr'],['العصر','Asr'],['المغرب','Maghrib'],['العشاء','Isha']];$('#prayerTimes').innerHTML=names.map(([ar,en])=>`<div class="prayer-card"><span>${ar}</span><b>${t[en]}</b></div>`).join('');$('#locationText').textContent=label||'مواقيت الصلاة حسب موقعك';window.noorCoords={lat,lon};window.noorPrayerTimings=t;updateNextPrayer(t);}catch(e){toast('تعذر تحميل مواقيت الصلاة')}};
 const locate=()=>{if(!navigator.geolocation){toast('المتصفح لا يدعم تحديد الموقع');return}navigator.geolocation.getCurrentPosition(p=>load(p.coords.latitude,p.coords.longitude,'موقعك الحالي'),()=>toast('لم نتمكن من تحديد موقعك. اسمح بإذن الموقع.'),{enableHighAccuracy:true,timeout:12000})};
 $('#locateBtn').onclick=locate;$('#qiblaBtn').onclick=()=>{if(!window.noorCoords){toast('حدد موقعك أولًا');return}const {lat,lon}=window.noorCoords;const rad=x=>x*Math.PI/180;const qlat=rad(21.4225),qlon=rad(39.8262),p1=rad(lat),p2=rad(lon);const y=Math.sin(qlon-p2),x=Math.cos(p1)*Math.tan(qlat)-Math.sin(p1)*Math.cos(qlon-p2);const deg=(Math.atan2(y,x)*180/Math.PI+360)%360;$('#qiblaNeedle').style.transform=`rotate(${deg}deg)`;$('#qiblaDegree').textContent=`${Math.round(deg)}° من الشمال`};
 // Egypt fallback coordinates; user can replace with precise geolocation.
 load(31.1107,30.9398,'مواقيت تقريبية لدسوق — حدّد موقعك للدقة');
}

function updateNextPrayer(t){
 const names=[['الفجر','Fajr'],['الظهر','Dhuhr'],['العصر','Asr'],['المغرب','Maghrib'],['العشاء','Isha']];
 const now=new Date();let upcoming=names.map(([ar,en])=>{const [hh,mm]=String(t[en]).split(':').map(Number);const d=new Date();d.setHours(hh,mm,0,0);return {ar,date:d}}).find(x=>x.date>now);
 if(!upcoming){const [hh,mm]=String(t.Fajr).split(':').map(Number);const d=new Date();d.setDate(d.getDate()+1);d.setHours(hh,mm,0,0);upcoming={ar:'الفجر',date:d};}
 const diff=Math.max(0,upcoming.date-now),hours=Math.floor(diff/3600000),mins=Math.floor(diff%3600000/60000),secs=Math.floor(diff%60000/1000);
 $('#nextPrayerName').textContent=upcoming.ar;$('#nextPrayerCountdown').textContent=`متبقي ${arabicDigits(String(hours).padStart(2,'0'))}:${arabicDigits(String(mins).padStart(2,'0'))}:${arabicDigits(String(secs).padStart(2,'0'))}`;
}
setInterval(()=>{if(window.noorPrayerTimings)updateNextPrayer(window.noorPrayerTimings)},1000);

async function setupDailyVerse(){try{const d=await getJSON(`${API}/ayah/13:28/quran-uthmani`);$('#dailyVerse').textContent=`﴿ ${d.text} ﴾`;$('#dailyVerseRef').textContent=`سورة الرعد · ${arabicDigits(d.numberInSurah)}`}catch(e){}}

// Khatma planner: stores progress locally on this device.
const KHATMA_TOTAL=604;
function setupKhatma(){
 const saved=JSON.parse(localStorage.getItem('noorKhatma')||'{"days":30,"pages":0}');
 const days=$('#khatmaDays');days.value=String(saved.days||30);
 function draw(){const d=Number(days.value),pages=Math.min(KHATMA_TOTAL,Math.max(0,saved.pages||0)),pct=Math.round(pages/KHATMA_TOTAL*100);$('#khatmaPageGoal').textContent=arabicDigits(Math.ceil(KHATMA_TOTAL/d));$('#khatmaDone').textContent=`${arabicDigits(pages)} من ${arabicDigits(KHATMA_TOTAL)} صفحة`,$('#khatmaPercent').textContent=`${arabicDigits(pct)}٪`,$('#khatmaProgress').style.width=pct+'%';localStorage.setItem('noorKhatma',JSON.stringify({days:d,pages}));}
 days.onchange=()=>{saved.days=Number(days.value);draw()};$('#khatmaDoneBtn').onclick=()=>{saved.pages=Math.min(KHATMA_TOTAL,(saved.pages||0)+Math.ceil(KHATMA_TOTAL/Number(days.value)));draw();toast(saved.pages>=KHATMA_TOTAL?'مبارك! أتممت صفحات الختمة':'تقبل الله منك، تم تسجيل ورد اليوم')};$('#khatmaReset').onclick=()=>{saved.pages=0;draw();toast('بدأنا ختمة جديدة، بالتوفيق')};draw();
}
function setupHadith(){
 const items=[
  ['إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى.','صحيح البخاري · حديث ١','متفق عليه'],
  ['مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الْآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ.','صحيح البخاري · حديث ٦٠١٨','متفق عليه'],
  ['لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ.','صحيح البخاري · حديث ١٣','متفق عليه'],
  ['مَنْ لَا يَرْحَمُ لَا يُرْحَمُ.','صحيح البخاري · حديث ٥٩٩٧','صحيح'],
  ['الطُّهُورُ شَطْرُ الْإِيمَانِ.','صحيح مسلم · حديث ٢٢٣','صحيح'],
  ['مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا، سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ.','صحيح مسلم · حديث ٢٦٩٩','صحيح']
 ];
 $('#hadithList').innerHTML=items.map(([t,src,grade])=>`<article class="hadith-card panel"><span class="hadith-star">۞</span><p>${t}</p><div class="hadith-source"><span>${src}</span><b>${grade}</b></div><button class="text-btn copy-hadith" type="button">نسخ الحديث</button></article>`).join('');
 $$('.copy-hadith').forEach((b,i)=>b.onclick=async()=>{try{await navigator.clipboard.writeText(items[i][0]+' — '+items[i][1]);toast('تم نسخ الحديث')}catch(e){toast('تعذر النسخ من المتصفح')}});
}
function setupNotifications(){
 const time=$('#reminderTime'),status=$('#notificationStatus');const saved=localStorage.getItem('noorReminderTime');if(saved)time.value=saved;
 let last='';async function enable(){if(!('Notification'in window)){toast('المتصفح لا يدعم الإشعارات');return}const permission=await Notification.requestPermission();if(permission!=='granted'){status.textContent='لم تسمح بالإشعارات';toast('يرجى السماح بالإشعارات من إعدادات المتصفح');return}localStorage.setItem('noorReminderTime',time.value);status.textContent=`التذكير مفعّل يوميًا الساعة ${time.value} أثناء فتح الموقع`;notifyCheck();toast('تم تفعيل التذكير')}
 $('#enableNotifications').onclick=enable;
 function notifyCheck(){if(Notification.permission!=='granted')return;const now=new Date(),hh=String(now.getHours()).padStart(2,'0'),mm=String(now.getMinutes()).padStart(2,'0'),key=now.toDateString()+time.value;if(hh+':'+mm===time.value&&last!==key){last=key;new Notification('نور — تذكير يومي',{body:'حان وقت وردك من القرآن والذكر 🌿',icon:'assets/logo.svg'});}}
 setInterval(notifyCheck,15000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)notifyCheck()});
 if(saved&&Notification.permission==='granted')status.textContent=`التذكير مضبوط على ${time.value} عند فتح الموقع`;
}
function setupOffline(){
 if('serviceWorker'in navigator && (location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('./sw.js').then(()=>console.info('NOOR offline cache ready')).catch(()=>{});
 const install=document.createElement('button');install.className='install-app-btn';install.type='button';install.textContent='＋ تثبيت نور';install.hidden=true;$('.top-actions').prepend(install);let promptEvent;
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;install.hidden=false});install.onclick=async()=>{if(!promptEvent)return;promptEvent.prompt();await promptEvent.userChoice;promptEvent=null;install.hidden=true};
}


function setupJourney(){
 const taskLabels=['صلاة الفجر في وقتها','ورد من القرآن الكريم','أذكار الصباح أو المساء','تسبيح واستغفار'];
 const todayKey=new Date().toISOString().slice(0,10);
 let daily=JSON.parse(localStorage.getItem('noorDailyTasks')||'{}');if(daily.date!==todayKey)daily={date:todayKey,done:[]};
 const tasks=$('#dailyTasks');
 function drawTasks(){tasks.innerHTML=taskLabels.map((t,i)=>`<label class="task-row"><input type="checkbox" data-task="${i}" ${daily.done.includes(i)?'checked':''}><span>${t}</span></label>`).join('');tasks.querySelectorAll('input').forEach(c=>c.onchange=()=>{const i=Number(c.dataset.task);daily.done=c.checked?[...new Set([...daily.done,i])]:daily.done.filter(x=>x!==i);localStorage.setItem('noorDailyTasks',JSON.stringify(daily));drawProgress()});drawProgress()}
 function drawProgress(){const n=daily.done.length;$('#dailyProgress').style.width=(n/4*100)+'%';$('#dailyProgressText').textContent=`${arabicDigits(n)} من ٤ مهام مكتملة`}
 drawTasks();
 const hifz=JSON.parse(localStorage.getItem('noorHifz')||'null');if(hifz){$('#hifzSurah').value=hifz.surah||'';$('#hifzAyah').value=hifz.ayah||'';$('#hifzStatus').textContent=`آخر تقدم محفوظ: ${hifz.surah} — الآية ${arabicDigits(hifz.ayah)}`}
 $('#saveHifz').onclick=()=>{const surah=$('#hifzSurah').value.trim(),ayah=Number($('#hifzAyah').value);if(!surah||!Number.isInteger(ayah)||ayah<1||ayah>286){toast('اكتب اسم السورة ورقم آية صحيحًا');return}localStorage.setItem('noorHifz',JSON.stringify({surah,ayah,updated:new Date().toISOString()}));$('#hifzStatus').textContent=`آخر تقدم محفوظ: ${surah} — الآية ${arabicDigits(ayah)}`;toast('تم حفظ تقدم الحفظ على جهازك')};
 const hijri=new Intl.DateTimeFormat('ar-EG-u-ca-islamic', {day:'numeric',month:'long',year:'numeric'});$('#hijriDate').textContent=hijri.format(new Date());$('#gregorianDate').textContent=new Intl.DateTimeFormat('ar-EG',{dateStyle:'full'}).format(new Date());
 const font=$('#ayahFontSize'),out=$('#fontSizeValue');const savedFont=Number(localStorage.getItem('noorAyahFontSize')||24);font.value=savedFont;applyFont(savedFont);font.oninput=()=>applyFont(Number(font.value));$('#resetFontSize').onclick=()=>{font.value=24;applyFont(24)};function applyFont(v){out.textContent=arabicDigits(v);document.documentElement.style.setProperty('--quran-font-size',v+'px');localStorage.setItem('noorAyahFontSize',v)}
 const notes=$('#personalNotes');notes.value=localStorage.getItem('noorPersonalNotes')||'';$('#savePersonalNotes').onclick=()=>{localStorage.setItem('noorPersonalNotes',notes.value);$('#notesStatus').textContent='تم حفظ ملاحظاتك على هذا الجهاز ✓';toast('تم حفظ الملاحظات')};
 const saved=JSON.parse(localStorage.getItem('noorSavedAyahs')||'[]');function drawSaved(){const el=$('#savedAyahs');el.innerHTML=saved.length?saved.map((a,i)=>`<div class="saved-ayah"><p>${a.text}</p><small>${a.ref}</small><textarea rows="2" data-note="${i}" placeholder="ملاحظتك على الآية...">${a.note||''}</textarea><div class="inline-actions"><button class="text-btn" data-save-note="${i}">حفظ الملاحظة</button><button class="text-btn" data-remove="${i}">حذف الآية</button></div></div>`).join(''):'<p class="muted">لم تحفظ آيات بعد. اضغط على أي آية في المصحف لحفظها.</p>';el.querySelectorAll('[data-save-note]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.saveNote);saved[i].note=el.querySelector(`[data-note="${i}"]`).value;localStorage.setItem('noorSavedAyahs',JSON.stringify(saved));toast('تم حفظ ملاحظة الآية')});el.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{saved.splice(Number(b.dataset.remove),1);localStorage.setItem('noorSavedAyahs',JSON.stringify(saved));drawSaved()})}drawSaved();
 $('#ayahContainer').addEventListener('click',e=>{const b=e.target.closest('.ayah-save');if(!b)return;const text=b.textContent.trim(),ref=`${$('#currentSurah').textContent} — الآية ${b.dataset.ayah}`;if(saved.some(x=>x.ref===ref)){toast('الآية محفوظة بالفعل');return}saved.unshift({text,ref});localStorage.setItem('noorSavedAyahs',JSON.stringify(saved));drawSaved();toast('تم حفظ الآية في آياتي المحفوظة')});
 const getCard=()=>{const t=$('#shareAyahText').value.trim(),r=$('#shareAyahRef').value.trim();return t?(r?`﴿ ${t} ﴾\n${r}\n— نور`:`﴿ ${t} ﴾\n— نور`):''};
 $('#copyAyahCard').onclick=async()=>{const card=getCard();if(!card){toast('اكتب الآية أولًا');return}try{await navigator.clipboard.writeText(card);toast('تم نسخ بطاقة الآية')}catch(e){toast('تعذر النسخ من المتصفح')}};
 $('#shareAyahCard').onclick=async()=>{const card=getCard();if(!card){toast('اكتب الآية أولًا');return}if(navigator.share){try{await navigator.share({title:'آية من القرآن الكريم — نور',text:card})}catch(e){}}else{try{await navigator.clipboard.writeText(card);toast('المشاركة غير مدعومة هنا؛ تم نسخ النص بدلًا منها')}catch(e){toast('المشاركة غير مدعومة في هذا المتصفح')}}};
 async function search(){const q=$('#quranGlobalSearch').value.trim();if(q.length<2){toast('اكتب كلمتين على الأقل للبحث');return}const box=$('#quranSearchResults');box.textContent='جارٍ البحث...';let html='';
  if($('#searchQuran').checked){try{const d=await getJSON(`${API}/search/${encodeURIComponent(q)}/all/ar`);const matches=d.matches||[];html+=matches.slice(0,12).map(m=>`<button class="search-result" data-surah="${m.surah.number}"><span>${m.text}</span><small>القرآن · ${m.surah.name} — الآية ${arabicDigits(m.numberInSurah)}</small></button>`).join('')}catch(e){html+='<p class="muted">تعذر البحث في القرآن حاليًا.</p>'}}
  const local=[];if($('#searchAzkar').checked)Object.entries(azkar).forEach(([group,items])=>items.forEach((z,i)=>{if(z[0].includes(q))local.push({text:z[0],ref:`ذكر / ${group} · ${z[1]}`})}));
  if($('#searchHadith').checked){const hadith=[['إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى.','صحيح البخاري · حديث ١'],['مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الْآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ.','صحيح البخاري · حديث ٦٠١٨'],['لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ.','صحيح البخاري · حديث ١٣'],['مَنْ لَا يَرْحَمُ لَا يُرْحَمُ.','صحيح البخاري · حديث ٥٩٩٧'],['الطُّهُورُ شَطْرُ الْإِيمَانِ.','صحيح مسلم · حديث ٢٢٣']];hadith.forEach(z=>{if(z[0].includes(q))local.push({text:z[0],ref:z[1]})})}
  html+=local.slice(0,16).map(x=>`<div class="search-result"><span>${x.text}</span><small>${x.ref}</small></div>`).join('');box.innerHTML=html||'<p class="muted">لا توجد نتائج مطابقة في الأقسام المختارة.</p>';box.querySelectorAll('[data-surah]').forEach(b=>b.onclick=()=>{const n=Number(b.dataset.surah);document.querySelector('[data-view-link="quran"]')?.click();loadSurah(n)});
 }
 $('#runQuranSearch').onclick=search;$('#quranGlobalSearch').addEventListener('keydown',e=>{if(e.key==='Enter')search()});
}

init();


// NOOR 3.1 — learning academy, knowledge quiz, and daily good-deed tracker.
function setupAcademy(){
 const questions=[
  {level:'easy',q:'كم عدد سور القرآن الكريم؟',o:['١١٠ سور','١١٤ سورة','١٢٠ سورة'],a:1,why:'عدد سور القرآن الكريم ١١٤ سورة.',src:'المصحف الشريف — فهرس السور'},
  {level:'easy',q:'ما السورة التي تُفتتح بها المصاحف؟',o:['سورة البقرة','سورة الفاتحة','سورة الإخلاص'],a:1,why:'سورة الفاتحة هي أول سور المصحف.',src:'المصحف الشريف — ترتيب السور'},
  {level:'easy',q:'في أي شهر يصوم المسلمون صيام الفريضة؟',o:['شعبان','رمضان','شوال'],a:1,why:'قال تعالى: ﴿شَهْرُ رَمَضَانَ الَّذِي أُنزِلَ فِيهِ الْقُرْآنُ﴾.',src:'سورة البقرة، الآية ١٨٥'},
  {level:'medium',q:'كم عدد آيات سورة الفاتحة؟',o:['٥ آيات','٧ آيات','٩ آيات'],a:1,why:'سورة الفاتحة سبع آيات.',src:'المصحف الشريف — سورة الفاتحة'},
  {level:'medium',q:'ما السورة التي لا تبدأ بالبسملة؟',o:['التوبة','الأنفال','يونس'],a:0,why:'سورة التوبة لا تُكتب في أولها البسملة.',src:'المصحف الشريف — سورة التوبة'},
  {level:'medium',q:'ما اسم الغار الذي نزل فيه الوحي أول مرة؟',o:['غار ثور','غار حراء','غار أحد'],a:1,why:'كان نزول الوحي أول مرة في غار حراء.',src:'صحيح البخاري — بدء الوحي'},
  {level:'hard',q:'ما السورة التي وردت فيها البسملة مرتين؟',o:['النمل','النحل','القصص'],a:0,why:'وردت البسملة في افتتاح سورة النمل وفي كتاب سليمان: ﴿إِنَّهُ مِنْ سُلَيْمَانَ وَإِنَّهُ بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ﴾.',src:'سورة النمل، الآية ٣٠'},
  {level:'hard',q:'ما السورة التي تُسمى سورة بني إسرائيل؟',o:['الإسراء','الكهف','مريم'],a:0,why:'من أسماء سورة الإسراء: سورة بني إسرائيل.',src:'كتب التفسير وعلوم القرآن'}
 ];
 let current=null,answered=false,score=Number(localStorage.getItem('noorQuizScore')||0),correct=Number(localStorage.getItem('noorQuizCorrect')||0);
 const stats=$('#quizStats');const drawStats=()=>stats.textContent=`النقاط: ${arabicDigits(score)} · الإجابات الصحيحة: ${arabicDigits(correct)}`;drawStats();
 const qEl=$('#quizQuestion'),opts=$('#quizOptions'),feedback=$('#quizFeedback'),source=$('#quizSource');
 $('#quizStart').onclick=()=>{const level=$('#quizLevel').value;const pool=questions.filter(q=>level==='all'||q.level===level);let next;do{next=pool[Math.floor(Math.random()*pool.length)]}while(pool.length>1&&next===current);current=next;answered=false;feedback.textContent='';source.textContent='';qEl.textContent=current.q;opts.innerHTML=current.o.map((v,i)=>`<button type="button" class="quiz-option" data-answer="${i}">${v}</button>`).join('');opts.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(answered)return;answered=true;const chosen=Number(b.dataset.answer);opts.querySelectorAll('button').forEach((x,i)=>{x.disabled=true;if(i===current.a)x.classList.add('correct');else if(i===chosen)x.classList.add('incorrect')});if(chosen===current.a){correct++;score+=current.level==='hard'?3:current.level==='medium'?2:1;feedback.textContent='إجابة صحيحة، أحسنت!';}else feedback.textContent='ليست الإجابة الصحيحة؛ راجع المعلومة.';localStorage.setItem('noorQuizScore',score);localStorage.setItem('noorQuizCorrect',correct);drawStats();source.textContent=current.why+' — '+current.src;});};
 const deedLabels=['مساعدة شخص','صلة رحم أو سؤال عن قريب','صدقة أو عمل نافع','كلمة طيبة','إماطة أذى عن الطريق','دعاء بظهر الغيب'];
 const today=new Date().toLocaleDateString('en-CA');
 let record=JSON.parse(localStorage.getItem('noorGoodDeeds')||'null');if(!record||record.date!==today)record={date:today,done:[]};
 const deedBox=$('#goodDeeds');
 function drawDeeds(){deedBox.innerHTML=deedLabels.map((label,i)=>`<label class="deed-row"><input type="checkbox" data-deed="${i}" ${record.done.includes(i)?'checked':''}><span>${label}</span></label>`).join('');deedBox.querySelectorAll('input').forEach(input=>input.onchange=()=>{const id=Number(input.dataset.deed);record.done=input.checked?[...new Set([...record.done,id])]:record.done.filter(x=>x!==id);localStorage.setItem('noorGoodDeeds',JSON.stringify(record));drawDeedCount()});drawDeedCount();}
 function drawDeedCount(){$('#deedsCount').textContent=arabicDigits(record.done.length);}
 drawDeeds();
 $('#resetDeeds').onclick=()=>{if(!confirm('هل تريد إعادة تعيين سجل أعمال اليوم؟'))return;record.done=[];localStorage.setItem('noorGoodDeeds',JSON.stringify(record));drawDeeds();toast('تمت إعادة تعيين سجل اليوم')};
 $('#copyDailyVerse').onclick=async()=>{const text='﴿ فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ ﴾ — سورة البقرة، الآية ١٥٢';try{await navigator.clipboard.writeText(text);toast('تم نسخ الآية ومرجعها')}catch(e){toast('تعذر النسخ من المتصفح')}};
}
