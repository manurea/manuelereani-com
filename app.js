'use strict';
const $=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>[...p.querySelectorAll(s)];
const icon=n=>'<svg class="ic" aria-hidden="true"><use href="#i-'+n+'"/></svg>';
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const link=(name,url)=>'<a href="'+safe(url)+'" target="_blank" rel="noopener noreferrer">'+safe(name)+'</a>';
for(const a of all('a[href^="https:"]')){a.target='_blank';a.rel='noopener noreferrer'}
const nav=$('#nav'),toggleNav=$('#menu'),navRight=$('.navright'),navLinks=all('a',nav);
const compactNav=matchMedia('(max-width:865px)');
function menu(show){
 nav.classList.toggle('open',show);
 toggleNav.setAttribute('aria-expanded',String(show));
 toggleNav.setAttribute('aria-label',show?'Close navigation':'Open navigation');
}
function layoutNav(){
 // Match keyboard order to the visible layout. Tab follows the disclosure button into the links.
 const focused=nav.contains(document.activeElement)?document.activeElement:null;
 const onToggle=document.activeElement===toggleNav;
 menu(false);
 if(compactNav.matches){
  navRight.after(nav);
  if(focused)toggleNav.focus({preventScroll:true});
 }else{
  if(nav.nextElementSibling!==navRight)navRight.before(nav);
  if(focused||onToggle)(focused||navLinks[0]).focus({preventScroll:true});
 }
}
layoutNav();
compactNav.addEventListener('change',layoutNav);
toggleNav.onclick=()=>menu(!nav.classList.contains('open'));
document.addEventListener('focusin',e=>{
 if(nav.classList.contains('open')&&e.target!==toggleNav&&!nav.contains(e.target))menu(false);
});
document.addEventListener('click',e=>{
 if(nav.classList.contains('open')&&!toggleNav.contains(e.target))menu(false);
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('open')){
  e.preventDefault();menu(false);toggleNav.focus({preventScroll:true});
 }
});
const header=$('#header'),sections=navLinks.map(a=>document.getElementById(a.hash.slice(1)));
let active;
function highlight(){
 let next;
 for(let i=sections.length-1;i>=0;i--){if(sections[i].getBoundingClientRect().top<180){next=navLinks[i];break}}
 header.classList.toggle('scrolled',scrollY>8);
 if(active===next)return;
 active?.classList.remove('active');active?.removeAttribute('aria-current');
 next?.classList.add('active');next?.setAttribute('aria-current','location');
 active=next;
}
window.addEventListener('scroll',highlight,{passive:true});
window.addEventListener('resize',highlight,{passive:true});
function tabs(box,items,current,select){
box.innerHTML=items.map(x=>'<button aria-pressed="'+(x===current)+'">'+safe(x)+'</button>').join('');
all('button',box).forEach((b,i)=>b.onclick=()=>{all('button',box).forEach(n=>n.setAttribute('aria-pressed',b===n));select(items[i])})
}
const gallery=$('#gallery'),more=$('#more-work');
let category='All work',showAll=false;
function drawGallery(){
let list=projects.filter(p=>category==='All work'||category===p.tag);
if(!showAll&&category==='All work')list=list.slice(0,3);
gallery.innerHTML=list.map(p=>'<button class="project" aria-haspopup="dialog" data-project="'+p.key+'"><span class="cover">'+art(p.key)+'</span><span class="kind">'+p.label+' &nbsp; / &nbsp; '+p.year+'</span><strong>'+p.title+'</strong></button>').join('');
more.hidden=category!=='All work';
more.innerHTML=showAll?'Show fewer projects':icon('plus')+'View all '+projects.length+' projects';more.setAttribute('aria-expanded',String(showAll))
}
tabs($('#work-tabs'),['All work','Human–AI','Interaction','Visualisation'],category,x=>{category=x;showAll=false;drawGallery()});
more.onclick=()=>{showAll=!showAll;drawGallery();if(!showAll)$('#work').scrollIntoView();else{const btn=all('.project')[3];btn.focus({preventScroll:true});btn.scrollIntoView({block:'center'})}};
drawGallery();
const dialog=$('#detail'),inside=$('#inside');
function openBox(kind,title,content){
$('#detailType').textContent=kind;inside.innerHTML='<h2 id="detailTitle">'+safe(title)+'</h2>'+content;
if(!dialog.open)dialog.showModal();dialog.scrollTop=0;$('#close').focus({preventScroll:true})
}
$('#close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
dialog.addEventListener('close',()=>{inside.replaceChildren()});
function openProject(key){
let p=projects.find(x=>x.key===key);if(!p)return;
const figs=(p.figs||[]).map(([src,c])=>'<figure><img src="media/'+src+'.webp" alt="'+safe(c)+'"><figcaption>'+safe(c)+'</figcaption></figure>').join('');
const refs=p.links.map(([s,u])=>link(s,u.startsWith('http')?u:'https://doi.org/'+u)).join('');
openBox(p.label+' / '+p.year,p.q,'<p>'+p.text+'</p>'+(p.demo?'<div class="demo"></div>':'')+figs+'<p>'+p.note+'</p><div class="refs">'+refs+'</div>');
if(p.demo)demo(key,$('.demo',inside));else extraDemo(key,inside);
}
function demo(key,box){
const choices=(opts,fn)=>{let row=document.createElement('div');row.className='filters';box.prepend(row);tabs(row,opts,opts[0],fn);fn(opts[0])};
if(key==='forecast'){
box.innerHTML='<div class="grid1000" aria-hidden="true">'+'<i></i>'.repeat(1000)+'</div><small>500 rainy, low pressure · 50 sunny, low pressure · 450 high pressure</small><output aria-live="polite"></output>';
choices(['All days','Low pressure only'],x=>{let low=x!=='All days';$('.grid1000',box).classList.toggle('low',low);$('output',box).textContent=low?'500 of 550 low-pressure days were rainy. That’s 90.9%.':'The full calendar contains 1,000 days. Keep only those with low pressure.'})
}else if(key==='eye'){
box.innerHTML='<div class="comparison"><img src="media/icons.webp" alt="An icon array and key for a fictional screening problem"><img src="media/gaze.webp" alt="Fixations cluster on the key and question"></div><label for="heat">Fixation overlay &nbsp; <b>75%</b></label><input type="range" id="heat" value="75" min="0" max="100"><small>Warmer colours show more fixations. Reani, Manchester doctoral thesis, figures A.5 and 2.4.</small>';
const heat=$('#heat');heat.oninput=()=>{$('.comparison img+img').style.opacity=heat.value/100;$('b',box).textContent=heat.value+'%'};heat.oninput()
}else if(key==='adviser'){
box.innerHTML='<div class="chatbox" aria-live="polite"><strong></strong><p></p></div><small>Illustrative copy for this demonstration. The two research interfaces appear below.</small>';
let name='System ID',tone='Formal';
function render(){$('.chatbox strong').textContent=name==='System ID'?'Advisor 07':'Alex';$('.chatbox p').textContent=tone==='Formal'?'Please select the option that best describes your financial experience.':'Let’s start with you. Which option best describes your financial experience?'}
choices(['Formal','Conversational'],x=>{tone=x;render()});choices(['System ID','Human name'],x=>{name=x;render()})
}else if(key==='web'){
let route='Route A',join=false;
box.innerHTML='<div class="path-grid"></div><output aria-live="polite"></output>';
function refresh(){
let path=(route==='Route A'?'ABCBGH':'AGBCHB').split('').map(c=>join&&'BC'.includes(c)?'B+C':c);
$('.path-grid').innerHTML='ABCDEFGH'.split('').filter(c=>!(join&&c==='C')).map(c=>{let k=join&&c==='B'?'B+C':c;return '<span '+(k==='B+C'?'style="grid-column:span 2"':'')+' class="'+(path.includes(k)?'lit':'')+'">'+k+'</span>'}).join('');
let changes=path.slice(1).filter((v,i)=>v!==path[i]).length;$('output',box).textContent=path.join(' · ')+'  —  '+changes+' changes of region in five steps.'}
choices(['Separate B and C','Merge B and C'],x=>{join=x.startsWith('Merge');refresh()});choices(['Route A','Route B'],x=>{route=x;refresh()})
}else if(key==='chat'){
box.innerHTML='<div id="plots"></div><small>Exploratory plots by Manuele Reani. The study appeared in CHI Extended Abstracts in 2024.</small>';
choices(['Row','Column'],x=>{$('#plots').innerHTML=x==='Row'?'<img src="media/plot.webp" alt="Three exploratory interaction plots on a single row">':[0,1,2].map(i=>'<div style="overflow:hidden;max-width:365px;margin:0 auto 10px"><img style="width:300%;max-width:none;transform:translateX(-'+i*100/3+'%)" src="media/plot.webp" alt="Plot for '+['full data','machine-like chatbot','human-like chatbot'][i]+'"></div>').join('')})
}else if(key==='signal'){
box.innerHTML='<svg viewBox="0 0 600 155" style="width:100%" aria-hidden="true"><path stroke="#4039be" fill="none" stroke-width="4"/></svg><label for="cycle">Illustrative signal frequency</label><input type="range" id="cycle" min="1" max="8" step="0.1" value="3"><small>A new illustration of a changing wave, independent of the study data.</small>';
let r=$('#cycle');r.oninput=()=>$('path',box).setAttribute('d',Array.from({length:601},(_,x)=>(x?'L':'M')+x+' '+(80+55*Math.sin(x*Math.PI*r.value/300))).join(' '));r.oninput()
}}
function dateText(value){
let [y,m,d]=value.split('-');return [d&&Number(d),m&&['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(m)-1],y].filter(Boolean).join(' ')
}
const normalize=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\W_]+/g,' ').trim();
function archive(id,rows,isPub){
let el=$(id),filter='All',expanded=false,query='',limit=isPub?5:5;
const options=isPub?{'All':'','Journals':'Journal','Conferences':'Conference','Other works':'Other'}:{'All':'','Talks':'Talk','Workshops':'Workshop','Media':'Media','Service':'Service'};
el.innerHTML='<div class="tools"><div role="group" aria-label="Filter by type" class="filters"></div><label class="search">'+icon('search')+'<input type="search" placeholder="Search '+(isPub?'publications':'talks and media')+'" aria-label="Search '+(isPub?'publications':'talks and media')+'"></label></div><div class="results"></div><p class="count" aria-live="polite"></p><button class="more btn outline"></button>';
const res=$('.results',el),toggle=$('.more',el),input=$('input',el);
function render(){
const selected=rows.filter(r=>(!options[filter]||r.type===options[filter])&&query.split(' ').every(term=>normalize(Object.values(r).join(' ')).includes(term)));
const view=expanded?selected:selected.slice(0,limit);
res.innerHTML=view.map(r=>{
let when=isPub?r.year:dateText(r.date);
let html='<div class="when">'+when+'<small>'+safe(r.type==='Other'?'Resource':r.type)+'</small></div>';
if(isPub)html+='<div class="paper-info">'+paperVisual(r)+'<h3>'+(r.url?link(r.title,r.url):safe(r.title))+'</h3><p>'+safe(r.authors)+' &nbsp;·&nbsp; <em>'+safe(r.venue)+'</em></p></div>';
else {
const media=r.type==='Media';
const art=[r.picture,r.poster].filter(Boolean).map(name=>'<button class="thumb" data-photo="'+name+'" aria-label="View '+(name===r.poster?'poster':'image')+' for '+safe(r.title)+'"><img loading="lazy" src="media/'+name+'.webp" alt=""></button>').join('');
html+='<details><summary>'+safe(r.title)+'<small>'+safe(r.host)+' &nbsp;·&nbsp; '+safe(r.location)+'</small></summary><p>'+safe(r.summary)+'</p>'+(art?'<div class="thumbs">'+art+'</div>':'')+(r.url?link(media?(r.video?'Transcript':'University interview'):'Event source',r.url):'')+(r.video?link(media?'Play episode':'Watch event',r.video):'')+(media&&r.video?link('LinkedIn excerpt','https://www.linkedin.com/posts/sapiomatic_prof-manuele-reani-was-recently-interviewed-activity-7417142894492454912-3h2i'):'')+'</details>';
}
return '<article class="entry">'+html+'</article>'}).join('');
$('.count',el).textContent=view.length?'Showing '+view.length+' of '+selected.length:'No matches. Try another keyword or category.';
toggle.hidden=selected.length<=limit;toggle.textContent=expanded?'Show fewer':'View all '+selected.length+(isPub?' works':' entries');toggle.setAttribute('aria-expanded',String(expanded))
}
tabs($('.filters',el),Object.keys(options),filter,x=>{filter=x;expanded=false;render()});
input.oninput=()=>{query=normalize(input.value);expanded=!!query;render()};
toggle.onclick=()=>{expanded=!expanded;render();if(!expanded)el.scrollIntoView({block:'start'});else{const a=res.children[limit];a?.scrollIntoView({block:'center'});$('a,summary',a)?.focus({preventScroll:true})}};
render();
return ()=>{input.value='';query='';expanded=false;$('.filters button',el).click();let first=$('details',res);if(first){first.open=true;first.scrollIntoView({block:'center'});$('summary',first).focus({preventScroll:true})}}
}
archive('#pubs',publications,true);const medicalTalk=archive('#events',events,false);
const stages=[
['cgu','Medical AI Forum','Taoyuan','Keynote at Chang Gung University'],
['ceii','CEII 2026','Shenzhen','Opening remarks as Local Chair'],
['klic','KLIC · City University','Hong Kong','Seminar at City University of Hong Kong'],
['cgu-panel','Medical intelligence','Taoyuan','Panel at Chang Gung University','cgu'],
['ceii2','Research session','Shenzhen','CEII at CUHK-Shenzhen','ceii'],
['hive2','Sapiomatic','Hong Kong','With Luca Minciullo at The Hive','hive']
];
const photos=$('#stages');
photos.innerHTML=stages.map(([id,title,city])=>'<button data-photo="'+id+'"><span><img src="media/'+id+'.webp" alt="" loading="lazy"></span><strong>'+safe(title)+'</strong><small>'+safe(city)+'</small></button>').join('');
function viewPhoto(id){
 const index=stages.findIndex(s=>s[0]===id),photo=stages[index];
 const row=events.find(e=>e.picture===(photo?.[4]||id)||e.poster===id);
 if(!row)return;
 const poster=row.poster===id||id==='ceii25';
 const caption=photo?.[3]||row.host;
 const controls=photo?'<div class="directions"><button class="btn outline" id="previous">Previous</button><span>'+(index+1)+' / '+stages.length+'</span><button class="btn outline" id="following">Next</button></div>':'';
 openBox((poster?'Programme':'Photograph')+' / '+dateText(id==='ceii'?'2026-12-12':row.date),photo?.[1]||row.title,'<figure class="press"><img src="media/'+id+'.webp" alt="'+safe(caption)+'"><figcaption>'+safe(caption)+' · '+safe(row.location)+'</figcaption></figure>'+controls+'<p>'+safe(row.summary)+'</p>'+(row.url?link('Event source',row.url):''));
 if(photo){
   function turn(n){viewPhoto(stages[(index+n+stages.length)%stages.length][0]);$(n<0?'#previous':'#following').focus({preventScroll:true})}
   $('#previous').onclick=()=>turn(-1);$('#following').onclick=()=>turn(1)
 }
}
dialog.addEventListener('keydown',e=>{if(!$('#following'))return;if(e.key==='ArrowRight')$('#following').click();if(e.key==='ArrowLeft')$('#previous').click()});
document.addEventListener('click',e=>{
const btn=e.target.closest('button');if(!btn)return;
if(btn.dataset.photo)viewPhoto(btn.dataset.photo);
if(btn.dataset.project)openProject(btn.dataset.project);
if(btn.dataset.event)medicalTalk()
});
function playReel(){
openBox('Silent showreel / 25 seconds','Reading the evidence','<video controls playsinline muted preload="metadata" poster="media/hive.webp" aria-label="Research showreel" src="media/reel.mp4"></video><p class="note">An illustrative gaze path, a weather forecast with 550 low-pressure days, and a scene from our October 2025 Sapiomatic seminar in Hong Kong.</p><a href="watch/reel/">View the film and scene notes</a>');
const player=$('video',inside);
player.addEventListener('error',()=>{
 $('.note',inside).textContent='The video could not load. Open the film page for the recording and scene notes.';
});
player.play().catch(()=>{});
}
// Keep the watch pages available to crawlers, modified clicks and browsers without a dialog API.
if(typeof dialog.showModal==='function'){
 for(const card of all('a[data-film],a[data-reel]')){
  const reel=card.hasAttribute('data-reel');
  if(!reel&&typeof playClip!=='function')continue;
  card.setAttribute('aria-haspopup','dialog');
  card.addEventListener('click',e=>{
   if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   if(reel)playReel();else playClip(card.dataset.film);
   if(dialog.open)e.preventDefault();
  });
 }
}
highlight();
