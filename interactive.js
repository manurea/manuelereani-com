'use strict';
function paperVisual(row){
 const exact=[['trust and domain','risk'],['when should ai defer','ceii'],['pollen','air'],['bayes','tree'],['n-gram','paths'],['hay fever','pollen'],['chatbot systems','plot'],['geospatial','districts'],['estimators','districts']].find(([s])=>row.title.toLowerCase().includes(s));
 let name=exact?exact[1]:'';
 if(!name)return '';
 return '<img alt="" class="paper-mark" width="120" height="80" loading="lazy" src="media/'+name+'.webp">'
}
function playClip(id){
 const spec={seminar:['AI for small businesses','seminar','Hong Kong · 30 seconds','At The Hive, I introduce the four themes of our seminar, from AI terminology and history to integration and automation.'],jobmarket:['Will AI take most jobs?','jobmarket','Sapiomatic · 19 seconds','An excerpt from our interview on the future of work.'],jobtransformation:['Which jobs are changing?','jobtransformation','Sapiomatic · 34 seconds','I discuss how tasks may change, and some of the roles emerging around AI.']}[id];
 if(!spec)return;
 const [title,file,meta,desc]=spec,silent=file!=='seminar';
 const player='<video controls playsinline preload="metadata" class="'+(silent?'vertical':'wide')+'" poster="media/'+file+'.webp" src="media/'+file+'.mp4" aria-label="'+safe(title)+'"><track kind="captions" label="English" srclang="en" '+(silent?'':'default ')+'src="media/'+file+'.vtt"></video>';
 openBox(meta,title,player+'<p class="note">'+desc+(silent?' This clip is silent and has on-screen captions.':'')+'</p><div class="refs"><a href="watch/'+file+'/">Read transcript</a>'+(silent?link('Watch with sound on Instagram','https://www.instagram.com/sapiomatic/reel/DQCXiKhiaWZ/'):'')+'<a href="media/'+file+'.mp4">Open MP4</a></div>');
 const v=$('#inside video');v.addEventListener('error',()=>{$('#inside .note').textContent='This browser could not load the clip. Try the MP4 link or read the transcript.'});v.play().catch(()=>{});
}
function extraDemo(key,el){
 const area=document.createElement('div');area.className='demo extras';el.querySelector('p').after(area);
 const options=(names,draw)=>{area.innerHTML='<div class="filters"></div><div class="response" aria-live="polite"></div><small>Illustrative example · Independent of the study data</small>';const change=name=>draw(names.indexOf(name),$('.response',area)); tabs($('.filters',area),names,names[0],change);change(names[0])};
 if(key==='review')options(['Request sent','Acknowledged','Assigned to a reviewer'],(i,out)=>{
  out.innerHTML='<div class="process">'+['You','Help desk','Reviewer'].map((s,j)=>'<span class="'+(j<=i?'on':'')+'">'+s+'</span>').join('')+'</div><p>'+['A sent receipt confirms that a message left your device. Who has it?','The service confirms receipt. You still have no evidence that a human will look at it.','A named human has accepted the case. The outcome is still open.'][i]+'</p>'
 });
 if(key==='air')options(['By day','Weekly means'],(i,out)=>{
  const vals=[12,13,18,85,9,8,11,21,23,24,26,22,19,26,14,13,21,11,64,6,7,11,12,13,10,18,14,13];
  const v=i?[0,7,14,21].map(j=>vals.slice(j,j+7).reduce((a,b)=>a+b)/7):vals;
  out.innerHTML='<div class="columns" aria-hidden="true">'+v.map(x=>'<i style="height:'+x+'%"></i>').join('')+'</div><p>'+ (i?'The second week has the highest average, 23.0.':'Day 4 has the highest individual reading, 85. What happens when you group days by week?')+'</p>';
 });
 if(key==='map')options(['Nearby monitors','No nearby monitors'],(i,out)=>{
  out.innerHTML='<div class="map-demo">'+Array.from({length:25},(_,j)=>'<span class="'+(j===12?'target':(i?[2,22]:[7,13]).includes(j)?'on':'')+'">'+(j===12?'?':(i?[2,22]:[7,13]).includes(j)?(j<12?i?14:12:i?28:18):'')+'</span>').join('')+'</div><p>'+(i?'The next ring has readings of 14 and 28. Their mean is 21.':'The first ring has readings of 12 and 18. Their mean is 15.')+'</p>'
 });
 if(key==='alarm'){
  area.innerHTML='<strong>Reveal the values in any order.</strong><div class="branches"></div><p aria-live="polite">Your sequence will appear here.</p><button class="textlink">Start again</button><p class="note">Fictional example · 1,000 cases</p>';
  let visited=[];function reset(){visited=[];$('.branches',area).innerHTML=['Fire, alarm','Fire, no alarm','No fire, alarm','No fire, no alarm'].map((x,i)=>'<button data-index="'+i+'">'+x+'<b>?</b></button>').join('');$('p',area).textContent='Your sequence will appear here.'}
  reset();$('.textlink',area).onclick=reset;$('.branches',area).onclick=e=>{let b=e.target.closest('button');if(!b||b.disabled)return;visited.push(b.firstChild.textContent);b.disabled=true;$('b',b).textContent=[9,1,27,963][Number(b.dataset.index)];$('p',area).textContent=visited.join(' · ')+(visited.length===4?' — 9 of the 36 alarms occurred during a fire.':'')}
 }
 if(key==='path')options(['Path A','Path B'],(i,out)=>{
  const p=[[68,62],[267,62],[460,62],[266,172]],labels=['All','Low','High','Low + rain'],walk=i?[0,1,3,1,3]:[0,1,3,0,3];out.innerHTML='<svg class="routes" viewBox="0 0 530 235" aria-hidden="true">'+p.map(([x,y],j)=>'<rect x="'+(x-65)+'" y="'+(y-30)+'" width="130" height="60" rx="8" fill="#d6e0ed"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle">'+labels[j]+'</text>').join('')+'<polyline fill="none" stroke="#6435ce" stroke-width="4" points="'+walk.map((j,k)=>[p[j][0]+k*6,p[j][1]+20].join(',')).join(' ')+'" pathLength="1"/></svg><p>'+walk.map(x=>labels[x]).join(' · ')+'</p>'
 });
 if(key==='creative')options(['No suggested score','Show suggested score'],(i,out)=>{
  // Keep one slider for the lifetime of the dialog. Toggle only the suggested score.
  if(!out.firstElementChild){
   out.innerHTML='<blockquote>Every morning the lighthouse keeper climbed the spiral staircase, opened the shutters, and waited for the sea to come back.</blockquote><p class="suggestion" hidden>Suggested score &nbsp; <b>8/10</b></p><div class="rating"><label for="originality">How original is this opening?</label><output for="originality">5/10</output></div><input id="originality" type="range" min="1" max="10" value="5" aria-valuetext="5 out of 10"><small>Your rating stays in this browser until you close the example.</small>';
   const r=$('input',out),score=$('output',out);
   r.oninput=()=>{score.textContent=r.value+'/10';r.setAttribute('aria-valuetext',r.value+' out of 10')};
  }
  $('.suggestion',out).hidden=!i;
 });
}
document.addEventListener('DOMContentLoaded',()=>{
 new IntersectionObserver(([entry])=>gallery.classList.toggle('offscreen',!entry.isIntersecting)).observe(gallery);
 const canvas=$('#days'),ctx=canvas.getContext('2d'),answer=$('#answer'),controls=all('[data-days]');
 let frame=0,progress=0;
 function draw(f){
  ctx.clearRect(0,0,800,500);
  for(let j=0;j<1000;j++){
   const i=(j*443)%1000, k=(j*213)%550;
   const x=10+20*(i%40),y=10+20*Math.floor(i/40);
   const xa=65+28*(k%25),ya=9+23*Math.floor(k/25);
   ctx.fillStyle=j<500?'#ccff68':j<550?'#ff865f':'#606470';
   ctx.globalAlpha=j<550?1:1-f;ctx.beginPath();
   ctx.arc(x+(xa-x)*f,y+(ya-y)*f,5.7+f*2.6,0,Math.PI*2);ctx.fill()
  } ctx.globalAlpha=1
 }
 function choose(low){cancelAnimationFrame(frame);const t0=performance.now(),initial=progress,target=low?1:0;
  controls.forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.days==='low')===low)));
  answer.textContent=low?'500 rainy days out of 550 low-pressure days. The probability is 90.9%.':'The 1,000 days include 450 with high pressure. Try removing them.';
  const tick=t=>{const a=document.documentElement.classList.contains('still')?1:Math.min(1,(t-t0)/830);progress=initial+(target-initial)*(.5-.5*Math.cos(Math.PI*a));draw(progress);if(a<1)frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick)
 }draw(0);controls.forEach(b=>b.onclick=()=>choose(b.dataset.days==='low'));
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('arrived');io.unobserve(e.target)}}),{threshold:.04});
 all('.feature,.prompt,.coursegrid article,.themes article,.duo figure,.aboutgrid>img,.clips,.interviews,#stages button').forEach((e,i)=>{e.style.setProperty('--delay',(i%3)*80+'ms');io.observe(e)});
 const topBar=document.createElement('div');topBar.className='read-progress';$('#header').append(topBar);const scroll=()=>{topBar.style.transform='scaleX('+scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+')'};window.addEventListener('scroll',scroll,{passive:true});scroll();
 const route=()=>{let k=location.hash.slice(1);if(k.startsWith('project-')&&projects.some(p=>'project-'+p.key===k))openProject(k.slice(8))};route();window.addEventListener('hashchange',route);
});
