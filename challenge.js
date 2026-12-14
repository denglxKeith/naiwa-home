import {icon} from './icons.js';
import {sticker} from './stickers.js';

const illustration = paths => `<svg viewBox="0 0 80 80" aria-hidden="true" stroke="#683b21" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${paths}</svg>`;
const ingredients = [
  ['番茄', illustration(`
    <path d="M39 22C5 9-6 68 32 70Q40 74 48 70C83 70 79 11 39 22Z" fill="#ff5142"/>
    <path d="M11 45Q30 73 55 60Q67 54 69 40Q71 65 48 68Q18 73 11 45" fill="#d43228" stroke="none"/>
    <path d="M38 23Q39 14 36 9L42 8Q46 14 43 20Q53 13 61 17L51 24Q60 25 62 33L44 28L36 38L33 29L18 31L28 23L21 16Z" fill="#86c144"/>
    <path d="M18 44Q19 38 24 37" stroke="#ffdda7" fill="none" stroke-width="5"/>
  `)],
  ['蘑菇', illustration(`
    <path d="M29 40C30 50 10 70 39 71C68 70 50 51 50 39Z" fill="#fff5d8"/>
    <path d="M30 43L27 54Q41 50 53 56L49 43" fill="#e8c595" stroke="none"/>
    <path d="M8 34C20 2 59 1 72 33Q79 51 58 48Q40 44 22 48Q2 51 8 34Z" fill="#c27b3f"/>
    <path d="M9 37Q28 45 69 31Q77 50 57 46Q40 41 23 46Q6 49 9 37Z" fill="#a65631" stroke="none"/>
    <path d="M21 28Q25 22 32 20" stroke="#ffdea1" fill="none" stroke-width="5"/>
    <path d="M41 27L51 19M42 20L50 26" stroke="#ffe5b5" stroke-width="3.5"/>
  `)],
  ['玉米', illustration(`<g transform="rotate(26 40 40)">
    <path d="M20 48C10-6 68-6 60 48L39 68Z" fill="#ffc835"/>
    <path d="M31 14Q27 26 32 50M41 10V54M50 15Q53 22 50 47M21 24Q39 20 59 24M20 34Q40 30 60 34M20 44Q40 40 60 44" stroke="#d98b1a" stroke-width="2.5" fill="none"/>
    <path d="M27 26L29 19" stroke="#fff6aa" stroke-width="5"/>
    <path d="M31 59Q33 37 69 29C61 36 71 64 44 66Z" fill="#65aa50"/>
    <path d="M36 67Q9 62 11 32Q44 43 47 66L45 72H35Z" fill="#a5d74e"/>
    <path d="M25 48L37 59" stroke="#639c35" fill="none"/>
  </g>`)]
];
const bobber = illustration(`
  <path d="M40 8V72" stroke-width="6"/>
  <path d="M39 16C21 17 10 59 40 59C70 59 59 17 39 16Z" fill="#ff5d43"/>
  <path d="M22 38H58Q59 59 40 59Q21 59 22 38Z" fill="#fff7d4"/>
  <path d="M32 30L35 25" stroke="#ffdea1" stroke-width="4"/>
`);

// The last segment closes the five-pointed constellation automatically.
const stars = [[50,15],[71,83],[16,40],[84,40],[29,83]];
const sky = `<div class="mini-sky">
  <span class="mini-moon">${sticker('moon')}</span>
  ${Array.from({length:48},(_,i)=>`<i style="left:${(23*i+11)%100}%;top:${(i*i*11+i*17+27)%99}%;opacity:${.2+i%5*.13};width:${i%3+1}px"></i>`).join('')}
  <div class="mini-constellation">
    <svg class="mini-trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polyline fill="none" stroke="#ffe880" stroke-linejoin="round" stroke-width="3" vector-effect="non-scaling-stroke"/>
    </svg>
    ${stars.map(([x,y],i)=>`<button type="button" class="mini-star" data-pick="${i}" aria-label="第 ${i+1} 颗星" style="left:${x}%;top:${y}%">${icon('star')}<b>${i+1}</b></button>`).join('')}
  </div>
</div>`;
const order = [2,0,1];
const kitchen = `<div class="mini-recipe">
  <span class="mini-pot">${sticker('soup')}</span>
  ${ingredients.map(([name],i)=>`<span class="mini-step"><b>${i+1}</b>${name}</span>`).join('')}
</div>
<div class="mini-shelf">${order.map(i=>`<button type="button" class="mini-food" data-pick="${i}">${ingredients[i][1]}${ingredients[i][0]}<span class="mini-tick">${icon('check')}</span></button>`).join('')}</div>`;
const pond = `<div class="mini-pond">
  <span class="mini-koi">${sticker('fish')}</span>
  <div class="mini-track"><div class="mini-band"></div><span class="mini-float">${bobber}</span></div>
</div>
<button type="button" class="mini-reel" data-pick="0">收线 <kbd>空格</kbd></button>`;
const layout = {
  cook: ['按食谱顺序，把食材放进锅里',kitchen],
  stars: ['按 1 到 5 的顺序点亮星星',sky],
  fish: ['浮漂进入绿色区域时，点「收线」',pond]
};

export function startChallenge(type, container, onSuccess, play) {
  const [guide, content] = layout[type];
  container.innerHTML = `<div class="mini-game"><div class="mini-guide" aria-live="polite">${guide}</div>${content}</div>`;
  const board = container.firstElementChild;
  const hint = board.querySelector('.mini-guide');
  const choices = [...board.querySelectorAll('[data-pick]')];
  let step = 0, complete = false, disposed = false, frame, finish, progress = 0;
  const reel = board.querySelector('.mini-reel');
  const float = board.querySelector('.mini-float');
  const recipe = board.querySelectorAll('.mini-step');
  const trail = board.querySelector('polyline');
  const pot = board.querySelector('.mini-pot');
  const signal = new AbortController();

  function cleanup() {
    disposed = true;
    signal.abort();
    clearTimeout(finish);
    cancelAnimationFrame(frame);
  }
  function win(message) {
    complete = true;
    cancelAnimationFrame(frame);
    hint.textContent = message;
    board.classList.add('mini-won');
    finish = setTimeout(()=>{
      if (disposed || !container.contains(board)) return;
      cleanup();
      onSuccess();
    },680);
  }
  function nudge(node) {
    node.animate?.([{translate:'0px'},{translate:'-5px'},{translate:'4px'},{translate:'0px'}],{duration:230});
  }
  function markNext() {
    recipe[step]?.classList.add('mini-current');
    if (trail) choices[step]?.classList.add('mini-current');
  }
  function choose(button) {
    if (complete || disposed || button.disabled) return;
    const i = Number(button.dataset.pick);
    if (reel) {
      if (progress >= 33 && progress <= 67) {
        play('water');
        reel.textContent = '锦鲤来啦！';
        win('小鱼凑过来，亲了亲浮漂！');
      } else {
        play('tap');
        nudge(reel);
        hint.textContent = '差一点！等浮漂游到绿色区域';
      }
      return;
    }
    if (i !== step) {
      play('rustle');
      nudge(button);
      hint.textContent = trail ? `下一颗是 ${step+1} 号星星` : `先放${ingredients[step][0]}，汤会更香哦`;
      return;
    }
    const keepFocus = button.matches(':focus-visible');
    button.disabled = true;
    button.classList.remove('mini-current');
    button.classList.add('mini-checked');
    if (trail) {
      play('chime');
      button.querySelector('b').innerHTML = icon('check');
      step += 1;
      const lit = stars.slice(0,step);
      if (step === 5) lit.push(stars[0]);
      trail.setAttribute('points',lit.map(p=>p.join(',')).join(' '));
      if (step === 5) return win('五颗小星星，连成一颗大星星！');
      hint.textContent = `再点亮 ${step+1} 号星星`;
    } else {
      play('soup');
      const badge=recipe[step];
      badge.classList.remove('mini-current');
      badge.classList.add('mini-checked');
      badge.querySelector('b').innerHTML = icon('check');
      pot.animate?.([{transform:'scale(1)'},{transform:'rotate(-9deg) scale(1.18)'},{transform:'rotate(7deg)'},{transform:'scale(1)'}],{duration:360});
      step += 1;
      if (step === ingredients.length) return win('咕嘟咕嘟，番茄浓汤煮好啦！');
      hint.textContent = `接下来放${ingredients[step][0]}`;
    }
    markNext();
    if (keepFocus) choices.find(b=>Number(b.dataset.pick)===step)?.focus({preventScroll:true});
  }
  choices.forEach(b=>b.addEventListener('click',()=>choose(b),{signal:signal.signal}));
  document.addEventListener('keydown',e=>{
    if (disposed || e.ctrlKey || e.altKey || e.metaKey) return;
    const ok = e.code === 'Space' || e.key === 'Enter';
    const digit = Number(e.key);
    if (ok && e.target.closest?.('button') && !board.contains(e.target)) return;
    const button = ok ? (reel || e.target.closest?.('[data-pick]')) :
      choices.find(b=>Number(b.dataset.pick)===digit-1);
    if (!button) return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) choose(button);
  },{capture:true,signal:signal.signal});

  markNext();
  if (reel) {
    const start = performance.now();
    function drift(t) {
      if (disposed || complete) return;
      progress = 50-46*Math.cos((t-start)*Math.PI/2350);
      float.style.left = progress+'%';
      const ready = progress>=33 && progress<=67;
      reel.classList.toggle('mini-ready',ready);
      frame = requestAnimationFrame(drift);
    }
    drift(start);
  }
  choices[0].focus({preventScroll:true});
  return cleanup;
}
