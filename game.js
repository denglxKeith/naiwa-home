import {rooms,items,route,clip,distance} from './world.js';
import {icon} from './icons.js';
import {sticker} from './stickers.js';
import {AudioGame} from './sound.js';
import {createView} from './render.js';
const $=id=>document.getElementById(id);
const game=$('game'),stage=$('stage'),player=$('player'),shadow=$('shadow'),dest=$('destination'),spots=$('spots');
const overlay=$('overlay'),panel=$('panel'),speech=$('speech');
const W=1672,H=941,rand=Math.random,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const pos=(el,x,y)=>{el.style.left=x/W*100+'%';el.style.top=y/H*100+'%'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const audio=new AudioGame(),sound=name=>audio.sfx(name);
let state={};
try{state=JSON.parse(localStorage.getItem('naiwa.cottage.v1'))||{}}catch{}
const found=new Set(items.filter(i=>Array.isArray(state.found)&&state.found.includes(i.id)).map(i=>i.id));
let room=Object.hasOwn(rooms,state.room)?state.room:'home',p=[...rooms[room].start],yaw=0;
let muted=!!state.muted,crown=state.crown!==false,won=found.size===items.length;
let sx,sy,ox,oy,viewW,viewH;
let near=null,target=null,path=[],steps=0,clock=0,changing=false,mode='',cleanup=null;
let talkTimer,toastTimer,air=false,requestWin=false;
let dragID=null,joy=[0,0],keys=new Set();
let touch=matchMedia('(pointer:coarse)').matches;
const view=createView();
function save(){
  try{localStorage.setItem('naiwa.cottage.v1',JSON.stringify({found:[...found],room,muted,crown}))}catch{}
}
for(const el of document.querySelectorAll('[data-art]'))el.innerHTML=icon(el.dataset.art);
$('crown').innerHTML=icon('crown');
function audioState(){
  $('audio').innerHTML=icon(muted?'mute':'sound');
  $('audio').title=muted?'开启声音':'关闭声音';
  $('audio').setAttribute('aria-label',$('audio').title);
  audio.enable(!muted);
}
audioState();
addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'&&!touch){touch=true;game.classList.add('touch')}
  audio.unlock();
},{capture:true});
$('audio').onclick=()=>{muted=!muted;audioState();if(!muted){audio.unlock();sound('tap')}save()};
$('location').onclick=$('map').onclick=()=>showMap();
$('book').onclick=$('counter').onclick=()=>book();
$('jump').onclick=()=>jump();
$('action').onclick=()=>interact();
function setSize(){
  clearSpeech();
  viewW=game.clientWidth;viewH=game.clientHeight;
  const h=Math.max(viewH,Math.min(viewW/1.88,viewH*1.23));
  const w=Math.max(viewW,h*1.615);
  sx=w/W;sy=h/H;
  oy=(viewH-h)*.62;
  stage.style.width=w+'px';stage.style.height=h+'px';
  track(0,true);
}
function track(dt,instant=false){
  const overflow=Math.max(0,W*sx-viewW);
  const focus=overflow/2+(p[0]-W/2)*sx*Math.min(1,overflow/(W*sx*.54));
  const offset=clamp(focus,0,overflow);
  const next=-offset;
  const before=ox;
  ox=instant||Math.abs(next-ox)<.08?next:ox+(next-ox)*(1-Math.exp(-13*dt));
  if(!instant&&ox===before)return;
  stage.style.transform='translate3d('+ox+'px,'+oy+'px,0)';
  // Keep the side exits visible on narrow screens while tracking the player.
  for(const btn of spots.children){
    const edge=btn.pt.side;
    const safe=edge?Math.min(66,viewW*.15):btn.pt.room?52:38;
    if(!btn.pt.room && viewW/viewH<1.23){
      const center=btn.pt.at[0]*sx+ox;
      btn.style.visibility=(center<-12 || center>viewW+12)?'hidden':'';
      btn.style.left=clamp(center,27,viewW-27)-ox+'px';
      continue;
    }
    btn.style.visibility='';
    btn.style.left=clamp(btn.pt.at[0]*sx,safe-ox,viewW-safe-ox)+'px';
  }
}
addEventListener('resize',setSize);
function sprinkle(){
  const env=$('env'),cfg=rooms[room];
  env.replaceChildren();
  function add(cls,x,y,s){
    const i=document.createElement('i');i.className=cls;pos(i,x,y);
    i.style.animationDelay=-rand()*s+'s';
    i.style.animationDuration=s+'s';env.append(i);return i;
  }
  for(let k=0;k<22;k++){
    const x=rand()*W,y=75+rand()*790;
    const i=add('mote',x,y,5+rand()*8);
    i.style.width=(1.2+rand()*3.1)+'px';
  }
  if(cfg.steam)for(let k=0;k<3;k++){
    const i=add('vapour',cfg.steam[0]+k*11-20,cfg.steam[1],3.5);
    i.style.animationDelay=-k*1.17+'s';
  }
  for(const pt of cfg.stars||[])add('twinkle',...pt,1.65+rand()*3);
  if(room==='garden')for(let k=0;k<7;k++)add('twinkle',1398+rand()*270,475+rand()*117,2.5+rand()*3);
}
function progress(){
  $('count').textContent=found.size;
  $('counter').setAttribute('aria-label','已收集 '+found.size+' / 12，打开星星手册');
  $('crown').style.display=won&&crown?'block':'none';
  for(const b of spots.children){
    const done=found.has(b.pt.id);
    b.classList.toggle('done',done);
    if(b.querySelector('.glint'))b.querySelector('.glint').innerHTML=icon(done?'check':'shine');
  }
}
function renderRoom(){
  const cfg=rooms[room];
  game.dataset.room=room;
  game.classList.toggle('touch',touch);
  $('roomName').textContent=cfg.name;
  $('back').src='./assets/'+room+'.webp';$('back').alt=cfg.name;
  spots.replaceChildren();near=null;
  for(const [n,point] of cfg.spots.entries()){
    const b=document.createElement('button');
    b.pt=point;b.className='spot'+(point.room?' portal':'');
    b.setAttribute('aria-label',point.verb);b.style.setProperty('--dt',(-n*.73)+'s');
    b.innerHTML=(point.room?icon(point.side?'shoe':'door')+point.title:'<span class="glint"></span>')+
      '<span class="tip"><em>E</em>'+point.verb+'</span>';
    pos(b,...point.at);b.onclick=()=>go(point);
    spots.append(b);
  }
  sprinkle();progress();setSize();audio.room(room);
}
renderRoom();
const pictures={};
for(const name in rooms){
  const img=new Image();img.src='./assets/'+name+'.webp';pictures[name]=img;
}
function snack(msg){
  const t=$('toast');t.textContent=msg;t.hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,2300);
}
function resetInput(){
  keys.clear();joy=[0,0];dragID=null;$('knob').style.transform='';
}
function stopAuto(){
  path=[];target=null;dest.style.display='none';
  spots.querySelector('.target')?.classList.remove('target');
}
function clearSpeech(){clearTimeout(talkTimer);speech.hidden=true;$('toast').hidden=true}
function go(pt){
  if(changing||mode)return;
  clearSpeech();resetInput();stopAuto();sound('tap');
  target=pt;
  const btn=[...spots.children].find(b=>b.pt===pt);
  btn?.classList.add('target');
  if(distance(p,clip(room,...pt.to))<93){activate(pt);return}
  walkTo(pt.to);
}
function walkTo(end){
  path=route(room,p,end);pos(dest,...path.at(-1));dest.style.display='block';
}
function jump(){
  if(mode||changing)return;
  if(view.jump()){sound('jump');clearSpeech()}
}
function interact(){
  if(mode||changing)return;
  if(target){go(target);return}
  if(!speech.hidden){clearSpeech();return}
  if(near){activate(near);return}
  let candidate=null,score=Infinity;
  for(const point of rooms[room].spots){
    const cost=distance(p,point.to)+(found.has(point.id)?500:0)+(point.room?210:0);
    if(cost<score){candidate=point;score=cost}
  }
  if(candidate)go(candidate);
}
function activate(pt){
  resetInput();stopAuto();clearSpeech();yaw=0;
  if(pt.room){travel(pt.room,pt);return}
  if(pt.challenge){challenge(pt);return}
  discover(pt);
}
async function travel(id,exit){
  if(changing)return;
  closeModal();resetInput();stopAuto();clearSpeech();
  if(id===room)return;
  changing=true;sound('door');game.classList.add('changing');
  const old=room;
  const img=pictures[id];
  try{await Promise.all([img.decode(),sleep(275)])}catch{
    game.classList.remove('changing');changing=false;snack('房间还没准备好，请再试一次');img.src='./assets/'+id+'.webp';return;
  }
  room=id;const cfg=rooms[id];p=[...cfg.start];
  if(exit){
    const portal=cfg.spots.find(pt=>pt.room===old);
    if(portal)p=clip(id,portal.to[0]*.76+cfg.start[0]*.24,Math.max(portal.to[1]+78,604));
  }
  yaw=0;renderRoom();save();await sleep(110);
  game.classList.remove('changing');changing=false;
}
function burst(x,y,big=false){
  const area=$('effects'),num=big?68:13;
  for(let i=0;i<num;i++){
    const node=document.createElement('i'),r=rand()*6.28;
    const size=big?12+rand()*16:8+rand()*11;
    Object.assign(node.style,{width:size+'px',height:size+'px',left:x+'px',top:y+'px'});
    node.innerHTML=icon(i%3?'shine':'star');area.append(node);
    const dx=Math.cos(r)*(big?viewW*.55:60+rand()*50),dy=Math.sin(r)*(big?viewH*.6:60+rand()*50);
    node.animate([{transform:'scale(.2)'},{transform:'translate('+dx*.8+'px,'+(dy*.8-15)+'px) rotate(105deg)',opacity:1,offset:.65},{transform:'translate('+dx+'px,'+(dy+(big?170:24))+'px) scale(.2) rotate(165deg)',opacity:0}],{duration:big?1600:740,easing:'ease-out',delay:rand()*150,fill:'both'}).finished.then(()=>node.remove());
  }
}
function flyStar(x,y){
  const el=document.createElement('i');el.innerHTML=icon('star');$('effects').append(el);
  const to=$('counter').querySelector('svg').getBoundingClientRect();
  Object.assign(el.style,{width:'46px',height:'46px',left:'-23px',top:'-23px',filter:'drop-shadow(0 0 12px #fff9ba)'});
  const tx=to.left+to.width/2,ty=to.top+to.height/2;
  el.animate([{transform:'translate('+x+'px,'+y+'px) scale(.15)'},{transform:'translate('+x+'px,'+(y-62)+'px) scale(1.4)',offset:.28},{transform:'translate('+(tx*.3+x*.7)+'px,'+(y*.32)+'px) rotate(90deg)',offset:.62},{transform:'translate('+tx+'px,'+ty+'px) scale(.6) rotate(360deg)'}],{duration:820,easing:'ease-in-out',fill:'both'}).finished.then(()=>{
    el.remove();sound('found');$('counter').animate([{scale:1},{scale:1.15},{scale:1}],{duration:340});
  });
}
function discover(pt){
  yaw=0;view.celebrate();sound(pt.sound);
  const fresh=!found.has(pt.id);found.add(pt.id);
  track(0,true);
  const x=clamp(pt.at[0]*sx+ox,32,viewW-32),y=pt.at[1]*sy+oy;
  burst(x,y);
  if(fresh){
    save();progress();flyStar(x,y);
    if(found.size===items.length){won=true;requestWin=true;progress()}
  }
  let msg=pt.voice;
  speech.innerHTML=sticker(pt.id)+'<div><strong>'+pt.title+(fresh?'<span>'+icon('star')+' +1</span>':'')+'</strong><p>'+msg+'</p></div>';
  const width=Math.min(345,viewW-32);
  speech.style.width=width+'px';speech.hidden=false;
  const px=clamp(p[0]*sx+ox,width/2+16,viewW-width/2-16);
  const py=Math.max(speech.offsetHeight+10,(p[1]-height()*(won&&crown?1.17:1))*sy+oy-15);
  speech.style.left=px+'px';speech.style.top=py+'px';
  speech.style.setProperty('--tail',clamp(p[0]*sx+ox-px+width/2,20,width-20)+'px');
  clearTimeout(talkTimer);talkTimer=setTimeout(clearSpeech,4600);
  if(requestWin)setTimeout(()=>{if(requestWin&&!mode&&!changing)victory()},2300);
}
function proximity(){
  const next=rooms[room].spots.filter(pt=>distance(p,pt.to)<(pt.room?117:155)).sort((a,b)=>distance(p,a.to)-distance(p,b.to))[0]||null;
  if(next===near)return;
  near=next;
  $('action').classList.toggle('hot',!!near);
  for(const b of spots.children)b.classList.toggle('near',b.pt===near);
}
function height(){return 309+(p[1]-704)*.395}
function draw(dt,speed){
  track(dt);const h=height()*sy,w=h*1.17;
  const px=p[0]*sx,py=p[1]*sy;
  view.update(clock,dt,speed,yaw,room);
  const z=view.elevation;
  if(air&&z<=.001)sound('land');air=z>.001;
  player.style.width=w+'px';player.style.height=h*1.8+'px';
  player.style.transform='translate3d('+(px-w/2)+'px,'+(py-h*1.63)+'px,0)';
  if(won&&crown)$('crown').style.transform='translate3d('+h*view.head.x+'px,'+h*(1.63-view.head.y-.155)+'px,0) rotate(-6deg)';
  shadow.style.width=h*.73+'px';shadow.style.height=h*.162+'px';
  shadow.style.transform='translate3d('+(px-h*.365)+'px,'+(py-h*.076)+'px,0) scale('+(1-z*.36)+')';
  shadow.style.opacity=1-z*1.5;
}
let last=performance.now();
function frame(now){
  const elapsed=Math.max(0,(now-last)*.001);last=now;
  const dt=Math.min(path.length?.25:.105,elapsed);
  requestAnimationFrame(frame);
  if(document.hidden||mode)return;
  clock+=dt;
  let dx=joy[0],dy=joy[1],speed=0;
  if(!changing){
    const held=(k,a)=>Number(keys.has(k)||keys.has(a));
    dx+=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft');
    dy+=held('KeyS','ArrowDown')-held('KeyW','ArrowUp');
    const len=Math.hypot(dx,dy),step=dt*height()*1.54;
    const old=p;
    if(len>.08){
      stopAuto();clearSpeech();
      yaw=Math.atan2(dx,dy);
      const v=step/Math.max(1,len);
      p=clip(room,p[0]+dx*v,p[1]+dy*v/1.76);
    }else if(path.length){
      const next=path[0],d=distance(p,next);
      dx=next[0]-p[0];dy=next[1]-p[1];
      if(d>.01)yaw=Math.atan2(dx,dy*1.76);
      if(d<=Math.max(step,1)){p=path.shift()}
      else p=clip(room,p[0]+step*dx/d,p[1]+step*dy/d);
      if(!path.length){
        const pt=target;stopAuto();
        if(pt)activate(pt);else yaw=0;
      }
    }
    speed=Math.min(1,distance(old,p)/(step||1));
    if(speed>.12&&!air){
      steps+=speed*dt;
      if(steps>.26){sound('walk');steps=0}
    }
    proximity();
  }
  draw(dt,speed);
}
draw(0,0);requestAnimationFrame(frame);

function dialog(key,title,html,small=false){
  cleanup?.();cleanup=null;clearSpeech();resetInput();stopAuto();mode=key;sound('tap');
  panel.className=small?'compact':'';
  panel.innerHTML='<h2 id="panelHeading">'+title+'</h2><button id="close" class="round enamel" aria-label="关闭">'+icon('close')+'</button>'+html;
  $('close').onclick=()=>closeModal();
  overlay.hidden=false;panel.scrollTop=0;game.classList.add('reading');
  $('close').focus({preventScroll:true});
}
function closeModal(){
  if(!mode)return;
  cleanup?.();cleanup=null;overlay.hidden=true;game.classList.remove('reading');mode='';panel.replaceChildren();resetInput();
  game.focus({preventScroll:true});
  if(requestWin)setTimeout(()=>{if(requestWin&&!mode&&!changing)victory()},1100);
}
overlay.onclick=e=>{if(e.target===overlay)closeModal()};
function showMap(){
  dialog('map',icon('map')+'小屋地图','<div id="places">'+Object.entries(rooms).map(([name,r])=>{
    const n=r.spots.filter(s=>found.has(s.id)).length;
    return '<button class="place press" data-room="'+name+'"><img src="'+pictures[name].src+'" alt=""><span class="caption">'+r.name+'<span>'+icon('star')+n+' / 3</span></span>'+(name===room?'<small>我在这里</small>':'')+'</button>'
  }).join('')+'</div><p class="footnote">点选房间就能前往，找找发光的物件吧。</p>');
  for(const b of panel.querySelectorAll('.place'))b.onclick=()=>travel(b.dataset.room);
}
function book(){
  dialog('book',icon('book')+'星星手册','<div id="collection">'+Object.entries(rooms).map(([k,r])=>
    '<section><h3>'+r.name+'</h3><div class="row">'+r.spots.filter(pt=>!pt.room).map(pt=>
      '<button class="stamp press '+(found.has(pt.id)?'':'unknown')+'" data-r="'+k+'" data-id="'+pt.id+'" aria-label="'+(found.has(pt.id)?pt.title:'寻找'+pt.title)+'">'+sticker(pt.id)+'<span>'+pt.title+'</span></button>'
    ).join('')+'</div></section>').join('')+'</div>'+
    '<div class="bookfoot"><span>'+icon('star')+found.size+' / 12</span>'+(won?'<button id="wear" class="press">'+icon('crown')+(crown?'摘下皇冠':'戴上皇冠')+'</button>':'<small>集齐 12 枚贴纸，解锁小皇冠</small>')+'</div>');
  if($('wear'))$('wear').onclick=()=>{crown=!crown;save();progress();sound('chime');closeModal()};
  for(const btn of panel.querySelectorAll('.stamp'))btn.onclick=()=>{
    const key=btn.dataset.r,point=rooms[key].spots.find(i=>i.id===btn.dataset.id);
    story(key,point);
  };
}
function story(key,pt){
  const got=found.has(pt.id);
  dialog('story',pt.title,'<div class="detail"><div class="stickerBox '+(got?'':'unknown')+'">'+sticker(pt.id)+'</div><p>'+(got?pt.voice:'线索藏在'+rooms[key].name+'里，去试试「'+pt.verb+'」吧。')+'</p>'+
  '<div class="choices"><button class="press secondary" id="return">返回手册</button><button class="primary press" id="search">'+(got?'再玩一次':'去找找')+'</button></div></div>',true);
  $('return').onclick=book;
  $('search').onclick=async()=>{closeModal();if(room!==key)await travel(key);if(room===key)go(pt)};
}
function victory(){
  requestWin=false;crown=true;save();progress();sound('reward');
  dialog('reward','小屋探索完成','<div class="detail"><div class="reward">'+icon('crown')+'<img src="assets/bust.webp" alt="戴上皇冠的奶蛙"></div>'+
    '<p>12 枚贴纸都找到了！<br>这顶小皇冠送给最会发现惊喜的你。</p><button class="primary press" id="resume">戴上皇冠，继续逛逛</button></div>',true);
  $('resume').onclick=()=>closeModal();burst(viewW/2,viewH*.4,true);
}
async function challenge(pt){
  const title={cook:'奶蛙小厨房',stars:'窗边的星星',fish:'池塘小钓手'}[pt.challenge];
  dialog('mini',title,'<div id="mini"></div>',true);
  const box=$('mini');
  try{
    const {startChallenge}=await import('./challenge.js');
    if(!box.isConnected)return;
    cleanup=startChallenge(pt.challenge,box,()=>{if(box.isConnected){closeModal();discover(pt)}},sound);
  }catch(e){if(box.isConnected){console.error(e);closeModal();snack('小玩法还没加载好，请再试一次')}}
}
function onKey(e){
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const key=e.code;
  if(!e.repeat)audio.unlock();
  if(key==='Escape'){
    if(mode)closeModal();else {stopAuto();clearSpeech()}
    e.preventDefault();return;
  }
  if(mode){
    if((key==='KeyM'&&mode==='map')||(key==='KeyB'&&mode==='book'))closeModal();
    if(key==='Tab'){
      const btns=[...panel.querySelectorAll('button:not(:disabled)')];
      const k=btns.indexOf(document.activeElement);
      btns[(k+(e.shiftKey?-1:1)+btns.length)%btns.length]?.focus();e.preventDefault();
    }
    return;
  }
  if(changing)return;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD'].includes(key)){
    // A quick tap between two animation frames should still move one small step.
    if(!keys.has(key)&&!e.repeat){
      stopAuto();clearSpeech();
      const x=['KeyA','ArrowLeft'].includes(key)?-1:['KeyD','ArrowRight'].includes(key)?1:0;
      const y=['KeyW','ArrowUp'].includes(key)?-1:['KeyS','ArrowDown'].includes(key)?1:0;
      yaw=Math.atan2(x,y);
      p=clip(room,p[0]+x*11,p[1]+y*6.25);
      proximity();
    }
    keys.add(key);e.preventDefault();return;
  }
  if(e.repeat)return;
  if(key==='Space'){e.preventDefault();jump()}
  if(key==='KeyM')showMap();
  if(key==='KeyB')book();
  if(key==='KeyE')interact();
}
addEventListener('keydown',onKey);
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',resetInput);
document.addEventListener('visibilitychange',()=>{resetInput();last=performance.now()});
game.addEventListener('pointerdown',e=>{
  if(mode||changing||e.button!==0||e.target.closest('button,#stick,.hud,#speech'))return;
  game.focus({preventScroll:true});
  const x=(e.clientX-ox)/sx,y=(e.clientY-oy)/sy;
  if(!speech.hidden)clearSpeech();
  let hit=null;
  for(const point of rooms[room].spots){
    const [a,b]=point.at;
    if(point.room&&point.side)continue;
    const radius=point.room?124:85;
    const d=Math.hypot((x-a)/radius,(y-b-(point.room?-45:43))/(point.room?157:97));
    if(d<=1&&(!hit||hit.d>d))hit={point,d};
  }
  if(hit){go(hit.point);return}
  if(Math.abs(x-p[0])<height()*.32&&y<p[1]+6&&y>p[1]-height()){
    jump();return;
  }
  stopAuto();clearSpeech();walkTo([x,y]);
});
speech.onclick=clearSpeech;
const stick=$('stick');
function drag(e){
  if(dragID!==e.pointerId)return;
  const r=stick.getBoundingClientRect();
  const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  const rad=r.width*.34,mag=Math.max(rad,Math.hypot(x,y));
  joy=[x/mag,y/mag];
  $('knob').style.transform='translate('+joy[0]*rad+'px,'+joy[1]*rad+'px)';
}
stick.onpointerdown=e=>{
  if(dragID!==null)return;
  dragID=e.pointerId;stick.setPointerCapture(dragID);drag(e);
};
stick.onpointermove=drag;
stick.onlostpointercapture=e=>{if(dragID===e.pointerId)resetInput()};
