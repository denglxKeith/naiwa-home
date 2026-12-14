// Positions use the original 1672 × 941 stage. The two pairs give the
// point of interest on the prop and the walkable approach on the floor.
function item(id,title,verb,at,to,voice,sound,challenge){
  return {id,title,verb,at,to,voice,sound,challenge};
}
function exit(room,name,at,to,side=false){
  return {id:'go-'+room,room,title:name,verb:'去'+name,at,to,side};
}
export const rooms={
  home:{
    name:'阳光客厅',start:[836,704],
    floor:[[88,613],[201,592],[355,565],[535,508],[605,488],[970,486],[1217,481],[1350,510],[1413,525]],
    spots:[
      item('daisy','小花抱枕','翻翻抱枕',[258,304],[298,610],'抱枕底下有颗星星！难怪午睡时总有东西硌着我。','rustle'),
      item('radio','薄荷收音机','听听电台',[718,208],[664,528],'“这里是荷塘电台，下一首歌，送给正在家里散步的奶蛙。”','radio'),
      item('cookie','黄油曲奇','尝块曲奇',[1515,430],[1320,679],'只吃一小口。嗯……剩下的半块也算一小口。','chomp'),
      exit('kitchen','厨房',[91,673],[100,678],true),
      exit('garden','花园',[1085,361],[1090,492]),
      exit('bedroom','卧室',[1543,284],[1405,538],true)
    ],
    steam:[1521,425],sun:[360,180]
  },
  kitchen:{
    name:'草莓厨房',start:[816,729],
    floor:[[95,617],[260,612],[440,574],[1244,554],[1304,588]],
    spots:[
      item('postcard','旅行明信片','看看冰箱贴',[170,235],[176,652],'原来是去年寄给自己的明信片。背面写着“下次记得带伞”。','letter'),
      item('soup','番茄浓汤','煮一锅汤',[380,212],[462,604],'咕嘟，咕嘟。这锅汤有太阳晒过番茄的味道。','soup','cook'),
      item('pancake','草莓松饼','尝尝松饼',[1465,440],[1259,670],'松饼叠得比我还高。先从屋顶那颗草莓吃起吧！','chomp'),
      exit('home','客厅',[1524,328],[1298,585])
    ],
    steam:[376,199],sun:[867,150]
  },
  bedroom:{
    name:'星月阁楼',start:[828,724],
    floor:[[88,705],[220,657],[480,584],[550,546],[887,513],[1110,542],[1254,599],[1435,638],[1550,696]],
    spots:[
      item('bunny','晚安小兔','抱抱小兔',[305,278],[355,666],'小兔的耳朵一边热一边凉。一定是刚刚偷偷睡过午觉。','sleep'),
      item('moon','月亮碎片','望向夜空',[1008,199],[934,548],'月亮也在用望远镜看我吗？那我得站直一点。','chime','stars'),
      item('bear','蝴蝶结小熊','打开玩具箱',[1537,409],[1383,673],'找到了！小时候每次打雷，都是小熊陪我一起数到十。','rustle'),
      exit('home','客厅',[96,721],[103,739],true)
    ],
    stars:[[789,150],[875,75],[976,148],[1051,173],[840,120],[919,199],[818,219]]
  },
  garden:{
    name:'苹果花园',start:[848,690],
    floor:[[105,688],[255,602],[403,537],[571,493],[676,460],[761,440],[938,440],[1004,483],[1230,527],[1277,599],[1425,699],[1523,765]],
    spots:[
      item('letter','一封来信','查收来信',[336,256],[369,585],'“亲爱的奶蛙，明天也一起晒太阳吧。”落款是一枚小小的爪印。','letter'),
      item('apple','红苹果','摘个苹果',[613,342],[665,508],'挑了半天最大的那颗，最后它自己跳进了篮子里。','rustle'),
      item('fish','锦鲤朋友','和锦鲤玩',[1516,507],[1304,660],'它游回来碰了碰我的手指。好啦，明天也来看你！','water','fish'),
      exit('home','客厅',[143,384],[250,622])
    ],
    sun:[428,90]
  }
};
export const items=Object.values(rooms).flatMap(r=>r.spots.filter(p=>!p.room));
export function ground(room,x){
  const floor=rooms[room].floor;
  x=Math.max(floor[0][0],Math.min(floor.at(-1)[0],x));
  let i=1;
  while(floor[i][0]<x)i++;
  const [a,b]=floor[i-1],[c,d]=floor[i];
  return [x,b+(x-a)*(d-b)/(c-a)];
}
export function clip(room,x,y){
  const [px,min]=ground(room,x);
  return [px,Math.max(min,Math.min(839,y))];
}
export const distance=(a,b)=>Math.hypot(b[0]-a[0],(b[1]-a[1])*1.76);
// A visibility graph on the furniture boundary keeps click-to-walk targets
// reachable even from the opposite side of the room.
export function route(room,start,end){
  const boundary=rooms[room].floor, pts=[start,clip(room,...end),...boundary];
  const costs=pts.map(()=>Infinity),parent=[],seen=new Set();
  costs[0]=0;
  function visible([x,y],[a,b]){
    if(Math.abs(x-a)<.01)return true;
    return boundary.every(([u,v])=>u<=Math.min(x,a)||u>=Math.max(x,a)||v<=y+(b-y)*(u-x)/(a-x)+.01);
  }
  for(;;){
    let i=-1;
    for(let j=0;j<pts.length;j++)if(!seen.has(j)&&(i<0||costs[j]<costs[i]))i=j;
    if(i===1||i<0)break;
    seen.add(i);
    for(let j=0;j<pts.length;j++){
      if(seen.has(j)||!visible(pts[i],pts[j]))continue;
      const cost=costs[i]+distance(pts[i],pts[j]);
      if(cost<costs[j]){costs[j]=cost;parent[j]=i}
    }
  }
  const path=[];
  for(let i=1;i>0;i=parent[i])path.unshift(pts[i]);
  return path;
}
